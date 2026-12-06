// Wat een tik (of Spatie) in de loopstand nu doet op wat je aankijkt: een klein plaatje naast het mikpunt (zie
// walkaim.ts). Een hand met een hartje bij een dier, een bezem bij een poepje, het plaatje van een kraam of
// attractie, een praatwolkje bij een gast. Kan het niet, dan zie je ook waarom: een maantje (dicht voor de nacht),
// een klokje (even wachten), zzz (het dier slaapt), een deurtje (eerst uitstappen) of een kruisje (het kan hier
// gewoon niet).
// Hier staan alleen de regels: geen DOM en geen Three.js, zodat dit los te testen is. Wat een tik echt doet, staat in
// game.ts (walkPoke, walkShop, walkWork en zo); `walkAct` daar vraagt hier wat erbij hoort.
import type { IconId } from './icons';
import { WALK } from './walk';

/**
 * Waarom een tik nu niet kan:
 * - `wait`: even wachten (het dier deed net iets voor je);
 * - `sleep`: het dier slaapt;
 * - `shut`: het is dicht voor de nacht en staat stil (de kabelbaan, het treintje, de show);
 * - `out`: je zit ergens in en moet eerst uitstappen;
 * - `cross`: het kan hier gewoon niet (er woont niemand, er ligt geen pad of spoor, de dieren willen niet).
 */
export type WalkWhy = 'wait' | 'sleep' | 'shut' | 'out' | 'cross';

/** Het plaatje bij elke reden. */
export const WHY_ICON: Record<WalkWhy, IconId> = { wait: 'clock', sleep: 'sleep', shut: 'moon', out: 'stepout', cross: 'cross' };

/** Wat een tik nu doet: het plaatje van de actie (uit icons.ts, of `talk`: een praatwolkje), en als het niet kan ook waarom. */
export interface WalkAct {
  pic: IconId | 'talk';
  why?: WalkWhy;
}

/** Een actie, met de reden erbij als die er is (null: het kan). */
export const act = (pic: WalkAct['pic'], why: WalkWhy | null = null): WalkAct => (why ? { pic, why } : { pic });

/** Zitten, instappen, naar de wc: dat kan niet als je al ergens in zit (bankje of attractie). Eerst uitstappen. */
export const seatAct = (pic: IconId, seated: boolean): WalkAct => act(pic, seated ? 'out' : null);

/**
 * Werken met gereedschap (vegen, prikken, voeren, wassen; zie walkWork in game.ts): je loopt er eerst naartoe. Zit je
 * in een attractie (`firm`, niet op een bankje), dan eerst uitstappen. Ben je al aan het werk of onderweg (`busy`),
 * dan geen plaatje: je kijkt dan naar waar je mee bezig bent, en het gebeurt al.
 */
export const toolAct = (pic: IconId, busy: boolean, firm: boolean): WalkAct | null => (firm ? act(pic, 'out') : busy ? null : act(pic));

/** Wat een tik op een dier doet hangt hiervan af (zie walkPoke en walkWash in game.ts). */
export interface AnimalTap {
  /** Het dier is vies en jij hebt de tuinslang: dan was je het. */
  dirty: boolean;
  /** Het zei net 'Speel met mij!' (en nog niet te lang geleden): een tik begint een spelletje. */
  play: boolean;
  asleep: boolean;
  /** Zo lang (tellen) is het geleden dat je het aantikte. */
  since: number;
  /** Je bent aan het werk met gereedschap, of loopt er vanzelf naartoe. */
  busy: boolean;
  /** Je zit in een attractie (niet op een bankje). */
  firm: boolean;
}

/**
 * Een dier: de tuinslang als het vies is, de bal als het net 'Speel met mij!' zei, en anders aaien (het komt naar je
 * toe en doet een kunstje). Slaapt het, dan zzz; deed het net iets voor je, dan een klokje: hooguit eens per
 * WALK.again tellen.
 */
export function animalAct(a: AnimalTap): WalkAct | null {
  if (a.dirty) return toolAct('hose', a.busy, a.firm);
  if (a.play) return act('ball');
  if (a.asleep) return act('pet', 'sleep');
  return act('pet', a.since < WALK.again ? 'wait' : null);
}

/** Een voerbak bijvullen: in een verblijf zonder dieren valt er niets te voeren ("Hier woont niemand"). */
export const troughAct = (animals: number, busy: boolean, firm: boolean): WalkAct | null => (animals > 0 ? toolAct('bucket', busy, firm) : act('bucket', 'cross'));

/** Hoe een kabelbaan er nu bij staat (zie CableCar in people.ts). */
export interface LiftState {
  /** Liggen beide huisjes aan het pad? Anders doet hij het niet. */
  linked: boolean;
  /** Mogen gasten instappen (het park is open en het is nog geen sluitingstijd)? */
  boarding: boolean;
  /** Draaien de stoeltjes nog, ook als ze aan het uitrollen zijn? */
  moving: boolean;
}

/**
 * Mag je in de loopstand instappen? Zolang de stoeltjes draaien wel, ook 's avonds als de gasten al naar huis gaan.
 * Pas als de kabelbaan dicht is en helemaal stilstaat, niet meer.
 */
export const liftOpen = (l: LiftState): boolean => l.linked && (l.boarding || l.moving);

/**
 * Waarom je bij dit huisje niet kunt instappen (`lifts`: de kabelbanen die bij dit huisje horen; een tussenstation
 * heeft er twee). Null: instappen kan. `shut`: dicht voor de nacht en helemaal stil; `cross`: er hangt nog geen kabel,
 * of een huisje ligt niet aan het pad.
 */
export function liftWhy(lifts: readonly LiftState[]): WalkWhy | null {
  if (lifts.some(liftOpen)) return null;
  return lifts.some(l => l.linked) ? 'shut' : 'cross';
}

/**
 * Waarom je niet met het treintje mee kunt (`train`: de trein die bij deze halte stopt, als die er is). Slaapt hij
 * ('s nachts, bij een halte), dan is hij dicht voor de nacht: net als de kabelbaan pas als hij helemaal stilstaat.
 * Zolang hij nog rijdt, mag je op het perron wachten.
 */
export function trainWhy(train: { asleep: boolean } | null | undefined): WalkWhy | null {
  if (!train) return 'cross';
  return train.asleep ? 'shut' : null;
}

/**
 * De tribune: zitten kan altijd, maar komt er ook een show (zie showNow in game.ts)? `live`: er is er nu een bezig.
 * `night`: het is sluitingstijd of nacht; `open`: de tribune ligt aan het pad; `ready`: kunnen de dieren (showReady).
 */
export function showWhy(s: { live: boolean; night: boolean; open: boolean; ready: string }): WalkWhy | null {
  if (s.live) return null;
  if (s.night) return 'shut';
  if (!s.open) return 'cross';
  return s.ready === 'ok' ? null : s.ready === 'sleep' ? 'sleep' : 'cross';
}

/** Een sleutel voor wat er nu te zien is: alleen als die verandert, komt er een nieuw plaatje (met een klein sprongetje). */
export const actKey = (a: WalkAct | null): string => (a ? `${a.pic}|${a.why ?? ''}` : '');

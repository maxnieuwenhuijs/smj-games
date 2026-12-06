// Dinoland in het spel: de enge dino's brullen af en toe (niet te vaak), gasten schrikken en rennen een stukje weg,
// een losgebroken dino geeft grappige paniek, en het stroomhek zoemt en vonkt als er stroom op staat. Het spel
// (game.ts) roept elk beeldje `Dinos.update` aan; alles wat dit van het park moet weten, staat in `DinoHost`.
import { DINOS, FEATURE, LEVELS, SCARY, type SpeciesId } from './data';
import { POWER, poweredSpots, regionMid, unpoweredPens } from './electric';
import type { Grid } from './grid';
import { icon } from './icons';
import { say, type Line } from './lines';
import { FRIGHT, type FrightKind } from './panic';

/**
 * Het brullen, in tellen. Elke enge dino brult om de `every` tellen (van, tot), en een dino die net in het park komt
 * na `first` tellen (de T-rex laat meteen horen dat hij er is). Een losgebroken dino brult vaker (`loose`). Tussen
 * twee brullen in het hele park zit altijd minstens `gap` tellen, zodat het nooit te veel wordt. Een brul is voor de
 * gasten: staat er niemand in de buurt, dan kijkt de dino over `retry` tellen opnieuw. `check`: zo vaak kijkt het spel
 * of er iets te brullen of te schrikken valt. `panicSound`: zo lang blijft het paniekgeluid stil na de vorige keer.
 * `voice`: zo lang na het begin van de brul-animatie (Play) klinkt de brul, en schrikken de gasten: eerst haalt de dino
 * uit met zijn kop naar achteren (zie tools/animals/packs/60_dino.py).
 */
export const ROAR = { every: [75, 130] as [number, number], first: [6, 10] as [number, number], loose: [14, 22] as [number, number], gap: 28, retry: 12, check: 0.5, panicSound: 8, voice: 0.35 };

/** Een dier zoals Dinos het ziet (de echte is Animal). */
export interface RoarDino {
  readonly species: SpeciesId;
  readonly gx: number;
  readonly gy: number;
  readonly escaped: boolean;
  readonly sleeping: boolean;
  readonly sick: boolean;
  readonly top: number;
  bigRoar(): boolean;
}
/** Een gast zoals Dinos hem ziet (de echte is Guest). */
export interface ScareGuest {
  readonly gx: number;
  readonly gy: number;
  readonly gone: boolean;
  readonly fright: unknown;
  scare(kind: FrightKind, gx: number, gy: number): void;
}

export interface DinoHost {
  clock(): number;
  /** Hoeveel levels er gehaald zijn. */
  level(): number;
  animals(): readonly RoarDino[];
  guests(): readonly ScareGuest[];
  grid(): Grid;
  /** Slapen de dieren nu (de nacht), of staat het park stil? Dan brult er niemand. */
  quiet(): boolean;
  /** Een geluid op deze plek; je hoort het alleen als het in beeld is. */
  sound(id: string, gx: number, gy: number, volume: number): void;
  /** Een plaatje (HTML) dat even boven deze plek opstijgt. */
  float(html: string, gx: number, gy: number, h: number): void;
  /** Een paar vonkjes op deze plek, op hoogte `h`. */
  sparks(gx: number, gy: number, h: number): void;
  /** Is deze plek in beeld? */
  inView(gx: number, gy: number): boolean;
  /** Een nieuwtje (hooguit eens in de paar minuten), over deze plek. */
  mention(line: Line, gx: number, gy: number): void;
  /** Uitleg die je maar één keer hoort (`id` wordt onthouden), over deze plek. */
  once(id: string, line: Line, gx: number, gy: number): void;
}

type Rnd = () => number;
const between = ([lo, hi]: [number, number], rnd: Rnd = Math.random): number => lo + rnd() * (hi - lo);

/**
 * Mag deze dino nu brullen? Hij is eng, wakker en gezond, zijn eigen tijd is om (`due`), en het is lang genoeg stil
 * geweest in het hele park (`last`: de vorige brul).
 */
export function canRoar(d: Pick<RoarDino, 'species' | 'sleeping' | 'sick'>, now: number, due: number | undefined, last: number): boolean {
  return SCARY.includes(d.species) && !d.sleeping && !d.sick && due !== undefined && now >= due && now - last >= ROAR.gap;
}

/** De gasten die een brul op (gx, gy) horen en ervan schrikken: binnen FRIGHT.roar.reach tegels. */
export const roarHears = <G extends Pick<ScareGuest, 'gx' | 'gy' | 'gone'>>(guests: readonly G[], gx: number, gy: number): G[] =>
  guests.filter(g => !g.gone && Math.hypot(g.gx - gx, g.gy - gy) <= FRIGHT.roar.reach);

/** De losse dino die het dichtst bij deze gast loopt, binnen FRIGHT.panic.reach tegels; null als die er niet is. */
export function panicFrom<D extends Pick<RoarDino, 'gx' | 'gy'>>(loose: readonly D[], gx: number, gy: number): D | null {
  let best: D | null = null, far: number = FRIGHT.panic.reach;
  for (const d of loose) {
    const k = Math.hypot(d.gx - gx, d.gy - gy);
    if (k <= far) [best, far] = [d, k];
  }
  return best;
}

/**
 * Wat een figuur één keer vertelt bij het begin van een level in Dinoland: welkom in Dinoland, de eerste dino die
 * brult, het stroomhek voor de T-rex, en na het allerlaatste level: daar is de T-rex.
 */
export function dinoNews(level: number): Line[] {
  const out: Line[] = [];
  if (level === FEATURE.dino) out.push(say.dinoNew());
  if (level === FEATURE.roar) out.push(say.roarNew());
  if (level === FEATURE.electric) out.push(say.electricNew());
  if (level === LEVELS.length) out.push(say.trexNew());
  return out;
}

export class Dinos {
  /** Wanneer elke enge dino weer mag brullen. */
  private next = new WeakMap<RoarDino, number>();
  private lastRoar = -99;
  private started = false;
  private checkIn = 0;
  private panicSoundAt = -99;
  /** Het stroomhek: de plekken waar stroom op staat, wanneer er weer gekeken wordt, en het volgende vonkje en gezoem. */
  private spots: [number, number][] = [];
  private powerIn = 0;
  private sparkIn = between(POWER.spark);
  private humIn = between(POWER.hum);
  /** Een brul die net begonnen is: over een tel klinkt hij en schrikken de gasten (zie ROAR.voice). */
  private roaring: { at: number; dino: RoarDino } | null = null;

  constructor(private host: DinoHost) {}

  update(dt: number): void {
    if (this.roaring && this.host.clock() >= this.roaring.at) this.roarOut(this.roaring.dino);
    this.checkIn -= dt;
    if (this.checkIn <= 0) {
      this.checkIn = ROAR.check;
      this.roars();
      this.panics();
    }
    this.power(dt);
  }

  /** De enge dino's: af en toe één brul, en de gasten in de buurt schrikken. */
  private roars(): void {
    const h = this.host, now = h.clock(), dinos = h.animals().filter(a => SCARY.includes(a.species));
    // bij het openen van een spel brult er niet meteen iemand: iedereen krijgt een eigen moment
    if (!this.started) {
      this.started = true;
      for (const a of dinos) this.next.set(a, now + between(ROAR.every) * (0.4 + Math.random() * 0.6));
    }
    if (h.quiet()) return;
    for (const a of dinos) {
      const due = this.next.get(a);
      // net in het park gezet: na een paar tellen laat hij horen dat hij er is
      if (due === undefined) {
        this.next.set(a, now + between(ROAR.first));
        continue;
      }
      if (!canRoar(a, now, due, this.lastRoar)) continue;
      // een brul is voor de gasten: is er niemand in de buurt, dan straks nog eens (een losse dino brult altijd)
      const near = roarHears(h.guests(), a.gx, a.gy);
      if (!near.length && !a.escaped) {
        this.next.set(a, now + ROAR.retry);
        continue;
      }
      if (!a.bigRoar()) {
        this.next.set(a, now + 3);
        continue;
      }
      this.lastRoar = now;
      this.next.set(a, now + between(a.escaped ? ROAR.loose : ROAR.every));
      // eerst haalt hij uit (de kop naar achteren); de brul zelf komt zo
      this.roaring = { at: now + ROAR.voice, dino: a };
      return;
    }
  }

  /** De brul klinkt: wie vlakbij staat, schrikt en rent een stukje weg (zie panic.ts en Guest.scare). */
  private roarOut(a: RoarDino): void {
    const h = this.host;
    this.roaring = null;
    h.sound(`roar.${a.species}`, a.gx, a.gy, 1);
    h.float(icon('roar'), a.gx, a.gy, a.top + 0.3);
    const near = roarHears(h.guests(), a.gx, a.gy);
    for (const g of near) g.scare('roar', a.gx, a.gy);
    if (near.length) h.once('roar', say.roarFirst(), a.gx, a.gy);
  }

  /** Een losgebroken dino: de gasten in de buurt raken in paniek, op een grappige manier, tot hij weer gevangen is. */
  private panics(): void {
    const h = this.host, loose = h.animals().filter(a => a.escaped && DINOS.includes(a.species));
    if (!loose.length) return;
    let started: RoarDino | null = null;
    for (const g of h.guests()) {
      if (g.gone) continue;
      const d = panicFrom(loose, g.gx, g.gy);
      if (!d) continue;
      if (!g.fright) started = d;
      g.scare('panic', d.gx, d.gy);
    }
    if (!started) return;
    const now = h.clock();
    if (now - this.panicSoundAt > ROAR.panicSound) {
      this.panicSoundAt = now;
      h.sound('dino.panic', started.gx, started.gy, 0.9);
    }
    h.mention(say.panic(), started.gx, started.gy);
  }

  /** Het stroomhek: uitleg als er een hek zonder stroom staat of er voor het eerst stroom op staat, en vonkjes en gezoem. */
  private power(dt: number): void {
    const h = this.host;
    if (h.level() < FEATURE.electric) return;
    this.powerIn -= dt;
    if (this.powerIn <= 0) {
      this.powerIn = 1;
      const grid = h.grid(), had = this.spots.length;
      this.spots = poweredSpots(grid);
      const off = unpoweredPens(grid);
      if (off.length) h.once('power.off', say.powerOff(), ...regionMid(off[0]));
      if (this.spots.length && !had) {
        // er staat voor het eerst stroom op (of weer): een regen van vonkjes langs het hek
        for (const [x, y] of this.spots.filter((_, i) => i % 3 === 0).slice(0, 8)) h.sparks(x, y, 0.8);
        const [x, y] = this.spots[0];
        h.sound('power.on', x, y, 0.8);
        h.once('power.on', say.powerOn(), x, y);
      }
    }
    if (!this.spots.length) return;
    const seen = (): [number, number] | null => {
      const list = this.spots.filter(([x, y]) => h.inView(x, y));
      return list.length ? list[Math.floor(Math.random() * list.length)] : null;
    };
    this.sparkIn -= dt;
    if (this.sparkIn <= 0) {
      this.sparkIn = between(POWER.spark);
      const at = seen();
      if (at) {
        h.sparks(at[0], at[1], 0.55 + Math.random() * 0.55);
        h.sound('electric.zap', at[0], at[1], 0.3);
      }
    }
    this.humIn -= dt;
    if (this.humIn <= 0) {
      this.humIn = between(POWER.hum);
      const at = seen();
      if (at) h.sound('electric.hum', at[0], at[1], 0.25);
    }
  }
}

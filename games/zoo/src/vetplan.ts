// De dokter (vetgame.ts), zonder scherm: welke spelletjes een bezoek krijgt, en de getallen en rekenregels van elk
// spelletje. Alles hier is zonder beeld en krijgt zijn toeval van buiten (`rnd`), zodat het te testen is.
import type { XrayBone } from './vetbones';

/**
 * De spelletjes van de dokter: koorts meten, pleisters plakken, het hart zoeken, een doorn eruit, een drankje, een
 * wondje schoonmaken, tanden poetsen, een prik geven en gips om een zere poot doen. En sinds december 2026 ook:
 * oogdruppels, een ijszakje op een bult, een röntgenfoto, een pilletje in een koekje, de vacht borstelen, nagels
 * knippen, diep ademhalen, vitamientjes geven (tellen, een kleur of allebei), vlooien vangen en meten hoe groot het
 * dier is.
 */
export type VetGame = 'thermo' | 'plaster' | 'stetho' | 'thorn' | 'syrup' | 'cotton' | 'teeth' | 'shot' | 'cast'
  | 'drops' | 'ice' | 'xray' | 'pill' | 'brush' | 'nails' | 'breathe' | 'vitamins' | 'fleas' | 'measure';
export const VET_GAMES: VetGame[] = ['thermo', 'plaster', 'stetho', 'thorn', 'syrup', 'cotton', 'teeth', 'shot', 'cast',
  'drops', 'ice', 'xray', 'pill', 'brush', 'nails', 'breathe', 'vitamins', 'fleas', 'measure'];
/** Spelletjes met een poot: die krijgt een dier zonder poten (een dolfijn, een haai) niet. */
export const LEG_GAMES: VetGame[] = ['cast', 'nails'];
/**
 * Welk spelletje past bij welk dier: een papegaai heeft geen tanden om te poetsen, een olifant geen vacht om te kammen
 * en een koe geen klauwen om te knippen. (Soorten als tekst, zodat dit bestand los van data.ts te testen is.)
 *   NO_TEETH: geen tanden (vogels hebben een snavel, de schildpad ook; de rog heeft platen): geen tandenpoetsen.
 *   FURRY: een echte vacht: alleen die worden gekamd en krijgen vlooien.
 *   CLAWED: poten met klauwen of nagels (geen hoeven, geen vogelpoten): alleen die krijgen hun nagels geknipt.
 *   NO_LEGS: geen poten of alleen vinnen en flippers: geen gips en geen nagels.
 */
export const NO_TEETH = ['chicken', 'duck', 'ostrich', 'parrot', 'peacock', 'toucan', 'penguin', 'owl', 'flamingo', 'pelican', 'turtle', 'ray',
  // Dinoland: de pterodactylus had wel tandjes, maar deze dino's hebben een snavel of een hoornen bek
  'tricera', 'ankylo', 'parasaur', 'iguanodon', 'pachy'];
export const FURRY = [
  'cow', 'sheep', 'horse', 'donkey', 'goat', 'alpaca', 'rabbit', 'zebra', 'giraffe', 'lion', 'camel', 'cheetah', 'gazelle',
  'monkey', 'tiger', 'gorilla', 'panda', 'sloth', 'panther', 'polarbear', 'reindeer', 'wolf', 'arcticfox', 'bear', 'yak',
  'otter', 'beaver', 'koala', 'redpanda', 'lemur', 'bison', 'kangaroo',
];
export const CLAWED = [
  'rabbit', 'lion', 'cheetah', 'monkey', 'tiger', 'gorilla', 'panda', 'sloth', 'panther', 'polarbear', 'wolf', 'arcticfox',
  'bear', 'otter', 'beaver', 'koala', 'redpanda', 'lemur', 'kangaroo',
  // Dinoland: de vleeseters hebben klauwen (een dino heeft geen vacht: borstelen en vlooien doen ze geen van allen)
  'trex', 'raptor', 'spino', 'dilo', 'iguanodon',
];
export const NO_LEGS = ['dolphin', 'orca', 'ray', 'shark', 'seal', 'walrus', 'mosa', 'plesio'];

/** De spelletjes die dit dier niet krijgt, omdat ze niet bij zijn lijf passen (zie NO_TEETH, FURRY, CLAWED, NO_LEGS). */
export function skipFor(species: string): VetGame[] {
  const skip: VetGame[] = [];
  if (NO_TEETH.includes(species)) skip.push('teeth');
  if (!FURRY.includes(species)) skip.push('brush', 'fleas');
  if (!CLAWED.includes(species)) skip.push('nails');
  if (NO_LEGS.includes(species)) skip.push('cast');
  return [...new Set(skip)];
}

/** Een bezoek aan de dokter heeft minstens en hooguit zoveel spelletjes. */
export const VISIT: [number, number] = [2, 3];

/**
 * De getallen van de spelletjes. Afstanden zijn in breedtes van het plaatje van het dier (1 is van rand tot rand).
 *   thermo: zo lang (in tellen) moet je vasthouden tot de thermometer vol is; zoveel komt erbij met één los tikje.
 *   plaster: zoveel zere plekken.
 *   stetho: binnen `near` van het hart klopt het het hardst, vanaf `far` hoor je niets; zo lang (in tellen) moet je daar
 *           blijven; na `help` tellen zoeken licht de plek zachtjes op, zodat niemand blijft steken.
 *   thorn: zo ver moet je de doorn eruit trekken; of zoveel losse tikjes.
 *   syrup: zoveel lepels om uit te kiezen.
 *   cotton: zoveel vieze plekjes; `reach`: zo dichtbij raakt het watje een plekje; `rub`: zo ver moet je eroverheen vegen.
 *   teeth: zoveel tanden; verder net als het watje.
 *   shot: binnen `reach` van de plek staat de spuit goed; zo lang (in tellen) moet je hem daar vasthouden tot hij leeg
 *         is; zoveel gaat erin met één los tikje op de plek.
 *   cast: zoveel windingen gips om de poot; verder net als het watje.
 */
export const VET = {
  thermo: { seconds: 1.7, tap: 0.15 },
  plaster: { spots: 3 },
  stetho: { near: 0.17, far: 0.7, seconds: 0.6, help: 6 },
  thorn: { pull: 0.26, taps: 4 },
  syrup: { spoons: 3 },
  cotton: { spots: 3, reach: 0.15, rub: 0.3 },
  teeth: { teeth: 6, reach: 0.11, rub: 0.22 },
  shot: { reach: 0.17, seconds: 1.4, tap: 0.2 },
  cast: { strips: 5, reach: 0.13, rub: 0.24 },
  // oogdruppels: zoveel druppels; binnen `reach` van het midden van het oog valt een druppel erin
  drops: { drops: 3, reach: 0.3 },
  // het ijszakje: net als de prik (op de plek houden tot het balkje vol is)
  ice: { reach: 0.18, seconds: 1.5, tap: 0.2 },
  // de röntgenfoto: het scherm is `screen` breed (deel van het plaatje); het gebroken bot is gevonden als het midden van
  // het scherm binnen `reach` is; daar zo lang blijven; na `help` tellen zoeken licht de plek zachtjes op
  xray: { screen: 0.4, reach: 0.12, seconds: 0.7, help: 8 },
  // het pilletje: zo dichtbij het koekje valt het erin
  pill: { reach: 0.2 },
  // de vacht: zoveel klitten; alleen naar beneden kammen telt
  brush: { knots: 3, reach: 0.16, rub: 0.32 },
  // nagels knippen: zoveel nagels; zo dichtbij de punt knipt de knipper
  nails: { claws: 4, reach: 0.12 },
  // diep ademhalen: zoveel keer; zo lang duurt één keer in en uit (in tellen); vanaf `big` is de adem groot genoeg
  breathe: { breaths: 3, period: 2.6, big: 0.6 },
  // vitamientjes: zoveel moeten er in het bakje (tussen min en max); zoveel snoepjes om uit te kiezen. Gaat het om een
  // kleur, dan liggen er zoveel kleuren door elkaar (`colors`). Bij allebei moeten er tussen min en `bothMax` in, en
  // liggen er van de goede kleur één tot `extra` meer dan nodig (zie makeVitamins)
  vitamins: { min: 2, max: 4, gummies: 6, colors: 3, bothMax: 3, extra: 2 },
  // vlooien: zoveel; om de zoveel tellen springt een vlo ergens anders heen; zo dichtbij vang je hem
  fleas: { fleas: 4, hop: 1.5, reach: 0.15 },
  // meten: zoveel losse tikjes trekken het meetlint ook helemaal omhoog
  measure: { taps: 4 },
};

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
function shuffled<T>(list: readonly T[], rnd: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * De spelletjes van dit bezoek: twee of drie verschillende, door elkaar. `last`: die van het vorige bezoek; het eerste
 * spelletje is nu een ander dan toen, en het zijn nooit precies dezelfde. Zo is elk bezoek anders.
 */
export function pickVisit(last: readonly VetGame[] = [], rnd: () => number = Math.random, games: readonly VetGame[] = VET_GAMES): VetGame[] {
  const n = Math.min(games.length, VISIT[0] + Math.floor(rnd() * (VISIT[1] - VISIT[0] + 1)));
  // wat er de vorige keer niet bij was, komt het eerst aan de beurt
  const order = [...shuffled(games.filter(g => !last.includes(g)), rnd), ...shuffled(games.filter(g => last.includes(g)), rnd)];
  const visit = order.slice(0, n);
  return visit[0] === last[0] && visit.length > 1 ? [visit[1], visit[0], ...visit.slice(2)] : visit;
}

/** Hoe ziek het dier er nog uitziet (1 grijs en sip, 0 weer helemaal op kleur) na `done` van de `total` spelletjes. */
export const sickAfter = (done: number, total: number): number => clamp01(1 - done / Math.max(1, total));

/** De thermometer: hoe vol hij is (0 tot 1) na `dt` tellen vasthouden. */
export const warmUp = (level: number, dt: number): number => clamp01(level + dt / VET.thermo.seconds);

/** Het hart zoeken: hoe hard je het hoort kloppen (0 tot 1) op afstand `d` van het hart. */
export const heartBeat = (d: number): number => clamp01(1 - (d - VET.stetho.near) / (VET.stetho.far - VET.stetho.near));

/**
 * De doorn eruit trekken: hoe ver hij eruit is (0 tot 1) als de vinger (dx, dy) van zijn beginpunt af is. Alleen
 * trekken in de richting (ux, uy) waar de doorn naartoe wijst telt; duwen of opzij schuiven doet niets.
 */
export function thornOut(dx: number, dy: number, ux: number, uy: number): number {
  const len = Math.hypot(ux, uy) || 1;
  return clamp01((dx * ux + dy * uy) / len / VET.thorn.pull);
}

/** De prik: hoe leeg de spuit is (0 tot 1) na `dt` tellen duwen. */
export const shotIn = (level: number, dt: number): number => clamp01(level + dt / VET.shot.seconds);

/** De prik: staat de punt van de naald, op afstand `d` van de plek, goed? Alleen dan gaat de spuit leeg. */
export const onSpot = (d: number): boolean => d <= VET.shot.reach;

/** Het gips: waar de windingen om de poot komen, van boven naar beneden, in het vak van het dier (0 tot 1). */
export function castStrips(n = VET.cast.strips): { x: number; y: number }[] {
  return Array.from({ length: n }, (_, i) => ({ x: 0.5, y: 0.22 + (0.48 * i) / Math.max(1, n - 1) }));
}

/** Vegen met het watje of de tandenborstel: hoe vies een plekje nog is (1 tot 0) na een veeg van `len` lang eroverheen. */
export const wipe = (dirt: number, len: number, rub: number): number => clamp01(dirt - len / rub);

/**
 * Kiest `n` plekken op het plaatje van het dier, voor pleisters, vieze plekjes of het hart. `solid(x, y)`: zit daar
 * dier (en geen lucht eromheen)? Een plek ligt met een randje eromheen helemaal op het dier, en twee plekken liggen
 * minstens `gap` uit elkaar. Lukt dat niet (een heel smal dier), dan mogen ze dichter bij elkaar; zijn er dan nog te
 * weinig, dan komen er plekken rond het midden bij. Er komen er altijd precies `n` terug.
 */
export function pickSpots(solid: (x: number, y: number) => boolean, n: number, gap: number, rnd: () => number = Math.random): { x: number; y: number }[] {
  const edge = 0.07, grid = 11;
  const inside: { x: number; y: number }[] = [];
  for (let i = 0; i < grid; i++)
    for (let j = 0; j < grid; j++) {
      const x = 0.18 + (i / (grid - 1)) * 0.64, y = 0.2 + (j / (grid - 1)) * 0.62;
      if (solid(x, y) && solid(x - edge, y) && solid(x + edge, y) && solid(x, y - edge) && solid(x, y + edge)) inside.push({ x, y });
    }
  const order = shuffled(inside, rnd);
  let picked: { x: number; y: number }[] = [];
  for (let need = gap; need > 0.05 && picked.length < n; need *= 0.75) {
    picked = [];
    for (const p of order) {
      if (picked.length >= n) break;
      if (picked.every(q => Math.hypot(p.x - q.x, p.y - q.y) >= need)) picked.push(p);
    }
  }
  // nog te weinig: een kringetje rond het midden
  for (let k = 0; picked.length < n; k++) {
    const a = (k / n) * Math.PI * 2 + 0.6;
    picked.push({ x: 0.5 + Math.cos(a) * 0.16, y: 0.52 + Math.sin(a) * 0.16 });
  }
  return picked.slice(0, n);
}

/** Is de vinger dichtbij genoeg (afstand `d`, alles in breedtes van het plaatje)? */
export const near = (d: number, reach: number): boolean => d <= reach;

/** Diep ademhalen: hoe groot de adem nu is (0 leeg, 1 vol), op `t` tellen sinds het begin; begint leeg. */
export const breath = (t: number): number => (1 - Math.cos((2 * Math.PI * t) / VET.breathe.period)) / 2;

/** Vitamientjes: hoeveel er in het bakje moeten, tussen min en max. */
export const vitaminCount = (rnd: () => number = Math.random): number => VET.vitamins.min + Math.floor(rnd() * (VET.vitamins.max - VET.vitamins.min + 1));

// ------------------------------------------------------------ vitamientjes: tellen, een kleur of allebei (6 december 2026)
/**
 * De vitamientjes zijn er in drie soorten; elke keer komt er een.
 *   count: tellen. Geef zoveel vitamientjes als er stippen zijn; de kleur maakt niet uit.
 *   color: een kleur. Geef alle vitamientjes van de goede kleur ("Geef alle rode vitamientjes").
 *   both: allebei. Geef zoveel van de goede kleur als er stippen zijn ("Geef drie gele vitamientjes").
 */
export type VitaminKind = 'count' | 'color' | 'both';
export const VITAMIN_KINDS: VitaminKind[] = ['count', 'color', 'both'];

/** De kleuren van de snoepjes, met een donkerdere voor de rand. Bij tellen liggen er zes verschillende. */
export type GummyColor = 'red' | 'yellow' | 'blue' | 'green' | 'purple' | 'orange' | 'pink';
export const GUMMY_COLORS: Record<GummyColor, { color: string; shade: string }> = {
  red: { color: '#e8574c', shade: '#b8423b' },
  yellow: { color: '#ffd23f', shade: '#d9a520' },
  blue: { color: '#4a90e2', shade: '#2f6fb8' },
  green: { color: '#6cc04a', shade: '#4f9a35' },
  purple: { color: '#9b6ad8', shade: '#7448b4' },
  orange: { color: '#f59a3c', shade: '#c8681b' },
  pink: { color: '#f06aa6', shade: '#c94f86' },
};
/**
 * De kleuren waar de dokter om vraagt: rood, geel, blauw, groen en paars. Die kan een kind benoemen. Oranje en roze
 * niet: oranje lijkt te veel op geel en rood, roze op paars en rood. Die liggen er alleen bij tellen.
 */
export const SAY_COLORS: GummyColor[] = ['red', 'yellow', 'blue', 'green', 'purple'];
/**
 * Deze kleuren liggen nooit samen bij de snoepjes als het om de kleur gaat: rood en groen zien sommige kinderen bijna
 * hetzelfde (net als bij de kralen, zie beadColors in miniask.ts), en blauw en paars lijken ook op elkaar.
 */
export const LOOK_ALIKE: [GummyColor, GummyColor][] = [['red', 'green'], ['blue', 'purple']];

/** Wat er bij de vitamientjes moet, en welke snoepjes er liggen. */
export interface VitaminPlan {
  kind: VitaminKind;
  /** Zoveel moeten er in het bakje. */
  want: number;
  /** De goede kleur; bij tellen null, dan is elke kleur goed. */
  color: GummyColor | null;
  /** De snoepjes om uit te kiezen, van links naar rechts. */
  gummies: GummyColor[];
}

/**
 * De kleuren van de snoepjes als het om een kleur gaat: eerst de goede (een uit SAY_COLORS), dan andere die er niet op
 * lijken en ook niet op elkaar (zie LOOK_ALIKE). Zo kan een kind ze altijd uit elkaar houden.
 */
export function vitaminColors(rnd: () => number = Math.random, n = VET.vitamins.colors): GummyColor[] {
  const apart = (a: GummyColor, b: GummyColor): boolean => !LOOK_ALIKE.some(pair => pair.includes(a) && pair.includes(b));
  const picked: GummyColor[] = [];
  for (const c of shuffled(SAY_COLORS, rnd)) if (picked.length < n && picked.every(p => apart(p, c))) picked.push(c);
  return picked;
}

/**
 * Maakt de vitamientjes van deze soort.
 *   count: twee tot vier, en zes snoepjes in zes verschillende kleuren (zo zie je dat de kleur er niet toe doet).
 *   color: drie kleuren door elkaar, de goede twee tot vier keer; die moeten er allemaal in.
 *   both: twee of drie van de goede kleur, en daar liggen er één of twee meer van dan nodig; plus andere kleuren.
 * Van elke andere kleur ligt er minstens één.
 */
export function makeVitamins(kind: VitaminKind, rnd: () => number = Math.random): VitaminPlan {
  const { min, max, gummies, bothMax, extra } = VET.vitamins;
  const between = (lo: number, hi: number): number => lo + Math.floor(rnd() * (hi - lo + 1));
  if (kind === 'count') {
    const colors = shuffled(Object.keys(GUMMY_COLORS) as GummyColor[], rnd).slice(0, gummies);
    return { kind, want: vitaminCount(rnd), color: null, gummies: colors };
  }
  const [color, ...others] = vitaminColors(rnd);
  const room = gummies - others.length;
  const want = kind === 'color' ? between(min, Math.min(max, room)) : between(min, Math.min(bothMax, room - 1));
  const right = kind === 'color' ? want : Math.min(room, want + between(1, extra));
  const rest = Array.from({ length: gummies - right }, (_, i) => others[i] ?? others[Math.floor(rnd() * others.length)] ?? color);
  return { kind, want, color, gummies: shuffled([...Array<GummyColor>(right).fill(color), ...rest], rnd) };
}

/** Is een tik op een snoepje van kleur `c` goed, met al `given` in het bakje? Bij tellen is elke kleur goed; te veel kan nooit. */
export const vitaminFits = (plan: VitaminPlan, c: GummyColor, given: number): boolean => given < plan.want && (plan.color === null || c === plan.color);

/**
 * Welke soort vitamientjes het deze keer is. De dokter weet niets van het level of de leeftijd (geen enkel spelletje
 * wordt moeilijker), dus op goed geluk; maar nooit twee keer achter elkaar dezelfde (`last`: die van de vorige keer).
 */
export function pickVitaminKind(last?: VitaminKind, rnd: () => number = Math.random): VitaminKind {
  const kinds = VITAMIN_KINDS.filter(k => k !== last);
  return kinds[Math.floor(rnd() * kinds.length)];
}

/**
 * De uitleg die de verzorger voorleest (een sleutel uit nl.json): bij tellen de gewone, anders met de kleur erin, en
 * bij allebei ook hoeveel. Alle zinnen met een kleur staan in VITAMIN_SAYS (lines.ts), zodat ze ingesproken worden.
 */
export function vitaminSay(kind: VitaminKind, color: GummyColor | null = null, want = 0): string {
  if (kind === 'count' || !color) return 'vet.vitamins.how';
  return kind === 'color' ? `vet.vitamins.${color}` : `vet.vitamins.${color}.${want}`;
}

/** Meten: hoe ver het meetlint is (0 tot 1) als de vinger op hoogte `y` is; het begint op `from` en is klaar op `top`. */
export const measured = (from: number, top: number, y: number): number => Math.max(0, Math.min(1, (from - y) / Math.max(0.05, from - top)));

/** De bovenkant van het dier (0 boven, 1 onder): de hoogste plek waar dier zit, in het midden van het plaatje. */
export function topOf(solid: (x: number, y: number) => boolean): number {
  for (let y = 0.04; y < 0.9; y += 0.02) for (let x = 0.3; x <= 0.7; x += 0.05) if (solid(x, y)) return y;
  return 0.2;
}

/**
 * Meten in de lengte: hoe ver het meetlint is (0 tot 1) als de vinger op `at` is; het begint op `start` en moet
 * `length` ver (naar rechts). Alleen naar rechts telt.
 */
export const pulled = (start: number, length: number, at: number): number => Math.max(0, Math.min(1, (at - start) / Math.max(0.05, length)));

/**
 * Waar het dier op het plaatje zit: de bovenkant, de onderkant en de linker- en rechterkant (van 0 tot 1). Voor het
 * meten op het hele dier: hoe hoog en hoe lang (van neus tot staart). Is er niets te vinden, dan een vak in het midden.
 */
export function boundsOf(solid: (x: number, y: number) => boolean): { top: number; bottom: number; left: number; right: number } {
  let top = 1, bottom = 0, left = 1, right = 0;
  // (in vijftigsten, zodat de stapjes niet scheef optellen)
  for (let j = 1; j < 50; j++)
    for (let i = 1; i < 50; i++) {
      const x = i / 50, y = j / 50;
      if (!solid(x, y)) continue;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      left = Math.min(left, x);
      right = Math.max(right, x);
    }
  return top > bottom ? { top: 0.2, bottom: 0.85, left: 0.2, right: 0.8 } : { top, bottom, left, right };
}

// ------------------------------------------------------------ het hele dier (6 december 2026)
/**
 * Het hele dier bij de dokter (zie vetbody.ts): het plaatje (een adres, bijvoorbeeld een data-URL), waar het hart zit,
 * als deel van het plaatje (0 tot 1, van links en van boven), en het geraamte dat in dit lijf past, voor de
 * röntgenfoto (zie vetbones.ts; leeg als het model geen botten heeft).
 */
export interface VetBody {
  src: string;
  heart: { x: number; y: number };
  bones: XrayBone[];
}

/**
 * De spelletjes op het lijf: die doet de dokter op het hele dier in plaats van op het kopplaatje (dat is alleen de
 * kop). Het hart zoeken: anders zat het hart op de kop. De röntgenfoto: je schuift het scherm over het hele lijf en
 * kijkt er dwars doorheen, tot je het gebroken bot ziet. En meten: hoe hoog en hoe lang is het hele dier?
 */
export const BODY_GAMES: VetGame[] = ['stetho', 'xray', 'measure'];

/**
 * Waar het hart zit in het model van een dier (model-eenheden: y omhoog, z naar voren). `body`: de romp zelf, van
 * onder naar boven (y0, y1) en van achter naar voren (z0, z1). `shoulder`: waar de voorpoten, vleugels, armen of
 * vinnen aan de romp vastzitten (z). `legs`: het dier staat op vier poten. Op vier poten zit het hart voor in de borst,
 * op de hoogte van de voorpoten en wat onder het midden. Een vogel, een zeedier of een dier dat rechtop staat (de
 * pinguïn, de kangoeroe) heeft het op de borst: een stukje voor het midden. Nooit helemaal voor- of achteraan (daar
 * zit de kop of de staart). Geeft [hoogte, plek naar voren].
 */
export function heartSpot(body: { y0: number; y1: number; z0: number; z1: number }, shoulder: number, legs: boolean): [number, number] {
  const long = Math.max(0, body.z1 - body.z0), high = Math.max(0, body.y1 - body.y0);
  const want = legs ? shoulder : Math.max(shoulder, body.z0 + long * 0.62);
  const z = Math.max(body.z0 + long * 0.3, Math.min(body.z1 - long * 0.15, want));
  const up = legs ? 0.4 : high > long * 0.9 ? 0.55 : 0.42;
  return [body.y0 + high * up, z];
}

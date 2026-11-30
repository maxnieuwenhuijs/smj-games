// Hekken slijten (vanaf FEATURE.wear) en worden weer gemaakt. Hier staan de getallen en de rekenregels: welke hekken
// slijten, hoe snel, welk hek er aan de beurt is, en hoeveel werk het maken is. Het spel (game.ts), het beeld (view.ts)
// en het spelletje (fixgame.ts) gebruiken ze. Alles hier is zonder beeld, zodat het te testen is.
import type { IconId } from './icons';

/** Hoe je een hek maakt: timmeren (hout), metselen (steen), knopen (net) of lijmen (glas). */
export type Mend = 'wood' | 'stone' | 'net' | 'glass';
/**
 * De soorten rand die slijten, en hoe je ze maakt: het houten hek (1), de stenen muur (3), het hoge net (4), het glas
 * (5) en het witte hekje (7). Poorten (2 en 8) en de kijkruit (6) slijten niet.
 */
export const MEND: Partial<Record<number, Mend>> = { 1: 'wood', 3: 'stone', 4: 'net', 5: 'glass', 7: 'wood' };
export const MENDS: Mend[] = ['wood', 'stone', 'net', 'glass'];
/** Slijt dit soort rand? */
export const wears = (kind: number): boolean => kind in MEND;
/** Een sterk dier duwt elk hek kapot dat kan slijten, behalve een stenen muur: die houdt het. */
export const pushable = (kind: number): boolean => wears(kind) && MEND[kind] !== 'stone';
/** Het gereedschap bij elke klus (het plaatje dat opzweeft als een hek gemaakt is) en het geluid erbij. */
export const MEND_ICON: Record<Mend, IconId> = { wood: 'hammer', stone: 'trowel', net: 'knot', glass: 'glue' };
export const MEND_SOUND: Record<Mend, string> = { wood: 'fence', stone: 'stone', net: 'net', glass: 'place' };

/**
 * Het tempo van het slijten. `first`: na zoveel tellen slijt het eerste hek; `every`: daarna om de zoveel tellen (van,
 * tot) één stap; `max`: hooguit zoveel versleten hekken tegelijk; `deepen`: de kans dat een hek dat al versleten is een
 * fase verder gaat in plaats van dat er een nieuw hek begint; `broken`: in deze fase is het hek kapot (de dieren in dat
 * verblijf zijn dan niet blij); `game`: vanaf deze fase is het maken een spelletje, daaronder is één tik met de hamer
 * genoeg; `leak`: om de zoveel tellen druppelt er water uit een gebarsten bak.
 */
export const WEAR = { first: 70, every: [50, 90] as [number, number], max: 4, deepen: 0.6, broken: 3, game: 2, leak: 1.3 };

/** Over hoeveel tellen het volgende hek een stap slijt. */
export const wearGap = (rnd: () => number = Math.random): number => WEAR.every[0] + rnd() * (WEAR.every[1] - WEAR.every[0]);

/**
 * Eén stap slijtage. `worn`: per rand de fase (1, 2 of 3); `fresh`: de randen die nog heel zijn en mogen slijten (om
 * een verblijf met dieren). Meestal gaat een hek dat al versleten is een fase verder, soms begint er een nieuw; zijn
 * er al `WEAR.max`, dan komt er geen nieuw bij. Geeft de rand met zijn nieuwe fase, of null als er niets slijt.
 */
export function wearStep(worn: ReadonlyMap<string, number>, fresh: readonly string[], rnd: () => number = Math.random): { key: string; phase: number } | null {
  const deeper = [...worn].filter(([, phase]) => phase < WEAR.broken).map(([key]) => key);
  if (deeper.length && (worn.size >= WEAR.max || rnd() < WEAR.deepen)) {
    const key = deeper[Math.floor(rnd() * deeper.length)];
    return { key, phase: worn.get(key)! + 1 };
  }
  if (worn.size >= WEAR.max || !fresh.length) return null;
  return { key: fresh[Math.floor(rnd() * fresh.length)], phase: 1 };
}

/** Is het maken van een hek in deze fase een spelletje (true), of is één tik met de hamer genoeg (false)? */
export const needsGame = (phase: number): boolean => phase >= WEAR.game;

/**
 * Hoeveel werk het spelletje is, per fase: los (fase 2) is korter dan kapot (fase 3).
 *   wood: zoveel spijkers, elk met `hits` tikken erin.
 *   stone: zoveel stenen terugleggen, en daarna van elke steen de voeg dichtsmeren.
 *   net: het net in `pulls` tikjes (of in één keer slepen) strak trekken, en dan zoveel knopen leggen.
 *   glass: zoveel stukken van de barst dichtlijmen, en daarna zoveel vlekken wegvegen.
 */
export const FIX = {
  wood: { nails: [0, 1, 2, 3], hits: 3 },
  stone: { bricks: [0, 1, 2, 3] },
  net: { knots: [0, 1, 2, 3], pulls: 3 },
  glass: { seals: [0, 2, 3, 5], smudges: [0, 1, 2, 3] },
};
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const phaseOf = (phase: number): number => Math.max(1, Math.min(WEAR.broken, Math.round(phase)));
/** Zoveel spijkers, stenen, knopen of stukken barst zijn er in deze fase. */
export const fixCount = (mend: Mend, phase: number): number =>
  (mend === 'wood' ? FIX.wood.nails : mend === 'stone' ? FIX.stone.bricks : mend === 'net' ? FIX.net.knots : FIX.glass.seals)[phaseOf(phase)];
/** Zoveel vlekken moet je in deze fase van het glas vegen. */
export const smudgeCount = (phase: number): number => FIX.glass.smudges[phaseOf(phase)];

/** Bijna klaar is klaar: zo blijft er na de laatste tik nooit een haartje over. */
const snap = (v: number): number => (v < 0.02 ? 0 : v > 0.98 ? 1 : v);
/** Een spijker: hoe ver hij erin zit (0 tot 1) na nog een tik met de hamer. */
export const hammerIn = (depth: number): number => snap(clamp01(depth + 1 / FIX.wood.hits));
/** Het net: hoe ver het nog doorhangt (1 tot 0) na een tikje, of als de vinger het tot `to` (1 onderaan, 0 strak) omhoog heeft getrokken. Het zakt nooit terug. */
export const pullUp = (sag: number, to?: number): number => snap(clamp01(Math.min(sag, to ?? sag - 1 / FIX.net.pulls)));

// ------------------------------------------------------------ elke keer een ander hek
// Zodat een spelletje niet elke keer precies hetzelfde is: waar de spijkers zitten, waar het net doorhangt en waar de
// barst loopt, verschilt per keer. Het toeval komt van buiten (`rnd`), zodat het te testen is.
export type Rnd = () => number;
const pick = (n: number, rnd: Rnd): number => Math.floor(rnd() * n);
function mixed<T>(list: readonly T[], rnd: Rnd): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = pick(i + 1, rnd);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Een losse spijker: in welke plank (van boven af), aan welke kant (-1 links, 1 rechts), en hoeveel graden die plank doorhangt. */
export interface LooseNail { plank: number; side: -1 | 1; hang: number }
/** Hoeveel graden een plank doorhangt per fase. */
export const DROOP = [0, 7, 14, 26];
/**
 * Hout: twee of drie planken (met drie losse spijkers altijd drie), en elke losse spijker in een andere plank, links of
 * rechts. Zo hangt de ene keer de bovenste plank rechts naar beneden, de andere keer de middelste links. De eerste
 * hangt het verst door, de andere een beetje.
 */
export function woodLayout(n: number, phase: number, rnd: Rnd = Math.random): { planks: number; nails: LooseNail[] } {
  const planks = n >= 3 ? 3 : rnd() < 0.5 ? 2 : 3;
  const droop = DROOP[phaseOf(phase)];
  const nails = mixed(Array.from({ length: planks }, (_, i) => i), rnd)
    .slice(0, n)
    // de eerste plank hangt het verst door, de andere maar een beetje
    .map((plank, i) => ({ plank, side: (rnd() < 0.5 ? -1 : 1) as -1 | 1, hang: droop * (i ? 0.35 + rnd() * 0.2 : 0.85 + rnd() * 0.3) }));
  return { planks, nails };
}

/** Het net: op welke rij en welke staande draad een draad geknapt is. Drie rijen en vijf staande draden. */
export const NET_GRID = { rows: 3, cols: 5 };
/**
 * Net: waar het het diepst doorhangt (van 0, links, tot 1, rechts: daar zit ook de ring om aan te trekken) en welke
 * draden geknapt zijn: elke keer andere, en nooit twee vlak naast elkaar.
 */
export function netLayout(n: number, rnd: Rnd = Math.random): { peak: number; tears: { r: number; c: number }[] } {
  const peak = 0.28 + rnd() * 0.44;
  const spots = mixed(Array.from({ length: NET_GRID.rows * NET_GRID.cols }, (_, i) => ({ r: Math.floor(i / NET_GRID.cols), c: i % NET_GRID.cols })), rnd);
  const tears: { r: number; c: number }[] = [];
  for (const s of spots) if (tears.length < n && !tears.some(t => Math.abs(t.r - s.r) + Math.abs(t.c - s.c) < 2)) tears.push(s);
  return { peak, tears };
}
/** Hoe ver het net op plek `u` (0 tot 1) doorhangt als het diepste punt bij `peak` 1 zakt: aan de palen niets. */
export function netDip(u: number, peak: number): number {
  const v = u <= peak ? u / peak : (1 - u) / (1 - peak);
  const w = Math.max(0, Math.min(1, v));
  return w * (2 - w);
}

/** De ruit in de tekening van het glas: hier loopt de barst en liggen de vlekken. */
export const PANE = { x0: 36, y0: 36, x1: 284, y1: 184 };
export type Pt = [number, number];
/**
 * Glas: een barst als zigzag met `n` stukken. Hij begint elke keer ergens anders: van de bovenrand naar beneden, van
 * links of rechts dwars over de ruit, of schuin vanuit een hoek.
 */
export function crackLine(n: number, rnd: Rnd = Math.random): Pt[] {
  const { x0, y0, x1, y1 } = PANE;
  const kind = pick(4, rnd);
  let a: Pt, b: Pt;
  if (kind === 0) {
    const x = 120 + rnd() * 80;
    a = [x, y0];
    b = [x + (rnd() - 0.5) * 80, y1 - 10];
  } else if (kind === 1 || kind === 2) {
    const y = 70 + rnd() * 70, left = kind === 1;
    a = [left ? x0 : x1, y];
    b = [left ? x1 - 40 - rnd() * 30 : x0 + 40 + rnd() * 30, y + (rnd() - 0.5) * 70];
  } else {
    const left = rnd() < 0.5;
    a = [left ? x0 + 8 : x1 - 8, y0 + 8];
    b = [left ? x1 - 60 - rnd() * 30 : x0 + 60 + rnd() * 30, y1 - 14];
  }
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
  const out: Pt[] = [a];
  for (let i = 1; i <= n; i++) {
    const f = i / n, wiggle = i === n ? 0 : (i % 2 ? 1 : -1) * (12 + rnd() * 14);
    const x = a[0] + (b[0] - a[0]) * f + nx * wiggle, y = a[1] + (b[1] - a[1]) * f + ny * wiggle;
    out.push([Math.max(x0 + 6, Math.min(x1 - 6, x)), Math.max(y0 + 6, Math.min(y1 - 6, y))]);
  }
  return out;
}
/** Hoe ver punt p van het stuk van a naar b ligt. */
export function segmentDistance(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}
/** De vlekken lijm op het glas: ergens op de ruit, niet op de barst en niet op elkaar. */
export function smudgeSpots(n: number, crack: Pt[], rnd: Rnd = Math.random): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    let best: Pt = [160, 110], far = -1;
    for (let k = 0; k < 30; k++) {
      const p: Pt = [PANE.x0 + 26 + rnd() * (PANE.x1 - PANE.x0 - 52), PANE.y0 + 22 + rnd() * (PANE.y1 - PANE.y0 - 44)];
      const d = Math.min(...crack.slice(1).map((q, j) => segmentDistance(p, crack[j], q)), ...out.map(q => Math.hypot(p[0] - q[0], p[1] - q[1])));
      if (d > far) {
        far = d;
        best = p;
      }
    }
    out.push(best);
  }
  return out;
}

// Het rekenwerk voor de duikers in het aquarium (zie diver.ts): waar het personeel de bak in kan, de weg door het
// water, waar het aan het werk gaat, en de banen van het klimmen, het springen en het eruit klimmen. Geen Three.js
// hier, zodat dit los te testen is (diveplan.test.ts).
import { TANK_WATER } from './data';
import { type Edge, type Grid, edgeKey, hangAt, tileIndex, tileXY } from './grid';

/** De tijden en maten van een duik. Tijden in tellen, maten in tegels. */
export const DIVE = {
  /** Omkleden: een draai met een sprongetje en een pof, en dan even klaarstaan met een duim omhoog. */
  suit: 1.25,
  /** Het trapje op, of het eigen laddertje op tot boven aan het glas. */
  climb: 1.25,
  /** Van de rand het water in: met de handen vooruit, of (een op de zoveel keer) een bommetje. */
  plunge: 0.85,
  cannon: 1.05,
  cannonChance: 0.35,
  /** Een poort die in de bak op een droge tegel uitkomt: het laddertje af in plaats van springen. */
  descend: 0.9,
  /** Uit het water klimmen tot hij buiten weer op de grond staat. */
  out: 1.8,
  /** Weer omkleden, en daarna droogschudden. */
  unsuit: 1.05,
  shake: 0.85,
  /** Zo snel zwemt de duiker (tegels per tel); op een droge tegel in de bak loopt hij wat langzamer. */
  swim: 0.85,
  walk: 0.7,
  /** Zo hoog hangt het midden van de duiker in het water: het water staat op TANK_WATER, de bodem op 0. */
  depth: 0.12,
  /** De bovenkant van het glas (GLASS_FRAME_GEO in view.ts) en het bordes bovenaan het trapje (STAIR in view.ts). */
  rim: 0.74,
  /** Zo hoog boven de voeten ligt het midden van het lijf (een werker is 0,66 lang). */
  waist: 0.3,
  /** Werken: zoveel keer vis gooien en zo lang per gooi, zo lang per plek poetsen, en de rest. */
  tosses: 3,
  toss: 0.8,
  scrub: 1.3,
  scoop: 1.1,
  wash: 1.6,
  heal: 3,
  fill: 1.4,
  /** Zo ver van het glas hangt de duiker als hij poetst, en zo ver van een dier of een poepje. */
  glass: 0.3,
  reach: { scoop: 0.26, wash: 0.5, heal: 0.55 },
} as const;

/**
 * Een plek waar het personeel de bak in kan: een poort in het glas (dat is een trapje, zie STAIR_GEO in view.ts) of
 * een stuk glas waar de werker met een eigen laddertje overheen klimt.
 */
export interface DiveEntry {
  e: Edge;
  /** De tegel buiten het glas: daar kleedt de werker zich om. */
  out: number;
  /** De tegel binnen het glas: daar komt hij in het water (of, achter een poort, op een droge tegel in de bak). */
  inner: number;
  /** Het trapje van een poort (true), of een eigen laddertje over het glas. */
  stair: boolean;
  /** Het midden van de rand, en de richting van buiten naar binnen. */
  ex: number;
  ey: number;
  nx: number;
  ny: number;
}

/** Een plek waar de duiker aan het werk gaat: waar zijn midden hangt, en waar hij naar kijkt en met zijn handen bij is. */
export interface DiveStop {
  gx: number;
  gy: number;
  lx: number;
  ly: number;
  /** Hoe hoog dat punt is: de rand van de voeremmer, het midden van het glas, een poepje op de bodem. */
  lh: number;
  /**
   * Bij een poepje of een dier: zo ver ervoor gaat hij hangen, aan de kant waar hij vandaan komt (zie reachStop). Dan
   * is (`gx`, `gy`) gewoon het doel zelf.
   */
  reach?: number;
}

/**
 * Wat de duiker bij zijn klus doet: vis in de voeremmer gooien, een gewone voerbak vullen (op een droge tegel in de
 * bak), het glas poetsen, een poepje oprapen, een dier wassen of een ziek dier beter maken.
 */
export type DiveWork = 'toss' | 'fill' | 'scrub' | 'scoop' | 'wash' | 'heal';

/**
 * Wat er te zien en te horen is bij een duik (zie Game.diveFx): de pof bij het omkleden (aan en uit), het laddertje
 * dat verschijnt of weggaat, de plons (gewoon of een bommetje), uit het water komen, poetsen, een vis die in de emmer
 * valt, en droogschudden.
 */
export type DiveFx = 'suit' | 'unsuit' | 'ladder' | 'splash' | 'cannon' | 'out' | 'scrub' | 'toss' | 'shake';

/** Alles wat een werker moet weten om in een bak van glas aan het werk te gaan (zie Game.divePlan). */
export interface DivePlan {
  /** Waar hij erin kan: eerst de trapjes, dan de stukken glas waar hij met zijn laddertje overheen klimt (zie entriesFor). */
  entries: [DiveEntry[], DiveEntry[]];
  /** De tegels van de bak waar hij kan komen, en welke daarvan water zijn: daar zwemt hij, op de rest loopt hij. */
  pass: ReadonlySet<number>;
  wet: ReadonlySet<number>;
  work: DiveWork;
  /** Waar hij aan het werk gaat: bij poetsen een paar plekken langs het glas, anders één plek. */
  stops: DiveStop[];
  /** Het voer, als hij een voerbak vult: dat heeft hij in zijn hand. */
  food: string | null;
  /** Waar het doel nu is, bij een dier dat beweegt; null als het er niet meer is. */
  target?: () => [number, number] | null;
  /** De dieren in de bak, waar ze nu zijn: voor een dier gaat hij even opzij. */
  crowd: () => { gx: number; gy: number }[];
}

const SIDES: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** De rand van tegel (x, y) aan de kant (dx, dy). */
export function sideEdge(x: number, y: number, dx: number, dy: number): Edge {
  return dy === -1 ? { o: 'h', x, y } : dy === 1 ? { o: 'h', x, y: y + 1 } : dx === -1 ? { o: 'v', x, y } : { o: 'v', x: x + 1, y };
}

/**
 * Waar het personeel in deze bak kan (`tiles`: de tegels van het verblijf). Een poort in de rand is een trapje: de
 * tegel ervoor moet vrij zijn, en de tegel erachter water of een vrije droge tegel. Over glas (of een kijkraam) klimt
 * de werker met een eigen laddertje, alleen waar binnen water is en buiten een vrije tegel die niet in een ander
 * verblijf ligt, niet bij de ingang van de glazen tunnel en niet waar een voeremmer hangt (`hung`: de randen met een
 * emmer). `wet`: is de tegel water in een bak van glas? `free`: staat er niets op dat in de weg staat? De trapjes
 * komen eerst.
 */
export function tankEntries(grid: Grid, tiles: readonly number[], wet: (tile: number) => boolean, free: (tile: number) => boolean, hung: ReadonlySet<string> = new Set()): DiveEntry[] {
  const inside = new Set(tiles), stairs: DiveEntry[] = [], ladders: DiveEntry[] = [];
  for (const t of tiles) {
    const [x, y] = tileXY(t);
    for (const [dx, dy] of SIDES) {
      const ox = x + dx, oy = y + dy;
      if (!grid.inBounds(ox, oy)) continue;
      const out = tileIndex(ox, oy);
      if (inside.has(out) || wet(out) || !free(out)) continue;
      const e = sideEdge(x, y, dx, dy), kind = grid.getEdge(e);
      // (naar binnen is de andere kant op; `0 - dx` en niet `-dx`, anders is het soms min nul)
      const entry: DiveEntry = { e, out, inner: t, stair: kind === 2, ex: x + 0.5 + dx * 0.5, ey: y + 0.5 + dy * 0.5, nx: 0 - dx, ny: 0 - dy };
      if (kind === 2) {
        if (wet(t) || free(t)) stairs.push(entry);
      } else if ((kind === 5 || kind === 6) && wet(t) && !grid.enclosureAt(ox, oy) && !grid.mouth(e) && !hung.has(edgeKey(e))) ladders.push(entry);
    }
  }
  return [...stairs, ...ladders];
}

/** De tegels van de bak waar de duiker kan komen: het water, en de droge tegels waar niets op staat. */
export function tankPass(tiles: readonly number[], wet: (tile: number) => boolean, free: (tile: number) => boolean): Set<number> {
  return new Set(tiles.filter(t => wet(t) || free(t)));
}

/** Hoeveel stappen elke tegel van `pass` van `from` af ligt, door de bak heen. */
export function swimSteps(grid: Grid, pass: ReadonlySet<number>, from: number): Map<number, number> {
  const steps = new Map<number, number>([[from, 0]]), queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head];
    for (const j of grid.neighbors(i)) {
      if (!pass.has(j) || steps.has(j)) continue;
      steps.set(j, steps.get(i)! + 1);
      queue.push(j);
    }
  }
  return steps;
}

/** De kortste weg door de bak van `from` naar `to`, beide meegeteld; null als er geen weg is. */
export function swimPath(grid: Grid, pass: ReadonlySet<number>, from: number, to: number): number[] | null {
  if (from === to) return [from];
  const prev = new Map<number, number>([[from, -1]]), queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head];
    for (const j of grid.neighbors(i)) {
      if (!pass.has(j) || prev.has(j)) continue;
      prev.set(j, i);
      if (j === to) {
        const path = [to];
        for (let k = i; k !== -1; k = prev.get(k)!) path.push(k);
        return path.reverse();
      }
      queue.push(j);
    }
  }
  return null;
}

/**
 * Waar de werker de bak in gaat om bij tegel `goal` te komen, in twee groepjes: eerst de trapjes waarvandaan hij er
 * kan komen (een poort in het glas is de deur van het aquarium), dan de stukken glas die er het dichtst bij liggen
 * (daar klimt hij met een laddertje over). De werker loopt naar het dichtstbijzijnde trapje, en kan hij daar niet
 * komen, naar het dichtstbijzijnde stuk glas. Beide leeg: hij kan er niet komen.
 */
export function entriesFor(grid: Grid, entries: readonly DiveEntry[], pass: ReadonlySet<number>, goal: number): [DiveEntry[], DiveEntry[]] {
  const steps = swimSteps(grid, pass, goal);
  const ok = entries.filter(e => steps.has(e.inner));
  const ladders = ok.filter(e => !e.stair);
  const best = Math.min(...ladders.map(e => steps.get(e.inner)!));
  return [ok.filter(e => e.stair), ladders.filter(e => steps.get(e.inner)! <= best + 1)];
}

/** De richting van buiten naar binnen bij een voeremmer met stand `rot` (zie hangAt in grid.ts). */
const INWARD: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** De rand waar een voeremmer met stand `rot` aan hangt: noord, west, zuid of oost (zie hangAt in grid.ts). */
export function bucketEdge(x: number, y: number, rot: number): Edge {
  const [nx, ny] = INWARD[((rot % 4) + 4) % 4];
  return sideEdge(x, y, -nx, -ny);
}

/**
 * Bij de voeremmer op tegel (x, y) met stand `rot`: de duiker komt boven, naast de emmer en een stukje van het glas,
 * en gooit de vis over de rand. De emmer hangt binnen tegen het glas (zie BUCKET_GEO in view.ts: 0,2 van het glas,
 * de rand op 0,75 hoog). Hij komt aan de oost- of zuidkant van de emmer: daar staat de camera als je niet draait, dan
 * zit het glijgootje niet voor hem. En ver genoeg opzij, zodat een dolfijn die onder de emmer eet er nog naast past.
 */
export function bucketStop(x: number, y: number, rot: number): DiveStop {
  const [hx, hy] = hangAt(x, y, rot), [nx, ny] = INWARD[((rot % 4) + 4) % 4];
  return { gx: hx + nx * 0.36 + Math.abs(ny) * 0.33, gy: hy + ny * 0.36 + Math.abs(nx) * 0.33, lx: hx + nx * 0.2, ly: hy + ny * 0.2, lh: 0.74 };
}

/** De plekken in de volgorde waarin de duiker ze vanaf (`fx`, `fy`) afzwemt: steeds naar de dichtstbijzijnde die nog over is. */
export function orderStops<T extends { gx: number; gy: number }>(stops: readonly T[], fx: number, fy: number): T[] {
  const left = [...stops], tour: T[] = [];
  let ax = fx, ay = fy;
  while (left.length) {
    const next = left.reduce((a, b) => (Math.hypot(b.gx - ax, b.gy - ay) < Math.hypot(a.gx - ax, a.gy - ay) ? b : a));
    left.splice(left.indexOf(next), 1);
    tour.push(next);
    [ax, ay] = [next.gx, next.gy];
  }
  return tour;
}

/**
 * Plekken langs het glas om te poetsen: hooguit `most`, goed verspreid over de bak, in de volgorde waarin de duiker
 * ze vanaf `from` afzwemt (steeds de dichtstbijzijnde). Elke plek ligt DIVE.glass van het glas af, met de neus ernaartoe.
 */
export function scrubStops(grid: Grid, tiles: readonly number[], wet: (tile: number) => boolean, from: [number, number], most = 3): DiveStop[] {
  const inside = new Set(tiles), spots: DiveStop[] = [];
  for (const t of tiles) {
    if (!wet(t)) continue;
    const [x, y] = tileXY(t);
    for (const [dx, dy] of SIDES) {
      const ox = x + dx, oy = y + dy;
      if (grid.inBounds(ox, oy) && inside.has(tileIndex(ox, oy))) continue;
      const kind = grid.getEdge(sideEdge(x, y, dx, dy));
      if (kind !== 2 && kind !== 5 && kind !== 6) continue;
      const ex = x + 0.5 + dx * 0.5, ey = y + 0.5 + dy * 0.5;
      spots.push({ gx: ex - dx * DIVE.glass, gy: ey - dy * DIVE.glass, lx: ex, ly: ey, lh: TANK_WATER * 0.5 });
    }
  }
  if (!spots.length) return [];
  const n = Math.min(most, Math.max(2, Math.round(spots.length / 4)), spots.length);
  const dist = (a: { gx: number; gy: number }, b: { gx: number; gy: number }): number => Math.hypot(a.gx - b.gx, a.gy - b.gy);
  const start = { gx: from[0], gy: from[1] };
  // verspreid: eerst de plek het dichtst bij, dan steeds de plek die het verst van alle gekozen plekken ligt
  const chosen = [spots.reduce((a, b) => (dist(b, start) < dist(a, start) ? b : a))];
  while (chosen.length < n) {
    let best = spots[0], far = -1;
    for (const s of spots) {
      const d = Math.min(...chosen.map(c => dist(c, s)));
      if (d > far) [best, far] = [s, d];
    }
    chosen.push(best);
  }
  // en dan in de volgorde van zwemmen
  return orderStops(chosen, from[0], from[1]);
}

/**
 * Waar de duiker gaat hangen om bij een punt (`lx`, `ly`) te werken dat hij vanaf (`fx`, `fy`) nadert: `reach` ervoor,
 * aan de kant waar hij vandaan komt. Hangt hij er al bovenop, dan schuift hij een stukje terug langs zijn `heading`.
 */
export function reachStop(lx: number, ly: number, lh: number, fx: number, fy: number, reach: number, heading = 0): DiveStop {
  let dx = fx - lx, dy = fy - ly;
  const d = Math.hypot(dx, dy);
  if (d < 0.05) [dx, dy] = [-Math.sin(heading), -Math.cos(heading)];
  else [dx, dy] = [dx / d, dy / d];
  return { gx: lx + dx * reach, gy: ly + dy * reach, lx, ly, lh };
}

// ------------------------------------------------------------ de banen
/**
 * Een stand van de duiker langs een baan bij het glas: `d` hoe ver zijn midden buiten het glas is (negatief: binnen),
 * `y` hoe hoog zijn midden is, `pitch` hoe ver hij voorover ligt (0 rechtop, een halve pi plat op zijn buik),
 * `tuck` hoe ver hij zich oprolt (een bommetje), `turn` of hij naar binnen kijkt (0) of naar buiten (1, een halve
 * draai), en `climb` of hij klimt (handen omhoog, voeten op de sporten) of loopt.
 */
export interface Pose {
  d: number;
  y: number;
  pitch: number;
  tuck: number;
  turn: number;
  climb: number;
}

type Key = [t: number, d: number, y: number, pitch?: number, tuck?: number, turn?: number, climb?: number];

const smooth = (k: number): number => {
  const t = Math.min(1, Math.max(0, k));
  return t * t * (3 - 2 * t);
};

/** Tussen twee standen in: zacht op gang en zacht tot stilstand. */
function along(keys: Key[], u: number): Pose {
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = smooth((u - a[0]) / Math.max(1e-6, b[0] - a[0]));
  const mix = (n: number, fallback: number): number => {
    const p = (a[n] as number | undefined) ?? fallback, q = (b[n] as number | undefined) ?? p;
    return p + (q - p) * k;
  };
  return { d: mix(1, 0), y: mix(2, 0), pitch: mix(3, 0), tuck: mix(4, 0), turn: mix(5, 0), climb: mix(6, 0) };
}

/** De treden van het trapje (zie STAIR in view.ts): vier treden van 0,1 diep, de bovenste op de hoogte van het glas. */
export function stairHeight(d: number): number {
  if (d >= 0.44) return 0;
  const step = Math.min(3, Math.max(0, Math.floor((d - 0.04) / 0.1)));
  return DIVE.rim * (1 - step / 4);
}

const WAIST = DIVE.waist;
/** Het trapje op: vier treden, met bij elke tree een stapje. Hij staat daarna boven op het bordes, tegen het glas. */
const STAIR_UP: Key[] = [[0, 0.5, WAIST], [0.16, 0.39, WAIST + 0.185], [0.36, 0.29, WAIST + 0.37], [0.56, 0.19, WAIST + 0.555], [0.78, 0.1, WAIST + DIVE.rim], [1, 0.1, WAIST + DIVE.rim]];
/** Het laddertje op: naar het glas toe stappen en dan drie sporten omhoog. */
const LADDER_UP: Key[] = [[0, 0.5, WAIST], [0.2, 0.27, WAIST, 0, 0, 0, 1], [0.45, 0.25, WAIST + 0.18, 0.1, 0, 0, 1], [0.7, 0.24, WAIST + 0.36, 0.12, 0, 0, 1], [1, 0.23, WAIST + 0.52, 0.15, 0, 0, 1]];

/** Klimmen tot boven aan het glas (`u` van 0 tot 1). */
export function climbPose(u: number, stair: boolean): Pose {
  return along(stair ? STAIR_UP : LADDER_UP, u);
}

/** Waar hij boven aan het glas staat als hij gaat springen. */
export const climbTop = (stair: boolean): Pose => climbPose(1, stair);

/**
 * Van boven aan het glas het water in. Met de handen vooruit: een boogje over het glas en met het hoofd eerst het
 * water in, en dan plat gaan liggen. Een bommetje: hoog opspringen, opgerold neerploffen (rechtop), en onder water
 * weer uitstrekken. Waar zijn midden door het wateroppervlak (TANK_WATER) gaat, spat het.
 */
export function plungePose(u: number, stair: boolean, cannon: boolean): Pose {
  const top = climbTop(stair);
  const keys: Key[] = cannon
    ? [[0, top.d, top.y, top.pitch], [0.14, top.d + 0.02, top.y - 0.05, -0.15, 0.4], [0.36, -0.12, top.y + 0.3, -0.1, 1], [0.56, -0.4, TANK_WATER + 0.05, 0, 1], [0.78, -0.46, DIVE.depth + 0.06, 0.6, 0.6], [1, -0.5, DIVE.depth, Math.PI / 2, 0]]
    : [[0, top.d, top.y, top.pitch], [0.18, top.d + 0.03, top.y - 0.05, 0.25], [0.45, -0.1, top.y + 0.18, 1.3], [0.7, -0.36, TANK_WATER - 0.02, 2.3], [1, -0.5, DIVE.depth, Math.PI / 2]];
  return along(keys, u);
}

/** Zo ver binnen het glas begint hij aan het eruit klimmen. */
export const OUT_FROM = -0.4;

/**
 * Eruit klimmen: rechtop gaan staan met zijn gezicht naar het glas, het laddertje binnen op, over de rand, en dan
 * buiten het trapje af (met zijn gezicht naar buiten) of het eigen laddertje af (met zijn gezicht weer naar het glas),
 * tot hij op de tegel buiten staat. `from`: zo hangt (of staat) hij als hij begint; anders plat in het water.
 */
export function outPose(u: number, stair: boolean, from?: { y: number; pitch: number }): Pose {
  const inside: Key[] = [[0, OUT_FROM, from?.y ?? DIVE.depth, from?.pitch ?? Math.PI / 2, 0, 1], [0.16, -0.24, WAIST, 0.1, 0, 1, 1],[0.32, -0.23, WAIST + 0.2, 0.1, 0, 1, 1], [0.48, -0.22, WAIST + 0.42, 0.15, 0, 1, 1]];
  const keys: Key[] = stair
    ? [...inside, [0.62, -0.02, WAIST + DIVE.rim + 0.12, 0.5, 0, 1, 0.5], [0.72, 0.1, WAIST + DIVE.rim, 0, 0, 1, 0], [0.79, 0.19, WAIST + 0.555, 0, 0, 1, 0], [0.86, 0.29, WAIST + 0.37, 0, 0, 1, 0], [0.93, 0.39, WAIST + 0.185, 0, 0, 1, 0], [1, 0.5, WAIST, 0, 0, 1, 0]]
    : [...inside, [0.62, -0.02, WAIST + DIVE.rim + 0.12, 0.5, 0, 1, 1], [0.72, 0.22, WAIST + 0.5, 0.1, 0, 0, 1], [0.86, 0.24, WAIST + 0.22, 0.1, 0, 0, 1], [0.94, 0.25, WAIST, 0, 0, 0, 1], [1, 0.5, WAIST, 0, 0, 0, 0]];
  return along(keys, u);
}

/** Achter een poort die op een droge tegel in de bak uitkomt: het laddertje binnen af, en een stapje de bak in. */
export function descendPose(u: number, stair: boolean): Pose {
  const top = climbTop(stair);
  return along([[0, top.d, top.y], [0.3, -0.02, top.y + 0.1, 0.4, 0, 0, 1], [0.5, -0.22, WAIST + 0.42, 0.1, 0, 1, 1], [0.8, -0.23, WAIST, 0, 0, 1, 1], [1, -0.5, WAIST, 0, 0, 0]], u);
}

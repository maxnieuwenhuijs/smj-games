// Klimmers in de bomen en in de klimboom. Een aap klimt langs de stam omhoog, gaat bovenop de kruin zitten of hangt
// aan een tak en zwaait, en slingert of springt naar een boom ernaast. De maki springt rechtop van stam naar stam, de
// luiaard hangt heel langzaam ondersteboven onder een tak, de koala houdt de stam vast en soest, de rode panda ligt
// languit op de kruin, en de gorilla en de panda klimmen alleen een stukje. In de klimboom (de slaapplek 'climb')
// zitten en slapen ze op de planken. Hier staan wie er klimt, hoe de bomen eruitzien en hoe een klimtocht gaat (een
// plan, zie aloft.ts); animal.ts kiest wanneer en tekent het.
//
// Een soort laten klimmen: zet hem in CLIMBERS met zijn tempo en wat hij boven doet. Meer hoeft niet: elke boom en
// elke klimboom in zijn verblijf doet dan mee.
import { CLIMB_PITCH, Path, hangRoot, type Body, type P3, type Plan } from './aloft';
import type { PropKind, SpeciesId } from './data';

/**
 * Wat een klimmer boven doet: `top` bovenop de kruin zitten en rondkijken, `hang` aan een tak hangen en zwaaien,
 * `upside` ondersteboven onder een tak hangen (de luiaard), `cling` de stam vasthouden en soezen (de koala) en
 * `lounge` languit op de kruin liggen met de poten en de staart naar beneden (de rode panda).
 */
export type ClimbMove = 'top' | 'hang' | 'upside' | 'cling' | 'lounge';

export interface Climber {
  /** Hoe snel het dier langs de stam klimt, in tegels per tel. */
  speed: number;
  /** Wat het boven doet: elke keer een gok uit dit lijstje (wat er vaker in staat, komt vaker). */
  moves: ClimbMove[];
  /** Hoe graag het klimt: de kans dat een blij dier dat het nu niets te doen heeft, een boom in gaat. */
  often: number;
  /** Zo lang blijft het boven (tellen, van tot). */
  stay: [number, number];
  /** Naar een boom ernaast: hand over hand slingeren (`swing`) of rechtop springen van stam naar stam (`upright`). */
  across?: 'swing' | 'upright';
  /** Alleen een klein stukje omhoog en weer omlaag (zware dieren: gorilla, panda). */
  low?: boolean;
  /** In welke bomen het klimt (zonder: boom en palm). */
  trees?: PropKind[];
}

/** De klimmers. Een nieuwe soort erbij: zie het begin van dit bestand. */
export const CLIMBERS: Partial<Record<SpeciesId, Climber>> = {
  monkey: { speed: 0.9, moves: ['hang', 'top', 'hang'], often: 0.34, stay: [5, 9], across: 'swing' },
  lemur: { speed: 1.0, moves: ['top', 'cling', 'hang'], often: 0.3, stay: [5, 9], across: 'upright' },
  sloth: { speed: 0.1, moves: ['upside'], often: 0.45, stay: [16, 26] },
  koala: { speed: 0.32, moves: ['cling'], often: 0.36, stay: [10, 18] },
  redpanda: { speed: 0.6, moves: ['lounge', 'top'], often: 0.28, stay: [7, 12] },
  gorilla: { speed: 0.45, moves: ['cling'], often: 0.08, stay: [2.5, 4], low: true, trees: ['oak'] },
  panda: { speed: 0.35, moves: ['cling'], often: 0.1, stay: [2.5, 4.5], low: true },
};

/** De bomen waar een klimmer zonder eigen lijstje in klimt: de loofboom en de palm (in een den kan je niet goed zitten). */
export const CLIMB_TREES: PropKind[] = ['oak', 'coco'];

/**
 * Hoe een boom uit Natuur eruitziet, voor een boom op ware grootte (tegels; zie DECOR_PARTS.tree, .palm en .pine in
 * view.ts): de stam (`trunk` de straal, tot `bare` hoog te zien), bovenop de kruin (`top`) en de tak om aan te hangen:
 * hoe hoog (`hang`) en hoe ver van de stam (`reach`). De den is alleen voor vogels: die zitten op de punt.
 */
export interface TreeShape {
  trunk: number;
  bare: number;
  top: number;
  hang: number;
  reach: number;
}
export const TREE_SHAPE: Partial<Record<PropKind, TreeShape>> = {
  oak: { trunk: 0.085, bare: 0.55, top: 1.58, hang: 0.66, reach: 0.41 },
  coco: { trunk: 0.07, bare: 1.0, top: 1.12, hang: 1.18, reach: 0.4 },
  fir: { trunk: 0.06, bare: 0.25, top: 1.5, hang: 0, reach: 0 },
};

/** Een vast toevalsgetal bij een plek: dezelfde som als `hash` in view.ts. */
const hash = (x: number, y: number, k = 0): number => {
  const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Hoe groot een natuurding getekend wordt, met het midden op (gx, gy): hoe breed en hoe hoog vergeleken met ware
 * grootte. Dezelfde som als in `syncProps` (view.ts), zodat het dier echt op de boom zit en niet ernaast.
 */
export function propSize(gx: number, gy: number): [wide: number, tall: number] {
  const a = Math.round(gx * 4), b = Math.round(gy * 4), s = 0.85 + hash(a, b, 1) * 0.3;
  return [s, s * (0.9 + hash(a, b, 3) * 0.25)];
}

/** Een boom in een verblijf: waar hij staat (het midden van zijn tegel) en wat voor boom. */
export interface TreeAt {
  x: number;
  y: number;
  prop: PropKind;
}

/** De maten van deze ene boom (met zijn eigen grootte). */
export function treeSize(tree: TreeAt): TreeShape {
  const shape = TREE_SHAPE[tree.prop] ?? TREE_SHAPE.oak!, [wide, tall] = propSize(tree.x, tree.y);
  return { trunk: shape.trunk * wide, bare: shape.bare * tall, top: shape.top * tall, hang: shape.hang * tall, reach: shape.reach * wide };
}

/** Alles wat een klimtocht nodig heeft. */
export interface ClimbCtx {
  body: Body;
  style: Climber;
  /** Waar het dier staat als het begint. */
  from: [number, number];
  /** De kant van de kijker, gezien vanaf de boom (radialen): daar laat het dier zich zien. */
  view: number;
  /** Plekken op de grond om aan het eind naartoe te springen: het midden van de vrije tegels naast de boom. */
  feet: [number, number][];
  /** Een boom vlakbij om naartoe te slingeren of te springen, met zijn eigen vrije plekken. */
  next?: { tree: TreeAt; feet: [number, number][] } | null;
  rnd: () => number;
}

/** Hoe snel een klimmer de paar stapjes naar de stam loopt (tegels per tel). */
const WALK = 0.5;
/** Zo ver van de stam staan de voeten van een klimmer (boven op de schors). */
const BARK = 0.015;
/** Zo hoog hangt een dier nog aan de stam voor het eraf springt. */
const HOP_FROM = 0.12;
/** Hand over hand naar een boom ernaast kan alleen als de kruinen elkaar bijna raken (hooguit zover uit elkaar, in tegels); verder weg springt het. */
export const SWING_ACROSS = 1.5;

const heading = (fx: number, fy: number, tx: number, ty: number): number => Math.atan2(tx - fx, ty - fy);
const pick = <T>(list: readonly T[], rnd: () => number): T => list[Math.floor(rnd() * list.length) % list.length];
const span = ([lo, hi]: [number, number], rnd: () => number): number => lo + (hi - lo) * rnd();

/** Het punt op de schors aan de kant van (fx, fy), op hoogte h. */
function bark(tree: TreeAt, size: TreeShape, fx: number, fy: number, h: number, extra = 0): P3 {
  let dx = fx - tree.x, dy = fy - tree.y;
  const d = Math.hypot(dx, dy) || 1;
  dx /= d;
  dy /= d;
  return [tree.x + dx * (size.trunk + BARK + extra), tree.y + dy * (size.trunk + BARK + extra), h];
}

/** Naar de stam lopen en er rechtop tegenaan gaan staan. */
function toTrunk(path: Path, tree: TreeAt, size: TreeShape, rest: number): void {
  const p = bark(tree, size, path.x, path.y, 0), far = Math.hypot(p[0] - path.x, p[1] - path.y), face = heading(p[0], p[1], tree.x, tree.y);
  if (far > 0.03) path.add('walk', far / WALK, p, { clip: 'Walk', speed: 1.3, face: heading(path.x, path.y, p[0], p[1]), face2: face });
  path.add('rear', 0.4 * rest, null, { p1: CLIMB_PITCH, face2: face });
}

/** Langs de stam naar hoogte h; boven de kale stam (in het blad) gaat het wat vlotter, daar zie je het dier toch niet. */
function climbTo(path: Path, size: TreeShape, to: P3, speed: number): void {
  const bare = size.bare;
  if (path.h < bare - 0.05 && to[2] > bare + 0.05) {
    const k = (bare - path.h) / (to[2] - path.h);
    const mid: P3 = [path.x + (to[0] - path.x) * k, path.y + (to[1] - path.y) * k, bare];
    path.add('climb', (bare - path.h) / speed, mid);
    path.cue('leaves');
    path.add('climb', (to[2] - bare) / (speed * 1.5), to);
  } else if (path.h > bare + 0.05 && to[2] < bare - 0.05) {
    const k = (path.h - bare) / (path.h - to[2]);
    const mid: P3 = [path.x + (to[0] - path.x) * k, path.y + (to[1] - path.y) * k, bare];
    path.add('climb', (path.h - bare) / (speed * 1.5), mid);
    path.cue('leaves');
    path.add('climb', (bare - to[2]) / speed, to);
  } else path.add('climb', Math.abs(to[2] - path.h) / speed + 0.05, to);
}

/** Van de stam af springen naar een vrije plek ernaast. */
function hopDown(path: Path, foot: [number, number], slow: boolean): void {
  const far = Math.hypot(foot[0] - path.x, foot[1] - path.y);
  path.add('hop', slow ? 1.2 + far : 0.38 + far * 0.4, [foot[0], foot[1], 0], { p1: 0, face2: heading(path.x, path.y, foot[0], foot[1]) });
  path.cue('land');
}

/** De vrije plek waar het dier het snelst naartoe kan (het dichtst bij de kant van de kijker als het niet uitmaakt). */
function nearFoot(feet: [number, number][], x: number, y: number, rnd: () => number): [number, number] {
  let best = feet[0], bestD = Infinity;
  for (const f of feet) {
    const d = Math.hypot(f[0] - x, f[1] - y) + rnd() * 0.3;
    if (d < bestD) {
      bestD = d;
      best = f;
    }
  }
  return best;
}

/**
 * Een klimtocht in een boom: naar de stam lopen, omhoog, boven iets doen (`move`), misschien naar de boom ernaast,
 * weer omlaag en eraf springen. Het plan eindigt altijd weer op de grond.
 */
export function treePlan(tree: TreeAt, move: ClimbMove, ctx: ClimbCtx): Plan {
  const { body, style, rnd } = ctx, size = treeSize(tree), speed = style.speed, slow = speed < 0.2;
  const path = new Path(ctx.from[0], ctx.from[1], 0, heading(ctx.from[0], ctx.from[1], tree.x, tree.y));
  toTrunk(path, tree, size, slow ? 2.5 : 1);
  // de kant van de kijker, met een beetje toeval: daar zit of hangt het dier
  const side = ctx.view + (rnd() - 0.5) * 1.1;
  const stay = span(style.stay, rnd);
  let at = tree, here = size, feet = ctx.feet;
  // naar een boom ernaast: slingeren of springen (de kruinen raken elkaar bijna, of er zit een klein gat tussen)
  const next = ctx.next && style.across && rnd() < 0.6 ? ctx.next : null;
  if (move === 'top' || move === 'lounge') {
    const lounge = move === 'lounge';
    const entry = Math.max(size.bare, size.top - body.tall * 0.95);
    climbTo(path, size, bark(tree, size, path.x, path.y, entry), speed);
    const seat = (t: TreeAt, s: TreeShape, dir: number): P3 => [t.x + Math.sin(dir) * 0.08, t.y + Math.cos(dir) * 0.08, s.top];
    path.cue('leaves');
    path.add('mount', 0.75, seat(tree, size, side), { p1: 0, face2: side + Math.PI * 0.15 * (rnd() - 0.5), clip: 'Walk', speed: 1.5 });
    path.add('sit', next ? stay * 0.55 : stay, null, { clip: lounge ? 'Lie' : 'Sit', style: lounge ? 'lounge' : '' });
    if (next) {
      // van kruin naar kruin springen
      const there = treeSize(next.tree), to = seat(next.tree, there, side), dist = Math.hypot(to[0] - path.x, to[1] - path.y);
      path.cue('cry', 0.1);
      path.add('leap', 0.8 + dist * 0.28, to, { arc: 0.15 + dist * 0.08, face2: heading(path.x, path.y, to[0], to[1]), p1: 0 });
      path.cue('leaves', -0.1);
      path.add('sit', stay * 0.5, null, { clip: lounge ? 'Lie' : 'Sit', style: lounge ? 'lounge' : '', face2: side });
      at = next.tree;
      here = there;
      feet = next.feet;
    }
    const foot = nearFoot(feet, path.x, path.y, rnd), down = bark(at, here, foot[0], foot[1], entry);
    path.cue('leaves');
    path.add('mount', 0.7, down, { p1: CLIMB_PITCH, face2: heading(down[0], down[1], at.x, at.y), clip: 'Walk', speed: 1.5 });
    climbTo(path, here, bark(at, here, foot[0], foot[1], HOP_FROM), speed);
    hopDown(path, foot, slow);
    return path.plan(foot, 'perch');
  }
  if (move === 'hang') {
    // langs de stam tot de handen bij de tak zijn, dan hand over hand naar buiten, aan de kant van de kijker (of aan
    // de kant van de boom ernaast, als de kruinen elkaar bijna raken: dan slingert het er hand over hand naartoe)
    const across = next && Math.hypot(next.tree.x - tree.x, next.tree.y - tree.y) <= SWING_ACROSS ? next : null;
    const grab = (t: TreeAt, s: TreeShape, fx: number, fy: number): P3 => bark(t, s, fx, fy, s.hang, 0.06);
    const out = (t: TreeAt, s: TreeShape, dir: number): P3 => [t.x + Math.sin(dir) * s.reach, t.y + Math.cos(dir) * s.reach, s.hang];
    const start = grab(tree, size, path.x, path.y), faceIn = heading(path.x, path.y, tree.x, tree.y), d0 = -Math.PI / 2 - CLIMB_PITCH;
    const [rx, ry, rh] = hangRoot(start, faceIn, d0, body);
    climbTo(path, size, [rx, ry, rh], speed);
    path.cue('leaves');
    const branch = out(tree, size, across ? heading(tree.x, tree.y, across.tree.x, across.tree.y) + (rnd() - 0.5) * 0.5 : side);
    swingTo(path, start, branch, faceIn, heading(start[0], start[1], branch[0], branch[1]), body, d0, 0);
    path.add('hang', across ? stay * 0.5 : stay, hangAt(branch, path.face, 0, body), { ha: branch, hb: branch, d1: 0, style: rnd() < 0.5 ? 'wave' : '' });
    let hand = branch;
    if (across) {
      // naar de tak van de boom ernaast slingeren
      const there = treeSize(across.tree), dir = heading(across.tree.x, across.tree.y, tree.x, tree.y) + (rnd() - 0.5) * 0.5;
      const other = out(across.tree, there, dir);
      path.cue('cry', 0.2);
      swingTo(path, hand, other, path.face, heading(hand[0], hand[1], other[0], other[1]), body, 0, 0);
      path.cue('leaves', -0.2);
      path.add('hang', stay * 0.45, hangAt(other, path.face, 0, body), { ha: other, hb: other, d1: 0 });
      hand = other;
      at = across.tree;
      here = there;
      feet = across.feet;
    }
    // terug naar de stam, omlaag en eraf
    const foot = nearFoot(feet, hand[0], hand[1], rnd), back = grab(at, here, foot[0], foot[1]), faceBack = heading(back[0], back[1], at.x, at.y);
    swingTo(path, hand, back, path.face, faceBack, body, 0, d0);
    path.cue('leaves', -0.2);
    climbTo(path, here, bark(at, here, foot[0], foot[1], HOP_FROM), speed);
    hopDown(path, foot, slow);
    return path.plan(foot, 'hang');
  }
  if (move === 'upside') {
    // de luiaard: tot net onder de tak, heel langzaam ondersteboven gaan hangen, lang blijven hangen, en terug
    const hc = Math.max(0.15, size.hang - body.tall * 0.55);
    climbTo(path, size, bark(tree, size, path.x, path.y, hc), speed);
    const branch: P3 = [tree.x + Math.sin(side) * size.reach * 0.75, tree.y + Math.cos(side) * size.reach * 0.75, size.hang - 0.03];
    path.cue('leaves');
    path.add('flip', 3.2, branch, { p1: 0, r1: Math.PI, face2: side, clip: 'Idle', speed: 0.4 });
    path.add('upside', stay, null, { clip: 'Idle', speed: 0.4 });
    const foot = nearFoot(feet, branch[0], branch[1], rnd), back = bark(tree, size, foot[0], foot[1], hc);
    path.add('flip', 3.2, back, { p1: CLIMB_PITCH, r1: 0, face2: heading(back[0], back[1], tree.x, tree.y), clip: 'Idle', speed: 0.4 });
    path.cue('leaves', -1);
    climbTo(path, size, bark(tree, size, foot[0], foot[1], HOP_FROM), speed);
    hopDown(path, foot, slow);
    return path.plan(foot, 'hang');
  }
  // cling: de stam vasthouden (de koala net onder de kruin, een zwaar dier alleen een klein stukje boven de grond), aan
  // de kant van de kijker: aan de andere kant van de stam verdwijnt het van boven gezien achter de kruin. Het legt zijn
  // wang tegen de stam, dus je ziet zijn kop van opzij.
  const hc = style.low ? Math.min(0.24, size.bare * 0.45) : Math.max(0.2, Math.min(size.bare * 0.75, size.bare - body.tall * 0.5));
  climbTo(path, size, bark(tree, size, path.x, path.y, hc), speed);
  around(path, tree, bark(tree, size, tree.x + Math.sin(ctx.view), tree.y + Math.cos(ctx.view), hc), slow);
  path.add('cling', stay, null, { style: style.low ? '' : 'doze', clip: 'Idle', speed: 0.5 });
  if (next && style.across === 'upright' && rnd() < 0.8) {
    // de maki springt rechtop naar de stam ernaast, en draait in de lucht om
    const there = treeSize(next.tree), land = bark(next.tree, there, tree.x, tree.y, hc);
    const from = bark(tree, size, next.tree.x, next.tree.y, hc);
    around(path, tree, from, slow);
    path.cue('cry', 0.1);
    path.add('leap', 1.1 + Math.hypot(land[0] - from[0], land[1] - from[1]) * 0.25, land, { style: 'upright', arc: 0.25, face2: heading(land[0], land[1], next.tree.x, next.tree.y), p1: CLIMB_PITCH });
    path.cue('leaves', -0.15);
    path.add('cling', stay * 0.5, null, { clip: 'Idle', speed: 0.5 });
    at = next.tree;
    here = there;
    feet = next.feet;
  }
  const foot = nearFoot(feet, path.x, path.y, rnd);
  around(path, at, bark(at, here, foot[0], foot[1], path.h), slow);
  climbTo(path, here, bark(at, here, foot[0], foot[1], HOP_FROM), speed);
  hopDown(path, foot, slow);
  return path.plan(foot, style.low ? 'climb' : 'hang');
}

/** Om de stam heen schuiven naar punt `to` op de schors (als het niet al zo goed als daar is). */
function around(path: Path, tree: TreeAt, to: P3, slow: boolean): void {
  const d = Math.atan2(to[0] - tree.x, to[1] - tree.y) - Math.atan2(path.x - tree.x, path.y - tree.y), turn = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
  if (turn < 0.3) return;
  path.add('climb', (slow ? 3 : 0.45) + turn * (slow ? 1.5 : 0.25), to, { style: 'around', ha: [tree.x, tree.y, 0], face2: heading(to[0], to[1], tree.x, tree.y) });
}

/**
 * Hand over hand van `from` naar `to` (de handen), en waar de voeten dan zijn. `d0` en `d1`: hoe ver het lijf naar
 * voren hangt aan het begin en aan het eind (zie hangRoot), zodat het aansluit op het klimmen of hangen ervoor en erna.
 */
function swingTo(path: Path, from: P3, to: P3, face: number, face2: number, body: Body, d0: number, d1: number): void {
  const dist = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  path.add('swing', 0.55 + dist * 1.35, hangAt(to, face2, d1, body), { ha: from, hb: to, face, face2, d0, d1, p1: -Math.PI / 2 - d1 });
}

/** Waar de voeten zijn als het dier aan `hand` hangt (zie hangRoot). */
function hangAt(hand: P3, face: number, swing: number, body: Body): P3 {
  const [x, y, h] = hangRoot(hand, face, swing, body);
  return [x, y, h];
}

// ------------------------------------------------------------ de klimboom
/**
 * De klimboom (slaapplek 'climb', zie CLIMB_GEO in view.ts), op ware grootte en ongedraaid, gemeten vanaf het midden
 * van de tegel: de stam in de hoek, een lage plank langs x en een hoge plank langs z, en bovenop een pluk blad.
 * `at`: waar je op een plank zit, `along`: de richting van de plank, `h`: hoe hoog de bovenkant is.
 */
export const KLIMBOOM = {
  trunk: [-0.3, -0.3] as [number, number],
  r: 0.1,
  planks: [
    { at: [0.12, -0.3] as [number, number], along: [1, 0] as [number, number], h: 0.63 },
    { at: [-0.3, 0.12] as [number, number], along: [0, 1] as [number, number], h: 0.93 },
  ],
};

/** Een klimboom: op welke tegel, en hoeveel kwartslagen gedraaid. */
export interface BedAt {
  x: number;
  y: number;
  rot: number;
}

/** Een punt van de klimboom (ongedraaid gemeten vanaf het midden van de tegel) op het raster. */
export function bedPoint(bed: BedAt, lx: number, lz: number): [number, number] {
  const a = (bed.rot * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a);
  return [bed.x + 0.5 + lx * c + lz * s, bed.y + 0.5 - lx * s + lz * c];
}

/** Een richting van de klimboom (ongedraaid) als kijkrichting op het raster. */
export function bedHeading(bed: BedAt, lx: number, lz: number): number {
  const a = (bed.rot * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a);
  return Math.atan2(lx * c + lz * s, -lx * s + lz * c);
}

/** Waar een dier op de klimboom zit: welke plank, de plek en zijn kijkrichting. */
export interface BedSeat {
  plank: number;
  at: P3;
  face: number;
}

/** Een plek op een plank van de klimboom; `shift` (-1 tot 1) schuift wat langs de plank, zodat twee dieren niet op elkaar zitten. */
export function bedSeat(bed: BedAt, plank: number, shift: number, facing: number): BedSeat {
  const p = KLIMBOOM.planks[plank], [lx, lz] = p.at, [ax, az] = p.along;
  const [x, y] = bedPoint(bed, lx + ax * shift * 0.16, lz + az * shift * 0.16);
  // langs de plank kijken, de kant op die het dichtst bij `facing` ligt
  const along = bedHeading(bed, ax, az), face = Math.cos(along - facing) >= 0 ? along : along + Math.PI;
  return { plank, at: [x, y, p.h], face };
}

/** Het punt op de stam van de klimboom aan de kant van een plank, op hoogte h. */
function bedBark(bed: BedAt, plank: number, h: number): P3 {
  const [tx, tz] = KLIMBOOM.trunk, [ax, az] = KLIMBOOM.planks[plank].along, r = KLIMBOOM.r + BARK;
  const [x, y] = bedPoint(bed, tx + ax * r, tz + az * r);
  return [x, y, h];
}

/**
 * In de klimboom klimmen: naar de stam, omhoog langs de stam tot een plank, en erop gaan zitten (`clip`: zitten,
 * liggen of slapen) voor `seconds` tellen. `stay`: blijft het dier daarna boven (dan klimt het pas weer omlaag als het
 * opstaat, zie bedDown), of komt het meteen weer naar beneden?
 */
export function bedPlan(bed: BedAt, seat: BedSeat, ctx: ClimbCtx, clip: string, seconds: number, stay: boolean): Plan {
  const { style } = ctx, speed = style.speed, slow = speed < 0.2;
  const path = new Path(ctx.from[0], ctx.from[1], 0, 0);
  const base = bedBark(bed, seat.plank, 0), [tx, tz] = KLIMBOOM.trunk, [cx, cy] = bedPoint(bed, tx, tz), face = heading(base[0], base[1], cx, cy);
  const far = Math.hypot(base[0] - path.x, base[1] - path.y);
  path.face = far > 0.03 ? heading(path.x, path.y, base[0], base[1]) : face;
  if (far > 0.03) path.add('walk', far / WALK, base, { clip: 'Walk', speed: 1.3, face2: face });
  path.add('rear', slow ? 1 : 0.4, null, { p1: CLIMB_PITCH, face2: face });
  const plankH = seat.at[2];
  path.add('climb', (plankH - 0.08) / speed + 0.05, bedBark(bed, seat.plank, plankH - 0.08));
  path.add('mount', slow ? 2 : 0.7, seat.at, { p1: 0, face2: seat.face, clip: 'Walk', speed: 1.5 });
  // blijft het boven, dan gaat het daarna gewoon zitten of slapen (animal.ts); anders eerst nog even zitten en weer omlaag
  if (stay) {
    path.add('sit', 0.3, null, { clip });
    return path.plan(ctx.feet[0] ?? ctx.from, 'climb', 'roost');
  }
  path.add('sit', seconds, null, { clip });
  return bedDownTo(path, bed, seat, ctx).plan(ctx.feet[0] ?? ctx.from, 'climb');
}

/** Van een plank van de klimboom weer naar beneden: naar de stam, omlaag en op de grond springen. */
export function bedDown(bed: BedAt, seat: BedSeat, ctx: ClimbCtx): Plan {
  const path = new Path(seat.at[0], seat.at[1], seat.at[2], seat.face);
  return bedDownTo(path, bed, seat, ctx).plan(ctx.feet[0] ?? [bed.x + 0.5, bed.y + 0.5], 'climb');
}

function bedDownTo(path: Path, bed: BedAt, seat: BedSeat, ctx: ClimbCtx): Path {
  const slow = ctx.style.speed < 0.2, plankH = seat.at[2], top = bedBark(bed, seat.plank, plankH - 0.08), [tx, tz] = KLIMBOOM.trunk, [cx, cy] = bedPoint(bed, tx, tz);
  path.add('mount', slow ? 2 : 0.7, top, { p1: CLIMB_PITCH, face2: heading(top[0], top[1], cx, cy), clip: 'Walk', speed: 1.5 });
  path.add('climb', (plankH - 0.08 - HOP_FROM) / ctx.style.speed + 0.05, bedBark(bed, seat.plank, HOP_FROM));
  hopDown(path, nearFoot(ctx.feet.length ? ctx.feet : [[bed.x + 0.5, bed.y + 0.5]], path.x, path.y, ctx.rnd), slow);
  return path;
}

/** Wat een klimmer boven doet: een gok uit zijn lijstje. */
export const pickMove = (style: Climber, rnd: () => number): ClimbMove => pick(style.moves, rnd);

// Vogels die vliegen in plaats van alleen te lopen. Een vogel zet zich af met grote vleugelslagen, vliegt een boog door
// zijn verblijf (om en om fladderen en zweven, met de poten naar achteren) en strijkt neer: op de grond, op het water
// (de eend), in zijn nest of bovenop een boom (papegaai, toekan, uil). Een kip en een pauw doen alleen een
// fladdersprongetje. Een vogel vliegt nooit over een hek en nooit door een boom (zie lineFree): hij blijft in zijn
// verblijf, ook in een verblijf met een hoog net. Hier staan wie er vliegt en hoe een vlucht gaat (een plan, zie
// aloft.ts); animal.ts kiest wanneer en tekent het.
//
// Een soort laten vliegen: zet hem in FLYERS. Zijn vleugels zijn de botten leg_FL en leg_FR (zoals bij alle vogels uit
// tools/animals/packs/10_biped.py): die slaan op en neer om de lengteas van het lijf.
import { Path, type Body, type P3, type Plan } from './aloft';
import type { SpeciesId } from './data';
import { tileIndex, tileXY, type Grid } from './grid';

export interface Flyer {
  /** Vleugelslagen per tel, en het deel van de tijd dat de vogel zweeft (0: alleen fladderen). */
  flap: number;
  glide: number;
  /** Hoe hoog de boog gaat (tegels), hoe ver de vogel hooguit vliegt (tegels) en hoe snel (tegels per tel). */
  top: number;
  reach: number;
  speed: number;
  /** Hoe graag hij vliegt: de kans dat een blije vogel die niets te doen heeft, opvliegt. */
  often: number;
  /** Hoe ver de poten in de vlucht naar achteren gaan (radialen; de flamingo strekt ze helemaal). */
  legs: number;
  /** Zo lang blijft hij in een boom of in zijn nest zitten (tellen, van tot). */
  stay: [number, number];
  /** Strijkt neer bovenop de bomen in zijn verblijf. */
  trees?: boolean;
  /** Landt het liefst op het water. */
  water?: boolean;
  /** Vliegt niet echt: alleen een fladdersprongetje. */
  flutter?: boolean;
}

/** De vliegers. Een nieuwe soort erbij: zie het begin van dit bestand. Pinguin en struisvogel vliegen niet. */
export const FLYERS: Partial<Record<SpeciesId, Flyer>> = {
  parrot: { flap: 6.5, glide: 0.3, top: 0.75, reach: 4.5, speed: 1.9, often: 0.26, legs: 0.9, stay: [5, 10], trees: true },
  toucan: { flap: 6, glide: 0.35, top: 0.75, reach: 4.5, speed: 1.9, often: 0.22, legs: 0.9, stay: [5, 10], trees: true },
  owl: { flap: 3.8, glide: 0.55, top: 0.8, reach: 4.5, speed: 1.6, often: 0.2, legs: 0.6, stay: [7, 14], trees: true },
  flamingo: { flap: 3.4, glide: 0.4, top: 0.7, reach: 4, speed: 1.7, often: 0.12, legs: 1.45, stay: [3, 6] },
  pelican: { flap: 2.8, glide: 0.6, top: 0.7, reach: 4, speed: 1.5, often: 0.12, legs: 1.0, stay: [3, 6] },
  duck: { flap: 7, glide: 0.1, top: 0.5, reach: 3.5, speed: 1.8, often: 0.15, legs: 1.0, stay: [3, 6], water: true },
  chicken: { flap: 8, glide: 0, top: 0.32, reach: 1.5, speed: 2, often: 0.1, legs: 0, stay: [3, 6], flutter: true },
  peacock: { flap: 5.5, glide: 0, top: 0.42, reach: 1.8, speed: 2, often: 0.06, legs: 0, stay: [3, 6], flutter: true },
  // Dinoland: de pterodactylus zweeft met grote, trage slagen (zijn vleugels zitten op de voorpoten, zie packs/60_dino.py)
  ptero: { flap: 2.5, glide: 0.7, top: 1.0, reach: 5, speed: 1.6, often: 0.22, legs: 1.0, stay: [6, 12], trees: true },
};

/** Waar een vogel neerstrijkt: op de grond, op het water, bovenop een boom of in zijn nest. */
export type LandOn = 'ground' | 'water' | 'tree' | 'nest';
export interface FlyTarget {
  x: number;
  y: number;
  h: number;
  on: LandOn;
}

export interface FlyCtx {
  body: Body;
  style: Flyer;
  /** Waar de vogel staat (op de grond: h is 0) en waar hij naartoe kijkt. */
  from: P3;
  face: number;
  /** Staat hij in het water (dan spat het bij het opstijgen)? */
  wet: boolean;
  rnd: () => number;
}

/** Een jong vliegt minder hoog en minder ver. */
export const YOUNG_FLIGHT = 0.6;

const heading = (fx: number, fy: number, tx: number, ty: number): number => Math.atan2(tx - fx, ty - fy);

/**
 * Een vlucht naar `to`. Na het neerstrijken in een boom of in het nest blijft de vogel `stay` tellen zitten en vliegt
 * hij daarna naar `down` (een plek op de grond). Een kip of pauw maakt alleen een fladdersprongetje.
 */
export function flightPlan(to: FlyTarget, ctx: FlyCtx, down: FlyTarget | null = null, stay = 0): Plan {
  const { style } = ctx, [fx, fy, fh] = ctx.from;
  const path = new Path(fx, fy, fh, ctx.face);
  hop(path, to, ctx, ctx.wet);
  if (stay > 0 && (to.on === 'tree' || to.on === 'nest')) {
    // in de boom of het nest: rondkijken (de uil draait zijn kop, zie sauce.ts) of even zitten
    path.add('sit', stay, null, { clip: to.on === 'nest' ? 'Sit' : 'Idle' });
    if (to.on === 'tree' && ctx.rnd() < 0.6) path.cue('cry', -stay * (0.3 + 0.4 * ctx.rnd()));
    if (down) hop(path, down, ctx, false);
  }
  const end = down && stay > 0 ? down : to;
  return path.plan([end.x, end.y], style.flutter ? 'fly' : stay > 0 ? 'perch' : 'fly');
}

/** Eén vlucht van waar de vogel nu is naar `to`: opstijgen, vliegen en neerstrijken (of een fladdersprongetje). */
function hop(path: Path, to: FlyTarget, ctx: FlyCtx, wet: boolean): void {
  const { style } = ctx, dir = heading(path.x, path.y, to.x, to.y), dist = Math.hypot(to.x - path.x, to.y - path.y);
  if (style.flutter) {
    const dur = 0.55 + dist * 0.3;
    path.add('flutter', dur, [to.x, to.y, to.h], { arc: style.top * (0.6 + 0.4 * Math.min(1, dist / 1.5)) + Math.max(0, to.h - path.h) * 0.5, flap: style.flap, face2: dir });
    path.cue('flap', -dur * 0.8);
    path.cue(to.on === 'water' ? 'splash' : 'land', -dur * 0.15);
    return;
  }
  // opstijgen: een eindje vooruit en omhoog
  const up: P3 = [path.x + Math.sin(dir) * 0.12, path.y + Math.cos(dir) * 0.12, path.h + 0.22];
  path.add('takeoff', 0.45, up, { flap: style.flap * 1.1, legs: style.legs, face2: dir });
  path.cue('flap', -0.3);
  if (wet) path.cue('splash', -0.42);
  // vliegen tot vlak voor en net boven de plek, en daar neerstrijken
  const approach: P3 = [to.x - Math.sin(dir) * 0.22, to.y - Math.cos(dir) * 0.22, to.h + 0.16];
  const far = Math.hypot(approach[0] - up[0], approach[1] - up[1]);
  const peak = style.top + (to.on === 'tree' ? 0.25 : 0);
  const arc = Math.max(0, peak - Math.max(up[2], approach[2]) * 0.5) * Math.min(1, far / 1.6);
  path.add('fly', Math.max(0.5, far / style.speed), approach, { flap: style.flap, glide: style.glide, legs: style.legs, arc });
  path.add('land', 0.55, [to.x, to.y, to.h], { flap: style.flap, legs: style.legs });
  path.cue(to.on === 'water' ? 'splash' : 'land', -0.55 * 0.35);
}

// ------------------------------------------------------------ waar een vogel naartoe kan
/**
 * Kan een vogel in een rechte lijn van (x0, y0) naar (x1, y1) vliegen? Niet over een hek (ook niet langs de hoek van
 * een hek), niet buiten zijn eigen verblijf en niet door een boom of rots (`solid`); de tegel waar hij landt mag wel
 * een boom zijn (daar strijkt hij bovenop neer).
 */
export function lineFree(grid: Grid, region: number, x0: number, y0: number, x1: number, y1: number, solid: (i: number) => boolean): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 0.2)), ex = Math.floor(x1), ey = Math.floor(y1);
  let cx = Math.floor(x0), cy = Math.floor(y0);
  if (!grid.inBounds(cx, cy) || grid.regionOf[tileIndex(cx, cy)] !== region) return false;
  for (let k = 1; k <= n; k++) {
    const x = Math.floor(x0 + ((x1 - x0) * k) / n), y = Math.floor(y0 + ((y1 - y0) * k) / n);
    if (x === cx && y === cy) continue;
    const dx = Math.sign(x - cx), dy = Math.sign(y - cy);
    if (Math.abs(x - cx) > 1 || Math.abs(y - cy) > 1) return false;
    if (dx && dy) {
      // schuin over een hoek: een van de twee wegen om de hoek moet vrij zijn
      const a = grid.canStep(cx, cy, dx, 0) && grid.canStep(cx + dx, cy, 0, dy), b = grid.canStep(cx, cy, 0, dy) && grid.canStep(cx, cy + dy, dx, 0);
      if (!a && !b) return false;
    } else if (!grid.canStep(cx, cy, dx, dy)) return false;
    const i = tileIndex(x, y);
    if (grid.regionOf[i] !== region || (solid(i) && !(x === ex && y === ey))) return false;
    cx = x;
    cy = y;
  }
  return true;
}

/** Wat een vogel van zijn verblijf moet weten om een plek te kiezen. */
export interface Sky {
  grid: Grid;
  region: { id: number; tiles: number[] };
  /** Een boom of rots: daar vliegt hij niet doorheen. */
  solid(i: number): boolean;
  /** Een voerbak of iets anders waar hij niet op landt. */
  blocked(i: number): boolean;
  /** Ligt er water? */
  wet(i: number): boolean;
}

/**
 * Een plek op de grond (of op het water) om naartoe te vliegen, vanaf (x, y): minstens een tegel ver en hooguit
 * `reach`, met een vrije lijn ernaartoe. Een eend kiest het liefst water. Null als er niets is.
 */
export function groundSpot(sky: Sky, x: number, y: number, reach: number, rnd: () => number, water = false): FlyTarget | null {
  const tiles = sky.region.tiles, most = water ? 18 : 12;
  let best: FlyTarget | null = null;
  for (let n = 0; n < most; n++) {
    const i = tiles[Math.floor(rnd() * tiles.length) % tiles.length];
    if (sky.solid(i) || sky.blocked(i)) continue;
    const [tx, ty] = tileXY(i), gx = tx + 0.5 + (rnd() - 0.5) * 0.3, gy = ty + 0.5 + (rnd() - 0.5) * 0.3, d = Math.hypot(gx - x, gy - y);
    if (d < 1.1 || d > reach || !lineFree(sky.grid, sky.region.id, x, y, gx, gy, sky.solid)) continue;
    const wet = sky.wet(i), spot: FlyTarget = { x: gx, y: gy, h: 0, on: wet ? 'water' : 'ground' };
    if (!water || wet) return spot;
    best ??= spot;
  }
  return best;
}

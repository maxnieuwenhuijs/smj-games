import { describe, expect, it } from 'vitest';
import { WING, newPose, poseAt, tiltLift, type Body, type Plan } from './aloft';
import { SPECIES, type SpeciesId } from './data';
import { FLYERS, flightPlan, groundSpot, lineFree, type FlyCtx, type FlyTarget, type Sky } from './flight';
import { FULL_LAND, Grid, tileIndex } from './grid';

function seeded(seed = 1): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const BIRD: Body = { tall: 0.34, front: 0.3, back: 0.12, armY: 0.1, armZ: 0.05 };

/** Een verblijf met een hek eromheen van (x0,y0) tot en met (x1,y1). */
function pen(g: Grid, x0: number, y0: number, x1: number, y1: number, kind: 1 | 4 = 4): void {
  for (let x = x0; x <= x1; x++) for (const y of [y0, y1 + 1]) g.setEdge({ o: 'h', x, y }, kind);
  for (let y = y0; y <= y1; y++) for (const x of [x0, x1 + 1]) g.setEdge({ o: 'v', x, y }, kind);
}

function walk(plan: Plan, dt = 1 / 30): { x: number; y: number; h: number; spread: number }[] {
  const out = newPose(), steps = [];
  for (let t = 0; t <= plan.seconds + 1e-9; t += dt) {
    poseAt(plan, t, BIRD, out);
    steps.push({ x: out.x, y: out.y, h: out.h + tiltLift(out.pitch, BIRD), spread: out.spread });
  }
  return steps;
}

const ctxOf = (sp: SpeciesId, from: [number, number] = [3.5, 3.5], wet = false): FlyCtx => ({ body: BIRD, style: FLYERS[sp]!, from: [from[0], from[1], 0], face: 0, wet, rnd: seeded(2) });

describe('wie er vliegt', () => {
  it('heeft voor elke vlieger slagen, een boog, een bereik en een snelheid', () => {
    for (const [sp, f] of Object.entries(FLYERS)) {
      expect(SPECIES[sp as SpeciesId], sp).toBeTruthy();
      expect(f!.flap).toBeGreaterThan(0);
      expect(f!.top).toBeGreaterThan(0);
      expect(f!.reach).toBeGreaterThan(1);
      expect(f!.speed).toBeGreaterThan(0);
      expect(f!.glide).toBeGreaterThanOrEqual(0);
      expect(f!.glide).toBeLessThan(1);
    }
    // de pinguin en de struisvogel vliegen niet; de kip en de pauw fladderen alleen
    expect(FLYERS.penguin).toBeUndefined();
    expect(FLYERS.ostrich).toBeUndefined();
    expect(FLYERS.chicken!.flutter && FLYERS.peacock!.flutter).toBe(true);
    for (const sp of ['parrot', 'toucan', 'owl', 'flamingo', 'pelican', 'duck'] as SpeciesId[]) expect(FLYERS[sp]?.flutter, sp).toBeFalsy();
  });
});

describe('een vlucht', () => {
  for (const sp of Object.keys(FLYERS) as SpeciesId[]) {
    it(`${sp}: van de grond naar de grond, in een boog en zonder sprongen`, () => {
      const to: FlyTarget = { x: 6.2, y: 4.1, h: 0, on: 'ground' }, plan = flightPlan(to, ctxOf(sp));
      const steps = walk(plan), style = FLYERS[sp]!;
      expect(steps[0].x).toBeCloseTo(3.5, 6);
      expect(steps[0].h).toBeCloseTo(0, 6);
      const last = steps.at(-1)!;
      expect(last.x).toBeCloseTo(to.x, 2);
      expect(last.y).toBeCloseTo(to.y, 2);
      expect(last.h).toBeCloseTo(0, 2);
      let top = 0;
      for (let i = 1; i < steps.length; i++) {
        expect(Math.hypot(steps[i].x - steps[i - 1].x, steps[i].y - steps[i - 1].y)).toBeLessThan(0.16);
        expect(Math.abs(steps[i].h - steps[i - 1].h)).toBeLessThan(0.12);
        expect(steps[i].h).toBeGreaterThan(-0.05);
        top = Math.max(top, steps[i].h);
      }
      // echt de lucht in, maar niet hoger dan zijn eigen boog
      expect(top).toBeGreaterThan(style.flutter ? 0.15 : 0.3);
      expect(top).toBeLessThan(style.top + 0.35);
      expect(plan.foot).toEqual([to.x, to.y]);
    });
  }

  it('slaat met de vleugels en zweeft ook een stukje (de uil meer dan de eend)', () => {
    const glideOf = (sp: SpeciesId): number => {
      const steps = walk(flightPlan({ x: 7.5, y: 3.5, h: 0, on: 'ground' }, ctxOf(sp))).filter(s => s.h > 0.3);
      const spread = steps.map(s => s.spread);
      expect(Math.max(...spread) - Math.min(...spread)).toBeGreaterThan(WING.beat);
      return steps.filter(s => Math.abs(s.spread - WING.glide) < 0.05).length / steps.length;
    };
    expect(glideOf('owl')).toBeGreaterThan(glideOf('duck'));
  });

  it('strijkt neer bovenop een boom, blijft even zitten en vliegt weer naar beneden', () => {
    const tree: FlyTarget = { x: 6.5, y: 5.5, h: 1.6, on: 'tree' }, down: FlyTarget = { x: 4.5, y: 6.5, h: 0, on: 'ground' };
    const plan = flightPlan(tree, ctxOf('parrot'), down, 6);
    expect(plan.segs.map(s => s.kind)).toEqual(['takeoff', 'fly', 'land', 'sit', 'takeoff', 'fly', 'land']);
    const sit = plan.segs[3];
    expect(sit.a).toEqual([6.5, 5.5, 1.6]);
    expect(sit.dur).toBe(6);
    expect(plan.foot).toEqual([4.5, 6.5]);
    // nooit door de kruin heen: bij het aanvliegen is de vogel al boven de boom
    const land = plan.segs[2];
    expect(land.a[2]).toBeGreaterThan(tree.h);
  });

  it('spat bij het opstijgen uit het water en bij het landen in het water', () => {
    const plan = flightPlan({ x: 6.5, y: 3.5, h: 0, on: 'water' }, ctxOf('duck', [3.5, 3.5], true));
    const cues = plan.cues.map(c => c[1]);
    expect(cues.filter(c => c === 'splash')).toHaveLength(2);
    expect(cues).toContain('flap');
  });

  it('laat een kip alleen een klein fladdersprongetje maken', () => {
    const plan = flightPlan({ x: 4.8, y: 3.6, h: 0, on: 'ground' }, ctxOf('chicken'));
    expect(plan.segs.map(s => s.kind)).toEqual(['flutter']);
    expect(plan.seconds).toBeLessThan(1.2);
    expect(Math.max(...walk(plan).map(s => s.h))).toBeLessThan(0.45);
  });
});

describe('een vrije lijn door de lucht', () => {
  const g = new Grid(FULL_LAND);
  pen(g, 2, 2, 9, 7);
  // een stukje hek in het verblijf, van (6,2) tot (6,4): je kunt er niet doorheen, wel eromheen
  for (const y of [2, 3, 4]) g.setEdge({ o: 'v', x: 6, y }, 4);
  g.recompute();
  const region = g.regionOf[tileIndex(3, 3)], none = (): boolean => false;

  it('gaat niet over een hek, wel eromheen', () => {
    expect(lineFree(g, region, 3.5, 3.5, 5.5, 3.5, none)).toBe(true);
    expect(lineFree(g, region, 3.5, 3.5, 7.5, 3.5, none)).toBe(false);
    expect(lineFree(g, region, 3.5, 6.5, 8.5, 6.5, none)).toBe(true);
    // en niet het verblijf uit
    expect(lineFree(g, region, 3.5, 3.5, 11.5, 3.5, none)).toBe(false);
  });

  it('gaat niet schuin langs de hoek van een hek', () => {
    // van (5,4) naar (6,5) gaat precies langs de hoek onderaan het stukje hek: om de hoek heen kan (via (5,5))
    expect(lineFree(g, region, 5.5, 4.5, 6.5, 5.5, none)).toBe(true);
    // van (5,4) naar (6,4) gaat recht door het hek
    expect(lineFree(g, region, 5.5, 4.5, 6.5, 4.5, none)).toBe(false);
  });

  it('gaat niet door een boom, maar mag erop landen', () => {
    const tree = tileIndex(4, 6), solid = (i: number): boolean => i === tree;
    expect(lineFree(g, region, 3.5, 6.5, 5.5, 6.5, solid)).toBe(false);
    expect(lineFree(g, region, 3.5, 6.5, 4.5, 6.5, solid)).toBe(true);
  });

  it('kiest een plek in het verblijf, binnen bereik, met een vrije lijn (een eend liefst op het water)', () => {
    const water = new Set([tileIndex(8, 6), tileIndex(9, 6), tileIndex(8, 7), tileIndex(9, 7)]);
    const sky: Sky = { grid: g, region: g.regions[region], solid: () => false, blocked: i => i === tileIndex(4, 4), wet: i => water.has(i) };
    const rnd = seeded(7);
    for (let n = 0; n < 40; n++) {
      const spot = groundSpot(sky, 3.5, 6.5, 4, rnd);
      if (!spot) continue;
      const d = Math.hypot(spot.x - 3.5, spot.y - 6.5), tile = tileIndex(Math.floor(spot.x), Math.floor(spot.y));
      expect(d).toBeGreaterThanOrEqual(1.1);
      expect(d).toBeLessThanOrEqual(4);
      expect(g.regionOf[tile]).toBe(region);
      expect(tile).not.toBe(tileIndex(4, 4));
      expect(lineFree(g, region, 3.5, 6.5, spot.x, spot.y, none)).toBe(true);
    }
    let wet = 0;
    for (let n = 0; n < 30; n++) if (groundSpot(sky, 6.5, 6.5, 4, rnd, true)?.on === 'water') wet++;
    expect(wet).toBeGreaterThan(20);
  });

  it('vindt niets als er geen plek is', () => {
    const tiny = new Grid(FULL_LAND);
    pen(tiny, 2, 2, 3, 3);
    tiny.recompute();
    const r = tiny.regionOf[tileIndex(2, 2)];
    const sky: Sky = { grid: tiny, region: tiny.regions[r], solid: () => false, blocked: () => false, wet: () => false };
    expect(groundSpot(sky, 2.5, 2.5, 0.9, seeded(3))).toBeNull();
  });
});

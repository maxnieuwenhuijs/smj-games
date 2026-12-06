import { describe, expect, it } from 'vitest';
import { ARM_UP, CLIMB_PITCH, Path, hangRoot, newPose, poseAt, posePart, segAt, tiltLift, wrap, type Body, type Plan } from './aloft';
import { CLIMBERS, CLIMB_TREES, KLIMBOOM, SWING_ACROSS, TREE_SHAPE, bedDown, bedPlan, bedPoint, bedSeat, propSize, treePlan, treeSize, type ClimbCtx, type ClimbMove, type TreeAt } from './climb';
import { SPECIES, type SpeciesId } from './data';

/** Een vast toeval, zodat een proef elke keer hetzelfde doet. */
function seeded(seed = 1): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Een aap van ongeveer de goede maat (tegels). */
const MONKEY: Body = { tall: 0.41, front: 0.48, back: 0.12, armY: 0.16, armZ: 0.2 };

/** Loopt het plan in stapjes af: elke stap waar het dier is en hoe hoog het getekend wordt (met het optillen bij kantelen erbij). */
function walkPlan(plan: Plan, body: Body, dt = 1 / 30): { x: number; y: number; h: number; drawn: number; pitch: number; face: number; roll: number }[] {
  const out = newPose(), steps = [];
  for (let t = 0; t <= plan.seconds + 1e-9; t += dt) {
    poseAt(plan, t, body, out);
    steps.push({ x: out.x, y: out.y, h: out.h, drawn: out.h + tiltLift(out.pitch, body), pitch: out.pitch, face: out.face, roll: out.roll });
  }
  return steps;
}

/** Waar het plan op het eind is. */
function endOf(plan: Plan, body: Body): { x: number; y: number; h: number } {
  const out = newPose();
  poseAt(plan, plan.seconds, body, out);
  return { x: out.x, y: out.y, h: out.h + tiltLift(out.pitch, body) };
}

/** Een boom met vier vrije plekken eromheen, en een klimtocht met een gekozen kunstje. */
function climbOf(sp: SpeciesId, move: ClimbMove, tree: TreeAt = { x: 10.5, y: 10.5, prop: 'oak' }, next: TreeAt | null = null, seed = 3): { plan: Plan; ctx: ClimbCtx } {
  const feet = (t: TreeAt): [number, number][] => [[t.x + 0.72, t.y], [t.x - 0.72, t.y], [t.x, t.y + 0.72], [t.x, t.y - 0.72]];
  const ctx: ClimbCtx = { body: MONKEY, style: CLIMBERS[sp]!, from: [tree.x + 1, tree.y + 0.05], view: Math.PI / 4, feet: feet(tree), next: next ? { tree: next, feet: feet(next) } : null, rnd: seeded(seed) };
  return { plan: treePlan(tree, move, ctx), ctx };
}

describe('aan een tak hangen', () => {
  it('houdt de handen op dezelfde plek, hoe ver het lijf ook zwaait', () => {
    const hand: [number, number, number] = [5, 5, 0.7];
    for (const face of [0, 1, 2.5, -2]) {
      for (const swing of [-0.4, -0.27, 0, 0.2, 0.4]) {
        const [x, y, h, pitch] = hangRoot(hand, face, swing, MONKEY);
        // terugrekenen: de handen in het model (armen omhoog), gekanteld met `pitch`, vanaf de voeten
        const hy = MONKEY.armY * 1.18, hz = MONKEY.armZ + MONKEY.armY * 0.98;
        const up = hy * Math.cos(pitch) - hz * Math.sin(pitch), fwd = hy * Math.sin(pitch) + hz * Math.cos(pitch);
        expect(x + Math.sin(face) * fwd).toBeCloseTo(hand[0], 9);
        expect(y + Math.cos(face) * fwd).toBeCloseTo(hand[1], 9);
        expect(h + up).toBeCloseTo(hand[2], 9);
      }
    }
  });

  it('hangt rechtop met de armen omhoog en de handen boven de voeten', () => {
    const [, , h, pitch] = hangRoot([0, 0, 1], 0, 0, MONKEY);
    expect(pitch).toBeCloseTo(-Math.PI / 2, 9);
    expect(h).toBeLessThan(1);
    expect(ARM_UP).toBeLessThan(-Math.PI / 2);
  });
});

describe('een plan van stukjes', () => {
  it('vindt het stukje van elke tel, en na het eind het laatste', () => {
    const path = new Path(0, 0, 0, 0);
    path.add('walk', 1, [1, 0, 0]);
    path.add('rear', 0.5, null, { p1: CLIMB_PITCH });
    path.add('climb', 2, [1, 0, 1]);
    const plan = path.plan([0, 0], 'climb');
    expect(plan.seconds).toBeCloseTo(3.5, 9);
    expect(segAt(plan, 0)).toBe(0);
    expect(segAt(plan, 1.2)).toBe(1);
    expect(segAt(plan, 3)).toBe(2);
    expect(segAt(plan, 99)).toBe(2);
  });

  it('laat elk stukje beginnen waar het vorige ophield', () => {
    const path = new Path(2, 3, 0, 1);
    const a = path.add('walk', 1, [3, 3, 0]);
    const b = path.add('climb', 1, [3, 3, 0.5]);
    expect(b.a).toEqual(a.b);
    expect(b.face).toBe(a.face2);
    expect(b.p0).toBe(a.p1);
  });

  it('zet de momenten om iets te zien of te horen op volgorde', () => {
    const path = new Path(0, 0, 0, 0);
    path.add('walk', 1, [1, 0, 0]);
    path.cue('land');
    path.cue('leaves', -0.5);
    path.add('walk', 1, [2, 0, 0]);
    path.cue('cry');
    const plan = path.plan([0, 0], 'climb');
    expect(plan.cues.map(c => c[1])).toEqual(['leaves', 'land', 'cry']);
    expect(plan.cues.map(c => c[0])).toEqual([0.5, 1, 2]);
  });
});

describe('klimmers in een boom', () => {
  it('heeft voor elke klimmer een tempo, iets om boven te doen en een tijd om te blijven', () => {
    for (const [sp, style] of Object.entries(CLIMBERS)) {
      expect(SPECIES[sp as SpeciesId], sp).toBeTruthy();
      expect(style!.speed).toBeGreaterThan(0);
      expect(style!.moves.length).toBeGreaterThan(0);
      expect(style!.stay[1]).toBeGreaterThanOrEqual(style!.stay[0]);
      for (const t of style!.trees ?? CLIMB_TREES) expect(TREE_SHAPE[t], `${sp} ${t}`).toBeTruthy();
    }
    // de aap, de maki, de luiaard, de koala en de rode panda klimmen; de gorilla en de panda een klein stukje
    for (const sp of ['monkey', 'lemur', 'sloth', 'koala', 'redpanda', 'gorilla', 'panda'] as SpeciesId[]) expect(CLIMBERS[sp], sp).toBeTruthy();
    expect(CLIMBERS.gorilla!.low && CLIMBERS.panda!.low).toBe(true);
  });

  it('tekent een boom even groot als het beeld (dezelfde som als view.ts)', () => {
    for (let i = 0; i < 50; i++) {
      const [wide, tall] = propSize(3.5 + i, 7.5 + i * 2);
      expect(wide).toBeGreaterThanOrEqual(0.85);
      expect(wide).toBeLessThanOrEqual(1.15);
      expect(tall / wide).toBeGreaterThanOrEqual(0.9);
      expect(tall / wide).toBeLessThanOrEqual(1.15);
    }
    // dezelfde plek: altijd dezelfde maat
    expect(propSize(4.5, 4.5)).toEqual(propSize(4.5, 4.5));
  });

  for (const [sp, style] of Object.entries(CLIMBERS) as [SpeciesId, NonNullable<(typeof CLIMBERS)[SpeciesId]>][]) {
    for (const move of new Set(style.moves)) {
      for (const prop of style.trees ?? CLIMB_TREES) {
        it(`${sp}: '${move}' in een ${prop} begint en eindigt op de grond, zonder sprongen en zonder door de grond`, () => {
          const tree: TreeAt = { x: 10.5, y: 10.5, prop };
          const { plan, ctx } = climbOf(sp, move, tree);
          const steps = walkPlan(plan, MONKEY), size = treeSize(tree);
          expect(steps[0].x).toBeCloseTo(ctx.from[0], 6);
          expect(steps[0].y).toBeCloseTo(ctx.from[1], 6);
          expect(steps[0].drawn).toBeCloseTo(0, 6);
          const end = endOf(plan, MONKEY);
          expect(end.h).toBeCloseTo(0, 6);
          expect(ctx.feet.some(([fx, fy]) => Math.hypot(fx - end.x, fy - end.y) < 1e-6)).toBe(true);
          expect(plan.foot).toEqual([end.x, end.y]);
          let top = 0;
          for (let i = 1; i < steps.length; i++) {
            const p = steps[i], q = steps[i - 1];
            expect(Math.hypot(p.x - q.x, p.y - q.y), `${sp} ${move} stap ${i}`).toBeLessThan(0.16);
            expect(Math.abs(p.drawn - q.drawn), `${sp} ${move} hoogte ${i}`).toBeLessThan(0.16);
            expect(p.drawn).toBeGreaterThan(-0.05);
            // in de boom blijft het dier bij zijn boom (nooit verder dan de tegels ernaast)
            expect(Math.hypot(p.x - tree.x, p.y - tree.y)).toBeLessThan(1.25);
            top = Math.max(top, p.drawn);
          }
          // niet hoger dan bovenop de kruin, en een zwaar dier maar een klein stukje
          expect(top).toBeLessThan(size.top + 0.1);
          if (style.low) expect(top).toBeLessThan(0.4);
          if (move === 'top' || move === 'lounge') expect(top).toBeGreaterThan(size.top - 0.05);
        });
      }
    }
  }

  it('hangt bij het kunstje hangen echt aan de tak, onder de kruin', () => {
    const tree: TreeAt = { x: 10.5, y: 10.5, prop: 'oak' }, { plan } = climbOf('monkey', 'hang', tree), size = treeSize(tree);
    const hang = plan.segs.find(s => s.kind === 'hang')!;
    expect(hang.ha[2]).toBeCloseTo(size.hang, 6);
    expect(Math.hypot(hang.ha[0] - tree.x, hang.ha[1] - tree.y)).toBeCloseTo(size.reach, 6);
    const out = newPose();
    posePart(hang, hang.dur / 2, MONKEY, out);
    expect(out.pitch).toBeLessThan(-1.2);
    expect(out.fl).toBeLessThan(-1.4);
    expect(out.hl).toBeGreaterThan(0.8);
  });

  it('laat de luiaard ondersteboven hangen, heel langzaam', () => {
    const { plan } = climbOf('sloth', 'upside');
    const upside = plan.segs.find(s => s.kind === 'upside')!, out = newPose();
    posePart(upside, upside.dur / 2, MONKEY, out);
    expect(Math.abs(wrap(out.roll - Math.PI))).toBeLessThan(0.1);
    expect(upside.dur).toBeGreaterThanOrEqual(CLIMBERS.sloth!.stay[0]);
    const monkey = climbOf('monkey', 'top').plan;
    expect(plan.seconds).toBeGreaterThan(monkey.seconds * 1.5);
  });

  it('slingert hand over hand alleen naar een boom ernaast; verder weg springt hij van kruin naar kruin', () => {
    const tree: TreeAt = { x: 10.5, y: 10.5, prop: 'oak' }, near: TreeAt = { x: 11.5, y: 10.5, prop: 'oak' }, far: TreeAt = { x: 12.5, y: 10.5, prop: 'oak' };
    expect(Math.hypot(near.x - tree.x, near.y - tree.y)).toBeLessThanOrEqual(SWING_ACROSS);
    expect(Math.hypot(far.x - tree.x, far.y - tree.y)).toBeGreaterThan(SWING_ACROSS);
    let swungOver = false, leaptFar = false;
    for (let seed = 1; seed < 30; seed++) {
      const hang = climbOf('monkey', 'hang', tree, near, seed).plan;
      if (hang.segs.filter(s => s.kind === 'swing').length === 3) swungOver = true;
      // te ver: geen derde slinger (alleen naar de tak en terug)
      expect(climbOf('monkey', 'hang', tree, far, seed).plan.segs.filter(s => s.kind === 'swing').length).toBe(2);
      if (climbOf('monkey', 'top', tree, far, seed).plan.segs.some(s => s.kind === 'leap')) leaptFar = true;
    }
    expect(swungOver).toBe(true);
    expect(leaptFar).toBe(true);
  });

  it('laat de maki rechtop van stam naar stam springen, en in de lucht omdraaien', () => {
    const tree: TreeAt = { x: 10.5, y: 10.5, prop: 'oak' }, next: TreeAt = { x: 12.5, y: 10.5, prop: 'oak' };
    let leap = null;
    for (let seed = 1; seed < 40 && !leap; seed++) leap = climbOf('lemur', 'cling', tree, next, seed).plan.segs.find(s => s.kind === 'leap' && s.style === 'upright') ?? null;
    expect(leap).toBeTruthy();
    expect(Math.abs(wrap(leap!.face2 - leap!.face))).toBeGreaterThan(2.5);
  });
});

describe('de klimboom', () => {
  const bed = { x: 4, y: 6, rot: 0 };
  const ctx = (): ClimbCtx => ({ body: MONKEY, style: CLIMBERS.monkey!, from: [4.6, 6.6], view: 0.8, feet: [[4.55, 6.6]], rnd: seeded(5) });

  it('draait mee met de slaapplek', () => {
    for (let rot = 0; rot < 4; rot++) {
      const [x, y] = bedPoint({ x: 4, y: 6, rot }, 0.3, -0.3);
      expect(Math.hypot(x - 4.5, y - 6.5)).toBeCloseTo(Math.hypot(0.3, 0.3), 9);
    }
    expect(bedPoint({ x: 4, y: 6, rot: 0 }, 0.3, 0)).toEqual([4.8, 6.5]);
  });

  it('heeft twee planken op hun eigen hoogte, binnen de tegel', () => {
    for (let plank = 0; plank < KLIMBOOM.planks.length; plank++) {
      for (const shift of [-1, 0, 1]) {
        const seat = bedSeat(bed, plank, shift, 0);
        expect(seat.at[2]).toBe(KLIMBOOM.planks[plank].h);
        expect(Math.floor(seat.at[0])).toBe(bed.x);
        expect(Math.floor(seat.at[1])).toBe(bed.y);
      }
    }
  });

  it('klimt omhoog, slaapt boven, en klimt later weer naar beneden', () => {
    const seat = bedSeat(bed, 1, 0, 0.8), up = bedPlan(bed, seat, ctx(), 'Sleep', 10, true);
    expect(up.end).toBe('roost');
    const top = endOf(up, MONKEY);
    expect(top.h).toBeCloseTo(seat.at[2], 6);
    expect(up.segs.at(-1)!.clip).toBe('Sleep');
    const down = bedDown(bed, seat, ctx());
    expect(down.end).toBe('ground');
    expect(endOf(down, MONKEY).h).toBeCloseTo(0, 6);
    for (const plan of [up, down]) {
      const steps = walkPlan(plan, MONKEY);
      for (let i = 1; i < steps.length; i++) expect(Math.hypot(steps[i].x - steps[i - 1].x, steps[i].y - steps[i - 1].y)).toBeLessThan(0.16);
    }
    // van de plank naar beneden begint het waar het zat
    const first = newPose();
    poseAt(down, 0, MONKEY, first);
    expect(first.x).toBeCloseTo(seat.at[0], 6);
    expect(first.y).toBeCloseTo(seat.at[1], 6);
  });

  it('gaat even op een plank zitten en komt meteen weer naar beneden als het alleen even komt kijken', () => {
    const plan = bedPlan(bed, bedSeat(bed, 0, 0.3, 0), ctx(), 'Sit', 6, false);
    expect(plan.end).toBe('ground');
    expect(endOf(plan, MONKEY).h).toBeCloseTo(0, 6);
    expect(plan.segs.some(s => s.kind === 'sit' && s.dur === 6)).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { GRAVITY, TOSS, hopTime, planToss, ropeAt, ropeSag, spring, tossAt, type Spot } from './playmotion';

describe('een bal die stuitert en uitrolt', () => {
  const from: Spot = [10, 10, 0.5], to: Spot = [10, 13, 0.07];

  it('begint in je hand en blijft liggen waar hij heen moest', () => {
    for (const kind of ['ball', 'push', 'stick'] as const) {
      const toss = planToss(from, to, TOSS[kind]);
      expect(tossAt(toss, 0).at).toEqual(from);
      const end = tossAt(toss, toss.total + 1).at;
      expect(end[0]).toBeCloseTo(to[0], 6);
      expect(end[1]).toBeCloseTo(to[1], 6);
      expect(end[2]).toBeCloseTo(to[2], 6);
    }
  });

  it('raakt de grond een stukje voor het eind, en nooit verder dan het eind', () => {
    const toss = planToss(from, to, TOSS.ball);
    expect(toss.hit[1]).toBeLessThan(to[1]);
    expect(toss.hit[1]).toBeGreaterThan(to[1] - TOSS.ball.run - 1e-9);
    let last = -Infinity;
    for (let t = 0; t <= toss.total + 0.2; t += 0.01) {
      const { at } = tossAt(toss, t);
      // hij gaat steeds verder de goede kant op, komt nooit voorbij het eind en nooit onder de grond
      expect(at[1]).toBeGreaterThanOrEqual(last - 1e-9);
      expect(at[1]).toBeLessThanOrEqual(to[1] + 1e-9);
      expect(at[2]).toBeGreaterThanOrEqual(to[2] - 1e-9);
      last = at[1];
    }
  });

  it('stuitert elke keer lager, en telt hoe vaak hij de grond raakt', () => {
    const toss = planToss(from, to, TOSS.ball);
    expect(toss.hops).toHaveLength(2);
    const top = (i: number): number => tossAt(toss, (toss.hops[i].t0 + toss.hops[i].t1) / 2).at[2] - to[2];
    expect(top(0)).toBeCloseTo(TOSS.ball.hops[0], 6);
    expect(top(1)).toBeCloseTo(TOSS.ball.hops[1], 6);
    expect(top(1)).toBeLessThan(top(0));
    expect(tossAt(toss, 0.1).hits).toBe(0);
    expect(tossAt(toss, toss.hops[0].t0 + 0.01).hits).toBe(1);
    expect(tossAt(toss, toss.hops[1].t0 + 0.01).hits).toBe(2);
    expect(tossAt(toss, toss.rollAt + 0.01).hits).toBe(3);
    expect(tossAt(toss, toss.rollAt + 0.01).air).toBe(false);
  });

  it('een stuit duurt zo lang als vallen duurt', () => {
    expect(hopTime(0)).toBe(0);
    expect(hopTime(0.2)).toBeCloseTo(2 * Math.sqrt(0.4 / GRAVITY), 9);
    expect(hopTime(0.4)).toBeGreaterThan(hopTime(0.2));
  });

  it('de afgelegde weg loopt gelijkmatig op (daar draait de bal mee)', () => {
    const toss = planToss(from, to, TOSS.ball);
    let last = 0;
    for (let t = 0; t <= toss.total; t += 0.01) {
      const { gone } = tossAt(toss, t);
      expect(gone).toBeGreaterThanOrEqual(last - 1e-9);
      last = gone;
    }
    expect(last).toBeCloseTo(3, 1);
  });

  it('heel dichtbij gooien: het stukje na de klap wordt korter', () => {
    const near: Spot = [10, 10.4, 0.07], toss = planToss(from, near, TOSS.ball);
    expect(toss.hit[1]).toBeGreaterThan(from[1]);
    expect(toss.hit[1]).toBeLessThan(near[1]);
    // op dezelfde plek: er gebeurt niets raars
    const same = planToss(from, [10, 10, 0.07], TOSS.ball);
    for (const t of [0, 0.4, 1, 3]) for (const v of tossAt(same, t).at) expect(Number.isFinite(v)).toBe(true);
  });
});

describe('het touw', () => {
  it('hangt in het midden het diepst door en zit aan de einden vast', () => {
    const a = [0, 0.4, 0], b = [2, 0.6, 0];
    expect(ropeAt(a, b, 0, 0.2, 0.02)).toEqual([0, 0.4, 0]);
    expect(ropeAt(a, b, 1, 0.2, 0.02)).toEqual([2, 0.6, 0]);
    expect(ropeAt(a, b, 0.5, 0.2, 0.02)[1]).toBeCloseTo(0.5 - 0.2, 9);
    // tussen twee even hoge punten is het midden het laagst
    const c = [0, 0.5, 0], d = [2, 0.5, 0];
    expect(ropeAt(c, d, 0.25, 0.2, 0.02)[1]).toBeGreaterThan(ropeAt(c, d, 0.5, 0.2, 0.02)[1]);
    expect(ropeAt(c, d, 0.75, 0.2, 0.02)[1]).toBeCloseTo(ropeAt(c, d, 0.25, 0.2, 0.02)[1], 9);
  });

  it('komt nooit onder de grond', () => {
    for (let u = 0; u <= 1; u += 0.1) expect(ropeAt([0, 0.4, 0], [2, 0.3, 0], u, 5, 0.02)[1]).toBeGreaterThanOrEqual(0.02);
  });

  it('een strak touw hangt niet door, een te lang touw wel', () => {
    expect(ropeSag(2, 2)).toBe(0);
    expect(ropeSag(2, 2.5)).toBe(0);
    expect(ropeSag(2.1, 2)).toBeGreaterThan(0.2);
    expect(ropeSag(2.2, 2)).toBeGreaterThan(ropeSag(2.1, 2));
  });
});

describe('de veer', () => {
  it('komt bij zijn doel tot rust, ook als het beeld hapert', () => {
    for (const dt of [1 / 60, 1 / 20, 0.1]) {
      let at = 0, speed = 0;
      for (let t = 0; t < 3; t += dt) [at, speed] = spring(at, speed, 1, dt);
      expect(at).toBeCloseTo(1, 2);
      expect(Math.abs(speed)).toBeLessThan(0.05);
    }
  });

  it('schiet eerst even door', () => {
    let at = 0, speed = 0, most = 0;
    for (let t = 0; t < 1; t += 1 / 60) {
      [at, speed] = spring(at, speed, 1, 1 / 60);
      most = Math.max(most, at);
    }
    expect(most).toBeGreaterThan(1.02);
  });
});

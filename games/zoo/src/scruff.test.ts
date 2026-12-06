import { describe, expect, it } from 'vitest';
import { SCRUFF, dropAt, hangDepth, newSwing, sideOn, swingStep } from './scruff';

/** Laat de slinger `seconds` tellen lopen in beeldjes van `dt`, terwijl de hand met (ux, uz) beweegt. */
function run(seconds: number, ux: number, uz: number, dt = 1 / 60, s = newSwing()): ReturnType<typeof newSwing> {
  for (let t = 0; t < seconds; t += dt) swingStep(s, ux, uz, dt);
  return s;
}

describe('een dier aan zijn nekvel', () => {
  it('hangt stil in het lood als de hand stilhoudt', () => {
    const s = run(2, 0, 0);
    expect(s.x).toBe(0);
    expect(s.z).toBe(0);
  });

  it('blijft achter de hand hangen als die beweegt, en zwaait daarna uit naar het lood', () => {
    // de hand gaat naar rechts (+x): het lijf hangt naar links, en bij naar voren (+z) naar achteren
    const s = run(0.6, 3, 0);
    expect(s.x).toBeLessThan(-0.05);
    expect(Math.abs(s.z)).toBeLessThan(1e-9);
    const back = run(0.6, 0, -2);
    expect(back.z).toBeGreaterThan(0.05);
    // de hand staat weer stil: na een paar tellen hangt het weer (bijna) recht
    run(4, 0, 0, 1 / 60, s);
    expect(Math.abs(s.x)).toBeLessThan(0.02);
  });

  it('slingert nooit verder dan het mag, ook niet bij een heel snelle hand of een trage telefoon', () => {
    for (const dt of [1 / 60, 1 / 10, 0.5]) {
      const s = run(3, 80, -80, dt);
      expect(Math.abs(s.x)).toBeLessThanOrEqual(SCRUFF.most);
      expect(Math.abs(s.z)).toBeLessThanOrEqual(SCRUFF.most);
      expect(Number.isFinite(s.vx) && Number.isFinite(s.vz)).toBe(true);
    }
  });

  it('hangt met zijn zij naar je toe, naar de kant die het dichtst bij zijn eigen richting ligt', () => {
    const view = 1.2;
    for (const heading of [-3, -1.5, 0, 0.7, 1.2, 2, 3.1, 5]) {
      const yaw = sideOn(heading, view);
      // haaks op de kijkrichting: van opzij gezien
      expect(Math.abs(Math.cos(yaw - view))).toBeLessThan(1e-9);
      // en nooit meer dan een kwartslag van waar het naartoe keek
      expect(Math.cos(yaw - heading)).toBeGreaterThanOrEqual(-1e-9);
    }
  });

  it('wordt zo hoog vastgehouden dat de poten van de grond zijn: hoe groter het dier, hoe hoger', () => {
    // recht hangen: de poten hangen zo ver onder het nekvel als het nekvel hoog is
    expect(hangDepth(0.8, 0.4, -0.5, 0)).toBeCloseTo(0.8);
    // schuin hangen: de achterkant zakt mee
    expect(hangDepth(0.8, 0.4, -0.5)).toBeGreaterThan(0.8 * Math.cos(SCRUFF.tilt));
    expect(hangDepth(1.4, 0.3, -0.45)).toBeGreaterThan(hangDepth(0.5, 0.1, -0.15));
    expect(hangDepth(-1, -1, 0)).toBe(0);
  });

  it('valt bij het neerzetten eerst naar de grond en veert dan in', () => {
    expect(dropAt(0, 0.6).up).toBeCloseTo(0.6);
    expect(dropAt(0, 0.6).squash).toBe(0);
    const fall = SCRUFF.drop * SCRUFF.fall;
    // steeds lager, en sneller naarmate het langer valt
    expect(dropAt(fall * 0.5, 0.6).up).toBeLessThan(0.6);
    expect(dropAt(fall * 0.5, 0.6).up - dropAt(fall * 0.75, 0.6).up).toBeGreaterThan(dropAt(fall * 0.25, 0.6).up - dropAt(fall * 0.5, 0.6).up);
    // op de grond: inveren en weer overeind
    expect(dropAt(fall, 0.6).up).toBe(0);
    const mid = dropAt((fall + SCRUFF.drop) / 2, 0.6).squash;
    expect(mid).toBeGreaterThan(0.3);
    expect(dropAt(SCRUFF.drop, 0.6).squash).toBeCloseTo(0);
    expect(dropAt(SCRUFF.drop + 1, 0.6).up).toBe(0);
    expect(dropAt(SCRUFF.drop + 1, 0.6).squash).toBeCloseTo(0);
  });
});

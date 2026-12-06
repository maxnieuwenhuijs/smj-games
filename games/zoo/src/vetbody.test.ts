import { describe, expect, it } from 'vitest';
import { BODY_GAMES, VET_GAMES, heartSpot } from './vetplan';

/**
 * De romp (het bot 'body', van onder naar boven en van achter naar voren) en de schouder (waar de voorpoten, vleugels
 * of vinnen vastzitten) van een paar echte modellen, gemeten in model-eenheden. `legs`: op vier poten.
 */
const MODELS: Record<string, { body: { y0: number; y1: number; z0: number; z1: number }; shoulder: number; legs: boolean }> = {
  lion: { body: { y0: 0.27, y1: 0.77, z0: -0.47, z1: 0.59 }, shoulder: 0.32, legs: true },
  giraffe: { body: { y0: 0.9, y1: 1.42, z0: -0.45, z1: 0.43 }, shoulder: 0.25, legs: true },
  elephant: { body: { y0: 0.52, y1: 1.51, z0: -0.73, z1: 0.73 }, shoulder: 0.42, legs: true },
  crocodile: { body: { y0: 0.07, y1: 0.36, z0: -0.42, z1: 0.42 }, shoulder: 0.25, legs: true },
  parrot: { body: { y0: 0.08, y1: 0.38, z0: -0.12, z1: 0.12 }, shoulder: 0.01, legs: false },
  penguin: { body: { y0: 0.03, y1: 0.53, z0: -0.15, z1: 0.17 }, shoulder: 0.03, legs: false },
  dolphin: { body: { y0: 0, y1: 0.58, z0: -0.37, z1: 0.37 }, shoulder: 0.16, legs: false },
  ray: { body: { y0: 0, y1: 0.26, z0: -0.52, z1: 0.54 }, shoulder: 0.02, legs: false },
  kangaroo: { body: { y0: 0.14, y1: 0.79, z0: -0.2, z1: 0.28 }, shoulder: 0.17, legs: false },
};

describe('het hart zoeken op het hele dier', () => {
  it('het hart zoeken is een spelletje op het lijf', () => {
    expect(BODY_GAMES).toContain('stetho');
    for (const game of BODY_GAMES) expect(VET_GAMES).toContain(game);
  });

  it('het hart zit in de romp, nooit helemaal voor (bij de kop) of achter (bij de staart)', () => {
    for (const [name, m] of Object.entries(MODELS)) {
      const [y, z] = heartSpot(m.body, m.shoulder, m.legs), long = m.body.z1 - m.body.z0;
      expect(y, name).toBeGreaterThan(m.body.y0);
      expect(y, name).toBeLessThan(m.body.y1);
      expect(z, name).toBeGreaterThanOrEqual(m.body.z0 + long * 0.3 - 1e-9);
      expect(z, name).toBeLessThanOrEqual(m.body.z1 - long * 0.15 + 1e-9);
    }
  });

  it('op vier poten zit het hart voor in de borst, bij de voorpoten en wat onder het midden', () => {
    for (const name of ['lion', 'giraffe', 'elephant', 'crocodile']) {
      const m = MODELS[name], [y, z] = heartSpot(m.body, m.shoulder, true);
      expect(z, name).toBeCloseTo(m.shoulder);
      expect(y, name).toBeLessThan((m.body.y0 + m.body.y1) / 2);
    }
  });

  it('een vogel, een zeedier of een dier dat rechtop staat heeft het op de borst: voor het midden', () => {
    for (const name of ['parrot', 'penguin', 'dolphin', 'ray', 'kangaroo']) {
      const m = MODELS[name], [y, z] = heartSpot(m.body, m.shoulder, false);
      expect(z, name).toBeGreaterThan((m.body.z0 + m.body.z1) / 2);
      expect(y, name).toBeGreaterThan(m.body.y0 + (m.body.y1 - m.body.y0) * 0.3);
      expect(y, name).toBeLessThan(m.body.y0 + (m.body.y1 - m.body.y0) * 0.7);
    }
  });

  it('een schouder die buiten de romp valt, telt als de rand van de borst', () => {
    const body = { y0: 0, y1: 1, z0: -1, z1: 1 };
    expect(heartSpot(body, 5, true)[1]).toBeCloseTo(0.7);
    expect(heartSpot(body, -5, true)[1]).toBeCloseTo(-0.4);
  });
});

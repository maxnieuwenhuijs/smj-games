import { describe, expect, it } from 'vitest';
import { FRESH, freshLeft } from './ground';

describe('net veranderde grond in de winter', () => {
  it('laat eerst helemaal de eigen grond zien en sneeuwt daarna langzaam dicht', () => {
    expect(freshLeft(0)).toBe(1);
    expect(freshLeft(FRESH.hold)).toBe(1);
    expect(freshLeft(FRESH.hold + FRESH.fade / 2)).toBeCloseTo(0.5, 6);
    expect(freshLeft(FRESH.hold + FRESH.fade)).toBe(0);
    expect(freshLeft(FRESH.hold + FRESH.fade + 10)).toBe(0);
    // je hebt even de tijd om te zien wat je gemaakt hebt
    expect(FRESH.hold).toBeGreaterThanOrEqual(15);
  });
});

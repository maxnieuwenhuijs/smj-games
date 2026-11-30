import { describe, expect, it } from 'vitest';
import { glowSpots, stringLinks } from './strings';

const pole = (x: number, y: number, kind = 'lightstring') => ({ x, y, kind });

describe('slingers tussen palen', () => {
  it('maakt van palen op een rij één snoer, van paal naar paal', () => {
    expect(stringLinks([pole(0, 0), pole(8, 0), pole(4, 0)])).toEqual([[0, 2], [1, 2]]);
  });

  it('mag schuin hangen', () => {
    expect(stringLinks([pole(0, 0), pole(5, 5)])).toEqual([[0, 1]]);
  });

  it('hangt niet verder dan het bereik', () => {
    expect(stringLinks([pole(0, 0), pole(9, 0)])).toEqual([]);
  });

  it('verbindt geen verschillende soorten', () => {
    expect(stringLinks([pole(0, 0), pole(2, 0, 'bunting')])).toEqual([]);
  });

  it('geeft een paal hooguit twee slingers en maakt geen rondje', () => {
    const links = stringLinks([pole(0, 0), pole(2, 0), pole(0, 2), pole(-2, 0), pole(1, 1)]);
    const count = [0, 0, 0, 0, 0];
    for (const [a, b] of links) {
      count[a]++;
      count[b]++;
    }
    expect(Math.max(...count)).toBeLessThanOrEqual(2);
    expect(links.length).toBe(4);
  });

  it('zet lichtjes langs een lang snoer', () => {
    expect(glowSpots(0, 0, 6, 0, 1.5)).toHaveLength(4);
    expect(glowSpots(0, 0, 1, 0, 1.5)).toHaveLength(0);
  });
});

import { describe, expect, it } from 'vitest';
import { FULL_LAND, Grid, edgeKey, tileIndex, type Edge } from './grid';
import { TOYS } from './data';
import { JEEP_BLOCK_TOYS, TRAIL_HERE, jeepOverDecor, jeepOverToy, sideEdge, trailGates, trailLinks, trailTour } from './trail';

/**
 * Een stukje park uit een tekening: S = safarispoor, een punt = niets. De linkerbovenhoek van de tekening ligt op
 * tegel (10, 10).
 */
function park(rows: string[]): Grid {
  const grid = new Grid(FULL_LAND);
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === 'S') grid.trail[tileIndex(10 + x, 10 + y)] = 1;
  }));
  return grid;
}
/** De tegel op plek (x, y) van de tekening. */
const at = (x: number, y: number): number => tileIndex(10 + x, 10 + y);
/** De rand aan kant `s` (0 = noord, 1 = oost, 2 = zuid, 3 = west) van plek (x, y) van de tekening. */
const edge = (x: number, y: number, s: number): Edge => sideEdge(10 + x, 10 + y, s);

describe('het safarispoor: waar het aan elkaar vastzit', () => {
  it('twee tegels naast elkaar zitten vast, een hek ertussen breekt dat, een safaripoort niet', () => {
    const grid = park(['SSS']);
    expect(trailLinks(grid)[at(1, 0)]).toBe(TRAIL_HERE | 2 | 8);
    grid.setEdge(edge(1, 0, 1), 5);
    expect(trailLinks(grid)[at(1, 0)]).toBe(TRAIL_HERE | 8);
    expect(trailLinks(grid)[at(2, 0)]).toBe(TRAIL_HERE);
    grid.setEdge(edge(1, 0, 1), 9);
    expect(trailLinks(grid)[at(1, 0)]).toBe(TRAIL_HERE | 2 | 8);
  });

  it('een tegel waar de jeep niet kan komen ligt los', () => {
    const grid = park(['SSS']);
    const links = trailLinks(grid, tile => tile !== at(1, 0));
    expect(links[at(0, 0)]).toBe(TRAIL_HERE);
    expect(links[at(1, 0)]).toBe(TRAIL_HERE);
    expect(links[at(2, 0)]).toBe(TRAIL_HERE);
  });
});

describe('het safarispoor: de poorten', () => {
  it('waar het spoor door een hek gaat, komt een safaripoort, en het oude hek komt terug als het spoor weg is', () => {
    const grid = park(['SSSS']);
    grid.setEdge(edge(1, 0, 1), 3);
    const was = new Map<string, number>();
    expect(trailGates(grid, was)).toBe(true);
    expect(grid.getEdge(edge(1, 0, 1))).toBe(9);
    expect(was.get(edgeKey(edge(1, 0, 1)))).toBe(3);
    // nog een keer: er verandert niets meer
    expect(trailGates(grid, was)).toBe(false);
    grid.trail[at(2, 0)] = 0;
    expect(trailGates(grid, was)).toBe(true);
    expect(grid.getEdge(edge(1, 0, 1))).toBe(3);
    expect(was.size).toBe(0);
  });

  it('een breed spoor door hetzelfde hek krijgt één poort, en die blijft staan als het spoor breder wordt', () => {
    const grid = park(['SS.', 'SS.']);
    for (const x of [0, 1, 2]) grid.setEdge(edge(x, 0, 2), 1);
    const was = new Map<string, number>();
    trailGates(grid, was);
    expect([0, 1, 2].map(x => grid.getEdge(edge(x, 0, 2)))).toEqual([9, 1, 1]);
    grid.trail[at(2, 0)] = grid.trail[at(2, 1)] = 1;
    trailGates(grid, was);
    expect([0, 1, 2].map(x => grid.getEdge(edge(x, 0, 2)))).toEqual([9, 1, 1]);
  });

  it('twee losse kruisingen krijgen elk een poort', () => {
    const grid = park(['S.S', 'S.S']);
    for (const x of [0, 1, 2]) grid.setEdge(edge(x, 0, 2), 4);
    const was = new Map<string, number>();
    trailGates(grid, was);
    expect([0, 1, 2].map(x => grid.getEdge(edge(x, 0, 2)))).toEqual([9, 4, 9]);
  });

  it('glas, het poortje van de kinderboerderij en de stroomkast blijven staan', () => {
    for (const kind of [5, 8, 11] as const) {
      const grid = park(['SS']);
      grid.setEdge(edge(0, 0, 1), kind);
      const was = new Map<string, number>();
      expect(trailGates(grid, was)).toBe(false);
      expect(grid.getEdge(edge(0, 0, 1))).toBe(kind);
    }
  });

  it('een safaripoort die de speler zelf zette blijft staan, ook als het spoor weggaat', () => {
    const grid = park(['SS']);
    grid.setEdge(edge(0, 0, 1), 9);
    const was = new Map<string, number>();
    expect(trailGates(grid, was)).toBe(false);
    grid.trail[at(1, 0)] = 0;
    expect(trailGates(grid, was)).toBe(false);
    expect(grid.getEdge(edge(0, 0, 1))).toBe(9);
  });

  it('een ander hek over de poort heen wordt weer een poort, en dat hek wordt onthouden', () => {
    const grid = park(['SS']);
    grid.setEdge(edge(0, 0, 1), 1);
    const was = new Map<string, number>();
    trailGates(grid, was);
    grid.setEdge(edge(0, 0, 1), 3);
    trailGates(grid, was);
    expect(grid.getEdge(edge(0, 0, 1))).toBe(9);
    expect(was.get(edgeKey(edge(0, 0, 1)))).toBe(3);
    // de speler haalt de poort zelf weg: dan is er niets meer te onthouden
    grid.setEdge(edge(0, 0, 1), 0);
    trailGates(grid, was);
    expect(was.size).toBe(0);
  });

  it('de poort houdt twee verblijven uit elkaar, en het personeel kan erdoor', () => {
    const grid = park(['SS']);
    grid.setEdge(edge(0, 0, 1), 1);
    trailGates(grid, new Map());
    expect(grid.canStep(10, 10, 1, 0)).toBe(false);
    expect(grid.canStep(10, 10, 1, 0, true)).toBe(true);
    expect(grid.jeepStep(10, 10, 1, 0)).toBe(true);
  });
});

describe('het safarispoor: het rondje van de jeep', () => {
  const tour = (rows: string[], x: number, y: number): number[] => trailTour(trailLinks(park(rows)), at(x, y));

  it('een lijn: heen en weer terug', () => {
    expect(tour(['SSSS'], 0, 0)).toEqual([at(0, 0), at(1, 0), at(2, 0), at(3, 0), at(2, 0), at(1, 0), at(0, 0)]);
  });

  it('begint hij midden op een lijn, dan rijdt hij beide kanten af', () => {
    const route = tour(['SSSSS'], 2, 0);
    expect(new Set(route).size).toBe(5);
    expect(route[0]).toBe(at(2, 0));
    expect(route[route.length - 1]).toBe(at(2, 0));
  });

  it('een rondje: één keer rond, zonder om te keren', () => {
    const route = tour(['SSS', 'S.S', 'SSS'], 0, 0);
    expect(route.length).toBe(9);
    expect(new Set(route).size).toBe(8);
    expect(route[route.length - 1]).toBe(at(0, 0));
    for (let i = 2; i < route.length; i++) expect(route[i]).not.toBe(route[i - 2]);
  });

  it('een steel met een rondje eraan: over de steel, het rondje rond en over de steel terug', () => {
    const route = tour(['SSSSS', '..S.S', '..SSS'], 0, 0);
    // twee tegels steel heen en terug, en het rondje van acht tegels één keer rond
    expect(route.length).toBe(2 + 8 + 2 + 1);
    expect(route.slice(0, 3)).toEqual([at(0, 0), at(1, 0), at(2, 0)]);
    expect(route.slice(-3)).toEqual([at(2, 0), at(1, 0), at(0, 0)]);
  });

  it('een zijtak neemt hij ook mee', () => {
    const route = tour(['SSSSS', '..S..', '..S..'], 0, 0);
    expect(new Set(route)).toEqual(new Set([at(0, 0), at(1, 0), at(2, 0), at(3, 0), at(4, 0), at(2, 1), at(2, 2)]));
    expect(route[route.length - 1]).toBe(at(0, 0));
    // elke stap gaat naar een buurtegel
    for (let i = 1; i < route.length; i++) expect([1, 72]).toContain(Math.abs(route[i] - route[i - 1]));
  });

  it('op een kruising rijdt hij rechtdoor', () => {
    const route = tour(['..S..', 'SSSSS', '..S..'], 0, 1);
    expect(route.slice(0, 5)).toEqual([at(0, 1), at(1, 1), at(2, 1), at(3, 1), at(4, 1)]);
    expect(new Set(route).size).toBe(7);
  });

  it('geen spoor op het begin: geen rondje', () => {
    expect(tour(['.SS'], 0, 0)).toEqual([]);
  });
});

describe('het safarispoor: waar de jeep overheen rijdt', () => {
  it('over klein speelgoed wel, over groot speelgoed niet', () => {
    for (const kind of ['ball', 'tyre', 'log', 'bone', 'stoneball', 'rocks', 'rocker', 'eggs'] as const) expect(jeepOverToy(kind)).toBe(true);
    for (const kind of ['hill', 'drink', 'fall', 'frame', 'tyreswing'] as const) expect(jeepOverToy(kind)).toBe(false);
    // de lijst met groot speelgoed bestaat echt, en het meeste speelgoed is klein spul
    for (const kind of JEEP_BLOCK_TOYS) expect(TOYS).toContain(kind);
    expect(TOYS.filter(jeepOverToy).length).toBeGreaterThan(JEEP_BLOCK_TOYS.length);
  });

  it('over een kei of een paddenstoel wel, over een boom, vijver of molen niet', () => {
    for (const kind of ['boulder', 'mushrooms', 'pumpkins', 'statue'] as const) expect(jeepOverDecor(kind)).toBe(true);
    for (const kind of ['tree', 'pine', 'palm', 'pond', 'well', 'windmill', 'picnic'] as const) expect(jeepOverDecor(kind)).toBe(false);
  });
});

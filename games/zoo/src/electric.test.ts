import { describe, expect, it } from 'vitest';
import { SPECIES } from './data';
import { ELECTRIC, ELECTRIC_MIN, boxSide, canHangBox, electricOn, electricPens, fenceFits, isElectric, penPowered, poweredEdges, poweredSpots, unpoweredPens } from './electric';
import { FULL_LAND, Grid, edgeKey, type Edge } from './grid';

/** Een hok van (x0, y0) tot en met (x1, y1), rondom van dit soort hek. Geeft de randen terug. */
function box(g: Grid, x0: number, y0: number, x1: number, y1: number, kind: 1 | 3 | 10): Edge[] {
  const edges: Edge[] = [];
  for (let x = x0; x <= x1; x++) edges.push({ o: 'h', x, y: y0 }, { o: 'h', x, y: y1 + 1 });
  for (let y = y0; y <= y1; y++) edges.push({ o: 'v', x: x0, y }, { o: 'v', x: x1 + 1, y });
  for (const e of edges) g.setEdge(e, kind);
  return edges;
}

describe('het stroomhek en de stroomkast', () => {
  it('een verblijf rondom van stroomhek is een stroomhek-verblijf, ook met een stroomkast eraan', () => {
    const g = new Grid(FULL_LAND);
    const edges = box(g, 2, 2, 6, 5, 10);
    const pen = g.enclosureAt(3, 3)!;
    expect(g.penKind(pen)).toBe(ELECTRIC.fence);
    // nog geen kast: geen stroom
    expect(penPowered(g, pen)).toBe(false);
    expect(electricOn(g, pen)).toBe(false);
    expect(unpoweredPens(g)).toEqual([pen]);
    // de kast hangt aan het hek: het blijft een stroomhek, en nu staat er stroom op
    g.setEdge(edges[0], ELECTRIC.box);
    const lit = g.enclosureAt(3, 3)!;
    expect(g.penKind(lit)).toBe(ELECTRIC.fence);
    expect(penPowered(g, lit)).toBe(true);
    expect(electricOn(g, lit)).toBe(true);
    expect(unpoweredPens(g)).toEqual([]);
  });

  it('de T-rex wil een stroomhek met stroom erop; een ander hek of een hek zonder kast is niet goed', () => {
    expect(SPECIES.trex.need).toBe('electric');
    const g = new Grid(FULL_LAND);
    const edges = box(g, 2, 2, 6, 5, 10);
    expect(fenceFits(g, g.enclosureAt(3, 3)!, 'electric')).toBe(false);
    g.setEdge(edges[3], ELECTRIC.box);
    expect(fenceFits(g, g.enclosureAt(3, 3)!, 'electric')).toBe(true);
    // een stenen muur is voor de T-rex niet genoeg, en voor een dier dat een muur wil is een stroomhek geen muur
    box(g, 10, 2, 14, 5, 3);
    expect(fenceFits(g, g.enclosureAt(11, 3)!, 'electric')).toBe(false);
    expect(fenceFits(g, g.enclosureAt(11, 3)!, 'wall')).toBe(true);
    expect(fenceFits(g, g.enclosureAt(3, 3)!, 'wall')).toBe(false);
    // een gewoon houten stuk ertussen: dan is het geen stroomhek meer
    g.setEdge(edges[1], 1);
    expect(fenceFits(g, g.enclosureAt(3, 3)!, 'electric')).toBe(false);
  });

  it('de stroomkast hangt alleen aan een stuk stroomhek', () => {
    const g = new Grid(FULL_LAND);
    const electric = box(g, 2, 2, 6, 5, 10), wood = box(g, 10, 2, 14, 5, 1);
    expect(canHangBox(g, electric[0])).toBe(true);
    expect(canHangBox(g, wood[0])).toBe(false);
    expect(canHangBox(g, { o: 'h', x: 20, y: 20 })).toBe(false);
    g.setEdge(electric[0], ELECTRIC.box);
    // er hangt er al een
    expect(canHangBox(g, electric[0])).toBe(false);
    expect(isElectric(ELECTRIC.fence) && isElectric(ELECTRIC.box) && !isElectric(3)).toBe(true);
  });

  it('het doel van het laatste level telt alleen grote verblijven met stroom', () => {
    const g = new Grid(FULL_LAND);
    // te klein voor de T-rex
    const small = box(g, 2, 2, 3, 3, 10);
    g.setEdge(small[0], ELECTRIC.box);
    expect(electricPens(g)).toBe(0);
    // groot genoeg, maar nog zonder kast
    const big = box(g, 10, 2, 15, 7, 10);
    expect(g.enclosureAt(11, 3)!.tiles.length).toBeGreaterThanOrEqual(ELECTRIC_MIN);
    expect(electricPens(g)).toBe(0);
    g.setEdge(big[5], ELECTRIC.box);
    expect(electricPens(g)).toBe(1);
  });

  it('alleen de draden om een verblijf met een stroomkast staan onder stroom', () => {
    const g = new Grid(FULL_LAND);
    const lit = box(g, 2, 2, 5, 5, 10);
    box(g, 10, 2, 13, 5, 10);
    expect(poweredEdges(g).size).toBe(0);
    g.setEdge(lit[2], ELECTRIC.box);
    const on = poweredEdges(g);
    expect(on.size).toBe(lit.length);
    for (const e of lit) expect(on.has(edgeKey(e))).toBe(true);
    expect(on.has('h10,2')).toBe(false);
    // de vonkjes springen op het midden van die randen
    expect(poweredSpots(g)).toHaveLength(lit.length);
    for (const [x, y] of poweredSpots(g)) expect(x >= 2 && x <= 6 && y >= 2 && y <= 6).toBe(true);
  });

  it('een stuk stroomhek tussen twee verblijven heeft stroom als een van de twee een kast heeft', () => {
    const g = new Grid(FULL_LAND);
    const a = box(g, 2, 2, 5, 5, 10);
    box(g, 6, 2, 9, 5, 10);
    g.setEdge(a[0], ELECTRIC.box);
    // de gedeelde rand (de oostkant van het eerste verblijf)
    expect(poweredEdges(g).has('v6,3')).toBe(true);
  });

  it('de stroomkast hangt buiten het verblijf', () => {
    const g = new Grid(FULL_LAND);
    box(g, 2, 2, 5, 5, 10);
    // de noordrand: het verblijf ligt aan de zuidkant (+z), dus de kast hangt aan de noordkant (-z)
    expect(boxSide(g, { o: 'h', x: 3, y: 2 })).toBe(-1);
    // de zuidrand: het verblijf ligt aan de noordkant (-z), dus de kast hangt aan de zuidkant (+z)
    expect(boxSide(g, { o: 'h', x: 3, y: 6 })).toBe(1);
    // de westrand ('v' op x = 2): het verblijf ligt aan de oostkant, dat is -z bij een staand hek; de kast komt aan +z
    expect(boxSide(g, { o: 'v', x: 2, y: 3 })).toBe(1);
    expect(boxSide(g, { o: 'v', x: 6, y: 3 })).toBe(-1);
  });
});

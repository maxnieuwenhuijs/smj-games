// Het stroomhek van Dinoland en de stroomkast die je eraan hangt. Max: "nieuw extra groot beveiligd hek op stroom ...
// met stroom kast eraan". Hier staan de regels, zonder beeld, zodat ze te testen zijn:
// - het stroomhek is een eigen soort rand (10 in grid.ts), extra hoog, met draden en gele borden;
// - de stroomkast hang je met een tik aan een stuk stroomhek: dat stuk wordt rand 11 (stroomhek met kast eraan);
// - een verblijf dat rondom van stroomhek is, heeft pas stroom als er minstens één kast aan zijn hek hangt;
// - zonder stroom staat het hek uit: wie een stroomhek nodig heeft (de T-rex), is dan niet blij en ontsnapt.
import { SPACE, type FenceNeed } from './data';
import { tileIndex, tileXY, type Edge, type Grid, type Region } from './grid';

/** De randen van het stroomhek: het hek zelf, en een stuk hek met de stroomkast eraan. */
export const ELECTRIC = { fence: 10, box: 11 } as const;
/** Het soort rand dat elk hek nodig heeft (zie FenceNeed): muur, net, glas of stroomhek. */
export const NEED_KIND: Record<FenceNeed, number> = { wall: 3, net: 4, glass: 5, electric: ELECTRIC.fence };
/**
 * Zo groot moet een verblijf met stroomhek minstens zijn om klaar te zijn voor de T-rex (het doel van het laatste
 * level): genoeg ruimte voor één T-rex. Twee T-rexen willen er later twee keer zoveel (zie SPACE).
 */
export const ELECTRIC_MIN = SPACE.trex ?? 14;
/**
 * Het zoemen en de vonkjes van een hek waar stroom op staat (in tellen): om de `spark` tellen (van, tot) springt er een
 * vonkje op een stuk hek dat in beeld is, en om de `hum` tellen klinkt er zacht gezoem. `near`: zo dichtbij (tegels)
 * moet het beeld zijn om het te horen.
 */
export const POWER = { spark: [2.5, 6] as [number, number], hum: [7, 12] as [number, number], near: 9 };

/** Is dit een stuk stroomhek (met of zonder kast)? */
export const isElectric = (kind: number): boolean => kind === ELECTRIC.fence || kind === ELECTRIC.box;

/** Hangt er een stroomkast aan het hek van dit verblijf? */
export function penPowered(grid: Grid, region: Region): boolean {
  return grid.borderEdges(region).some(e => grid.getEdge(e) === ELECTRIC.box);
}

/** Is dit verblijf rondom van stroomhek, en staat er stroom op (een kast eraan)? */
export function electricOn(grid: Grid, region: Region): boolean {
  return grid.penKind(region) === ELECTRIC.fence && penPowered(grid, region);
}

/** Heeft dit verblijf het hek dat dit dier nodig heeft? Een stroomhek telt pas als er stroom op staat. */
export function fenceFits(grid: Grid, region: Region, need: FenceNeed): boolean {
  if (grid.penKind(region) !== NEED_KIND[need]) return false;
  return need !== 'electric' || penPowered(grid, region);
}

/** Zoveel verblijven met een stroomhek waar stroom op staat, van minstens `min` tegels (voor het laatste level). */
export function electricPens(grid: Grid, min = ELECTRIC_MIN): number {
  return grid.enclosures().filter(r => r.tiles.length >= min && electricOn(grid, r)).length;
}

/** Verblijven die rondom van stroomhek zijn maar waar nog geen stroomkast aan hangt: daar staat het hek nog uit. */
export function unpoweredPens(grid: Grid): Region[] {
  return grid.enclosures().filter(r => grid.penKind(r) === ELECTRIC.fence && !penPowered(grid, r));
}

/** Mag de stroomkast op deze rand? Alleen aan een stuk stroomhek waar nog geen kast hangt. */
export const canHangBox = (grid: Grid, e: Edge): boolean => grid.getEdge(e) === ELECTRIC.fence;

/**
 * De randen van het stroomhek waar stroom op staat: elk stuk stroomhek (met of zonder kast) om een verblijf met een
 * stroomkast. Een stuk tussen twee verblijven heeft stroom als een van de twee stroom heeft. Geeft de sleutels van
 * edgeKey ('h12,7'), zodat het beeld weet welke draden er gloeien.
 */
export function poweredEdges(grid: Grid): Set<string> {
  const out = new Set<string>();
  for (const region of grid.enclosures()) {
    const border = grid.borderEdges(region);
    if (!border.some(e => grid.getEdge(e) === ELECTRIC.box)) continue;
    for (const e of border) if (isElectric(grid.getEdge(e))) out.add(`${e.o}${e.x},${e.y}`);
  }
  return out;
}

/**
 * Aan welke kant van deze rand de stroomkast hangt: buiten het verblijf met het stroomhek. 1 = de kant waar het hek in
 * het beeld zijn +z heeft (bij een rand 'h' de tegel ten zuiden, bij 'v' de tegel ten westen; zie View.placeEdge),
 * -1 = de andere kant. Ligt er aan beide kanten (of aan geen van beide) een verblijf met stroomhek, dan +z.
 */
export function boxSide(grid: Grid, e: Edge): 1 | -1 {
  const [px, py, mx, my] = e.o === 'h' ? [e.x, e.y, e.x, e.y - 1] : [e.x - 1, e.y, e.x, e.y];
  const fenced = (x: number, y: number): boolean => {
    const region = grid.inBounds(x, y) ? grid.enclosureAt(x, y) : null;
    return !!region && grid.penKind(region) === ELECTRIC.fence;
  };
  const plus = fenced(px, py), minus = fenced(mx, my);
  if (plus && !minus) return -1;
  return 1;
}

/** Het midden van een rand, in rastercoördinaten. */
export const edgeMid = (e: Edge): [number, number] => (e.o === 'h' ? [e.x + 0.5, e.y] : [e.x, e.y + 0.5]);

/** De randen van het stroomhek waar stroom op staat, als punten (het midden van elke rand): voor de vonkjes en het zoemen. */
export function poweredSpots(grid: Grid): [number, number][] {
  return [...poweredEdges(grid)].map(key => {
    const [x, y] = key.slice(1).split(',').map(Number);
    return edgeMid({ o: key[0] as 'h' | 'v', x, y });
  });
}

/** De tegel in het verblijf naast een rand (voor een melding die naar het verblijf wijst). */
export function tileBeside(grid: Grid, e: Edge): number | null {
  for (const [x, y] of e.o === 'h' ? [[e.x, e.y], [e.x, e.y - 1]] : [[e.x, e.y], [e.x - 1, e.y]]) if (grid.inBounds(x, y) && grid.enclosureAt(x, y)) return tileIndex(x, y);
  return null;
}

/** Het midden van een verblijf (voor een melding die ernaar wijst). */
export function regionMid(region: Region): [number, number] {
  let sx = 0, sy = 0;
  for (const i of region.tiles) {
    const [x, y] = tileXY(i);
    sx += x + 0.5;
    sy += y + 0.5;
  }
  return [sx / region.tiles.length, sy / region.tiles.length];
}

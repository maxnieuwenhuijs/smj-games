// Past alles in het park? Een rekensom zonder beeld: hoeveel tegels de verblijven minstens nodig hebben voor alle
// dieren die moeten blijven (zie keptAnimals in levels.ts), en hoeveel grond er dan nog overblijft voor gebouwen en
// paden. Zo is na te rekenen of een vol park aan het eind van Dinoland nog past (zie space.test.ts en de BOUWPLAN).
import { AQUATIC, LEVELS, SPACE, herdOf, spaceNeed, toyNeed, wildRange, type Goal, type Level, type SpeciesId } from './data';
import { MIN_ENCLOSURE } from './grid';
import { keptAnimals } from './levels';

/**
 * Zoveel tegels moet het kleinste goede verblijf hebben voor `n` dieren van deze soort, als alles vrijgespeeld is
 * (`done` levels gehaald): genoeg ruimte (SPACE), en plek voor een voerbak, een slaapplek, het speelgoed dat ze willen
 * en de bomen die ze willen (elk een hele tegel), met een paar tegels om te staan. Een zeedier woont in een bak van
 * glas vol water: daar telt alleen de ruimte (de voeremmer hangt aan het glas).
 */
export function penTiles(sp: SpeciesId, n: number, done = LEVELS.length): number {
  const room = Math.max(MIN_ENCLOSURE, spaceNeed(Array.from({ length: n }, () => ({ species: sp }))));
  if (AQUATIC.includes(sp)) return Math.max(room, 6);
  let tiles = Math.max(room, 6);
  // het speelgoed en de bomen hangen af van hoe groot het verblijf is: een paar keer bijstellen is genoeg
  for (let i = 0; i < 4; i++) {
    const trees = wildRange(sp, tiles)?.tree[0] ?? 0;
    const things = 2 + toyNeed(sp, done, tiles, Math.max(n, herdOf(sp))) + trees;
    tiles = Math.max(room, things + 3);
  }
  return tiles;
}

/** De dieren die er in level `upto` (0 = het eerste) moeten zijn: wat eerdere levels vroegen, en wat dit level vraagt. */
export function animalsAt(levels: Level[], upto: number): Goal[] {
  const need = new Map<SpeciesId, number>();
  for (const g of keptAnimals(levels, upto + 1)) if (g.species) need.set(g.species, g.n);
  return [...need].map(([species, n]): Goal => ({ type: 'animals', species, n }));
}

/**
 * Hoeveel tegels de verblijven samen minstens nodig hebben in level `upto` (elke soort een eigen verblijf, in het
 * aantal dat de levels vroegen, en minstens twee per soort: alleen is een dier niet blij), plus `extra`: soorten die je
 * er nog bij zet (de T-rex aan het eind).
 */
export function pensNeed(levels: Level[], upto: number, extra: SpeciesId[] = []): { tiles: number; animals: number; kinds: number } {
  const list = animalsAt(levels, upto).map(g => [g.species!, Math.max(2, g.n)] as const);
  for (const sp of extra) if (!list.some(([s]) => s === sp)) list.push([sp, herdOf(sp)]);
  return {
    tiles: list.reduce((sum, [sp, n]) => sum + penTiles(sp, n), 0),
    animals: list.reduce((sum, [, n]) => sum + n, 0),
    kinds: list.length,
  };
}

/** De dino's nemen veel ruimte in: zoveel tegels wil elke dino. Voor de som in de BOUWPLAN. */
export const dinoRoom = (sp: SpeciesId): number => SPACE[sp] ?? 0;

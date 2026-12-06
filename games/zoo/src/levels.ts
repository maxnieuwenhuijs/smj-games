import type { Goal, Level } from './data';

/** Momentopname van het park waar de doelen aan worden afgemeten. */
export interface Stats {
  enclosures: number;
  troughs: number;
  beds: number;
  paths: number;
  /** Blije gasten die nu in het park lopen. */
  guests: number;
  coins: number;
  shops: Record<string, number>;
  animals: Record<string, number>;
  happy: Record<string, number>;
  /** Alle blije dieren bij elkaar. */
  happyAll: number;
  /** Aantal soorten waarvan er minstens twee blij zijn. */
  kinds: number;
  fed: number;
  cleaned: number;
  born: number;
  healed: number;
  caught: number;
  keepers: number;
  tidied: number;
  /** Verkocht in dit level: per ding (alleen als de gast er precies om vroeg) en per soort kraam (alles). */
  sold: Record<string, number>;
  soldAt: Record<string, number>;
  /** Alles wat verkocht is aan een gast die er precies om vroeg. */
  soldAll: number;
  /** Jongen per soort die nu in een verblijf wonen. */
  young: Record<string, number>;
  /**
   * Per tweetal soorten ('goat+alpaca', de namen op alfabet): in hoeveel verblijven ze samen wonen met van elk
   * minstens één blij dier.
   */
  together: Record<string, number>;
  /** Hoeveel verschillende soorten speelgoed er in de verblijven staan. */
  toyKinds: number;
  /** Blije dieren per wereld. */
  happyWorld: Record<string, number>;
  /** Hoeveel gasten er in dit level een ritje maakten, per soort attractie. */
  rode: Record<string, number>;
  /** Hoeveel tegels glazen tunnel er liggen. */
  tunnels: number;
  /** Hoeveel versieringen er in het park staan (de knop Park), en hoeveel stuks natuur in de verblijven. */
  decor: number;
  wild: number;
  /** Dinoland: zoveel grote verblijven met een stroomhek waar stroom op staat (zie electric.ts). */
  electric: number;
}

/** De naam waaronder een tweetal soorten in `Stats.together` staat: op alfabet, zodat de volgorde niet uitmaakt. */
export const pairKey = (a: string, b: string): string => (a < b ? `${a}+${b}` : `${b}+${a}`);

export function emptyStats(): Stats {
  return {
    enclosures: 0, troughs: 0, beds: 0, paths: 0, guests: 0, coins: 0, shops: {}, animals: {}, happy: {},
    happyAll: 0, kinds: 0, fed: 0, cleaned: 0, born: 0, healed: 0, caught: 0, keepers: 0, tidied: 0, sold: {}, soldAt: {}, soldAll: 0,
    young: {}, together: {}, toyKinds: 0, happyWorld: {}, rode: {}, tunnels: 0, decor: 0, wild: 0, electric: 0,
  };
}

export function goalProgress(goal: Goal, s: Stats): number {
  let value = 0;
  switch (goal.type) {
    case 'enclosure': value = s.enclosures; break;
    case 'trough': value = s.troughs; break;
    case 'bed': value = s.beds; break;
    case 'path': value = s.paths; break;
    case 'guests': value = s.guests; break;
    case 'coins': value = s.coins; break;
    case 'shop': value = s.shops[goal.shop ?? ''] ?? 0; break;
    case 'rode': value = s.rode[goal.shop ?? ''] ?? 0; break;
    case 'tunnel': value = s.tunnels; break;
    case 'decor': value = s.decor; break;
    case 'wild': value = s.wild; break;
    case 'animals': value = s.animals[goal.species ?? ''] ?? 0; break;
    case 'happy': value = s.happy[goal.species ?? ''] ?? 0; break;
    case 'fed': value = s.fed; break;
    case 'cleaned': value = s.cleaned; break;
    case 'born': value = s.born; break;
    case 'kinds': value = s.kinds; break;
    case 'happyany': value = s.happyAll; break;
    case 'healed': value = s.healed; break;
    case 'caught': value = s.caught; break;
    case 'keeper': value = s.keepers; break;
    case 'tidy': value = s.tidied; break;
    case 'sold': value = goal.product ? s.sold[goal.product] ?? 0 : goal.shop ? s.soldAt[goal.shop] ?? 0 : s.soldAll; break;
    case 'together': value = s.together[pairKey(goal.species ?? '', goal.mate ?? '')] ?? 0; break;
    case 'young': value = s.young[goal.species ?? ''] ?? 0; break;
    case 'toys': value = s.toyKinds; break;
    case 'happyworld': value = s.happyWorld[goal.world ?? ''] ?? 0; break;
    case 'electric': value = s.electric; break;
  }
  return Math.max(0, Math.min(goal.n, value));
}

/**
 * De dieren die je in eerdere levels al hebt uitgespeeld: elke soort waar een level om vroeg, met het grootste aantal
 * dat er ooit om gevraagd werd ('3 blije geiten' wordt 3 geiten; twee vriendjes samen en een jong: minstens één).
 * Die moeten er blijven: is er een weg (weggedaan, naar de opvang of ontsnapt), dan kun je pas verder als hij terug is.
 * `upto`: het level waar je nu bent (0 = het eerste), dus alleen de levels daarvoor tellen.
 */
export function keptAnimals(levels: Level[], upto: number): Goal[] {
  const need = new Map<NonNullable<Goal['species']>, number>();
  const want = (sp: Goal['species'], n: number): void => {
    if (sp) need.set(sp, Math.max(need.get(sp) ?? 0, n));
  };
  for (const level of levels.slice(0, upto))
    for (const g of level.goals) {
      if (g.type === 'animals' || g.type === 'happy') want(g.species, g.n);
      else if (g.type === 'together') {
        want(g.species, 1);
        want(g.mate, 1);
      } else if (g.type === 'young') want(g.species, 1);
    }
  return [...need].map(([species, n]) => ({ type: 'animals', species, n }));
}

/** Welke van die uitgespeelde dieren er nu te weinig in een verblijf wonen. */
export function missingAnimals(kept: Goal[], s: Stats): Goal[] {
  return kept.filter(g => goalProgress(g, s) < g.n);
}

/** Het level is af als alle doelen gehaald zijn, en er geen dier van een eerder level ontbreekt (zie keptAnimals). */
export function levelDone(level: Level, s: Stats, kept: Goal[] = []): boolean {
  return level.goals.every(g => goalProgress(g, s) >= g.n) && !missingAnimals(kept, s).length;
}

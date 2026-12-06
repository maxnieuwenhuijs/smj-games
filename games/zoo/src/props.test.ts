import { describe, expect, it } from 'vitest';
import { AQUATIC, FEATURE, LEVELS, PALS, PARK_PROPS, PROP, SPACE, WILD_KINDS, WILD_PROPS, herdOf, spaceNeed, wildFav, wildProps, wildRange } from './data';

describe('natuur komt stap voor stap vrij', () => {
  it('begint met vier dingen, van elke soort natuur minstens een', () => {
    const start = wildProps(FEATURE.wild);
    expect(start).toEqual(['tuft', 'daisies', 'stone', 'oak']);
    for (const kind of WILD_KINDS) expect(start.some(k => PROP[k].wild === kind)).toBe(true);
    // waar de tuinman mee plant: een hele boom, en van planten en stenen iets kleins
    expect(start.some(k => PROP[k].wild === 'tree' && PROP[k].size === 2)).toBe(true);
    expect(start.some(k => PROP[k].wild === 'stone' && PROP[k].size === 1)).toBe(true);
    expect(start.some(k => PROP[k].wild === 'plant' && PROP[k].size === 1)).toBe(true);
  });

  it('de rest komt er een voor een bij, nooit tegelijk met iets kleins voor het park', () => {
    const later = WILD_PROPS.filter(k => PROP[k].from !== undefined).map(k => PROP[k].from!);
    expect(later.length).toBe(WILD_PROPS.length - 4);
    expect(new Set(later).size).toBe(later.length);
    for (const from of later) {
      expect(from).toBeGreaterThan(FEATURE.wild);
      expect(PARK_PROPS.some(k => PROP[k].from === from)).toBe(false);
    }
    let seen = 4;
    for (let done = FEATURE.wild; done <= LEVELS.length; done++) {
      const n = wildProps(done).length;
      expect(n - seen).toBeLessThanOrEqual(1);
      seen = n;
    }
    // na het ijs is alle natuur er, behalve de oerplanten van Dinoland; die zijn er pas aan het eind
    expect(wildProps(30)).toEqual(WILD_PROPS.filter(k => (PROP[k].from ?? 0) <= 50));
    expect(wildProps(LEVELS.length)).toEqual(WILD_PROPS);
  });
});

describe('lievelingsnatuur: het maakt uit welke plant, steen of boom je neerzet', () => {
  const LAND = LEVELS.map(l => l.reward);

  it('elke lieveling is van de goede soort, en is er al als het dier zelf komt', () => {
    LAND.forEach((sp, i) => {
      const fav = wildFav(sp);
      for (const kind of WILD_KINDS) {
        expect(PROP[fav[kind]].wild, `${sp} ${kind}`).toBe(kind);
        // het dier is er na i + 1 gehaalde levels: dan moet zijn lieveling al te koop zijn
        expect(PROP[fav[kind]].from ?? 0, `${sp} ${kind}`).toBeLessThanOrEqual(i + 1);
        expect(wildProps(Math.max(FEATURE.wild, i + 1)), `${sp} ${kind}`).toContain(fav[kind]);
      }
    });
  });

  it('elk natuurding is van minstens twee dieren de lieveling: niets is er alleen voor de sier', () => {
    for (const k of WILD_PROPS) {
      const kind = PROP[k].wild!;
      // alleen dieren die er ook echt om vragen (bij wie er minstens één van moet staan in een flink verblijf)
      const fans = LAND.filter(sp => wildFav(sp)[kind] === k && wildRange(sp, 24)![kind][0] > 0);
      expect(fans.length, k).toBeGreaterThanOrEqual(2);
    }
  });

  it('de boerderij vraagt alleen om waar de natuur mee begint', () => {
    const start = wildProps(FEATURE.wild);
    for (const sp of LAND.slice(0, 10)) for (const kind of WILD_KINDS) expect(start, sp).toContain(wildFav(sp)[kind]);
    // en ook daar is er al verschil: de een wil graspollen, de ander bloemetjes
    expect(wildFav('cow').plant).not.toBe(wildFav('pig').plant);
  });

  it('is een lieveling nog niet te koop, dan wil het dier het gewone', () => {
    expect(wildFav('penguin').stone).toBe('pebbles');
    expect(wildFav('penguin', 8).stone).toBe('stone');
    expect(wildFav('panther', 8)).toEqual({ tree: 'oak', plant: 'tuft', stone: 'stone' });
  });

  it('vriendjes kunnen samen wonen: ze willen hetzelfde, of er is plek voor allebei', () => {
    for (const [a, b] of PALS) {
      if (AQUATIC.includes(a) || AQUATIC.includes(b)) continue;
      const fa = wildFav(a), fb = wildFav(b);
      for (let land = 4; land <= 48; land++) {
        const ra = wildRange(a, land)!, rb = wildRange(b, land)!;
        for (const kind of WILD_KINDS) {
          const most = Math.min(ra[kind][1], rb[kind][1]);
          const least = fa[kind] === fb[kind] ? Math.max(ra[kind][0], rb[kind][0]) : ra[kind][0] + rb[kind][0];
          expect(least, `${a} en ${b}, ${kind}, ${land} tegels`).toBeLessThanOrEqual(most);
        }
      }
    }
  });

  it('een dier dat rotsen wil (een hele tegel per stuk) houdt genoeg plek over in zijn kleinste verblijf', () => {
    for (const sp of LAND) {
      if (wildFav(sp).stone !== 'crag') continue;
      // rotsen zijn er alleen voor grote dieren: die hebben vanzelf een groot verblijf
      expect(SPACE[sp], sp).toBeGreaterThan(0);
      const land = spaceNeed(Array.from({ length: herdOf(sp) }, () => ({ species: sp })));
      const range = wildRange(sp, land)!;
      // bomen, rotsen, een voerbak en een slaapplek nemen elk een hele tegel: minstens de helft blijft vrij
      expect(range.tree[0] + range.stone[0] + 2, sp).toBeLessThanOrEqual(land / 2);
      // en nooit meer dan drie rotsen: wie veel stenen wil, wil kleine
      expect(range.stone[0], sp).toBeLessThanOrEqual(3);
    }
  });
});

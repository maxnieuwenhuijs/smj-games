import { describe, expect, it } from 'vitest';
import { CLIMATE, FEATURE, LEVELS, MAX_GUESTS, PALS, PATH_KINDS, PRODUCTS, SHOPS, SHOP_SIZE, SPECIES, TERRAINS, crowdLoad, guestsAt, isPath, migrateLevel, productsFor, unlockedSpecies, worldOf, type SpeciesId } from './data';
import en from './en.json';
import { BASE_LAND, FULL_LAND, Grid, H, PLOT, W, edgeAlong, nearestEdge, tileIndex, type Edge } from './grid';
import { emptyStats, goalProgress, levelDone } from './levels';
import { allLines, fill, goalLine, speciesVars, textOf, voiceId, type Tr } from './lines';
import { ESCAPE_WAY, escapeChance, escapeWay, pickEscaper } from './data';
import nl from './nl.json';
import { AQUATIC, PROP, PROPS, WILD_BASE, WILD_KINDS, propPoints, wildRange, wildWant } from './data';
import { DECOR, WAYFIND, WAYFIND_PATHS, canStray, wayfound } from './data';
import { BONUS, TOY_FROM, TOY_OF, likesToy, type ToyKind } from './data';
import { SHOP_PRICE, bonusSpecies, type Goal } from './data';
import { PETTABLE, PREY_OF, WISH_ORDER, huntersOf, scares } from './data';
import { MURK, murkAfter, murkLoad, murkRate, murkyWater } from './data';
import { guestCard, guestFacts, guestNames } from './traits';
import { ATTRACTIONS, SHOW_ROUTINE, SHOW_STARS, SHOW_TIME, newShow, showFinale, showMoves, showReady, showSoon, showTick } from './data';
import { bucketSides, glassSides, hangAt, pullInside, EDGE_REACH } from './grid';
import { CARE_TOYS, TROUGH, TROUGHS } from './data';
import { ICON_IDS } from './icons';
import { LOOKS, RIDES } from './data';
import { STALLS } from './data';
import { TOYS, herdOf, homeWorld } from './data';
import { HOUR_SECONDS, WAGE, wageFor, COIN_CAP, COIN_CAP_FROM, COIN_CAP_LATE, coinCap } from './data';
import { menuHas, menuServe, menuStart, productShop, slotsOf } from './data';
import { BUNTING_COLORS, FLAG_COLORS, colorIndex } from './data';

/** Zet een hek om het blok tegels van (x0,y0) tot en met (x1,y1). */
function fenceBox(g: Grid, x0: number, y0: number, x1: number, y1: number): Edge[] {
  const edges: Edge[] = [];
  for (let x = x0; x <= x1; x++) edges.push({ o: 'h', x, y: y0 }, { o: 'h', x, y: y1 + 1 });
  for (let y = y0; y <= y1; y++) edges.push({ o: 'v', x: x0, y }, { o: 'v', x: x1 + 1, y });
  for (const e of edges) g.setEdge(e, 1);
  return edges;
}

describe('verblijven', () => {
  it('een leeg park heeft geen verblijf', () => {
    const g = new Grid(FULL_LAND);
    expect(g.regions).toHaveLength(1);
    expect(g.enclosures()).toHaveLength(0);
  });

  it('een dicht hek van 2 bij 2 is een verblijf', () => {
    const g = new Grid(FULL_LAND);
    fenceBox(g, 3, 3, 4, 4);
    expect(g.enclosures()).toHaveLength(1);
    expect(g.enclosureAt(3, 3)?.tiles).toHaveLength(4);
    expect(g.enclosureAt(0, 0)).toBeNull();
  });

  it('een gat in het hek maakt het verblijf open', () => {
    const g = new Grid(FULL_LAND);
    const edges = fenceBox(g, 3, 3, 4, 4);
    g.setEdge(edges[0], 0);
    expect(g.enclosures()).toHaveLength(0);
  });

  it('een poort telt als dicht', () => {
    const g = new Grid(FULL_LAND);
    const edges = fenceBox(g, 3, 3, 4, 4);
    g.setEdge(edges[0], 2);
    expect(g.enclosures()).toHaveLength(1);
  });

  it('te klein telt niet', () => {
    const g = new Grid(FULL_LAND);
    fenceBox(g, 5, 5, 5, 5);
    expect(g.enclosures()).toHaveLength(0);
  });

  it('werkt ook tegen de rand van de kaart', () => {
    const g = new Grid(FULL_LAND);
    fenceBox(g, 0, 0, 1, 1);
    fenceBox(g, W - 2, H - 2, W - 1, H - 1);
    expect(g.enclosures()).toHaveLength(2);
  });

  it('een verblijf is van hout, van steen of van net; een poort past overal bij', () => {
    const g = new Grid(FULL_LAND);
    const edges = fenceBox(g, 3, 3, 4, 4);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(1);
    for (const e of edges) g.setEdge(e, 3);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(3);
    g.setEdge(edges[0], 2);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(3);
    for (const e of edges.slice(1)) g.setEdge(e, 4);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(4);
    // één stukje steen in een net: niet meer helemaal van net
    g.setEdge(edges[1], 3);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(1);
  });

  it('tussen twee verblijven staat een dubbel hek: elk verblijf houdt zijn eigen soort', () => {
    const g = new Grid(FULL_LAND);
    // twee verblijven van 2 bij 2 naast elkaar: links (3..4) van steen, rechts (5..6) van net
    const paint = (kindLeft: 1 | 3 | 4, kindRight: 1 | 3 | 4, between: 1 | 3 | 4): void => {
      for (const y of [3, 5]) for (let x = 3; x <= 6; x++) g.setEdge({ o: 'h', x, y }, x <= 4 ? kindLeft : kindRight);
      for (const y of [3, 4]) {
        g.setEdge({ o: 'v', x: 3, y }, kindLeft);
        g.setEdge({ o: 'v', x: 7, y }, kindRight);
        g.setEdge({ o: 'v', x: 5, y }, between);
      }
    };
    paint(3, 4, 3);
    expect(g.enclosures()).toHaveLength(2);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(3);
    expect(g.penKind(g.enclosureAt(5, 3)!)).toBe(4);
    expect(g.sharedSide({ o: 'v', x: 5, y: 3 })).toEqual([3, 4]);
    // wat er op het gedeelde hek gezet is, maakt voor twee bijzondere verblijven niet uit
    paint(3, 4, 1);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(3);
    expect(g.penKind(g.enclosureAt(5, 3)!)).toBe(4);
    expect(g.sharedSide({ o: 'v', x: 5, y: 4 })).toEqual([3, 4]);
    // een verblijf van hout neemt wat er staat: steen naast hout met steen ertussen is één stenen muur
    paint(3, 1, 3);
    expect(g.penKind(g.enclosureAt(5, 3)!)).toBe(1);
    expect(g.sharedSide({ o: 'v', x: 5, y: 3 })).toEqual([3, 3]);
    paint(3, 1, 1);
    expect(g.sharedSide({ o: 'v', x: 5, y: 3 })).toEqual([3, 1]);
    // een hek aan de buitenkant is geen gedeeld hek
    expect(g.sharedSide({ o: 'v', x: 3, y: 3 })).toBeNull();
  });

  it('kent de buitenrand van een verblijf', () => {
    const g = new Grid(FULL_LAND);
    fenceBox(g, 3, 3, 4, 4);
    expect(g.borderEdges(g.enclosureAt(3, 3)!)).toHaveLength(8);
  });

  it('een route gaat niet door een hek', () => {
    const g = new Grid(FULL_LAND);
    fenceBox(g, 3, 3, 5, 4);
    expect(g.path(tileIndex(3, 3), tileIndex(5, 4))).toHaveLength(4);
    expect(g.path(tileIndex(3, 3), tileIndex(8, 8))).toBeNull();
  });
});

describe('grond van het park', () => {
  it('je begint met het middelste stuk tegen de voorkant', () => {
    const g = new Grid();
    expect(g.inBounds(BASE_LAND.x0, BASE_LAND.y0)).toBe(true);
    expect(g.inBounds(BASE_LAND.x0 - 1, BASE_LAND.y0)).toBe(false);
    expect(g.inBounds(BASE_LAND.x0, BASE_LAND.y0 - 1)).toBe(false);
    expect(g.inBounds(Math.floor(W / 2), H - 1)).toBe(true);
    // buiten het park kun je geen hek zetten
    expect(g.setEdge({ o: 'h', x: 0, y: 0 }, 1)).toBe(false);
  });

  it('een verblijf tegen de rand blijft een verblijf als het park groter wordt', () => {
    const g = new Grid();
    const { x0, y0 } = BASE_LAND;
    fenceBox(g, x0, y0, x0 + 1, y0 + 1);
    expect(g.enclosures()).toHaveLength(1);
    expect(g.expand('left')).toBe(true);
    expect(g.expand('left')).toBe(false);
    expect(g.inBounds(0, y0)).toBe(true);
    expect(g.enclosures()).toHaveLength(1);
    expect(g.enclosureAt(x0, y0)?.tiles).toHaveLength(4);
    // op de nieuwe grond kun je bouwen
    fenceBox(g, 1, y0, 2, y0 + 1);
    expect(g.enclosures()).toHaveLength(2);
  });

  it('drie stroken: links, rechts en achter', () => {
    const g = new Grid();
    expect(g.plot('back')).toEqual({ x0: PLOT, y0: 0, x1: W - PLOT, y1: PLOT });
    for (const side of ['left', 'right', 'back'] as const) g.expand(side);
    expect(g.land).toEqual(FULL_LAND);
    expect(g.owns('back')).toBe(true);
  });
});

describe('dichtstbijzijnde rand', () => {
  it('kiest de rand waar je het dichtst bij tikt', () => {
    expect(nearestEdge(2.5, 2.1)).toEqual({ o: 'h', x: 2, y: 2 });
    expect(nearestEdge(2.5, 2.9)).toEqual({ o: 'h', x: 2, y: 3 });
    expect(nearestEdge(2.1, 2.5)).toEqual({ o: 'v', x: 2, y: 2 });
    expect(nearestEdge(2.9, 2.5)).toEqual({ o: 'v', x: 3, y: 2 });
  });

  it('geeft niets midden op een tegel als je sleept', () => {
    expect(nearestEdge(2.5, 2.5, 0.3)).toBeNull();
  });

  it('geeft niets buiten de kaart', () => {
    expect(nearestEdge(-3, 2)).toBeNull();
  });

  it('slepen langs een rand geeft op de hoeken geen dwarshekje', () => {
    // vlak bij een hoekpunt, slepend van links naar rechts
    expect(edgeAlong(6.02, 4.99, 'h')).toEqual({ o: 'h', x: 6, y: 5 });
    expect(edgeAlong(5.98, 5.01, 'h')).toEqual({ o: 'h', x: 5, y: 5 });
    expect(edgeAlong(5.01, 6.4, 'v')).toEqual({ o: 'v', x: 5, y: 6 });
    expect(edgeAlong(6.5, 5.5, 'h')).toBeNull();
  });
});

describe('levels', () => {
  it('elk level speelt een dier vrij', () => {
    expect(unlockedSpecies(0)).toEqual([]);
    expect(unlockedSpecies(1)).toEqual(['pig']);
    expect(unlockedSpecies(3)).toEqual(['pig', 'cow', 'sheep']);
    expect(new Set(unlockedSpecies(LEVELS.length)).size).toBe(LEVELS.length);
  });

  it('voortgang loopt niet over het doel heen', () => {
    const s = emptyStats();
    s.animals.pig = 5;
    expect(goalProgress({ type: 'animals', species: 'pig', n: 2 }, s)).toBe(2);
    expect(goalProgress({ type: 'animals', species: 'cow', n: 2 }, s)).toBe(0);
  });

  it('een level is pas af als alle doelen af zijn', () => {
    const s = emptyStats();
    s.enclosures = 1;
    expect(levelDone(LEVELS[0], s)).toBe(false);
    s.troughs = 1;
    expect(levelDone(LEVELS[0], s)).toBe(true);
  });
});

describe('vijftig levels', () => {
  const species = Object.keys(SPECIES) as SpeciesId[];

  it('er zijn zestig levels en zestig dieren, elk dier één keer', () => {
    expect(LEVELS).toHaveLength(60);
    // zestig beloningen, vier zeedieren voor het aquarium en vijf dino's die erbij komen
    expect(species).toHaveLength(69);
    expect(new Set(LEVELS.map(l => l.reward)).size).toBe(60);
    expect(worldOf(0)).toBe('farm');
    expect(worldOf(10)).toBe('savanna');
    expect(worldOf(49)).toBe('far');
    // Dinoland: de zesde wereld, en de T-rex is de allerlaatste beloning
    expect(worldOf(50)).toBe('dino');
    expect(LEVELS[LEVELS.length - 1].reward).toBe('trex');
  });

  it('elk level gaat over het dier dat je net kreeg', () => {
    LEVELS.forEach((level, i) => {
      if (i < 2) return;
      const mine = level.goals.filter(g => g.species === LEVELS[i - 1].reward && (g.type === 'happy' || g.type === 'together' || g.type === 'young'));
      expect(mine.length, `level ${i + 1}`).toBeGreaterThanOrEqual(1);
    });
  });

  it('de levels vragen niet steeds om hetzelfde: de aantallen en de soorten doelen wisselen', () => {
    // het aantal blije dieren van de nieuwe soort is niet altijd twee
    const counts = new Set(LEVELS.flatMap(l => l.goals.filter(g => g.type === 'happy').map(g => g.n)));
    expect(counts.size).toBeGreaterThanOrEqual(4);
    // een groepsdier wil met zijn hele groep blij zijn: nooit minder dan de groep
    for (const level of LEVELS) for (const g of level.goals) if (g.type === 'happy' && g.species) expect(g.n, g.species).toBeGreaterThanOrEqual(Math.min(herdOf(g.species), 2));
    for (const type of ['together', 'young', 'toys', 'happyworld']) expect(LEVELS.filter(l => l.goals.some(g => g.type === type)).length, type).toBeGreaterThanOrEqual(3);
    // geen twee levels achter elkaar met precies dezelfde soorten doelen
    for (let i = 3; i < LEVELS.length; i++) {
      const shape = (k: number): string => LEVELS[k].goals.map(g => `${g.type}${g.type === 'happy' ? g.n : ''}`).sort().join();
      expect(shape(i), `level ${i} en ${i + 1}`).not.toBe(shape(i - 1));
    }
  });

  it('twee soorten samen in één verblijf zijn altijd vriendjes, en jongen passen in één verblijf', () => {
    for (const level of LEVELS)
      for (const g of level.goals) {
        if (g.type === 'together') expect(PALS.some(p => p.includes(g.species!) && p.includes(g.mate!)), `${g.species} en ${g.mate}`).toBe(true);
        // een derde jong verhuist naar een andere dierentuin: meer dan twee kan niet in één verblijf
        if (g.type === 'young') expect(g.n).toBeLessThanOrEqual(2);
      }
  });

  it('een doel vraagt nooit om iets wat nog niet vrij is', () => {
    LEVELS.forEach((level, i) => {
      for (const g of level.goals) {
        if (g.type === 'shop') expect(FEATURE[g.shop!], `level ${i + 1} ${g.shop}`).toBeLessThanOrEqual(i);
        if (g.type === 'guests' || g.type === 'path') expect(FEATURE.paths).toBeLessThanOrEqual(i);
        if (g.type === 'healed') expect(FEATURE.sick).toBeLessThanOrEqual(i);
        if (g.type === 'caught') expect(FEATURE.escape).toBeLessThanOrEqual(i);
        if (g.type === 'keeper') expect(FEATURE.keeper).toBeLessThanOrEqual(i);
        if (g.type === 'tidy') expect(FEATURE.bin).toBeLessThanOrEqual(i);
        if (g.type === 'sold' && g.product) expect(productsFor(PRODUCTS.find(p => p.id === g.product)!.shop, i), `level ${i + 1} ${g.product}`).toContain(g.product);
        if (g.type === 'sold' && g.shop) expect(FEATURE[g.shop], `level ${i + 1} ${g.shop}`).toBeLessThanOrEqual(i);
        if (g.type === 'kinds') expect(g.n).toBeLessThanOrEqual(i);
        // (een zeedier is geen beloning van een level: dat komt erbij na een vast aantal levels, zie BONUS)
        if (g.species) expect([...unlockedSpecies(i), ...bonusSpecies(i)], `level ${i + 1} ${g.species}`).toContain(g.species);
        if (g.type === 'rode') expect(FEATURE[g.shop!], `level ${i + 1} ${g.shop}`).toBeLessThanOrEqual(i);
        if (g.type === 'decor') expect(FEATURE.decor, `level ${i + 1}`).toBeLessThanOrEqual(i);
        if (g.type === 'wild') expect(FEATURE.wild, `level ${i + 1}`).toBeLessThanOrEqual(i);
        if (g.mate) expect(unlockedSpecies(i), `level ${i + 1} ${g.mate}`).toContain(g.mate);
        // zoveel soorten speelgoed zijn er dan ook te koop, en een hele wereld vraag je pas als je die dieren hebt
        if (g.type === 'toys') {
          expect(FEATURE.fun, `level ${i + 1}`).toBeLessThanOrEqual(i);
          expect(TOYS.filter(k => TOY_FROM[k] <= i && k !== 'lamp' && k !== 'icebox' && k !== 'filter').length, `level ${i + 1}`).toBeGreaterThanOrEqual(g.n + 2);
        }
        if (g.type === 'happyworld') expect(unlockedSpecies(i).filter(sp => homeWorld(sp) === g.world).length * 2, `level ${i + 1}`).toBeGreaterThanOrEqual(g.n);
      }
    });
    for (const kind of SHOPS) {
      expect(FEATURE[kind]).toBeGreaterThan(0);
      expect(SHOP_SIZE[kind]).toBeGreaterThan(0);
    }
    // gasten vragen pas om iets als de kraam waar het te koop is er ook is
    for (const p of PRODUCTS) expect(p.from, p.id).toBeGreaterThanOrEqual(FEATURE[p.shop]);
  });

  it('alles wat je kunt bouwen komt een keer aan bod, en soms heeft een level meer dan drie opdrachten', () => {
    const goals = LEVELS.flatMap(l => l.goals);
    // elke attractie (behalve de kabelbaan: die is met zijn tussenpalen te lastig om te eisen) en elk zeedier
    for (const kind of ATTRACTIONS) if (kind !== 'cablecar') expect(goals.some(g => g.type === 'shop' && g.shop === kind), kind).toBe(true);
    for (const sp of AQUATIC) expect(goals.some(g => g.type === 'happy' && g.species === sp), sp).toBe(true);
    for (const kind of ['restaurant', 'shelter', 'facepaint'] as const) expect(goals.some(g => g.type === 'shop' && g.shop === kind), kind).toBe(true);
    for (const type of ['decor', 'wild']) expect(goals.some(g => g.type === type), type).toBe(true);
    // een ritje vraag je pas als de attractie er in een eerder level al moest komen
    LEVELS.forEach((level, i) => {
      for (const g of level.goals) if (g.type === 'rode') expect(LEVELS.slice(0, i).some(l => l.goals.some(k => k.type === 'shop' && k.shop === g.shop)), `level ${i + 1} ${g.shop}`).toBe(true);
    });
    // de showtribune komt na de dolfijnen: zij moet tegen hun bak staan
    const at = (match: (g: Goal) => boolean): number => LEVELS.findIndex(l => l.goals.some(match));
    expect(at(g => g.shop === 'show')).toBeGreaterThan(at(g => g.species === 'dolphin'));
    // de meeste levels houden drie opdrachten, een flink aantal heeft er vier of vijf, nooit meer
    const sizes = LEVELS.map(l => l.goals.length);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(5);
    expect(sizes.filter(n => n > 3).length).toBeGreaterThanOrEqual(15);
    expect(sizes.filter(n => n === 3).length).toBeGreaterThanOrEqual(15);
    // nooit twee grote dingen om voor te sparen in één level (een gebouw vanaf 50 munten, of een groep zeedieren)
    LEVELS.forEach((level, i) => {
      const big = level.goals.filter(g => (g.type === 'shop' && SHOP_PRICE[g.shop!] >= 50) || (g.type === 'happy' && AQUATIC.includes(g.species!)));
      expect(big.length, `level ${i + 1}`).toBeLessThanOrEqual(1);
    });
  });

  it('de doelen worden per wereld zwaarder', () => {
    const most = (type: string, from: number, to: number): number =>
      Math.max(0, ...LEVELS.slice(from, to).flatMap(l => l.goals.filter(g => g.type === type).map(g => g.n)));
    for (const type of ['guests', 'kinds', 'happyany'])
      for (let w = 1; w * 10 < LEVELS.length; w++) expect(most(type, w * 10, w * 10 + 10), `${type} wereld ${w + 1}`).toBeGreaterThanOrEqual(most(type, (w - 1) * 10, w * 10));
  });

  it('een oud opgeslagen spel gaat verder waar het was', () => {
    expect(migrateLevel(5, 1)).toBe(5);
    expect(migrateLevel(7, 1)).toBe(7);
    expect(migrateLevel(9, 1)).toBe(12);
    expect(migrateLevel(9, 2)).toBe(9);
    // wie de zebra al had (acht levels klaar), heeft hem na het verhuizen nog steeds
    expect(unlockedSpecies(migrateLevel(8, 1))).toContain('zebra');
  });
});

describe('teksten en stemmen', () => {
  const tables: Record<string, Record<string, string>> = { nl, en };

  it('Nederlands en Engels hebben dezelfde teksten', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(nl).sort());
  });

  for (const [lang, table] of Object.entries(tables)) {
    const tr: Tr = (key, vars) => fill(table[key] ?? `?${key}?`, vars);

    it(`${lang}: elke zin die kan klinken is compleet`, () => {
      const lines = allLines(tr);
      expect(lines.length).toBeGreaterThan(500);
      for (const line of lines) {
        expect(line.text, line.text).not.toMatch(/[{}?]\w*[{}?]|\{|\}|\?\w+\?/);
        expect(line.text.length).toBeGreaterThan(3);
      }
      // geen twee zinnen met dezelfde vingerafdruk
      expect(new Set(lines.map(l => voiceId(l.who, l.text))).size).toBe(lines.length);
    });

    it(`${lang}: elk dier, elke grond, elk voer en elke winkel heeft een naam`, () => {
      for (const sp of Object.keys(SPECIES)) for (const suffix of ['', '.the', '.many']) expect(table[`species.${sp}${suffix}`], sp).toBeTruthy();
      for (const info of Object.values(SPECIES)) {
        expect(table[`terrain.${info.terrain}`]).toBeTruthy();
        expect(table[`terrain.${info.terrain}.want`]).toBeTruthy();
        expect(table[`food.${info.food}`]).toBeTruthy();
        expect(table[`bed.${info.bed}`]).toBeTruthy();
        expect(table[`bed.${info.bed}.a`]).toBeTruthy();
      }
      for (const kind of SHOPS) expect(table[`shop.${kind}`]).toBeTruthy();
      for (const p of PRODUCTS) expect(table[`product.${p.id}`], p.id).toBeTruthy();
      LEVELS.forEach((level, i) => {
        expect(table[`say.level.${i + 1}`]).toBeTruthy();
        for (const g of level.goals) expect(textOf(tr, goalLine(tr, g))).not.toContain('?');
      });
    });
  }

  it('de vingerafdruk van een zin is altijd dezelfde', () => {
    expect(voiceId('director', 'Goed gedaan!')).toBe(voiceId('director', 'Goed gedaan!'));
    expect(voiceId('director', 'Goed gedaan!')).not.toBe(voiceId('keeper', 'Goed gedaan!'));
    expect(voiceId('director', 'Goed gedaan!')).toMatch(/^[0-9a-f]{16}$/);
  });
});

describe('paden, kinderboerderij en drukte', () => {
  it('alle soorten pad tellen als pad, gras en water niet', () => {
    for (const kind of PATH_KINDS) expect(isPath(TERRAINS.indexOf(kind)), kind).toBe(true);
    expect(isPath(TERRAINS.indexOf('grass'))).toBe(false);
    expect(isPath(TERRAINS.indexOf('water'))).toBe(false);
  });

  it('een verblijf met het witte hekje en een poortje voor gasten is een kinderboerderij', () => {
    const g = new Grid(FULL_LAND);
    const edges = fenceBox(g, 3, 3, 6, 5);
    for (const e of edges) g.setEdge(e, 7);
    g.setEdge(edges[0], 8);
    expect(g.enclosures()).toHaveLength(1);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(7);
    // dieren en gasten lopen er niet zomaar door; personeel wel
    expect(g.canStep(3, 3, 0, -1)).toBe(false);
    expect(g.canStep(3, 3, 0, -1, true)).toBe(true);
  });

  it('een kijkruit past in elk soort hek', () => {
    const g = new Grid(FULL_LAND);
    const edges = fenceBox(g, 3, 3, 4, 4);
    for (const e of edges) g.setEdge(e, 3);
    g.setEdge(edges[2], 6);
    expect(g.penKind(g.enclosureAt(3, 3)!)).toBe(3);
  });

  it('het park groeit mee tot veel meer gasten, maar de drukte bij de kramen loopt minder hard op', () => {
    expect(guestsAt(0)).toBe(14);
    expect(guestsAt(49)).toBe(MAX_GUESTS);
    expect(guestsAt(49, 0)).toBeLessThan(guestsAt(49, 1));
    expect(crowdLoad(20)).toBe(20);
    expect(crowdLoad(160)).toBeLessThan(70);
  });

  it('elk dier dat warmte of kou wil en elk vriendje bestaat ook echt', () => {
    for (const sp of Object.keys(CLIMATE)) expect(SPECIES[sp as SpeciesId], sp).toBeTruthy();
    for (const [a, b] of PALS) {
      expect(SPECIES[a], a).toBeTruthy();
      expect(SPECIES[b], b).toBeTruthy();
    }
  });

  it('een wegwijzer wijst de weg binnen zijn bereik, een plattegrond verder; daarbuiten kun je verdwalen', () => {
    const signs = [{ gx: 10.5, gy: 10.5, r: WAYFIND.signpost }];
    expect(wayfound(signs, 10.5 + WAYFIND.signpost, 10.5)).toBe(true);
    expect(wayfound(signs, 10.5 + WAYFIND.signpost + 0.5, 10.5)).toBe(false);
    expect(wayfound([...signs, { gx: 30.5, gy: 10.5, r: WAYFIND.mapboard }], 20.5, 10.5)).toBe(true);
    expect(wayfound([], 3, 3)).toBe(false);
    expect(WAYFIND.mapboard).toBeGreaterThan(WAYFIND.signpost);
  });

  it('in een klein park of voordat de wegwijzer te koop is, raakt niemand de weg kwijt', () => {
    expect(canStray(DECOR.signpost.from - 1, 500)).toBe(false);
    expect(canStray(DECOR.signpost.from, WAYFIND_PATHS)).toBe(false);
    expect(canStray(DECOR.signpost.from, WAYFIND_PATHS + 1)).toBe(true);
  });
});

describe('natuur in de verblijven', () => {
  it('elk landdier weet hoeveel bomen, planten en stenen het wil, en dat kan ook', () => {
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      const want = wildWant(sp);
      if (AQUATIC.includes(sp)) {
        expect(want).toBeNull();
        continue;
      }
      expect(want, sp).not.toBeNull();
      for (const kind of WILD_KINDS) expect(want![kind][0]).toBeLessThan(want![kind][1]);
    }
    expect(Object.keys(WILD_BASE).length).toBeGreaterThan(3);
  });

  it('in het kleinste verblijf vraagt geen dier om een boom, en het minimum past er altijd in', () => {
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      const small = wildRange(sp, 4);
      if (!small) continue;
      // een boom neemt een hele tegel: in vier tegels is daar geen plek voor
      expect(small.tree[0], sp).toBe(0);
      expect(small.plant[0] + small.stone[0], sp).toBeLessThanOrEqual(2);
    }
  });

  it('hoe groter het verblijf, hoe meer het dier wil; er is altijd ruimte tussen minstens en hooguit', () => {
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      for (const land of [4, 9, 16, 36, 64]) {
        const range = wildRange(sp, land);
        if (!range) continue;
        for (const kind of WILD_KINDS) {
          const [min, max] = range[kind];
          expect(max, `${sp} ${kind} ${land}`).toBeGreaterThan(min);
          // alles wat het dier minstens wil, past samen in het verblijf (een boom neemt een tegel, de rest een kwart)
          expect(range.tree[0] + (range.plant[0] + range.stone[0]) / 4).toBeLessThan(land / 2);
          const bigger = wildRange(sp, land * 2)!;
          expect(bigger[kind][0]).toBeGreaterThanOrEqual(min);
          expect(bigger[kind][1]).toBeGreaterThanOrEqual(max);
        }
      }
    }
    // een giraf houdt van bomen: in een verblijf van zestien tegels minstens twee, hooguit acht
    expect(wildRange('giraffe', 16)!.tree).toEqual([2, 8]);
  });

  it('iets kleins telt voor één vakje, een boom of rots voor vier', () => {
    for (const kind of PROPS) expect(propPoints(kind)).toBe(PROP[kind].size === 2 ? 4 : 1);
  });

  it('wat voor het park is telt voor geen dier mee, is klein en komt na de natuur', () => {
    for (const kind of PROPS) {
      const park = PROP[kind].group === 'park';
      // natuur telt altijd ergens voor mee; het spul voor het park nooit
      expect(!!PROP[kind].wild, kind).toBe(!park);
      if (!park) continue;
      expect(PROP[kind].size, kind).toBe(1);
      expect(PROP[kind].from, kind).toBeGreaterThan(FEATURE.wild);
      expect(nl[`prop.${kind}` as keyof typeof nl], kind).toBeTruthy();
    }
    // nieuwe soorten komen achteraan, zodat de natuur zijn plek in het rijtje houdt
    expect(PROPS.findIndex(k => PROP[k].group === 'park')).toBe(PROPS.filter(k => PROP[k].group !== 'park').length);
  });
});

describe('de weetjes van een gast', () => {
  it('er zijn in elke taal meer dan 500 verschillende weetjes en genoeg namen', () => {
    for (const lang of ['nl', 'en']) {
      const facts = guestFacts(lang);
      expect(new Set(facts).size, lang).toBeGreaterThan(500);
      // geen weetje staat er twee keer in, en elk weetje is kort genoeg voor het menu
      expect(new Set(facts).size, lang).toBe(facts.length);
      for (const f of facts) expect(f.length, f).toBeLessThanOrEqual(40);
      expect(new Set(guestNames(lang)).size, lang).toBeGreaterThanOrEqual(80);
    }
    // de twee talen hebben even veel weetjes: bij elk rijtje hoort een vertaling
    expect(guestFacts('nl').length).toBe(guestFacts('en').length);
  });

  it('dezelfde gast houdt hetzelfde kaartje, met drie verschillende weetjes', () => {
    for (const lang of ['nl', 'en']) {
      const names = guestNames(lang);
      for (let seed = 1; seed < 400; seed++) {
        const child = seed % 3 === 0, card = guestCard(seed * 7919, child, lang);
        expect(guestCard(seed * 7919, child, lang)).toEqual(card);
        expect(names).toContain(card.name);
        expect(new Set(card.facts).size).toBe(3);
      }
    }
  });

  it('een weetje voor kinderen komt nooit bij een groot mens, en andersom', () => {
    for (const lang of ['nl', 'en']) {
      const kid = new Set(guestFacts(lang, 'kid')), adult = new Set(guestFacts(lang, 'adult'));
      for (let seed = 1; seed < 1500; seed++) {
        for (const f of guestCard(seed, false, lang).facts) expect(kid.has(f), f).toBe(false);
        for (const f of guestCard(seed, true, lang).facts) expect(adult.has(f), f).toBe(false);
      }
    }
  });

  it('een gast in een rolstoel krijgt rustige weetjes, de juf geen ander werk', () => {
    for (let seed = 1; seed < 600; seed++) {
      const card = guestCard(seed, false, 'nl', { skip: ['job'], count: 2, sex: 'f' });
      expect(card.facts).toHaveLength(2);
      for (const f of card.facts) expect(f.startsWith('Werkt '), f).toBe(false);
      const calm = guestCard(seed, false, 'nl', { calm: true }).facts;
      expect(calm).toHaveLength(3);
      for (const f of calm) expect(/^(Klimt|Rent|Springt|Loopt|Huppelt|Fietst|Kan op|Kan heel snel) /.test(f), f).toBe(false);
    }
  });
});

describe('wensen per level: alles wat iemand vraagt, kun je in dat level ook neerzetten', () => {
  const levels = Array.from({ length: LEVELS.length + 1 }, (_, i) => i);
  const feature = (k: string): number => (FEATURE as Record<string, number>)[k] ?? 0;

  it('een gast vraagt alleen om een kraam als die er al is, en die kraam heeft dan meteen iets te koop', () => {
    // wat een gast kan vragen, en bij welke kraam dat hoort (zie NEED_SHOP in people.ts)
    const needs: Record<string, string> = {
      food: 'foodstall', drink: 'drinkstall', toilet: 'toilet', icecream: 'icecream', balloon: 'balloon', hat: 'hats', souvenir: 'souvenir',
      play: 'playground', sit: 'bench', look: 'fountain', ride: 'carousel', umbrella: 'umbrellas', shelter: 'shelter', paint: 'facepaint',
    };
    for (const [need, shop] of Object.entries(needs)) {
      expect(feature(shop), `${need}: ${shop} heeft geen level in FEATURE`).toBeGreaterThan(0);
      const first = Math.min(...PRODUCTS.filter(p => p.shop === shop).map(p => p.from));
      if (Number.isFinite(first)) expect(first, `${shop}: het eerste product komt later dan de kraam`).toBeLessThanOrEqual(feature(shop));
    }
    // regen en schuilen komen tegelijk met de paraplukraam en de schuilhut
    expect(feature('shelter')).toBeLessThanOrEqual(feature('weather'));
    // de weg kwijt kan pas als er wegwijzers zijn, en het donker pas als er lantaarns zijn
    expect(canStray(DECOR.signpost.from - 1, WAYFIND_PATHS + 100)).toBe(false);
    expect(DECOR.lantern.from).toBeLessThanOrEqual(feature('night'));
    // de schminktent is een marktkraam onder Winkels; kinderen vragen er pas om als hij er is, en de optocht en het
    // raden komen ook pas in hun eigen level
    expect(SHOPS).toContain('facepaint');
    expect(SHOP_SIZE.facepaint).toBe(2);
    expect(STALLS).toContain('facepaint');
    expect(PRODUCTS.filter(p => p.shop === 'facepaint')).toHaveLength(0);
    // een level vraagt nooit om de schminktent voordat hij er is
    LEVELS.forEach((level, i) => {
      for (const g of level.goals) if (g.shop === 'facepaint') expect(feature('facepaint'), `level ${i + 1}`).toBeLessThanOrEqual(i);
    });
    expect(feature('facepaint')).toBeGreaterThan(feature('paths'));
    expect(feature('parade')).toBeGreaterThan(feature('paths'));
    for (const key of ['shop.facepaint', 'say.paint.new', 'say.parade.new', 'say.way.tip', 'mini.guess', 'mini.guess.no', 'event.guess'])
      for (const table of [nl, en] as Record<string, string>[]) expect(table[key], key).toBeTruthy();
  });

  it('de tribune voor de dierenshow komt pas als er dolfijnen zijn', () => {
    expect(FEATURE.show).toBeGreaterThanOrEqual(BONUS.dolphin!);
    // de dolfijn en de orka wonen in een bak van glas; de andere sterren van de show achter een gewoon hek
    for (const sp of ['dolphin', 'orca'] as const) {
      expect(SHOW_STARS).toContain(sp);
      expect(AQUATIC).toContain(sp);
    }
    for (const sp of SHOW_STARS) expect(SPECIES[sp], sp).toBeTruthy();
    expect(new Set(SHOW_STARS).size).toBe(SHOW_STARS.length);
    // er doen ook dieren van het land mee (de olifant, de aap, de papegaai)
    expect(SHOW_STARS.filter(sp => SPECIES[sp].terrain !== 'water').length).toBeGreaterThanOrEqual(3);
    expect(ATTRACTIONS).toContain('show');
    expect(SHOPS).toContain('show');
  });

  it('de kabelbaan komt in de wereld van ijs en bergen, niet tegelijk met een andere attractie', () => {
    // FEATURE telt gehaalde levels: 30 t/m 39 is level 31 t/m 40
    expect(FEATURE.cablecar).toBeGreaterThanOrEqual(30);
    expect(FEATURE.cablecar).toBeLessThan(40);
    for (const kind of ATTRACTIONS) if (kind !== 'cablecar') expect(feature(kind), `${kind} komt tegelijk met de kabelbaan`).not.toBe(FEATURE.cablecar);
    expect(ATTRACTIONS).toContain('cablecar');
    expect(SHOPS).toContain('cablecar');
    expect(SHOP_SIZE.cablecar).toBe(2);
    // wie een ritje wil of iets moois wil zien, kan de kabelbaan kiezen: die wensen zijn er dan al
    expect(RIDES).toContain('cablecar');
    expect(LOOKS).toContain('cablecar');
    expect(feature('carousel')).toBeLessThanOrEqual(FEATURE.cablecar);
    expect(feature('fountain')).toBeLessThanOrEqual(FEATURE.cablecar);
    for (const key of ['shop.cablecar', 'say.cable.one', 'say.cable.where', 'say.cable.needpole', 'say.cable.first', 'guest.doing.cable']) {
      expect((nl as Record<string, string>)[key], key).toBeTruthy();
      expect((en as Record<string, string>)[key], key).toBeTruthy();
    }
  });

  it('een dier wil alleen speelgoed, warmte of kou die in dat level al te koop is', () => {
    for (const done of levels) {
      const here = [...unlockedSpecies(done), ...(Object.keys(BONUS) as SpeciesId[]).filter(sp => BONUS[sp]! <= done)];
      for (const sp of here) {
        if (done >= FEATURE.fun && TOY_OF[sp]) {
          const liked = (Object.keys(TOY_FROM) as ToyKind[]).filter(k => likesToy(sp, k));
          expect(liked.some(k => TOY_FROM[k] <= done), `level ${done}: ${sp} wil speelgoed dat nog niet te koop is`).toBe(true);
        }
        const need = CLIMATE[sp];
        if (done >= FEATURE.climate && need) expect(TOY_FROM[need], `level ${done}: ${sp} wil een ${need}`).toBeLessThanOrEqual(done);
      }
    }
  });

  it('een zeedier vraagt pas om schoon water als je de bak kunt schoonmaken en er een waterfilter te koop is', () => {
    // het water wordt pas vies als er een zeedier kan zijn, en dan is het waterfilter er al
    expect(FEATURE.murk).toBeGreaterThanOrEqual(Math.min(...AQUATIC.map(sp => BONUS[sp]!)));
    expect(TOY_FROM.filter).toBeLessThanOrEqual(FEATURE.murk);
    for (const done of levels) {
      const sea = AQUATIC.filter(sp => BONUS[sp]! <= done);
      if (!sea.length || done < FEATURE.murk) continue;
      expect(TOY_FROM.filter, `level ${done}: geen waterfilter`).toBeLessThanOrEqual(done);
      // de schoonmaker kan ook al helpen
      expect(FEATURE.keeper, `level ${done}: geen schoonmaker`).toBeLessThanOrEqual(done);
    }
  });
});

describe('vies water in de bak', () => {
  it('grotere zeedieren maken het water sneller vies, een jong half zo snel, een landdier niet', () => {
    expect(murkLoad('dolphin')).toBe(1);
    expect(murkLoad('orca')).toBeGreaterThan(murkLoad('dolphin'));
    expect(murkLoad('ray')).toBeLessThan(murkLoad('dolphin'));
    expect(murkLoad('dolphin', true)).toBe(0.5);
    expect(murkLoad('seal')).toBe(0);
    expect(murkLoad('pig')).toBe(0);
  });

  it('meer dieren: sneller vies; met een waterfilter vier keer zo langzaam', () => {
    expect(murkRate(0, false)).toBe(0);
    expect(murkRate(2, false)).toBeCloseTo(murkRate(1, false) * 2);
    expect(murkRate(3, true)).toBeCloseTo(murkRate(3, false) * MURK.filter);
    expect(MURK.filter).toBeLessThan(0.5);
  });

  it('drie dolfijnen maken het water in een paar minuten vies, met een filter duurt het veel langer', () => {
    const load = 3 * murkLoad('dolphin');
    const minutes = (filter: boolean): number => MURK.dirty / murkRate(load, filter) / 60;
    expect(minutes(false)).toBeGreaterThan(3);
    expect(minutes(false)).toBeLessThan(12);
    expect(minutes(true)).toBeGreaterThan(minutes(false) * 3);
    expect(murkyWater(murkAfter(0, load, false, minutes(false) * 60 - 5))).toBe(false);
    expect(murkyWater(murkAfter(0, load, false, minutes(false) * 60 + 5))).toBe(true);
  });

  it('het water wordt nooit viezer dan 1 en zonder dieren blijft het zoals het is', () => {
    expect(murkAfter(0.9, 10, false, 10000)).toBe(1);
    expect(murkAfter(0.3, 0, false, 10000)).toBe(0.3);
    expect(murkAfter(0, 1, false, 0)).toBe(0);
  });

  it('de schoonmaker poetst al voordat de dieren het vies vinden; verdrietig pas als het heel vies is', () => {
    expect(MURK.job).toBeLessThan(MURK.dirty);
    expect(MURK.dirty).toBeLessThan(MURK.sad);
    expect(MURK.sad).toBeLessThanOrEqual(1);
    expect(murkyWater(MURK.dirty - 0.01)).toBe(false);
    expect(murkyWater(MURK.dirty)).toBe(true);
  });

  it('de melding en de tip over het water staan in beide talen', () => {
    for (const table of [nl, en] as Record<string, string>[])
      for (const key of ['alert.murky', 'say.filter.tip', 'toy.filter', 'toy.filter.a']) expect(table[key], key).toBeTruthy();
    const tr: Tr = (key, vars) => fill((nl as Record<string, string>)[key] ?? `?${key}?`, vars);
    const texts = allLines(tr).map(l => l.text);
    expect(texts).toContain(textOf(tr, { who: 'keeper', mood: 'worried', key: 'alert.murky' }));
    expect(texts).toContain(textOf(tr, { who: 'keeper', mood: 'happy', key: 'say.filter.tip' }));
  });
});

describe('bang voor elkaar: roofdieren en de dieren die bang voor ze zijn', () => {
  const hunters = Object.keys(PREY_OF) as SpeciesId[];

  it('elk roofdier en elk dier dat bang is, bestaat ook echt, en niemand is bang voor zichzelf', () => {
    for (const h of hunters) {
      expect(SPECIES[h], h).toBeTruthy();
      expect(PREY_OF[h]!.length, h).toBeGreaterThan(0);
      expect(new Set(PREY_OF[h]).size, `${h} noemt een dier twee keer`).toBe(PREY_OF[h]!.length);
      for (const p of PREY_OF[h]!) {
        expect(SPECIES[p], `${h}: ${p}`).toBeTruthy();
        expect(p, h).not.toBe(h);
        // een roofdier is zelf nooit bang voor een ander roofdier: het blijft eenvoudig
        expect(PREY_OF[p], `${p} is roofdier en bang voor ${h}`).toBeUndefined();
      }
    }
    expect(scares('lion', 'zebra')).toBe(true);
    expect(scares('zebra', 'lion')).toBe(false);
    expect(huntersOf('zebra')).toContain('lion');
    expect(huntersOf('lion')).toEqual([]);
  });

  it('vriendjes zijn nooit bang voor elkaar', () => {
    for (const [a, b] of PALS) {
      expect(scares(a, b), `${a} en ${b}`).toBe(false);
      expect(scares(b, a), `${b} en ${a}`).toBe(false);
    }
  });

  it('een zeedier is alleen bang voor een zeedier, en een zeedier maakt alleen zeedieren bang', () => {
    for (const h of hunters)
      for (const p of PREY_OF[h]!) expect(AQUATIC.includes(h), `${h} en ${p}`).toBe(AQUATIC.includes(p));
  });

  it('in de kinderboerderij woont geen roofdier', () => {
    for (const sp of PETTABLE) expect(PREY_OF[sp], sp).toBeUndefined();
  });

  it('de wens komt in het level waarin het eerste roofdier er is', () => {
    const available = (done: number): SpeciesId[] => [...unlockedSpecies(done), ...(Object.keys(BONUS) as SpeciesId[]).filter(sp => BONUS[sp]! <= done)];
    expect(available(FEATURE.safe - 1).some(sp => PREY_OF[sp]), 'er is al eerder een roofdier').toBe(false);
    expect(available(FEATURE.safe).some(sp => PREY_OF[sp]), 'er is nog geen roofdier').toBe(true);
    // de wens staat in het rijtje, zodat je hem in het menu van het dier ziet
    expect(WISH_ORDER).toContain('safe');
  });

  it('de verzorger zegt wie voor wie bang is', () => {
    const tr: Tr = (key, vars) => fill((nl as Record<string, string>)[key] ?? `?${key}?`, vars);
    expect(allLines(tr).map(l => l.text)).toContain("De zebra's zijn bang voor de leeuw! Geef ze elk een eigen verblijf.");
  });
});

describe('de dierenshow', () => {
  /** Een bak van glas van (x0,y0) tot en met (x1,y1). */
  const glassBox = (g: Grid, x0: number, y0: number, x1: number, y1: number, kind: 1 | 5 = 5): void => {
    for (const e of fenceBox(g, x0, y0, x1, y1)) g.setEdge(e, kind);
  };

  it('de tribune ziet de bak van glas waar ze tegenaan staat, en aan welke kant', () => {
    const g = new Grid(FULL_LAND);
    glassBox(g, 10, 10, 13, 12);
    // pal onder de bak (zuidkant van de bak): het glas ligt aan de noordkant van de tribune
    const below = glassSides(g, 11, 13, 2, 2);
    expect(below).toHaveLength(1);
    expect(below[0].side).toBe(2);
    expect(below[0].region).toBe(g.enclosureAt(10, 10));
    // links ervan: het glas ligt aan de oostkant
    expect(glassSides(g, 8, 10, 2, 2).map(s => s.side)).toEqual([1]);
    // een tegel ertussen: dan staat ze er niet tegenaan
    expect(glassSides(g, 11, 14, 2, 2)).toHaveLength(0);
  });

  it('een houten hek telt niet, een kijkruit in het hek wel', () => {
    const g = new Grid(FULL_LAND);
    glassBox(g, 10, 10, 13, 12, 1);
    expect(glassSides(g, 11, 13, 2, 2)).toHaveLength(0);
    g.setEdge({ o: 'h', x: 12, y: 13 }, 6);
    expect(glassSides(g, 11, 13, 2, 2).map(s => s.side)).toEqual([2]);
  });

  it('het programma van de show: samen en om de beurt, met een hapje, speelgoed en een finale', () => {
    // het hele programma past precies in de tijd van de kunstjes
    expect(SHOW_ROUTINE.reduce((sum, act) => sum + act.secs, 0)).toBeCloseTo(SHOW_TIME.tricks);
    const last = SHOW_ROUTINE.length - 1;
    expect(showFinale(last)).toBe(true);
    expect(showFinale(0)).toBe(false);
    // de finale: allemaal tegelijk springen
    expect(showMoves(last, 3)).toEqual(['jump', 'jump', 'jump']);
    SHOW_ROUTINE.forEach((act, i) => {
      const moves = showMoves(i, 3);
      expect(moves.filter(m => m !== null).length, `kunstje ${i}`).toBe(act.all ? 3 : 1);
      for (const m of moves) if (m !== null) expect(m).toBe(act.move);
    });
    // om de beurt: niet steeds hetzelfde dier
    const solos = SHOW_ROUTINE.flatMap((act, i) => (act.all ? [] : [showMoves(i, 3).findIndex(m => m !== null)]));
    expect(new Set(solos).size).toBeGreaterThan(1);
    for (const move of ['jump', 'spin', 'toy', 'clap', 'fish', 'bow'] as const) expect(SHOW_ROUTINE.some(act => act.move === move), move).toBe(true);
    // met één dier doet dat dier alles; zonder dieren gebeurt er niets
    expect(showMoves(1, 1)).toEqual(['spin']);
    expect(showMoves(0, 0)).toEqual([]);
  });

  it('de show komt op tijd: eerst de bel, dan de kunstjes, dan weer wachten', () => {
    const c = newShow();
    expect(c.phase).toBe('wait');
    expect(showTick(c, SHOW_TIME.first - 1, true, true)).toBeNull();
    expect(showTick(c, 1, true, true)).toBe('call');
    expect(c.phase).toBe('call');
    expect(showTick(c, SHOW_TIME.call, true, true)).toBe('tricks');
    // de kunstjes duren een kwart tot een halve minuut
    expect(SHOW_TIME.tricks).toBeGreaterThanOrEqual(15);
    expect(SHOW_TIME.tricks).toBeLessThanOrEqual(30);
    expect(showTick(c, SHOW_TIME.tricks - 1, true, true)).toBeNull();
    expect(showTick(c, 1, true, true)).toBe('end');
    expect(c).toEqual({ phase: 'wait', left: SHOW_TIME.every });
  });

  it('als het park dicht is of de gasten naar huis gaan, wacht de klok; een show die bezig is, stopt', () => {
    const c = newShow();
    expect(showTick(c, 1000, false, true)).toBeNull();
    expect(c.left).toBe(SHOW_TIME.first);
    showTick(c, SHOW_TIME.first, true, true);
    expect(c.phase).toBe('call');
    expect(showTick(c, 1, false, true)).toBe('end');
    expect(c.phase).toBe('wait');
  });

  it('zijn de dieren sip of in slaap, dan gaat de show niet door en komt er later een nieuwe poging', () => {
    const c = newShow();
    expect(showTick(c, SHOW_TIME.first, true, false)).toBe('skip');
    expect(c).toEqual({ phase: 'wait', left: SHOW_TIME.retry });
    // vallen ze in slaap terwijl de gasten gaan zitten: ook geen show
    showTick(c, SHOW_TIME.retry, true, true);
    expect(showTick(c, SHOW_TIME.call, true, false)).toBe('skip');
    expect(c.phase).toBe('wait');
  });

  it('een tik op de tribune haalt de show naar voren, maar niet midden in een show', () => {
    const c = newShow();
    expect(showSoon(c)).toBe(true);
    expect(c.left).toBe(SHOW_TIME.soon);
    expect(showTick(c, SHOW_TIME.soon, true, true)).toBe('call');
    expect(showSoon(c)).toBe(false);
    expect(c.phase).toBe('call');
  });

  it('alleen blije, wakkere dieren doen de show', () => {
    const ok = { happy: true, sleeping: false, sick: false };
    expect(showReady([])).toBe('none');
    expect(showReady([ok, ok])).toBe('ok');
    expect(showReady([ok, { ...ok, happy: false }])).toBe('sad');
    expect(showReady([ok, { ...ok, sick: true }])).toBe('sad');
    expect(showReady([{ ...ok, happy: false }, { ...ok, sleeping: true }])).toBe('sleep');
  });
});

describe('ontsnappen', () => {
  it('elk landdier ontsnapt op zijn eigen manier, een zeedier nooit', () => {
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      if (AQUATIC.includes(sp)) expect(ESCAPE_WAY[sp], sp).toBeNull();
      else expect(['jump', 'climb', 'fly', 'push', 'slip'], sp).toContain(ESCAPE_WAY[sp]);
    }
  });

  it('wie het hek omduwt, heeft een stenen muur nodig', () => {
    // (de T-rex wil nog meer: een stroomhek, zie electric.ts)
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) if (ESCAPE_WAY[sp] === 'push') expect(['wall', 'electric'], sp).toContain(SPECIES[sp].need);
  });

  it('het goede hek houdt de eigen manier tegen: dan glipt een dier hooguit door een kier', () => {
    expect(escapeWay('lion', true)).toBe('push');
    expect(escapeWay('monkey', true)).toBe('climb');
    expect(escapeWay('parrot', true)).toBe('fly');
    expect(escapeWay('lion', false)).toBe('slip');
    expect(escapeWay('monkey', false)).toBe('slip');
    // zonder eigen hek is elk hek goed
    expect(escapeWay('goat', false)).toBe('jump');
    expect(escapeWay('dolphin', true)).toBeNull();
  });

  it('achter het verkeerde hek ontsnapt een dier het vaakst, blij achter het goede hek bijna nooit', () => {
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      if (AQUATIC.includes(sp)) {
        expect(escapeChance(sp, true, false)).toBe(0);
        continue;
      }
      expect(escapeChance(sp, true, true)).toBe(1);
      expect(escapeChance(sp, false, false)).toBeLessThan(1);
      expect(escapeChance(sp, false, true)).toBeLessThan(0.05);
      expect(escapeChance(sp, false, true)).toBeGreaterThan(0);
      // een kapot hek: een gat in het verblijf, daar loopt ook een blij dier door
      expect(escapeChance(sp, false, true, true)).toBe(1);
    }
  });

  it('wie ontsnapt: het verkeerde hek gaat voor, en vraagt het level erom dan ontsnapt er altijd een', () => {
    const happy = { item: 'blij', chance: escapeChance('monkey', false, true) };
    const wrong = { item: 'verkeerd', chance: escapeChance('monkey', true, false) };
    const sea = { item: 'zee', chance: escapeChance('shark', true, false) };
    // zonder doel: een blij dier achter het goede hek lukt het (bijna) nooit
    let n = 0;
    for (let i = 0; i < 1000; i++) if (pickEscaper([happy, sea], false)) n++;
    expect(n).toBeLessThan(100);
    // met een doel wel, maar nooit een zeedier
    for (let i = 0; i < 50; i++) expect(pickEscaper([happy, sea], true)).toBe('blij');
    expect(pickEscaper([sea], true)).toBeNull();
    // het verkeerde hek wint bijna altijd
    let w = 0;
    for (let i = 0; i < 1000; i++) if (pickEscaper([happy, happy, wrong], false) === 'verkeerd') w++;
    expect(w).toBeGreaterThan(900);
  });

  it('de melding noemt het hek dat helpt, en de bewaker heeft een naam en een zin', () => {
    const tr: Tr = (key, vars) => fill((nl as Record<string, string>)[key] ?? key, vars);
    for (const need of ['wall', 'net'] as const) {
      expect((nl as Record<string, string>)[`say.escaped.${need}`]).toBeTruthy();
      expect((en as Record<string, string>)[`say.escaped.${need}`]).toBeTruthy();
    }
    expect(textOf(tr, { who: 'keeper', mood: 'happy', key: 'say.guard.back' })).not.toBe('say.guard.back');
    for (const key of ['staff.guard', 'say.hired.guard', 'say.guard.back', 'say.guard.new']) expect((en as Record<string, string>)[key], key).toBeTruthy();
    expect(FEATURE.guard).toBeGreaterThanOrEqual(FEATURE.escape);
    const texts = allLines(tr).map(l => l.text);
    expect(texts).toContain(tr('say.escaped.net', speciesVars(tr, 'monkey')));
  });
});

describe('de voeremmer van het aquarium', () => {
  /** Een bak van glas van (x0,y0) tot en met (x1,y1). */
  const tank = (g: Grid, x0: number, y0: number, x1: number, y1: number): void => {
    for (const e of fenceBox(g, x0, y0, x1, y1)) g.setEdge(e, 5);
  };

  it('hangt alleen aan een tegel tegen het glas, en weet waar de voerder buiten staat', () => {
    const g = new Grid(FULL_LAND);
    tank(g, 10, 10, 13, 12);
    // midden in de bak: geen glas, dus geen plek voor een emmer
    expect(bucketSides(g, 11, 11)).toEqual([]);
    // tegen het glas aan de noordkant: de voerder staat op de tegel erboven
    expect(bucketSides(g, 11, 10)).toEqual([{ rot: 0, out: tileIndex(11, 9) }]);
    // in de hoek: twee kanten, noord en west
    expect(bucketSides(g, 10, 10).map(s => s.rot)).toEqual([0, 1]);
    // zuid en oost
    expect(bucketSides(g, 13, 12)).toEqual([{ rot: 2, out: tileIndex(13, 13) }, { rot: 3, out: tileIndex(14, 12) }]);
  });

  it('hangt niet aan een houten hek, wel aan een kijkruit', () => {
    const g = new Grid(FULL_LAND);
    for (const e of fenceBox(g, 10, 10, 13, 12)) g.setEdge(e, 1);
    expect(bucketSides(g, 11, 10)).toEqual([]);
    g.setEdge({ o: 'h', x: 11, y: 10 }, 6);
    expect(bucketSides(g, 11, 10).map(s => s.rot)).toEqual([0]);
  });

  it('niet aan glas tussen twee bakken: daar kan de voerder niet staan', () => {
    const g = new Grid(FULL_LAND);
    tank(g, 10, 10, 11, 12);
    tank(g, 12, 10, 13, 12);
    // de tegel (11, 11) heeft aan de oostkant glas, maar daarachter ligt de andere bak
    expect(bucketSides(g, 11, 11)).toEqual([]);
    expect(bucketSides(g, 11, 10).map(s => s.rot)).toEqual([0]);
  });

  it('de emmer hangt midden op de rand met het glas', () => {
    expect(hangAt(4, 7, 0)).toEqual([4.5, 7]);
    expect(hangAt(4, 7, 1)).toEqual([4, 7.5]);
    expect(hangAt(4, 7, 2)).toEqual([4.5, 8]);
    expect(hangAt(4, 7, 3)).toEqual([5, 7.5]);
  });

  it('staat niet in de rij met voerbakken, maar heeft wel een prijs, porties, een naam en een icoon', () => {
    expect(TROUGHS).not.toContain('bucket');
    expect(TROUGH.bucket.portions).toBeGreaterThan(TROUGH.wood.portions);
    expect(TROUGH.bucket.from).toBeGreaterThanOrEqual(BONUS.dolphin!);
    expect(nl['trough.bucket']).toBe('Voeremmer');
    expect(en['trough.bucket']).toBeTruthy();
    expect(ICON_IDS).toContain('trough_bucket');
  });
});

describe('het naambord boven de ingang', () => {
  it('heeft een naam met en zonder de naam van de speler, in beide talen', () => {
    for (const tr of [nl, en] as Record<string, string>[]) {
      expect(tr['park.sign']).toBeTruthy();
      expect(tr['park.sign.named']).toContain('{name}');
    }
    expect(nl['park.sign.named'].replace('{name}', 'Sam')).toBe('Dierentuin van Sam');
  });
});

describe('de knop Verzorging', () => {
  it('de warmtelamp, het ijsblok en het waterfilter staan onder Verzorging, niet onder Speelgoed', () => {
    expect(CARE_TOYS).toEqual(['lamp', 'icebox', 'filter']);
    for (const k of CARE_TOYS) expect(TOYS).toContain(k);
    expect(nl['tool.care']).toBe('Verzorging');
    expect(en['tool.care']).toBeTruthy();
  });
});

describe('een tik vlak buiten de rand van het park', () => {
  const land = BASE_LAND;
  it('schuift naar de laatste tegel van het park', () => {
    const top = pullInside(land.x0 + 3.4, land.y0 - 0.6, land);
    expect(Math.floor(top.gx)).toBe(land.x0 + 3);
    expect(Math.floor(top.gy)).toBe(land.y0);
    // dicht bij de rand, zodat een hek op de rand zelf komt
    expect(nearestEdge(top.gx, top.gy)).toEqual({ o: 'h', x: land.x0 + 3, y: land.y0 });
    const right = pullInside(land.x1 + 0.3, land.y0 + 5.5, land);
    expect(Math.floor(right.gx)).toBe(land.x1 - 1);
    expect(Math.floor(right.gy)).toBe(land.y0 + 5);
    const corner = pullInside(land.x0 - 0.5, land.y0 - 0.5, land);
    expect([Math.floor(corner.gx), Math.floor(corner.gy)]).toEqual([land.x0, land.y0]);
    // precies op de grens (de eerste tegel buiten het park) telt ook
    expect(Math.floor(pullInside(land.x1, land.y0 + 2.5, land).gx)).toBe(land.x1 - 1);
  });
  it('laat een punt in het park en een punt ver weg met rust', () => {
    expect(pullInside(land.x0 + 2.5, land.y0 + 2.5, land)).toEqual({ gx: land.x0 + 2.5, gy: land.y0 + 2.5 });
    const far = { gx: land.x0 + 4.5, gy: land.y0 - EDGE_REACH - 0.5 };
    expect(pullInside(far.gx, far.gy, land)).toEqual(far);
    const side = { gx: land.x0 - EDGE_REACH - 0.1, gy: land.y0 + 4.5 };
    expect(pullInside(side.gx, side.gy, land)).toEqual(side);
  });
});

describe('de grootte van de kas', () => {
  it('tot en met level 30 passen er 99 munten in, daarna 150', () => {
    expect(COIN_CAP).toBe(99);
    expect(COIN_CAP_FROM).toBe(30);
    expect(COIN_CAP_LATE).toBe(150);
    // `done` is het aantal gehaalde levels: wie in level 30 speelt, heeft er 29 gehaald
    expect(coinCap(0)).toBe(99);
    expect(coinCap(29)).toBe(99);
    expect(coinCap(30)).toBe(150);
    expect(coinCap(50)).toBe(150);
  });
  it('de kas wordt nooit kleiner als je verder komt, en alles wat te koop is past erin', () => {
    for (let done = 1; done <= LEVELS.length; done++) expect(coinCap(done)).toBeGreaterThanOrEqual(coinCap(done - 1));
    for (const price of Object.values(SHOP_PRICE)) expect(price).toBeLessThanOrEqual(COIN_CAP_LATE);
  });
});

describe('loon naar gewerkte tijd', () => {
  it('een heel uur is het hele loon, een half uur de helft, en een rest blijft staan', () => {
    expect(wageFor(0)).toEqual({ coins: 0, left: 0 });
    expect(wageFor(HOUR_SECONDS)).toEqual({ coins: WAGE, left: 0 });
    expect(wageFor(HOUR_SECONDS / 2).coins).toBe(WAGE / 2);
    const part = wageFor(HOUR_SECONDS / WAGE - 1);
    expect(part.coins).toBe(0);
    expect(part.left).toBeCloseTo(HOUR_SECONDS / WAGE - 1, 6);
    // nooit een halve munt, en nooit iets terug
    for (let s = 0; s < HOUR_SECONDS * 3; s += 7) {
      const { coins, left } = wageFor(s);
      expect(Number.isInteger(coins)).toBe(true);
      expect(left).toBeGreaterThanOrEqual(0);
      expect(left).toBeLessThan(HOUR_SECONDS / WAGE);
      expect((coins * HOUR_SECONDS) / WAGE + left).toBeCloseTo(s, 6);
    }
    expect(wageFor(-5).coins).toBe(0);
  });

  it('wie een stuk van de nacht naar huis is, kost over de hele dag precies zoveel minder', () => {
    // tien uren op de klok; `home`: van welke tel tot welke tel de werker weg is
    const day = (home: [number, number] | null): number => {
      let worked = 0, coins = 0;
      for (let s = 0; s < HOUR_SECONDS * 10; s++) {
        if (!home || s < home[0] || s >= home[1]) worked++;
        if ((s + 1) % HOUR_SECONDS) continue;
        const pay = wageFor(worked);
        coins += pay.coins;
        worked = pay.left;
      }
      return coins;
    };
    expect(day(null)).toBe(WAGE * 10);
    // ruim anderhalve minuut weg, midden in een uur of over de grens van twee uren: het scheelt altijd
    const perCoin = HOUR_SECONDS / WAGE;
    for (const start of [10, 60, 100, 115, 200, 290]) expect(day([start, start + 105])).toBe(Math.floor((HOUR_SECONDS * 10 - 105) / perCoin));
    // een heel uur weg: precies een heel loon minder
    expect(day([240, 240 + HOUR_SECONDS])).toBe(WAGE * 9);
  });
});

describe('de kaart van het restaurant', () => {
  it('je kiest vier dingen uit al het eten en drinken, en een nieuw restaurant begint met van allebei wat', () => {
    expect(slotsOf('restaurant')).toBe(4);
    const all = productsFor('restaurant', 40);
    expect(all).toEqual([...productsFor('foodstall', 40), ...productsFor('drinkstall', 40)]);
    expect(all.length).toBeGreaterThan(slotsOf('restaurant'));
    // in het level waar het restaurant vrijkomt valt er al iets te kiezen
    expect(productsFor('restaurant', FEATURE.restaurant).length).toBeGreaterThanOrEqual(4);
    const start = menuStart(FEATURE.restaurant);
    expect(start.length).toBeLessThanOrEqual(slotsOf('restaurant'));
    expect(menuHas(start, 'foodstall')).toBe(true);
    expect(menuHas(start, 'drinkstall')).toBe(true);
    expect(menuStart(0)).toEqual(['fries', 'lemonade']);
    expect(productShop('fries')).toBe('foodstall');
    expect(productShop('milk')).toBe('drinkstall');
    expect(productShop('niets')).toBeUndefined();
  });

  it('een gast krijgt wat er op de kaart staat: het liefst waar hij om vroeg, en zonder drinken op de kaart geen drinken', () => {
    const rnd = (): number => 0;
    // gevraagd en op de kaart: precies dat
    expect(menuServe(['fries', 'pancake', 'milk'], { food: 'pancake', drink: 'milk' }, rnd)).toEqual({ food: { id: 'pancake', exact: true }, drink: { id: 'milk', exact: true } });
    // gevraagd maar niet op de kaart: iets anders, en dat telt niet als gevraagd
    expect(menuServe(['fries', 'milk'], { food: 'hotdog', drink: 'juice' }, rnd)).toEqual({ food: { id: 'fries', exact: false }, drink: { id: 'milk', exact: false } });
    // nergens om gevraagd: iets van de kaart
    expect(menuServe(['fries', 'lemonade'], {}, rnd)).toEqual({ food: { id: 'fries', exact: true }, drink: { id: 'lemonade', exact: true } });
    // alleen eten op de kaart: geen drinken, en wie dorst heeft komt er niet voor
    const food = ['fries', 'pancake', 'hotdog'];
    expect(menuServe(food, { drink: 'milk' }, rnd).drink).toBeUndefined();
    expect(menuServe(food, {}, rnd).food).toBeTruthy();
    expect(menuHas(food, 'drinkstall')).toBe(false);
    expect(menuHas(food, 'foodstall')).toBe(true);
    // wat er ook uit de dobbelsteen komt: altijd iets wat op de kaart staat
    for (let k = 0; k <= 10; k++) {
      const got = menuServe(['fries', 'pancake', 'milk', 'juice'], {}, () => k / 10);
      expect(['fries', 'pancake']).toContain(got.food!.id);
      expect(['milk', 'juice']).toContain(got.drink!.id);
    }
  });
});

describe('de kleuren van vlaggen en vlaggetjes', () => {
  it('er valt echt iets te kiezen, de eerste is de gewone, en elke keuze ziet er anders uit', () => {
    expect(FLAG_COLORS.length).toBeGreaterThanOrEqual(6);
    expect(FLAG_COLORS[0]).toEqual([0xe0584f, 0xffd23f]);
    expect(new Set(FLAG_COLORS.map(c => c.join())).size).toBe(FLAG_COLORS.length);
    // de streep moet je op het doek kunnen zien
    for (const [cloth, stripe] of FLAG_COLORS) expect(cloth).not.toBe(stripe);
    expect(BUNTING_COLORS.length).toBeGreaterThanOrEqual(6);
    expect(BUNTING_COLORS[0].length).toBeGreaterThanOrEqual(4);
    expect(new Set(BUNTING_COLORS.map(c => c.join())).size).toBe(BUNTING_COLORS.length);
    for (const list of BUNTING_COLORS) expect(list.length).toBeGreaterThan(0);
    // de rondjes passen in het menu (hooguit tien, net als bij de hekken)
    expect(FLAG_COLORS.length).toBeLessThanOrEqual(10);
    expect(BUNTING_COLORS.length).toBeLessThanOrEqual(10);
  });

  it('een kleur die niet bestaat (een ouder of beschadigd spel) wordt de gewone', () => {
    expect(colorIndex(FLAG_COLORS, undefined)).toBe(0);
    expect(colorIndex(FLAG_COLORS, 0)).toBe(0);
    expect(colorIndex(FLAG_COLORS, 3)).toBe(3);
    expect(colorIndex(FLAG_COLORS, FLAG_COLORS.length)).toBe(0);
    expect(colorIndex(FLAG_COLORS, -1)).toBe(0);
    expect(colorIndex(FLAG_COLORS, 1.5)).toBe(0);
  });
});

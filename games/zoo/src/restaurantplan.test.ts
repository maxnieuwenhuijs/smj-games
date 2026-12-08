import { describe, expect, it } from 'vitest';
import { RESTAURANT } from './rides';
import { DIRT_PER_USE } from './data';
import {
  MAX_SEATS, STAND, STOOL, STOOL_R, TABLE_R, TIER, TIERS, TOP_TIER, addedTiles, growSpots, mealDirt, menuKinds, menuSlots, nextTier, seatSpot, tierFront, tierOf, tierSeats, tierSpan,
  tierTiles, upgradeState, type Tier,
} from './restaurantplan';

/** Zoveel ruimte blijft er minstens tussen een looproute en een tafel, kruk of de keuken. */
const ROOM = 0.1;

/** De afstand van punt (px, pz) tot het lijnstuk van (ax, az) naar (bx, bz). */
function toSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az, len = dx * dx + dz * dz;
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / len)) : 0;
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}
/** De afstand van punt (px, pz) tot de keuken (0 als hij erin ligt). */
function toKitchen(tier: Tier, px: number, pz: number): number {
  const k = TIER[tier].kitchen;
  return Math.hypot(Math.max(k.x0 - px, 0, px - k.x1), Math.max(k.z0 - pz, 0, pz - k.z1));
}
/** De rondjes op het terras van één tafel: het blad en de twee krukken. */
const circles = (tier: Tier, i: number): [number, number, number][] => {
  const t = TIER[tier].tables[i];
  return [[t.x, t.z, TABLE_R], [t.x - STOOL, t.z, STOOL_R], [t.x + STOOL, t.z, STOOL_R]];
};

describe('het restaurant in vijf niveaus', () => {
  it('niveau 1 is precies het restaurant van altijd', () => {
    expect(TIER[1].tables.map(t => [t.x, t.z])).toEqual(RESTAURANT.tables);
    expect(TIER[1].tables[3].lane).toBe(RESTAURANT.aisle);
    expect(STOOL).toBe(RESTAURANT.stool);
    expect(tierFront(1)).toBeCloseTo(RESTAURANT.front, 6);
    expect(tierSpan(1)).toEqual([3, 2]);
  });

  it('elk niveau is groter, met meer tafels, een langere kaart en een hogere prijs', () => {
    for (let i = 1; i < TIERS.length; i++) {
      const a = TIER[TIERS[i - 1]], b = TIER[TIERS[i]];
      expect(b.w * b.d).toBeGreaterThan(a.w * a.d);
      // per keer een tegel breder of dieper, niet allebei: dan is er het makkelijkst plek om te groeien
      expect(b.w - a.w + (b.d - a.d)).toBe(1);
      expect(b.tables.length).toBeGreaterThan(a.tables.length);
      expect(b.slots).toBeGreaterThan(a.slots);
      expect(b.price).toBeGreaterThan(a.price);
      expect(b.meals).toBeGreaterThan(a.meals);
      for (const kind of a.sells) expect(b.sells).toContain(kind);
    }
    expect(TIERS.map(tierSeats)).toEqual([8, 12, 16, 20, 24]);
    // (een bit per kruk in `used`: dat moet in een gewoon getal passen)
    expect(MAX_SEATS).toBe(24);
    expect(MAX_SEATS).toBeLessThanOrEqual(30);
  });

  it('het hoogste niveau mag alles verkopen, geeft fooi en is overal bekend', () => {
    const top = TIER[TOP_TIER];
    expect(top.everything).toBe(true);
    expect(top.tip).toBeGreaterThan(0);
    expect(top.famous).toBe(true);
    expect(menuKinds(TOP_TIER)).toEqual(expect.arrayContaining(['foodstall', 'drinkstall', 'icecream', 'candy']));
    // eerst alleen eten en drinken; ijsjes vanaf niveau 3
    expect(menuKinds(1)).toEqual(['foodstall', 'drinkstall']);
    expect(menuKinds(3)).toContain('icecream');
    expect(menuSlots(1)).toBe(4);
  });

  it('alle tafels, krukken en de keuken staan binnen het gebouw en niet op elkaar', () => {
    for (const tier of TIERS) {
      const { w, d, tables, kitchen } = TIER[tier];
      expect(kitchen.x0).toBeGreaterThanOrEqual(-w / 2);
      expect(kitchen.x1).toBeLessThanOrEqual(w / 2);
      expect(kitchen.z0).toBeGreaterThanOrEqual(-d / 2);
      expect(kitchen.z1).toBeLessThan(kitchen.z0 + d);
      for (let i = 0; i < tables.length; i++) {
        for (const [x, z, r] of circles(tier, i)) {
          expect(Math.abs(x) + r, `tafel ${i} op niveau ${tier}`).toBeLessThanOrEqual(w / 2);
          expect(Math.abs(z) + r, `tafel ${i} op niveau ${tier}`).toBeLessThanOrEqual(d / 2);
          expect(toKitchen(tier, x, z) - r, `tafel ${i} tegen de keuken op niveau ${tier}`).toBeGreaterThanOrEqual(ROOM);
        }
        for (let j = i + 1; j < tables.length; j++)
          for (const [x, z, r] of circles(tier, i))
            for (const [x2, z2, r2] of circles(tier, j))
              expect(Math.hypot(x - x2, z - z2) - r - r2, `tafels ${i} en ${j} op niveau ${tier}`).toBeGreaterThanOrEqual(ROOM);
      }
    }
  });

  it('bij elke kruk kom je vanaf het pad zonder door een tafel of de keuken te lopen', () => {
    for (const tier of TIERS) {
      const front = tierFront(tier), n = TIER[tier].tables.length;
      for (let seat = 0; seat < tierSeats(tier); seat++) {
        const s = seatSpot(tier, seat), stop = s.z + STAND, x = s.lane ?? s.x;
        expect(stop, `kruk ${seat} op niveau ${tier}`).toBeLessThanOrEqual(front);
        // recht naar binnen, over het gangpad (of meteen bij de kruk)
        for (let j = 0; j < n; j++)
          for (const [cx, cz, r] of circles(tier, j)) {
            if (j === s.table && s.lane === undefined) continue;
            expect(toSegment(cx, cz, x, front, x, stop) - r, `kruk ${seat} langs tafel ${j} op niveau ${tier}`).toBeGreaterThanOrEqual(ROOM - 1e-9);
          }
        expect(toKitchen(tier, x, stop), `kruk ${seat} langs de keuken op niveau ${tier}`).toBeGreaterThanOrEqual(ROOM);
        // en dan opzij naar de kruk, langs de voorkant van zijn eigen tafel
        if (s.lane === undefined) continue;
        for (let j = 0; j < n; j++) {
          if (j === s.table) continue;
          for (const [cx, cz, r] of circles(tier, j))
            expect(toSegment(cx, cz, x, stop, s.x, stop) - r, `kruk ${seat} opzij langs tafel ${j} op niveau ${tier}`).toBeGreaterThanOrEqual(ROOM - 1e-9);
        }
      }
    }
  });

  it('een gast zit met zijn gezicht naar zijn tafel', () => {
    for (const tier of TIERS)
      for (let seat = 0; seat < tierSeats(tier); seat++) {
        const s = seatSpot(tier, seat), t = TIER[tier].tables[s.table];
        expect(Math.sin(s.face)).toBeCloseTo(Math.sign(t.x - s.x), 6);
      }
  });

  it('een niveau uit een bewaard spel is altijd geldig', () => {
    expect(tierOf(3)).toBe(3);
    for (const bad of [undefined, null, 0, 6, 2.5, '3', -1]) expect(tierOf(bad)).toBe(1);
    expect(nextTier(1)).toBe(2);
    expect(nextTier(TOP_TIER)).toBeNull();
  });

  it('uitbreiden kan pas met genoeg maaltijden en genoeg munten', () => {
    expect(upgradeState(1, 0, 0)).toEqual({ next: 2, meals: TIER[2].meals, coins: TIER[2].price });
    expect(upgradeState(1, 100, 100)).toEqual({ next: 2, meals: 0, coins: 0 });
    expect(upgradeState(TOP_TIER, 0, 0)).toEqual({ next: null, meals: 0, coins: 0 });
  });
});

describe('hoe snel het restaurant vies wordt', () => {
  /** Na zoveel maaltijden is een schoon restaurant vies (vanaf 1 is het vies, zie DIRT_MOST in shopcleanplan.ts). */
  const mealsToDirty = (tier: Tier): number => Math.ceil(1 / mealDirt(tier, DIRT_PER_USE) - 1e-9);

  it('het eethuisje wordt van een maaltijd net zo vies als een kraam van een verkoop', () => {
    expect(mealDirt(1, DIRT_PER_USE)).toBeCloseTo(DIRT_PER_USE);
    expect(mealsToDirty(1)).toBe(Math.round(1 / DIRT_PER_USE));
  });

  it('een groter restaurant wordt langzamer vies: elke kruk gaat even lang mee', () => {
    for (const tier of TIERS) {
      // zoveel keer wordt elke kruk gebruikt voor het restaurant vies is: op elk niveau hetzelfde
      expect(mealsToDirty(tier) / tierSeats(tier)).toBeCloseTo(mealsToDirty(1) / tierSeats(1), 1);
      if (tier > 1) expect(mealDirt(tier, DIRT_PER_USE)).toBeLessThan(mealDirt((tier - 1) as Tier, DIRT_PER_USE));
    }
  });

  it('het sterrenrestaurant zit een paar keer helemaal vol voor het vies is (niet na een paar tafels)', () => {
    // (per ding op het bord gerekend was het na zeventien gasten al vies: nog niet één keer alle krukken bezet)
    expect(mealsToDirty(TOP_TIER)).toBeGreaterThanOrEqual(tierSeats(TOP_TIER) * 5);
    expect(mealsToDirty(TOP_TIER)).toBe(150);
  });
});

describe('waar het restaurant heen groeit', () => {
  /** De rand aan de voorkant, waar het pad ligt: [welke as, waar]. */
  const frontEdge = (x: number, y: number, rot: number, tier: Tier): number => {
    const [w, h] = tierSpan(tier, rot);
    return [y + h, x + w, y, x][rot];
  };

  it('het nieuwe gebouw bedekt het oude en de voorkant blijft aan het pad', () => {
    for (let from = 1; from < TOP_TIER; from++)
      for (let rot = 0; rot < 4; rot++) {
        const a = from as Tier, b = (from + 1) as Tier, spots = growSpots(10, 20, rot, a, b);
        expect(spots.length).toBe(TIER[b].w - TIER[a].w + 1);
        const old = tierTiles(10, 20, rot, a).map(([x, y]) => `${x},${y}`);
        for (const spot of spots) {
          const now = new Set(tierTiles(spot[0], spot[1], rot, b).map(([x, y]) => `${x},${y}`));
          for (const tile of old) expect(now.has(tile), `van ${a} naar ${b}, gedraaid ${rot}`).toBe(true);
          expect(frontEdge(spot[0], spot[1], rot, b)).toBe(frontEdge(10, 20, rot, a));
          expect(addedTiles(10, 20, rot, a, b, spot).length).toBe(TIER[b].w * TIER[b].d - TIER[a].w * TIER[a].d);
        }
      }
  });

  it('opzij groeit het eerst naar rechts, gezien vanaf het pad', () => {
    // van 1 naar 2 wordt het een tegel breder: met de voorkant naar het zuiden is rechts het oosten
    expect(growSpots(10, 20, 0, 1, 2)).toEqual([[10, 20], [9, 20]]);
    // voorkant naar het oosten: rechts is het noorden
    expect(growSpots(10, 20, 1, 1, 2)).toEqual([[10, 19], [10, 20]]);
    // voorkant naar het noorden: rechts is het westen
    expect(growSpots(10, 20, 2, 1, 2)).toEqual([[9, 20], [10, 20]]);
    // voorkant naar het westen: rechts is het zuiden
    expect(growSpots(10, 20, 3, 1, 2)).toEqual([[10, 20], [10, 19]]);
    // van 2 naar 3 wordt het een tegel dieper: het groeit naar achteren, weg van het pad
    expect(growSpots(10, 20, 0, 2, 3)).toEqual([[10, 19]]);
    expect(growSpots(10, 20, 2, 2, 3)).toEqual([[10, 20]]);
  });
});

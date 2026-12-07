import { describe, expect, it } from 'vitest';
import { STAND, TIER, TIERS, seatSpot, tierFront, tierSeats, type Tier } from './restaurantplan';
import {
  AWAY, BODY, COUNTER, LOOK, cookRoute, homeRoute, musicianRoute, musicianSeat, pickup, plateSpot, props, restSpot, routeAt, routeLength, serveRoute, serveSpot, tableCircles,
  type Box, type P2,
} from './restaurantlook';

/** Zoveel ruimte blijft er (bovenop de breedte van het poppetje) tussen een looproute en een tafel, muur of ding. */
const ROOM = 0.005;

/** De afstand van punt (x, z) tot een rechthoek (0 als het erin ligt). */
const toBox = (b: Box, x: number, z: number): number => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));
/** Punten om de 0,01 tegel langs een route. */
function along(from: P2, route: P2[]): P2[] {
  const out: P2[] = [], len = routeLength(from, route);
  for (let d = 0; d <= len + 1e-9; d += 0.01) {
    const p = routeAt(from, route, d);
    out.push([p.x, p.z]);
  }
  return out;
}
/** De keuken, met de toonbank voor het luik. */
function kitchenBoxes(tier: Tier): Box[] {
  const k = TIER[tier].kitchen, h = LOOK[tier].hatch;
  return [{ x0: k.x0, x1: k.x1, z0: k.z0, z1: k.z1 }, { x0: h[0] - 0.05, x1: h[1] + 0.05, z0: k.z1, z1: k.z1 + COUNTER }];
}
/** De afstand van punt (x, z) tot de dichtstbijzijnde tafel of kruk. */
function toTables(tier: Tier, x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < TIER[tier].tables.length; i++) for (const [cx, cz, r] of tableCircles(tier, i)) best = Math.min(best, Math.hypot(x - cx, z - cz) - r);
  return best;
}
/** De route van een gast vanaf het pad naar kruk `seat` (zie rides.ts): recht naar binnen, dan opzij voor de kruk. */
function guestWalk(tier: Tier, seat: number): [P2, P2[]] {
  const s = seatSpot(tier, seat), x = s.lane ?? s.x, stop = s.z + STAND;
  return [[x, tierFront(tier)], [[x, stop], [s.x, stop]]];
}
/** De taart op het feest: een tafeltje van 0,3 bij 0,3. */
const cakeBox = (tier: Tier): Box => {
  const [x, z] = LOOK[tier].cake;
  return { x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15 };
};

describe('hoe het restaurant eruitziet', () => {
  it('het luik, de koks, de deur en de toonbank horen bij de keuken', () => {
    for (const tier of TIERS) {
      const look = LOOK[tier], k = TIER[tier].kitchen, [h0, h1, y0, y1] = look.hatch;
      expect(h0).toBeGreaterThan(k.x0 + 0.1);
      expect(h1).toBeLessThan(k.x1 - 0.1);
      expect(y1).toBeLessThan(look.wall - 0.1);
      expect(y0).toBeCloseTo(0.5, 6);
      for (const x of look.cooks) expect(x > h0 + 0.1 && x < h1 - 0.1, `kok op niveau ${tier}`).toBe(true);
      expect(look.cooks.length).toBe(tier >= 3 ? 2 : 1);
      expect(look.pass > h0 && look.pass < h1, `het bord klaarzetten op niveau ${tier}`).toBe(true);
      expect(look.door.z - look.door.w / 2).toBeGreaterThan(k.z0 + 0.05);
      expect(look.door.z + look.door.w / 2).toBeLessThan(k.z1 - 0.05);
      // de ober vanaf niveau 2, twee vanaf niveau 4
      expect(look.waiters).toBe(tier === 1 ? 0 : tier < 4 ? 1 : 2);
    }
  });

  it('alles wat op het terras staat, staat binnen het gebouw en niet in de keuken of op een tafel', () => {
    for (const tier of TIERS) {
      const { w, d } = TIER[tier];
      for (const b of [...props(tier), cakeBox(tier)]) {
        expect(b.x0, `ding op niveau ${tier}`).toBeGreaterThanOrEqual(-w / 2);
        expect(b.x1, `ding op niveau ${tier}`).toBeLessThanOrEqual(w / 2);
        expect(b.z0, `ding op niveau ${tier}`).toBeGreaterThanOrEqual(-d / 2);
        expect(b.z1, `ding op niveau ${tier}`).toBeLessThanOrEqual(d / 2);
        for (const k of kitchenBoxes(tier)) expect(toBox(k, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2)).toBeGreaterThan(0);
        for (let i = 0; i < TIER[tier].tables.length; i++)
          for (const [cx, cz, r] of tableCircles(tier, i)) expect(toBox(b, cx, cz) - r, `ding tegen tafel ${i} op niveau ${tier}`).toBeGreaterThan(0.02);
      }
    }
  });

  it('niets staat waar een gast naar zijn kruk loopt', () => {
    for (const tier of TIERS)
      for (let seat = 0; seat < tierSeats(tier); seat++) {
        const [from, route] = guestWalk(tier, seat);
        for (const [x, z] of along(from, route))
          for (const b of [...props(tier), cakeBox(tier)]) expect(toBox(b, x, z), `kruk ${seat} op niveau ${tier}`).toBeGreaterThanOrEqual(BODY + ROOM);
      }
  });

  it('de ober loopt naar elke kruk zonder door een tafel, de keuken of iets anders te lopen', () => {
    for (const tier of TIERS) {
      if (!LOOK[tier].waiters) continue;
      const start = pickup(tier), blocks = [...kitchenBoxes(tier), ...props(tier), cakeBox(tier)];
      for (let seat = 0; seat < tierSeats(tier); seat++)
        for (const [x, z] of along(start, serveRoute(tier, seat))) {
          expect(toTables(tier, x, z), `naar kruk ${seat} op niveau ${tier}`).toBeGreaterThanOrEqual(BODY + ROOM);
          for (const b of blocks) expect(toBox(b, x, z), `naar kruk ${seat} op niveau ${tier}`).toBeGreaterThanOrEqual(BODY + ROOM);
        }
      // waar hij wacht, staat hij ook niet in de weg
      for (let n = 0; n < LOOK[tier].waiters; n++) {
        const [x, z] = restSpot(tier, n);
        expect(toTables(tier, x, z)).toBeGreaterThanOrEqual(BODY + ROOM);
        for (const b of blocks) expect(toBox(b, x, z)).toBeGreaterThanOrEqual(BODY + ROOM);
      }
    }
  });

  it('de ober zet het bord neer bij de gast, van achter de tafel', () => {
    for (const tier of TIERS)
      for (let seat = 0; seat < tierSeats(tier); seat++) {
        const s = serveSpot(tier, seat), p = plateSpot(tier, seat), guest = seatSpot(tier, seat);
        // het bord staat aan de kant van de gast, op zijn tafel
        expect(Math.sign(p.x - TIER[tier].tables[p.table].x)).toBe(Math.sign(guest.x - TIER[tier].tables[p.table].x));
        expect(Math.hypot(s.x - p.x, s.z - p.z), `kruk ${seat} op niveau ${tier}`).toBeLessThan(0.45);
        const route = serveRoute(tier, seat), end = route[route.length - 1];
        expect(end[0]).toBeCloseTo(s.x, 6);
        expect(end[1]).toBeCloseTo(s.z, 6);
      }
  });

  it('naar huis: de ober, de koks en de muzikant lopen achter het terrein af, langs niets heen', () => {
    for (const tier of TIERS) {
      const d = TIER[tier].d, blocks = [...props(tier), cakeBox(tier)];
      const check = (from: P2, route: P2[], who: string, inside = 0): void => {
        const end = route[route.length - 1];
        expect(end[1], who).toBeCloseTo(-d / 2 - AWAY, 6);
        along(from, route).forEach(([x, z], i) => {
          // (de kok loopt eerst nog door zijn eigen keuken, de muzikant stapt van zijn eigen podium)
          if (i < inside) return;
          expect(toTables(tier, x, z), `${who} op niveau ${tier}`).toBeGreaterThanOrEqual(BODY + ROOM);
          for (const b of blocks) expect(toBox(b, x, z), `${who} op niveau ${tier}`).toBeGreaterThanOrEqual(BODY + ROOM);
          if (z > -d / 2) for (const k of kitchenBoxes(tier)) expect(toBox(k, x, z), `${who} op niveau ${tier}`).toBeGreaterThanOrEqual(BODY + ROOM);
        });
      };
      if (LOOK[tier].waiters) check(pickup(tier), homeRoute(tier), 'de ober');
      LOOK[tier].cooks.forEach((_, i) => {
        const route = cookRoute(tier, i);
        // de kok: vanaf de deur (het vierde punt) buiten de keuken
        check(route[3], route.slice(4), `kok ${i}`, 27);
      });
      const music = musicianRoute(tier);
      expect(music.length > 0).toBe(tier === 5);
      if (music.length) check(music[0], music.slice(1), 'de muzikant', 50);
      expect(!!musicianSeat(tier)).toBe(tier === 5);
    }
  });
});

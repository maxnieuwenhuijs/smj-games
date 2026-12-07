// Het restaurant in vijf niveaus in het spel: zitten aan de tafels van elk niveau, de kaart die meegroeit, het toetje
// aan tafel, waar het restaurant heen kan groeien, en de zinnen die erbij horen. (De afspraken zelf: restaurantplan.test.ts.)
import { describe, expect, it } from 'vitest';
import en from './en.json';
import nl from './nl.json';
import { menuDessert, menuStart, productsFor } from './data';
import { allLines, fill, say, textOf, type Tr } from './lines';
import { MAX_SEATS, STAND, TIER, TIERS, TOP_TIER, farFound, growPlan, growSpots, mealProgress, menuSlots, preferred, seatSpot, tierFront, tierSeats, tierTiles, tierWorth, type Tier } from './restaurantplan';
import { RESTAURANT, RIDE_SEATS, newPose, newRide, planVisit, restaurantSeat, rideSeats, rideStep, seatPose, visitPose, visitTime, type RideState, type Visit } from './rides';

const DT = 1 / 30;

/** Speelt een heel bezoek af en geeft terug wat er gebeurde: de grootste stap, hoe lang de gast zat, hoe ver hij buiten de tegels kwam, waar hij eindigde en waar hij op de grond liep. */
function play(s: RideState, v: Visit, tier: Tier): { jump: number; on: number; out: number; end: number; ground: [number, number][]; done: boolean } {
  const p = newPose(), { w, d } = TIER[tier], ground: [number, number][] = [];
  let px = v.fx, pz = v.fz, ph = 0, jump = 0, on = 0, out = 0, rode = false;
  for (let t = 0; t < visitTime(v) + 1; t += DT) {
    visitPose(p, v, s);
    jump = Math.max(jump, Math.hypot(p.x - px, p.h - ph, p.z - pz));
    [px, ph, pz] = [p.x, p.h, p.z];
    if (p.on) {
      rode = true;
      on += DT;
      out = Math.max(out, Math.abs(p.x) - w / 2, Math.abs(p.z) - d / 2);
    } else if (!rode && p.h < 0.02) ground.push([p.x, p.z]);
    if (p.done) return { jump, on, out, end: Math.hypot(p.x - v.fx, p.z - v.fz), ground, done: true };
    rideStep('restaurant', s, DT, p.on ? 1 << v.seat : 0, false, 1 << v.seat);
  }
  return { jump, on, out, end: Math.hypot(p.x - v.fx, p.z - v.fz), ground, done: false };
}

describe('zitten in het restaurant, op elk niveau', () => {
  it('niveau 1 is het restaurant van altijd, en een groter restaurant laat er meer tegelijk zitten', () => {
    // de rij en de bits van `used` rekenen met het grootste restaurant; het restaurant zelf met zijn eigen krukken
    expect(RIDE_SEATS.restaurant).toBe(MAX_SEATS);
    expect(newRide('restaurant').tier).toBeUndefined();
    expect(newRide('restaurant', 1).tier).toBeUndefined();
    for (const tier of TIERS) expect(rideSeats('restaurant', newRide('restaurant', tier))).toBe(tierSeats(tier));
    expect(rideSeats('restaurant')).toBe(RESTAURANT.tables.length * 2);
    // en de krukken van niveau 1 staan precies waar ze altijd stonden
    const a = newPose(), b = newPose();
    for (let seat = 0; seat < tierSeats(1); seat++) {
      restaurantSeat(a, seat);
      restaurantSeat(b, seat, 1);
      const [tx, tz] = RESTAURANT.tables[Math.floor(seat / 2)];
      expect(a.x).toBeCloseTo(tx + (seat % 2 ? 1 : -1) * RESTAURANT.stool, 12);
      expect(a.z).toBe(tz);
      expect([b.x, b.h, b.z, b.face]).toEqual([a.x, a.h, a.z, a.face]);
    }
  });

  it('elke gast krijgt een eigen kruk, tot het restaurant van zijn niveau vol is', () => {
    for (const tier of TIERS) {
      const s = newRide('restaurant', tier), seats = new Set<number>();
      let used = 0;
      for (let i = 0; i < tierSeats(tier); i++) {
        const v = planVisit('restaurant', s, used, 0.3, TIER[tier].d / 2 + 0.5);
        expect(v, `niveau ${tier}, gast ${i}`).not.toBeNull();
        expect(seats.has(v!.seat)).toBe(false);
        expect(v!.seat).toBeLessThan(tierSeats(tier));
        seats.add(v!.seat);
        used |= 1 << v!.seat;
      }
      expect(planVisit('restaurant', s, used, 0.3, TIER[tier].d / 2 + 0.5), `niveau ${tier} vol`).toBeNull();
    }
  });

  it('een gast zit op de kruk van zijn niveau, met zijn gezicht naar de tafel', () => {
    for (const tier of TIERS) {
      const s = newRide('restaurant', tier), p = newPose();
      for (let seat = 0; seat < tierSeats(tier); seat++) {
        seatPose(p, 'restaurant', seat, s);
        const spot = seatSpot(tier, seat);
        expect([p.x, p.z, p.face]).toEqual([spot.x, spot.z, spot.face]);
        expect(p.on).toBe(true);
      }
    }
  });

  it('een heel bezoek loopt vloeiend, op elke kruk van elk niveau, en eindigt weer op het pad', () => {
    for (const tier of TIERS) {
      const { w, d } = TIER[tier];
      for (let seat = 0; seat < tierSeats(tier); seat++) {
        const s = newRide('restaurant', tier), used = seat ? (1 << seat) - 1 : 0;
        const v = planVisit('restaurant', s, used, 0.4 - w / 4, d / 2 + 0.5)!;
        expect(v.seat).toBe(seat);
        const r = play(s, v, tier);
        expect(r.jump, `niveau ${tier}, kruk ${seat}: sprong`).toBeLessThan(0.16);
        expect(r.on, `niveau ${tier}, kruk ${seat}: zitten`).toBeGreaterThan(v.ride - 1);
        expect(r.out, `niveau ${tier}, kruk ${seat}: buiten de tegels`).toBeLessThanOrEqual(0.01);
        expect(r.done && r.end < 0.05, `niveau ${tier}, kruk ${seat}: terug op het pad`).toBe(true);
      }
    }
  });

  it('wie zit, zit precies waar seatPose zegt', () => {
    for (const tier of TIERS) {
      const s = newRide('restaurant', tier), a = newPose(), b = newPose();
      const v = planVisit('restaurant', s, (1 << 5) - 1, 0.2, TIER[tier].d / 2 + 0.5)!;
      for (let t = 0; t < v.walk + v.ride / 2; t += DT) rideStep('restaurant', s, DT, 0);
      visitPose(a, v, s);
      seatPose(b, 'restaurant', v.seat, s);
      expect(a.on).toBe(true);
      expect(Math.hypot(a.x - b.x, a.h - b.h, a.z - b.z)).toBeLessThan(1e-9);
    }
  });

  it('over de grond loopt een gast nooit door de keuken, ook niet als het pad opzij of achter ligt', () => {
    for (const tier of TIERS) {
      const { w, d, kitchen: k } = TIER[tier];
      for (const [fx, fz] of [[0.3, d / 2 + 0.5], [w / 2 + 0.5, 0], [-w / 2 - 0.5, -0.5], [0.5, -d / 2 - 0.5], [-0.5, -d / 2 - 0.5]])
        for (const seat of [0, tierSeats(tier) - 1]) {
          const s = newRide('restaurant', tier), v = planVisit('restaurant', s, seat ? (1 << seat) - 1 : 0, fx, fz)!;
          const r = play(s, v, tier);
          expect(r.done, `niveau ${tier} vanaf (${fx}, ${fz})`).toBe(true);
          for (const [x, z] of r.ground) expect(x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1, `niveau ${tier} vanaf (${fx}, ${fz}) door de keuken op (${x.toFixed(2)}, ${z.toFixed(2)})`).toBe(false);
        }
    }
  });

  it('een gast stapt aan de voorkant het terras op, en gaat vlak voor zijn kruk zitten', () => {
    for (const tier of TIERS) {
      const s = newRide('restaurant', tier), p = newPose(), seat = tierSeats(tier) - 1;
      const v = planVisit('restaurant', s, (1 << seat) - 1, 0.3, TIER[tier].d / 2 + 0.5)!;
      // vlak voor het gaan zitten staat hij STAND voor zijn kruk
      s.clock = v.walk - 0.32 - 1e-6;
      visitPose(p, v, s);
      const spot = seatSpot(tier, seat);
      expect(Math.hypot(p.x - spot.x, p.z - (spot.z + STAND))).toBeLessThan(0.02);
      expect(tierFront(tier)).toBeLessThan(TIER[tier].d / 2);
    }
  });
});

describe('de kaart groeit mee', () => {
  it('op niveau 1 en 2 eten en drinken, vanaf niveau 3 ook ijsjes en vanaf 4 suikerspinnen (als het level ze kent)', () => {
    const food = (done: number): string[] => [...productsFor('foodstall', done), ...productsFor('drinkstall', done)];
    // zonder niveau: zoals het altijd was
    expect(productsFor('restaurant', 40)).toEqual(food(40));
    expect(productsFor('restaurant', 40, 1)).toEqual(food(40));
    expect(productsFor('restaurant', 40, 2)).toEqual(food(40));
    expect(productsFor('restaurant', 40, 3)).toEqual([...food(40), 'scoop', 'lolly']);
    // de suikerspin komt pas in level 36: een restaurant van niveau 4 heeft hem daarvoor nog niet
    expect(productsFor('restaurant', 30, 4)).not.toContain('floss_pink');
    expect(productsFor('restaurant', 42, 4)).toEqual(expect.arrayContaining(['scoop', 'floss_pink', 'floss_blue']));
    expect(productsFor('restaurant', 42, 5)).toEqual(productsFor('restaurant', 42, 4));
    // het sterrenrestaurant kan alles tegelijk op de kaart zetten
    expect(menuSlots(TOP_TIER)).toBeGreaterThanOrEqual(productsFor('restaurant', 99, TOP_TIER).length);
    // en de kaart van een nieuw restaurant past op niveau 1
    expect(menuStart(40).length).toBeLessThanOrEqual(menuSlots(1));
  });
});

describe('een toetje aan tafel', () => {
  const pick = (k: number) => () => k;
  it('geen ijsje of suikerspin op de kaart: geen toetje', () => {
    expect(menuDessert(['fries', 'milk'], {}, 'icecream')).toBeUndefined();
    expect(menuDessert([], { icecream: 'scoop' })).toBeUndefined();
  });

  it('het liefst van de soort waar de gast zin in heeft, en dan precies wat hij vroeg', () => {
    const menu = ['fries', 'milk', 'scoop', 'lolly', 'floss_pink'];
    expect(menuDessert(menu, { icecream: 'lolly' }, 'icecream', pick(0))).toEqual({ id: 'lolly', kind: 'icecream', exact: true });
    expect(menuDessert(menu, { candy: 'floss_pink' }, 'candy', pick(0))).toEqual({ id: 'floss_pink', kind: 'candy', exact: true });
    // gevraagd maar niet op de kaart: iets anders van die soort, en dat telt niet als gevraagd
    expect(menuDessert(menu, { candy: 'floss_blue' }, 'candy', pick(0))).toEqual({ id: 'floss_pink', kind: 'candy', exact: false });
    // nergens om gevraagd: iets van de kaart, en dat is goed
    expect(menuDessert(menu, {}, 'icecream', pick(0.6))).toEqual({ id: 'lolly', kind: 'icecream', exact: true });
  });

  it('staat zijn soort er niet op, dan een ander toetje; zonder voorkeur kan het allebei', () => {
    expect(menuDessert(['fries', 'scoop'], { candy: 'floss_pink' }, 'candy', pick(0))).toEqual({ id: 'scoop', kind: 'icecream', exact: true });
    const kinds = new Set([0, 0.3, 0.6, 0.9].map(k => menuDessert(['scoop', 'floss_pink'], {}, undefined, pick(k))!.kind));
    expect(kinds).toEqual(new Set(['icecream', 'candy']));
    // wat er ook uit de dobbelsteen komt: altijd iets wat op de kaart staat
    for (let k = 0; k <= 10; k++) expect(['scoop', 'floss_pink']).toContain(menuDessert(['fries', 'scoop', 'floss_pink'], {}, undefined, pick(k / 10))!.id);
  });
});

describe('uitbreiden', () => {
  it('is alles vrij, dan groeit het naar de eerste plek: eerst naar rechts', () => {
    for (let rot = 0; rot < 4; rot++) {
      const plan = growPlan(10, 20, rot, 1, 2, () => 0);
      expect(plan).toEqual({ spot: growSpots(10, 20, rot, 1, 2)[0], blocked: [] });
    }
  });

  it('staat er rechts iets in de weg, dan groeit het naar links', () => {
    // voorkant naar het zuiden (rot 0): rechts is het oosten; op (13, 21) staat een boom
    const plan = growPlan(10, 20, 0, 1, 2, (x, y) => (x === 13 && y === 21 ? 1 : 0));
    expect(plan.spot).toEqual([9, 20]);
    expect(tierTiles(9, 20, 0, 2).some(([x, y]) => x === 13 && y === 21)).toBe(false);
  });

  it('nergens plek: de tegels die in de weg staan, bij de plek die het makkelijkst vrij te maken is', () => {
    // rechts een boom, links twee kramen
    const cost = (x: number, y: number): number => (x === 13 && y === 20 ? 1 : x === 9 ? 1 : 0);
    expect(growPlan(10, 20, 0, 1, 2, cost)).toEqual({ spot: null, blocked: [[13, 20]] });
    // grond die nog niet van het park is, telt zwaar: dan liever de twee kramen laten zien
    const land = (x: number): number => (x === 13 ? 20 : x === 9 ? 1 : 0);
    expect(growPlan(10, 20, 0, 1, 2, land)).toEqual({ spot: null, blocked: [[9, 20], [9, 21]] });
    // naar achteren groeien kan maar op één plek: staat daar iets, dan is dat het
    expect(growPlan(10, 20, 0, 2, 3, (x, y) => (y === 19 && x === 11 ? 1 : 0))).toEqual({ spot: null, blocked: [[11, 19]] });
  });

  it('wat uitbreiden kost, krijg je bij het weghalen voor de helft terug; het balkje loopt per niveau vol', () => {
    expect(tierWorth(1)).toBe(0);
    expect(tierWorth(2)).toBe(TIER[2].price);
    expect(tierWorth(TOP_TIER)).toBe(TIERS.slice(1).reduce((n, tier) => n + TIER[tier].price, 0));
    expect(mealProgress(1, 0)).toBe(0);
    expect(mealProgress(1, TIER[2].meals)).toBe(1);
    expect(mealProgress(2, TIER[2].meals)).toBe(0);
    expect(mealProgress(2, (TIER[2].meals + TIER[3].meals) / 2)).toBeCloseTo(0.5, 9);
    expect(mealProgress(2, 999)).toBe(1);
    expect(mealProgress(TOP_TIER, 0)).toBe(1);
  });
});

describe('het restaurant als grootste eetplek', () => {
  it('vanaf niveau 3 gaan gasten met honger of dorst er liever heen, vanaf niveau 4 vinden ze het van ver', () => {
    for (const tier of TIERS) {
      expect(preferred('foodstall', tier)).toBe(TIER[tier].prefer);
      expect(preferred('drinkstall', tier)).toBe(TIER[tier].prefer);
      // voor een ijsje of suikerspin kiest de gast gewoon waar het het minst druk is
      expect(preferred('icecream', tier)).toBe(false);
      expect(farFound(tier)).toBe(TIER[tier].famous);
    }
    expect(preferred('foodstall', undefined)).toBe(false);
    expect(farFound(undefined)).toBe(false);
    expect(preferred('foodstall', 3)).toBe(true);
    expect(farFound(4)).toBe(true);
  });
});

describe('de zinnen van het restaurant', () => {
  const keys = ['say.restaurant.ready', 'say.restaurant.meals', 'say.restaurant.room', ...TIERS.slice(1).map(tier => `say.restaurant.tier.${tier}`)];
  it('staan in het Nederlands en het Engels, kort en zonder lang streepje, en worden ingesproken', () => {
    const DASH = String.fromCharCode(0x2014);
    for (const table of [nl, en] as Record<string, string>[]) {
      const tr: Tr = (key, vars) => fill(table[key] ?? `?${key}?`, vars);
      const spoken = allLines(tr).map(l => l.text);
      for (const key of keys) {
        expect(table[key], key).toBeTruthy();
        expect(table[key]).not.toContain(DASH);
        expect(table[key].length, key).toBeLessThan(90);
        expect(spoken, key).toContain(table[key]);
      }
      for (const key of ['shop.grow', 'shop.everything', 'shop.menu.all']) expect(table[key], key).toBeTruthy();
      expect(tr('shop.menu', { n: 5 })).toContain('5');
    }
    const tr: Tr = (key, vars) => fill((nl as Record<string, string>)[key] ?? key, vars);
    expect(textOf(tr, say.restaurantGrown(3))).toBe((nl as Record<string, string>)['say.restaurant.tier.3']);
  });
});

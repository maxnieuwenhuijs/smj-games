// Het restaurant in vijf niveaus. Een nieuw restaurant is een eethuisje van 3 bij 2 tegels met vier tafels. Heeft
// het genoeg gasten te eten gegeven (`meals`) en heb je de munten (`price`), dan breid je het uit: elk niveau is een
// tegel breder of dieper, met meer tafels, een langere kaart en meer te zien. Op het hoogste niveau mag alles wat
// je kunt eten en drinken op de kaart, en komen de gasten uit het hele park er eten.
//
// Hier staan alleen de getallen en de rekensommen, zonder beeld en zonder spel: de maat, de tafels (waar de gasten
// zitten, zie rides.ts), de keuken (waar de kok staat, zie restaurantcrew.ts en view.ts), waar het gebouw heen
// groeit als je het uitbreidt en of dat kan (growPlan), en welke gasten er liever eten dan bij een kraam.
// (Geen gewone imports in dit bestand: rides.ts en data.ts halen hier hun getallen, en zo blijft dat zonder kringetje.)
//
// De maat binnen het restaurant, in tegels vanuit het midden: `x` loopt langs de voorkant (rechts is +x, gezien
// vanaf het pad), `z` naar voren. De voorkant ligt op z = d / 2, aan het pad; de keuken staat achteraan links.
import type { ShopKind } from './data';

export type Tier = 1 | 2 | 3 | 4 | 5;
export const TIERS: Tier[] = [1, 2, 3, 4, 5];
export const TOP_TIER: Tier = 5;

/**
 * Een tafel: het midden (x, z). Aan weerszijden staat een kruk (STOOL naar links en naar rechts). Een tafel die niet
 * vooraan staat, heeft een gangpad (`lane`, een x): daarlangs loop je vanaf het pad naar binnen, tussen de voorste
 * tafels door, en vlak voor de tafel opzij naar je kruk.
 */
export interface Table {
  x: number;
  z: number;
  lane?: number;
}
/** De keuken: een blok achteraan, van x0 tot x1 en van z0 (achter) tot z1 (voor). Daar komen geen gasten. */
export interface Kitchen {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export interface TierPlan {
  /** Zoveel tegels breed (langs de voorkant) en zoveel diep. */
  w: number;
  d: number;
  /** Zoveel munten kost het uitbreiden naar dit niveau. Bij niveau 1 niets: dat is het restaurant zelf (SHOP_PRICE). */
  price: number;
  /** Zoveel maaltijden moet het restaurant al hebben opgediend voor je het naar dit niveau kunt uitbreiden. */
  meals: number;
  /** Zoveel dingen passen er tegelijk op de kaart. */
  slots: number;
  /** Van deze kramen mag het restaurant de dingen op zijn kaart zetten (eten, drinken, ijsjes, suikerspinnen). */
  sells: ShopKind[];
  /** Alles mag tegelijk op de kaart: in het menu staat dan een knop die alles in één keer aanzet. */
  everything: boolean;
  /** Wie honger of dorst heeft, gaat liever hierheen dan naar een kraam (als hij allebei kan bereiken). */
  prefer: boolean;
  /** De gasten weten het restaurant ook van ver te vinden, zonder wegwijzer in de buurt. */
  famous: boolean;
  /** Fooi: zoveel munten extra van elke gast die aan tafel heeft gegeten. */
  tip: number;
  tables: Table[];
  kitchen: Kitchen;
}

/** Zo ver staat een kruk links en rechts van het midden van zijn tafel. */
export const STOOL = 0.27;
/** Zo hoog zit je op een kruk. */
export const SEAT_H = 0.25;
/** Zo groot is een tafelblad (straal) en een kruk (straal). */
export const TABLE_R = 0.2;
export const STOOL_R = 0.085;
/** Hier stapt een gast op zijn kruk: zoveel voor de kruk (naar het pad toe). */
export const STAND = 0.3;
/** Zo ver binnen de voorrand stap je het terras op. */
export const FRONT_IN = 0.08;
/** Zo lang zit een gast te eten. */
export const STAY = 9;

const FOOD: ShopKind[] = ['foodstall', 'drinkstall'];
const DESSERT: ShopKind[] = [...FOOD, 'icecream'];
const ALL: ShopKind[] = [...DESSERT, 'candy'];

/** Een rij tafels op diepte `z`, op deze x'en; `lanes`: bij elke tafel het gangpad (of niets: dan staat hij vooraan). */
const row = (z: number, xs: number[], lanes?: number[]): Table[] => xs.map((x, i) => (lanes ? { x, z, lane: lanes[i] } : { x, z }));

/**
 * De vijf niveaus. 1: het eethuisje van nu (3 bij 2, vier tafels). 2: een tegel breder, zes tafels. 3: een tegel
 * dieper, acht tafels in twee rijen en ijsjes als toetje. 4: weer breder, tien tafels en suikerspinnen. 5: het
 * sterrenrestaurant, 6 bij 3 met twaalf tafels: alles mag op de kaart, de gasten komen uit het hele park en geven fooi.
 */
export const TIER: Record<Tier, TierPlan> = {
  1: {
    w: 3, d: 2, price: 0, meals: 0, slots: 4, sells: FOOD, everything: false, prefer: false, famous: false, tip: 0,
    // (precies zoals het restaurant er altijd stond: drie tafels vooraan en een achter, rechts van de keuken)
    tables: [...row(0.45, [-1.04, -0.08, 0.95]), { x: 0.95, z: -0.5, lane: 0.42 }],
    kitchen: { x0: -1.4, x1: 0.26, z0: -0.92, z1: -0.16 },
  },
  2: {
    w: 4, d: 2, price: 25, meals: 8, slots: 5, sells: FOOD, everything: false, prefer: false, famous: false, tip: 0,
    tables: [...row(0.45, [-1.5, -0.5, 0.5, 1.5]), ...row(-0.5, [0.5, 1.5], [0, 1])],
    kitchen: { x0: -1.9, x1: -0.24, z0: -0.92, z1: -0.16 },
  },
  3: {
    w: 4, d: 3, price: 40, meals: 20, slots: 6, sells: DESSERT, everything: false, prefer: true, famous: false, tip: 0,
    tables: [...row(0.95, [-1.5, -0.5, 0.5, 1.5]), ...row(0.1, [-1.5, -0.5, 0.5, 1.5], [-1, 0, 0, 1])],
    kitchen: { x0: -1.9, x1: 0.1, z0: -1.42, z1: -0.55 },
  },
  4: {
    w: 5, d: 3, price: 60, meals: 35, slots: 8, sells: ALL, everything: false, prefer: true, famous: true, tip: 0,
    tables: [...row(0.95, [-2, -1, 0, 1, 2]), ...row(0.1, [-2, -1, 0, 1, 2], [-1.5, -0.5, 0.5, 0.5, 1.5])],
    kitchen: { x0: -2.4, x1: -0.4, z0: -1.42, z1: -0.55 },
  },
  5: {
    w: 6, d: 3, price: 90, meals: 55, slots: 99, sells: ALL, everything: true, prefer: true, famous: true, tip: 1,
    tables: [...row(0.95, [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]), ...row(0.1, [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5], [-2, -1, 0, 0, 1, 2])],
    kitchen: { x0: -2.9, x1: -0.6, z0: -1.42, z1: -0.55 },
  },
};

/** Een niveau uit een bewaard spel (of van een restaurant zonder niveau): altijd een geldig niveau, anders 1. */
export const tierOf = (n: unknown): Tier => (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= TOP_TIER ? (n as Tier) : 1);

/** Het niveau hierna, of null op het hoogste niveau. */
export const nextTier = (tier: Tier): Tier | null => (tier < TOP_TIER ? ((tier + 1) as Tier) : null);

/**
 * Zoveel tegels beslaat het restaurant op dit niveau, [van west naar oost, van noord naar zuid], als het zo gedraaid
 * staat (0 = voorkant naar het zuiden, 1 = oosten, 2 = noorden, 3 = westen; zie shopSpan in data.ts).
 */
export const tierSpan = (tier: Tier, rot = 0): [number, number] => {
  const { w, d } = TIER[tier];
  return rot % 2 ? [d, w] : [w, d];
};

/** Zoveel gasten kunnen er tegelijk eten: twee per tafel. */
export const tierSeats = (tier: Tier): number => TIER[tier].tables.length * 2;
/** Zoveel krukken heeft het grootste restaurant (voor de rij bij de deur en de bits van `used`). */
export const MAX_SEATS = Math.max(...TIERS.map(tierSeats));

/**
 * Zo veel viezer wordt het restaurant van één maaltijd: een gast die aan tafel at, wat hij ook allemaal nam (eten,
 * drinken en een toetje tellen samen als één keer). Een groter restaurant heeft meer tafels om vies te maken: per
 * kruk duurt het overal even lang. `perUse`: zo vies wordt een kraam van één verkoop (DIRT_PER_USE in data.ts); het
 * eethuisje van niveau 1 wordt per gast net zo vies als een kraam, het sterrenrestaurant drie keer zo langzaam.
 */
export const mealDirt = (tier: Tier, perUse: number): number => (perUse * tierSeats(1)) / tierSeats(tier);

/** Hier stap je vanaf het pad het terras op (z). */
export const tierFront = (tier: Tier): number => TIER[tier].d / 2 - FRONT_IN;

/** Een kruk: waar hij staat, welke kant de gast op kijkt als hij erop zit (naar zijn tafel), en bij welke tafel hij hoort. */
export interface SeatSpot {
  x: number;
  z: number;
  face: number;
  table: number;
  lane?: number;
}

/**
 * Kruk `seat` op dit niveau: twee per tafel (eerst links, dan rechts), met het gezicht naar de tafel. Een kijkrichting
 * van 0 is naar voren (+z), PI / 2 naar rechts (+x).
 */
export function seatSpot(tier: Tier, seat: number): SeatSpot {
  const tables = TIER[tier].tables, i = Math.floor(seat / 2) % tables.length, t = tables[i], side = seat % 2 ? 1 : -1;
  return { x: t.x + side * STOOL, z: t.z, face: -side * (Math.PI / 2), table: i, lane: t.lane };
}

/** Wat er op dit niveau op de kaart mag: van welke kramen, en hoeveel tegelijk. */
export const menuKinds = (tier: Tier): ShopKind[] => TIER[tier].sells;
export const menuSlots = (tier: Tier): number => TIER[tier].slots;

/**
 * Kan dit restaurant nu uitbreiden, met zoveel opgediende maaltijden en zoveel munten? `next`: het niveau hierna (null
 * op het hoogste); `meals`: zoveel maaltijden moeten er nog bij; `coins`: zoveel munten kom je nog tekort.
 */
export function upgradeState(tier: Tier, served: number, coins: number): { next: Tier | null; meals: number; coins: number } {
  const next = nextTier(tier);
  if (!next) return { next, meals: 0, coins: 0 };
  return { next, meals: Math.max(0, TIER[next].meals - served), coins: Math.max(0, TIER[next].price - coins) };
}

/**
 * Waar het restaurant kan staan als het van niveau `from` naar `to` groeit: de mogelijke linkerbovenhoeken, de beste
 * eerst. Het nieuwe gebouw bedekt het oude helemaal en de voorkant blijft op dezelfde lijn aan het pad: het groeit
 * naar achteren en opzij, eerst naar rechts (gezien vanaf het pad), anders naar links. Of die tegels vrij zijn, kijkt
 * het spel zelf na.
 */
export function growSpots(x: number, y: number, rot: number, from: Tier, to: Tier): [number, number][] {
  const k = Math.max(0, TIER[to].w - TIER[from].w), m = Math.max(0, TIER[to].d - TIER[from].d), r = ((rot % 4) + 4) % 4;
  const out: [number, number][] = [];
  for (let right = k; right >= 0; right--) {
    const left = k - right;
    // rechts is: bij 0 het oosten, bij 1 het noorden, bij 2 het westen, bij 3 het zuiden; achter is tegenover de voorkant
    if (r === 0) out.push([x - left, y - m]);
    else if (r === 1) out.push([x - m, y - right]);
    else if (r === 2) out.push([x - right, y]);
    else out.push([x, y - left]);
  }
  return out;
}

/** Alle tegels (x, y) van een restaurant van dit niveau met zijn linkerbovenhoek op (x, y). */
export function tierTiles(x: number, y: number, rot: number, tier: Tier): [number, number][] {
  const [w, h] = tierSpan(tier, rot), out: [number, number][] = [];
  for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) out.push([x + dx, y + dy]);
  return out;
}

/** De tegels die er bij het groeien bij komen: wat het nieuwe gebouw bedekt en het oude nog niet. */
export function addedTiles(x: number, y: number, rot: number, from: Tier, to: Tier, spot: [number, number]): [number, number][] {
  const old = new Set(tierTiles(x, y, rot, from).map(([a, b]) => `${a},${b}`));
  return tierTiles(spot[0], spot[1], rot, to).filter(([a, b]) => !old.has(`${a},${b}`));
}

// ------------------------------------------------------------ uitbreiden in het spel
/** Waar het restaurant heen groeit (`spot`, de nieuwe linkerbovenhoek), of null als er nergens plek is; dan staan in `blocked` de tegels die in de weg zitten. */
export interface GrowPlan {
  spot: [number, number] | null;
  blocked: [number, number][];
}

/**
 * Kan het restaurant met zijn linkerbovenhoek op (x, y) van niveau `from` naar `to` groeien? Het spel zegt per tegel van
 * het nieuwe gebouw wat er in de weg staat (`cost`): 0 is vrij, meer is bezet (iets wat je weg kunt halen, zoals een
 * boom of een bankje, kost weinig; grond die nog niet van het park is veel). De eerste plek uit growSpots die helemaal
 * vrij is, wint. Is er geen, dan de tegels die in de weg zitten bij de plek die het makkelijkst vrij te maken is.
 */
export function growPlan(x: number, y: number, rot: number, from: Tier, to: Tier, cost: (tx: number, ty: number, spot: [number, number]) => number): GrowPlan {
  let blocked: [number, number][] = [], least = Infinity;
  for (const spot of growSpots(x, y, rot, from, to)) {
    let sum = 0;
    const bad: [number, number][] = [];
    for (const [tx, ty] of tierTiles(spot[0], spot[1], rot, to)) {
      const c = cost(tx, ty, spot);
      if (c <= 0) continue;
      sum += c;
      bad.push([tx, ty]);
    }
    if (!bad.length) return { spot, blocked: [] };
    if (sum < least) [blocked, least] = [bad, sum];
  }
  return { spot: null, blocked };
}

/** Zoveel munten zitten er in het uitbreiden tot dit niveau (zonder de prijs van het restaurant zelf): bij het weghalen krijg je daar de helft van terug. */
export const tierWorth = (tier: Tier): number => TIERS.filter(n => n > 1 && n <= tier).reduce((sum, n) => sum + TIER[n].price, 0);

/**
 * Hoe ver het balkje van de maaltijden voor het volgende niveau is, van 0 tot 1: vanaf het aantal waarmee dit niveau
 * vrijkwam tot het aantal voor het volgende. Op het hoogste niveau is het vol.
 */
export function mealProgress(tier: Tier, served: number): number {
  const next = nextTier(tier);
  if (!next) return 1;
  const from = TIER[tier].meals, to = TIER[next].meals;
  return Math.max(0, Math.min(1, (served - from) / (to - from)));
}

/** Vindt een gast dit restaurant ook van ver, zonder wegwijzer in de buurt? Vanaf niveau 4 (`famous`). */
export const farFound = (tier: unknown): boolean => TIER[tierOf(tier)].famous;

/**
 * Gaat een gast met honger (`foodstall`) of dorst (`drinkstall`) liever naar dit restaurant dan naar een kraam? Vanaf
 * niveau 3 (`prefer`). Voor een ijsje of een suikerspin kiest hij gewoon waar het het minst druk is.
 */
export const preferred = (need: ShopKind, tier: unknown): boolean => (need === 'foodstall' || need === 'drinkstall') && TIER[tierOf(tier)].prefer;

// Hoe het restaurant er op elk niveau uitziet, in de getallen die het gebouw (view.ts) en het personeel
// (restaurantcrew.ts) allebei nodig hebben: het luik met de toonbank, waar de koks staan, de deur in de zijmuur, waar
// de ober het eten ophaalt en neerzet, waar de lantaarns, bloembakken, de ijsjestoonbank, de suikerspinmachine en het
// podium staan, en de looproutes van de ober en van iedereen die 's avonds naar huis gaat. De maat, de tafels en de
// keuken zelf staan in restaurantplan.ts; hier staat niets van het spel.
//
// Dezelfde maat als daar: in tegels vanuit het midden, `x` langs de voorkant (rechts is +x, gezien vanaf het pad),
// `z` naar voren. De voorkant ligt op z = d / 2, aan het pad; de keuken staat achteraan links. Een kijkrichting van 0
// is naar voren (+z), PI / 2 naar rechts (+x).
import { STOOL, TIER, type Tier } from './restaurantplan';

export type P2 = [number, number];
/** Een rechthoek op het terras: van x0 tot x1 en van z0 (achter) tot z1 (voor). */
export interface Box {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
/** Een raam in de keuken: in de voorgevel (`at` is dan een x) of in de rechtermuur (een z), het midden op hoogte `y`. */
export interface Pane {
  wall: 'front' | 'right';
  at: number;
  y: number;
  w: number;
  h: number;
}

export interface RestaurantLook {
  /** Zo hoog zijn de muren van de keuken (het dak komt erbovenop: plat op niveau 1 en 2, een puntdak vanaf 3). */
  wall: number;
  /** Het luik in de voorgevel: van x tot x, en van hoog tot hoog. Onderaan ligt de toonbank. */
  hatch: [number, number, number, number];
  /** Waar de koks staan, achter het luik (x). De eerste roert in de pan, de tweede (vanaf niveau 3) bakt pannenkoeken. */
  cooks: number[];
  /** Zo ver achter de voorgevel staat de binnenmuur van de keuken: die zie je door het luik, en daar brandt het licht. */
  back: number;
  /** De deur in de rechtermuur van de keuken: het midden (z), hoe breed en hoe hoog. Hij draait naar binnen open. */
  door: { z: number; w: number; h: number };
  /** De ramen van de keuken: 's avonds branden ze zolang de kok er is. */
  panes: Pane[];
  /** Hier zet de kok het bord klaar op de toonbank (x), en hier haalt de ober het. */
  pass: number;
  /** Zoveel obers werken er (op niveau 1 geen: dan staat het eten vanzelf op tafel). */
  waiters: number;
  /** Het looppad van de ober achter de tafels langs (z): vlak voor de toonbank, en op een diep terras achter de achterste rij. */
  aisle: number;
  /** De gang tussen de twee rijen tafels (z), op een terras met twee rijen. */
  between?: number;
  /** De doorgangen tussen de achterste tafels door, naar de gang ertussen (x'en). */
  gaps: number[];
  /** Langs deze x gaat iedereen 's avonds naar huis: rechts langs de keuken, achter het terrein af. */
  exit: number;
  /** De lantaarns (x, z) en hoe hoog ze zijn. */
  lamps: P2[];
  lampH: number;
  /** De bloembakken en de haagjes langs de zijkanten. */
  planters: Box[];
  hedges: Box[];
  /** Waar de rook uit de schoorsteen komt (vanaf niveau 3). */
  chimney?: [number, number, number];
  /** Het midden van de ijsjestoonbank (vanaf niveau 3), de suikerspinmachine (vanaf 4) en het podium met de piano (5). */
  icecream?: P2;
  candy?: P2;
  stage?: P2;
  /** Waar de taart staat als er feest is: een plek waar geen gast, ober of kok loopt. */
  cake: P2;
}

/** Zo breed is een poppetje dat loopt (de straal): zoveel ruimte houdt een looproute vrij van een tafel of muur. */
export const BODY = 0.085;
/** Zo dik zijn de muren van de keuken. */
export const WALL = 0.07;
/** Zo ver steekt de toonbank voor de voorgevel van de keuken uit. */
export const COUNTER = 0.14;
/** Zo ver achter de voorgevel staan de koks, en zo ver lopen ze er binnen achterlangs (achter elkaar langs). */
export const COOK_IN = 0.14, COOK_BACK = 0.3;
/** Zo hoog is de vloer in de keuken: de koks staan op een verhoging, zodat ze net boven de toonbank uitkomen. */
export const KITCHEN_FLOOR = 0.14;
/**
 * Zo ver voor de voorgevel staan de kookplaten op de toonbank, met de pitten zo ver links en rechts van de kok: daar
 * staat de pan waarin hij roert en de koekenpan.
 */
export const STOVE_Z = 0.07, STOVE_SIDE = 0.13;
/** Zo ver buiten het terrein is iemand die naar huis gaat helemaal weg. */
export const AWAY = 0.6;
/** Zo hoog is een tafelblad (de bovenkant). */
export const TABLE_TOP = 0.42;
/** De maat van de ijsjestoonbank, de suikerspinmachine en het podium (breed, diep). */
export const ICECREAM_SIZE: P2 = [0.9, 0.36], CANDY_SIZE: P2 = [0.48, 0.4], STAGE_SIZE: P2 = [1.08, 0.74];
/** Zo ver uit het midden van de tafel staat het bord van een gast (naar zijn kant), en zo ver achter de tafel staat de ober. */
const PLATE_OUT = 0.1, SERVE_BACK = 0.32;

/** Een rechthoek rond (x, z), `w` breed en `d` diep. */
export const box = (x: number, z: number, w: number, d: number): Box => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });

/**
 * De vijf niveaus. Op een ondiep terras (niveau 1 en 2) loopt de ober vlak voor de toonbank langs, achter de voorste
 * tafels; de tafels achteraan rechts bedient hij van voren. Op een diep terras (3 tot 5) loopt hij achter de achterste
 * rij langs en door de doorgangen naar de gang tussen de rijen. Rechts achter de keuken is een vrije hoek: daar staan
 * de ijsjestoonbank, de suikerspinmachine en het podium, met tussen de keuken en die hoek het pad naar huis.
 */
export const LOOK: Record<Tier, RestaurantLook> = {
  1: {
    wall: 1.3, hatch: [-1.12, -0.08, 0.5, 1.14], cooks: [-0.6], back: 0.42, door: { z: -0.62, w: 0.28, h: 0.7 },
    panes: [{ wall: 'front', at: 0.09, y: 0.82, w: 0.2, h: 0.26 }, { wall: 'right', at: -0.32, y: 0.82, w: 0.2, h: 0.26 }],
    pass: -0.25, waiters: 0, aisle: 0.08, gaps: [], exit: 0.47,
    lamps: [[-1.45, 0.95], [1.45, 0.95], [1.45, -0.62]], lampH: 1.4,
    // de bloembak achter de tafel achteraan
    planters: [box(0.88, -0.885, 0.46, 0.17)], hedges: [], cake: [1.27, -0.84],
  },
  2: {
    wall: 1.3, hatch: [-1.62, -0.58, 0.5, 1.14], cooks: [-1.1], back: 0.42, door: { z: -0.62, w: 0.28, h: 0.7 },
    panes: [{ wall: 'front', at: -0.41, y: 0.82, w: 0.2, h: 0.26 }, { wall: 'right', at: -0.32, y: 0.82, w: 0.2, h: 0.26 }],
    pass: -0.72, waiters: 1, aisle: 0.08, gaps: [], exit: -0.03,
    lamps: [[-1.95, 0.95], [1.95, 0.95], [1.95, -0.62]], lampH: 1.75,
    // twee plantenbakken achter de tafels achteraan
    planters: [box(0.54, -0.885, 0.52, 0.17), box(1.18, -0.885, 0.52, 0.17)], hedges: [], cake: [1.8, -0.85],
  },
  3: {
    wall: 1.45, hatch: [-1.6, -0.3, 0.5, 1.16], cooks: [-1.3, -0.68], back: 0.5, door: { z: -1.0, w: 0.3, h: 0.74 },
    panes: [{ wall: 'front', at: -0.135, y: 0.86, w: 0.22, h: 0.32 }, { wall: 'right', at: -0.7, y: 0.86, w: 0.2, h: 0.32 }, { wall: 'right', at: -1.28, y: 0.86, w: 0.14, h: 0.32 }],
    pass: -0.42, waiters: 1, aisle: -0.29, between: 0.52, gaps: [-1, 0, 1], exit: 0.31,
    lamps: [[-1.95, 1.45], [1.95, 1.45], [1.95, -1.45]], lampH: 1.65,
    // achter de ijsjestoonbank een bloembak, en een laag haagje langs beide zijkanten
    planters: [box(1.3, -1.4, 1.2, 0.15)], hedges: [box(-1.955, 0.45, 0.08, 1.9), box(1.955, 0, 0.08, 2.8)],
    chimney: [-0.2, 2.2, -1.15], icecream: [1.3, -1.06], cake: [0.78, -0.66],
  },
  4: {
    wall: 1.45, hatch: [-2.1, -0.8, 0.5, 1.16], cooks: [-1.8, -1.18], back: 0.5, door: { z: -1.0, w: 0.3, h: 0.74 },
    panes: [{ wall: 'front', at: -0.635, y: 0.86, w: 0.22, h: 0.32 }, { wall: 'right', at: -0.7, y: 0.86, w: 0.2, h: 0.32 }, { wall: 'right', at: -1.28, y: 0.86, w: 0.14, h: 0.32 }],
    pass: -0.92, waiters: 2, aisle: -0.29, between: 0.52, gaps: [-1.5, -0.5, 0.5, 1.5], exit: -0.19,
    lamps: [[-2.45, 1.45], [2.45, 1.45], [2.45, -1.45]], lampH: 1.65,
    planters: [box(1.2, -1.4, 2.1, 0.15)], hedges: [box(-2.455, 0.45, 0.08, 1.9), box(2.455, 0, 0.08, 2.8)],
    chimney: [-0.7, 2.2, -1.15], icecream: [0.62, -1.06], candy: [1.72, -1.02], cake: [2.2, -0.66],
  },
  5: {
    wall: 1.45, hatch: [-2.6, -1.0, 0.5, 1.16], cooks: [-2.28, -1.5], back: 0.5, door: { z: -1.0, w: 0.3, h: 0.74 },
    panes: [{ wall: 'front', at: -0.835, y: 0.86, w: 0.22, h: 0.32 }, { wall: 'right', at: -0.7, y: 0.86, w: 0.2, h: 0.32 }, { wall: 'right', at: -1.28, y: 0.86, w: 0.14, h: 0.32 }],
    pass: -1.12, waiters: 2, aisle: -0.29, between: 0.52, gaps: [-2, -1, 0, 1, 2], exit: -0.39,
    lamps: [[-2.95, 1.45], [2.95, 1.45], [2.95, -1.45]], lampH: 1.65,
    planters: [], hedges: [box(-2.955, 0.45, 0.08, 1.9), box(2.955, 0, 0.08, 2.8)],
    chimney: [-0.9, 2.2, -1.15], icecream: [1.78, -1.1], candy: [2.62, -1.0], stage: [0.48, -1.02], cake: [1.65, -0.64],
  },
};

/** Alles wat er vast op het terras staat buiten de keuken en de tafels: daar mag niemand doorheen lopen. */
export function props(tier: Tier): Box[] {
  const look = LOOK[tier], out = [...look.planters, ...look.hedges, ...look.lamps.map(([x, z]) => box(x, z, 0.09, 0.09))];
  if (look.icecream) out.push(box(...look.icecream, ...ICECREAM_SIZE));
  if (look.candy) out.push(box(...look.candy, ...CANDY_SIZE));
  if (look.stage) out.push(box(...look.stage, ...STAGE_SIZE));
  return out;
}

/** Op een diep terras (twee rijen tafels) loopt de ober door de gang tussen de rijen naar de voorste tafels. */
const deep = (tier: Tier): boolean => LOOK[tier].between !== undefined;

/** Het bord van kruk `seat`: waar het op tafel staat (het midden), waar de beker staat, en de tafel. */
export function plateSpot(tier: Tier, seat: number): { x: number; z: number; cupX: number; cupZ: number; table: number } {
  const tables = TIER[tier].tables, table = Math.floor(seat / 2) % tables.length, t = tables[table], side = seat % 2 ? 1 : -1;
  return { x: t.x + side * PLATE_OUT, z: t.z + 0.02, cupX: t.x + side * 0.055, cupZ: t.z - 0.11, table };
}

/** Hier staat de ober te wachten en haalt hij het eten: voor de toonbank, bij het bord dat klaarstaat. */
export const pickup = (tier: Tier): P2 => [LOOK[tier].pass, LOOK[tier].aisle];

/** Waar de ober staat als er niets te doen is (de tweede een stukje verder): naast de toonbank, met zijn gezicht naar de gasten. */
export const restSpot = (tier: Tier, n: number): P2 => [LOOK[tier].pass + 0.24 + 0.24 * n, LOOK[tier].aisle];

/**
 * Waar de ober staat om het bord van kruk `seat` neer te zetten, en welke kant hij dan op kijkt: achter de tafel, aan
 * de kant van de gast. Een tafel achteraan op een ondiep terras (rechts van de keuken) bedient hij van voren.
 */
export function serveSpot(tier: Tier, seat: number): { x: number; z: number; face: number } {
  const p = plateSpot(tier, seat), t = TIER[tier].tables[p.table];
  if (!deep(tier) && t.z < 0) return { x: p.x, z: t.z + SERVE_BACK, face: Math.PI };
  if (deep(tier) && t.lane !== undefined) return { x: p.x, z: LOOK[tier].aisle, face: 0 };
  return { x: p.x, z: t.z - SERVE_BACK, face: 0 };
}

/**
 * De route van de ober van de toonbank (pickup) naar kruk `seat`, zonder het beginpunt: langs het looppad, en op een
 * diep terras voor de voorste rij door de doorgang die het dichtst bij de tafel ligt naar de gang tussen de rijen.
 */
export function serveRoute(tier: Tier, seat: number): P2[] {
  const look = LOOK[tier], s = serveSpot(tier, seat), t = TIER[tier].tables[plateSpot(tier, seat).table];
  if (!deep(tier) || t.lane !== undefined) return [[s.x, look.aisle], [s.x, s.z]];
  const gap = look.gaps.reduce((a, b) => (Math.abs(b - s.x) < Math.abs(a - s.x) ? b : a));
  return [[gap, look.aisle], [gap, look.between!], [s.x, look.between!], [s.x, s.z]];
}

/** De route naar huis vanaf de toonbank (pickup): langs het looppad naar rechts en dan achter de keuken langs het terrein af. */
export function homeRoute(tier: Tier): P2[] {
  const look = LOOK[tier];
  return [[look.exit, look.aisle], [look.exit, -TIER[tier].d / 2 - AWAY]];
}

/**
 * De route van een kok naar huis vanaf zijn plek achter het luik: een stap naar achteren, achter de andere kok langs
 * naar de deur in de rechtermuur, naar buiten en dan achter het terrein af. `cook`: de hoeveelste kok (zie
 * RestaurantLook.cooks).
 */
export function cookRoute(tier: Tier, cook: number): P2[] {
  const look = LOOK[tier], k = TIER[tier].kitchen, x = look.cooks[cook] ?? look.cooks[0], inside = k.x1 - 0.16, back = k.z1 - COOK_BACK;
  return [[x, k.z1 - COOK_IN], [x, back], [inside, back], [inside, look.door.z], [look.exit, look.door.z], [look.exit, -TIER[tier].d / 2 - AWAY]];
}

/** Waar de muzikant zit (op zijn bankje voor de piano) en welke kant hij op kijkt (naar rechts, naar de toetsen). */
export function musicianSeat(tier: Tier): { x: number; z: number; face: number } | null {
  const stage = LOOK[tier].stage;
  return stage ? { x: stage[0] - 0.3, z: stage[1] + 0.06, face: Math.PI / 2 } : null;
}

/** De route van de muzikant naar huis vanaf zijn bankje bij de piano: van het podium af en achter het terrein af. */
export function musicianRoute(tier: Tier): P2[] {
  const look = LOOK[tier], seat = musicianSeat(tier);
  if (!look.stage || !seat) return [];
  const lane = look.stage[1] + 0.5;
  return [[seat.x, seat.z], [seat.x, lane], [look.exit, lane], [look.exit, -TIER[tier].d / 2 - AWAY]];
}

/** Hoe lang een route is (van `from` over alle punten). */
export function routeLength(from: P2, route: P2[]): number {
  let len = 0, [x, z] = from;
  for (const [px, pz] of route) {
    len += Math.hypot(px - x, pz - z);
    x = px;
    z = pz;
  }
  return len;
}

/** Het punt op `dist` langs de route (vanaf `from`), en de richting waarin je daar loopt. Voorbij het eind: het laatste punt. */
export function routeAt(from: P2, route: P2[], dist: number): { x: number; z: number; face: number; done: boolean } {
  let [x, z] = from, left = Math.max(0, dist), face = 0;
  for (const [px, pz] of route) {
    const len = Math.hypot(px - x, pz - z);
    if (len > 1e-6) face = Math.atan2(px - x, pz - z);
    if (left <= len) {
      const k = len > 1e-6 ? left / len : 1;
      return { x: x + (px - x) * k, z: z + (pz - z) * k, face, done: false };
    }
    left -= len;
    x = px;
    z = pz;
  }
  return { x, z, face, done: true };
}

/**
 * Halverwege een route omkeren: de weg terug van het punt op `dist` (het nieuwe begin) over de punten waar je al
 * langs kwam, tot waar je begon.
 */
export function routeBack(from: P2, route: P2[], dist: number): { from: P2; route: P2[] } {
  const passed: P2[] = [from];
  let [x, z] = from, left = Math.max(0, dist);
  for (const p of route) {
    const len = Math.hypot(p[0] - x, p[1] - z);
    if (left < len) break;
    left -= len;
    passed.push(p);
    [x, z] = p;
  }
  const now = routeAt(from, route, dist);
  return { from: [now.x, now.z], route: passed.reverse() };
}

/** De punten van een route die nog komen, voorbij het punt op `dist`. */
export function routeAhead(from: P2, route: P2[], dist: number): P2[] {
  let [x, z] = from, left = Math.max(0, dist);
  for (let i = 0; i < route.length; i++) {
    const len = Math.hypot(route[i][0] - x, route[i][1] - z);
    if (left < len) return route.slice(i);
    left -= len;
    [x, z] = route[i];
  }
  return [];
}

/** Het blad en de twee krukken van tafel `i`, als rondjes [x, z, straal] (voor de tests en om omheen te lopen). */
export function tableCircles(tier: Tier, i: number, tableR = 0.2, stoolR = 0.085): [number, number, number][] {
  const t = TIER[tier].tables[i];
  return [[t.x, t.z, tableR], [t.x - STOOL, t.z, stoolR], [t.x + STOOL, t.z, stoolR]];
}

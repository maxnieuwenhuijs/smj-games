// Slaapplekken: hoeveel dieren er op een slaapplek passen, en waar elk dier daar ligt. Alleen rekenen: geen DOM en
// geen Three.js, zodat het ook in de tests draait.
//
// De regel voor kinderen: elke slaapplek heeft een paar plekjes (een nest 3, de rest 4). Een klein dier neemt één
// plekje, een groot dier twee (de dieren die ruimte nodig hebben, zie SPACE in data.ts) en een jong de helft. In een
// stal passen dus twee koeien, op het stro vier varkens en in een nest drie kippen. Zijn er te weinig plekjes, dan
// staat in het wolkje boven het dier hoeveel slaapplekken er nog bij moeten (+1).
//
// Een nieuwe soort slaapplek hoeft hier niet bij te staan: die krijgt BED_ROOM_DEFAULT plekjes en de plekjes van
// BED_SLOTS_DEFAULT.
import { SPACE, type BedKind, type SpeciesId } from './data';

/** Hoeveel plekjes een slaapplek heeft, per soort. Wat hier niet staat, heeft er BED_ROOM_DEFAULT. */
export const BED_ROOM: Partial<Record<BedKind, number>> = { nest: 3 };
export const BED_ROOM_DEFAULT = 4;
export const bedRoom = (kind: string): number => BED_ROOM[kind as BedKind] ?? BED_ROOM_DEFAULT;

/** Hoeveel plekjes dit dier op een slaapplek nodig heeft: een groot dier twee, een klein dier één, een jong de helft. */
/** Vanaf zoveel tegels ruimte (SPACE) telt een dier als groot op een slaapplek: een kleine raptor (3) neemt maar één plekje. */
export const BIG_SLEEPER = 6;
export const sleepSize = (species: SpeciesId, young = false): number => ((SPACE[species] ?? 0) >= BIG_SLEEPER ? 2 : 1) * (young ? 0.5 : 1);

/** Een dier dat ergens moet slapen: alleen de soort en of het een jong is, tellen mee. */
export interface Sleeper {
  species: SpeciesId;
  young?: boolean;
}

/** Hoeveel plekjes deze dieren samen nodig hebben. */
export const roomNeed = (animals: readonly Sleeper[]): number => animals.reduce((n, a) => n + sleepSize(a.species, a.young), 0);

/**
 * Hoeveel slaapplekken er nog bij moeten, zodat al deze dieren een plekje hebben. `beds`: de soorten slaapplek die er
 * al staan (elk met zijn eigen plekjes); `add`: de soort die erbij zou komen. 0 als er genoeg plek is. Staat er nog
 * niets, dan is het hoeveel slaapplekken er in totaal nodig zijn (minstens één als er dieren zijn).
 */
export function bedsShort(animals: readonly Sleeper[], beds: readonly string[], add: string): number {
  const need = roomNeed(animals), room = beds.reduce((n, k) => n + bedRoom(k), 0);
  if (need <= room + 1e-9) return 0;
  return Math.ceil((need - room) / bedRoom(add) - 1e-9);
}

/** Hoeveel dieren van deze soort er samen op één slaapplek passen: dat staat bij de knop Slaapplek. */
export const fitsOn = (kind: string, species: SpeciesId, young = false): number => Math.floor(bedRoom(kind) / sleepSize(species, young) + 1e-9);

/**
 * Een plekje op een slaapplek, gemeten in het model zelf: het midden van de tegel is (0, 0), de voorkant is +z.
 * `face`: de kant waar het dier naartoe kijkt (0 = naar voren, een halve pi = naar +x), `lift`: hoe hoog het ligt
 * (boven op het stro, in het nest, op de rots).
 */
export interface BedSlot {
  x: number;
  z: number;
  face: number;
  lift: number;
}

const slot = (x: number, z: number, face: number, lift = 0): BedSlot => ({ x, z, face, lift });
const PI = Math.PI;

/**
 * Waar de dieren liggen, per soort slaapplek, het beste plekje eerst. De eerste twee liggen ver genoeg uit elkaar
 * voor twee grote dieren naast elkaar; daarna komen de plekjes voor kleine dieren en jongen. Alles blijft binnen de
 * tegel van de slaapplek, zodat een slapend dier nooit aan de andere kant van een hek ligt.
 */
export const BED_SLOTS: Partial<Record<BedKind, BedSlot[]>> = {
  // het stro: twee naast elkaar met de kop naar voren, twee met de kop naar achteren (rug aan rug), jongen ertussen
  straw: [
    slot(-0.2, 0.08, 0.25, 0.08), slot(0.2, 0.1, -0.2, 0.08), slot(-0.19, -0.19, PI - 0.3, 0.08), slot(0.19, -0.17, PI + 0.35, 0.08),
    slot(0.01, 0.33, 1.35, 0.08), slot(0.02, -0.35, -1.6, 0.08), slot(0.35, -0.01, 0.15, 0.07), slot(-0.35, 0.02, 2.9, 0.07),
  ],
  // de stal: binnen op het stro, naast elkaar met de kop naar buiten (zo kijken grote dieren uit de stal), jongen achterin
  shed: [
    slot(-0.19, 0.09, 0.1, 0.07), slot(0.21, 0.11, -0.12, 0.07), slot(0.01, -0.25, PI / 2, 0.07), slot(0.03, 0.35, -PI / 2 + 0.25, 0.07),
    slot(-0.26, -0.28, 1.1, 0.07), slot(0.27, -0.27, 2.1, 0.07),
  ],
  // de rots: boven op de platte bovenkant, en de rest op de rand eromheen
  rock: [
    slot(-0.11, 0.03, 0.45, 0.22), slot(0.15, -0.07, -0.55, 0.22), slot(0.04, 0.2, -1.5, 0.21), slot(-0.03, -0.21, 1.7, 0.22),
    slot(0.34, 0.24, 0.35, 0.12), slot(-0.33, 0.26, -0.45, 0.12),
  ],
  // de schaduwboom: onder de kruin, uit de buurt van de stam (die staat in de hoek linksachter)
  shade: [
    slot(0.13, -0.12, 0.75, 0), slot(-0.13, 0.2, 0.15, 0), slot(0.3, 0.27, -0.45, 0), slot(-0.31, -0.06, 1.85, 0),
    slot(0.33, -0.33, 2.5, 0), slot(-0.06, 0.4, -1.3, 0),
  ],
  // het nest: in een kring, met de kop over de rand naar buiten; een jong in het midden
  nest: [
    slot(0, 0.15, 0.1, 0.08), slot(0.13, -0.075, 2.2, 0.08), slot(-0.13, -0.075, -2.0, 0.08),
    slot(0, 0, 0.8, 0.09), slot(0.2, 0.14, 1.0, 0.08), slot(-0.2, 0.14, -0.9, 0.08),
  ],
  // het hol: voor de rotsboog, een paar met de kop naar het gat
  cave: [
    slot(-0.18, 0.06, 0.35, 0.02), slot(0.2, 0.1, -0.3, 0.02), slot(0.02, -0.14, PI + 0.2, 0.02), slot(0.04, 0.34, -1.35, 0.02),
    slot(-0.3, 0.32, 0.9, 0.02), slot(0.33, 0.33, -0.7, 0.02),
  ],
  // de klimboom: in de hangmat tussen de twee palen, en de rest onder de plankjes
  climb: [
    slot(-0.13, 0.25, 0.15, 0.2), slot(0.14, 0.25, -0.15, 0.2), slot(0.17, -0.06, 2.3, 0), slot(-0.11, -0.04, -2.4, 0),
    slot(0.38, -0.02, 0.4, 0), slot(-0.38, 0.04, -0.3, 0),
  ],
  // het koraal: de zeedieren rusten eromheen in het water
  coral: [
    slot(-0.22, 0.2, 0.9, 0), slot(0.24, 0.16, -0.9, 0), slot(0.1, -0.3, 2.4, 0), slot(-0.3, -0.2, -2.6, 0),
    slot(0.36, -0.08, 0.2, 0), slot(0.0, 0.38, 1.6, 0),
  ],
};

/** De plekjes van een soort slaapplek die niet in BED_SLOTS staat: zes plekjes verspreid over de tegel. */
export const BED_SLOTS_DEFAULT: BedSlot[] = [
  slot(-0.2, 0.06, 0.3, 0.04), slot(0.2, 0.08, -0.3, 0.04), slot(-0.02, -0.28, PI / 2, 0.04), slot(0.02, 0.33, -PI / 2, 0.04),
  slot(-0.3, -0.3, 1.2, 0.04), slot(0.31, -0.3, 2.0, 0.04),
];

export const bedSlots = (kind: string): readonly BedSlot[] => BED_SLOTS[kind as BedKind] ?? BED_SLOTS_DEFAULT;

/**
 * Waar plekje `s` van een slaapplek op tegel (x, y) ligt, als die `rot` kwartslagen gedraaid staat: [gx, gy] op het
 * raster en de kant waar het dier daar naartoe kijkt (zoals `heading` van een dier: 0 = naar +y).
 */
export function slotAt(x: number, y: number, rot: number, s: BedSlot): [gx: number, gy: number, heading: number] {
  const q = ((Math.round(rot) % 4) + 4) % 4, c = [1, 0, -1, 0][q], n = [0, 1, 0, -1][q];
  return [x + 0.5 + s.x * c + s.z * n, y + 0.5 - s.x * n + s.z * c, s.face + (q * PI) / 2];
}

/** Zo dicht bij een plekje telt een ander dier als 'daar ligt al iemand'. */
export const SLOT_TAKEN = 0.14;

/**
 * Het eerste vrije plekje op een slaapplek, of -1 als ze allemaal bezet zijn. `taken`: de plekken op het raster waar
 * al een ander dier ligt of naartoe loopt.
 */
export function freeSlot(x: number, y: number, rot: number, kind: string, taken: readonly (readonly [number, number])[]): number {
  const list = bedSlots(kind);
  for (let i = 0; i < list.length; i++) {
    const [gx, gy] = slotAt(x, y, rot, list[i]);
    if (!taken.some(([tx, ty]) => Math.hypot(tx - gx, ty - gy) < SLOT_TAKEN)) return i;
  }
  return -1;
}

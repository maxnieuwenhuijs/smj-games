// Rotsen en stenen in meer vormen, voor het aangezicht. Elke rots die je neerzet heeft een paar vormen: de gewone,
// zoals hij altijd was, en een paar andere (hoog en spits, plat en breed, rond met mos of een groepje). Het gaat om
// de steen en de kiezels, de rots en de lavasteen uit Natuur, de kei uit Park, de rotsen om op te klimmen en de rots
// om op te slapen. Welke vorm een rots heeft, hangt af van zijn plek en van zijn kwartslagen (de draaiknop): zo ziet
// dezelfde rots er na opslaan en laden precies zo uit, zonder dat er iets bij in het opgeslagen spel hoeft, en kies
// je met de draaiknop een andere vorm. Aan het spel zelf verandert niets: het blijft dezelfde soort rots, met
// dezelfde plek, prijs en wensen. Alleen rekenen: geen Three.js, zodat het ook in de tests draait. De vormen zelf
// staan in rockview.ts.

/** De rotsen met meer vormen: vier natuurdingen, een versiering, een speeltje en een slaapplek (de namen zijn uniek). */
export type RockKind = 'stone' | 'pebbles' | 'crag' | 'lavarock' | 'boulder' | 'rocks' | 'rock';

/**
 * Hoeveel vormen elke rots heeft. Vorm 0 is de gewone. Hooguit vier: de draaiknop heeft vier standen, dus met de
 * draaiknop kom je op elke plek alle vormen langs.
 */
export const ROCK_LOOKS: Record<RockKind, number> = { stone: 4, pebbles: 4, crag: 4, lavarock: 4, boulder: 4, rocks: 4, rock: 4 };

/** Is dit een rots met meer vormen? */
export const isRock = (kind: string): kind is RockKind => Object.prototype.hasOwnProperty.call(ROCK_LOOKS, kind);

/** Hoeveel vormen dit ding heeft: 1 voor alles wat geen rots is. */
export const rockLooks = (kind: string): number => (isRock(kind) ? ROCK_LOOKS[kind] : 1);

/** Een vast toevalsgetal tussen 0 en 1 bij een plek (dezelfde som als `hash` in view.ts). */
const hash = (x: number, y: number, k = 0): number => {
  const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Zo heet het toevalsgetal voor de vorm: een ander getal dan dat voor de grootte en de kleine draaiing (zie syncProps). */
const LOOK_SEED = 23;

/** De vorm van een rots op deze plek als de draaiknop niet is gebruikt. `gx`, `gy`: het midden, in tegels. */
export function rockSpotLook(kind: string, gx: number, gy: number): number {
  const n = rockLooks(kind);
  if (n <= 1) return 0;
  // in kwarten van een tegel: het midden van een kwart tegel, een halve tegel of een hele tegel valt altijd op een heel getal
  return Math.floor(hash(Math.round(gx * 4), Math.round(gy * 4), LOOK_SEED) * n) % n;
}

/**
 * De vorm van een rots met zijn midden op (gx, gy) (in tegels) en `rot` kwartslagen gedraaid: 0 is de gewone vorm.
 * Elke kwartslag van de draaiknop geeft de volgende vorm; na de laatste komt de eerste weer.
 */
export function rockLook(kind: string, gx: number, gy: number, rot = 0): number {
  const n = rockLooks(kind);
  if (n <= 1) return 0;
  return (((rockSpotLook(kind, gx, gy) + Math.round(rot)) % n) + n) % n;
}

/** Hoeveel kwartslagen (0 tot 3) een rots op deze plek gedraaid moet staan om vorm `look` te krijgen (voor de modellenplaat). */
export function rockTurnFor(kind: string, gx: number, gy: number, look: number): number {
  const n = rockLooks(kind);
  if (n <= 1) return 0;
  return (((look - rockSpotLook(kind, gx, gy)) % n) + n) % n % 4;
}

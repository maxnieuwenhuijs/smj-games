// Een dier aan zijn nekvel: wie een ontsnapt dier oppakt (of een dier verzet), houdt het vast bij het vel vlak achter
// de kop. Het hangt dan onder je vinger of muis, een beetje schuin met de kop omhoog: de poten bungelen, de staart
// hangt, en het slingert na als je beweegt. Laat je het los in een verblijf, dan ploft het neer en veert even in.
// Hier staan de getallen en de rekenregels, zonder Three.js, zodat ze te testen zijn. animal.ts hangt het dier zo op
// (`grab`, `hold`, `hang`), game.ts geeft de plek van de hand (zie `carryStep`).

/**
 * De getallen van het hangen.
 *   tilt: zo schuin hangt een dier op vier poten (radialen, kop omhoog): je houdt het vast vlak achter de kop, dus de
 *         kont zakt. lean: zo schuin hangt een dier dat al rechtop staat of een vogel (een pinguïn, een kangoeroe).
 *   clear: zoveel tegels hangen de laagste poten boven de grond.
 *   spring, damp: de slinger: hoe snel hij terugzwaait naar het lood, en hoe snel hij uitdempt.
 *   drag: hoe ver een beweging van de hand hem uit het lood trekt (radialen per tegel per tel); most: nooit verder dan dit.
 *   twist, sway: ook als je stilhoudt draait het dier zachtjes om zijn as en schommelt het een beetje. Het hangt met
 *         zijn zij naar je toe (zie sideOn), zodat je goed ziet dat het aan zijn nekvel hangt.
 *   kick, pace: hoe ver de poten bungelen en trappelen (radialen), en hoe snel.
 *   flap: hoe snel een vogel met zijn vleugels slaat (zijn 'voorpoten' zijn vleugels, armen of vinnen).
 *   drop: neerzetten: zo lang duurt het vallen en het inveren samen (tellen); fall: het deel daarvan dat het valt.
 */
export const SCRUFF = {
  tilt: 0.7,
  lean: 0.25,
  clear: 0.3,
  spring: 22,
  damp: 3.2,
  drag: 0.12,
  most: 0.65,
  twist: 0.25,
  sway: 0.05,
  kick: 0.28,
  pace: 4.2,
  flap: 14,
  drop: 0.42,
  fall: 0.5,
};

/** Hoe ver het lijf uit het lood hangt naar de kant van +x en +z van de wereld (radialen), en hoe snel dat verandert. */
export interface Swing {
  x: number;
  z: number;
  vx: number;
  vz: number;
}

export const newSwing = (): Swing => ({ x: 0, z: 0, vx: 0, vz: 0 });

const limit = (v: number, most: number): number => Math.max(-most, Math.min(most, v));

/**
 * De slinger een stukje verder. De hand bewoog met (ux, uz) tegels per tel: het lijf blijft erachter hangen (het hangt
 * naar de andere kant) en zwaait daarna uit naar het lood. Een trage telefoon rekent in stapjes van hooguit een
 * twintigste tel, zodat de slinger nooit gaat zwiepen.
 */
export function swingStep(s: Swing, ux: number, uz: number, dt: number): Swing {
  const tx = limit(-ux * SCRUFF.drag, SCRUFF.most), tz = limit(-uz * SCRUFF.drag, SCRUFF.most);
  for (let left = Math.max(0, dt); left > 1e-6; left -= 1 / 20) {
    const h = Math.min(left, 1 / 20);
    s.vx += (-(s.x - tx) * SCRUFF.spring - s.vx * SCRUFF.damp) * h;
    s.vz += (-(s.z - tz) * SCRUFF.spring - s.vz * SCRUFF.damp) * h;
    s.x = limit(s.x + s.vx * h, SCRUFF.most);
    s.z = limit(s.z + s.vz * h, SCRUFF.most);
  }
  return s;
}

/**
 * Naar welke kant een opgepakt dier hangt: met zijn zij naar je toe. `view`: de kant waar je naar kijkt (als richting
 * op het raster, zoals View.viewYaw: 0 is naar het zuiden). Van de twee kanten (kop links of kop rechts) de kant die
 * het dichtst bij `heading` ligt, zodat het niet onnodig ronddraait.
 */
export function sideOn(heading: number, view: number): number {
  const a = view + Math.PI / 2, b = view - Math.PI / 2;
  return Math.cos(heading - a) >= Math.cos(heading - b) ? a : b;
}

/**
 * Hoe ver de laagste poot onder het nekvel hangt, in model-eenheden. Het nekvel zit op hoogte `neckY` boven de poten
 * en `neckZ` naar voren; de achterkant van het dier zit op `backZ` (min is naar achteren). Hangt het lijf `tilt`
 * schuin, dan zakt de achterkant het verst.
 */
export function hangDepth(neckY: number, neckZ: number, backZ: number, tilt = SCRUFF.tilt): number {
  return Math.max(0, neckY) * Math.cos(tilt) + Math.max(0, neckZ - backZ) * Math.sin(tilt);
}

/**
 * Neerzetten: `t` tellen nadat je het dier losliet van hoogte `from` (tegels). Eerst valt het (steeds sneller), dan
 * veert het in. `up`: hoe hoog het nog is; `squash`: hoeveel het nu inveert (0 tot 1).
 */
export function dropAt(t: number, from: number): { up: number; squash: number } {
  const fall = SCRUFF.drop * SCRUFF.fall;
  if (t < fall) {
    const q = Math.max(0, t) / fall;
    return { up: Math.max(0, from) * (1 - q * q), squash: 0 };
  }
  const q = Math.min(1, (t - fall) / (SCRUFF.drop - fall));
  return { up: 0, squash: Math.sin(q * Math.PI) * (1 - 0.5 * q) };
}

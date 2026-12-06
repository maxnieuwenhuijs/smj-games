// Levendigheid voor elk dier. Staat, zit of ligt een dier even niets te doen, dan doet het af en toe een klein gebaartje
// dat bij zijn soort past: een paard zwiept met zijn staart naar de vliegen en stampt met een hoef, een kat gaapt en
// likt zijn poot, een hond houdt zijn kop scheef en krabt achter zijn oor, een aap krabt op zijn hoofd, een uil draait
// zijn kop bijna helemaal om, een flamingo staat op één poot, een eend steekt zijn kont in de lucht, een pauw zet zijn
// staart op. Daarnaast kijkt een dier naar wie er staat te kijken (een gast bij het hek, of jij in de loopstand), en
// heeft elk dier een eigen tintje in zijn vacht en een eigen maat, zodat twee schapen nooit precies gelijk zijn.
// Hier staan alleen de sommen: welke gebaartjes bij welke soort horen en wat kop, staart, poten en vleugels dan doen.
// animal.ts kiest het moment en tekent het, boven op de animatie uit het model (zie BonePose in rig.ts).
//
// Een soort erbij: zet hem in SAUCE met zijn gebaartjes (een soort die er niet in staat, krijgt GENERAL).
import type { SpeciesId } from './data';

/**
 * De gebaartjes: `swish` staart zwiepen, `flick` oorschuddertje (een snel trillend kopje), `tilt` kop scheef,
 * `look` over de schouder kijken, `groom` een poot likken, `scratch` krabben met een achterpoot, `stamp` stampen met een
 * hoef, `yawn` gapen, `twitch` neusje trillen, `chew` herkauwen, `ruffle` de veren opzetten, `preen` de veren poetsen,
 * `wings` de vleugels strekken, `owl` de kop omdraaien (uil), `peck` pikken (kip), `flipper` met de vinnen wapperen,
 * `fan` de staart opzetten (pauw), `oneleg` op één poot staan (flamingo), `dabble` kopje onder met de kont omhoog
 * (eend, alleen in het water), `display` dansen met gespreide vleugels (struisvogel), `sway` de kop heen en weer
 * wiegen (olifant, beer), `headscratch` op het hoofd krabben (aap) en `flap` blij met de vleugels klapperen.
 */
export type Flourish = 'swish' | 'flick' | 'tilt' | 'look' | 'groom' | 'scratch' | 'stamp' | 'yawn' | 'twitch' | 'chew' | 'ruffle' | 'preen' | 'wings' | 'owl' | 'peck' | 'flipper' | 'fan' | 'oneleg' | 'dabble' | 'display' | 'sway' | 'headscratch' | 'flap';

/** Bij welke houding een gebaartje past (als optelsom): staan, zitten, liggen of zwemmen. */
export const STAND = 1, SIT = 2, LIE = 4, SWIM = 8;
export type Posture = typeof STAND | typeof SIT | typeof LIE | typeof SWIM;

/** Hoe lang elk gebaartje duurt (tellen) en bij welke houdingen het past. */
export const FLOURISH: Record<Flourish, { seconds: number; fits: number }> = {
  swish: { seconds: 1.3, fits: STAND | SIT | LIE },
  flick: { seconds: 0.5, fits: STAND | SIT | LIE | SWIM },
  tilt: { seconds: 1.8, fits: STAND | SIT | LIE | SWIM },
  look: { seconds: 2.2, fits: STAND | SIT | LIE | SWIM },
  groom: { seconds: 2.6, fits: STAND | SIT | LIE },
  scratch: { seconds: 1.6, fits: STAND | SIT },
  stamp: { seconds: 0.8, fits: STAND },
  yawn: { seconds: 2.2, fits: STAND | SIT | LIE },
  twitch: { seconds: 1, fits: STAND | SIT | LIE },
  chew: { seconds: 3, fits: STAND | SIT | LIE },
  ruffle: { seconds: 0.9, fits: STAND | SIT | SWIM },
  preen: { seconds: 2.4, fits: STAND | SIT | SWIM },
  wings: { seconds: 1.6, fits: STAND | SWIM },
  owl: { seconds: 3, fits: STAND | SIT },
  peck: { seconds: 1.4, fits: STAND },
  flipper: { seconds: 1.4, fits: STAND | SIT | SWIM },
  fan: { seconds: 3.6, fits: STAND },
  oneleg: { seconds: 6, fits: STAND },
  dabble: { seconds: 1.8, fits: SWIM },
  display: { seconds: 3, fits: STAND },
  sway: { seconds: 4, fits: STAND },
  headscratch: { seconds: 1.8, fits: STAND | SIT },
  flap: { seconds: 1.1, fits: STAND },
};

/** Voor een soort die niet in SAUCE staat: wat iedereen kan. */
export const GENERAL: Flourish[] = ['look', 'tilt', 'flick'];

/** De gebaartjes per soort: wat er vaker in staat, komt vaker. Zeedieren zwemmen al genoeg en doen niets extra's. */
export const SAUCE: Partial<Record<SpeciesId, Flourish[]>> = {
  // boerderij
  pig: ['twitch', 'twitch', 'flick', 'swish', 'look', 'tilt'],
  cow: ['chew', 'chew', 'swish', 'swish', 'flick', 'look', 'stamp'],
  sheep: ['chew', 'flick', 'look', 'tilt', 'swish'],
  horse: ['swish', 'swish', 'flick', 'stamp', 'look', 'chew'],
  donkey: ['swish', 'flick', 'flick', 'stamp', 'look', 'chew'],
  goat: ['chew', 'flick', 'tilt', 'look', 'stamp'],
  alpaca: ['chew', 'look', 'tilt', 'flick'],
  chicken: ['peck', 'peck', 'ruffle', 'tilt', 'look', 'flap'],
  duck: ['dabble', 'dabble', 'ruffle', 'preen', 'wings', 'look', 'flap'],
  rabbit: ['twitch', 'twitch', 'groom', 'flick', 'look'],
  // savanne
  zebra: ['swish', 'swish', 'flick', 'stamp', 'look', 'chew'],
  giraffe: ['chew', 'flick', 'look', 'swish'],
  lion: ['yawn', 'groom', 'look', 'swish', 'flick'],
  camel: ['chew', 'chew', 'look', 'swish'],
  rhino: ['flick', 'swish', 'look', 'stamp'],
  hippo: ['yawn', 'yawn', 'flick', 'look'],
  elephant: ['sway', 'sway', 'flick', 'swish', 'look'],
  ostrich: ['display', 'look', 'tilt', 'ruffle', 'peck'],
  cheetah: ['groom', 'look', 'swish', 'yawn', 'flick'],
  gazelle: ['flick', 'swish', 'look', 'chew', 'stamp'],
  // jungle
  monkey: ['headscratch', 'headscratch', 'look', 'tilt', 'groom', 'yawn'],
  parrot: ['tilt', 'tilt', 'ruffle', 'preen', 'wings', 'flap', 'look'],
  tiger: ['yawn', 'groom', 'look', 'swish', 'flick'],
  gorilla: ['headscratch', 'look', 'yawn', 'groom'],
  crocodile: ['look', 'swish'],
  panda: ['headscratch', 'yawn', 'look', 'tilt'],
  peacock: ['fan', 'look', 'ruffle', 'preen', 'peck'],
  toucan: ['tilt', 'ruffle', 'preen', 'wings', 'look', 'flap'],
  sloth: ['look', 'yawn', 'tilt'],
  panther: ['yawn', 'groom', 'look', 'swish', 'flick'],
  // ijs en bergen
  penguin: ['flipper', 'flipper', 'ruffle', 'look', 'preen'],
  seal: ['flipper', 'look', 'tilt', 'yawn'],
  polarbear: ['yawn', 'scratch', 'look', 'sway'],
  reindeer: ['chew', 'flick', 'swish', 'look', 'stamp'],
  wolf: ['tilt', 'scratch', 'yawn', 'look', 'flick'],
  arcticfox: ['tilt', 'scratch', 'look', 'flick', 'yawn'],
  bear: ['scratch', 'yawn', 'sway', 'look', 'tilt'],
  yak: ['chew', 'swish', 'flick', 'look'],
  owl: ['owl', 'owl', 'tilt', 'ruffle', 'look'],
  walrus: ['flipper', 'yawn', 'look'],
  // water en verre landen
  flamingo: ['oneleg', 'oneleg', 'preen', 'ruffle', 'look'],
  turtle: ['look', 'tilt'],
  otter: ['groom', 'groom', 'twitch', 'look', 'tilt'],
  beaver: ['groom', 'twitch', 'look', 'flick'],
  pelican: ['preen', 'wings', 'ruffle', 'look'],
  koala: ['yawn', 'headscratch', 'look'],
  redpanda: ['groom', 'tilt', 'look', 'flick', 'yawn'],
  lemur: ['look', 'tilt', 'headscratch', 'groom'],
  bison: ['swish', 'flick', 'stamp', 'look', 'chew'],
  kangaroo: ['flick', 'look', 'headscratch', 'tilt'],
  // aquarium
  dolphin: [],
  orca: [],
  ray: [],
  shark: [],
  // Dinoland: zwiepen met de staart, stampen, kauwen op varens, en de raptor schudt zijn veren op
  trex: ['stamp', 'swish', 'swish', 'look', 'tilt'],
  raptor: ['ruffle', 'tilt', 'tilt', 'look', 'stamp', 'swish'],
  dilo: ['ruffle', 'tilt', 'look', 'swish'],
  spino: ['swish', 'look', 'yawn', 'tilt'],
  brachio: ['chew', 'chew', 'look', 'sway', 'swish'],
  diplo: ['chew', 'swish', 'swish', 'look', 'sway'],
  stego: ['swish', 'stamp', 'chew', 'look'],
  ankylo: ['swish', 'swish', 'stamp', 'chew'],
  tricera: ['stamp', 'chew', 'look', 'swish', 'tilt'],
  parasaur: ['chew', 'look', 'tilt', 'swish'],
  iguanodon: ['chew', 'look', 'tilt', 'swish'],
  pachy: ['stamp', 'tilt', 'look', 'swish'],
  ptero: ['wings', 'ruffle', 'look', 'tilt'],
  mosa: ['look', 'tilt'],
  plesio: ['look', 'tilt'],
};

/** De gebaartjes van een soort. */
export const sauceOf = (sp: SpeciesId): Flourish[] => SAUCE[sp] ?? GENERAL;

/** Een gebaartje dat bij de houding past, en niet hetzelfde als het vorige (als het kan). Null als er niets past. */
export function pickFlourish(list: readonly Flourish[], posture: Posture, last: Flourish | null, rnd: () => number = Math.random): Flourish | null {
  const fits = list.filter(f => FLOURISH[f].fits & posture);
  const fresh = fits.filter(f => f !== last);
  const from = fresh.length ? fresh : fits;
  return from.length ? from[Math.floor(rnd() * from.length) % from.length] : null;
}

/** Zo lang (tellen) duurt het tot het volgende gebaartje: een slaperig dier doet het minder vaak, een speels dier vaker. */
export const sauceGap = (lively: number, rnd: () => number = Math.random): number => (4 + rnd() * 7) / Math.max(0.3, lively);

/** De eigen beweging boven op de clip (een BonePose uit rig.ts past hierop). */
export interface Bones {
  nod: number;
  turn: number;
  tilt: number;
  wag: number;
  tailUp: number;
  whip: number;
  fl: number;
  fr: number;
  hl: number;
  hr: number;
  spread: number;
  splay: number;
  shut: number;
}

/** Wat een gebaartje met het hele dier doet: omhoog (tegels), voorover, opzij kantelen, en hoe het lijf opbolt (hoogte en breedte). */
export interface Body3 {
  y: number;
  pitch: number;
  roll: number;
  sy: number;
  sxz: number;
}

export const newBody3 = (): Body3 => ({ y: 0, pitch: 0, roll: 0, sy: 1, sxz: 1 });

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const ease = (v: number): number => v * v * (3 - 2 * v);
/** Zacht erin en zacht eruit over `len` tellen, in `edge` tellen op en af. */
export const envelope = (u: number, len: number, edge: number): number => ease(clamp01(Math.min(u, len - u) / edge));

/**
 * Het gebaartje `f`, `u` tellen nadat het begon. `side` (1 of -1): naar welke kant (links of rechts). `tall`: hoe hoog
 * het dier is (tegels). Telt op bij wat er al in `B` en `out` staat.
 */
export function flourishPose(f: Flourish, u: number, side: number, B: Bones, out: Body3, tall = 0.5): void {
  const len = FLOURISH[f].seconds, s = envelope(u, len, Math.min(0.35, len * 0.3));
  const front = (a: number): void => {
    if (side > 0) B.fl += a;
    else B.fr += a;
  };
  const hind = (a: number): void => {
    if (side > 0) B.hl += a;
    else B.hr += a;
  };
  switch (f) {
    case 'swish':
      B.wag += Math.sin(u * 13) * 0.8 * s;
      B.whip += Math.sin(u * 13 - 1.2) * 0.6 * s;
      break;
    case 'flick': {
      const k = envelope(u, len, 0.08);
      B.tilt += Math.sin(u * 34) * 0.2 * k;
      B.turn += Math.sin(u * 34 + 1.3) * 0.07 * k;
      break;
    }
    case 'tilt':
      B.tilt += 0.38 * side * s;
      B.nod -= 0.08 * s;
      break;
    case 'look':
      B.turn += 0.9 * side * s;
      B.tilt += 0.08 * side * s;
      break;
    case 'groom':
      // de kop naar een opgetilde voorpoot, en likken
      B.nod += 0.5 * s + Math.sin(u * 12) * 0.06 * s;
      B.turn += 0.3 * side * s;
      front(-0.5 * s);
      break;
    case 'scratch':
      // met een achterpoot snel achter het oor krabben, de kop scheef ernaartoe
      hind(-0.75 * s + Math.sin(u * 24) * 0.28 * s);
      B.tilt += 0.32 * side * s;
      B.nod += 0.08 * s;
      out.roll += 0.07 * side * s;
      break;
    case 'stamp': {
      // een voorpoot op en met een klap neer
      const lift = Math.sin(clamp01(u / 0.55) * Math.PI);
      front(-0.55 * lift);
      break;
    }
    case 'yawn':
      // de kop achterover, de ogen dicht en het lijf even lang
      B.nod -= 0.42 * s;
      B.shut = Math.max(B.shut, s);
      out.sy *= 1 + 0.045 * s;
      out.pitch -= 0.05 * s;
      break;
    case 'twitch':
      B.nod += Math.sin(u * 42) * 0.035 * s;
      B.tilt += Math.sin(u * 21) * 0.02 * s;
      break;
    case 'chew':
      B.nod += Math.sin(u * 9.5) * 0.035 * s;
      B.tilt += Math.sin(u * 4.7) * 0.03 * s;
      break;
    case 'ruffle': {
      // de veren opzetten en uitschudden
      const k = envelope(u, len, 0.15);
      out.sxz *= 1 + 0.09 * k;
      out.sy *= 1 + 0.07 * k;
      out.roll += Math.sin(u * 46) * 0.07 * k;
      B.spread += 0.15 * k;
      break;
    }
    case 'preen':
      // de snavel onder een vleugel, en poetsen
      B.turn += 1.25 * side * s;
      B.nod += 0.42 * s;
      B.tilt += Math.sin(u * 15) * 0.08 * s;
      B.spread += 0.12 * s;
      break;
    case 'wings':
      // de vleugels wijd uit, en één nog een stukje naar achteren
      B.spread += 1.1 * s + Math.sin(u * 10) * 0.08 * s;
      front(0.4 * s);
      break;
    case 'owl': {
      // de kop langzaam bijna helemaal om, even zo blijven kijken, en weer terug
      const q = u / len, turn = q < 0.3 ? ease(q / 0.3) : q < 0.7 ? 1 : 1 - ease((q - 0.7) / 0.3);
      B.turn += 2.3 * side * turn;
      break;
    }
    case 'peck': {
      const k = Math.pow(Math.max(0, Math.sin(u * 15)), 3) * s;
      B.nod += 0.75 * k;
      out.pitch += 0.12 * k;
      break;
    }
    case 'flipper':
      B.spread += (0.45 + 0.4 * Math.sin(u * 19)) * s;
      break;
    case 'fan':
      // de pauw zet zijn staart als een waaier op en laat hem op het eind trillen
      B.tailUp += 1.4 * s;
      B.whip += Math.sin(u * 28) * 0.06 * s * (u > len * 0.6 ? 1 : 0);
      out.sy *= 1 + 0.05 * s;
      break;
    case 'oneleg':
      // op één poot: de andere omhoog naar achteren gevouwen
      B.hl += 1.25 * s;
      B.nod += 0.12 * s;
      break;
    case 'dabble':
      // kopje onder, de kont in de lucht (een stukje omhoog, anders draait de eend om zijn poten het water in), en het
      // staartje wiebelt
      out.pitch += 1.15 * s;
      out.y += tall * 0.42 * s;
      B.wag += Math.sin(u * 14) * 0.5 * s;
      break;
    case 'display':
      B.spread += (0.95 + 0.25 * Math.sin(u * 8)) * s;
      B.nod += Math.sin(u * 6.4) * 0.12 * s;
      out.roll += Math.sin(u * 3.2) * 0.12 * s;
      break;
    case 'sway':
      B.turn += Math.sin(u * 1.6) * 0.32 * s;
      B.tilt += Math.sin(u * 1.6 + 0.5) * 0.06 * s;
      break;
    case 'headscratch':
      // een arm omhoog naar het hoofd, en krabben
      front(-1.35 * s + Math.sin(u * 18) * 0.12 * s);
      B.tilt += 0.28 * side * s;
      B.nod -= 0.05 * s;
      break;
    case 'flap':
      B.spread += (0.7 + 0.55 * Math.sin(u * 22)) * s;
      out.y += Math.abs(Math.sin(u * 11)) * 0.035 * s;
      break;
  }
}

/**
 * Rennen met gespreide vleugels: de struisvogel klappert, de pinguin wappert met zijn vinnen. Hoe ver (radialen),
 * hoeveel erbij bij elke slag, en hoe snel.
 */
export const RUN_WINGS: Partial<Record<SpeciesId, [base: number, beat: number, speed: number]>> = {
  ostrich: [0.9, 0.35, 15],
  penguin: [0.45, 0.3, 14],
  chicken: [0.6, 0.35, 18],
  peacock: [0.5, 0.3, 14],
  duck: [0.4, 0.3, 16],
};

/** Vogels die in het water een beetje heen en weer deinen en met hun staartje kwispelen als ze zwemmen. */
export const PADDLERS: SpeciesId[] = ['duck', 'pelican', 'flamingo', 'penguin'];

/** Wie bij het pronken (het kunstje 'fan') zijn staart als een waaier opzet: de pauw. */
export const FAN_TAIL: SpeciesId[] = ['peacock'];

/** Zo ver draait een dier hooguit zijn kop om naar iemand te kijken (de uil veel verder), en hoe snel. */
export const GAZE = { most: 1.0, owl: 2.3, speed: 4, every: [2, 4.5] as [number, number], hold: [1.5, 3.2] as [number, number] };

/**
 * Hoe ver de kop draait om naar een punt te kijken: `rel` is de hoek naar dat punt vanaf de neus (radialen, plus is
 * links). Staat het te ver naar achteren, dan kijkt het dier niet (0).
 */
export function gazeTurn(rel: number, most: number = GAZE.most): number {
  const r = Math.atan2(Math.sin(rel), Math.cos(rel));
  if (Math.abs(r) > most + 0.7) return 0;
  return Math.max(-most, Math.min(most, r));
}

const frac = (v: number): number => {
  const s = Math.sin(v) * 43758.5453;
  return s - Math.floor(s);
};

/** Een eigen maat per dier (vergeleken met zijn model): een paar procent groter of kleiner. */
export const sizeOf = (seed: number): number => 1 + (frac(seed * 0.000123 + 0.37) - 0.5) * 0.08;

/**
 * Een eigen tintje per dier: hoe licht of donker (een paar procent) en een tikje warmer of koeler. Geeft rood, groen en
 * blauw om de kleur van het materiaal mee te vermenigvuldigen.
 */
export function coatOf(seed: number): [r: number, g: number, b: number] {
  const light = 1 + (frac(seed * 0.0001931 + 1.7) - 0.5) * 0.13, warm = (frac(seed * 0.000771 + 0.5) - 0.5) * 0.07;
  return [light * (1 + warm), light, light * (1 - warm)];
}

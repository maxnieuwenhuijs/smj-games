// De vormen van de rotsen en stenen (welke vorm waar komt, staat in rocks.ts). Per soort rots staan hier de andere
// vormen: vorm 1, 2 en 3. Vorm 0 is de gewone, die staat gewoon in view.ts. view.ts gebruikt dit bestand.
// Let op: view.ts laadt dit bestand en dit bestand gebruikt de vormhulpjes van view.ts. Daarom maakt niets hier iets
// zodra het bestand geladen wordt: alles gebeurt pas in een functie, als view.ts er zelf al klaar voor is.
//
// Elke vorm is één geverfd onderdeel (alle kleuren in de hoekpunten, zie `painted`): zo kost een vorm maar één keer
// tekenen, ook als er honderd kiezels liggen. Alleen de lavasteen heeft een tweede onderdeel: het gloeien. Bij de
// rotsen om op te klimmen en de rots om op te slapen blijven de bovenkanten precies even hoog en even groot als bij de
// gewone vorm, want daar staan en liggen de dieren op; daar verschillen de keien eromheen, het mos en de kleur.
import * as THREE from 'three';
import { TOY_LIFT } from './data';
import { lavaRockParts } from './dinoview';
import { isRock, rockLook, type RockKind } from './rocks';
import { shadeGroup } from './shade';
import { SLOPE } from './toymotion';
import { MATTE_MAT, blob, cone, dot, merge, painted, rod } from './view';

/** Een onderdeel van een bouwsel: vorm, materiaal en of het een schaduw geeft (net als `Part` in view.ts). */
type Part = [THREE.BufferGeometry, THREE.Material, boolean?];
type P3 = [number, number, number];

/** Eén keer maken, daarna steeds hetzelfde teruggeven. */
function once<T>(make: () => T): () => T {
  let made: T | undefined;
  return () => (made ??= make());
}

// ------------------------------------------------------------ kleuren
/** Dezelfde grijzen als de gewone rotsen (ROCK_MAT en STONE in view.ts), en een donkere leisteen. */
const GREY = 0x8f949c, LIGHT = 0xa0a5ad, PALE = 0xb9c2c9, DARK = 0x7d828a, SLATE = 0x6c737c;
/** Warm grijs, een beetje als zandsteen. */
const WARM = 0xa89f94, WARM_L = 0xbdb4a7, WARM_D = 0x8f867b;
const MOSS = 0x86b85c, MOSS_D = 0x6fa04a, GRASS = 0x6fb44c, GRASS_D = 0x5a9a42, DRY = 0xa9b35c;
/** Lavasteen: dezelfde kleuren als de gewone lavasteen (zie dinoview.ts). */
const LAVA = 0x5a4f4c, LAVA_D = 0x463d3a, LAVA_HOLE = 0x2a2220;
const WHITE = 0xf7f4ec, YELLOW = 0xffd23f;

// ------------------------------------------------------------ vormhulpjes
/** Hoekig maken: elk vlakje een eigen richting, zodat het licht er in facetten op valt (zoals op een rots). */
function facets(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const f = g.index ? g.toNonIndexed() : g;
  f.computeVertexNormals();
  return f;
}
/** Een vast toevalsgetal tussen -1 en 1 bij een punt: hetzelfde punt geeft altijd hetzelfde. */
const jitter = (x: number, y: number, z: number, k: number): number => {
  const s = Math.sin(Math.round(x * 1e4) * 12.9898 + Math.round(y * 1e4) * 78.233 + Math.round(z * 1e4) * 37.719 + k * 4.581) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};
/**
 * Maakt een vorm wat ruwer, zoals een echte steen: elk hoekpunt schuift een vast stukje op, `side` opzij en `up` op
 * en neer (behalve de onderste: de onderkant blijft waar hij was). Hoekpunten op dezelfde plek schuiven precies even
 * ver, zodat er geen kiertjes komen.
 */
function rough(g: THREE.BufferGeometry, side: number, up: number): THREE.BufferGeometry {
  const pos = g.getAttribute('position');
  let low = Infinity;
  for (let i = 0; i < pos.count; i++) low = Math.min(low, pos.getY(i));
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setXYZ(i, x + jitter(x, y, z, 1) * side, y > low + 1e-6 ? y + jitter(x, y, z, 2) * up : y, z + jitter(x, y, z, 3) * side);
  }
  return g;
}
/**
 * Een hoekige kei met twaalf vlakken, `w` breed, `h` hoog en `d` diep, `turn` gedraaid om de staande as en `lean`
 * scheef (om de as langs z). Zijn onderkant ligt op hoogte `y`; een beetje onder nul zakt hij in de grond.
 */
const kei = (w: number, h: number, d: number, x: number, y: number, z: number, turn = 0, lean = 0): THREE.BufferGeometry =>
  facets(rough(new THREE.DodecahedronGeometry(0.535, 0), 0.035, 0.035)).rotateY(turn).scale(w, h, d).rotateZ(lean).translate(x, y + h / 2, z);
/** Een ronde kei met facetjes (een bol van tachtig vlakjes): `r` groot, uitgerekt met sx, sy en sz; zijn onderkant op `y`. */
const knol = (r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number, turn = 0): THREE.BufferGeometry =>
  facets(rough(new THREE.IcosahedronGeometry(1, 1), 0.06, 0.05)).rotateY(turn).scale(r * sx, r * sy, r * sz).translate(x, y + r * sy, z);
/**
 * Een plaat steen met platte kanten: `sides` kanten, van `rBottom` onder tot `rTop` boven, `h` dik, in de diepte
 * `deep` keer zo groot; onderkant op `y`. De randen zijn wat ruw (`bumpy`: zoveel van de straal), maar de boven- en
 * onderkant blijven vlak.
 */
const plaat = (rTop: number, rBottom: number, h: number, x: number, y: number, z: number, sides = 7, turn = 0, deep = 1, bumpy = 0.05): THREE.BufferGeometry =>
  facets(rough(new THREE.CylinderGeometry(rTop, rBottom, h, sides), rBottom * bumpy, 0)).rotateY(turn).scale(1, 1, deep).translate(x, y + h / 2, z);
/** Een spitse rots: een ruwe zuil met `sides` kanten die naar boven smal toeloopt (tot `rTop`), `lean` scheef; onderkant op `y`. */
const spits = (rTop: number, rBottom: number, h: number, x: number, y: number, z: number, sides = 5, turn = 0, lean = 0): THREE.BufferGeometry =>
  facets(rough(new THREE.CylinderGeometry(rTop, rBottom, h, sides, 3), rBottom * 0.16, h * 0.03)).rotateY(turn).rotateZ(lean).translate(x, y + h / 2, z);

/**
 * Een kapje mos op een ronde kei (dezelfde getallen als `knol`): een iets kleinere kei van mos, wat hoger, zodat
 * alleen de bovenkant groen is. Het mos begint op `rim` van de hoogte boven het midden (0 = het midden, 1 = de top)
 * en steekt bovenop `bulge` (een deel van de halve hoogte) uit. Zo volgt het mos de kei en zweeft het nergens.
 */
function mossCap(r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number, turn = 0, rim = 0.55, bulge = 0.08): THREE.BufferGeometry {
  const lift = ((1 + bulge) ** 2 - 1) / (2 * (1 + bulge - rim)), k = 1 + bulge - lift;
  return knol(r * k, sx, sy, sz, x, y + r * sy * (1 + lift - k), z, turn);
}
/** Hetzelfde kapje mos voor een hoekige kei (dezelfde getallen als `kei`). */
function mossTop(w: number, h: number, d: number, x: number, y: number, z: number, turn = 0, lean = 0, rim = 0.55, bulge = 0.1): THREE.BufferGeometry {
  const lift = ((1 + bulge) ** 2 - 1) / (2 * (1 + bulge - rim)), k = 1 + bulge - lift;
  return kei(w * k, h * k, d * k, x, y + (h / 2) * (1 + lift - k), z, turn, lean);
}
/** Een sprietje gras: een puntje met vier kanten, `h` hoog. */
const blade = (x: number, z: number, h: number, r = 0.028): THREE.BufferGeometry => cone(r, h, x, h / 2 - 0.006, z, 4);
/** Een plukje gras van drie sprietjes rond (x, z). */
const tuft = (x: number, z: number, h: number): THREE.BufferGeometry[] => [blade(x, z, h), blade(x + 0.03, z - 0.02, h * 0.75, 0.024), blade(x - 0.025, z + 0.025, h * 0.65, 0.022)];
/**
 * Bloempjes die omhoog kijken, elk vijf blaadjes om een hartje; per bloempje [x, y, z, grootte]. Geeft [alle
 * blaadjes, alle hartjes], om elk in een eigen kleur te verven.
 */
function flowers(spots: [number, number, number, number][]): [THREE.BufferGeometry[], THREE.BufferGeometry[]] {
  const petals: THREE.BufferGeometry[] = [], hearts: THREE.BufferGeometry[] = [];
  for (const [x, y, z, r] of spots) {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 + x * 7;
      petals.push(blob(r * 0.55, 1, 0.45, 1, x + Math.cos(a) * r * 0.62, y, z + Math.sin(a) * r * 0.62, 0));
    }
    hearts.push(blob(r * 0.42, 1, 0.8, 1, x, y + r * 0.12, z, 0));
  }
  return [petals, hearts];
}
/** Kussentjes mos: kleine bolle plukjes met facetjes (per plukje [x, y, z, grootte]), zoals mos dat op een steen groeit. */
const cushions = (spots: [number, number, number, number][]): THREE.BufferGeometry[] =>
  spots.map(([x, y, z, r]) => facets(new THREE.IcosahedronGeometry(r, 1)).scale(1.25, 0.5, 1).translate(x, y + r * 0.12, z));
/** Een varentje: `n` gebogen blaadjes uit één punt, schuin omhoog en naar buiten. */
const fernlet = (x: number, z: number, len: number, n = 6, turn = 0): THREE.BufferGeometry[] =>
  Array.from({ length: n }, (_, i) => blob(len / 2, 1, 0.16, 0.34, len * 0.45, 0, 0, 0).rotateZ(0.45 + (i % 2) * 0.25).rotateY(turn + (i / n) * Math.PI * 2).translate(x, 0.02, z));

// ------------------------------------------------------------ de steen (een kwart tegel)
const stoneLooks = once((): Part[][] => [
  // hoog en spits: een puntige steen met een kleintje ertegenaan en een kiezel aan zijn voet
  [[painted(
    [GREY, spits(0.03, 0.12, 0.38, -0.03, -0.02, -0.01, 5, 0.3, 0.1)],
    [LIGHT, spits(0.022, 0.075, 0.22, 0.095, -0.02, 0.06, 5, 1.1, -0.2)],
    [DARK, kei(0.1, 0.06, 0.09, -0.12, -0.012, 0.11, 0.7)],
  ), MATTE_MAT]],
  // plat en breed: een platte steen met een kleinere erop, als een opstapje
  [[painted(
    [GREY, plaat(0.17, 0.2, 0.075, 0, -0.015, 0, 6, 0.4, 0.85)],
    [PALE, plaat(0.1, 0.125, 0.05, 0.035, 0.055, -0.02, 5, 1.3)],
    [DARK, kei(0.075, 0.05, 0.065, -0.15, -0.012, 0.12, 0.5)],
  ), MATTE_MAT]],
  // rond, met een kapje mos en een plukje gras
  [[painted(
    [LIGHT, knol(0.14, 1.1, 0.8, 0.95, 0, -0.02, 0, 0.3)],
    [GREY, knol(0.06, 1, 0.75, 1, 0.15, -0.012, 0.1, 1.2)],
    [MOSS, mossCap(0.14, 1.1, 0.8, 0.95, 0, -0.02, 0, 0.3)],
    [GRASS, ...tuft(-0.14, 0.07, 0.11), ...tuft(0.05, 0.15, 0.08)],
  ), MATTE_MAT]],
]);

// ------------------------------------------------------------ de kiezels (een kwart tegel)
const pebbleLooks = once((): Part[][] => [
  // een hoopje: kiezels op elkaar gestapeld
  [[painted(
    [PALE, ...[[-0.085, 0.02, 0], [0.065, -0.06, 1.3], [0.06, 0.08, 2.6], [-0.035, -0.1, 3.9], [-0.04, 0.11, 5.2]].map(([x, z, t]) => kei(0.11, 0.07, 0.1, x, -0.014, z, t))],
    [GREY, kei(0.105, 0.075, 0.095, -0.02, 0.035, 0.005, 0.6), kei(0.09, 0.065, 0.08, 0.04, 0.04, -0.04, 2.0)],
    [LIGHT, kei(0.08, 0.065, 0.07, 0.005, 0.095, -0.012, 1.1)],
  ), MATTE_MAT]],
  // plat en bont: platte ronde kiezels in allerlei kleuren, zoals op het strand
  [[painted(
    [0xe8e4dc, knol(0.062, 1.2, 0.42, 1, -0.095, -0.01, 0.055, 0.3)],
    [0xd2c3a5, knol(0.068, 1.1, 0.4, 0.9, 0.085, -0.01, -0.04, 1)],
    [GREY, knol(0.056, 1.2, 0.48, 1, -0.02, -0.01, -0.12, 2)],
    [DARK, knol(0.048, 1, 0.5, 1.2, 0.11, -0.01, 0.12, 0.5)],
    [0xc9a48c, knol(0.042, 1, 0.5, 1, -0.03, -0.01, 0.15, 1.5)],
  ), MATTE_MAT]],
  // met gras: een paar kiezels om een steentje met mos, en sprietjes gras
  [[painted(
    [GREY, kei(0.135, 0.09, 0.115, -0.05, -0.014, -0.025, 0.4)],
    [PALE, kei(0.085, 0.06, 0.08, 0.095, -0.012, 0.055, 1.6), kei(0.068, 0.05, 0.062, 0.01, -0.012, 0.14, 0.9), kei(0.06, 0.042, 0.055, 0.12, -0.012, -0.095, 2.4)],
    [MOSS, mossTop(0.135, 0.09, 0.115, -0.05, -0.014, -0.025, 0.4)],
    [GRASS, ...tuft(0.06, -0.13, 0.11), ...tuft(-0.15, 0.1, 0.09)],
  ), MATTE_MAT]],
]);

// ------------------------------------------------------------ de rots (een hele tegel)
const cragLooks = once((): Part[][] => {
  const [petals, hearts] = flowers([[0.08, 0.025, 0.37, 0.05], [-0.42, 0.025, 0.08, 0.045]]);
  return [
    // hoog en spits: een rotspunt met twee kleinere ernaast, en keien aan de voet
    [[painted(
      [GREY, spits(0.07, 0.3, 1.0, -0.06, -0.03, -0.05, 6, 0.2, 0.05), kei(0.12, 0.1, 0.11, 0.18, -0.02, -0.4, 1.3)],
      [LIGHT, spits(0.05, 0.18, 0.6, 0.22, -0.03, 0.14, 5, 1.0, -0.14)],
      [DARK, spits(0.035, 0.13, 0.4, -0.29, -0.02, 0.17, 5, 2.1, 0.16), kei(0.26, 0.2, 0.24, 0.12, -0.04, -0.25, 1.3)],
      [GREY, kei(0.18, 0.14, 0.16, -0.31, -0.03, -0.2, 0.4)],
      [PALE, kei(0.12, 0.09, 0.11, 0.33, -0.02, -0.06, 2.2), kei(0.09, 0.065, 0.08, 0.04, -0.012, 0.34, 0.9)],
    ), MATTE_MAT]],
    // plat en breed: platte lagen steen op elkaar, als een tafel, met een plukje mos bovenop
    [[painted(
      [DARK, plaat(0.42, 0.46, 0.15, 0, -0.03, 0, 7, 0.2, 0.9)],
      [GREY, plaat(0.32, 0.36, 0.14, 0.05, 0.12, -0.03, 6, 1.0, 0.92)],
      [LIGHT, plaat(0.2, 0.24, 0.12, -0.03, 0.26, 0.03, 7, 2.3)],
      [PALE, kei(0.15, 0.11, 0.13, 0.34, -0.02, 0.26, 0.6), kei(0.1, 0.07, 0.09, -0.37, -0.012, 0.24, 1.7)],
      [MOSS, blob(0.1, 1.3, 0.22, 1, 0.21, 0.262, -0.16, 0)],
      [GRASS, ...tuft(0.43, -0.1, 0.12), ...tuft(-0.2, -0.4, 0.1)],
    ), MATTE_MAT]],
    // rond en groen: grote ronde keien met mos, gras en een paar bloempjes
    [[painted(
      [GREY, knol(0.3, 1.05, 0.92, 0.9, -0.06, -0.05, -0.05, 0.4)],
      [LIGHT, knol(0.17, 1, 0.9, 1, 0.25, -0.03, 0.19, 1.1)],
      [DARK, knol(0.1, 1, 0.8, 1, -0.31, -0.02, 0.23, 2)],
      [MOSS, mossCap(0.3, 1.05, 0.92, 0.9, -0.06, -0.05, -0.05, 0.4, 0.5), mossCap(0.17, 1, 0.9, 1, 0.25, -0.03, 0.19, 1.1, 0.6)],
      [GRASS, ...tuft(0.4, -0.2, 0.14), ...tuft(-0.4, -0.12, 0.12), ...tuft(-0.06, 0.38, 0.13), ...tuft(0.42, 0.38, 0.1)],
      [WHITE, ...petals],
      [YELLOW, ...hearts],
    ), MATTE_MAT]],
  ];
});

// ------------------------------------------------------------ de lavasteen (een kwart tegel)
/** Het gloeien van de gewone lavasteen: dezelfde oranje gloed in alle vormen. */
const lavaGlow = (): THREE.Material => lavaRockParts()[1][1];
/**
 * Een punt op het midden van zijvlak `k` van een zuil (zoals `spits`, maar nog in zijn eigen midden en niet gedraaid),
 * op hoogte `t` boven het midden van de zuil. `along`: zoveel opzij over het vlak, `out`: zoveel ervoor.
 */
function onSide(rTop: number, rBottom: number, h: number, sides: number, k: number, t: number, along = 0, out = 0): P3 {
  const a = ((k + 0.5) / sides) * Math.PI * 2, r = rBottom + (rTop - rBottom) * (t / h + 0.5), inner = r * Math.cos(Math.PI / sides) + out;
  return [Math.sin(a) * inner + Math.cos(a) * along, t, Math.cos(a) * inner - Math.sin(a) * along];
}
const lavaLooks = once((): Part[][] => {
  // hoog en spits: een donkere punt die bovenin gloeit als een vulkaantje, met gloeiende scheuren aan twee kanten
  const S = { rTop: 0.03, rBottom: 0.135, h: 0.42, sides: 5 };
  const side = (k: number, t: number, along = 0, out = 0): P3 => onSide(S.rTop, S.rBottom, S.h, S.sides, k, t, along, out);
  const put = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(0.15).rotateZ(0.08).translate(-0.01, S.h / 2 - 0.02, 0);
  /** Een scheur over zijvlak `k`: van punt naar punt, steeds een stukje opzij (per punt [hoogte, opzij]). */
  const crack = (k: number, pts: [number, number][]): THREE.BufferGeometry[] =>
    pts.slice(1).map(([t, along], i) => put(rod(0.011, side(k, pts[i][0], pts[i][1]), side(k, t, along), 4)));
  const spike: Part[] = [
    [painted(
      [LAVA, put(facets(new THREE.CylinderGeometry(S.rTop, S.rBottom, S.h, S.sides)))],
      [LAVA_D, kei(0.12, 0.08, 0.1, 0.14, -0.014, 0.1, 1.2), kei(0.09, 0.06, 0.08, -0.15, -0.012, 0.08, 0.3)],
      [LAVA_HOLE, ...[side(1, -0.07), side(4, 0.05), side(1, 0.07), side(3, -0.14), side(4, -0.09)].map(p => put(dot(0.019, ...p)))],
    ), MATTE_MAT],
    [merge([
      ...crack(0, [[-0.2, 0], [-0.1, 0.016], [0, -0.012], [0.09, 0.007], [0.16, -0.002]]),
      ...crack(2, [[-0.2, 0.012], [-0.09, -0.014], [0.02, 0.009]]),
      put(dot(0.027, 0, S.h / 2 - 0.004, 0)),
    ]), lavaGlow()],
  ];
  // plat en breed: een korst gestolde lava met gloeiende naden erover
  const slab: Part[] = [
    [painted(
      [LAVA, plaat(0.19, 0.22, 0.07, 0, -0.01, 0, 7, 0.3, 0.9)],
      [LAVA_D, kei(0.09, 0.05, 0.08, -0.08, 0.045, -0.065, 0.5), kei(0.075, 0.045, 0.065, 0.09, 0.045, 0.065, 1.4), kei(0.06, 0.04, 0.05, 0.11, 0.045, -0.09, 2.2)],
      [LAVA_HOLE, dot(0.018, -0.13, 0.06, 0.065), dot(0.016, 0.0, 0.06, -0.14), dot(0.015, -0.045, 0.06, 0.13)],
    ), MATTE_MAT],
    [merge([
      rod(0.013, [-0.18, 0.06, 0.0], [-0.02, 0.06, 0.0]), rod(0.013, [-0.02, 0.06, 0.0], [0.055, 0.06, -0.145]), rod(0.011, [-0.02, 0.06, 0.0], [0.035, 0.06, 0.155]),
      rod(0.01, [0.055, 0.06, -0.145], [0.17, 0.06, -0.025]),
    ]), lavaGlow()],
  ];
  // een groepje: drie lavakeien met gloeiende lava ertussen
  const group: Part[] = [
    [painted(
      [LAVA, kei(0.17, 0.14, 0.155, -0.055, -0.014, -0.055, 0.4), kei(0.13, 0.115, 0.12, 0.1, -0.014, 0.045, 1.5)],
      [LAVA_D, kei(0.1, 0.09, 0.095, -0.075, -0.014, 0.115, 2.4)],
      [LAVA_HOLE, dot(0.017, -0.11, 0.075, -0.01), dot(0.015, 0.13, 0.08, 0.03), dot(0.014, 0.07, 0.065, 0.1)],
    ), MATTE_MAT],
    [merge([
      blob(0.044, 1.2, 0.35, 1, 0.03, 0.004, -0.005, 0), blob(0.036, 1, 0.35, 1.2, 0.005, 0.004, 0.11, 0), blob(0.03, 1, 0.35, 1, 0.1, 0.004, -0.085, 0),
      dot(0.017, -0.05, 0.124, -0.05), dot(0.014, 0.1, 0.098, 0.045),
    ]), lavaGlow()],
  ];
  return [spike, slab, group];
});

// ------------------------------------------------------------ de kei (een versiering uit Park)
const boulderLooks = once((): Part[][] => {
  const [daisies, daisyHearts] = flowers([[-0.18, 0.06, 0.24, 0.04], [0.27, 0.06, 0.02, 0.035]]);
  const [cups, cupHearts] = flowers([[0.12, 0.05, 0.28, 0.04], [-0.3, 0.05, -0.22, 0.035], [0.34, 0.05, 0.02, 0.03]]);
  // het lieveheersbeestje zit boven op het stapeltje: dan zie je het van elke kant
  const bug = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(0.7).translate(-0.01, 0.47, 0.0);
  return [
    // een staande kei: hoog, met mos op zijn schouder, en gras en madeliefjes aan zijn voet
    [[painted(
      [GREY, kei(0.26, 0.6, 0.22, -0.04, -0.04, -0.03, 0.4, 0.07)],
      [LIGHT, kei(0.16, 0.12, 0.14, 0.2, -0.02, 0.12, 1.2)],
      [DARK, kei(0.1, 0.07, 0.09, -0.24, -0.012, 0.15, 2.0)],
      [MOSS, mossTop(0.26, 0.6, 0.22, -0.04, -0.04, -0.03, 0.4, 0.07, 0.7, 0.06)],
      [GRASS, ...tuft(0.28, -0.1, 0.14), ...tuft(-0.3, -0.12, 0.12), ...tuft(0.06, 0.24, 0.1)],
      [WHITE, ...daisies],
      [YELLOW, ...daisyHearts],
    ), MATTE_MAT]],
    // een zitkei: plat en breed (bovenop kun je zitten), met een kleinere met mos ernaast en gele boterbloempjes ertussen
    [[painted(
      [GREY, knol(0.26, 1.25, 0.42, 1, -0.04, -0.03, -0.02, 0.3)],
      [LIGHT, knol(0.13, 1.1, 0.55, 1, 0.25, -0.02, 0.16, 1)],
      [MOSS, mossCap(0.13, 1.1, 0.55, 1, 0.25, -0.02, 0.16, 1, 0.45), ...cushions([[-0.3, 0.035, 0.12, 0.05], [-0.26, 0.03, 0.19, 0.035]])],
      [GRASS_D, ...tuft(0.3, -0.12, 0.12), ...tuft(-0.36, 0.14, 0.1)],
      [YELLOW, ...cups],
      [0xf08a24, ...cupHearts],
    ), MATTE_MAT]],
    // een stapeltje: drie ronde keien op elkaar (een steenmannetje), met een lieveheersbeestje erop
    [[painted(
      [GREY, knol(0.2, 1.15, 0.6, 1.05, 0, -0.03, 0, 0.2)],
      [LIGHT, knol(0.14, 1.1, 0.65, 1, 0.02, 0.19, -0.01, 1.0)],
      [PALE, knol(0.085, 1, 0.75, 1, -0.01, 0.355, 0.0, 2.0)],
      [MOSS, ...cushions([[0.2, 0.0, -0.14, 0.055], [0.13, 0.0, -0.2, 0.04], [-0.24, 0.0, 0.06, 0.045]])],
      [GRASS, ...tuft(0.26, 0.08, 0.13), ...tuft(-0.22, -0.16, 0.11), ...tuft(-0.12, 0.24, 0.09)],
      [0xe0453a, bug(blob(0.032, 1, 0.55, 1.2, 0, 0.004, 0, 1))],
      [0x22201c, ...[[0, 0.006, 0.036, 0.016], [-0.014, 0.022, -0.004, 0.008], [0.015, 0.02, 0.01, 0.008], [0, 0.023, -0.018, 0.007]].map(([x, y, z, r]) => bug(dot(r, x, y, z)))],
    ), MATTE_MAT]],
  ];
});

// ------------------------------------------------------------ de rotsen om op te klimmen (een speeltje, een hele tegel)
// Onderdeel 0 is de onderste kei met wat erbij hoort, onderdeel 1 de bovenste kei (die wiebelt als er een dier op
// stapt), onderdeel 2 een kei ernaast. De onderste is SLOPE.step hoog, de bovenste houdt op op TOY_LIFT.rocks.
/** Het midden van de bovenste kei: hetzelfde punt als ROCK_TIP in view.ts (daar wiebelt hij om). */
const TIP = { x: -0.06, z: -0.04 };
const rocksLooks = once((): Part[][] => {
  const step = SLOPE.step, top = TOY_LIFT.rocks ?? 0.3;
  const upper = (r: number, sides: number, turn: number, deep = 1): THREE.BufferGeometry => plaat(r - 0.05, r, top - step, TIP.x, step, TIP.z, sides, turn, deep, 0.01);
  return [
    // met mos: kussentjes mos op de onderste kei en op de kei ernaast, en gras eromheen
    [
      [painted(
        [GREY, plaat(0.42, 0.47, step, 0, 0, 0, 8, 0.1, 0.88, 0.01)],
        [LIGHT, kei(0.26, 0.2, 0.24, -0.34, -0.03, 0.26, 0.9)],
        [DARK, kei(0.14, 0.1, 0.13, 0.38, -0.02, 0.24, 2.2)],
        [MOSS, ...cushions([[0.3, step, -0.12, 0.055], [0.25, step, -0.2, 0.045], [0.33, step, -0.04, 0.035], [0.02, step, 0.32, 0.045], [-0.06, step, 0.33, 0.035]]), mossTop(0.26, 0.2, 0.24, -0.34, -0.03, 0.26, 0.9, 0, 0.5)],
        [GRASS, ...tuft(0.42, -0.08, 0.12), ...tuft(0.06, 0.42, 0.1), ...tuft(-0.14, -0.43, 0.12)],
      ), MATTE_MAT],
      [painted([PALE, upper(0.32, 7, 0.4)]), MATTE_MAT],
      [painted([LIGHT, kei(0.2, 0.16, 0.18, 0.31, -0.03, -0.31, 1.7)]), MATTE_MAT],
    ],
    // met een trapje: warm grijs, een lage opstap voor en een stapeltje van twee keien opzij
    [
      [painted(
        [WARM, plaat(0.42, 0.47, step, 0, 0, 0, 6, 0.6, 0.86, 0.01)],
        [WARM_L, plaat(0.11, 0.135, 0.07, 0.25, -0.005, 0.31, 5, 0.2)],
        [WARM_D, kei(0.12, 0.09, 0.11, -0.41, -0.02, 0.1, 1.1), kei(0.09, 0.07, 0.08, -0.29, -0.012, -0.34, 2.3), kei(0.075, 0.05, 0.065, 0.42, -0.012, -0.12, 0.4)],
        [DRY, ...tuft(0.44, 0.1, 0.11), ...tuft(-0.08, 0.43, 0.1)],
      ), MATTE_MAT],
      [painted([WARM_L, upper(0.33, 6, 1.4, 0.95)]), MATTE_MAT],
      [painted([WARM, kei(0.17, 0.13, 0.16, -0.35, -0.02, 0.3, 0.6)], [WARM_L, kei(0.11, 0.09, 0.1, -0.345, 0.095, 0.29, 1.9)]), MATTE_MAT],
    ],
    // donker, met lichte kiezels rondom
    [
      [painted(
        [SLATE, plaat(0.42, 0.47, step, 0, 0, 0, 7, 1.2, 0.86, 0.01)],
        [DARK, kei(0.24, 0.2, 0.22, 0.32, -0.03, 0.27, 0.3)],
        [PALE, ...[[0.44, -0.02], [0.2, 0.42], [-0.1, 0.44], [-0.44, 0.12], [-0.43, -0.18], [0.04, -0.44], [0.35, -0.3]].map(([x, z], i) => kei(0.075, 0.045, 0.065, x, -0.012, z, i * 1.7))],
      ), MATTE_MAT],
      [painted([DARK, upper(0.33, 7, 2.0)], [PALE, ...[[0.06, 0.02], [-0.08, 0.1], [0.12, -0.12], [-0.13, -0.08]].map(([x, z]) => dot(0.012, TIP.x + x, top - 0.008, TIP.z + z))]), MATTE_MAT],
      [painted([SLATE, kei(0.18, 0.16, 0.16, -0.33, -0.03, -0.3, 2.4)]), MATTE_MAT],
    ],
  ];
});

// ------------------------------------------------------------ de rots om op te slapen (een slaapplek, een hele tegel)
// Twee platte lagen: de onderste is 0,12 hoog, de bovenste houdt op op 0,22 (daar liggen de dieren, zie BED_SLOTS in
// beds.ts). Eromheen verschilt het: keien, mos, varens, en de kleur van de steen.
const rockBedLooks = once((): Part[][] => {
  const [cups, cupHearts] = flowers([[-0.3, 0.05, -0.42, 0.04], [0.24, 0.05, 0.44, 0.035]]);
  return [
    // rond, met een deken van mos en een varentje achteraan
    [[painted(
      [GREY, plaat(0.44, 0.49, 0.12, 0, 0, 0, 10, 0.1, 0.93, 0.01)],
      [LIGHT, plaat(0.36, 0.41, 0.1, 0.01, 0.12, -0.01, 10, 0.4, 0.9, 0.02)],
      [DARK, kei(0.18, 0.14, 0.16, -0.39, -0.03, -0.34, 0.8), kei(0.12, 0.09, 0.11, 0.42, -0.02, -0.28, 1.9)],
      [MOSS, blob(0.16, 1.2, 0.07, 0.85, -0.1, 0.222, -0.17, 1), blob(0.09, 1.3, 0.12, 1, 0.3, 0.12, 0.25, 0)],
      [MOSS_D, blob(0.06, 1.2, 0.12, 1, 0.12, 0.222, -0.24, 0)],
      [GRASS_D, ...fernlet(0.33, -0.33, 0.19, 7, 0.3)],
      [GRASS, ...tuft(-0.44, 0.16, 0.1), ...tuft(0.12, 0.45, 0.09)],
    ), MATTE_MAT]],
    // hoekig, met een grote kei achter in de hoek en kiezels voor
    [[painted(
      [GREY, plaat(0.44, 0.49, 0.12, 0, 0, 0, 6, 0, 0.96, 0.01)],
      [LIGHT, plaat(0.36, 0.41, 0.1, 0.01, 0.12, -0.01, 6, 0.5, 0.9, 0.02)],
      [DARK, kei(0.26, 0.28, 0.22, -0.35, -0.03, -0.35, 0.7, 0.05)],
      [GREY, kei(0.14, 0.11, 0.12, -0.13, -0.02, -0.44, 1.6)],
      [MOSS, mossTop(0.26, 0.28, 0.22, -0.35, -0.03, -0.35, 0.7, 0.05, 0.6)],
      [PALE, ...[[0.12, 0.46], [-0.18, 0.45], [0.46, 0.08], [-0.46, 0.02]].map(([x, z], i) => kei(0.07, 0.045, 0.06, x, -0.012, z, i * 1.9))],
      [GRASS, ...tuft(0.44, -0.24, 0.11), ...tuft(-0.44, -0.12, 0.1)],
    ), MATTE_MAT]],
    // zandsteen in lagen: warme kleuren met een donker randje tussen de lagen, droog gras en gele bloempjes
    [[painted(
      [WARM, plaat(0.44, 0.49, 0.12, 0, 0, 0, 8, 0.4, 0.96, 0.01)],
      [WARM_D, plaat(0.4, 0.43, 0.014, 0.005, 0.114, -0.005, 8, 0.7, 0.91)],
      [WARM_L, plaat(0.36, 0.41, 0.1, 0.01, 0.12, -0.01, 8, 0.9, 0.9, 0.02)],
      [WARM_D, kei(0.17, 0.13, 0.15, 0.38, -0.03, -0.35, 0.4), kei(0.12, 0.09, 0.11, -0.42, -0.02, -0.3, 1.2)],
      [DRY, ...tuft(-0.42, 0.2, 0.12), ...tuft(0.43, 0.12, 0.1), ...tuft(-0.1, -0.43, 0.11)],
      [YELLOW, ...cups],
      [0xf08a24, ...cupHearts],
    ), MATTE_MAT]],
  ];
});

/** De andere vormen per soort rots: vorm 1, 2 en 3 (vorm 0 is de gewone uit view.ts). */
const LOOKS: Record<RockKind, () => Part[][]> = {
  stone: stoneLooks, pebbles: pebbleLooks, crag: cragLooks, lavarock: lavaLooks, boulder: boulderLooks, rocks: rocksLooks, rock: rockBedLooks,
};

/** De onderdelen van vorm `look` van deze rots; null voor de gewone vorm (vorm 0, die staat in view.ts). */
export function rockParts(kind: RockKind, look: number): Part[] | null {
  return look > 0 ? LOOKS[kind]()[look - 1] ?? null : null;
}

/**
 * Geeft een gebouwd model de onderdelen van een andere vorm, in dezelfde volgorde (onderdeel 1 van de rotsen blijft
 * de bovenste kei die wiebelt). `mat`: één materiaal voor alles (het doorzichtige voorbeeld). Wat de vorm niet heeft,
 * gaat uit.
 */
export function dressRock(group: THREE.Object3D, parts: Part[], mat?: THREE.Material): void {
  parts.forEach(([geo, m, shadow = true], i) => {
    let mesh = group.children[i] as THREE.Mesh | undefined;
    if (!mesh) {
      mesh = new THREE.Mesh();
      mesh.renderOrder = group.children[0]?.renderOrder ?? 0;
      group.add(mesh);
    }
    mesh.geometry = geo;
    mesh.material = mat ?? m;
    mesh.castShadow = !mat && shadow;
    mesh.receiveShadow = !mat && !shadow;
    mesh.visible = true;
  });
  for (let i = parts.length; i < group.children.length; i++) group.children[i].visible = false;
}

/**
 * Een rots heeft meer vormen (zie rocks.ts): geeft dit model de vorm die hoort bij zijn midden (gx, gy, in tegels)
 * en zijn kwartslagen. `classic`: de onderdelen van de gewone vorm. Een echt model krijgt zijn vorm één keer, met de
 * schaduw in de kleuren; het voorbeeld (`mat`: doorzichtig) wisselt mee met waar je wijst en hoe vaak je draait.
 * Voor iets wat geen rots is, gebeurt er niets.
 */
export function varyRock(group: THREE.Object3D, kind: string, gx: number, gy: number, rot: number, classic: Part[], mat?: THREE.Material): void {
  if (!isRock(kind)) return;
  const parts = rockParts(kind, rockLook(kind, gx, gy, rot));
  if (!parts && !mat) return;
  dressRock(group, parts ?? classic, mat);
  if (!mat) shadeGroup(group);
}

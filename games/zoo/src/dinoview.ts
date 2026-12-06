// De modellen van Dinoland: het stroomhek met de stroomkast, varens als voer, het varenbed, de keienbal, het nest met
// dino-eieren, het reuzenbot, en de oerplanten (paardenstaart, palmvaren en lavasteen). view.ts gebruikt ze.
// Let op: view.ts laadt dit bestand en dit bestand gebruikt de vormhulpjes van view.ts. Daarom maakt niets hier iets
// zodra het bestand geladen wordt: alles gebeurt pas in een functie, als view.ts er zelf al klaar voor is.
import * as THREE from 'three';
import { MATTE_MAT, PAINT_MAT, ball, blob, boxAt, dot, merge, painted, rod, tube } from './view';

/** Een onderdeel van een bouwsel: vorm, materiaal en of het een schaduw geeft (net als `Part` in view.ts). */
type Part = [THREE.BufferGeometry, THREE.Material, boolean?];
type P3 = [number, number, number];

const FERN = 0x5fa544, FERN_D = 0x3f7f3a, FERN_L = 0x86c95c;

/** Eén keer maken, daarna steeds hetzelfde teruggeven. */
function once<T>(make: () => T): () => T {
  let made: T | undefined;
  return () => (made ??= make());
}

/**
 * Een varenblad: een gebogen steel van `from` in de richting `turn` (om de staande as), `len` lang, die `lift` omhoog
 * gaat en aan het eind weer wat zakt, met blaadjes aan twee kanten die naar de punt toe kleiner worden.
 */
function fernFrond(from: P3, turn: number, len: number, lift: number, color: number, leaf = color): [number, ...THREE.BufferGeometry[]][] {
  const pts: P3[] = [], n = 6;
  for (let i = 0; i <= n; i++) {
    const s = i / n, r = len * s, y = from[1] + Math.sin(s * Math.PI * 0.85) * lift;
    pts.push([from[0] + Math.sin(turn) * r, y, from[2] + Math.cos(turn) * r]);
  }
  const stem: THREE.BufferGeometry[] = [], leaves: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) stem.push(rod(0.012 * (1 - i / n) + 0.004, pts[i], pts[i + 1], 4));
  for (let i = 1; i < n; i++) {
    const [x, y, z] = pts[i], w = 0.07 * (1.1 - i / n) * (len / 0.4);
    for (const side of [-1, 1])
      leaves.push(blob(w, 1, 0.22, 0.42, 0, 0, 0, 0).rotateY(turn + side * 1.05).translate(x + Math.cos(turn) * side * w * 0.6, y, z - Math.sin(turn) * side * w * 0.6));
  }
  return [[color, ...stem], [leaf, ...leaves]];
}

// ------------------------------------------------------------ voer, bed en speelgoed
/** Varens als voer: een bosje bladeren met een touwtje erom, liggend langs z (zoals de andere stukjes voer). */
export const fernFood = once((): THREE.BufferGeometry =>
  painted(
    ...fernFrond([0, 0, -0.14], 0, 0.3, 0.03, FERN_D, FERN),
    ...fernFrond([0.03, 0.01, -0.14], 0.25, 0.26, 0.05, FERN_D, FERN_L),
    ...fernFrond([-0.03, 0.01, -0.14], -0.25, 0.25, 0.04, FERN_D, FERN),
    [0xb5562b, tube(0.03, 0.03, 0.025, 0, 0.012, -0.08).rotateX(Math.PI / 2)],
  ));

/** Het varenbed: een ondiepe kuil in de grond met een krans van grote varenbladeren en een zacht mosbedje. */
export const fernBedParts = once((): Part[] => {
  const fronds: [number, ...THREE.BufferGeometry[]][] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.2, r = 0.2;
    fronds.push(...fernFrond([Math.sin(a) * r, 0.05, Math.cos(a) * r], a, 0.28 + (i % 3) * 0.04, 0.06 + (i % 2) * 0.03, FERN_D, i % 2 ? FERN : FERN_L));
  }
  return [
    [painted([0x7a5a34, tube(0.44, 0.47, 0.05, 0, 0.025, 0)], [0x6b4a2a, tube(0.3, 0.3, 0.012, 0, 0.055, 0)]), MATTE_MAT, false],
    [painted(...fronds), PAINT_MAT],
    [painted([0x9fcf6a, blob(0.24, 1, 0.18, 1, 0, 0.06, 0, 1)], [0x7fb84f, blob(0.12, 1, 0.2, 0.8, 0.08, 0.075, -0.05, 0)]), MATTE_MAT, false],
  ];
});

/** De keienbal: een grote ronde kei met donkere vlekken en een plukje mos (hij ligt los en rolt). */
export const stoneBallParts = once((): Part[] => [
  [painted(
    [0x9aa0a8, new THREE.IcosahedronGeometry(0.24, 2)],
    [0x7d838b, ...[[0.1, 0.17, 0.1], [-0.15, 0.06, 0.15], [0.05, -0.12, -0.19], [-0.12, 0.14, -0.13], [0.2, -0.05, -0.06]].map(([x, y, z]) => blob(0.06, 1, 1, 0.45, 0, 0, 0, 0).lookAt(new THREE.Vector3(x, y, z)).translate(x, y, z))],
    [FERN, blob(0.09, 1.1, 0.4, 0.9, -0.04, 0.215, 0.05, 0)],
  ), MATTE_MAT],
]);

/** Het reuzenbot: een dikke witte schacht met twee knobbels aan elk eind, liggend langs x (hij ligt los en rolt). */
export const boneParts = once((): Part[] => [
  [painted(
    [0xf7f0dc, new THREE.CylinderGeometry(0.055, 0.055, 0.5, 10).rotateZ(Math.PI / 2), ...[[-0.27, 0.05], [-0.27, -0.05], [0.27, 0.05], [0.27, -0.05]].map(([x, z]) => ball(0.075, x, 0, z))],
    [0xe3d3ac, tube(0.06, 0.06, 0.04, -0.18, 0, 0).rotateZ(Math.PI / 2), tube(0.06, 0.06, 0.04, 0.18, 0, 0).rotateZ(Math.PI / 2)],
  ), PAINT_MAT],
]);

/** Het nest met drie grote gespikkelde dino-eieren: het nest staat vast, de eieren wiebelen als een dino erbij is (zie poseDinoToy). */
export const eggsParts = once((): Part[] => {
  const twigs: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 0.8, b = a + 0.6;
    twigs.push(rod(0.016, [Math.cos(a) * 0.3, 0.09, Math.sin(a) * 0.3], [Math.cos(b) * 0.42, 0.12 + (i % 3) * 0.02, Math.sin(b) * 0.42], 4));
  }
  const egg = (x: number, z: number, r: number, tilt: number): THREE.BufferGeometry => new THREE.IcosahedronGeometry(r, 1).scale(0.8, 1.05, 0.8).rotateZ(tilt).translate(x, 0.07 + r, z);
  const spots = (x: number, z: number, r: number): THREE.BufferGeometry[] =>
    [[0.5, 0.6, 0.62], [-0.55, 0.9, 0.4], [0.1, 1.3, -0.7], [-0.3, 0.4, -0.75]].map(([dx, dy, dz]) => dot(r * 0.16, x + dx * r * 0.78, 0.07 + r * (0.2 + dy * 0.7), z + dz * r * 0.78));
  return [
    [painted(
      [0x9c7238, new THREE.TorusGeometry(0.3, 0.09, 5, 12).rotateX(Math.PI / 2).scale(1, 0.8, 1).translate(0, 0.08, 0)],
      [0x7d5527, ...twigs],
      [0xc9a26a, tube(0.27, 0.27, 0.04, 0, 0.04, 0)],
    ), MATTE_MAT],
    [painted(
      [0xf7f0dc, egg(-0.11, 0.05, 0.11, 0.25)],
      [0xbfe6d0, egg(0.11, 0.07, 0.11, -0.2)],
      [0xf6e2b0, egg(0, -0.1, 0.12, 0.05)],
      [0xc9a26a, ...spots(-0.11, 0.05, 0.11)],
      [0x5fa57a, ...spots(0.11, 0.07, 0.11)],
      [0xe08a4a, ...spots(0, -0.1, 0.12)],
    ), PAINT_MAT],
  ];
});

/**
 * Het nest met eieren beweegt als een dino ermee speelt: de eieren wiebelen om de beurt, alsof er iets in zit dat
 * eruit wil. Geeft true als dit speelgoed hier wordt bewogen (`u`: tellen sinds het spelen begon, -1: in rust).
 */
export function poseDinoToy(group: THREE.Object3D, kind: string, u: number): boolean {
  if (kind !== 'eggs') return false;
  const eggs = group.children[1];
  if (!eggs) return true;
  if (u < 0) {
    eggs.rotation.set(0, 0, 0);
    eggs.position.set(0, 0, 0);
    return true;
  }
  const k = Math.min(1, u / 0.4);
  eggs.rotation.z = Math.sin(u * 13) * 0.07 * k;
  eggs.rotation.x = Math.sin(u * 9 + 1) * 0.05 * k;
  eggs.position.y = Math.max(0, Math.sin(u * 6)) * 0.02 * k;
  return true;
}

// ------------------------------------------------------------ oerplanten
/** Paardenstaart: een bosje groene stengels met ringetjes van naaldjes en een bruin aartje bovenop (een kwart tegel). */
export const horsetailParts = once((): Part[] => {
  const stems: THREE.BufferGeometry[] = [], whorls: THREE.BufferGeometry[] = [], tips: THREE.BufferGeometry[] = [];
  for (const [x, z, h, lean] of [[-0.06, 0.02, 0.36, 0.12], [0.05, -0.04, 0.42, -0.08], [0.02, 0.07, 0.3, 0.05], [-0.02, -0.08, 0.26, -0.15], [0.09, 0.06, 0.22, 0.2]]) {
    const top: P3 = [x + lean * h, h, z + lean * 0.4 * h];
    stems.push(rod(0.012, [x, 0, z], top, 5, 0.009));
    for (let k = 1; k <= 4; k++) {
      const s = k / 5, cx = x + (top[0] - x) * s, cy = h * s, cz = z + (top[2] - z) * s;
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI * 2 + k;
        whorls.push(rod(0.004, [cx, cy, cz], [cx + Math.cos(a) * 0.05 * (1.1 - s), cy - 0.02, cz + Math.sin(a) * 0.05 * (1.1 - s)], 3));
      }
    }
    tips.push(blob(0.016, 1, 2.2, 1, top[0], top[1] + 0.02, top[2], 0));
  }
  return [[painted([FERN_D, ...stems], [FERN, ...whorls], [0xa8743f, ...tips]), PAINT_MAT]];
});

/** Een palmvaren: een korte dikke stam met ruitjes en een kroon van grote, gebogen varenbladeren (een hele tegel). */
export const cycadParts = once((): Part[] => {
  const crown: [number, ...THREE.BufferGeometry[]][] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    crown.push(...fernFrond([0, 0.74, 0], a, 0.58 + (i % 3) * 0.07, 0.24 + (i % 2) * 0.08, FERN_D, i % 3 === 0 ? FERN_L : FERN));
  }
  // vier bladeren die rechtop staan, in het midden
  for (let i = 0; i < 4; i++) crown.push(...fernFrond([0, 0.76, 0], i * 1.6 + 0.4, 0.3, 0.3, FERN_D, FERN_L));
  return [
    [painted(
      [0x7f5a38, tube(0.14, 0.19, 0.74, 0, 0.37, 0)],
      [0x5f4126, ...[0.1, 0.22, 0.34, 0.46, 0.58, 0.68].map(y => tube(0.165 - y * 0.04, 0.165 - y * 0.04, 0.03, 0, y, 0))],
      [0x6b8f3a, blob(0.15, 1, 0.45, 1, 0, 0.74, 0, 1)],
    ), MATTE_MAT],
    [painted(...crown), PAINT_MAT],
  ];
});

/** Het gloeien in de scheurtjes van lavasteen: oranje en een beetje licht van zichzelf. */
const lavaGlow = once(() => new THREE.MeshStandardMaterial({ color: 0xff8c2a, emissive: 0xff5a10, emissiveIntensity: 0.9, roughness: 0.5 }));

/** Lavasteen: een donkere steen met gaatjes en gloeiende scheurtjes (een kwart tegel). */
export const lavaRockParts = once((): Part[] => [
  [painted(
    [0x5a4f4c, new THREE.DodecahedronGeometry(0.2, 0).scale(1.15, 0.8, 1).translate(0, 0.14, 0), new THREE.DodecahedronGeometry(0.1, 0).scale(1, 0.8, 1).translate(0.2, 0.07, 0.1)],
    [0x2a2220, ...[[0.08, 0.24, 0.1], [-0.13, 0.17, 0.08], [0.03, 0.21, -0.13], [-0.07, 0.11, 0.17]].map(([x, y, z]) => dot(0.03, x, y, z))],
  ), MATTE_MAT],
  [merge([rod(0.02, [-0.14, 0.19, 0.12], [0.0, 0.25, 0.04], 4), rod(0.02, [0.0, 0.25, 0.04], [0.13, 0.21, -0.08], 4), rod(0.016, [0.0, 0.25, 0.04], [0.04, 0.17, 0.18], 4)]), lavaGlow()],
]);

// ------------------------------------------------------------ het stroomhek en de stroomkast
/** Het stroomhek: hoe hoog de palen zijn, en op welke hoogte de draden lopen (in tegels). */
export const ELECTRIC_LOOK = { post: 1.2, wires: [0.28, 0.52, 0.76, 1.0], top: 1.1 };

/** Draden zonder stroom: grijs. Met stroom: ze gloeien zachtblauw en flikkeren een beetje (zie stepPower). */
const wireOff = once(() => new THREE.MeshStandardMaterial({ color: 0x5b616a, roughness: 0.5, metalness: 0.3 }));
const wireOn = once(() => new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x5fc8ff, emissiveIntensity: 0.8, roughness: 0.3 }));
/** De lampjes op de palen: groen met stroom, rood zonder. */
const lampOn = once(() => new THREE.MeshStandardMaterial({ color: 0x7dff8a, emissive: 0x2fd65a, emissiveIntensity: 1.1, roughness: 0.4 }));
const lampOff = once(() => new THREE.MeshStandardMaterial({ color: 0xe0584f, emissive: 0x9a1a10, emissiveIntensity: 0.35, roughness: 0.5 }));
/** De palen in hun gewone kleur (een andere kleur kies je met de kwast, zie FENCE_COLORS[10]). */
export const electricPostMat = once(() => new THREE.MeshStandardMaterial({ color: 0x5f6b73, roughness: 0.55, metalness: 0.25 }));

/** De palen van het stroomhek, op x = 0 en x = 1 (het hek loopt langs x, net als de andere hekken). */
const electricPosts = once((): THREE.BufferGeometry => merge([0, 1].map(x => boxAt(0.11, ELECTRIC_LOOK.post, 0.11, x, ELECTRIC_LOOK.post / 2, 0))));
/** Wat niet van kleur verandert: een betonnen voet, gele kapjes en witte isolatoren. */
const electricTrim = once((): THREE.BufferGeometry =>
  painted(
    [0xb7b2a8, boxAt(1.06, 0.08, 0.16, 0.5, 0.04, 0)],
    [0xffd23f, ...[0, 1].map(x => boxAt(0.15, 0.06, 0.15, x, ELECTRIC_LOOK.post + 0.03, 0))],
    [0xf7f4ec, ...[0, 1].flatMap(x => ELECTRIC_LOOK.wires.map(y => tube(0.035, 0.035, 0.05, x, y, 0)))],
  ));
/** Het waarschuwingsbord: een gele ruit met een donkere rand, met aan de voor- en achterkant een zwarte zigzag-bliksem. */
const electricSign = once((): THREE.BufferGeometry => {
  const bolt = (side: number): THREE.BufferGeometry[] => [
    boxAt(0.03, 0.09, 0.012, 0, 0.04, 0).rotateZ(-0.45).translate(0.52, 0.66, side * 0.022),
    boxAt(0.07, 0.025, 0.012, 0.5, 0.64, side * 0.022),
    boxAt(0.03, 0.09, 0.012, 0, -0.04, 0).rotateZ(-0.45).translate(0.48, 0.62, side * 0.022),
  ];
  return painted(
    [0x3a2a1a, boxAt(0.25, 0.25, 0.02, 0, 0, 0).rotateZ(Math.PI / 4).translate(0.5, 0.64, 0)],
    [0xffd23f, boxAt(0.21, 0.21, 0.034, 0, 0, 0).rotateZ(Math.PI / 4).translate(0.5, 0.64, 0)],
    [0x22201c, ...bolt(-1), ...bolt(1)],
  );
});
/** De draden: vier rechte en een draad met prikkels bovenlangs. */
const electricWires = once((): THREE.BufferGeometry => merge([
  ...ELECTRIC_LOOK.wires.map(y => new THREE.CylinderGeometry(0.012, 0.012, 1, 5).rotateZ(Math.PI / 2).translate(0.5, y, 0)),
  new THREE.CylinderGeometry(0.01, 0.01, 1, 5).rotateZ(Math.PI / 2).translate(0.5, ELECTRIC_LOOK.top, 0),
  ...[0.15, 0.35, 0.55, 0.75, 0.95].map(x => boxAt(0.012, 0.07, 0.012, 0, 0, 0).rotateX(0.7).translate(x, ELECTRIC_LOOK.top, 0)),
]));
/** De lampjes bovenop de palen. */
const electricLamps = once((): THREE.BufferGeometry => merge([0, 1].map(x => new THREE.SphereGeometry(0.045, 10, 6).translate(x, ELECTRIC_LOOK.post + 0.09, 0))));

/**
 * De stroomkast, aan de kant `side` van het hek (1 = +z, -1 = -z): een grijze kast op twee pootjes met een gele
 * bliksem op de deur, een dikke zwarte kabel naar de paal en een lampje bovenop.
 */
const powerBox = (side: number): THREE.BufferGeometry => {
  const z = side * 0.2, face = side * 0.296;
  return painted(
    [0x6b7178, boxAt(0.04, 0.2, 0.04, 0.36, 0.1, z), boxAt(0.04, 0.2, 0.04, 0.64, 0.1, z)],
    [0x9aa3ab, boxAt(0.38, 0.44, 0.18, 0.5, 0.42, z)],
    [0xb7c0c8, boxAt(0.32, 0.38, 0.012, 0.5, 0.42, face - side * 0.004)],
    [0x5f6b73, boxAt(0.42, 0.04, 0.22, 0.5, 0.66, z), boxAt(0.03, 0.08, 0.02, 0.62, 0.42, face + side * 0.004)],
    [0xffd23f, boxAt(0.06, 0.16, 0.014, 0, 0, 0).rotateZ(0.35).translate(0.49, 0.45, face + side * 0.004), boxAt(0.12, 0.04, 0.014, 0.5, 0.42, face + side * 0.004)],
    [0x22201c, rod(0.025, [0.31, 0.5, z], [0.05, 0.5, side * 0.06], 6), rod(0.025, [0.5, 0.2, z], [0.5, 0.02, side * 0.3], 6)],
  );
};
const powerBoxLamp = (side: number): THREE.BufferGeometry => new THREE.SphereGeometry(0.05, 10, 6).translate(0.5, 0.71, side * 0.2);

/**
 * Een stuk stroomhek als groepje: de palen (in de kleur van `post`), de voet, de draden en de lampjes, en met `sign` een
 * geel waarschuwingsbord (om het andere stuk, anders wordt het te druk). Met `box` (1 of -1) hangt er een stroomkast
 * aan die kant. `powered`: staat er stroom op? Dan gloeien de draden en zijn de lampjes groen.
 */
export function electricFence(post: THREE.Material, powered: boolean, box: 0 | 1 | -1, sign = true): THREE.Group {
  const group = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, shadow = true): void => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = shadow;
    group.add(mesh);
  };
  add(electricPosts(), post);
  add(electricTrim(), PAINT_MAT);
  if (sign && !box) add(electricSign(), PAINT_MAT);
  add(electricWires(), powered ? wireOn() : wireOff(), false);
  add(electricLamps(), powered ? lampOn() : lampOff(), false);
  if (box) {
    add(powerBox(box), PAINT_MAT);
    add(powerBoxLamp(box), powered ? lampOn() : lampOff(), false);
  }
  group.userData.power = powered;
  return group;
}

/** Het voorbeeld van het stroomhek en van de stroomkast (één vorm, voor het doorzichtige voorbeeldmateriaal). */
export const electricGhost = once((): THREE.BufferGeometry => merge([electricPosts(), electricWires(), electricLamps(), boxAt(1.06, 0.08, 0.16, 0.5, 0.04, 0)]));
export const powerBoxGhost = once((): THREE.BufferGeometry => {
  // (het voorbeeld heeft één kleur: de kleuren van de kast doen niet mee)
  const box = powerBox(1);
  box.deleteAttribute('color');
  return merge([electricGhost(), box]);
});

/**
 * Elk beeldje: de draden met stroom gloeien zacht op en neer en flikkeren af en toe, en de lampjes knipperen
 * rustig. `t`: de klok van het beeld, in tellen.
 */
export function stepPower(t: number): void {
  const flicker = Math.sin(t * 31) > 0.93 ? 0.6 : 0;
  wireOn().emissiveIntensity = 0.55 + 0.3 * Math.sin(t * 6) + flicker;
  lampOn().emissiveIntensity = 0.8 + 0.5 * Math.max(0, Math.sin(t * 3));
}

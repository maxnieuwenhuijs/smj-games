// De spullen bij het spelen met een dier in de loopstand (zie animalplay.ts): de bal, de grote strandbal, het takje,
// het touw, je eigen hand met de borstel of de kriebelveer, en de trommel. Alles is in code gebouwd met de
// vormhulpjes uit view.ts, in de kleuren van het spel. Elk ding is één onderdeel (of een paar, als er iets los aan
// beweegt), en de vormen worden één keer gemaakt en daarna gedeeld.
import * as THREE from 'three';
import { MATTE_MAT, PAINT_MAT, ball, blob, boxAt, merge, paint, painted, pipe, rod, roundBox, tube, turned } from './view';

const RED = 0xe0584f, YELLOW = 0xffd23f, BLUE = 0x4a90e2, CREAM = 0xf7f4ec, GOLD = 0xf2b632;
const BARK = 0x8a5a2e, BARK_DARK = 0x6e4524, WOOD = 0xd9b98a, LEAF = 0x6cc04a;
const ROPE = 0xf3d9a4, ROPE_DARK = 0xcf9a55;
const SKIN = 0xf2c49b, SKIN_DARK = 0xdba27a, NAIL = 0xfbe2d0, SLEEVE = 0x4a90e2, SLEEVE_DARK = 0x3a78c4;

/** Speelgoed van rubber en plastic glimt: je ziet de zon erin. */
const SHINY_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 });

/** Hoe groot elk ding is (de straal van een bal, de halve dikte van de stok): zo hoog ligt het midden boven de grond. */
export const TOY_REST = { ball: 0.085, push: 0.16, stick: 0.03 } as const;
export type TossKind = keyof typeof TOY_REST;

/** Een cilinder langs x (een kopse kant van hout, een ring om een tak). */
const along = (r: number, len: number, x: number, y: number, z: number, sides = 8): THREE.BufferGeometry =>
  new THREE.CylinderGeometry(r, r, len, sides).rotateZ(Math.PI / 2).translate(x, y, z);

/** De twaalf hoeken van een twintigvlak: daar zitten de stippen van de bal. */
const DOTS = ((): THREE.Vector3[] => {
  const t = (1 + Math.sqrt(5)) / 2, out: THREE.Vector3[] = [];
  for (const a of [-1, 1]) for (const b of [-t, t]) out.push(new THREE.Vector3(a, b, 0), new THREE.Vector3(0, a, b), new THREE.Vector3(b, 0, a));
  return out.map(v => v.normalize());
})();

/** Een bal met vlakken in twee kleuren: twaalf ronde stippen op een effen bal. Zo zie je hem rollen. */
function spottedBall(r: number, base: number, spot: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(r, 9), pos = g.getAttribute('position'), n = pos.count, col = new Float32Array(n * 3);
  const a = new THREE.Color(base), b = new THREE.Color(spot), v = new THREE.Vector3(), edge = Math.cos(0.38);
  for (let i = 0; i < n; i += 3) {
    v.set(pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2), pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2), pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)).normalize();
    const c = DOTS.some(d => d.dot(v) > edge) ? b : a;
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  return g.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

/** Een strandbal: zes banen om en om gekleurd en wit, met een wit dopje boven en onder. */
function beachBall(r: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(r, 24, 14).toNonIndexed(), pos = g.getAttribute('position'), n = pos.count, col = new Float32Array(n * 3);
  const bands = [RED, CREAM, YELLOW, CREAM, BLUE, CREAM].map(h => new THREE.Color(h)), white = new THREE.Color(CREAM);
  for (let i = 0; i < n; i += 3) {
    const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3, y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3, z = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    const band = Math.floor(((Math.atan2(x, z) / (Math.PI * 2) + 1) % 1) * 6) % 6;
    const c = Math.abs(y) > r * 0.9 ? white : bands[band];
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  return g.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

/** Een krom takje langs x, 42 centimeter: schors, lichte kopse kanten, twee knoesten, een zijtakje en een blaadje. */
function twig(): THREE.BufferGeometry {
  const leaf = blob(0.028, 1.6, 0.2, 0.85, 0, 0, 0, 1).rotateZ(0.5).rotateY(0.4).translate(0.105, 0.088, 0.036);
  return painted(
    [BARK, pipe(0.02, [[-0.21, 0, 0], [-0.09, 0.02, 0.008], [0.05, -0.008, -0.006], [0.14, 0.006, 0], [0.21, 0.024, 0.004]], 14, 7),
      rod(0.011, [0.0, 0.002, 0], [0.085, 0.075, 0.03], 5, 0.006), rod(0.008, [-0.12, 0.016, 0.004], [-0.15, 0.05, -0.02], 5, 0.005)],
    [BARK_DARK, new THREE.TorusGeometry(0.021, 0.006, 5, 9).rotateY(Math.PI / 2).translate(-0.045, 0.012, 0.004), new THREE.TorusGeometry(0.021, 0.005, 5, 9).rotateY(Math.PI / 2).translate(0.1, -0.002, -0.003),
      ball(0.009, 0.03, 0.02, 0.014)],
    [WOOD, along(0.0185, 0.006, -0.211, 0, 0), along(0.0185, 0.006, 0.211, 0.024, 0.004), ball(0.0065, -0.151, 0.052, -0.021)],
    [LEAF, leaf],
    [0x4f9a35, rod(0.003, [0.085, 0.075, 0.03], [0.128, 0.1, 0.042], 4, 0.002)],
  );
}

let BALL_GEO: THREE.BufferGeometry | undefined, PUSH_GEO: THREE.BufferGeometry | undefined, STICK_GEO: THREE.BufferGeometry | undefined;

/** De bal (rood met witte stippen), de grote strandbal, of het takje. Het midden van het ding is het midden van de vorm. */
export function makeToss(kind: TossKind): THREE.Mesh {
  const mesh = kind === 'stick'
    ? new THREE.Mesh((STICK_GEO ??= twig()), MATTE_MAT)
    : kind === 'push'
      ? new THREE.Mesh((PUSH_GEO ??= beachBall(TOY_REST.push)), SHINY_MAT)
      : new THREE.Mesh((BALL_GEO ??= spottedBall(TOY_REST.ball, RED, CREAM)), SHINY_MAT);
  mesh.castShadow = true;
  return mesh;
}

// ------------------------------------------------------------ het touw
/**
 * Het touw bij het touwtrekken: een buis van gedraaide strengen (de lichte en donkere banen draaien om het touw
 * heen) die elk beeldje langs een nieuwe boog gelegd wordt. Er komt niets nieuws bij: alleen de hoekpunten schuiven.
 */
export class Rope {
  readonly mesh: THREE.Mesh;
  private pos: THREE.BufferAttribute;
  private nor: THREE.BufferAttribute;
  private pts: THREE.Vector3[];

  constructor(private segs = 18, private sides = 6, private radius = 0.011) {
    const n = (segs + 1) * sides, col = new Float32Array(n * 3), idx: number[] = [];
    const light = new THREE.Color(ROPE), dark = new THREE.Color(ROPE_DARK);
    for (let i = 0; i <= segs; i++)
      for (let j = 0; j < sides; j++) {
        const c = j % 2 ? dark : light;
        col.set([c.r, c.g, c.b], (i * sides + j) * 3);
        if (i === segs) continue;
        const a = i * sides + j, b = i * sides + ((j + 1) % sides), c2 = a + sides, d = b + sides;
        idx.push(a, c2, b, b, c2, d);
      }
    const geo = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    this.nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    geo.setAttribute('position', this.pos);
    geo.setAttribute('normal', this.nor);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(idx);
    this.mesh = new THREE.Mesh(geo, MATTE_MAT);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.pts = Array.from({ length: segs + 1 }, () => new THREE.Vector3());
  }

  /** Leg het touw langs de boog `at` (van 0 tot 1). `twist`: zo ver draaien de strengen over het hele touw (radialen). */
  lay(at: (u: number, out: THREE.Vector3) => THREE.Vector3, twist = 26): void {
    const { segs, sides, radius, pts } = this;
    for (let i = 0; i <= segs; i++) at(i / segs, pts[i]);
    for (let i = 0; i <= segs; i++) {
      // de richting van het touw op dit punt, en twee richtingen dwars erop
      T.subVectors(pts[Math.min(segs, i + 1)], pts[Math.max(0, i - 1)]);
      if (T.lengthSq() < 1e-10) T.set(0, 0, 1);
      T.normalize();
      N.crossVectors(T, Math.abs(T.y) > 0.95 ? SIDE : UP).normalize();
      B.crossVectors(T, N);
      const turn = (i / segs) * twist;
      for (let j = 0; j < sides; j++) {
        const a = (j / sides) * Math.PI * 2 + turn, c = Math.cos(a), s = Math.sin(a), k = i * sides + j;
        const nx = N.x * c + B.x * s, ny = N.y * c + B.y * s, nz = N.z * c + B.z * s;
        this.pos.setXYZ(k, pts[i].x + nx * radius, pts[i].y + ny * radius, pts[i].z + nz * radius);
        this.nor.setXYZ(k, nx, ny, nz);
      }
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }

  /** Het punt op het touw op `u` (0 tot 1), zoals het het laatst gelegd is. */
  point(u: number, out: THREE.Vector3): THREE.Vector3 {
    const f = Math.min(this.segs, Math.max(0, u * this.segs)), i = Math.min(this.segs - 1, Math.floor(f));
    return out.lerpVectors(this.pts[i], this.pts[i + 1], f - i);
  }
}
const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), SIDE = new THREE.Vector3(1, 0, 0);

let KNOT_GEO: THREE.BufferGeometry | undefined, RIBBON_GEO: THREE.BufferGeometry | undefined;

/** Een knoop in het touw: twee windingen om elkaar heen. */
export function makeKnot(): THREE.Mesh {
  KNOT_GEO ??= painted(
    [ROPE, new THREE.TorusGeometry(0.016, 0.009, 6, 10), new THREE.TorusGeometry(0.016, 0.009, 6, 10).rotateY(Math.PI / 2)],
    [ROPE_DARK, ball(0.013, 0, 0, 0)],
  );
  const mesh = new THREE.Mesh(KNOT_GEO, MATTE_MAT);
  mesh.castShadow = true;
  return mesh;
}

/** Het rode lintje in het midden van het touw: komt het bij jou, dan heb je gewonnen. Het hangt naar beneden en wappert. */
export function makeRibbon(): THREE.Mesh {
  RIBBON_GEO ??= painted(
    [RED, new THREE.TorusGeometry(0.014, 0.006, 5, 10).rotateY(Math.PI / 2), boxAt(0.004, 0.085, 0.03, 0, -0.05, 0.004).rotateX(0.12), boxAt(0.004, 0.07, 0.026, 0.003, -0.042, -0.006).rotateX(-0.2)],
    [0xb9433b, boxAt(0.005, 0.012, 0.03, 0, -0.012, 0)],
  );
  const mesh = new THREE.Mesh(RIBBON_GEO, PAINT_MAT);
  mesh.castShadow = true;
  return mesh;
}

// ------------------------------------------------------------ je hand
/**
 * Welke houding de hand heeft: een vuist om iets heen, een open hand met de palm omhoog, een vlakke hand met de
 * vingers omhoog, of een vuist met de duim boven (zoals je een toverstokje vasthoudt).
 */
export type HandPose = 'fist' | 'open' | 'flat' | 'wand';
/** Waar een stok of handvat in de vuist ligt, gezien vanuit het midden van de hand: in de kromming van de vingers. */
export const FIST_GRIP: [number, number, number] = [0, -0.021, -0.035];

/**
 * Hoe de hand in elke houding staat: hoe ver de drie kootjes van een vinger krommen, de duim (hoe ver opzij en hoe
 * krom), hoe wijd de vingers spreiden, hoe de hand gedraaid is, en welke kant de arm op gaat (van de pols af).
 */
const HAND_POSES: Record<HandPose, { curl: [number, number, number]; thumb: [number, number, number]; fan: number; turn: [number, number, number]; arm: [number, number, number] }> = {
  // een vuist om een handvat, een stok of de schacht van een veer: de rug van de hand boven, de knokkels naar voren
  fist: { curl: [1.2, 1.4, 0.9], thumb: [1.0, 0.55, 0.7], fan: 0.5, turn: [0, 0, 0], arm: [0.33, -0.42, 0.85] },
  // een open hand met de palm omhoog, een beetje hol: om aan te laten snuffelen, of met de bal erop
  open: { curl: [0.2, 0.26, 0.2], thumb: [0.95, 0.12, 0.2], fan: 1.3, turn: [0, 0, Math.PI], arm: [0.33, -0.42, 0.85] },
  // een vlakke hand met de vingers omhoog en de rug naar je toe: zo zit hij onder de band van de borstel
  flat: { curl: [0.07, 0.1, 0.08], thumb: [0.8, 0.1, 0.15], fan: 0.7, turn: [Math.PI / 2, 0, 0], arm: [0.36, -0.9, 0.24] },
  // dezelfde vuist, een kwartslag gedraaid: de duim boven, de rug van de hand naar rechts (om de veer)
  wand: { curl: [1.2, 1.4, 0.9], thumb: [0.85, 0.5, 0.6], fan: 0.5, turn: [0, 0, -Math.PI / 2], arm: [0.42, -0.86, 0.28] },
};

/**
 * Een vinger: kootjes achter elkaar, elk een stukje verder gekromd naar de palm. Hij begint op `at`, wijst naar voren
 * (min z) en kromt omlaag; `yaw` draait hem opzij. Op het laatste kootje zit een nagel.
 */
function finger(at: [number, number, number], width: number, lens: number[], curls: number[], yaw: number): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [], m = new THREE.Matrix4().makeTranslation(...at).multiply(new THREE.Matrix4().makeRotationY(yaw));
  lens.forEach((len, i) => {
    m.multiply(new THREE.Matrix4().makeRotationX(-curls[i]));
    // het kootje: een staafje met ronde einden; de gewrichten vallen zo vanzelf in elkaar
    out.push(paint(new THREE.CapsuleGeometry(width / 2, len, 4, 9).rotateX(Math.PI / 2).translate(0, 0, -len / 2).applyMatrix4(m), SKIN));
    if (i === lens.length - 1) out.push(paint(roundBox(width * 0.62, 0.003, len * 0.66, width * 0.26, 0, width / 2 - 0.0006, -len * 0.62, 0.0012).applyMatrix4(m), NAIL));
    else out.push(paint(boxAt(width * 0.62, 0.0016, 0.0016, 0, width / 2 - 0.0004, -len).applyMatrix4(m), SKIN_DARK));
    m.multiply(new THREE.Matrix4().makeTranslation(0, 0, -len));
  });
  return out;
}

/** De hand zelf, met de palm omlaag en de vingers naar voren (een rechterhand: de duim zit links). */
function handParts(pose: HandPose): THREE.BufferGeometry[] {
  const { curl, thumb, fan } = HAND_POSES[pose];
  // van wijsvinger tot pink: waar hij begint, hoe dik en hoe lang (de middelvinger is het langst), en hoe ver hij uitwaaiert
  const fingers: [number, number, number, number][] = [[-0.0262, 0.0165, 0.94, 0.07], [-0.0088, 0.017, 1.04, 0.015], [0.0088, 0.0165, 0.95, -0.045], [0.0258, 0.0148, 0.76, -0.11]];
  return [
    // de middenhand: een rond blok, met de muis van de duim eraan
    paint(roundBox(0.074, 0.027, 0.07, 0.026, 0, 0, -0.004, 0.012), SKIN),
    paint(blob(0.0185, 1, 0.75, 1.35, -0.027, -0.004, 0.006, 2), SKIN),
    // vier knokkels
    ...fingers.map(([x, w]) => paint(new THREE.SphereGeometry(w * 0.6, 9, 7).scale(1, 0.85, 1).translate(x, 0.0065, -0.037), SKIN)),
    ...fingers.flatMap(([x, w, k, yaw]) => finger([x, 0.002, -0.037], w, [0.03 * k, 0.019 * k, 0.016 * k], curl, yaw * fan)),
    // de duim: twee kootjes, opzij en naar voren
    ...finger([-0.035, -0.004, 0.006], 0.019, [0.026, 0.021], [thumb[1], thumb[2]], thumb[0]),
    // de pols
    paint(new THREE.CapsuleGeometry(0.0215, 0.03, 4, 12).rotateX(Math.PI / 2).scale(1, 0.82, 1).translate(0, -0.002, 0.044), SKIN),
  ];
}

/** De mouw, langs de as omhoog vanaf de pols: een geribbelde lichte boord en een blauwe mouw met een paar plooien. */
function sleeveParts(): THREE.BufferGeometry[] {
  const ring = (r: number, y: number, thick: number, tiltX = 0, tiltZ = 0): THREE.BufferGeometry => new THREE.TorusGeometry(r, thick, 6, 16).rotateX(Math.PI / 2 + tiltX).rotateZ(tiltZ).translate(0, y, 0);
  return [
    paint(turned([[0.0225, 0.001], [0.028, 0.003], [0.0298, 0.01], [0.0298, 0.03], [0.0282, 0.035]], 0, 0, 16), CREAM),
    ...[0.0105, 0.0175, 0.0245].map(y => paint(ring(0.0299, y, 0.0014), 0xdcd6c6)),
    // in de boord is het donker
    paint(new THREE.CylinderGeometry(0.0228, 0.0228, 0.002, 14).translate(0, 0.004, 0), 0x2c5a94),
    paint(turned([[0.0275, 0.033], [0.0318, 0.05], [0.0345, 0.1], [0.0385, 0.18], [0.0425, 0.3], [0.048, 0.56]], 0, 0, 16), SLEEVE),
    paint(ring(0.0336, 0.082, 0.0026, 0.16, 0.1), SLEEVE_DARK),
    paint(ring(0.0368, 0.135, 0.003, -0.13, -0.08), SLEEVE_DARK),
    paint(ring(0.0412, 0.245, 0.0032, 0.1, 0.12), SLEEVE_DARK),
  ];
}

/**
 * Je eigen hand en arm, van dichtbij gezien: een hand met vier vingers en een duim (kootjes, knokkels en nagels), een
 * pols, en een blauwe mouw met een geribbelde boord. Het midden van de hand ligt op (0, 0, 0); de arm komt van
 * rechtsonder (bij de vlakke hand: van onderen).
 */
function handGeo(pose: HandPose): THREE.BufferGeometry {
  const { turn, arm } = HAND_POSES[pose];
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn));
  const hand = handParts(pose).map(g => g.applyMatrix4(m));
  // de mouw begint net achter de pols en loopt de arm af
  const wrist = new THREE.Vector3(0, -0.002, 0.05).applyMatrix4(m), dir = new THREE.Vector3(...arm).normalize();
  const place = new THREE.Matrix4().compose(wrist.addScaledVector(dir, -0.012), new THREE.Quaternion().setFromUnitVectors(UP, dir), new THREE.Vector3(1, 1, 1));
  return merge([...hand, ...sleeveParts().map(g => g.applyMatrix4(place))]);
}

const HAND_GEOS: Partial<Record<HandPose, THREE.BufferGeometry>> = {};
export function makeHand(pose: HandPose): THREE.Mesh {
  return new THREE.Mesh((HAND_GEOS[pose] ??= handGeo(pose)), SKIN_MAT);
}

const BARE_GEOS = new Map<string, THREE.BufferGeometry>();
/**
 * Alleen de hand, zonder mouw: voor een arm waarvan de mouw los beweegt (zie arms.ts). `turn`: hoe de hand gedraaid
 * is, als dat anders moet dan de houding zelf zegt. Geeft ook het punt van de pols terug, gezien vanuit de hand.
 */
export function makeBareHand(pose: HandPose, turn?: [number, number, number]): { mesh: THREE.Mesh; wrist: THREE.Vector3 } {
  const use = turn ?? HAND_POSES[pose].turn, key = `${pose}|${use.join(',')}`;
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...use));
  let geo = BARE_GEOS.get(key);
  if (!geo) BARE_GEOS.set(key, (geo = merge(handParts(pose).map(g => g.applyMatrix4(m)))));
  return { mesh: new THREE.Mesh(geo, SKIN_MAT), wrist: new THREE.Vector3(0, -0.002, 0.05).applyMatrix4(m) };
}
let SLEEVE_GEO: THREE.BufferGeometry | undefined;
/** Alleen de mouw: hij begint op (0, 0, 0) bij de pols en loopt langs y de arm af. */
export function makeSleeve(): THREE.Mesh {
  return new THREE.Mesh((SLEEVE_GEO ??= merge(sleeveParts())), SKIN_MAT);
}
/** Huid en stof glimmen niet, maar zijn ook niet helemaal dof. */
const SKIN_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });

let HANDLE_GEO: THREE.BufferGeometry | undefined, BRUSH_GEO: THREE.BufferGeometry | undefined, FEATHER_GEO: THREE.BufferGeometry | undefined;

/** Het houten handvat aan jouw eind van het touw (dwars in je vuist), met de knoop waar het touw aan vastzit. Het midden is het midden van het handvat. */
export function makeHandle(): THREE.Mesh {
  HANDLE_GEO ??= painted(
    [0xb98045, along(0.0115, 0.135, 0, 0, 0, 10), ball(0.0125, -0.0675, 0, 0), ball(0.0125, 0.0675, 0, 0)],
    [0x8f5f30, along(0.0125, 0.008, -0.05, 0, 0, 10), along(0.0125, 0.008, 0.05, 0, 0, 10)],
    [ROPE, new THREE.TorusGeometry(0.015, 0.008, 6, 10).rotateY(Math.PI / 2).translate(0, 0, -0.004)],
  );
  return new THREE.Mesh(HANDLE_GEO, MATTE_MAT);
}

/**
 * De borstel: een ovale houten rug, zo groot als je hand, met een rode band waar je hand onder zit, en lichte haren
 * aan de kant van het dier (van je af). Het midden is het midden van de rug, aan de kant van je handpalm.
 */
export function makeBrush(): THREE.Mesh {
  // een ovale plaat die rechtop staat: `w` breed, `d` hoog en `thick` dik, met zijn midden op diepte `z`
  const plate = (w: number, d: number, thick: number, r: number, z: number, soft: number): THREE.BufferGeometry => roundBox(w, thick, d, r, 0, 0, 0, soft).rotateX(Math.PI / 2).translate(0, 0, z);
  BRUSH_GEO ??= painted(
    [0xb98045, plate(0.082, 0.132, 0.018, 0.039, -0.009, 0.006)],
    [0x8f5f30, plate(0.086, 0.136, 0.005, 0.041, -0.0195, 0.002)],
    [0xf3e6c4, plate(0.072, 0.122, 0.03, 0.034, -0.036, 0.009)],
    [0xd9c49a, ...[-0.04, -0.02, 0, 0.02, 0.04].map(y => boxAt(0.052, 0.0035, 0.0035, 0, y, -0.0512)), ...[-0.015, 0.015].map(x => boxAt(0.0035, 0.094, 0.0035, x, 0, -0.0512))],
    [RED, pipe(0.0085, [[-0.041, -0.008, -0.008], [-0.039, -0.008, 0.022], [-0.02, -0.008, 0.045], [0.02, -0.008, 0.045], [0.039, -0.008, 0.022], [0.041, -0.008, -0.008]], 14, 7)],
    [0xb9433b, ball(0.0065, -0.041, -0.008, -0.004), ball(0.0065, 0.041, -0.008, -0.004)],
  );
  return new THREE.Mesh(BRUSH_GEO, MATTE_MAT);
}

/** De kriebelveer: een witte schacht met een roze veer in twee tinten, een beetje krom; je houdt hem onderaan vast. */
export function makeFeather(): THREE.Mesh {
  if (!FEATHER_GEO) {
    // de omtrek van de veer: per punt [hoe ver langs de schacht (0 tot 1), de halve breedte]
    const outline: [number, number][] = [[0.14, 0], [0.2, 0.024], [0.3, 0.041], [0.42, 0.05], [0.5, 0.036], [0.52, 0.052], [0.66, 0.05], [0.72, 0.033], [0.74, 0.046], [0.86, 0.034], [0.95, 0.016], [1, 0]];
    const len = 0.3, bend = (t: number): number => -0.05 * t * t;
    const half = (side: 1 | -1): THREE.BufferGeometry => {
      const pos: number[] = [], idx: number[] = [];
      outline.forEach(([t, w], i) => {
        pos.push(0, t * len, bend(t), side * w, t * len - w * 0.55, bend(t) - w * 0.25);
        if (i) idx.push((i - 1) * 2, i * 2, (i - 1) * 2 + 1, (i - 1) * 2 + 1, i * 2, i * 2 + 1);
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      // (een lege uv, zodat de vorm samen kan met de schacht)
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
      g.setIndex(side > 0 ? idx : idx.map((_, k) => idx[k - (k % 3) + [0, 2, 1][k % 3]]));
      g.computeVertexNormals();
      return g.toNonIndexed();
    };
    const shaft = rod(0.0045, [0, -0.02, 0], [0, len * 0.5, bend(0.5)], 5, 0.003), tip = rod(0.003, [0, len * 0.5, bend(0.5)], [0, len, bend(1)], 5, 0.001);
    FEATHER_GEO = painted([0xf06aa6, half(1)], [0xf9a3c8, half(-1)], [CREAM, shaft, tip]);
  }
  const mesh = new THREE.Mesh(FEATHER_GEO, FEATHER_MAT);
  return mesh;
}
/** De veer is plat: van beide kanten te zien. */
const FEATHER_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });

// ------------------------------------------------------------ de trommel
/** De trommel bij het ritme: de ketel met touwtjes, het vel dat indeukt als je slaat, en twee stokken. */
export interface Drum {
  group: THREE.Group;
  skin: THREE.Mesh;
  sticks: [THREE.Mesh, THREE.Mesh];
}

let DRUM_GEO: THREE.BufferGeometry | undefined, SKIN_GEO: THREE.BufferGeometry | undefined, DRUMSTICK_GEO: THREE.BufferGeometry | undefined;
/** Zo hoog ligt het vel, en zo breed is het (tegels). */
export const DRUM = { top: 0.236, r: 0.15 };

export function makeDrum(): Drum {
  if (!DRUM_GEO) {
    const cords: THREE.BufferGeometry[] = [], n = 9, r = 0.164;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 0.5) / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
      cords.push(rod(0.005, [Math.cos(a0) * r, 0.062, Math.sin(a0) * r], [Math.cos(a1) * r, 0.2, Math.sin(a1) * r], 4), rod(0.005, [Math.cos(a1) * r, 0.2, Math.sin(a1) * r], [Math.cos(a2) * r, 0.062, Math.sin(a2) * r], 4));
    }
    const rim = (y: number): THREE.BufferGeometry => new THREE.TorusGeometry(0.162, 0.015, 7, 22).rotateX(Math.PI / 2).translate(0, y, 0);
    DRUM_GEO = painted(
      [RED, turned([[0.13, 0.03], [0.155, 0.045], [0.16, 0.13], [0.155, 0.215], [0.14, 0.228]], 0, 0, 22)],
      [GOLD, rim(0.05), rim(0.212)],
      [CREAM, ...cords],
      [0x8f5f30, ...[0, 1, 2].map(i => ball(0.028, Math.cos(i * 2.1) * 0.1, 0.024, Math.sin(i * 2.1) * 0.1))],
    );
    SKIN_GEO = painted(
      [0xf7efdb, new THREE.CylinderGeometry(DRUM.r, DRUM.r, 0.012, 22).translate(0, -0.006, 0)],
      [0xe6d7b6, new THREE.CylinderGeometry(0.05, 0.05, 0.003, 14).translate(0, 0.001, 0)],
    );
    DRUMSTICK_GEO = painted([WOOD, rod(0.007, [0, 0, 0], [0, 0, -0.2], 6, 0.0055)], [YELLOW, ball(0.016, 0, 0, -0.205)], [BLUE, tube(0.009, 0.009, 0.03, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0, -0.012)]);
  }
  const group = new THREE.Group();
  const body = new THREE.Mesh(DRUM_GEO, PAINT_MAT), skin = new THREE.Mesh(SKIN_GEO, MATTE_MAT);
  skin.position.y = DRUM.top;
  const stick = (side: number): THREE.Mesh => {
    const s = new THREE.Mesh(DRUMSTICK_GEO, PAINT_MAT);
    s.castShadow = true;
    // de stokken liggen klaar boven het vel, hun punten naar het midden
    s.position.set(side * 0.19, DRUM.top + 0.11, 0.17);
    return s;
  };
  const sticks: [THREE.Mesh, THREE.Mesh] = [stick(-1), stick(1)];
  body.castShadow = true;
  group.add(body, skin, ...sticks);
  return { group, skin, sticks };
}

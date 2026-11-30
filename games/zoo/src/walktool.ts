// Het gereedschap dat je in de loopstand in je handen ziet als je iets doet: de bezem (poep en vlekken wegvegen), de
// prikker (afval oprapen), de voeremmer (een voerbak vullen) en de tuinslang (een vies dier wassen). Het hangt aan de
// loopcamera, net als wat je van een kraam in je hand hebt (walkhand.ts), maar de punt gaat naar het ding in de
// wereld waar je mee bezig bent: de borstel veegt echt over het poepje heen, de prikker tilt het afval op en het
// voer valt uit de emmer in de bak. De regels en de bewegingen als getallen staan in tooluse.ts; wat er in het park
// gebeurt (het poepje is weg, de bak is vol, het dier is schoon) staat in game.ts.
import * as THREE from 'three';
import { Arm } from './arms';
import type { FoodId } from './data';
import { POUR, SWEEP_TOUCH, TOOL, TOOL_SHOW, jabPose, pourPose, reachOut, sprayPose, sweepPose, type ToolKind } from './tooluse';
import { MATTE_MAT, PAINT_MAT, boxAt, foodPiece, painted, pipe, roundBox, toWorldX, toWorldZ, turned, type View } from './view';

type V3 = [number, number, number];

/** Wat het gereedschap van het spel nodig heeft. */
export interface ToolHost {
  view: View;
  /** Je stapjes: hoe ver je al gelopen hebt en hoe hard je nu loopt (0 tot 1). Daar wiebelt het gereedschap op mee. */
  gait(): [phase: number, moving: number];
}

/** Eén klus met een stuk gereedschap. */
export interface ToolJob {
  /** Waar het ding is waar je mee bezig bent: het rasterpunt en de hoogte. Mag bewegen (een dier). */
  at(): V3;
  /** Het gebeurt (zie TOOL[kind].hit). De prikker: geef het afval terug, dan hangt het aan de punt. */
  hit?(): THREE.Object3D | void;
  /** De bezem gaat er de eerste keer overheen. (dx, dy): de kant waar hij heen veegt, op het raster. */
  touch?(dx: number, dy: number): void;
  /** Elk beeldje dat de slang spuit: waar de spuitkop in de wereld is (rasterpunt en hoogte). */
  spray?(from: V3, dt: number): void;
  /** Klaar met het werk (ook als het afgebroken is omdat je de loopstand uit gaat). */
  done?(): void;
  /** De voeremmer: welk voer erin zit. */
  food?: FoodId;
}

/** Waar je hand in rust is, gezien vanuit je ogen: rechts, omhoog en naar je toe zijn plus (vooruit is dus min). */
const GRIP: V3 = [0.17, -0.2, -0.36];
/** Waar de punt in rust naartoe wijst: schuin naar voren, laag bij de grond. */
const REST: Record<'broom' | 'picker', V3> = { broom: [0.045, -0.43, -1.12], picker: [0.07, -0.4, -1.1] };
/** De emmer en de spuitkop: waar ze in rust zijn en waar ze heen gaan als je ermee werkt. */
const HOLD = {
  bucket: { rest: [0.16, -0.2, -0.4] as V3, work: [0.1, -0.07, -0.5] as V3 },
  hose: { rest: [0.16, -0.19, -0.38] as V3, work: [0.13, -0.15, -0.42] as V3 },
};
/** De bezem: zo ver veegt hij opzij (tegels), zo hoog tilt hij op, en zo hoog is de borstel met het blok erop. */
const SWEEP = { wide: 0.17, lift: 0.09, bow: 0.04, head: 0.1 };
/** De prikker: zo hoog hangt de punt boven het afval voor hij prikt; waar je het afval laat zien; en waar je zak is. */
const JAB = { hover: 0.2, show: [0.02, -0.15, -0.8] as V3, bag: [0.25, -0.2, -0.47] as V3 };
/** De vuilniszak aan je zij (bij de prikker): waar hij hangt als hij in beeld is, en hoe ver hij daaronder wacht. */
const BAG = { at: [0.25, -0.5, -0.47] as V3, down: 0.4 };
/** Even bukken bij het werk: zo ver zakken je ogen en buig je naar voren (tegels). Met de slang sta je rechtop. */
const BOW: Record<ToolKind, [dip: number, lean: number]> = { broom: [0.07, 0.06], picker: [0.09, 0.07], bucket: [0.06, 0.07], hose: [0, 0] };
/** Zo hoog zijn de haren van de bezem (tot onder het blok). */
const HAIR = 0.072;
/**
 * De emmer: zo ver kantelt hij opzij (radialen; de opening naar links, zodat je het voer eruit ziet vallen) en een
 * beetje voorover, zo vaak valt er een stukje voer uit (per tel) en zo lang valt het.
 */
const PAIL = { tilt: 1.9, forward: 0.35, rate: 13, fall: 0.42, gravity: 6 };
const WOOD = 0xc9975b, WOOD_DARK = 0xa87a43, STEEL = 0xaab3bd;

const mats = new Map<string, THREE.MeshStandardMaterial>();
/**
 * Een kleur voor iets in je handen. Het gereedschap wordt als allerlaatste getekend, na alles in het park (ook na
 * water en glas): daarom staat het bij de doorzichtige dingen, al is het dat niet. Zie `clearer`.
 */
function mat(color: number, roughness = 0.8, side: THREE.Side = THREE.FrontSide): THREE.MeshStandardMaterial {
  const key = `${color}|${roughness}|${side}`;
  let m = mats.get(key);
  if (!m) mats.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness, side, transparent: true })));
  return m;
}
/** Het voer in de emmer heeft zijn eigen geverfde materiaal: daar een kopie van die ook als laatste getekend wordt. */
const ownMats = new Map<THREE.Material, THREE.Material>();
export function inHand(obj: THREE.Object3D): THREE.Object3D {
  obj.traverse(o => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const own = (x: THREE.Material): THREE.Material => {
      if (x.transparent) return x;
      let c = ownMats.get(x);
      if (!c) {
        c = x.clone();
        c.transparent = true;
        ownMats.set(x, c);
      }
      return c;
    };
    m.material = Array.isArray(m.material) ? m.material.map(own) : own(m.material);
    m.renderOrder = 1000;
    m.castShadow = m.receiveShadow = false;
  });
  return obj;
}
const part = (geo: THREE.BufferGeometry, color: number, roughness = 0.8, side: THREE.Side = THREE.FrontSide): THREE.Mesh => new THREE.Mesh(geo, mat(color, roughness, side));
/** Een staaf langs z: van z = `from` (naar je toe) tot z = `to` (van je af). */
const rod = (r0: number, r1: number, from: number, to: number, seg = 8): THREE.BufferGeometry =>
  new THREE.CylinderGeometry(r0, r1, Math.abs(from - to), seg).rotateX(Math.PI / 2).translate(0, 0, (from + to) / 2);
/** Een ring om een steel langs z, op `z`. */
const ring = (r: number, thick: number, z: number): THREE.BufferGeometry => new THREE.TorusGeometry(r, thick, 5, 12).translate(0, 0, z);

interface Rig {
  group: THREE.Group;
  /** De steel (bezem en prikker), de emmer of de spuit: het deel dat je vasthoudt. */
  body: THREE.Group;
  /** Je armen: de hand zit aan het gereedschap, de mouw komt uit de hoek van het beeld (zie arms.ts). */
  arms: Arm[];
  /** De borstel van de bezem (staat altijd recht op de grond), en de haren daarvan: die buigen mee met de haal. */
  head?: THREE.Group;
  bristles?: THREE.Mesh;
  /** De prikker: hier hangt het afval aan. De emmer: hier valt het voer uit. De slang: hier komt het water uit. */
  tip: THREE.Object3D;
  /** De emmer: het voer dat erin ligt. */
  food?: THREE.Group;
  /** De prikker: de vuilniszak aan je zij. */
  bag?: THREE.Mesh;
  /** De spuit: de hendel die je inknijpt. */
  trigger?: THREE.Mesh;
}

/**
 * De bezem: een houten steel met een lusje aan het eind en twee handen eromheen, en los daarvan de borstel: een rood
 * blok met ronde hoeken en strogele haren die onderaan uitlopen (en meebuigen met de haal).
 */
function makeBroom(): Rig {
  const L = TOOL.broom.length, group = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group();
  body.add(new THREE.Mesh(painted(
    [WOOD, rod(0.0105, 0.0105, 0.16, -L), new THREE.SphereGeometry(0.0125, 8, 6).translate(0, 0, 0.16)],
    [WOOD_DARK, rod(0.0112, 0.0112, 0.118, 0.11), rod(0.0112, 0.0112, -0.32, -0.328)],
    // een metalen kraag waar de steel in het blok zit, en een rood lusje om hem aan op te hangen
    [STEEL, rod(0.015, 0.013, -L + 0.06, -L + 0.005)],
    [0xd84a3a, new THREE.TorusGeometry(0.016, 0.0032, 5, 12).rotateY(Math.PI / 2).translate(0, -0.014, 0.172)],
  ), MATTE_MAT));
  // de haren: een bos die onderaan uitloopt, met donkere groeven en een lichte rij vooraan
  const hair = new THREE.BoxGeometry(0.2, HAIR, 0.05, 6, 2, 1).translate(0, HAIR / 2, 0), pos = hair.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const low = 1 - pos.getY(i) / HAIR;
    pos.setX(i, pos.getX(i) * (1 + 0.1 * low));
    pos.setZ(i, pos.getZ(i) * (1 + 0.75 * low * low));
  }
  hair.computeVertexNormals();
  const grooves: THREE.BufferGeometry[] = [];
  for (let i = -3; i <= 3; i++) grooves.push(boxAt(0.005, 0.058, 0.004, i * 0.028, 0.034, 0.034), boxAt(0.005, 0.058, 0.004, i * 0.028 + 0.014, 0.034, -0.034));
  const bristles = new THREE.Mesh(painted([0xe8c46a, hair], [0xb8923f, ...grooves], [0xf6e3a0, boxAt(0.19, 0.012, 0.052, 0, HAIR - 0.006, 0)]), MATTE_MAT);
  bristles.matrixAutoUpdate = false;
  head.add(bristles);
  head.add(new THREE.Mesh(painted([0xd84a3a, roundBox(0.22, 0.036, 0.064, 0.014, 0, 0.09, 0, 0.008)], [0xa8362a, boxAt(0.212, 0.008, 0.066, 0, 0.071, 0)], [0xf08a7e, boxAt(0.17, 0.004, 0.02, 0, 0.1085, -0.012)]), PAINT_MAT));
  group.add(body, head);
  const tip = new THREE.Object3D();
  body.add(tip);
  // je rechterhand bovenaan de steel, je linkerhand een stuk verder
  const arms = [new Arm('fist').attach(body, group).onStick(0.02), new Arm('fist', true).attach(body, group).onStick(-0.2)];
  return { group, body, head, bristles, tip, arms };
}

/**
 * De prikker: een stok met een groen handvat met ribbels en een polsbandje, een metalen punt en een rondje erboven;
 * het afval komt aan de punt. Aan je zij hangt de vuilniszak waar het in gaat.
 */
function makePicker(): Rig {
  const L = TOOL.picker.length, group = new THREE.Group(), body = new THREE.Group();
  body.add(new THREE.Mesh(painted(
    [WOOD, rod(0.008, 0.008, 0.05, -L + 0.1)],
    [0x3f9f4a, rod(0.0145, 0.0145, 0.13, -0.1), new THREE.SphereGeometry(0.0165, 8, 6).translate(0, 0, 0.13)],
    [0x2f7a38, ...[0.09, 0.06, -0.04, -0.07].map(z => ring(0.0148, 0.0022, z))],
    [0xd84a3a, new THREE.TorusGeometry(0.02, 0.003, 5, 12).rotateY(Math.PI / 2).translate(0, -0.016, 0.142)],
    [STEEL, rod(0.019, 0.019, -L + 0.11, -L + 0.098, 12), rod(0.011, 0.009, -L + 0.1, -L + 0.07, 10)],
    // de punt: naar voren toe spits
    [0xc5ccd4, new THREE.ConeGeometry(0.0075, 0.1, 8).rotateX(-Math.PI / 2).translate(0, 0, -L + 0.05)],
  ), PAINT_MAT));
  const tip = new THREE.Object3D();
  tip.position.z = -L + 0.03;
  body.add(tip);
  // de vuilniszak: een groene zak met een opgerolde rand; je kijkt er van boven in
  const bag = new THREE.Mesh(painted(
    [0x4a9a68, turned([[0, 0], [0.07, 0.006], [0.1, 0.07], [0.104, 0.17], [0.09, 0.235], [0.082, 0.25]], 0, 0, 12)],
    [0x6cba86, turned([[0.082, 0.248], [0.092, 0.256], [0.092, 0.266], [0.08, 0.272], [0.074, 0.26]], 0, 0, 12)],
    [0x24523a, new THREE.CylinderGeometry(0.075, 0.075, 0.004, 12).translate(0, 0.245, 0)],
    [0x3f8a5c, boxAt(0.004, 0.16, 0.004, 0.1, 0.12, 0.02), boxAt(0.004, 0.14, 0.004, -0.06, 0.12, 0.082)],
  ), MATTE_MAT);
  group.add(body, bag);
  return { group, body, tip, bag, arms: [new Arm('fist').attach(body, group).onStick(0.02)] };
}

/**
 * De voeremmer: een ronde blauwe emmer met een omgekrulde witte rand, een voetring, een lichte band en een hengsel met
 * een houten greep, met het voer erin. Hij staat op je open hand; kantelen is dan een draai van je pols.
 */
function makeBucket(): Rig {
  const group = new THREE.Group(), body = new THREE.Group(), food = new THREE.Group();
  const h = 0.115, top = 0.074, bottom = 0.056, at = (y: number): number => bottom + ((y + h / 2) / h) * (top - bottom);
  body.add(new THREE.Mesh(painted(
    [0x3f8fd6, turned([[0, -h / 2], [bottom - 0.005, -h / 2], [bottom, -h / 2 + 0.006], [top, h / 2 - 0.004]], 0, 0, 18)],
    [0xf4f6f8, turned([[top, h / 2 - 0.006], [top + 0.007, h / 2 - 0.002], [top + 0.007, h / 2 + 0.005], [top, h / 2 + 0.008], [top - 0.005, h / 2 + 0.002]], 0, 0, 18), turned([[bottom - 0.002, -h / 2], [bottom + 0.004, -h / 2 + 0.003], [bottom + 0.005, -h / 2 + 0.014], [bottom + 0.001, -h / 2 + 0.016]], 0, 0, 18)],
    [0x9ccbf2, turned([[at(-0.012) + 0.0015, -0.012], [at(0.004) + 0.0015, 0.004]], 0, 0, 18)],
  ), PAINT_MAT));
  // de binnenkant en de bodem: donkerder
  body.add(part(new THREE.CylinderGeometry(top - 0.004, bottom - 0.004, h - 0.004, 18, 1, true), 0x2c6aa6, 0.9, THREE.BackSide));
  body.add(part(new THREE.CircleGeometry(bottom - 0.004, 18).rotateX(-Math.PI / 2).translate(0, -h / 2 + 0.008, 0), 0x2c6aa6, 0.9));
  // het hengsel: een beugel die van je af hangt, met een oogje aan elke kant en een houten greepje
  const handle = new THREE.Mesh(painted(
    [0x8a8f98, new THREE.TorusGeometry(top + 0.006, 0.0036, 5, 16, Math.PI), ...[-1, 1].map(sx => new THREE.SphereGeometry(0.0075, 6, 5).translate(sx * (top + 0.006), 0, 0))],
    [WOOD, rod(0.0085, 0.0085, 0.024, -0.024).rotateY(Math.PI / 2).translate(0, top + 0.006, 0)],
  ), PAINT_MAT);
  handle.position.y = h / 2 - 0.004;
  handle.rotation.x = -1.2;
  body.add(handle);
  food.position.y = h / 2 - 0.03;
  body.add(food);
  // hier valt het voer eruit: de linkerrand, want daar kantelt de emmer overheen
  const tip = new THREE.Object3D();
  tip.position.set(-top * 0.85, h / 2 + 0.004, 0);
  body.add(tip);
  group.add(body);
  // de emmer staat op je open hand, je pols naar je toe. Kantel je hem naar links, dan komt je hand aan de rechterkant
  // tegen de bodem te liggen: zo hangt je arm nooit voor het voer dat eruit valt
  const arm = new Arm('open').attach(body, group);
  arm.hand.position.set(0.002, -h / 2 - 0.017, 0.014);
  return { group, body, tip, food, arms: [arm] };
}

/**
 * De tuinslang: een spuitpistool. Een groen handvat in je vuist met een hendel ervoor (die knijp je in als je spuit),
 * daarbovenop een gele loop met een rode ring en een koperen mond, en onderaan de slang die omlaag uit beeld hangt.
 */
function makeHose(): Rig {
  const group = new THREE.Group(), body = new THREE.Group();
  const grip = new THREE.CapsuleGeometry(0.0165, 0.07, 4, 10).rotateX(0.2).translate(0, -0.035, 0.006);
  body.add(new THREE.Mesh(painted(
    [0x3f9f4a, grip, rod(0.02, 0.02, 0.045, 0.0, 12).translate(0, 0.02, 0)],
    [0x2f7a38, ...[-0.05, -0.035, -0.02].map(y => new THREE.TorusGeometry(0.0168, 0.002, 4, 12).rotateX(Math.PI / 2 + 0.2).translate(0, y, 0.006 - (y + 0.035) * 0.2))],
    // de loop: geel, naar voren toe smaller, met een rode ring en een koperen mond
    [0xffd23f, rod(0.021, 0.014, 0.0, -0.1, 12).translate(0, 0.02, 0)],
    [0xe0584f, new THREE.TorusGeometry(0.0205, 0.006, 6, 14).translate(0, 0.02, -0.012)],
    [0xd9a520, rod(0.0155, 0.0155, -0.1, -0.11, 12).translate(0, 0.02, 0), rod(0.011, 0.011, -0.11, -0.118, 10).translate(0, 0.02, 0)],
    // de slang, onder uit het handvat
    [0x3f9f4a, pipe(0.0125, [[0, -0.075, 0.014], [0, -0.13, 0.03], [0.02, -0.26, 0.08], [0.05, -0.62, 0.12]], 14, 7)],
    [0x8a8f98, rod(0.0145, 0.0145, 0.008, -0.008, 10).rotateX(Math.PI / 2 + 0.2).translate(0, -0.078, 0.014)],
  ), PAINT_MAT));
  // de hendel: scharniert bovenaan, voor het handvat
  const trigger = new THREE.Mesh(painted([0x2f7a38, roundBox(0.011, 0.05, 0.012, 0.004, 0, -0.027, -0.004, 0.003)]), PAINT_MAT);
  trigger.position.set(0, 0.002, -0.022);
  body.add(trigger);
  const tip = new THREE.Object3D();
  tip.position.set(0, 0.02, -0.12);
  body.add(tip);
  group.add(body);
  // je vuist om het handvat, de duim boven: het handvat loopt door de kromming van je vingers
  const arm = new Arm('wand').attach(body, group);
  arm.hand.position.set(0.021, -0.036, 0.041);
  return { group, body, tip, trigger, arms: [arm] };
}

/**
 * Het regenboogje in de nevel van de tuinslang: een halve boog in zes kleuren. Het staat in de wereld (boven het dier)
 * en draait naar je toe; hoe goed je het ziet, regelt `WalkTool.stepRainbow`.
 */
const RAINBOW = [0xe0584f, 0xf08a24, 0xffd23f, 0x6cc04a, 0x4a90e2, 0xa06ad9];
const RAINBOW_MAT = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
function makeRainbow(): THREE.Mesh {
  const m = new THREE.Mesh(painted(...RAINBOW.map((c, i): [number, THREE.BufferGeometry] => [c, new THREE.RingGeometry(0.4 - i * 0.022 - 0.022, 0.4 - i * 0.022, 20, 1, 0, Math.PI)])), RAINBOW_MAT);
  m.visible = false;
  m.renderOrder = 3;
  return m;
}

const MAKE: Record<ToolKind, () => Rig> = { broom: makeBroom, picker: makePicker, bucket: makeBucket, hose: makeHose };

/** Zo groot is één stukje voer (de langste kant, in tegels): een baal hooi is veel groter dan een visje. */
const pieceSizes = new Map<FoodId, number>();
function pieceSize(food: FoodId): number {
  let s = pieceSizes.get(food);
  if (s === undefined) {
    const size = new THREE.Box3().setFromObject(foodPiece(food)).getSize(new THREE.Vector3());
    pieceSizes.set(food, (s = Math.max(size.x, size.y, size.z, 0.01)));
  }
  return s;
}

/**
 * Een onzichtbaar dingetje dat vlak voor het gereedschap aan de beurt is en dan de diepte van het hele beeld wist:
 * daarna staat het gereedschap altijd vooraan (je steekt nooit met je bezem in een hek), en de delen van het
 * gereedschap zelf zitten wel goed voor en achter elkaar.
 */
export function clearer(): THREE.Mesh {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, transparent: true }));
  m.frustumCulled = false;
  m.renderOrder = 999;
  m.onBeforeRender = renderer => {
    // (wissen kan alleen als er naar de diepte geschreven mag worden)
    renderer.state.buffers.depth.setMask(true);
    renderer.clearDepth();
  };
  return m;
}

const smooth = (k: number): number => {
  const v = Math.max(0, Math.min(1, k));
  return v * v * (3 - 2 * v);
};

export class WalkTool {
  /** Wat je nu in je handen hebt. */
  kind: ToolKind | null = null;
  /** Hoe ver het gereedschap in beeld is (0 tot 1): zo ver zakt wat je van een kraam vasthoudt weg (walkhand.ts). */
  shown = 0;
  /** Hangt aan de loopcamera: alles hierin staat vast in beeld. */
  private root = new THREE.Group();
  private rigs = new Map<ToolKind, Rig>();
  private job: (ToolJob & { kind: ToolKind; t: number; hitDone: boolean; touched: boolean }) | null = null;
  /** Zo lang houd je het gereedschap na het werk nog vast (tellen). */
  private keep = 0;
  private clock = 0;
  /** Het afval aan de punt van de prikker, en hoe groot het was. */
  private carried: THREE.Object3D | null = null;
  private carriedSize = 1;
  /** Het voer dat uit de emmer valt (in de wereld), en hoeveel er nog moet vallen. */
  private pieces: { mesh: THREE.Object3D; from: THREE.Vector3; v: THREE.Vector3; t: number; spin: THREE.Vector3 }[] = [];
  private pourDue = 0;
  private bucketFood: FoodId | null = null;
  /** De bezem: waar de borstel het vorige beeldje was (van rechts naar links), en hoe ver de haren nu gebogen zijn. */
  private lastSide = 0;
  private bend = 0;
  /** Hoe ver je nu aan het werk bent (0 tot 1): zo ver buk je, en zo ver is de hendel van de spuit ingeknepen. */
  private work = 0;
  private squeeze = 0;
  /** Het regenboogje bij de tuinslang: het ding zelf (pas gemaakt als je voor het eerst spuit), hoe goed je het ziet en waar het staat. */
  private rainbow: THREE.Mesh | null = null;
  private rainbowK = 0;
  private rainbowOn = false;
  // rekenhulpjes: het ding in het beeld van de camera, omhoog en vooruit over de grond (ook in het beeld van de camera)
  private at = new THREE.Vector3();
  private up = new THREE.Vector3();
  private fwd = new THREE.Vector3();
  private a = new THREE.Vector3();
  private b = new THREE.Vector3();
  private c = new THREE.Vector3();
  private m4 = new THREE.Matrix4();

  constructor(private host: ToolHost) {
    this.root.visible = false;
    this.root.add(clearer());
  }

  /** Ben je nu aan het werk? Dan kan er niet iets anders bij. */
  get busy(): boolean {
    return !!this.job;
  }

  /** Begin een klus met dit gereedschap. Geeft terug of het lukte (niet als je al bezig bent). */
  use(kind: ToolKind, job: ToolJob): boolean {
    if (this.job) return false;
    if (this.kind !== kind) {
      // iets anders pakken: het vorige is meteen weg en het nieuwe komt van onderen in beeld
      this.hideRigs();
      this.kind = kind;
      this.shown = 0;
    }
    const rig = this.rig(kind);
    rig.group.visible = true;
    if (kind === 'bucket' && job.food && job.food !== this.bucketFood) this.fillBucket(rig, job.food);
    this.dropCarried();
    this.job = { ...job, kind, t: 0, hitDone: false, touched: false };
    this.pourDue = 0;
    this.keep = TOOL[kind].keep;
    return true;
  }

  private rig(kind: ToolKind): Rig {
    let rig = this.rigs.get(kind);
    if (!rig) {
      rig = MAKE[kind]();
      inHand(rig.group);
      rig.group.visible = false;
      this.root.add(rig.group);
      this.rigs.set(kind, rig);
    }
    return rig;
  }

  private hideRigs(): void {
    for (const r of this.rigs.values()) r.group.visible = false;
  }

  /** Een bergje van dit voer in de emmer. */
  private fillBucket(rig: Rig, food: FoodId): void {
    const g = rig.food!;
    g.clear();
    this.bucketFood = food;
    for (let i = 0; i < 6; i++) {
      const piece = foodPiece(food), a = (i / 5) * Math.PI * 2;
      piece.scale.setScalar(0.078 / pieceSize(food));
      // vijf in een kring en één er bovenop
      if (i < 5) piece.position.set(Math.sin(a) * 0.034, 0, Math.cos(a) * 0.034);
      else piece.position.set(0, 0.018, 0);
      piece.rotation.set(i * 1.1, i * 2.3, i * 0.7);
      g.add(piece);
    }
    inHand(g);
  }

  private dropCarried(): void {
    this.carried?.parent?.remove(this.carried);
    this.carried = null;
  }

  /** Elk beeldje, na de camera: het gereedschap beweegt, en het werk gaat verder. `down`: je bent beneden aan het lopen. */
  update(dt: number, down: boolean): void {
    this.clock += dt;
    this.fall(dt);
    this.stepRainbow(dt, down);
    if (!down) {
      if (this.root.visible || this.job) this.clear();
      return;
    }
    const want = this.job || this.keep > 0 ? 1 : 0;
    if (want > this.shown) this.shown = Math.min(1, this.shown + dt / TOOL_SHOW.up);
    else if (want < this.shown) this.shown = Math.max(0, this.shown - dt / TOOL_SHOW.down);
    if (!this.job) this.keep = Math.max(0, this.keep - dt);
    if (this.shown <= 0 && !this.job) {
      this.root.visible = false;
      this.hideRigs();
      this.kind = null;
      this.host.view.eyeDip = this.host.view.eyeLean = 0;
      return;
    }
    const kind = this.kind;
    if (!kind) return;
    const cam = this.host.view.eyeCam;
    if (this.root.parent !== cam) {
      cam.add(this.root);
      // een camera tekent zijn kinderen alleen als hij zelf in de scène hangt
      if (!cam.parent) this.host.view.scene.add(cam);
    }
    this.root.visible = true;
    // van onderen in beeld en weer weg
    this.root.position.y = -0.5 * (1 - smooth(this.shown));
    const rig = this.rig(kind), job = this.job;
    let k = 0;
    if (job) {
      job.t += dt;
      k = Math.min(1, job.t / TOOL[kind].seconds);
    }
    this.frame(job);
    this.work = 0;
    if (kind === 'broom') this.poseBroom(rig, k, !!job, dt);
    else if (kind === 'picker') this.posePicker(rig, k, !!job);
    else if (kind === 'bucket') this.poseBucket(rig, k, !!job, dt);
    else this.poseHose(rig, k, !!job, dt);
    for (const arm of rig.arms) arm.aim();
    // even bukken naar het werk (volgend beeldje staat de camera daar)
    const [dip, lean] = BOW[kind], bow = smooth(this.work);
    this.host.view.eyeDip = -dip * bow;
    this.host.view.eyeLean = lean * bow;
    if (!job) return;
    if (kind === 'broom' && !job.touched && k >= SWEEP_TOUCH) {
      job.touched = true;
      // de bezem veegt naar links: die kant op, op het raster
      const dir = this.a.set(-1, 0, 0).transformDirection(cam.matrixWorld);
      job.touch?.(dir.x, dir.z);
    }
    if (!job.hitDone && k >= TOOL[kind].hit) {
      job.hitDone = true;
      const got = job.hit?.();
      if (got && kind === 'picker') this.carry(rig, got);
    }
    if (k >= 1) this.finish();
  }

  /**
   * De plek van het ding in het beeld van de camera (`at`), en wat daar omhoog en vooruit over de grond is. Zonder
   * klus: recht voor je op de grond.
   */
  private frame(job: ToolJob | null): void {
    const cam = this.host.view.eyeCam;
    this.up.set(0, 1, 0).transformDirection(cam.matrixWorldInverse);
    // vooruit over de grond: recht vooruit, zonder het stuk omhoog of omlaag
    this.fwd.set(0, 0, -1).addScaledVector(this.up, this.up.z).normalize();
    if (job) {
      const [gx, gy, h] = job.at();
      cam.worldToLocal(this.at.set(toWorldX(gx), h, toWorldZ(gy)));
      // achter je of vlak voor je neus kan het niet zijn: dan een stap voor je
      if (this.at.z > -0.25) this.at.z = -0.25;
    } else this.at.set(REST.broom[0], REST.broom[1], REST.broom[2]);
  }

  /** Je hand in rust: op een smal scherm iets verder naar het midden, en hij wiebelt mee met je stapjes. */
  private grip(moving = true): V3 {
    const cam = this.host.view.eyeCam, [phase, speed] = this.host.gait();
    const half = Math.abs(GRIP[2]) * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * cam.aspect;
    const sway = moving ? Math.sin(phase) * 0.006 * speed : 0, bob = moving ? Math.abs(Math.cos(phase)) * 0.008 * speed + Math.sin(this.clock * 1.6) * 0.002 : 0;
    return [Math.min(GRIP[0], half * 0.62) + sway, GRIP[1] + bob, GRIP[2]];
  }

  /** Zet een steel neer: de hand op `hand`, en de steel (langs min z) die naar `tip` wijst. */
  private aim(body: THREE.Object3D, hand: V3, tip: V3): void {
    body.position.set(hand[0], hand[1], hand[2]);
    this.a.set(tip[0] - hand[0], tip[1] - hand[1], tip[2] - hand[2]).normalize();
    body.quaternion.setFromUnitVectors(this.b.set(0, 0, -1), this.a);
  }

  /** De bezem: de borstel veegt twee keer van rechts naar links over het ding, en staat altijd recht op de grond. */
  private poseBroom(rig: Rig, k: number, working: boolean, dt: number): void {
    const p = working ? sweepPose(k) : { side: 0, lift: 0, work: 0 }, grip = this.grip(!working);
    this.work = p.work;
    // de haren buigen mee: op de grond blijven de punten achter bij de haal (het blok gaat naar links, de punten later)
    const haul = working && dt > 0 ? (p.side - this.lastSide) / dt : 0;
    this.lastSide = p.side;
    const want = p.lift < 0.3 ? Math.max(-0.55, Math.min(0.55, -haul * 0.085)) * p.work : 0;
    this.bend += (want - this.bend) * Math.min(1, dt * 14);
    rig.bristles!.matrix.set(1, this.bend, 0, -this.bend * HAIR, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    // waar de haren de grond raken: bij het ding, opzij voor de haal, met een flauwe boog naar je toe
    const work = this.a.copy(this.at).addScaledVector(this.fwd, -SWEEP.bow * (1 - p.side * p.side)).addScaledVector(this.up, p.lift * SWEEP.lift);
    work.x += p.side * SWEEP.wide;
    const [phase, speed] = this.host.gait();
    const rest = this.b.set(REST.broom[0] + (working ? 0 : Math.sin(phase) * 0.012 * speed), REST.broom[1], REST.broom[2]);
    const ground = this.c.copy(rest).lerp(work, p.work);
    // de steel zit bovenop het blok van de borstel
    const joint = ground.clone().addScaledVector(this.up, SWEEP.head);
    const [hand, end] = reachOut(grip, [joint.x, joint.y, joint.z], TOOL.broom.length);
    this.aim(rig.body, hand, end);
    const head = rig.head!;
    head.position.set(end[0], end[1], end[2]).addScaledVector(this.up, -SWEEP.head);
    // het blok staat dwars op de steel (over de grond gezien), de haren recht omlaag
    const along = this.a.set(end[0] - hand[0], end[1] - hand[1], end[2] - hand[2]);
    along.addScaledVector(this.up, -along.dot(this.up)).normalize();
    const wide = this.b.crossVectors(this.up, along).normalize();
    head.quaternion.setFromRotationMatrix(this.m4.makeBasis(wide, this.up, along));
    // de borstel helt een beetje mee met de haal
    if (working && p.lift < 0.5) head.rotateZ(Math.sin(p.side * Math.PI) * -0.1 * p.work);
  }

  /** De prikker: boven het afval hangen, prikken, optillen tot voor je neus en in je zak stoppen. */
  private posePicker(rig: Rig, k: number, working: boolean): void {
    const p = working ? jabPose(k) : { down: 0, up: 0, stow: 0, work: 0 }, grip = this.grip(!working);
    this.work = p.work * (1 - p.up);
    // de vuilniszak komt aan je zij omhoog als je het afval optilt, en zakt weer weg als het erin zit
    const bag = rig.bag!, shown = smooth(p.up * 2.5) * (1 - smooth((k - 0.93) / 0.07));
    bag.visible = shown > 0.001;
    bag.position.set(BAG.at[0], BAG.at[1] - BAG.down * (1 - shown), BAG.at[2]);
    bag.rotation.z = -0.18;
    const work = this.a.copy(this.at).addScaledVector(this.up, JAB.hover * (1 - p.down));
    work.lerp(this.b.set(JAB.show[0], JAB.show[1], JAB.show[2]), p.up).lerp(this.b.set(JAB.bag[0], JAB.bag[1], JAB.bag[2]), p.stow);
    const [phase, speed] = this.host.gait();
    const rest = this.b.set(REST.picker[0] + (working ? 0 : Math.sin(phase) * 0.012 * speed), REST.picker[1], REST.picker[2]);
    const tip = this.c.copy(rest).lerp(work, p.work);
    // de punt van het model zit een stukje voor het eind van de steel
    const [hand, end] = reachOut(grip, [tip.x, tip.y, tip.z], TOOL.picker.length - 0.03);
    this.aim(rig.body, hand, end);
    // (van dichtbij lijkt het groter: het krimpt een beetje bij het optillen, en verdwijnt in je zak)
    if (this.carried) {
      this.carried.scale.setScalar(Math.max(0.001, this.carriedSize * (1 - 0.3 * p.up) * (1 - p.stow)));
      // het bungelt aan de punt: een schommeltje dat uitdooft
      const since = Math.max(0, k - TOOL.picker.hit) * TOOL.picker.seconds;
      this.carried.rotation.set(-1.1 + Math.sin(since * 13) * 0.3 * Math.exp(-since * 2.2), 0, 0.3 + Math.sin(since * 9 + 1) * 0.45 * Math.exp(-since * 1.8));
    }
  }

  /** Het afval hangt aan de punt van de prikker. */
  private carry(rig: Rig, obj: THREE.Object3D): void {
    this.dropCarried();
    this.carriedSize = obj.scale.x;
    obj.position.set(0, 0, 0);
    // (de steel wijst omlaag: het afval hangt er scheef aan)
    obj.rotation.set(-1.1, 0, 0.3);
    inHand(obj);
    rig.tip.add(obj);
    this.carried = obj;
  }

  /** De voeremmer: voor je houden, opzij kantelen en gieten. Het voer valt in de wereld, van de rand van de emmer in de bak. */
  private poseBucket(rig: Rig, k: number, working: boolean, dt: number): void {
    const p = working ? pourPose(k) : { tilt: 0, pouring: false, work: 0 }, grip = this.grip(!working);
    this.work = p.work;
    const rest = this.a.set(HOLD.bucket.rest[0] + grip[0] - GRIP[0], HOLD.bucket.rest[1] + grip[1] - GRIP[1], HOLD.bucket.rest[2]);
    const pos = rest.lerp(this.b.set(HOLD.bucket.work[0], HOLD.bucket.work[1], HOLD.bucket.work[2]), p.work);
    rig.body.position.copy(pos);
    // opzij kantelen (de opening naar links en een beetje van je af), met een klein schudje tijdens het gieten
    rig.body.rotation.set(-p.tilt * PAIL.forward, 0.25 * (1 - p.work), p.tilt * PAIL.tilt + (p.pouring ? Math.sin(this.clock * 26) * 0.035 : 0));
    // het bergje voer zakt terwijl je giet
    if (rig.food) rig.food.scale.setScalar(working ? 1 - 0.75 * smooth((k - POUR[0]) / (POUR[1] - POUR[0])) : 1);
    const job = this.job;
    if (!p.pouring || !job?.food) return;
    this.pourDue += dt * PAIL.rate;
    while (this.pourDue >= 1) {
      this.pourDue -= 1;
      this.drop(rig, job.food, job.at());
    }
  }

  /** Eén stukje voer valt van de rand van de emmer naar de bak. */
  private drop(rig: Rig, food: FoodId, to: V3): void {
    if (this.pieces.length >= 18) return;
    const mesh = foodPiece(food), from = rig.tip.getWorldPosition(new THREE.Vector3());
    mesh.scale.setScalar((0.07 + Math.random() * 0.03) / pieceSize(food));
    from.x += (Math.random() - 0.5) * 0.04;
    from.z += (Math.random() - 0.5) * 0.04;
    const T = PAIL.fall;
    const v = new THREE.Vector3((toWorldX(to[0]) + (Math.random() - 0.5) * 0.16 - from.x) / T, (to[2] - from.y) / T + 0.5 * PAIL.gravity * T, (toWorldZ(to[1]) + (Math.random() - 0.5) * 0.16 - from.z) / T);
    mesh.position.copy(from);
    this.host.view.scene.add(mesh);
    this.pieces.push({ mesh, from, v, t: 0, spin: new THREE.Vector3(4 + Math.random() * 5, 3 + Math.random() * 4, Math.random() * 3) });
  }

  /** Het vallende voer: in een boogje omlaag, en weg als het in de bak ligt. */
  private fall(dt: number): void {
    if (!this.pieces.length) return;
    for (const p of this.pieces) {
      p.t += dt;
      p.mesh.position.set(p.from.x + p.v.x * p.t, p.from.y + p.v.y * p.t - 0.5 * PAIL.gravity * p.t * p.t, p.from.z + p.v.z * p.t);
      p.mesh.rotation.x += p.spin.x * dt;
      p.mesh.rotation.y += p.spin.y * dt;
      p.mesh.rotation.z += p.spin.z * dt;
      if (p.t >= PAIL.fall) this.host.view.scene.remove(p.mesh);
    }
    this.pieces = this.pieces.filter(p => p.t < PAIL.fall);
  }

  /** De tuinslang: de spuitkop richt een stukje boven het dier (het water maakt een boog) en trilt mee met de straal. */
  private poseHose(rig: Rig, k: number, working: boolean, dt: number): void {
    const p = working ? sprayPose(k) : { spraying: false, work: 0 }, grip = this.grip(!working);
    // de hendel: ingeknepen zolang je spuit
    this.squeeze += ((p.spraying ? 1 : 0) - this.squeeze) * Math.min(1, dt * 18);
    rig.trigger!.rotation.x = -0.42 * this.squeeze;
    const rest = this.a.set(HOLD.hose.rest[0] + grip[0] - GRIP[0], HOLD.hose.rest[1] + grip[1] - GRIP[1], HOLD.hose.rest[2]);
    const pos = rest.lerp(this.b.set(HOLD.hose.work[0], HOLD.hose.work[1], HOLD.hose.work[2]), p.work);
    if (p.spraying) pos.add(this.b.set(Math.sin(this.clock * 47) * 0.0025, Math.sin(this.clock * 61) * 0.0025, 0));
    rig.body.position.copy(pos);
    // richten: naar het dier, hoe verder weg hoe hoger; in rust recht vooruit en een tikje omlaag
    const to = this.b.copy(this.at).sub(pos);
    const dist = to.length();
    to.normalize().addScaledVector(this.up, Math.min(0.45, 0.1 + dist * 0.09)).normalize();
    const dir = this.c.set(-0.05, -0.12, -1).normalize().lerp(to, p.work).normalize();
    rig.body.quaternion.setFromUnitVectors(this.b.set(0, 0, -1), dir);
    const job = this.job;
    this.rainbowOn = p.spraying && !!job?.spray;
    if (!p.spraying || !job?.spray) return;
    const w = rig.tip.getWorldPosition(this.a);
    job.spray([w.x - toWorldX(0), w.z - toWorldZ(0), w.y], dt);
    // het regenboogje staat boven het dier, een stukje erachter
    const [gx, gy, h] = job.at(), cam = this.host.view.eyeCam;
    if (!this.rainbow) this.host.view.scene.add((this.rainbow = makeRainbow()));
    this.rainbow.position.set(toWorldX(gx), h + 0.05, toWorldZ(gy)).addScaledVector(cam.getWorldDirection(this.b), 0.25);
  }

  /** Het regenboogje komt op na een tel spuiten en dooft daarna weer uit; het kijkt altijd naar je toe. */
  private stepRainbow(dt: number, down: boolean): void {
    const r = this.rainbow;
    if (!this.job || this.job.kind !== 'hose') this.rainbowOn = false;
    this.rainbowK += ((this.rainbowOn && down ? 1 : 0) - this.rainbowK) * Math.min(1, dt * (this.rainbowOn ? 1.6 : 2.5));
    if (!r) return;
    r.visible = this.rainbowK > 0.02;
    if (!r.visible) return;
    RAINBOW_MAT.opacity = 0.5 * this.rainbowK;
    r.quaternion.copy(this.host.view.eyeCam.quaternion);
    r.scale.setScalar(0.85 + 0.25 * this.rainbowK);
  }

  /** Klaar met de klus: je houdt het gereedschap nog even vast. */
  private finish(): void {
    const job = this.job;
    if (!job) return;
    this.job = null;
    this.dropCarried();
    this.keep = TOOL[job.kind].keep;
    job.done?.();
  }

  /** Uit de loopstand (of even niet beneden): alles is meteen weg, en een klus die bezig was stopt. */
  clear(): void {
    const job = this.job;
    this.job = null;
    this.dropCarried();
    this.keep = 0;
    this.shown = 0;
    this.kind = null;
    this.host.view.eyeDip = this.host.view.eyeLean = 0;
    this.root.visible = false;
    this.hideRigs();
    for (const p of this.pieces) this.host.view.scene.remove(p.mesh);
    this.pieces = [];
    job?.done?.();
  }
}

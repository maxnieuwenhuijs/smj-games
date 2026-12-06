// Duikers in het aquarium. Een voerder, schoonmaker of dierenarts die iets moet doen in een bak van glas, loopt naar
// het glas, trekt met een draai en een pof een duikpak aan (een pak met een kap, een oranje duikbril, een gele fles op
// zijn rug en zwemvliezen), klimt het trapje op (een poort in het glas) of over zijn eigen laddertje, springt in het
// water (soms met een bommetje) en zwemt naar zijn klus. Daar gooit hij vis in de voeremmer, poetst hij het glas met
// een spons, raapt hij een poepje op of maakt hij een ziek dier beter. Is er in dezelfde bak nog iets te doen, dan
// zwemt hij meteen door. Daarna zwemt hij terug, klimt eruit, kleedt zich met een pof weer om en schudt zich droog.
//
// Waar hij erin kan, de weg door het water en de banen van het klimmen en springen staan in diveplan.ts. Hier het pak,
// de bewegingen, en de belletjes en druppels.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TANK_WATER, type FoodId } from './data';
import { DIVE, OUT_FROM, climbPose, descendPose, orderStops, outPose, plungePose, reachStop, swimPath, type DiveEntry, type DiveFx, type DivePlan, type DiveStop, type Pose } from './diveplan';
import { faceFor, setFace } from './faces';
import { H, W, type Grid, tileIndex } from './grid';
import { foodPiece, toWorldX, toWorldZ } from './view';

const TAU = Math.PI * 2;
const clamp01 = (k: number): number => Math.min(1, Math.max(0, k));
const smooth = (k: number): number => {
  const t = clamp01(k);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
/** Een stukje draaien naar `to`, hooguit `most` radialen. */
const turnTo = (from: number, to: number, most: number): number => {
  const d = wrap(to - from);
  return from + Math.max(-most, Math.min(most, d));
};
/** Een bultje van 0 naar 1 en terug, tussen `a` en `b` (daarbuiten 0). */
const bump = (u: number, a: number, b: number): number => (u > a && u < b ? Math.sin((Math.PI * (u - a)) / (b - a)) : 0);

// ------------------------------------------------------------ het pak
const std = (color: number, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
/** Het duikpak: donkerblauw rubber met een beetje glans. Ook de handen (handschoenen) en de kap krijgen deze kleur. */
const SUIT_MAT = std(0x24386b, 0.42);
const FIN_MAT = std(0xffc21a, 0.55);
const POCKET_MAT = std(0xff7a1a, 0.6);
const TANK_MAT = std(0xffd23f, 0.35, { metalness: 0.15 });
const METAL_MAT = std(0xc9d1d9, 0.3, { metalness: 0.6 });
const FRAME_MAT = std(0xff7a1a, 0.5);
const STRAP_MAT = std(0x262b36, 0.7);
const LENS_MAT = std(0xbfeaff, 0.05, { transparent: true, opacity: 0.4, depthWrite: false, metalness: 0.2 });
const SPONGE_MAT = std(0xffd23f, 0.9);
const SCRUB_MAT = std(0x3aa655, 0.9);
const BAG_MAT = std(0xff7a1a, 0.8);
const FISH_MAT = std(0xa7c9df, 0.35, { metalness: 0.2 });
const RAIL_MAT = std(0xd0d6dc, 0.4, { metalness: 0.4 });
const RUNG_MAT = std(0xffd23f, 0.6);
const BUBBLE_MAT = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.65, depthWrite: false });
const DRIP_MAT = new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.85 });

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const merge = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry => mergeGeometries(parts)!;
/** Een plat plankje dat van `w0` breed naar `w1` breed loopt, `len` lang langs z (vanaf 0). */
function slab(w0: number, w1: number, len: number, thick: number): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1, thick, len).translate(0, 0, len / 2);
  const at = geo.getAttribute('position');
  for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) * (at.getZ(i) > len / 2 ? w1 : w0));
  geo.computeVertexNormals();
  return geo;
}
// De maten van het poppetje staan in people.ts: het hoofd heeft zijn midden op 0,505 en een plat voorvlak op 0,085
// voor het midden (daar zit het gezicht), de schouders op 0,41, de heup op 0,2, de hand 0,185 onder de schouder.
/** De duikbril: een oranje lijst om een ruitje, zodat je de ogen erachter ziet, met een bandje om het hoofd. */
const FRAME_GEO = merge([box(0.16, 0.02, 0.026, 0, 0.059), box(0.16, 0.02, 0.026, 0, -0.009), box(0.022, 0.088, 0.026, -0.069, 0.025), box(0.022, 0.088, 0.026, 0.069, 0.025)]);
const LENS_GEO = box(0.118, 0.05, 0.006, 0, 0.025, 0.004);
const STRAP_GEO = merge([box(0.012, 0.016, 0.2, 0.108, 0.03, -0.012), box(0.012, 0.016, 0.2, -0.108, 0.03, -0.012), box(0.228, 0.016, 0.012, 0, 0.03, -0.11), box(0.03, 0.016, 0.012, 0.093, 0.03, 0.09), box(0.03, 0.016, 0.012, -0.093, 0.03, 0.09)]);
/** De fles op de rug, met een kraantje, riemen over de schouders en een gordel. */
const TANK_GEO = merge([
  new THREE.CylinderGeometry(0.046, 0.046, 0.19, 12).translate(0, 0.325, -0.118),
  new THREE.SphereGeometry(0.046, 12, 6, 0, TAU, 0, Math.PI / 2).translate(0, 0.42, -0.118),
  new THREE.SphereGeometry(0.046, 12, 6, 0, TAU, Math.PI / 2, Math.PI / 2).translate(0, 0.23, -0.118),
]);
const VALVE_GEO = merge([new THREE.CylinderGeometry(0.013, 0.013, 0.05, 8).translate(0, 0.475, -0.118), box(0.05, 0.016, 0.016, 0, 0.5, -0.118), new THREE.CylinderGeometry(0.02, 0.02, 0.012, 10).rotateZ(Math.PI / 2).translate(0.03, 0.5, -0.118)]);
const HARNESS_GEO = merge([box(0.022, 0.012, 0.17, 0.062, 0.424, -0.035), box(0.022, 0.012, 0.17, -0.062, 0.424, -0.035), box(0.2, 0.026, 0.136, 0, 0.215, 0), box(0.04, 0.03, 0.01, 0, 0.215, 0.069)]);
/** Een zwemvlies: een oranje voetstuk en een geel blad dat breder wordt. Het draait om de enkel (zie Gear.fins). */
const POCKET_GEO = box(0.084, 0.05, 0.1, 0, 0.004, 0.028);
const BLADE_GEO = slab(0.082, 0.13, 0.2, 0.012).translate(0, -0.01, 0.06);
/** De schoonmaker heeft een spons in zijn hand (geel, met een groene schuurkant). */
const SPONGE_GEO = box(0.085, 0.048, 0.062, 0, -0.225, 0.03);
const SCRUB_GEO = box(0.085, 0.016, 0.062, 0, -0.256, 0.03);
/** De voerder heeft een netje met vis aan zijn gordel, op zijn heup: zo heeft hij zijn handen vrij om te klimmen en te gooien. */
const NETBAG_GEO = merge([box(0.05, 0.09, 0.085, 0.1, 0.2, -0.075), box(0.054, 0.012, 0.089, 0.1, 0.17, -0.075), box(0.054, 0.012, 0.089, 0.1, 0.215, -0.075)]);
const FISHES_GEO = merge([
  new THREE.SphereGeometry(0.018, 8, 6).scale(0.8, 2, 0.8).translate(0.1, 0.27, -0.055),
  new THREE.SphereGeometry(0.018, 8, 6).scale(0.8, 2, 0.8).translate(0.1, 0.262, -0.095),
  new THREE.ConeGeometry(0.017, 0.028, 4).translate(0.1, 0.315, -0.055),
  new THREE.ConeGeometry(0.017, 0.028, 4).translate(0.1, 0.305, -0.095),
]);
/** Het eigen laddertje: aan beide kanten van het glas een laddertje, met haken over de rand (x langs het glas, z naar buiten). */
const RAIL_GEO = merge([-0.11, 0.11].flatMap(x => [box(0.024, 0.88, 0.024, x, 0.44, 0.13), box(0.024, 0.88, 0.024, x, 0.44, -0.1), box(0.024, 0.024, 0.254, x, 0.88, 0.015)]));
const RUNG_GEO = merge([0.18, 0.36, 0.54, 0.72].flatMap(y => [box(0.22, 0.022, 0.022, 0, y, 0.13), box(0.22, 0.022, 0.022, 0, y, -0.1)]));
const BIT_GEO = new THREE.SphereGeometry(1, 8, 6);
/** Het petje van het personeel zit op deze hoogte (zie makePerson in people.ts): dat gaat af onder de kap. */
const CAP_Y = 0.615;

/** Het lijf van een werker, voor het pak en de bewegingen (zie makePerson en Worker in people.ts). */
export interface DiveBody {
  mesh: THREE.Group;
  /** Benen (0 en 1) en armen (2 en 3); wat hij vasthoudt, zit aan arm 2. */
  limbs: THREE.Mesh[];
  head: THREE.Mesh;
  /** Alles in de kleur van het pak: de armen en de romp. */
  shirts: THREE.Mesh[];
  role: string;
  /** Het karretje, als hij er een heeft: dat blijft buiten staan. */
  cart: THREE.Object3D | null;
}

/**
 * Het duikpak van één werker. De onderdelen zitten aan zijn lijf en zijn onzichtbaar tot hij ze aantrekt: dan worden
 * zijn pak, broek en handen donkerblauw rubber, gaan zijn pet, zijn gereedschap en zijn karretje weg (de dierenarts
 * houdt zijn tas), en krijgt hij een kap, een duikbril, een fles en zwemvliezen.
 */
class Gear {
  private added: THREE.Object3D[] = [];
  private hidden = new Map<THREE.Object3D, boolean>();
  private looks = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  /** De zwemvliezen: ze draaien om de enkel (0 plat naar voren, een halve pi in het verlengde van het been). */
  readonly fins: THREE.Group[] = [];
  on = false;

  constructor(private body: DiveBody) {
    const { mesh, limbs, head } = body;
    const tools = [...limbs[2].children];
    // de kap is het hoofd zelf, een maatje groter en een stukje naar achteren: het gezicht blijft vrij
    const hood = new THREE.Mesh(head.geometry, SUIT_MAT);
    hood.scale.set(1.08, 1.06, 1.08);
    hood.position.set(0, 0.008, -0.013);
    const frame = new THREE.Mesh(FRAME_GEO, FRAME_MAT), lens = new THREE.Mesh(LENS_GEO, LENS_MAT);
    frame.position.z = lens.position.z = 0.098;
    lens.renderOrder = 4;
    this.put(head, hood, frame, lens, new THREE.Mesh(STRAP_GEO, STRAP_MAT));
    this.put(mesh, new THREE.Mesh(TANK_GEO, TANK_MAT), new THREE.Mesh(VALVE_GEO, METAL_MAT), new THREE.Mesh(HARNESS_GEO, STRAP_MAT));
    for (const leg of [limbs[0], limbs[1]]) {
      const fin = new THREE.Group().add(new THREE.Mesh(POCKET_GEO, POCKET_MAT), new THREE.Mesh(BLADE_GEO, FIN_MAT));
      fin.position.set(0, -0.188, 0);
      this.put(leg, fin);
      this.fins.push(fin);
    }
    if (body.role === 'clean') this.put(limbs[2], new THREE.Mesh(SPONGE_GEO, SPONGE_MAT), new THREE.Mesh(SCRUB_GEO, SCRUB_MAT));
    else if (body.role === 'feed') this.put(mesh, new THREE.Mesh(NETBAG_GEO, BAG_MAT), new THREE.Mesh(FISHES_GEO, FISH_MAT));
    const hide: THREE.Object3D[] = body.role === 'vet' ? [] : tools;
    const cap = mesh.children.find(o => (o as THREE.Mesh).isMesh && Math.abs(o.position.y - CAP_Y) < 1e-4);
    if (cap) hide.push(cap);
    if (body.cart) hide.push(body.cart);
    for (const o of hide) this.hidden.set(o, o.visible);
  }

  private put(parent: THREE.Object3D, ...parts: THREE.Object3D[]): void {
    for (const part of parts) {
      part.visible = false;
      part.traverse(o => {
        if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).material !== LENS_MAT) o.castShadow = true;
      });
      parent.add(part);
      this.added.push(part);
    }
  }

  wear(on: boolean): void {
    if (on === this.on) return;
    this.on = on;
    for (const part of this.added) part.visible = on;
    for (const [o, was] of this.hidden) o.visible = on ? false : was;
    if (on) {
      for (const m of [this.body.limbs[0], this.body.limbs[1], ...this.body.shirts]) {
        this.looks.set(m, m.material);
        m.material = SUIT_MAT;
      }
    } else {
      for (const [m, look] of this.looks) m.material = look;
      this.looks.clear();
    }
  }

  dispose(): void {
    this.wear(false);
    for (const part of this.added) part.removeFromParent();
    this.added = [];
  }
}

/** Het eigen laddertje over het glas, als er geen trapje is. */
function makeLadder(): THREE.Group {
  const ladder = new THREE.Group().add(new THREE.Mesh(RAIL_GEO, RAIL_MAT), new THREE.Mesh(RUNG_GEO, RUNG_MAT));
  ladder.traverse(o => { o.castShadow = true; });
  return ladder;
}

// ------------------------------------------------------------ de duik
type Phase = 'suit' | 'climb' | 'plunge' | 'descend' | 'swim' | 'work' | 'back' | 'out' | 'unsuit' | 'shake' | 'done';

/** Wat de duiker aan de werker en het spel vraagt. */
export interface DiveHooks {
  /** Is de klus er nog (een voerbak die de speler zelf al vulde, een dier dat al beter is)? */
  alive(): boolean;
  /** De klus is gedaan: de voerbak vullen, het water schoonmaken, het poepje weghalen, het dier beter maken. */
  done(): void;
  /** Nog een klus in dezelfde bak? Dan zwemt hij er meteen heen (de werker heeft hem dan al op zijn naam gezet). */
  next(): DivePlan | null;
  /** Een pof, een plons, sterretjes en geluid (zie Game.diveFx). */
  fx(kind: DiveFx, gx: number, gy: number, h: number): void;
}

/** Wat de duiker van het park weet. */
export interface DiveWorld {
  grid: Grid;
  inTank(tile: number): boolean;
  staffHome(): boolean;
}

/** De houding van armen en benen: naar voren (negatief) of naar achteren draaien, armen opzij, en de zwemvliezen. */
interface Limbs {
  legA: number;
  legB: number;
  armA: number;
  armB: number;
  spreadA: number;
  spreadB: number;
  fin: number;
  kick: number;
}
const LIMB_KEYS = ['legA', 'legB', 'armA', 'armB', 'spreadA', 'spreadB', 'fin', 'kick'] as const;
const mixLimbs = (a: Limbs, b: Limbs, k: number): Limbs => Object.fromEntries(LIMB_KEYS.map(n => [n, mix(a[n], b[n], k)])) as unknown as Limbs;
const STILL: Limbs = { legA: 0, legB: 0, armA: 0, armB: 0, spreadA: 0.06, spreadB: 0.06, fin: 0.15, kick: 0 };

/** Een belletje dat opstijgt tot het wateroppervlak, of een druppel die naar beneden valt. */
interface Bit {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  bubble: boolean;
}

const V = new THREE.Vector3();

/**
 * Eén duik van één werker, van omkleden bij het glas tot droogschudden. Zolang hij duikt, regelt de duiker alles: waar
 * de werker is (`host`), hoe hij staat en ligt, en wat hij doet. `update` geeft false als hij klaar is: dan staat de
 * werker weer in zijn gewone pak op de tegel buiten het glas.
 */
export class Diver {
  /** Waar hij naar kijkt, zoals `heading` van de werker. */
  yaw: number;
  private phase: Phase = 'suit';
  private t = 0;
  private phi = 0;
  private gear: Gear;
  private ladder: THREE.Group | null = null;
  /** Het midden van zijn lijf: op het raster, en hoe hoog. */
  private cx: number;
  private cy: number;
  private h: number = DIVE.waist;
  private pitch = 0;
  private roll = 0;
  /** Zwemt hij (1) of loopt hij (0, op een droge tegel in de bak)? Dat gaat geleidelijk. */
  private wetK = 1;
  private readonly inward: number;
  private readonly lat: number;
  private readonly cannon = Math.random() < DIVE.cannonChance;
  private from = { x: 0, y: 0, yaw: 0, h: 0, pitch: 0 };
  private flag = false;
  private way: [number, number][] = [];
  private stops: DiveStop[] = [];
  private stop: DiveStop | null = null;
  private tossed = 0;
  private doneAt = 0;
  private fish: { mesh: THREE.Object3D; a: THREE.Vector3; b: THREE.Vector3; t: number } | null = null;
  /** De vis in zijn hand, voor hij hem gooit. */
  private held: THREE.Object3D | null = null;
  private bits: Bit[] = [];
  private bubbleIn = 0.3;
  private dripIn = 0;
  private checkIn = 0.4;
  private waited = 0;
  private duck = 0;
  private face: string | null = null;
  private faceSeed = Math.random();
  private w: DiveWorld | null = null;

  constructor(private body: DiveBody, private host: { gx: number; gy: number }, private plan: DivePlan, private entry: DiveEntry, private hooks: DiveHooks, yaw: number) {
    this.yaw = yaw;
    this.cx = host.gx;
    this.cy = host.gy;
    this.gear = new Gear(body);
    this.inward = Math.atan2(entry.nx, entry.ny);
    // met een eigen laddertje een stukje opzij, zodat twee duikers niet precies op elkaar klimmen
    this.lat = entry.stair ? 0 : body.role === 'feed' ? -0.15 : body.role === 'clean' ? 0.15 : 0;
    this.from = { x: this.cx, y: this.cy, yaw, h: DIVE.waist, pitch: 0 };
  }

  /** Een stapje. False: de duik is voorbij. */
  update(dt: number, w: DiveWorld): boolean {
    this.w = w;
    this.t += dt;
    this.stepBits(dt);
    if (this.fish) this.flyFish(dt);
    // is de bak er nog? (de speler kan het glas of het water weghalen terwijl hij zwemt)
    if ((this.checkIn -= dt) <= 0) {
      this.checkIn = 0.4;
      const tile = this.tile();
      if ((this.phase === 'swim' || this.phase === 'work' || this.phase === 'back') && this.plan.wet.has(tile) && !w.inTank(tile)) this.bail();
    }
    if (this.phase === 'suit') this.suitUp();
    else if (this.phase === 'climb') this.climbIn(dt);
    else if (this.phase === 'plunge') this.plunge(dt);
    else if (this.phase === 'descend') this.descend(dt);
    else if (this.phase === 'swim' || this.phase === 'back') this.swim(dt);
    else if (this.phase === 'work') this.work(dt);
    else if (this.phase === 'out') this.climbOut(dt);
    else if (this.phase === 'unsuit') this.suitOff();
    else if (this.phase === 'shake') this.shake();
    if (this.phase === 'done') {
      // (hij staat dan buiten het glas: na het droogschudden, of meteen als de bak weg is)
      this.finish();
      this.host.gx = this.cx;
      this.host.gy = this.cy;
      return false;
    }
    if (this.face) setFace(this.body.head, faceFor(this.face, 'fine', performance.now() / 1000, this.faceSeed));
    this.host.gx = this.cx;
    this.host.gy = this.cy;
    return true;
  }

  /** De werker stopt ermee (naar huis gestuurd, of hij laat zijn klus los): meteen weer gewoon, buiten het glas. */
  dispose(): void {
    if (this.phase !== 'done' && this.phase !== 'suit') [this.cx, this.cy] = this.at(0.5);
    this.finish();
    this.host.gx = this.cx;
    this.host.gy = this.cy;
  }

  private go(phase: Phase): void {
    this.phase = phase;
    this.t = 0;
    this.flag = false;
    this.from = { x: this.cx, y: this.cy, yaw: this.yaw, h: this.h, pitch: this.pitch };
  }

  private tile(): number {
    return tileIndex(Math.floor(this.cx), Math.floor(this.cy));
  }

  /** Een punt op de lijn door het midden van de instap, `d` buiten het glas (negatief: binnen). */
  private at(d: number): [number, number] {
    const e = this.entry;
    return [e.ex - e.nx * d - e.ny * this.lat, e.ey - e.ny * d + e.nx * this.lat];
  }

  /** Een stand langs de baan bij het glas (zie Pose in diveplan.ts). */
  private follow(p: Pose): void {
    [this.cx, this.cy] = this.at(p.d);
    this.h = p.y;
    this.pitch = p.pitch;
    this.roll = 0;
    this.yaw = this.inward + p.turn * Math.PI;
  }

  // ------------------------------------------------------------ omkleden, klimmen en springen
  /** Naar het glas toe draaien, twee keer rond met een sprongetje, pof: het duikpak zit aan. Dan een duim omhoog. */
  private suitUp(): void {
    const u = this.t / DIVE.suit;
    const [sx, sy] = this.at(0.5), k = smooth(u / 0.15), s = clamp01((u - 0.15) / 0.47);
    this.cx = mix(this.from.x, sx, k);
    this.cy = mix(this.from.y, sy, k);
    this.yaw = this.from.yaw + wrap(this.inward - this.from.yaw) * k + smooth(s) * TAU * 2;
    const hop = Math.sin(Math.PI * s) * 0.17, land = bump(u, 0.6, 0.74);
    this.h = DIVE.waist + hop - land * 0.03;
    this.pitch = this.roll = 0;
    if (!this.flag && u >= 0.38) {
      this.flag = true;
      this.gear.wear(true);
      this.hooks.fx('suit', this.cx, this.cy, 0.35 + hop);
    }
    if (!this.entry.stair && !this.ladder && u >= 0.8) this.placeLadder();
    // tijdens het draaien de armen wijd, daarna een duim omhoog: klaar om te duiken
    const ready = smooth((u - 0.7) / 0.18);
    const spin: Limbs = { ...STILL, armA: -0.25, armB: -0.25, spreadA: 1.1, spreadB: 1.1, legA: 0.1, legB: -0.1 };
    const thumbs: Limbs = { ...STILL, armA: -0.35, spreadA: 0.55, armB: -2.75 + Math.sin(this.t * 9) * 0.08, spreadB: 0.1, fin: 0.2 };
    this.limbs(mixLimbs(mixLimbs(STILL, spin, Math.sin(Math.PI * s)), thumbs, ready));
    this.face = u < 0.7 ? 'don' : 'joy';
    this.place();
    if (u >= 1) this.go('climb');
  }

  private climbIn(dt: number): void {
    const u = Math.min(1, this.t / DIVE.climb), p = climbPose(u, this.entry.stair);
    this.follow(p);
    this.phi += dt * 9;
    this.limbs(p.climb > 0.5 ? this.climbLimbs(p.climb) : this.walkLimbs(0.75));
    this.face = null;
    this.place();
    if (u >= 1) this.go(this.plan.wet.has(this.entry.inner) ? 'plunge' : 'descend');
  }

  /** Het water in: met de handen vooruit, of een bommetje. Waar zijn midden door het water gaat, spat het. */
  private plunge(dt: number): void {
    const u = Math.min(1, this.t / (this.cannon ? DIVE.cannon : DIVE.plunge)), p = plungePose(u, this.entry.stair, this.cannon);
    this.follow(p);
    this.phi += dt * TAU * 0.9;
    if (!this.flag && p.y <= TANK_WATER) {
      this.flag = true;
      this.hooks.fx(this.cannon ? 'cannon' : 'splash', this.cx, this.cy, TANK_WATER);
      this.bubbles(this.cannon ? 9 : 5, 0.12);
    }
    const end = smooth((u - 0.78) / 0.22);
    const air: Limbs = this.cannon
      ? { legA: -1.55 * p.tuck, legB: -1.55 * p.tuck, armA: -0.25 - 0.75 * p.tuck, armB: -0.25 - 0.75 * p.tuck, spreadA: 0.35 - 0.6 * p.tuck, spreadB: 0.35 - 0.6 * p.tuck, fin: 0.9, kick: 0 }
      : { ...STILL, armA: mix(-0.4, -Math.PI + 0.1, smooth(u / 0.4)), armB: mix(-0.4, -Math.PI + 0.1, smooth(u / 0.4)), spreadA: 0.12, spreadB: 0.12, fin: 1.3 };
    this.limbs(mixLimbs(air, this.swimLimbs(), end));
    this.face = this.flag ? null : 'leap';
    this.place();
    if (u >= 1) this.startWork();
  }

  /** Achter een poort die op een droge tegel uitkomt: het laddertje af, de bak in. */
  private descend(dt: number): void {
    const u = Math.min(1, this.t / DIVE.descend), p = descendPose(u, this.entry.stair);
    this.follow(p);
    this.phi += dt * 9;
    this.wetK = 0;
    this.limbs(p.climb > 0.5 ? this.climbLimbs(p.climb) : this.walkLimbs(0.2));
    this.place();
    if (u >= 1) this.startWork();
  }

  // ------------------------------------------------------------ zwemmen
  /** De plekken van de klus, in de volgorde van zwemmen, en op weg naar de eerste. */
  private startWork(): void {
    this.stops = this.plan.work === 'scrub' ? orderStops(this.plan.stops, this.cx, this.cy) : [...this.plan.stops];
    this.tossed = 0;
    this.nextStop();
  }

  private nextStop(): void {
    const stop = this.stops.shift();
    if (!stop) return this.goBack();
    this.stop = stop;
    if (!this.route(stop)) return this.goBack();
    this.go('swim');
  }

  /** Terug naar de instap, om eruit te klimmen. */
  private goBack(): void {
    this.stop = null;
    const [bx, by] = this.at(OUT_FROM);
    if (!this.route({ gx: bx, gy: by })) this.way = [[bx, by]];
    this.go('back');
  }

  /**
   * De weg door de bak naar dit punt: de middens van de tegels ertussen, en dan het punt zelf. Bij een poepje of een
   * dier stopt hij er een stukje voor (zie reachStop). False: hij kan er niet komen.
   */
  private route(to: { gx: number; gy: number; lx?: number; ly?: number; lh?: number; reach?: number }): boolean {
    const grid = this.w!.grid, goal = tileIndex(Math.floor(to.gx), Math.floor(to.gy));
    const path = swimPath(grid, this.plan.pass, this.tile(), goal);
    if (!path) return false;
    this.way = path.slice(1, -1).map(i => [(i % W) + 0.5, Math.floor(i / W) + 0.5] as [number, number]);
    const [fx, fy] = this.way[this.way.length - 1] ?? [this.cx, this.cy];
    const end = to.reach && to.lx !== undefined && to.ly !== undefined ? reachStop(to.lx, to.ly, to.lh ?? 0, fx, fy, to.reach, this.yaw) : to;
    this.way.push([end.gx, end.gy]);
    return true;
  }

  /** Zwemmen (of lopen, op een droge tegel) langs de weg. Aangekomen: aan het werk, of eruit klimmen. */
  private swim(dt: number): void {
    const wet = this.plan.wet.has(this.tile()) ? 1 : 0;
    this.wetK += (wet - this.wetK) * Math.min(1, dt * 4);
    // een dier dat beweegt: op het laatste stuk zwemt hij naar waar het nu is
    if (this.way.length === 1 && this.stop?.reach && this.plan.target) {
      const p = this.plan.target();
      if (p) {
        this.stop = { ...this.stop, lx: p[0], ly: p[1] };
        const s = reachStop(p[0], p[1], this.stop.lh, this.cx, this.cy, this.stop.reach!, this.yaw);
        if (this.plan.pass.has(tileIndex(Math.floor(s.gx), Math.floor(s.gy)))) this.way[0] = [s.gx, s.gy];
      }
    }
    const [wx, wy] = this.way[0] ?? [this.cx, this.cy];
    const dx = wx - this.cx, dy = wy - this.cy, d = Math.hypot(dx, dy);
    const slow = d > 1e-4 ? this.giveWay(dx / d, dy / d, dt) : 1;
    const step = mix(DIVE.walk, DIVE.swim, this.wetK) * slow * dt;
    if (d <= step || (d < 0.22 && this.way.length > 1)) {
      if (d <= step) [this.cx, this.cy] = [wx, wy];
      this.way.shift();
    } else {
      this.cx += (dx / d) * step;
      this.cy += (dy / d) * step;
    }
    if (d > 0.02) this.yaw = turnTo(this.yaw, Math.atan2(dx, dy), dt * 6);
    this.phi += dt * TAU * mix(1.5, 0.95, this.wetK);
    this.swimPose(dt);
    this.place();
    if (this.way.length) return;
    if (this.phase === 'back') {
      // aan de kant: eerst omdraaien naar het glas, dan eruit klimmen
      const face = this.inward + Math.PI;
      this.way = [[this.cx, this.cy]];
      this.yaw = turnTo(this.yaw, face, dt * 5);
      if (Math.abs(wrap(face - this.yaw)) < 0.12) this.go('out');
      return;
    }
    if (!this.hooks.alive()) return this.afterWork(false);
    this.go('work');
  }

  /**
   * Komt hij een dier tegen, dan zwemt hij langzamer en duikt hij wat dieper, zodat het dier over hem heen kan. Heel
   * lang wachten doet hij niet: na twee tellen zwemt hij er gewoon langs.
   */
  private giveWay(mx: number, my: number, dt: number): number {
    let slow = 1, near = false;
    for (const a of this.plan.crowd()) {
      const ax = a.gx - this.cx, ay = a.gy - this.cy, d = Math.hypot(ax, ay);
      if (d > 0.85 || d < 1e-3) continue;
      near = true;
      if ((ax * mx + ay * my) / d > 0.2) slow = Math.min(slow, Math.max(0.35, (d - 0.3) / 0.5));
    }
    this.waited = slow < 0.7 ? this.waited + dt : Math.max(0, this.waited - dt * 2);
    this.duck += ((near ? 1 : 0) - this.duck) * Math.min(1, dt * 3);
    return this.waited > 1.4 ? 1 : slow;
  }

  /** Zwemmen: plat op zijn buik met schoolslag en trappelende zwemvliezen; op een droge tegel lopen. */
  private swimPose(dt: number): void {
    const swimH = DIVE.depth + Math.sin(this.phi * 2) * 0.012 - this.duck * 0.05;
    this.pitch = mix(0, Math.PI / 2 + Math.sin(this.phi) * 0.05, this.wetK);
    this.roll = Math.sin(this.phi) * 0.05 * this.wetK;
    this.h = mix(DIVE.waist, swimH, this.wetK);
    this.limbs(mixLimbs(this.walkLimbs(0.15), this.swimLimbs(), this.wetK));
    if (this.wetK > 0.5 && (this.bubbleIn -= dt) <= 0) {
      this.bubbleIn = 0.35 + Math.random() * 0.4;
      this.bubbles(1 + Math.floor(Math.random() * 2));
    }
  }

  private swimLimbs(): Limbs {
    const u = (((this.phi / TAU) % 1) + 1) % 1;
    const sweep = bump(u, 0.1, 0.62), pull = bump(u, 0.38, 0.92);
    const arm = -Math.PI + 0.15 + pull * 1.3, spread = 0.12 + sweep * 0.85, kick = Math.sin(this.phi * 2) * 0.3;
    return { legA: kick, legB: -kick, armA: arm, armB: arm, spreadA: spread, spreadB: spread, fin: 1.45, kick: Math.sin(this.phi * 2 + 0.8) * 0.35 };
  }

  /** Lopen, met de zwemvliezen een beetje schuin (`fin`): op het trapje omlaag, op de grond bijna plat. */
  private walkLimbs(fin: number): Limbs {
    const s = Math.sin(this.phi) * 0.6;
    return { legA: s, legB: -s, armA: -s * 0.8, armB: s * 0.8, spreadA: 0.08, spreadB: 0.08, fin, kick: 0 };
  }

  /** Klimmen: handen om en om omhoog, voeten om en om op de volgende sport, zwemvliezen naar beneden. */
  private climbLimbs(k: number): Limbs {
    const s = Math.sin(this.phi);
    const climb: Limbs = { legA: -0.55 * Math.max(0, s), legB: -0.55 * Math.max(0, -s), armA: -2.75 + 0.35 * s, armB: -2.75 - 0.35 * s, spreadA: 0.18, spreadB: 0.18, fin: 1.25, kick: 0 };
    return mixLimbs(this.walkLimbs(0.75), climb, clamp01(k));
  }

  // ------------------------------------------------------------ aan het werk
  private work(dt: number): void {
    const stop = this.stop!, kind = this.plan.work;
    // naar het werk toe draaien
    const look = Math.atan2(stop.lx - this.cx, stop.ly - this.cy);
    if (Math.hypot(stop.lx - this.cx, stop.ly - this.cy) > 0.05) this.yaw = turnTo(this.yaw, look, dt * 5);
    this.phi += dt * TAU * 0.8;
    const settle = smooth(this.t / 0.35);
    if (this.wetK < 0.5 || kind === 'fill') return this.standWork(dt, settle);
    if (kind === 'toss') return this.toss(dt, settle);
    if (kind === 'scoop') return this.scoop(settle);
    if (kind === 'heal') return this.examine(settle);
    this.scrub(dt, settle, kind === 'wash' ? DIVE.wash : DIVE.scrub);
  }

  /** Boven komen naast de voeremmer en er drie keer een vis in gooien. Als de laatste erin valt, is de emmer vol. */
  private toss(dt: number, settle: number): void {
    const len = DIVE.toss, i = Math.floor(this.t / len), k = (this.t % len) / len;
    this.pitch = mix(this.from.pitch, 0.22, settle);
    this.h = mix(this.from.h, 0.3 + Math.sin(this.t * 3) * 0.012, settle);
    this.roll = 0;
    const scissor = Math.sin(this.t * 5) * 0.35;
    let arm = -0.7;
    if (i < DIVE.tosses) arm = k < 0.35 ? mix(-0.6, 0.35, smooth(k / 0.35)) : k < 0.55 ? mix(0.35, -2.5, smooth((k - 0.35) / 0.2)) : mix(-2.5, -0.7, smooth((k - 0.55) / 0.45));
    const tread: Limbs = { legA: scissor, legB: -scissor, armA: arm, armB: -0.85, spreadA: 0.2, spreadB: 0.55 + Math.sin(this.t * 4) * 0.25, fin: 1.0, kick: Math.sin(this.t * 5 + 0.8) * 0.3 };
    this.limbs(mixLimbs(this.swimLimbs(), tread, settle));
    // een vis uit het netje pakken, en bovenaan de zwaai loslaten
    if (i < DIVE.tosses && this.tossed <= i && !this.held && k < 0.5 && settle > 0.5) this.grabFish();
    if (i < DIVE.tosses && k >= 0.5 && this.tossed <= i) {
      this.tossed = i + 1;
      this.throwFish();
    }
    this.face = this.flag ? 'laugh' : null;
    this.place();
    if ((this.bubbleIn -= dt) <= 0) {
      this.bubbleIn = 0.6;
      this.bubbles(1);
    }
    if (!this.flag && this.tossed >= DIVE.tosses && !this.fish) {
      // de laatste vis zit erin: de emmer is vol
      this.flag = true;
      this.hooks.done();
      this.doneAt = this.t;
    }
    if (this.flag && this.t - this.doneAt > 0.55) this.afterWork(true);
  }

  /** Een vis (of wat de dieren eten) uit het netje in zijn hand. */
  private grabFish(): void {
    const mesh = foodPiece((this.plan.food ?? 'fish') as FoodId);
    mesh.scale.setScalar(0.85);
    mesh.position.set(0, -0.21, 0.04);
    this.body.limbs[2].add(mesh);
    this.held = mesh;
  }

  /** De vis uit zijn hand, in een boogje over de rand van de emmer. */
  private throwFish(): void {
    const scene = this.body.mesh.parent, mesh = this.held;
    this.held = null;
    if (!scene || !mesh) return;
    this.body.mesh.updateMatrixWorld(true);
    scene.attach(mesh);
    const b = new THREE.Vector3(toWorldX(this.stop!.lx), this.stop!.lh - 0.06, toWorldZ(this.stop!.ly));
    this.fish = { mesh, a: mesh.position.clone(), b, t: 0 };
  }

  private flyFish(dt: number): void {
    const f = this.fish!;
    f.t = Math.min(1, f.t + dt / 0.45);
    f.mesh.position.lerpVectors(f.a, f.b, f.t);
    f.mesh.position.y += Math.sin(Math.PI * f.t) * 0.22;
    f.mesh.rotation.set(f.t * 5, f.t * 2, 0);
    if (f.t < 1) return;
    f.mesh.removeFromParent();
    this.fish = null;
    if (this.stop) this.hooks.fx('toss', this.stop.lx, this.stop.ly, this.stop.lh);
  }

  /** Het glas poetsen (of een dier wassen) met de spons: rondjes draaien, met belletjes en sterretjes. */
  private scrub(dt: number, settle: number, len: number): void {
    const stop = this.stop!;
    this.pitch = mix(this.from.pitch, 1.1, settle);
    this.h = mix(this.from.h, DIVE.depth + 0.08, settle);
    this.roll = Math.sin(this.t * 10) * 0.04;
    const w = this.t * TAU * 1.6;
    const rub: Limbs = { legA: Math.sin(this.phi) * 0.2, legB: -Math.sin(this.phi) * 0.2, armA: -1.45 + Math.sin(w) * 0.24, armB: -1.15, spreadA: 0.2 + Math.cos(w) * 0.22, spreadB: 0.32, fin: 1.3, kick: Math.sin(this.phi + 0.8) * 0.25 };
    this.limbs(mixLimbs(this.swimLimbs(), rub, settle));
    this.face = null;
    this.place();
    if ((this.bubbleIn -= dt) <= 0) {
      this.bubbleIn = 0.32;
      const [sx, sy, sh] = this.handAt(-0.25);
      this.hooks.fx('scrub', mix(sx, stop.lx, 0.5), mix(sy, stop.ly, 0.5), sh);
      this.bubbles(1);
    }
    if (this.t < len) return;
    // de volgende plek langs het glas; na de laatste is het water schoon
    if (this.stops.length) return this.nextStop();
    this.hooks.done();
    this.afterWork(true);
  }

  /** Naar de bodem duiken en het poepje oprapen. */
  private scoop(settle: number): void {
    const k = this.t / DIVE.scoop;
    this.pitch = mix(this.from.pitch, 1.95, settle);
    this.h = mix(this.from.h, 0.21, settle);
    this.roll = 0;
    const reach = bump(k, 0.15, 0.95);
    const grab: Limbs = { legA: Math.sin(this.phi) * 0.25, legB: -Math.sin(this.phi) * 0.25, armA: -2.2 - reach * 0.6, armB: -2.2 - reach * 0.6, spreadA: 0.3 - reach * 0.2, spreadB: 0.3 - reach * 0.2, fin: 1.4, kick: Math.sin(this.phi + 0.8) * 0.3 };
    this.limbs(mixLimbs(this.swimLimbs(), grab, settle));
    if (!this.flag && k >= 0.6) {
      this.flag = true;
      this.hooks.done();
      this.bubbles(3);
    }
    this.face = this.flag ? 'yuck' : null;
    this.place();
    if (k >= 1) this.afterWork(true);
  }

  /** Bij een ziek dier: ernaast hangen en het met de vrije hand aaien en nakijken. Daarna is het beter. */
  private examine(settle: number): void {
    this.pitch = mix(this.from.pitch, 1.2, settle);
    this.h = mix(this.from.h, DIVE.depth + 0.1, settle);
    this.roll = 0;
    const pat = Math.abs(Math.sin(this.t * 7)) * 0.2;
    const care: Limbs = { legA: Math.sin(this.phi) * 0.2, legB: -Math.sin(this.phi) * 0.2, armA: -0.6, armB: -1.55 + pat, spreadA: 0.3, spreadB: 0.08, fin: 1.3, kick: Math.sin(this.phi + 0.8) * 0.25 };
    this.limbs(mixLimbs(this.swimLimbs(), care, settle));
    this.face = this.t > DIVE.heal - 0.2 ? 'joy' : null;
    this.place();
    if (this.t >= DIVE.heal) {
      this.hooks.done();
      this.afterWork(true);
    }
  }

  /** Op een droge tegel in de bak: staan en werken zoals een werker dat altijd doet (een voerbak vullen, vegen). */
  private standWork(dt: number, settle: number): void {
    const len = this.plan.work === 'fill' ? DIVE.fill : this.plan.work === 'heal' ? DIVE.heal : DIVE.scoop;
    this.wetK += (0 - this.wetK) * Math.min(1, dt * 4);
    this.pitch = mix(this.from.pitch, 0, settle);
    this.h = mix(this.from.h, DIVE.waist, settle);
    this.roll = 0;
    const s = Math.sin(this.phi) * 0.3;
    this.limbs({ legA: s, legB: -s, armA: -0.9 + Math.sin(this.phi * 1.3) * 0.5, armB: s * 0.8, spreadA: 0.1, spreadB: 0.08, fin: 0.15, kick: 0 });
    this.place();
    if (this.t < len) return;
    this.hooks.done();
    this.afterWork(true);
  }

  /** Klaar met deze klus: nog iets in dezelfde bak (niet als het personeel naar huis gaat), anders terug naar de kant. */
  private afterWork(done: boolean): void {
    const next = done && !this.w!.staffHome() ? this.hooks.next() : null;
    if (!next) return this.goBack();
    this.plan = next;
    this.startWork();
  }

  // ------------------------------------------------------------ eruit
  private climbOut(dt: number): void {
    const u = Math.min(1, this.t / DIVE.out), p = outPose(u, this.entry.stair, { y: this.from.h, pitch: this.from.pitch });
    this.follow(p);
    this.phi += dt * 9;
    const up = p.climb > 0.5 ? this.climbLimbs(p.climb) : this.walkLimbs(this.entry.stair ? 0.75 : 0.2);
    this.limbs(mixLimbs(this.swimLimbs(), up, smooth(u / 0.16)));
    if (!this.flag && p.y > TANK_WATER + 0.12) {
      this.flag = true;
      this.hooks.fx('out', this.cx, this.cy, TANK_WATER);
    }
    if (u > 0.12) this.drips(dt);
    this.face = null;
    this.place();
    if (u >= 1) this.go('unsuit');
  }

  /** Twee keer rond met een sprongetje, pof: het gewone pak zit weer aan. Het laddertje gaat ook weg. */
  private suitOff(): void {
    const u = this.t / DIVE.unsuit, s = clamp01(u / 0.6);
    this.yaw = this.from.yaw + smooth(s) * TAU * 2;
    this.h = DIVE.waist + Math.sin(Math.PI * s) * 0.15;
    this.pitch = this.roll = 0;
    if (!this.flag && u >= 0.3) {
      this.flag = true;
      this.gear.wear(false);
      this.hooks.fx('unsuit', this.cx, this.cy, 0.42);
    }
    if (this.ladder && u >= 0.75) this.removeLadder();
    this.limbs(mixLimbs({ ...STILL, armA: -0.25, armB: -0.25, spreadA: 1.1, spreadB: 1.1 }, STILL, smooth((u - 0.6) / 0.3)));
    this.face = 'don';
    if (u < 0.3) this.drips(1 / 60);
    this.place();
    if (u >= 1) this.go('shake');
  }

  /** Droogschudden, als een hondje: wiebelen met lijf en hoofd, en de druppels vliegen eraf. */
  private shake(): void {
    const u = this.t / DIVE.shake, fade = 1 - u;
    this.roll = Math.sin(this.t * 42) * 0.26 * fade;
    this.h = DIVE.waist + Math.abs(Math.sin(this.t * 21)) * 0.02 * fade;
    this.body.head.rotation.y = Math.sin(this.t * 38) * 0.45 * fade;
    if (!this.flag) {
      this.flag = true;
      this.hooks.fx('shake', this.cx, this.cy, 0.45);
    }
    this.limbs({ ...STILL, armA: -0.3, armB: -0.3, spreadA: 0.7 + Math.sin(this.t * 40) * 0.15 * fade, spreadB: 0.7 - Math.sin(this.t * 40) * 0.15 * fade });
    this.face = 'relief';
    this.place();
    if (u >= 1) this.go('done');
  }

  /** De bak is weg terwijl hij erin zat (glas of water weggehaald): pof, en hij staat weer buiten in zijn gewone pak. */
  private bail(): void {
    this.hooks.fx('unsuit', this.cx, this.cy, 0.3);
    [this.cx, this.cy] = this.at(0.5);
    this.go('done');
  }

  /** Alles weer zoals het was: het pak uit, het laddertje weg, rechtop. */
  private finish(): void {
    this.phase = 'done';
    this.gear.dispose();
    this.removeLadder(false);
    this.fish?.mesh.removeFromParent();
    this.fish = null;
    this.held?.removeFromParent();
    this.held = null;
    for (const b of this.bits) b.mesh.removeFromParent();
    this.bits = [];
    const m = this.body.mesh;
    m.rotation.set(0, this.yaw, 0);
    this.body.head.rotation.y = 0;
    for (const limb of this.body.limbs) limb.rotation.z = 0;
  }

  // ------------------------------------------------------------ houding, laddertje, belletjes en druppels
  /** Het lijf neerzetten: het midden van het lijf op zijn plek, en daaromheen gedraaid (opzij, voorover en scheef). */
  private place(): void {
    const m = this.body.mesh;
    m.rotation.order = 'YXZ';
    m.rotation.set(this.pitch, this.yaw, this.roll);
    V.set(0, DIVE.waist * m.scale.y, 0).applyEuler(m.rotation);
    m.position.set(toWorldX(this.cx) - V.x, this.h - V.y, toWorldZ(this.cy) - V.z);
  }

  private limbs(l: Limbs): void {
    const [legA, legB, armA, armB] = this.body.limbs;
    legA.rotation.set(l.legA, 0, 0);
    legB.rotation.set(l.legB, 0, 0);
    armA.rotation.set(l.armA, 0, l.spreadA);
    armB.rotation.set(l.armB, 0, -l.spreadB);
    this.gear.fins[0].rotation.x = l.fin + l.kick;
    this.gear.fins[1].rotation.x = l.fin - l.kick;
  }

  /** Waar zijn hand (met de spons of het netje) nu is, op het raster en hoe hoog; `down`: zo ver onder de schouder. */
  private handAt(down: number): [number, number, number] {
    this.body.mesh.updateMatrixWorld(true);
    const p = this.body.limbs[2].localToWorld(V.set(0, down, 0.03));
    return [p.x + W / 2, p.z + H / 2, p.y];
  }

  private placeLadder(): void {
    const scene = this.body.mesh.parent;
    if (!scene) return;
    const ladder = makeLadder(), e = this.entry;
    ladder.position.set(toWorldX(e.ex - e.ny * this.lat), 0, toWorldZ(e.ey + e.nx * this.lat));
    ladder.rotation.y = Math.atan2(-e.nx, -e.ny);
    scene.add(ladder);
    this.ladder = ladder;
    this.hooks.fx('ladder', e.ex, e.ey, 0.5);
  }

  private removeLadder(poof = true): void {
    if (!this.ladder) return;
    this.ladder.removeFromParent();
    this.ladder = null;
    if (poof) this.hooks.fx('ladder', this.entry.ex, this.entry.ey, 0.5);
  }

  /** Belletjes uit zijn mond (of, met `spread`, overal om hem heen): ze stijgen op tot het wateroppervlak en knappen. */
  private bubbles(n: number, spread = 0): void {
    const scene = this.body.mesh.parent;
    if (!scene || this.bits.length > 40) return;
    this.body.mesh.updateMatrixWorld(true);
    const mouth = this.body.head.localToWorld(V.set(0, -0.04, 0.1));
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(BIT_GEO, BUBBLE_MAT);
      mesh.scale.setScalar(0.015 + Math.random() * 0.016);
      mesh.position.set(mouth.x + (Math.random() - 0.5) * (0.03 + spread), Math.min(mouth.y, TANK_WATER - 0.03), mouth.z + (Math.random() - 0.5) * (0.03 + spread));
      mesh.renderOrder = 1;
      scene.add(mesh);
      this.bits.push({ mesh, vx: 0, vy: 0.28 + Math.random() * 0.2, vz: 0, life: 3, bubble: true });
    }
  }

  /** Druppels die van zijn pak vallen, als hij net uit het water komt. */
  private drips(dt: number): void {
    if ((this.dripIn -= dt) > 0) return;
    this.dripIn = 0.07;
    const scene = this.body.mesh.parent;
    if (!scene || this.bits.length > 40) return;
    const mesh = new THREE.Mesh(BIT_GEO, DRIP_MAT);
    mesh.scale.setScalar(0.009 + Math.random() * 0.006);
    mesh.position.set(toWorldX(this.cx) + (Math.random() - 0.5) * 0.16, this.h + (Math.random() - 0.3) * 0.25, toWorldZ(this.cy) + (Math.random() - 0.5) * 0.16);
    scene.add(mesh);
    this.bits.push({ mesh, vx: 0, vy: -0.1, vz: 0, life: 1.2, bubble: false });
  }

  private stepBits(dt: number): void {
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i], p = b.mesh.position;
      b.life -= dt;
      if (b.bubble) {
        // een belletje wiebelt een beetje heen en weer terwijl het opstijgt
        p.x += Math.sin(b.life * 9 + i) * 0.04 * dt;
        p.z += Math.cos(b.life * 8 + i) * 0.04 * dt;
        p.y += b.vy * dt;
      } else {
        b.vy -= 2.6 * dt;
        p.y += b.vy * dt;
      }
      if (b.life > 0 && (b.bubble ? p.y < TANK_WATER - 0.012 : p.y > 0.01)) continue;
      b.mesh.removeFromParent();
      this.bits.splice(i, 1);
    }
  }
}

// De mensen die in het restaurant werken, en alles aan het restaurant wat beweegt. De kok staat achter het luik
// (vanaf niveau 3 met z'n tweeën): hij roert in een pan en keert pannenkoeken, met stoomwolkjes, en hoe meer gasten er
// zitten, hoe drukker hij het heeft. Vanaf niveau 2 haalt een ober het eten bij het luik en brengt het naar de tafel
// waar net iemand is gaan zitten (vanaf niveau 4 zijn er twee obers); op niveau 1 staat het eten vanzelf op tafel. Op
// het hoogste niveau speelt een muzikant op de vleugel. Een bord en een beker staan alleen op tafel waar iemand zit,
// en het eten raakt op terwijl hij eet. Verder: het rolluik voor het luik, de deur in de zijmuur, het licht in de
// keuken en achter de ramen, de rook uit de schoorsteen (vanaf niveau 3) en de suikerspin die rondgaat (vanaf 4).
//
// 's Nachts zwaait de kok nog even, trekt het rolluik dicht, doet het licht uit en loopt door de deur achterlangs het
// terrein af; de ober en de muzikant gaan ook. 's Ochtends komen ze teruglopen, gaat het licht aan en het luik weer
// open. Wordt het spel geladen terwijl het nacht is, dan is iedereen er meteen niet (en overdag meteen wel).
//
// De afspraak met het spel: het spel maakt bij elk restaurant een RestaurantCrew (zie addShop in game.ts), hangt
// `mesh` in het gebouw en roept elk beeldje `update` aan. Waar alles staat, staat in restaurantlook.ts; de maat, de
// tafels en de keuken in restaurantplan.ts. De vormen en materialen worden door alle restaurants gedeeld.
import * as THREE from 'three';
import { faceFor, setFace } from './faces';
import { makeBareFigure, makeFigure } from './people';
import { STAY, TIER, tierSeats, type Tier } from './restaurantplan';
import {
  AWAY, COOK_IN, KITCHEN_FLOOR, LOOK, STAGE_SIZE, STOVE_SIDE, STOVE_Z, TABLE_TOP, WALL, cookRoute, homeRoute, musicianRoute, musicianSeat, pickup, plateSpot,
  restSpot, routeAhead, routeAt, routeBack, routeLength, serveRoute, serveSpot, type P2,
} from './restaurantlook';
import { ball, blob, boxAt, merge, painted, tube, turned } from './view';

/** Zo snel lopen ze (tegels per tel); de ober met haast wat sneller. */
const WALK = 1.1, HURRY = 1.55;
/** Zo lang staat het eten op het vuur (met veel gasten gaat het sneller). */
const COOK_TIME = 1.6;
/** Zo lang wacht een gast hooguit op zijn eten: daarna staat het er toch (iemand uit de keuken bracht het snel). */
const SELF_SERVE = 7;
/** Hoe lang de kok zwaait, het rolluik dichttrekt en weer opendoet, en hoe snel het licht uit- en aangaat. */
const WAVE_TIME = 1.7, SHUT_TIME = 1.2, OPEN_TIME = 1.0, LIGHT_RATE = 1.5;
/** Zo lang duurt het ophalen van een bord bij het luik, en het neerzetten op tafel. */
const TAKE_TIME = 0.55, SERVE_TIME = 0.6;
/** 's Ochtends komt eerst de kok, dan de tweede kok, de obers en de muzikant: zoveel tellen later. */
const LATER = { cook: 1.3, waiter: 2.1, musician: 3.2 };
/** Hoe groot de poppetjes zijn. */
const COOK_SIZE = 1.12, WAITER_SIZE = 1.08, MUSICIAN_SIZE = 1.08;
/** Zo hoog is het podium en de zitting van het bankje van de muzikant. */
const STAGE_TOP = 0.12, BENCH_TOP = 0.365;

const CREW_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
const HAT_MAT = new THREE.MeshStandardMaterial({ color: 0xfbfaf4, roughness: 0.9 });
/** Stoom en rook: zacht en een beetje doorzichtig. */
const STEAM_MAT = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.7, depthWrite: false });
const SMOKE_MAT = new THREE.MeshStandardMaterial({ color: 0xd2d6dc, roughness: 1, transparent: true, opacity: 0.8, depthWrite: false });
/** De muzieknootjes: goud, zodat je ze ziet voor het rode gordijn en boven het gras. */
const NOTE_MAT = new THREE.MeshStandardMaterial({ color: 0xffc93a, roughness: 0.5, emissive: 0x7a5200, emissiveIntensity: 0.4 });
/** Het licht in de keuken, aan en uit: voor de binnenmuur en voor de ramen. */
const INSIDE_ON = new THREE.Color(0xfff0d0), INSIDE_OFF = new THREE.Color(0x2e2925), GLASS_ON = new THREE.Color(0xfff3cc), GLASS_OFF = new THREE.Color(0x5b6b7d);
/** De kleur van de drankjes: sinaasappelsap, limonade, melk, appelsap en bessensap. */
const DRINKS = [0xffa63d, 0xff6b5e, 0xf4f2ec, 0xd9e36a, 0xc25bd1];

/** Eén keer maken, daarna steeds hetzelfde teruggeven. */
function once<T>(make: () => T): () => T {
  let made: T | undefined;
  return () => (made ??= make());
}
/** Eén keer maken per niveau. */
function perTier<T>(make: (tier: Tier) => T): (tier: Tier) => T {
  const made = new Map<Tier, T>();
  return tier => {
    let m = made.get(tier);
    if (m === undefined) made.set(tier, (m = make(tier)));
    return m;
  };
}
const smooth = (a: number, b: number, v: number): number => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Even uitschieten en terugveren: van 0 naar 1 met een klein boogje erboven (voor een bord dat op tafel komt). */
const pop = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2));

// ------------------------------------------------------------ de vormen
/** De koksmuts: een witte band om het hoofd met een bolle, geplooide bovenkant. Hij zit aan het hoofd (het nulpunt is het midden van het hoofd). */
const HAT_GEO = once(() => merge([
  new THREE.CylinderGeometry(0.102, 0.099, 0.1, 14).translate(0, 0.125, 0),
  new THREE.SphereGeometry(0.122, 14, 8).scale(1, 0.55, 1).translate(0, 0.19, 0),
  ...[0, 1, 2, 3, 4].map(i => new THREE.SphereGeometry(0.055, 8, 6).translate(Math.cos(i * 1.257) * 0.075, 0.2, Math.sin(i * 1.257) * 0.075)),
]));
/** De hoge hoed van de muzikant: een rand, een hoge bol en een gouden band. */
const TOPHAT_GEO = once(() => painted(
  [0x22201c, new THREE.CylinderGeometry(0.12, 0.12, 0.014, 16).translate(0, 0.088, 0), new THREE.CylinderGeometry(0.078, 0.082, 0.13, 14).translate(0, 0.16, 0)],
  [0xf2b632, new THREE.CylinderGeometry(0.083, 0.083, 0.022, 14).translate(0, 0.108, 0)],
));
/** Een rode sjaal om de nek van de kok, en een strikje voor de ober en de muzikant. */
const SCARF_GEO = once(() => painted([0xe0584f, boxAt(0.12, 0.03, 0.03, 0, 0.425, 0.055), new THREE.ConeGeometry(0.03, 0.06, 3).rotateX(Math.PI).translate(0, 0.39, 0.075)]));
const BOW_GEO = perTier(tier => painted([tier === 5 ? 0xf2b632 : 0x22201c, boxAt(0.035, 0.03, 0.02, -0.022, 0.43, 0.07), boxAt(0.035, 0.03, 0.02, 0.022, 0.43, 0.07), boxAt(0.016, 0.018, 0.024, 0, 0.43, 0.072)]));
/** Het lange schort van de ober, van de middel tot de knieën. */
const APRON_GEO = once(() => painted([0x2a2a30, boxAt(0.17, 0.2, 0.016, 0, 0.19, 0.072)], [0xf7f4ec, boxAt(0.172, 0.014, 0.018, 0, 0.285, 0.072)]));
/** Het dienblad van de ober, en de lepel en de koekenpan van de kok (aan de hand: het nulpunt is de hand). */
const TRAY_GEO = once(() => painted([0xc9ced4, new THREE.CylinderGeometry(0.085, 0.08, 0.01, 18)], [0xe3e7eb, new THREE.TorusGeometry(0.082, 0.006, 4, 18).rotateX(Math.PI / 2).translate(0, 0.006, 0)]));
const SPOON_GEO = once(() => painted([0xd9b98a, boxAt(0.01, 0.12, 0.01, 0, -0.05, 0)], [0xb8bec6, blob(0.016, 1, 0.5, 1.2, 0, -0.115, 0.004, 1)]));
const PAN_GEO = once(() => painted([0x3d4148, new THREE.CylinderGeometry(0.052, 0.046, 0.016, 16).translate(0, 0, 0.06)], [0x2a2420, boxAt(0.014, 0.012, 0.07, 0, 0, 0.0)]));
const PANCAKE_GEO = once(() => painted([0xe8b25c, new THREE.CylinderGeometry(0.038, 0.038, 0.008, 14)], [0xd99a3e, new THREE.CylinderGeometry(0.02, 0.02, 0.0085, 10).translate(0.006, 0, -0.004)]));
/** De pan op het vuur, met soep erin en twee oren. */
const POT_GEO = once(() => painted(
  [0xb8bec6, turned([[0.05, 0], [0.056, 0.006], [0.056, 0.062], [0.061, 0.068], [0.052, 0.068], [0.052, 0.012]], 0, 0, 16)],
  [0xd9542f, new THREE.CylinderGeometry(0.052, 0.052, 0.006, 16).translate(0, 0.054, 0)],
  [0x6b6f76, boxAt(0.03, 0.012, 0.014, 0.07, 0.056, 0), boxAt(0.03, 0.012, 0.014, -0.07, 0.056, 0)],
));
/** Een bord op tafel (wit met een rand), en de beker ernaast (wit: de kleur van het drankje komt per bord). */
const PLATE_GEO = once(() => painted([0xffffff, new THREE.CylinderGeometry(0.058, 0.046, 0.012, 16).translate(0, 0.006, 0)], [0xeae5dc, new THREE.TorusGeometry(0.05, 0.005, 4, 16).rotateX(Math.PI / 2).translate(0, 0.012, 0)]));
const CUP_GEO = once(() => painted([0xffffff, tube(0.022, 0.018, 0.06, 0, 0.03, 0), tube(0.0235, 0.0235, 0.006, 0, 0.058, 0), boxAt(0.006, 0.05, 0.006, 0.008, 0.075, 0).rotateZ(0.2)]));
/** Wat er op het bord ligt: pannenkoeken met een aardbei, een broodje met friet, of spaghetti met saus. */
const FOOD_GEOS = once(() => [
  painted([0xe8b25c, tube(0.04, 0.042, 0.01, 0, 0.017, 0), tube(0.038, 0.04, 0.01, 0, 0.028, 0)], [0xe0453a, ball(0.013, 0.012, 0.04, 0.006)], [0xfff7e8, ball(0.011, -0.012, 0.037, -0.008)]),
  painted([0xd99a4e, tube(0.026, 0.027, 0.012, -0.014, 0.019, 0), blob(0.027, 1, 0.55, 1, -0.014, 0.036, 0, 1)], [0x6b3f22, tube(0.028, 0.028, 0.008, -0.014, 0.028, 0)], [0x6cc04a, tube(0.029, 0.029, 0.003, -0.014, 0.0245, 0)],
    [0xffd23f, ...[0, 1, 2, 3].map(i => boxAt(0.008, 0.008, 0.045, 0.026 + i * 0.006, 0.016 + (i % 2) * 0.006, -0.004 + (i - 1.5) * 0.008).rotateY(0.2 * i))]),
  painted([0xf0d68a, blob(0.036, 1, 0.42, 1, 0, 0.02, 0, 1)], [0xd0452f, blob(0.02, 1, 0.5, 1, 0.002, 0.032, 0.002, 1)], [0x6cc04a, blob(0.009, 1.6, 0.4, 1, 0.014, 0.039, 0.004, 0)]),
]);
/** Een stoomwolkje of rookwolkje (wordt groter en kleiner geschaald), en een muzieknootje. */
const PUFF_GEO = once(() => new THREE.IcosahedronGeometry(1, 1));
const NOTE_GEO = once(() => merge([blob(0.028, 1.25, 0.85, 0.5, 0, 0, 0, 1).rotateZ(0.4), boxAt(0.009, 0.095, 0.009, 0.026, 0.047, 0), boxAt(0.036, 0.013, 0.009, 0.042, 0.088, 0).rotateZ(-0.35)]));
/** De suikerspin in de ketel van de suikerspinmachine: een roze wolk met een draaiende rand. */
const FLOSS_GEO = once(() => painted(
  [0xf9a8c9, ball(0.08, 0, 0.05, 0), ball(0.06, 0.05, 0.08, 0.02), ball(0.055, -0.04, 0.085, -0.03)],
  [0xfcc4dc, new THREE.TorusGeometry(0.11, 0.028, 6, 14).rotateX(Math.PI / 2).translate(0, 0.035, 0)],
  [0xf3e7cf, boxAt(0.01, 0.16, 0.01, 0.02, 0.1, 0.03).rotateZ(-0.3)],
));
/** Het rolluik voor het luik: lamellen in twee tinten met onderaan een rode lat. Het hangt aan zijn bovenkant en wordt naar beneden langer geschaald. */
const SHUTTER_GEO = perTier(tier => {
  const [h0, h1] = LOOK[tier].hatch, w = h1 - h0, n = 10;
  return painted(
    [0xd9dde2, ...Array.from({ length: n / 2 }, (_, i) => boxAt(w, 1 / n - 0.004, 0.018, 0, -(2 * i + 0.5) / n, 0))],
    [0xc0c7cf, ...Array.from({ length: n / 2 }, (_, i) => boxAt(w, 1 / n - 0.004, 0.016, 0, -(2 * i + 1.5) / n, 0))],
    [tier === 5 ? 0x2f3a6b : 0xe0584f, boxAt(w, 0.05, 0.022, 0, -1 + 0.025, 0)],
  );
});
/** De deur in de rechtermuur: hij draait om zijn achterste rand (het nulpunt), met een rond raampje en een knop. */
const DOOR_GEO = perTier(tier => {
  const { w, h } = LOOK[tier].door, dw = w - 0.008, dh = h - 0.008, color = tier === 5 ? 0x2f3a6b : 0x3d8b5a;
  return painted(
    [color, boxAt(0.035, dh, dw, 0, dh / 2, dw / 2)],
    [tier === 5 ? 0x253058 : 0x2f6e46, ...[-1, 1].flatMap(s => [boxAt(0.006, dh * 0.3, dw * 0.65, s * 0.019, dh * 0.3, dw / 2)])],
    [0xf7f4ec, ...[-1, 1].map(s => new THREE.TorusGeometry(0.055, 0.012, 5, 14).rotateY(Math.PI / 2).translate(s * 0.018, dh * 0.72, dw / 2))],
    [0x9fd8f5, new THREE.CylinderGeometry(0.052, 0.052, 0.038, 14).rotateZ(Math.PI / 2).translate(0, dh * 0.72, dw / 2)],
    [0xf2b632, ...[-1, 1].map(s => ball(0.014, s * 0.026, dh * 0.47, dw - 0.045))],
  );
});
/** Het licht op de binnenmuur achter het luik: een vlak dat aan en uit gaat. */
const INSIDE_GEO = perTier(tier => {
  const k = TIER[tier].kitchen, look = LOOK[tier], x0 = k.x0 + WALL, x1 = k.x1 - 0.3, h = look.wall - 0.1 - KITCHEN_FLOOR;
  return new THREE.PlaneGeometry(x1 - x0, h).translate((x0 + x1) / 2, KITCHEN_FLOOR + h / 2, k.z1 - look.back + 0.017);
});
/** Het glas van de ramen: brandt 's avonds zolang de kok er is. */
const PANES_GEO = perTier(tier => {
  const k = TIER[tier].kitchen;
  return merge(LOOK[tier].panes.map(p => (p.wall === 'front'
    ? new THREE.PlaneGeometry(p.w, p.h).translate(p.at, p.y, k.z1 + 0.0105)
    : new THREE.PlaneGeometry(p.w, p.h).rotateY(Math.PI / 2).translate(k.x1 + 0.0105, p.y, p.at))));
});

// ------------------------------------------------------------ een poppetje dat kan lopen
type Figure = { group: THREE.Group; limbs: THREE.Mesh[]; head: THREE.Mesh };

/** Een van de mensen van het restaurant: waar hij is, welke kant hij op kijkt, en de route die hij loopt. */
class Person {
  readonly obj: THREE.Group;
  readonly limbs: THREE.Mesh[];
  readonly head: THREE.Mesh;
  x = 0;
  y = 0;
  z = 0;
  face = 0;
  /** 1 = hij is er; als hij naar huis gaat en het terrein af loopt, krimpt hij weg tot 0. */
  here = 1;
  /** Hoe ver hij voorover leunt. */
  lean = 0;
  from: P2 = [0, 0];
  route: P2[] = [];
  s = 0;
  len = 0;
  phase = Math.random() * 6;
  readonly seed = Math.random();
  clock = Math.random() * 20;

  constructor(figure: Figure, readonly size: number) {
    this.obj = figure.group;
    this.limbs = figure.limbs;
    this.head = figure.head;
    this.obj.rotation.order = 'YXZ';
  }

  /** Ga lopen, vanaf `from` langs de punten van `route`. */
  go(from: P2, route: P2[]): void {
    this.from = from;
    this.route = route;
    this.s = 0;
    this.len = routeLength(from, route);
  }

  /** Halverwege omkeren: terug naar waar hij begon. */
  back(): void {
    const b = routeBack(this.from, this.route, this.s);
    this.go(b.from, b.route);
  }

  /** Een stukje verder lopen, met zwaaiende armen en benen. Geeft true als hij er is. */
  walk(dt: number, speed: number): boolean {
    this.s = Math.min(this.len, this.s + dt * speed);
    const p = routeAt(this.from, this.route, this.s);
    this.x = p.x;
    this.z = p.z;
    if (this.len > 1e-6) this.turnTo(p.face, dt);
    this.phase += dt * speed * 10;
    const k = Math.sin(this.phase) * 0.6;
    this.limbs[0].rotation.x = k;
    this.limbs[1].rotation.x = -k;
    this.limbs[2].rotation.x = -k * 0.8;
    this.limbs[3].rotation.x = k * 0.8;
    this.limbs[2].rotation.z = this.limbs[3].rotation.z = 0;
    return this.s >= this.len - 1e-6;
  }

  /** Langzaam draaien naar deze kant. */
  turnTo(face: number, dt: number, rate = 9): void {
    const d = Math.atan2(Math.sin(face - this.face), Math.cos(face - this.face));
    this.face += d * Math.min(1, dt * rate);
  }

  /** Staan zonder te lopen: de benen recht. */
  stand(): void {
    this.limbs[0].rotation.x = this.limbs[1].rotation.x = 0;
  }

  place(bob = 0): void {
    this.obj.visible = this.here > 0.02;
    if (!this.obj.visible) return;
    this.obj.position.set(this.x, this.y + bob, this.z);
    this.obj.rotation.set(this.lean, this.face, 0);
    this.obj.scale.setScalar(this.size * Math.max(0.05, this.here));
  }
}

/** Een route andersom: van het laatste punt terug naar het begin. */
const reverse = (from: P2, route: P2[]): { from: P2; route: P2[] } => ({ from: route[route.length - 1], route: [...route.slice(0, -1).reverse(), from] });

/** Een bord met eten erop, los (op de toonbank en op het dienblad): het bord en de drie soorten eten. */
function loosePlate(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(PLATE_GEO(), CREW_MAT), ...FOOD_GEOS().map(geo => new THREE.Mesh(geo, CREW_MAT)));
  g.visible = false;
  return g;
}
/** Laat op een los bord het eten van kruk `seat` zien. */
function showFood(plate: THREE.Object3D, seat: number): void {
  const v = foodOf(seat);
  plate.children.forEach((c, i) => (c.visible = i === 0 || i - 1 === v));
  plate.visible = true;
}
/** Welk eten er bij kruk `seat` op het bord komt, en welk drankje. */
const foodOf = (seat: number): number => (seat * 7 + Math.floor(seat / 2)) % 3;
const drinkOf = (seat: number): number => (seat * 5 + 1) % DRINKS.length;

// ------------------------------------------------------------ het personeel
type CookState = 'work' | 'wave' | 'shut' | 'leave' | 'gone' | 'come' | 'open';
type WaiterState = 'rest' | 'fetch' | 'take' | 'carry' | 'serve' | 'return' | 'leave' | 'gone' | 'come';
type MusicState = 'play' | 'stand' | 'leave' | 'gone' | 'come' | 'sit';

interface Cook {
  p: Person;
  state: CookState;
  t: number;
  /** Wacht nog zoveel tellen voor hij 's ochtends komt. */
  wait: number;
  /** De eerste kok doet het rolluik en het licht. */
  first: boolean;
  /** Waar hij staat (x), en wat hij doet: roeren in de pan, pannenkoeken bakken, of (alleen) allebei. */
  x: number;
  job: 'pot' | 'pan' | 'both';
  spoon?: THREE.Group;
  pan?: THREE.Group;
  pancake?: THREE.Mesh;
  /** Wanneer hij weer een pannenkoek keert, en wanneer hij weer even proeft. */
  flipAt: number;
  tasteAt: number;
  puffs: THREE.Mesh[];
}
interface Waiter {
  p: Person;
  state: WaiterState;
  t: number;
  wait: number;
  n: number;
  tray: THREE.Group;
  /** De borden op het dienblad, en voor welke krukken. */
  held: THREE.Group[];
  carry: number[];
}
interface Musician {
  p: Person;
  state: MusicState;
  t: number;
  wait: number;
  /** Hoe ver hij zit (1) of staat (0). */
  sit: number;
  notes: THREE.Mesh[];
}
/** Hoe het met een kruk gaat: zit er iemand, sinds wanneer, staat zijn eten er al, en hoeveel heeft hij op. */
interface Seat {
  on: boolean;
  since: number;
  served: boolean;
  /** Het bord: 0 = weg, 1 = staat er (met een boogje als het neergezet wordt). */
  show: number;
  eat: number;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color();

export class RestaurantCrew {
  /** Alles wat beweegt, in de maat van het gebouw (het midden is 0, 0; de voorkant is +z). */
  readonly mesh = new THREE.Group();
  private readonly seats: number;
  private cooks: Cook[] = [];
  private waiters: Waiter[] = [];
  private musician: Musician | null = null;
  private seat: Seat[] = [];
  /** Het eten dat op het vuur staat (klaar om `ready`), en wat er klaarstaat op de toonbank voor de ober. */
  private cooking: { seat: number; ready: number }[] = [];
  private pass: number[] = [];
  private passPlates: THREE.Group[] = [];
  private plates: THREE.InstancedMesh;
  private cups: THREE.InstancedMesh;
  private foods: THREE.InstancedMesh[];
  private shutter: THREE.Mesh;
  private door: THREE.Group;
  private inside: THREE.MeshStandardMaterial;
  private glass: THREE.MeshStandardMaterial;
  private smoke: THREE.Mesh[] = [];
  private floss: THREE.Mesh | null = null;
  private clock = 0;
  private first = true;
  private home = false;
  /** Hoe druk het is (0 tot 1: het deel van de krukken waar iemand zit), rustig meeschuivend. */
  private busy = 0;
  /** Het rolluik (0 = open, 1 = dicht), de deur (0 = dicht, 1 = open), het licht (0 = uit, 1 = aan) en hoe hard de suikerspin draait. */
  private shut = 0;
  private open = 0;
  private light = 1;
  private spin = 0;
  private spun = 0;

  constructor(readonly tier: Tier) {
    const look = LOOK[tier], k = TIER[tier].kitchen, [h0, h1, , y1] = look.hatch;
    this.seats = tierSeats(tier);
    for (let i = 0; i < this.seats; i++) this.seat.push({ on: false, since: 0, served: false, show: 0, eat: 0 });
    // het licht in de keuken en achter de ramen: elk restaurant zijn eigen (het ene restaurant kan al dicht zijn en het andere nog open)
    this.inside = new THREE.MeshStandardMaterial({ color: INSIDE_ON.clone(), emissive: 0xffc36a, emissiveIntensity: 0.4, roughness: 0.9 });
    this.glass = new THREE.MeshStandardMaterial({ color: GLASS_ON.clone(), emissive: 0xffc861, emissiveIntensity: 0.55, roughness: 0.35 });
    this.mesh.add(new THREE.Mesh(INSIDE_GEO(tier), this.inside), new THREE.Mesh(PANES_GEO(tier), this.glass));
    // het rolluik in het luik, en de deur in de rechtermuur (om zijn achterste rand)
    this.shutter = new THREE.Mesh(SHUTTER_GEO(tier), CREW_MAT);
    this.shutter.position.set((h0 + h1) / 2, y1, k.z1 - WALL / 2);
    this.door = new THREE.Group();
    this.door.position.set(k.x1 - WALL / 2, 0, look.door.z - look.door.w / 2);
    const leaf = new THREE.Mesh(DOOR_GEO(tier), CREW_MAT);
    leaf.castShadow = true;
    this.door.add(leaf);
    this.mesh.add(this.shutter, this.door);
    // de borden en bekers op tafel: alle krukken in een paar tekenopdrachten
    const instanced = (geo: THREE.BufferGeometry): THREE.InstancedMesh => {
      const m = new THREE.InstancedMesh(geo, CREW_MAT, this.seats);
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.mesh.add(m);
      return m;
    };
    this.plates = instanced(PLATE_GEO());
    this.cups = instanced(CUP_GEO());
    for (let i = 0; i < this.seats; i++) this.cups.setColorAt(i, C.setHex(DRINKS[drinkOf(i)]));
    this.foods = FOOD_GEOS().map(instanced);
    // de borden die klaarstaan op de toonbank
    for (let i = 0; i < 2; i++) {
      const plate = loosePlate();
      plate.position.set(look.pass + i * 0.11, look.hatch[2] + 0.022, k.z1 + 0.075);
      this.passPlates.push(plate);
      this.mesh.add(plate);
    }
    // de koks: met twee roert de een en bakt de ander pannenkoeken; alleen doet hij allebei
    look.cooks.forEach((x, i) => this.addCook(x, i === 0, look.cooks.length === 1 ? 'both' : i === 0 ? 'pot' : 'pan'));
    for (let n = 0; n < look.waiters; n++) this.addWaiter(n);
    if (look.stage) this.addMusician();
    if (look.chimney) {
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(PUFF_GEO(), SMOKE_MAT);
        this.smoke.push(puff);
        this.mesh.add(puff);
      }
    }
    if (look.candy) {
      this.floss = new THREE.Mesh(FLOSS_GEO(), CREW_MAT);
      this.floss.position.set(look.candy[0], 0.46, look.candy[1]);
      this.mesh.add(this.floss);
    }
  }

  private addCook(x: number, first: boolean, job: Cook['job']): void {
    const look = LOOK[this.tier], k = TIER[this.tier].kitchen;
    const f = makeBareFigure({ shirt: 0xf7f4ec, hat: 0xf7f4ec });
    const hat = new THREE.Mesh(HAT_GEO(), HAT_MAT);
    hat.castShadow = true;
    f.head.add(hat);
    f.group.add(new THREE.Mesh(SCARF_GEO(), CREW_MAT));
    const p = new Person(f, COOK_SIZE);
    const cook: Cook = { p, state: 'work', t: 0, wait: 0, first, x, job, flipAt: 1 + Math.random() * 2, tasteAt: 5 + Math.random() * 6, puffs: [] };
    // de lepel in de rechterhand (om in de pan te roeren), de koekenpan in de linkerhand (allebei) of in de rechter
    if (job !== 'pan') {
      cook.spoon = new THREE.Group();
      cook.spoon.position.y = -0.185;
      // (andersom gedraaid dan de arm: zo hangt de lepel recht naar beneden)
      cook.spoon.rotation.order = 'ZYX';
      cook.spoon.add(new THREE.Mesh(SPOON_GEO(), CREW_MAT));
      p.limbs[2].add(cook.spoon);
      // de pan op het vuur, rechts van hem
      const pot = new THREE.Mesh(POT_GEO(), CREW_MAT);
      pot.position.set(x + STOVE_SIDE, look.hatch[2] + 0.032, k.z1 + STOVE_Z);
      pot.castShadow = true;
      this.mesh.add(pot);
    }
    if (job !== 'pot') {
      cook.pan = new THREE.Group();
      cook.pan.position.y = -0.185;
      cook.pan.rotation.order = 'ZYX';
      cook.pan.add(new THREE.Mesh(PAN_GEO(), CREW_MAT));
      cook.pancake = new THREE.Mesh(PANCAKE_GEO(), CREW_MAT);
      cook.pancake.position.set(0, 0.012, 0.06);
      cook.pan.add(cook.pancake);
      p.limbs[job === 'both' ? 3 : 2].add(cook.pan);
    }
    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(PUFF_GEO(), STEAM_MAT);
      cook.puffs.push(puff);
      this.mesh.add(puff);
    }
    this.mesh.add(p.obj);
    this.cooks.push(cook);
  }

  private addWaiter(n: number): void {
    const f = makeFigure({ shirt: 0xf7f4ec, hat: this.tier === 5 ? 0x2f3a6b : 0xe0584f });
    f.group.add(new THREE.Mesh(APRON_GEO(), CREW_MAT), new THREE.Mesh(BOW_GEO(this.tier), CREW_MAT));
    const p = new Person(f, WAITER_SIZE);
    // het dienblad in de rechterhand, met plek voor twee borden
    const tray = new THREE.Group();
    tray.position.y = -0.19;
    tray.rotation.order = 'ZYX';
    tray.add(new THREE.Mesh(TRAY_GEO(), CREW_MAT));
    const held = [-0.035, 0.035].map(x => {
      const plate = loosePlate();
      plate.position.set(x, 0.006, 0);
      plate.scale.setScalar(0.85);
      tray.add(plate);
      return plate;
    });
    tray.visible = false;
    p.limbs[2].add(tray);
    this.mesh.add(p.obj);
    this.waiters.push({ p, state: 'rest', t: 0, wait: 0, n, tray, held, carry: [] });
  }

  private addMusician(): void {
    const f = makeBareFigure({ shirt: 0x3a3f6e, hat: 0x22201c });
    f.head.add(new THREE.Mesh(TOPHAT_GEO(), CREW_MAT));
    f.group.add(new THREE.Mesh(BOW_GEO(this.tier), CREW_MAT));
    const p = new Person(f, MUSICIAN_SIZE);
    const notes = [0, 1, 2].map(() => {
      const note = new THREE.Mesh(NOTE_GEO(), NOTE_MAT);
      this.mesh.add(note);
      return note;
    });
    this.mesh.add(p.obj);
    this.musician = { p, state: 'play', t: 0, wait: 0, sit: 1, notes };
  }

  /**
   * Elk beeldje. `seated`: op welke krukken nu een gast zit, een bit per kruk (zie ShopSpot.aboard en seatSpot in
   * restaurantplan.ts). `home`: het is nacht, het personeel gaat naar huis (en komt 's ochtends terug).
   */
  update(dt: number, seated: number, home: boolean): void {
    dt = Math.min(0.1, Math.max(0, dt));
    this.clock += dt;
    if (this.first) {
      this.first = false;
      this.home = home;
      this.snap(home);
    } else if (home !== this.home) {
      this.home = home;
      this.turn(home);
    }
    let count = 0;
    for (let i = 0; i < this.seats; i++) if ((seated >> i) & 1) count++;
    this.busy += (count / this.seats - this.busy) * Math.min(1, dt * 0.7);
    this.kitchen(dt, seated);
    for (const cook of this.cooks) this.stepCook(cook, dt);
    for (const waiter of this.waiters) this.stepWaiter(waiter, dt);
    if (this.musician) this.stepMusician(this.musician, dt);
    this.stepThings(dt);
    this.drawPlates();
  }

  // ------------------------------------------------------------ dag en nacht
  /** Het spel is net geladen: iedereen staat meteen op zijn plek (overdag) of is er meteen niet ('s nachts). */
  private snap(home: boolean): void {
    this.shut = home ? 1 : 0;
    this.light = home ? 0 : 1;
    this.open = 0;
    for (const cook of this.cooks) {
      cook.state = home ? 'gone' : 'work';
      cook.p.here = home ? 0 : 1;
      this.atStation(cook);
    }
    for (const w of this.waiters) {
      w.state = home ? 'gone' : 'rest';
      w.p.here = home ? 0 : 1;
      [w.p.x, w.p.z] = restSpot(this.tier, w.n);
      w.p.face = 0;
    }
    const m = this.musician, seat = musicianSeat(this.tier);
    if (m && seat) {
      m.state = home ? 'gone' : 'play';
      m.p.here = home ? 0 : 1;
      m.sit = 1;
      m.p.x = seat.x;
      m.p.z = seat.z;
      m.p.face = seat.face;
    }
  }

  /** De kok op zijn plek achter het luik. */
  private atStation(cook: Cook): void {
    const k = TIER[this.tier].kitchen;
    cook.p.x = cook.x;
    cook.p.z = k.z1 - COOK_IN;
    cook.p.face = 0;
  }

  /** Het wordt nacht (naar huis) of ochtend (terug): iedereen begint aan zijn weg, of keert halverwege om. */
  private turn(home: boolean): void {
    const tier = this.tier;
    this.cooks.forEach((cook, i) => {
      if (home) {
        if (cook.state === 'work' || cook.state === 'open') this.setCook(cook, 'wave');
        else if (cook.state === 'come') {
          if (cook.wait > 0) this.setCook(cook, 'gone');
          else {
            cook.p.back();
            this.setCook(cook, 'leave');
          }
        }
      } else if (cook.state === 'wave' || cook.state === 'shut') this.setCook(cook, cook.first && this.shut > 0 ? 'open' : 'work');
      else if (cook.state === 'leave') {
        cook.p.back();
        this.setCook(cook, 'come');
      } else if (cook.state === 'gone') {
        const r = reverse(...this.cookHome(i));
        cook.p.go(r.from, r.route);
        cook.wait = i * LATER.cook;
        this.setCook(cook, 'come');
      }
    });
    for (const w of this.waiters) {
      if (home) {
        if (w.state === 'gone' || w.state === 'leave') continue;
        if (w.state === 'come') {
          if (w.wait > 0) w.state = 'gone';
          else {
            w.p.back();
            w.state = 'leave';
          }
          continue;
        }
        // eerst terug naar de toonbank (langs de weg die hij kwam) of zijn wandeling afmaken, dan langs het looppad naar huis
        let start: P2 = [w.p.x, w.p.z], way: P2[] = [];
        if (w.state === 'carry' && w.p.route.length > 1) ({ from: start, route: way } = routeBack(w.p.from, w.p.route, w.p.s));
        else if ((w.state === 'carry' || w.state === 'serve') && w.carry.length) way = reverse(pickup(tier), serveRoute(tier, w.carry[0])).route;
        else if (w.state === 'fetch' || w.state === 'return') way = routeAhead(w.p.from, w.p.route, w.p.s);
        // wat hij nog op zijn dienblad had, gaat terug de keuken in
        this.dropTray(w);
        w.p.go(start, [...way, ...homeRoute(tier)]);
        w.state = 'leave';
      } else if (w.state === 'leave') {
        w.p.back();
        w.state = 'come';
      } else if (w.state === 'gone') {
        const out = homeRoute(tier);
        w.p.go(out[out.length - 1], [out[0], restSpot(tier, w.n)]);
        w.wait = LATER.waiter + w.n * 0.9;
        w.state = 'come';
      }
    }
    const m = this.musician;
    if (m) {
      if (home) {
        if (m.state === 'play' || m.state === 'sit') this.setMusic(m, 'stand');
        else if (m.state === 'come') {
          if (m.wait > 0) m.state = 'gone';
          else {
            m.p.back();
            this.setMusic(m, 'leave');
          }
        }
      } else if (m.state === 'stand') this.setMusic(m, 'sit');
      else if (m.state === 'leave') {
        m.p.back();
        this.setMusic(m, 'come');
      } else if (m.state === 'gone') {
        const r = reverse(musicianRoute(tier)[0], musicianRoute(tier).slice(1));
        m.p.go(r.from, r.route);
        m.wait = LATER.musician;
        this.setMusic(m, 'come');
      }
    }
  }

  /** De weg naar huis van kok `i`: vanaf zijn plek (het begin) langs de punten. */
  private cookHome(i: number): [P2, P2[]] {
    const route = cookRoute(this.tier, i);
    return [route[0], route.slice(1)];
  }

  private setCook(cook: Cook, state: CookState): void {
    cook.state = state;
    cook.t = 0;
  }

  private setMusic(m: Musician, state: MusicState): void {
    m.state = state;
    m.t = 0;
  }

  /** Hoe hoog iemand staat: in de keuken op de verhoging, op het podium bovenop, en anders op het terras. */
  private floorAt(x: number, z: number): number {
    const k = TIER[this.tier].kitchen;
    let y = z > k.z0 && z < k.z1 ? KITCHEN_FLOOR * smooth(k.x1 + 0.09, k.x1 - 0.09, x) : 0;
    const stage = LOOK[this.tier].stage;
    if (stage) {
      const [sw, sd] = STAGE_SIZE, dx = Math.abs(x - stage[0]) - sw / 2, dz = Math.abs(z - stage[1]) - sd / 2;
      y = Math.max(y, STAGE_TOP * smooth(0.06, -0.06, Math.max(dx, dz)));
    }
    return y;
  }

  /** Wie het terrein af loopt (achter de achterrand), krimpt weg; wie terugkomt, groeit weer. */
  private hereAt(z: number): number {
    const edge = -TIER[this.tier].d / 2;
    return z >= edge ? 1 : Math.max(0, 1 - (edge - z) / AWAY);
  }

  // ------------------------------------------------------------ de keuken: bestellingen, het eten op tafel
  private kitchen(dt: number, seated: number): void {
    const open = this.cooks.some(c => c.state === 'work' || c.state === 'open'), served = this.waiters.length > 0;
    for (let i = 0; i < this.seats; i++) {
      const s = this.seat[i], on = ((seated >> i) & 1) === 1;
      if (on && !s.on) {
        // er komt iemand zitten: zijn eten gaat op het vuur
        s.on = true;
        s.since = this.clock;
        s.served = false;
        s.eat = 0;
        this.cooking.push({ seat: i, ready: this.clock + COOK_TIME * (1 - 0.45 * this.busy) });
      } else if (!on && s.on) {
        // hij staat op: zijn bord gaat weg, en wat er nog voor hem klaarstond ook
        s.on = false;
        s.served = false;
        this.cooking = this.cooking.filter(o => o.seat !== i);
        this.pass = this.pass.filter(seat => seat !== i);
      }
      if (s.on && s.served) s.eat += dt;
      // het bord komt (met een boogje) of gaat (krimpt weg)
      s.show = s.on && s.served ? Math.min(1, s.show + dt * 3) : Math.max(0, s.show - dt * 4);
    }
    // klaar: zonder ober (of als de keuken dicht is) staat het eten meteen op tafel, anders op de toonbank voor de ober
    for (const order of this.cooking.filter(o => o.ready <= this.clock)) {
      if (served && open) this.pass.push(order.seat);
      else this.seat[order.seat].served = true;
    }
    this.cooking = this.cooking.filter(o => o.ready > this.clock);
    // wie te lang wacht, krijgt zijn eten toch (behalve als de ober het al op zijn dienblad heeft)
    const carried = new Set(this.waiters.flatMap(w => w.carry));
    this.pass = this.pass.filter(seat => {
      if (this.clock - this.seat[seat].since < SELF_SERVE || carried.has(seat)) return true;
      this.seat[seat].served = true;
      return false;
    });
    this.passPlates.forEach((plate, i) => {
      if (i < this.pass.length) showFood(plate, this.pass[i]);
      else plate.visible = false;
    });
  }

  /** De borden, het eten en de bekers op tafel: alleen waar iemand zit, en het eten raakt op. */
  private drawPlates(): void {
    for (let i = 0; i < this.seats; i++) {
      const s = this.seat[i], spot = plateSpot(this.tier, i), k = pop(s.show), food = foodOf(i);
      Q.setFromAxisAngle(UP, (i * 2.4) % (Math.PI * 2));
      V.set(spot.x, TABLE_TOP + 0.002, spot.z);
      this.plates.setMatrixAt(i, M.compose(V, Q, S.setScalar(k)));
      const left = k * (1 - 0.72 * Math.min(1, s.eat / STAY));
      this.foods.forEach((mesh, v) => mesh.setMatrixAt(i, M.compose(V, Q, S.setScalar(v === food ? left : 0))));
      V.set(spot.cupX, TABLE_TOP + 0.002, spot.cupZ);
      this.cups.setMatrixAt(i, M.compose(V, Q, S.setScalar(k)));
    }
    for (const mesh of [this.plates, this.cups, ...this.foods]) mesh.instanceMatrix.needsUpdate = true;
  }

  // ------------------------------------------------------------ de kok
  private stepCook(cook: Cook, dt: number): void {
    const p = cook.p, tier = this.tier, k = TIER[tier].kitchen, look = LOOK[tier];
    cook.t += dt;
    p.clock += dt;
    let doing: string | null = null;
    if (cook.state === 'gone') {
      p.here = 0;
    } else if (cook.state === 'come' && cook.wait > 0) {
      cook.wait -= dt;
      p.here = 0;
      const start = routeAt(p.from, p.route, 0);
      p.x = start.x;
      p.z = start.z;
    } else if (cook.state === 'leave' || cook.state === 'come') {
      this.armsFree(cook);
      const there = p.walk(dt, WALK);
      p.here = this.hereAt(p.z);
      if (there) {
        if (cook.state === 'leave') this.setCook(cook, 'gone');
        else {
          this.atStation(cook);
          this.setCook(cook, cook.first && this.shut > 0.01 ? 'open' : 'work');
        }
      }
    } else {
      // achter het luik: werken, zwaaien, het rolluik dicht- of opendoen
      p.here = 1;
      p.stand();
      p.turnTo(0, dt);
      if (cook.state === 'wave') {
        doing = 'joy';
        this.armsFree(cook);
        const right = p.limbs[2];
        right.rotation.x = -2.75 + Math.sin(cook.t * 9) * 0.1;
        right.rotation.z = Math.sin(cook.t * 9) * 0.45;
        if (cook.t > WAVE_TIME) {
          if (cook.first) this.setCook(cook, 'shut');
          else {
            p.go(...this.cookHome(this.cooks.indexOf(cook)));
            this.setCook(cook, 'leave');
          }
        }
      } else if (cook.state === 'shut' || cook.state === 'open') {
        // de handen omhoog naar het rolluik, en dan met het rolluik mee naar beneden (of andersom)
        const time = cook.state === 'shut' ? SHUT_TIME : OPEN_TIME, u = Math.min(1, cook.t / time);
        this.shut = cook.state === 'shut' ? Math.max(this.shut, u) : Math.min(this.shut, 1 - u);
        this.armsFree(cook);
        const reach = -2.6 + 1.3 * this.shut;
        p.limbs[2].rotation.x = p.limbs[3].rotation.x = reach;
        p.limbs[2].rotation.z = -0.15;
        p.limbs[3].rotation.z = 0.15;
        if (u >= 1 && cook.state === 'shut') {
          // het luik is dicht: licht uit en naar huis (zie lightOn)
          p.go(...this.cookHome(this.cooks.indexOf(cook)));
          this.setCook(cook, 'leave');
        } else if (u >= 1) this.setCook(cook, 'work');
      } else doing = this.cookWork(cook, dt);
    }
    p.y = this.floorAt(p.x, p.z);
    p.place(cook.state === 'work' ? Math.abs(Math.sin(p.clock * (2 + 2 * this.busy))) * 0.006 : 0);
    if (p.obj.visible) setFace(p.head, faceFor(doing, 'fine', p.clock, p.seed));
    // stoom uit de pan en de koekenpan, zolang hij kookt (met meer gasten meer stoom)
    const steaming = cook.state === 'work' ? 1 : 0, rate = 0.5 + 0.7 * this.busy;
    cook.puffs.forEach((puff, i) => {
      // (uit de pan rechts van hem; wie alleen kookt, heeft links ook nog de koekenpan)
      const u = (this.clock * rate + i / cook.puffs.length + Math.abs(cook.x)) % 1;
      const x = cook.x + STOVE_SIDE * (cook.job === 'both' && i === 2 ? -1 : 1) + Math.sin(u * 5 + i) * 0.03;
      puff.visible = steaming > 0 && p.obj.visible;
      if (!puff.visible) return;
      puff.position.set(x, look.hatch[2] + 0.1 + 0.8 * u, k.z1 + STOVE_Z + 0.12 * smooth(0, 0.7, u));
      puff.scale.setScalar((0.022 + 0.04 * u) * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.8 + 0.5 * this.busy) + 0.001);
    });
  }

  /** Geen lepel of koekenpan te zien als hij niet kookt (hij legt ze neer). */
  private armsFree(cook: Cook): void {
    if (cook.spoon) cook.spoon.visible = false;
    if (cook.pan) cook.pan.visible = false;
    cook.p.limbs[2].rotation.z = cook.p.limbs[3].rotation.z = 0;
    cook.p.head.rotation.set(0, 0, 0);
  }

  /** Koken: roeren in de pan (en af en toe proeven) en pannenkoeken keren. Geeft het gezicht dat erbij hoort. */
  private cookWork(cook: Cook, dt: number): string | null {
    const p = cook.p, busy = this.busy, t = p.clock;
    const stir = cook.job !== 'pan' ? p.limbs[2] : null, hold = cook.job === 'pan' ? p.limbs[2] : cook.job === 'both' ? p.limbs[3] : null;
    let doing: string | null = busy > 0.35 ? 'joy' : null;
    // kijkt naar de pan, en af en toe naar de gasten
    p.head.rotation.x = 0.1 + Math.sin(t * 0.6 + p.seed * 9) * 0.1;
    p.head.rotation.y = Math.sin(t * 0.37 + p.seed * 5) * 0.25;
    if (stir && cook.spoon) {
      cook.spoon.visible = true;
      // roeren: de hand draait rondjes boven de pan; met meer gasten sneller. Af en toe even proeven.
      const a = t * (4.5 + 5 * busy), tasting = cook.tasteAt - t;
      if (tasting < 0 && tasting > -1.1) {
        const k = Math.sin((Math.min(1, -tasting / 1.1)) * Math.PI);
        stir.rotation.x = -1.7 - 0.7 * k;
        stir.rotation.z = -0.35 * k;
        p.head.rotation.x = 0.1 * (1 - k);
        doing = k > 0.5 ? 'sip' : doing;
      } else {
        if (tasting <= -1.1) cook.tasteAt = t + 6 + Math.random() * 7;
        stir.rotation.x = -1.68 + Math.sin(a * 2) * 0.08;
        stir.rotation.z = Math.sin(a) * 0.12;
      }
      // de lepel hangt recht naar beneden, de pan in
      cook.spoon.rotation.set(-stir.rotation.x, 0, -stir.rotation.z);
    }
    if (hold && cook.pan && cook.pancake) {
      cook.pan.visible = true;
      // de koekenpan voor zich; om de paar tellen een pannenkoek omhoog die in de lucht omdraait
      const since = t - cook.flipAt, flip = since >= 0 && since < 0.75 ? since / 0.75 : -1;
      if (since >= 0.75) cook.flipAt = t + (2.6 - 1.2 * busy) * (0.75 + Math.random() * 0.5);
      const flick = flip >= 0 ? Math.sin(Math.min(1, flip * 3.5) * Math.PI) : 0;
      hold.rotation.x = -1.55 - 0.32 * flick + Math.sin(t * 3) * 0.03;
      hold.rotation.z = 0;
      cook.pan.rotation.set(-hold.rotation.x, 0, 0);
      cook.pancake.position.y = 0.012 + (flip >= 0 ? 0.26 * 4 * flip * (1 - flip) : 0);
      cook.pancake.rotation.x = flip >= 0 ? Math.PI * 2 * flip : 0;
      if (flip > 0.2 && flip < 0.8) doing = 'joy';
    }
    // de vrije hand (als hij maar een ding doet): op de toonbank, af en toe even strooien
    const free = cook.job === 'pot' ? p.limbs[3] : cook.job === 'pan' ? p.limbs[3] : null;
    if (free) {
      const sprinkle = Math.max(0, Math.sin(t * 0.9 + p.seed * 7)) ** 8;
      free.rotation.x = -1.25 - 0.3 * sprinkle + Math.sin(t * 22) * 0.06 * sprinkle;
      free.rotation.z = 0.12;
    }
    void dt;
    return doing;
  }

  // ------------------------------------------------------------ de ober
  private stepWaiter(w: Waiter, dt: number): void {
    const p = w.p, tier = this.tier;
    w.t += dt;
    p.clock += dt;
    let doing: string | null = null;
    const hurry = this.pass.length > 1 || this.cooking.length > 1 ? HURRY : WALK * 1.15;
    p.lean = 0;
    switch (w.state) {
      case 'gone':
        p.here = 0;
        break;
      case 'come':
      case 'leave':
        if (w.wait > 0) {
          w.wait -= dt;
          p.here = 0;
          break;
        }
        if (p.walk(dt, WALK)) {
          if (w.state === 'leave') w.state = 'gone';
          else this.setWaiter(w, 'rest');
        }
        this.trayArm(w, false);
        p.here = this.hereAt(p.z);
        break;
      case 'rest': {
        p.here = 1;
        p.stand();
        p.turnTo(0, dt);
        // netjes wachten met de handen voor zich, en om zich heen kijken
        this.trayArm(w, false);
        p.limbs[2].rotation.x = p.limbs[3].rotation.x = -0.35;
        p.limbs[2].rotation.z = -0.3;
        p.limbs[3].rotation.z = 0.3;
        p.head.rotation.y = Math.sin(p.clock * 0.5 + w.n * 2) * 0.4;
        // er staat eten klaar op de toonbank (en de andere ober haalt het niet al): ophalen
        if (this.freePlates(w).length) {
          p.head.rotation.y = 0;
          p.go([p.x, p.z], [pickup(tier)]);
          this.setWaiter(w, 'fetch');
        }
        break;
      }
      case 'fetch':
        if (p.walk(dt, hurry)) this.setWaiter(w, 'take');
        this.trayArm(w, false);
        break;
      case 'take': {
        // naar de toonbank gekeerd: de borden op het dienblad, en het blad omhoog
        p.stand();
        p.turnTo(Math.PI, dt, 12);
        const k = Math.min(1, w.t / TAKE_TIME);
        if (!w.carry.length && k > 0.45) {
          const free = this.freePlates(w);
          if (!free.length) {
            this.goRest(w);
            break;
          }
          // een bord, of de twee borden van dezelfde tafel
          const first = free[0], table = plateSpot(tier, first).table, pair = free.find(s => s !== first && plateSpot(tier, s).table === table);
          w.carry = pair === undefined ? [first] : [first, pair];
          this.pass = this.pass.filter(s => !w.carry.includes(s));
          w.carry.forEach((s, i) => showFood(w.held[i], s));
          w.held.forEach((h, i) => (h.visible = i < w.carry.length));
        }
        this.trayArm(w, w.carry.length > 0, k);
        if (k >= 1 && w.carry.length) {
          p.go(pickup(tier), serveRoute(tier, w.carry[0]));
          this.setWaiter(w, 'carry');
        }
        break;
      }
      case 'carry':
        // (eerst lopen, dan het blad: anders zwaait de arm met het blad mee)
        if (p.walk(dt, hurry)) this.setWaiter(w, 'serve');
        this.trayArm(w, true);
        break;
      case 'serve': {
        const seat = w.carry[0], spot = serveSpot(tier, seat), k = Math.min(1, w.t / SERVE_TIME);
        p.stand();
        p.turnTo(spot.face, dt, 12);
        // het blad omlaag naar de tafel en een beetje voorover; halverwege staat het bord op tafel
        const down = Math.sin(k * Math.PI);
        p.limbs[2].rotation.x = -2.2 + 0.85 * down;
        p.lean = 0.16 * down;
        this.levelTray(w);
        doing = 'joy';
        if (k > 0.5 && w.held[0].visible) {
          w.held[0].visible = false;
          if (this.seat[seat].on) this.seat[seat].served = true;
        }
        if (k >= 1) {
          w.carry.shift();
          // het tweede bord (van dezelfde tafel) staat aan de andere kant: een stapje opzij
          if (w.carry.length) {
            showFood(w.held[0], w.carry[0]);
            w.held[1].visible = false;
            const next = serveSpot(tier, w.carry[0]);
            p.go([p.x, p.z], [[next.x, next.z]]);
            this.setWaiter(w, 'carry');
          } else {
            // terug naar de toonbank, langs dezelfde weg, en dan naar zijn wachtplek
            p.go([p.x, p.z], [...reverse(pickup(tier), serveRoute(tier, seat)).route, restSpot(tier, w.n)]);
            this.setWaiter(w, 'return');
          }
        }
        break;
      }
      case 'return':
        if (p.walk(dt, hurry)) this.setWaiter(w, 'rest');
        this.trayArm(w, false);
        break;
    }
    p.y = this.floorAt(p.x, p.z);
    p.place();
    if (p.obj.visible) setFace(p.head, faceFor(doing, 'fine', p.clock, p.seed));
  }

  private setWaiter(w: Waiter, state: WaiterState): void {
    w.state = state;
    w.t = 0;
  }

  /** Terug naar zijn wachtplek. */
  private goRest(w: Waiter): void {
    w.p.go([w.p.x, w.p.z], [restSpot(this.tier, w.n)]);
    this.setWaiter(w, 'return');
  }

  /** De borden op de toonbank die nog niemand komt halen (de andere ober loopt er misschien al heen). */
  private freePlates(w: Waiter): number[] {
    const busy = this.waiters.some(o => o !== w && (o.state === 'fetch' || (o.state === 'take' && !o.carry.length)));
    return busy && this.pass.length < 2 ? [] : this.pass;
  }

  /** Het dienblad: omhoog in de hand (met borden) of weg; `k` laat het langzaam omhoog komen. */
  private trayArm(w: Waiter, up: boolean, k = 1): void {
    w.tray.visible = up;
    if (!up) return;
    w.p.limbs[2].rotation.x = -2.2 * k;
    w.p.limbs[2].rotation.z = 0;
    this.levelTray(w);
  }

  /** Het dienblad blijft recht, hoe de arm ook staat. */
  private levelTray(w: Waiter): void {
    w.tray.rotation.set(-w.p.limbs[2].rotation.x, 0, 0);
  }

  /** Wat er op het dienblad lag, gaat terug: de borden zijn weg. */
  private dropTray(w: Waiter): void {
    w.carry = [];
    w.held.forEach(h => (h.visible = false));
    w.tray.visible = false;
  }

  // ------------------------------------------------------------ de muzikant
  private stepMusician(m: Musician, dt: number): void {
    const p = m.p, seat = musicianSeat(this.tier)!;
    m.t += dt;
    p.clock += dt;
    let doing: string | null = null;
    if (m.state === 'gone') p.here = 0;
    else if ((m.state === 'come' || m.state === 'leave') && m.wait > 0) {
      m.wait -= dt;
      p.here = 0;
    } else if (m.state === 'come' || m.state === 'leave') {
      m.sit = 0;
      p.lean = 0;
      p.head.rotation.x = 0;
      if (p.walk(dt, WALK)) {
        if (m.state === 'leave') m.state = 'gone';
        else this.setMusic(m, 'sit');
      }
      p.here = this.hereAt(p.z);
    } else {
      p.here = 1;
      p.x = seat.x;
      p.z = seat.z;
      p.turnTo(seat.face, dt);
      if (m.state === 'stand' || m.state === 'sit') {
        // opstaan van het bankje (en dan naar huis), of gaan zitten (en dan spelen)
        const k = Math.min(1, m.t / 0.6);
        m.sit = m.state === 'stand' ? 1 - k : k;
        if (k >= 1 && m.state === 'stand') {
          const route = musicianRoute(this.tier);
          p.go(route[0], route.slice(1));
          this.setMusic(m, 'leave');
        } else if (k >= 1) this.setMusic(m, 'play');
      }
      p.limbs[0].rotation.x = p.limbs[1].rotation.x = -1.45 * m.sit;
      const play = m.state === 'play' ? 1 : 0, t = p.clock;
      // spelen: de handen om en om op de toetsen, het lijf wiegt en het hoofd knikt op de maat
      p.limbs[2].rotation.x = -1.2 * Math.max(play, m.sit * 0.5) + play * Math.sin(t * 13) * 0.1;
      p.limbs[3].rotation.x = -1.2 * Math.max(play, m.sit * 0.5) + play * Math.sin(t * 13 + 2.1) * 0.1;
      p.limbs[2].rotation.z = -0.12 * play + play * Math.sin(t * 1.7) * 0.12;
      p.limbs[3].rotation.z = 0.12 * play + play * Math.sin(t * 1.7) * 0.12;
      p.head.rotation.x = play * Math.sin(t * 4.2) * 0.07;
      p.lean = play * (0.08 + Math.sin(t * 2.1) * 0.05);
      doing = play ? (Math.sin(t * 0.4) > 0.3 ? 'stretch' : 'joy') : null;
    }
    // op het bankje zit hij met zijn billen op de zitting; anders staat hij op de vloer of op het podium
    p.y = m.sit > 0 ? (BENCH_TOP - 0.2 * p.size) * m.sit + this.floorAt(p.x, p.z) * (1 - m.sit) : this.floorAt(p.x, p.z);
    p.place();
    if (p.obj.visible) setFace(p.head, faceFor(doing, 'fine', p.clock, p.seed));
    // de muzieknootjes stijgen op uit de vleugel en dwarrelen weg
    const play = m.state === 'play' && p.obj.visible ? 1 : 0;
    m.notes.forEach((note, i) => {
      const u = (this.clock * 0.45 + i / m.notes.length) % 1;
      note.visible = play > 0;
      if (!note.visible) return;
      note.position.set(seat.x + 0.5 + Math.sin(u * 4 + i) * 0.12, 0.62 + u * 0.75, seat.z + 0.08 + i * 0.05);
      note.rotation.set(0, Math.sin(u * 3 + i) * 0.6 - 0.6, Math.sin(u * 6 + i) * 0.3);
      note.scale.setScalar(2 * Math.sin(Math.PI * u) + 0.01);
    });
  }

  // ------------------------------------------------------------ het rolluik, de deur, het licht, de rook en de suikerspin
  private stepThings(dt: number): void {
    const tier = this.tier, look = LOOK[tier], k = TIER[tier].kitchen, [, , y0, y1] = look.hatch;
    // het rolluik (de eerste kok doet het dicht en open, zie stepCook)
    this.shutter.visible = this.shut > 0.01;
    this.shutter.scale.y = Math.max(0.001, this.shut * (y1 - y0 - 0.02));
    // de deur: open als er een kok in de buurt is die naar huis gaat of komt
    const near = this.cooks.some(c => (c.state === 'leave' || c.state === 'come') && c.wait <= 0 && Math.hypot(c.p.x - k.x1, c.p.z - look.door.z) < 0.36);
    this.open = Math.max(0, Math.min(1, this.open + (near ? dt * 3.5 : -dt * 2.2)));
    this.door.rotation.y = -1.45 * smooth(0, 1, this.open);
    // het licht in de keuken
    this.light = Math.max(0, Math.min(1, this.light + (this.lightOn() ? dt : -dt) * LIGHT_RATE));
    this.inside.color.lerpColors(INSIDE_OFF, INSIDE_ON, this.light);
    this.inside.emissiveIntensity = 0.4 * this.light;
    this.glass.color.lerpColors(GLASS_OFF, GLASS_ON, this.light);
    this.glass.emissiveIntensity = 0.55 * this.light;
    // de rook uit de schoorsteen: zolang er gekookt wordt, met meer gasten meer
    const chimney = look.chimney;
    if (chimney) {
      const rate = 0.32 + 0.35 * this.busy;
      this.smoke.forEach((puff, i) => {
        const u = (this.clock * rate + i / this.smoke.length) % 1;
        puff.visible = this.light > 0.05;
        if (!puff.visible) return;
        puff.position.set(chimney[0] + u * 0.18 + Math.sin(u * 6 + i) * 0.03, chimney[1] + u * 0.85, chimney[2] + u * 0.06);
        puff.scale.setScalar((0.05 + 0.1 * u) * Math.sin(Math.PI * Math.min(1, u * 1.1)) * this.light * (0.85 + 0.4 * this.busy) + 0.001);
      });
    }
    // de suikerspin draait zolang het restaurant open is
    if (this.floss) {
      this.spin += ((this.lightOn() ? 1 : 0) - this.spin) * Math.min(1, dt * 1.5);
      this.spun += dt * 7 * this.spin;
      this.floss.rotation.y = this.spun;
      this.floss.scale.set(1, 0.85 + 0.15 * this.spin + Math.sin(this.clock * 5) * 0.03 * this.spin, 1);
      this.floss.visible = this.spin > 0.02;
    }
  }

  /** Staat de kok in de keuken (binnen de muren)? */
  private inKitchen(cook: Cook): boolean {
    const k = TIER[this.tier].kitchen;
    return cook.p.x < k.x1 && cook.p.z > k.z0 && cook.p.z < k.z1;
  }

  /** Brandt het licht in de keuken? Zolang de eerste kok er werkt; uit zodra het luik dicht is, aan zodra hij 's ochtends binnen is. */
  private lightOn(): boolean {
    const cook = this.cooks[0];
    if (!cook) return false;
    if (cook.state === 'work' || cook.state === 'wave' || cook.state === 'open') return true;
    if (cook.state === 'shut') return cook.t < SHUT_TIME;
    if (cook.state === 'come') return cook.wait <= 0 && this.inKitchen(cook);
    return false;
  }
}

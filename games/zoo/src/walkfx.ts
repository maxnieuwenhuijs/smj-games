// Kleine dingen die je in de loopstand ziet gebeuren als je iets aantikt: een muntje dat met een boog in de fontein
// valt en kringen in het water maakt, wat je weggooit dat in de prullenbak vliegt, vlinders en bloemblaadjes als je aan
// de bloemen ruikt, en even vooroverbuigen. Alles wordt één keer gemaakt en daarna hergebruikt. Wat er in het park
// gebeurt (een wens, een schoner park) staat in game.ts.
import * as THREE from 'three';
import { MATTE_MAT, PAINT_MAT, painted, roundBox, toWorldX, toWorldZ, type View } from './view';
import { clearer, inHand } from './walktool';

type V3 = [number, number, number];

interface Flight {
  mesh: THREE.Object3D;
  from: THREE.Vector3;
  to: THREE.Vector3;
  rise: number;
  t: number;
  seconds: number;
  spin: THREE.Vector3;
  size: number;
  /** Krimpt het aan het eind (het verdwijnt in een bak)? */
  shrink: boolean;
  /** Is het van hier (het muntje)? Dan blijft het bewaard voor de volgende keer; anders gaat het weg. */
  own: boolean;
  done?: () => void;
}
interface Ring {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  t: number;
  size: number;
}
interface Flit {
  mesh: THREE.Object3D;
  wings: THREE.Object3D[];
  at: THREE.Vector3;
  t: number;
  life: number;
  turn: number;
  wide: number;
  petal: boolean;
}

const RING_SECONDS = 1.1, RINGS = 3, FLITS = 3, PETALS = 6;
const RING_GEO = new THREE.RingGeometry(0.9, 1, 28).rotateX(-Math.PI / 2);
const WING_COLORS = [0xf08a24, 0x4a90e2, 0xf06aa6], PETAL_COLORS = [0xf48fb5, 0xffffff, 0xffd23f];
const smooth = (k: number): number => {
  const v = Math.max(0, Math.min(1, k));
  return v * v * (3 - 2 * v);
};

/** Het muntje: goud, met een donkere rand en een ster erop. */
function makeCoin(): THREE.Mesh {
  const star = new THREE.CylinderGeometry(0.018, 0.018, 0.013, 5);
  const m = new THREE.Mesh(painted([0xffd23f, new THREE.CylinderGeometry(0.044, 0.044, 0.01, 16)], [0xe5a520, new THREE.TorusGeometry(0.044, 0.0055, 5, 16).rotateX(Math.PI / 2), star]), PAINT_MAT);
  m.castShadow = true;
  return m;
}

/** Een vlinder: een donker lijfje en twee vleugels (elk in een eigen groepje, zodat ze kunnen klappen). */
function makeButterfly(color: number): { mesh: THREE.Group; wings: THREE.Object3D[] } {
  const mesh = new THREE.Group(), wings: THREE.Object3D[] = [];
  mesh.add(new THREE.Mesh(painted([0x3a2a1a, new THREE.CapsuleGeometry(0.006, 0.03, 2, 5).rotateX(Math.PI / 2)]), MATTE_MAT));
  for (const side of [-1, 1]) {
    const wing = new THREE.Group();
    // een vleugel: een groot en een klein rondje, plat
    const geo = painted(
      [color, new THREE.CircleGeometry(0.03, 8).rotateX(-Math.PI / 2).scale(1, 1, 1.25).translate(side * 0.03, 0, -0.012), new THREE.CircleGeometry(0.02, 8).rotateX(-Math.PI / 2).translate(side * 0.022, 0, 0.022)],
      [0xffffff, new THREE.CircleGeometry(0.008, 6).rotateX(-Math.PI / 2).translate(side * 0.036, 0.001, -0.016)],
    );
    wing.add(new THREE.Mesh(geo, FLAT_MAT));
    mesh.add(wing);
    wings.push(wing);
  }
  return { mesh, wings };
}
/** Vleugels en blaadjes zijn plat: van beide kanten te zien. */
const FLAT_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });

/**
 * Je eigen benen als je op een bankje zit: twee bovenbenen naar je knieën en twee onderbenen die naar voren steken, met
 * een schoen eraan. Ze hangen aan de loopcamera en staan dus vast onder in beeld. Elk onderbeen zit in een eigen
 * groepje bij de knie, zodat het kan wiebelen.
 */
function makeLegs(): { root: THREE.Group; shins: THREE.Group[] } {
  const root = new THREE.Group(), shins: THREE.Group[] = [];
  root.add(clearer());
  for (const side of [-1, 1]) {
    const leg = new THREE.Group(), shin = new THREE.Group();
    // het bovenbeen: van de knie (hier) terug naar je heup, die onder het beeld zit
    const thigh = new THREE.CapsuleGeometry(0.046, 0.3, 4, 10).rotateX(Math.PI / 2).translate(0, 0, 0.15);
    leg.add(new THREE.Mesh(painted([0x4a78b8, thigh], [0x3f69a3, new THREE.SphereGeometry(0.05, 10, 8)]), MATTE_MAT));
    // het onderbeen wijst van de knie naar voren en omlaag; de schoen staat met de neus omhoog
    shin.add(new THREE.Mesh(painted(
      [0x4a78b8, new THREE.CapsuleGeometry(0.04, 0.24, 4, 10).rotateX(Math.PI / 2).translate(0, 0, -0.13)],
      [0xf4f1ea, new THREE.CylinderGeometry(0.043, 0.043, 0.03, 10).rotateX(Math.PI / 2).translate(0, 0, -0.268)],
      [0xe0584f, roundBox(0.085, 0.13, 0.075, 0.03, 0, 0.03, -0.31, 0.014)],
      [0xffffff, roundBox(0.09, 0.14, 0.022, 0.012, 0, 0.03, -0.352, 0.006), new THREE.BoxGeometry(0.05, 0.012, 0.012).translate(0, 0.05, -0.27)],
    ), PAINT_MAT));
    leg.add(shin);
    leg.position.set(side * 0.088, -0.245, -0.36);
    // het bovenbeen loopt van de knie schuin omlaag naar je heup
    leg.rotation.set(0.28, side * -0.06, 0);
    root.add(leg);
    shins.push(shin);
  }
  for (const c of root.children) if (!(c as THREE.Mesh).isMesh) inHand(c);
  root.visible = false;
  return { root, shins };
}

export class WalkFx {
  /** Je benen op het bankje: pas gemaakt als je voor het eerst gaat zitten; en hoe ver ze in beeld zijn (0 tot 1). */
  private legs: { root: THREE.Group; shins: THREE.Group[] } | null = null;
  private legsK = 0;
  private legsT = 0;
  private flights: Flight[] = [];
  private coin: THREE.Mesh | null = null;
  private rings: Ring[] = [];
  private nextRing = 0;
  private flits: Flit[] = [];
  /** Even vooroverbuigen: hoe lang al, hoe lang in totaal, en hoe ver. */
  private bend: { t: number; seconds: number; dip: number; lean: number } | null = null;
  private v = new THREE.Vector3();

  constructor(private view: View) {}

  /** Een muntje uit je hand, met een boog naar `to` (rasterpunt en hoogte). Daar aangekomen gebeurt `done`. */
  tossCoin(to: V3, done: () => void): void {
    if (!this.coin) this.view.scene.add((this.coin = makeCoin()));
    // (ligt het vorige nog in de lucht, dan begint dat opnieuw)
    this.flights = this.flights.filter(f => f.mesh !== this.coin);
    this.fly(this.coin, this.view.eyeCam.localToWorld(this.v.set(0.12, -0.14, -0.34)).clone(), to, 0.6, 0.26, false, true, done);
  }

  /**
   * Wat je vasthield vliegt met een boog naar `to` en verdwijnt daar (in de prullenbak). Het ding komt in de wereld te
   * hangen en gaat daarna weg.
   */
  fling(mesh: THREE.Object3D, to: V3, done: () => void): void {
    const from = mesh.getWorldPosition(new THREE.Vector3()), size = mesh.getWorldScale(this.v).x;
    this.view.scene.add(mesh);
    mesh.scale.setScalar(size);
    this.fly(mesh, from, to, 0.5, 0.14, true, false, done);
  }

  private fly(mesh: THREE.Object3D, from: THREE.Vector3, to: V3, seconds: number, rise: number, shrink: boolean, own: boolean, done: () => void): void {
    mesh.visible = true;
    mesh.position.copy(from);
    this.flights.push({
      mesh, from, to: new THREE.Vector3(toWorldX(to[0]), to[2], toWorldZ(to[1])), rise, t: 0, seconds, shrink, own, done, size: mesh.scale.x,
      spin: new THREE.Vector3(9 + Math.random() * 4, 2 + Math.random() * 2, 5 + Math.random() * 3),
    });
  }

  /** Kringen in het water op deze plek: drie, na elkaar, die groter worden en uitdoven. */
  ripple(gx: number, gy: number, h: number, size = 0.5): void {
    for (let i = 0; i < RINGS; i++) {
      let r = this.rings[this.nextRing];
      if (!r) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
        r = this.rings[this.nextRing] = { mesh: new THREE.Mesh(RING_GEO, mat), mat, t: 0, size };
        r.mesh.renderOrder = 2;
        this.view.scene.add(r.mesh);
      }
      this.nextRing = (this.nextRing + 1) % (RINGS * 2);
      r.mesh.position.set(toWorldX(gx), h + 0.012 + i * 0.002, toWorldZ(gy));
      r.mesh.visible = true;
      // de tweede en derde kring beginnen wat later
      r.t = -i * 0.22;
      r.size = size;
    }
  }

  /** Vlinders en bloemblaadjes die opdwarrelen bij de bloemen op deze plek. */
  flutter(gx: number, gy: number, h: number): void {
    if (!this.flits.length) {
      for (let i = 0; i < FLITS; i++) {
        const b = makeButterfly(WING_COLORS[i % WING_COLORS.length]);
        this.flits.push({ ...b, at: new THREE.Vector3(), t: 0, life: 0, turn: 0, wide: 0, petal: false });
      }
      for (let i = 0; i < PETALS; i++) {
        const mesh = new THREE.Mesh(painted([PETAL_COLORS[i % PETAL_COLORS.length], new THREE.CircleGeometry(0.016, 6).scale(1, 1.5, 1)]), FLAT_MAT);
        this.flits.push({ mesh, wings: [], at: new THREE.Vector3(), t: 0, life: 0, turn: 0, wide: 0, petal: true });
      }
      for (const f of this.flits) this.view.scene.add(f.mesh);
    }
    for (const f of this.flits) {
      f.at.set(toWorldX(gx) + (Math.random() - 0.5) * 0.3, h + Math.random() * 0.12, toWorldZ(gy) + (Math.random() - 0.5) * 0.3);
      f.t = -Math.random() * 0.35;
      f.life = f.petal ? 1.5 + Math.random() * 0.6 : 2.6 + Math.random() * 0.8;
      f.turn = Math.random() * Math.PI * 2;
      f.wide = 0.12 + Math.random() * 0.14;
      f.mesh.visible = false;
    }
  }

  /**
   * Elk beeldje: zit je op een bankje (`on`)? Dan komen je benen van onderen in beeld en wiebelen je voeten om en om,
   * zoals een kind dat net niet bij de grond kan.
   */
  sit(on: boolean, dt: number): void {
    if (!on && this.legsK <= 0) return;
    if (!this.legs) {
      this.legs = makeLegs();
      const cam = this.view.eyeCam;
      cam.add(this.legs.root);
      if (!cam.parent) this.view.scene.add(cam);
    }
    this.legsK = on ? Math.min(1, this.legsK + dt * 2.5) : Math.max(0, this.legsK - dt * 4);
    this.legsT += dt;
    const { root, shins } = this.legs, k = smooth(this.legsK);
    root.visible = this.legsK > 0;
    root.position.y = -0.3 * (1 - k);
    shins.forEach((s, i) => {
      // (het onderbeen hangt van de knie schuin omlaag naar voren)
      s.rotation.x = -0.6 + Math.sin(this.legsT * 3.1 + i * Math.PI) * 0.22 * k;
    });
  }

  /** Even vooroverbuigen (aan de bloemen ruiken): je ogen zakken en gaan een stukje naar voren, en komen weer terug. */
  bow(seconds: number, dip: number, lean: number): void {
    this.bend = { t: 0, seconds, dip, lean };
  }

  update(dt: number): void {
    if (this.flights.length) {
      for (const f of this.flights) {
        f.t += dt;
        const k = Math.min(1, f.t / f.seconds);
        f.mesh.position.lerpVectors(f.from, f.to, k);
        f.mesh.position.y += Math.sin(k * Math.PI) * f.rise;
        f.mesh.rotation.x += f.spin.x * dt;
        f.mesh.rotation.y += f.spin.y * dt;
        f.mesh.rotation.z += f.spin.z * dt;
        if (f.shrink) f.mesh.scale.setScalar(f.size * (1 - 0.75 * smooth((k - 0.6) / 0.4)));
        if (k < 1) continue;
        if (f.own) f.mesh.visible = false;
        else f.mesh.parent?.remove(f.mesh);
        f.done?.();
      }
      this.flights = this.flights.filter(f => f.t < f.seconds);
    }
    for (const r of this.rings) {
      if (!r?.mesh.visible) continue;
      r.t += dt;
      const k = r.t / RING_SECONDS;
      if (k >= 1) {
        r.mesh.visible = false;
        continue;
      }
      const u = Math.max(0, k);
      r.mesh.scale.setScalar(Math.max(0.001, r.size * (0.15 + 0.85 * Math.sqrt(u))));
      r.mat.opacity = k < 0 ? 0 : 0.7 * (1 - u) * (1 - u);
    }
    for (const f of this.flits) {
      if (f.life <= 0) continue;
      f.t += dt;
      if (f.t < 0) continue;
      const k = f.t / f.life;
      if (k >= 1) {
        f.life = 0;
        f.mesh.visible = false;
        continue;
      }
      f.mesh.visible = true;
      // in een wijder wordende kring omhoog; een blaadje dwarrelt daarna weer omlaag
      const a = f.turn + f.t * (f.petal ? 3.2 : 2.2), r = f.wide * (0.3 + k), up = f.petal ? Math.sin(k * Math.PI) * 0.45 : k * 0.7 + Math.sin(f.t * 5) * 0.03;
      f.mesh.position.set(f.at.x + Math.cos(a) * r, f.at.y + up, f.at.z + Math.sin(a) * r);
      f.mesh.scale.setScalar(Math.min(1, k * 8, (1 - k) * 5) * (f.petal ? 1.3 : 1.7));
      if (f.petal) f.mesh.rotation.set(f.t * 5, a, f.t * 3);
      else {
        // de neus in de vliegrichting, en de vleugels klappen
        f.mesh.rotation.set(0, -a, 0);
        const flap = Math.sin(f.t * 34) * 0.95;
        f.wings[0].rotation.z = -0.25 - flap;
        f.wings[1].rotation.z = 0.25 + flap;
      }
    }
    const b = this.bend;
    if (b) {
      b.t += dt;
      const k = b.t / b.seconds;
      // snel omlaag, even blijven, rustig weer omhoog
      const down = k >= 1 ? 0 : smooth(k / 0.25) * (1 - smooth((k - 0.7) / 0.3));
      this.view.eyeDip = -b.dip * down;
      this.view.eyeLean = b.lean * down;
      if (k >= 1) this.bend = null;
    }
  }

  /** Uit de loopstand: alles is meteen weg. */
  clear(): void {
    for (const f of this.flights) {
      if (f.own) f.mesh.visible = false;
      else f.mesh.parent?.remove(f.mesh);
    }
    this.flights = [];
    for (const r of this.rings) if (r) r.mesh.visible = false;
    for (const f of this.flits) {
      f.life = 0;
      f.mesh.visible = false;
    }
    if (this.bend) this.view.eyeDip = this.view.eyeLean = 0;
    this.bend = null;
    this.legsK = 0;
    if (this.legs) this.legs.root.visible = false;
  }
}

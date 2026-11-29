// Je eigen hand bij het spelen met een dier in de loopstand (zie animalplay.ts): rechtsonder in beeld, zoals in een
// spel waarin je zelf rondloopt. De hand houdt de bal of de stok vast tot je gooit, steekt zich uit om aan te laten
// snuffelen, trekt aan het touw en borstelt of kriebelt met de veer. Hij hangt aan de camera van de loopstand en
// beweegt dus mee als je rondkijkt. De modellen (de hand met zijn mouw, de borstel, de veer) staan in playtoys.ts.
import * as THREE from 'three';
import { spring } from './playmotion';
import { FIST_GRIP, makeBrush, makeFeather, makeHand, makeHandle, type HandPose } from './playtoys';

/** Wat de hand doet. */
export type HandMode = 'off' | 'offer' | 'hold' | 'grip' | 'rope' | 'brush' | 'feather';

/**
 * Per stand: welke hand erbij hoort, waar hij staat gezien vanuit je ogen ([naar rechts, omhoog, naar je toe]) en hoe
 * hij gedraaid is (radialen).
 */
type Pose = { hand: HandPose; at: [number, number, number]; turn: [number, number, number] };
const POSES: Record<Exclude<HandMode, 'off'>, Pose> = {
  // een open hand, uitgestoken naar het dier
  offer: { hand: 'open', at: [0.075, -0.17, -0.42], turn: [0.3, -0.15, 0.1] },
  // de bal ligt op je open hand; de stok houd je in je vuist
  hold: { hand: 'open', at: [0.145, -0.205, -0.4], turn: [0.12, -0.25, 0.1] },
  grip: { hand: 'fist', at: [0.15, -0.165, -0.38], turn: [0.3, -0.45, -0.4] },
  rope: { hand: 'fist', at: [0.105, -0.16, -0.37], turn: [0.25, -0.12, 0.02] },
  // de borstel zit met een band om je vlakke hand; de veer houd je vast als een toverstokje
  brush: { hand: 'flat', at: [0.175, -0.215, -0.39], turn: [-0.2, -0.3, -0.12] },
  feather: { hand: 'wand', at: [0.165, -0.2, -0.38], turn: [-0.25, -0.25, -0.1] },
};
/** Zo ver onder het beeld wacht de hand als hij er niet is. */
const BELOW = 0.3;

const smooth = (k: number): number => {
  const v = Math.max(0, Math.min(1, k));
  return v * v * (3 - 2 * v);
};

export class PlayHand {
  /** Hangt aan de camera: alles hierin staat vast in beeld. */
  readonly root = new THREE.Group();
  /** Hier ligt wat je vasthoudt (de bal op je hand, de stok in je vuist): hang het ding hieraan. */
  readonly palm = new THREE.Group();
  /** Waar het touw aan het handvat vastzit. */
  readonly knot = new THREE.Object3D();
  mode: HandMode = 'off';
  private hands: Record<HandPose, THREE.Mesh> = { fist: makeHand('fist'), open: makeHand('open'), flat: makeHand('flat'), wand: makeHand('wand') };
  private handle = makeHandle();
  private brush = makeBrush();
  private feather = makeFeather();
  /** Hoe ver de hand in beeld is (0 onder het beeld, 1 op zijn plek). */
  private shown = 0;
  private clock = 0;
  /** Een rukje naar je toe (touwtrekken), als veer; en hoe ver de zwaai van een worp is (0 tot 1). */
  private yank = 0;
  private yankSpeed = 0;
  private swing = -1;
  private onRelease: (() => void) | null = null;
  /** Borstelen: waar je vinger is (in het beeld van de camera), en hoe hard je veegt. */
  private point: THREE.Vector3 | null = null;
  private stroke = 0;
  private at = new THREE.Vector3(0, -BELOW, -0.4);
  private pose: Pose = POSES.hold;

  constructor() {
    // het handvat ligt in de vuist, en het touw gaat tussen de vingers door naar voren
    this.handle.position.set(...FIST_GRIP);
    this.knot.position.set(FIST_GRIP[0], FIST_GRIP[1], FIST_GRIP[2] - 0.014);
    // de rug van de borstel ligt tegen je handpalm (de vlakke hand: vingers omhoog, de palm naar voren)
    this.brush.position.set(0, 0.045, -0.014);
    // de schacht van de veer steekt boven uit je vuist, schuin naar voren
    this.feather.position.set(FIST_GRIP[1], 0.004, FIST_GRIP[2]);
    this.feather.rotation.set(-0.95, 0, 0.12);
    this.root.add(...Object.values(this.hands), this.handle, this.brush, this.feather, this.palm, this.knot);
    this.root.visible = false;
  }

  /** Hang de hand aan de camera van de loopstand (een camera tekent zijn kinderen alleen als hij zelf in de scène hangt). */
  attach(eye: THREE.Camera, scene: THREE.Scene): void {
    if (this.root.parent !== eye) eye.add(this.root);
    if (!eye.parent) scene.add(eye);
  }

  detach(): void {
    this.root.parent?.remove(this.root);
    this.set('off');
    this.shown = 0;
    this.root.visible = false;
  }

  /** De hand gaat iets anders doen. Wisselt hij van ding, dan zakt hij eerst even weg. */
  set(mode: HandMode): void {
    if (mode === this.mode) return;
    if (mode !== 'off' && this.mode !== 'off') this.shown = Math.min(this.shown, 0.3);
    this.mode = mode;
    this.swing = -1;
    this.onRelease = null;
    this.point = null;
    if (mode === 'off') return;
    this.pose = POSES[mode];
    for (const [pose, mesh] of Object.entries(this.hands)) mesh.visible = pose === this.pose.hand;
    this.handle.visible = mode === 'rope';
    this.brush.visible = mode === 'brush';
    this.feather.visible = mode === 'feather';
    // de bal ligt op de palm (de open hand heeft de palm omhoog); de stok steekt dwars door de vuist
    if (this.pose.hand === 'open') this.palm.position.set(0.002, 0.015, -0.018);
    else this.palm.position.set(...FIST_GRIP);
  }

  /** Een rukje aan het touw: de hand schiet naar je toe en veert terug. */
  pull(strength = 1): void {
    this.yankSpeed += 1.1 * strength;
  }

  /** Het dier rukt terug: de hand wordt even naar voren getrokken. */
  jerk(strength = 1): void {
    this.yankSpeed -= 0.7 * strength;
  }

  /** Gooien: de hand zwaait naar achteren en dan naar voren; op het hoogste punt laat hij los (`release`). */
  toss(release: () => void): void {
    this.swing = 0;
    this.onRelease = release;
  }

  /**
   * Borstelen: je vinger is hier op het scherm (van -1 tot 1, zoals de camera het ziet), of null als je loslaat.
   * `speed`: hoe hard je veegt (pixels per tel), voor het wiebelen van de borstel.
   */
  rub(ndc: [number, number] | null, cam: THREE.PerspectiveCamera, speed = 0): void {
    if (!ndc) {
      this.point = null;
      return;
    }
    // een punt op ruim 40 centimeter voor je ogen, recht onder je vinger
    const d = 0.43, h = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * d;
    (this.point ??= new THREE.Vector3()).set(ndc[0] * h * cam.aspect, ndc[1] * h, -d);
    this.stroke = Math.min(1, speed / 500);
  }

  /** Elk beeldje. `bob`: hoe ver je al gelopen hebt (voor het meewiebelen met je stapjes). */
  update(dt: number, bob = 0): void {
    this.clock += dt;
    const want = this.mode === 'off' ? 0 : 1;
    this.shown += Math.sign(want - this.shown) * Math.min(Math.abs(want - this.shown), dt * 3.6);
    this.root.visible = this.shown > 0.01;
    if (!this.root.visible) return;
    [this.yank, this.yankSpeed] = spring(this.yank, this.yankSpeed, 0, dt, 150, 13);
    const p = this.pose, k = smooth(this.shown), idle = Math.sin(this.clock * 1.7) * 0.004;
    const x = p.at[0] + Math.sin(bob) * 0.005;
    let y = p.at[1] - BELOW * (1 - k) + idle + Math.abs(Math.cos(bob)) * 0.006, z = p.at[2];
    let [rx, ry, rz] = p.turn;
    // een rukje: naar je toe en een beetje omlaag, met de pols mee
    z += this.yank * 0.09;
    y -= Math.abs(this.yank) * 0.02;
    rx += this.yank * 0.35;
    if (this.swing >= 0) {
      // de worp: eerst naar achteren en omlaag, dan in één zwaai naar voren en omhoog
      this.swing += dt / 0.3;
      const s = this.swing, back = s < 0.4 ? smooth(s / 0.4) : 1 - smooth((s - 0.4) / 0.25), fwd = s < 0.4 ? 0 : smooth((s - 0.4) / 0.25) * (1 - smooth((s - 0.65) / 0.35));
      z += 0.07 * back - 0.13 * fwd;
      y += -0.035 * back + 0.09 * fwd;
      rx += 0.5 * back - 0.75 * fwd;
      if (s >= 0.55 && this.onRelease) {
        const release = this.onRelease;
        this.onRelease = null;
        release();
      }
      if (s >= 1) this.swing = -1;
    }
    const tool = this.mode === 'brush' || this.mode === 'feather';
    if (tool && this.point) {
      // borstelen: de hand gaat naar je vinger toe en wiebelt met elke haal
      const wag = Math.sin(this.clock * 26) * this.stroke, f = Math.min(1, dt * 22);
      // de borstel ligt onder je vinger; van de veer komt de punt daar, dus je hand blijft er een stuk onder
      const [ox, oy, oz] = this.mode === 'feather' ? [0.05, -0.14, 0.06] : [0.01, -0.05, 0];
      this.at.x += (this.point.x + ox - this.at.x) * f;
      this.at.y += (this.point.y + oy - this.at.y) * f;
      this.at.z += (this.point.z + oz - this.at.z) * f;
      rz += wag * 0.3;
      rx += wag * 0.1 + (this.mode === 'feather' ? 0.25 : 0.15);
      ry *= 0.4;
    } else {
      const f = tool ? Math.min(1, dt * 9) : 1;
      this.at.x += (x - this.at.x) * f;
      this.at.y += (y - this.at.y) * f;
      this.at.z += (z - this.at.z) * f;
    }
    this.root.position.copy(this.at);
    this.root.rotation.set(rx, ry, rz);
  }
}

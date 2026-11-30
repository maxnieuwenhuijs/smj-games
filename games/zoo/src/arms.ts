// Je eigen arm in de loopstand: een hand die iets vasthoudt, met een losse mouw die van je pols naar je elleboog
// loopt (rechts- of linksonder, net buiten beeld). De hand hangt aan het ding dat je vasthoudt en beweegt daarmee mee;
// de mouw wijst elk beeldje opnieuw van de pols naar de elleboog. Zo buigt je pols vanzelf als je een bezem zwaait of
// een emmer kantelt, en hoeft er geen arm met botten te zijn. De hand zelf staat in playtoys.ts.
import * as THREE from 'three';
import { FIST_GRIP, makeBareHand, makeSleeve, type HandPose } from './playtoys';

const UP = new THREE.Vector3(0, 1, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const V = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion();
/** Waar je elleboog is, gezien vanuit je ogen (rechts, omhoog, naar je toe): rechtsonder, net buiten beeld. */
const ELBOW: [number, number, number] = [0.33, -0.56, 0.1];

export class Arm {
  /** De hand: hij hangt aan het ding dat je vasthoudt. */
  readonly hand: THREE.Mesh;
  /** De mouw: hij hangt aan de groep die vast in beeld staat (onder de camera). */
  readonly sleeve: THREE.Mesh;
  private wrist: THREE.Vector3;
  /** Houdt de hand een steel vast die langs z loopt? Dan: waar op de steel. De hand draait er dan zelf omheen. */
  private stick: number | null = null;

  /** `left`: je linkerarm (de hand in spiegelbeeld, de elleboog linksonder). `turn`: zie `makeBareHand`. */
  constructor(pose: HandPose, readonly left = false, turn?: [number, number, number]) {
    const h = makeBareHand(pose, turn);
    this.hand = h.mesh;
    this.wrist = h.wrist;
    if (left) this.hand.scale.x = -1;
    this.sleeve = makeSleeve();
  }

  /** Hang de hand aan `on` (het ding dat je vasthoudt) en de mouw aan `frame` (vast in beeld). */
  attach(on: THREE.Object3D, frame: THREE.Object3D): this {
    on.add(this.hand);
    frame.add(this.sleeve);
    return this;
  }

  /** De vuist om een steel die langs z loopt, op plek `z`: de hand draait elk beeldje om de steel naar je elleboog toe. */
  onStick(z: number): this {
    this.stick = z;
    return this;
  }

  /** Waar je elleboog is, in de ruimte van `frame`. */
  private elbow(out: THREE.Vector3): THREE.Vector3 {
    return out.set(this.left ? -ELBOW[0] : ELBOW[0], ELBOW[1], ELBOW[2]);
  }

  /** Elk beeldje, nadat het ding is neergezet: de hand draait om de steel, en de mouw loopt van de pols naar de elleboog. */
  aim(): void {
    const frame = this.sleeve.parent, on = this.hand.parent;
    if (!frame || !on) return;
    frame.updateWorldMatrix(true, false);
    on.updateWorldMatrix(true, false);
    if (this.stick !== null) {
      // de kant van de elleboog, gezien vanuit de steel: daar wijst de pols heen (zo ver als dat om de steel heen kan)
      on.worldToLocal(frame.localToWorld(this.elbow(V)));
      const side = this.left ? -1 : 1, roll = Math.atan2(side * V.y, side * V.x);
      Q.setFromAxisAngle(Z, roll).multiply(Q2.setFromAxisAngle(Y, (side * Math.PI) / 2));
      this.hand.quaternion.copy(Q);
      this.hand.position.set(FIST_GRIP[0], FIST_GRIP[1], FIST_GRIP[2]).applyQuaternion(Q).negate();
      this.hand.position.z += this.stick;
    }
    this.hand.updateWorldMatrix(false, false);
    frame.worldToLocal(V.copy(this.wrist).applyMatrix4(this.hand.matrixWorld));
    this.elbow(D).sub(V).normalize();
    this.sleeve.position.copy(V).addScaledVector(D, -0.014);
    this.sleeve.quaternion.setFromUnitVectors(UP, D);
    this.sleeve.visible = this.hand.visible;
  }
}

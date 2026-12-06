// Een eigen laag beweging over de botten van een diermodel. Elk model heeft dezelfde tien botten (zie tools/animals):
// root, body, head, lids, vier poten en twee staartbotten. In rust staan ze allemaal recht: x is links, y is omhoog en
// z is vooruit. De clips uit het model (Idle, Run, Happy, ...) sturen elk bot aan; hier komt daar een eigen draaiing
// bovenop: een kop die knikt, een staart die kwispelt, poten die schrap staan, ogen die dichtgaan. Zo krijgt een
// kunstje echte beweging in het lijf, in plaats van alleen het hele dier dat draait of springt.
//
// De animatiespeler schrijft een bot alleen opnieuw als de clip het verandert. Daarom wordt elke eigen draaiing voor
// de volgende beurt weer teruggezet (`restore`): anders zou een poot die in de clip stilstaat steeds verder draaien.
import * as THREE from 'three';

/** Wat er één keer per model gemeten wordt (zie `measureRig`); alle dieren van dat model delen het. */
export interface RigInfo {
  /** De punt van de snuit of snavel, gezien vanuit het kopbot (model-eenheden): daar draagt het dier een bal of stok. */
  muzzle: [number, number, number];
  /** Zo ver schuiven de oogleden om de ogen dicht te doen (uit de clip Sleep), of null als het model dat niet heeft. */
  shut: [number, number, number] | null;
  /** De kleur van de vacht (het gemiddelde van de romp), voor sterretjes en plukjes haar in de kleur van het dier. */
  coat: number;
  /** Zo hoog zit het draaipunt van de achterpoten en van de voorpoten (model-eenheden). */
  hip: number;
  shoulder: number;
  /** Zo ver naar voren zit het draaipunt van de voorpoten (model-eenheden): om aan een tak te hangen (zie aloft.ts). */
  shoulderZ?: number;
  /** De voorpoten staan op de grond (een viervoeter). Niet: het zijn armen, vleugels of vinnen. */
  frontLegs: boolean;
  /** Het model heeft achterpoten (een dolfijn, rog of zeehond niet). */
  hindLegs: boolean;
  /** De romp: hoe hoog het midden zit, de halve breedte en de halve hoogte (model-eenheden). Voor het omrollen. */
  body: [number, number, number];
  /** Het draaipunt van de kop (onderaan de nek): hoe hoog en hoe ver naar voren (model-eenheden). Voor het nekvel (scruff.ts). */
  neck: [number, number];
}

const BONES = ['body', 'head', 'lids', 'leg_FL', 'leg_FR', 'leg_HL', 'leg_HR', 'tail1', 'tail2'] as const;
type BoneName = (typeof BONES)[number];
/** Voor een model zonder botten of zonder meting: veilige waarden, zodat er niets raars gebeurt. */
const NO_INFO: RigInfo = { muzzle: [0, 0, 0.3], shut: null, coat: 0xd9c9a8, hip: 0.4, shoulder: 0.4, frontLegs: true, hindLegs: true, body: [0.5, 0.25, 0.25], neck: [0.6, 0.3] };

/** Het bot waar een hoekpunt het meest aan hangt. */
function mainBone(joints: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, weights: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number): number {
  let best = 0;
  for (let k = 1; k < 4; k++) if (weights.getComponent(i, k) > weights.getComponent(i, best)) best = k;
  return joints.getComponent(i, best);
}

/**
 * Meet een net geladen model (nog in rust): de punt van de snuit, hoe de ogen dichtgaan, de kleur van de vacht en hoe
 * de poten erbij staan. Mist een model iets (geen botten, geen kleuren), dan komen er veilige waarden uit en houdt
 * het dier gewoon zijn oude gedrag.
 */
export function measureRig(scene: THREE.Object3D, clips: readonly THREE.AnimationClip[]): RigInfo {
  scene.updateMatrixWorld(true);
  const info: RigInfo = { ...NO_INFO, muzzle: [...NO_INFO.muzzle], body: [...NO_INFO.body], neck: [...NO_INFO.neck] };
  const v = new THREE.Vector3(), at = new THREE.Vector3();
  const head: THREE.Vector3[] = [];
  const low: Partial<Record<BoneName, number>> = {}, count: Partial<Record<BoneName, number>> = {};
  let top = 0, r = 0, g = 0, b = 0, n = 0, bodyLow = Infinity, bodyHigh = -Infinity, bodyWide = 0;
  let headBone: THREE.Object3D | null = null;
  scene.traverse(o => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh || !mesh.skeleton) return;
    const pos = mesh.geometry.getAttribute('position'), joints = mesh.geometry.getAttribute('skinIndex'), weights = mesh.geometry.getAttribute('skinWeight');
    const color = mesh.geometry.getAttribute('color');
    if (!pos || !joints || !weights) return;
    const names = mesh.skeleton.bones.map(bone => bone.name);
    headBone ??= mesh.skeleton.bones.find(bone => bone.name === 'head') ?? null;
    for (let i = 0; i < pos.count; i++) {
      const name = names[mainBone(joints, weights, i)] as BoneName;
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      top = Math.max(top, v.y);
      count[name] = (count[name] ?? 0) + 1;
      low[name] = Math.min(low[name] ?? Infinity, v.y);
      if (name === 'head') head.push(v.clone());
      if (name === 'body') {
        bodyLow = Math.min(bodyLow, v.y);
        bodyHigh = Math.max(bodyHigh, v.y);
        bodyWide = Math.max(bodyWide, Math.abs(v.x));
      }
      if (name === 'body' && color) {
        r += color.getX(i);
        g += color.getY(i);
        b += color.getZ(i);
        n++;
      }
    }
  });
  if (n) info.coat = new THREE.Color().setRGB(r / n, g / n, b / n, THREE.LinearSRGBColorSpace).getHex();
  if (bodyHigh > bodyLow && bodyWide > 0) info.body = [(bodyLow + bodyHigh) / 2, bodyWide, (bodyHigh - bodyLow) / 2];
  const pivot = (name: BoneName): THREE.Vector3 | null => {
    const bone = scene.getObjectByName(name);
    return bone ? bone.getWorldPosition(new THREE.Vector3()) : null;
  };
  const hip = pivot('leg_HL'), shoulder = pivot('leg_FL'), neck = pivot('head');
  if (hip) info.hip = hip.y;
  if (shoulder) info.shoulder = shoulder.y;
  if (neck) info.neck = [neck.y, neck.z];
  if (shoulder) info.shoulderZ = shoulder.z;
  info.hindLegs = (count.leg_HL ?? 0) > 0;
  // een voorpoot die tot (bijna) op de grond komt, is een poot om op te staan; anders een arm, vleugel of vin
  info.frontLegs = (count.leg_FL ?? 0) > 0 && info.hindLegs && (low.leg_FL ?? 1) < top * 0.12;
  if (headBone && head.length) {
    // de snuit: het voorste stukje van de kop, in het midden, en daarvan de onderste helft (daar zit de bek)
    (headBone as THREE.Object3D).getWorldPosition(at);
    let z0 = Infinity, z1 = -Infinity;
    for (const p of head) {
      z0 = Math.min(z0, p.z);
      z1 = Math.max(z1, p.z);
    }
    const front = head.filter(p => p.z > z1 - (z1 - z0) * 0.14);
    let y0 = Infinity, y1 = -Infinity;
    for (const p of front) {
      y0 = Math.min(y0, p.y);
      y1 = Math.max(y1, p.y);
    }
    info.muzzle = [0, y0 + (y1 - y0) * 0.4 - at.y, z1 - at.z];
  }
  // de ogen dicht: zo ver schuiven de oogleden in de clip Sleep, vergeleken met het begin van Idle (ogen open)
  const lids = (clip: string): THREE.KeyframeTrack | undefined => clips.find(c => c.name === clip)?.tracks.find(t => t.name === 'lids.position');
  const open = lids('Idle'), shut = lids('Sleep');
  if (open && shut && open.values.length >= 3 && shut.values.length >= 3) {
    const d: [number, number, number] = [shut.values[0] - open.values[0], shut.values[1] - open.values[1], shut.values[2] - open.values[2]];
    if (Math.hypot(...d) > 1e-4) info.shut = d;
  }
  return info;
}

/**
 * Wat er dit beeldje boven op de clip komt, in radialen. Alles staat op nul tot een kunstje er iets in zet (zie
 * `place` in animal.ts); wat nul blijft, kost niets.
 */
export class BonePose {
  /** De kop: knikken (plus is omlaag), draaien (plus is naar links) en scheef houden. */
  nod = 0;
  turn = 0;
  tilt = 0;
  /** De staart: opzij (kwispelen), omhoog, en de punt die nog wat verder doorzwiept. */
  wag = 0;
  tailUp = 0;
  whip = 0;
  /** De poten: naar voren (min) of naar achteren (plus). */
  fl = 0;
  fr = 0;
  hl = 0;
  hr = 0;
  /** De voorpoten (of armen, vleugels, vinnen) en de achterpoten naar buiten. */
  spread = 0;
  splay = 0;
  /** De oogleden: 0 open, 1 dicht. */
  shut = 0;

  clear(): void {
    this.nod = this.turn = this.tilt = this.wag = this.tailUp = this.whip = 0;
    this.fl = this.fr = this.hl = this.hr = this.spread = this.splay = this.shut = 0;
  }

  /** Beide voorpoten, of beide achterpoten, tegelijk. */
  front(a: number): void {
    this.fl += a;
    this.fr += a;
  }

  hind(a: number): void {
    this.hl += a;
    this.hr += a;
  }
}

interface Joint {
  bone: THREE.Object3D;
  /** Wat de clip er dit beeldje van maakte: dat komt terug voor de animatiespeler weer aan de beurt is. */
  q: THREE.Quaternion;
  p: THREE.Vector3;
  moved: boolean;
}

const E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion();

/** De botten van één dier, met de eigen laag erbovenop. Een bot dat ontbreekt wordt overgeslagen. */
export class Rig {
  readonly info: RigInfo;
  private joints: Partial<Record<BoneName, Joint>> = {};
  private dirty = false;

  constructor(root: THREE.Object3D) {
    this.info = (root.userData.rig as RigInfo | undefined) ?? NO_INFO;
    root.traverse(o => {
      if ((BONES as readonly string[]).includes(o.name) && (o as THREE.Bone).isBone) this.joints[o.name as BoneName] = { bone: o, q: new THREE.Quaternion(), p: new THREE.Vector3(), moved: false };
    });
  }

  /** Heeft dit model een kop om te bewegen? Zo niet, dan doet de hele laag niets. */
  get ok(): boolean {
    return !!this.joints.head;
  }

  /** Alles terug naar wat de clip ervan maakte. Vóór de animatiespeler, en vóór er een nieuwe houding overheen gaat. */
  restore(): void {
    if (!this.dirty) return;
    this.dirty = false;
    for (const name of BONES) {
      const j = this.joints[name];
      if (!j?.moved) continue;
      j.bone.quaternion.copy(j.q);
      j.bone.position.copy(j.p);
      j.moved = false;
    }
  }

  private turn(name: BoneName, rx: number, ry: number, rz: number): void {
    const j = this.joints[name];
    if (!j || (!rx && !ry && !rz)) return;
    if (!j.moved) {
      j.q.copy(j.bone.quaternion);
      j.p.copy(j.bone.position);
      j.moved = true;
    }
    // om de assen van het lijf (het bot erboven): x knikt, y draait, z kantelt
    j.bone.quaternion.premultiply(Q.setFromEuler(E.set(rx, ry, rz)));
    this.dirty = true;
  }

  /** Zet de houding van dit beeldje boven op de clip. Roep eerst `restore` aan als er al een houding op stond. */
  apply(pose: BonePose): void {
    this.restore();
    this.turn('head', pose.nod, pose.turn, pose.tilt);
    // een staart die naar achteren steekt zwiept om de staande as, een staart die hangt om de as naar voren: allebei tegelijk
    this.turn('tail1', pose.tailUp, pose.wag, -pose.wag * 0.7);
    this.turn('tail2', pose.tailUp * 0.4, pose.wag * 0.8 + pose.whip, -(pose.wag * 0.8 + pose.whip) * 0.7);
    this.turn('leg_FL', pose.fl, 0, pose.spread);
    this.turn('leg_FR', pose.fr, 0, -pose.spread);
    this.turn('leg_HL', pose.hl, 0, pose.splay);
    this.turn('leg_HR', pose.hr, 0, -pose.splay);
    const lids = this.joints.lids, shut = this.info.shut;
    if (lids && shut && pose.shut > 0.001) {
      if (!lids.moved) {
        lids.q.copy(lids.bone.quaternion);
        lids.p.copy(lids.bone.position);
        lids.moved = true;
      }
      const k = Math.min(1, pose.shut);
      lids.bone.position.set(lids.p.x + shut[0] * k, lids.p.y + shut[1] * k, lids.p.z + shut[2] * k);
      this.dirty = true;
    }
  }

  /** Waar de snuit nu is, in de wereld (met de houding van dit beeldje erin). `out` wordt ingevuld en teruggegeven. */
  mouth(out: THREE.Vector3): THREE.Vector3 {
    const head = this.joints.head;
    if (!head) return out.set(0, 0, 0);
    head.bone.updateWorldMatrix(true, false);
    return out.set(...this.info.muzzle).applyMatrix4(head.bone.matrixWorld);
  }

  /** Hoe de kop nu staat, in de wereld: daarmee ligt een stok dwars in de bek. */
  headTurn(out: THREE.Quaternion): THREE.Quaternion {
    const head = this.joints.head;
    if (!head) return out.identity();
    head.bone.updateWorldMatrix(true, false);
    return head.bone.getWorldQuaternion(out);
  }
}

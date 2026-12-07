// Het plaatje van de kraam bij het poetsen (shopclean.ts): het model zelf, zoals het in het park staat (buildShop in
// view.ts), van voren, een stukje van rechts en van boven, op een doorzichtige achtergrond. Zo zie je op de kaart je
// eigen eetkraam met de hamburger op het dak, of de ballonnenkraam met de tros ballonnen.
//
// Net als het hele dier bij de dokter (vetbody.ts) gebeurt het tekenen op een eigen klein doek, los van het park.
// Elke soort kraam wordt één keer getekend en daarna onthouden.
import * as THREE from 'three';
import type { ShopKind } from './data';
import type { Tier } from './restaurantplan';
import { buildShop } from './view';

/** Zo groot wordt het plaatje (pixels in het vierkant): scherp genoeg om groot op de kaart te staan, ook met dubbele pixels. */
const SIZE = 384;
/** Waar de camera staat, gezien vanaf de kraam: van voren (de kraam kijkt naar +z), een stukje van rechts en van boven. */
const LOOK = new THREE.Vector3(0.5, 0.62, 1).normalize();
/** Zoveel ruimte blijft er rond de kraam, als deel van het plaatje. */
const MARGIN = 0.04;
/** Het licht: van boven, van voren en een beetje van rechts, zodat de toonbank en het zeil goed te zien zijn. */
const SUN = new THREE.Vector3(0.7, 1.5, 1.2);

let painter: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.OrthographicCamera } | null = null;
const made = new Map<string, Promise<string | null>>();

/**
 * Het plaatje van deze soort kraam (een data-URL). Het wordt een tikje later getekend, zodat de kaart eerst al
 * openspringt; daarna is het meteen klaar. Null als het niet lukt (geen WebGL): dan blijft het plaatje uit icons.ts.
 * `tier`: het niveau van een restaurant (zie restaurantplan.ts): dan zie je je eigen, uitgebreide restaurant.
 */
export function stallPicture(kind: ShopKind, tier: Tier = 1): Promise<string | null> {
  const key = kind === 'restaurant' ? `${kind}${tier}` : kind;
  let job = made.get(key);
  if (!job) {
    job = new Promise<string | null>(resolve =>
      setTimeout(() => {
        try {
          resolve(paint(kind, tier));
        } catch {
          resolve(null);
        }
      }, 40),
    );
    made.set(key, job);
  }
  return job;
}

/** Het doek, de lampen en de camera; één keer gemaakt. Null zonder WebGL. */
function setup(): typeof painter {
  if (painter) return painter;
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(SIZE, SIZE, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb7c4a6, 1.7));
    const sun = new THREE.DirectionalLight(0xfff4dd, 2);
    sun.position.copy(SUN);
    scene.add(sun);
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    camera.position.copy(LOOK).multiplyScalar(60);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld(true);
    painter = { renderer, scene, camera };
  } catch {
    return null;
  }
  return painter;
}

/** Tekent de kraam, precies passend in het vierkant, en geeft het plaatje als data-URL. */
function paint(kind: ShopKind, tier: Tier = 1): string | null {
  const P = setup();
  if (!P) return null;
  const { renderer, scene, camera } = P;
  const model = buildShop(kind, undefined, tier);
  model.updateMatrixWorld(true);
  // hoe ver de kraam naar elke kant op het plaatje reikt
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const v = new THREE.Vector3();
  let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
  model.traverse(o => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const pos = mesh.geometry.getAttribute('position');
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      const a = v.dot(right), b = v.dot(up);
      u0 = Math.min(u0, a);
      u1 = Math.max(u1, a);
      w0 = Math.min(w0, b);
      w1 = Math.max(w1, b);
    }
  });
  if (!Number.isFinite(u0)) return null;
  const half = Math.max(u1 - u0, w1 - w0) / 2 / (1 - 2 * MARGIN), cu = (u0 + u1) / 2, cw = (w0 + w1) / 2;
  Object.assign(camera, { left: cu - half, right: cu + half, top: cw + half, bottom: cw - half });
  camera.updateProjectionMatrix();
  scene.add(model);
  renderer.render(scene, camera);
  scene.remove(model);
  return renderer.domElement.toDataURL('image/png');
}

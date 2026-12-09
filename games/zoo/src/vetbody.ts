// Het hele dier bij de dokter. Het kopplaatje (public/icons) laat alleen de kop zien, dus bij het hart zoeken kwam het
// hart altijd op de kop terecht. Hier maken we met het model zelf een plaatje van het hele dier: van opzij, een tikje
// van voren en van boven, net als in het park. Waar het hart zit, rekenen we ook uit het model uit (de romp en de
// schouders, zie heartSpot in vetplan.ts), niet uit het plaatje. Zie `body` in vetgame.ts.
//
// Voor de röntgenfoto komt er ook een geraamte bij dat in dit lijf past: de botten van het model en de hoekpunten die
// eraan hangen gaan naar vetbones.ts, en die maakt er de schedel, de wervels, de ribben en de botten in de poten van.
//
// Het tekenen gebeurt op een eigen klein doek, los van het park, met een doorzichtige achtergrond. Elk model wordt één
// keer getekend en daarna onthouden.
import * as THREE from 'three';
import { loadModel, spawnModel } from './models';
import type { RigInfo } from './rig';
import { PART_NAMES, skeleton, type BodyParts, type PartName, type V3 } from './vetbones';
import { heartSpot, type VetBody } from './vetplan';

/** Zo groot wordt het plaatje (pixels in het vierkant): scherp genoeg voor het vak bij de dokter, ook met dubbele pixels. */
const SIZE = 512;
/** Waar de camera staat, gezien vanaf het dier: van opzij (zijn linkerkant), een stukje van voren en van boven. */
const LOOK = new THREE.Vector3(1, 0.5, 0.55).normalize();
/** Zoveel ruimte blijft er rond het dier, als deel van het plaatje. */
const MARGIN = 0.06;
/** Het hart zit op de kant die je ziet: zo ver van het midden van de romp naar die kant (deel van de halve breedte). */
const FLANK = 0.6;
/** Het licht: van boven, een beetje van voren en van de kant van de camera, zodat de kop en de flank goed te zien zijn. */
const SUN = new THREE.Vector3(0.5, 1.3, 1.1);

let painter: { renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.OrthographicCamera; flat: CanvasRenderingContext2D } | null = null;
const made = new Map<string, Promise<VetBody | null>>();

/**
 * Het hele dier van dit model (zoals 'lion_male'), met de plek van het hart. Elk model wordt één keer getekend; null
 * als het niet lukt (geen model, of geen WebGL): dan blijft de dokter bij het kopplaatje.
 */
export function vetBody(key: string): Promise<VetBody | null> {
  let job = made.get(key);
  if (!job) {
    job = loadModel(key).then(() => paint(key)).catch(() => null);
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
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const flat = canvas.getContext('2d', { willReadFrequently: true });
    if (!flat) return null;
    painter = { renderer, scene, camera, flat };
  } catch {
    return null;
  }
  return painter;
}

/** Het bot waar een hoekpunt het meest aan hangt (zoals in rig.ts). */
function mainBone(joints: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, weights: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, i: number): number {
  let best = 0;
  for (let k = 1; k < 4; k++) if (weights.getComponent(i, k) > weights.getComponent(i, best)) best = k;
  return joints.getComponent(i, best);
}

/** Tekent het model, zoekt de plek van het hart op het plaatje en maakt het geraamte voor de röntgenfoto. */
function paint(key: string): VetBody | null {
  const P = setup();
  if (!P) return null;
  const { renderer, scene, camera, flat } = P;
  const model = spawnModel(key), root = model.root;
  // zoals het in het park staat (de eerste stand van Idle), op ware grootte in model-eenheden
  root.scale.setScalar(1);
  model.actions.Idle?.play();
  model.mixer.update(0);
  root.updateMatrixWorld(true);
  // hoe ver het model naar elke kant op het plaatje reikt, en de romp (het bot 'body'): daar zit het hart
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const v = new THREE.Vector3();
  let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
  const torso = { x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity };
  // voor het geraamte: van elk bot de hoekpunten die er het meest aan hangen
  const clouds = new Map<string, number[]>();
  root.traverse(o => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    const pos = mesh.geometry.getAttribute('position');
    if (!pos) return;
    const joints = mesh.geometry.getAttribute('skinIndex'), weights = mesh.geometry.getAttribute('skinWeight');
    const names = mesh.isSkinnedMesh && mesh.skeleton ? mesh.skeleton.bones.map(bone => bone.name) : [];
    for (let i = 0; i < pos.count; i++) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      const a = v.dot(right), b = v.dot(up);
      u0 = Math.min(u0, a);
      u1 = Math.max(u1, a);
      w0 = Math.min(w0, b);
      w1 = Math.max(w1, b);
      if (!joints || !weights) continue;
      const name = names[mainBone(joints, weights, i)];
      let cloud = clouds.get(name);
      if (!cloud) clouds.set(name, (cloud = []));
      cloud.push(v.x, v.y, v.z);
      if (name !== 'body') continue;
      torso.x1 = Math.max(torso.x1, v.x);
      torso.y0 = Math.min(torso.y0, v.y);
      torso.y1 = Math.max(torso.y1, v.y);
      torso.z0 = Math.min(torso.z0, v.z);
      torso.z1 = Math.max(torso.z1, v.z);
    }
  });
  if (!Number.isFinite(u0)) return null;
  // een vierkant om het hele dier, met wat ruimte eromheen
  const half = (Math.max(u1 - u0, w1 - w0) / 2) / (1 - 2 * MARGIN), cu = (u0 + u1) / 2, cw = (w0 + w1) / 2;
  Object.assign(camera, { left: cu - half, right: cu + half, top: cw + half, bottom: cw - half });
  camera.updateProjectionMatrix();
  scene.add(root);
  renderer.render(scene, camera);
  scene.remove(root);
  // de kopie van het model is alleen voor dit plaatje: de botten-tabel die het doek ervoor maakte mag weer weg
  root.traverse(o => (o as THREE.SkinnedMesh).isSkinnedMesh && (o as THREE.SkinnedMesh).skeleton?.dispose());
  flat.clearRect(0, 0, SIZE, SIZE);
  flat.drawImage(renderer.domElement, 0, 0);
  const alpha = flat.getImageData(0, 0, SIZE, SIZE).data;
  const solid = (x: number, y: number): boolean => x >= 0 && x < 1 && y >= 0 && y < 1 && alpha[(Math.floor(y * SIZE) * SIZE + Math.floor(x * SIZE)) * 4 + 3] > 128;
  // het hart, uit het model: zonder romp (een model zonder botten) het midden van het hele dier
  const rig = root.userData.rig as RigInfo | undefined, shoulder = root.getObjectByName('leg_FL')?.getWorldPosition(new THREE.Vector3());
  let spot: { x: number; y: number };
  if (Number.isFinite(torso.y0)) {
    const [hy, hz] = heartSpot(torso, shoulder?.z ?? (torso.z0 + torso.z1) / 2, rig?.frontLegs ?? true);
    v.set(Math.max(0, torso.x1) * FLANK, hy, hz);
    spot = { x: (v.dot(right) - (cu - half)) / (2 * half), y: (cw + half - v.dot(up)) / (2 * half) };
  } else spot = { x: 0.5, y: 0.55 };
  // het geraamte: de draaipunten van de botten en hun hoekpunten, op het plaatje gezet zoals de camera het dier ziet
  const parts: BodyParts = {};
  for (const name of PART_NAMES) {
    const bone = root.getObjectByName(name), cloud = clouds.get(name);
    if (bone && cloud) parts[name as PartName] = { pivot: bone.getWorldPosition(new THREE.Vector3()).toArray(), cloud };
  }
  const at = (p: V3): { x: number; y: number } => {
    v.set(p[0], p[1], p[2]);
    return { x: (v.dot(right) - (cu - half)) / (2 * half), y: (cw + half - v.dot(up)) / (2 * half) };
  };
  return { src: renderer.domElement.toDataURL('image/png'), heart: onBody(spot, solid), bones: skeleton(parts, { at, scale: 1 / (2 * half) }) };
}

/**
 * Het hart moet op het dier liggen, niet in de lucht ernaast (bij een heel dun dier kan dat): ligt de plek niet op het
 * dier, dan de dichtstbijzijnde plek die er wel helemaal op ligt.
 */
function onBody(at: { x: number; y: number }, solid: (x: number, y: number) => boolean): { x: number; y: number } {
  const edge = 0.025;
  const inside = (x: number, y: number): boolean => solid(x, y) && solid(x - edge, y) && solid(x + edge, y) && solid(x, y - edge) && solid(x, y + edge);
  if (inside(at.x, at.y)) return at;
  for (let r = 0.01; r <= 0.2; r += 0.01)
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, x = at.x + Math.cos(a) * r, y = at.y + Math.sin(a) * r;
      if (inside(x, y)) return { x, y };
    }
  return at;
}

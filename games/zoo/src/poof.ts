// Het pof-wolkje met sterretjes: je hebt een dier of een gast aangetikt, of er is een ster verdiend. Een lichtflits,
// een ring die uitdijt, een paar zachte wolkjes en sterretjes die alle kanten op wegspringen. De sterretjes kijken
// altijd naar je toe en tollen daarbij rond; alles dooft uit in plaats van weg te krimpen. De sterretjes hebben de
// kleur van het dier (met goud ertussen).
//
// Alle sterretjes van alle wolkjes samen zijn één tekenopdracht, net als alle wolkjes en alle flitsen: per beeldje
// wordt alleen de plek van elk stukje overgenomen, er komt niets nieuws bij (zie ook blobs.ts).
import * as THREE from 'three';

export const POOF = {
  /** Zoveel sterretjes en wolkjes per pof, en hooguit zoveel tegelijk in beeld. */
  stars: 9,
  clouds: 5,
  cap: 96,
  /** Zo lang leeft een sterretje, een wolkje, de flits en de ring (tellen). */
  starLife: 0.85,
  cloudLife: 0.6,
  flashLife: 0.22,
  ringLife: 0.45,
  /** De kleur van de gouden sterretjes. */
  gold: 0xffd84a,
};

const smooth01 = (t: number): number => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};

/**
 * Hoe fel een stukje is op dit moment van zijn leven (`u` van 0 tot 1): meteen aan, een poos vol, en dan uitdoven.
 * `hold`: tot dit deel van zijn leven blijft het vol.
 */
export function poofGlow(u: number, hold = 0.45): number {
  if (u <= 0 || u >= 1) return 0;
  return smooth01(u / 0.08) * (1 - smooth01((u - hold) / (1 - hold)));
}

/** Hoe groot een sterretje is (deel van zijn volle maat): het springt open met een klein beetje te ver, en blijft dan zo. */
export function poofGrow(u: number): number {
  const k = Math.min(1, Math.max(0, u / 0.22));
  return k < 1 ? k * k * (3 - 2 * k) * (1 + 0.35 * Math.sin(k * Math.PI)) : 1;
}

/**
 * De kleur van de sterretjes bij een dier: de kleur van zijn vacht, maar dan fel en licht, zodat het een sterretje is
 * en geen kruimel. Een grijs, wit of zwart dier (olifant, zebra, pinguïn) krijgt zilverblauw.
 */
export function starColor(coat: number, out = new THREE.Color()): THREE.Color {
  const hsl = { h: 0, s: 0, l: 0 };
  out.setHex(coat).getHSL(hsl);
  if (hsl.s < 0.14) return out.setHex(0xbfe6ff);
  return out.setHSL(hsl.h, Math.max(0.8, hsl.s), 0.68);
}

/** Een sterretje met vijf punten, plat, met een lichter hart: de punten zijn wat donkerder dan het midden. */
function starGeo(): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const ring = (r0: number, r1: number, shade: number, z: number): number => {
    const base = pos.length / 3;
    pos.push(0, 0, z);
    col.push(shade + 0.25, shade + 0.25, shade + 0.25);
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? r1 : r0, a = (i / 10) * Math.PI * 2;
      pos.push(Math.sin(a) * r, Math.cos(a) * r, z);
      col.push(shade, shade, shade);
    }
    for (let i = 0; i < 10; i++) idx.push(base, base + 1 + ((i + 1) % 10), base + 1 + i);
    return base;
  };
  ring(1, 0.48, 0.72, 0);
  ring(0.55, 0.3, 1, 0.01);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col.map(c => Math.min(1, c)), 3));
  g.setIndex(idx);
  return g;
}

/** Een materiaal dat per stukje uitdooft: het getal `fade` (0 tot 1) komt uit een eigen lijstje per stukje. */
function fading(m: THREE.Material, key: string, shape?: 'glow' | 'ring'): THREE.Material {
  m.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float fade;\nvarying float vFade;\nvarying vec2 vSpot;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = fade;\nvSpot = position.xy * 2.0;');
    // een flits is rond en loopt zacht uit naar de rand; de ring is alleen een rand
    const round = shape === 'glow'
      ? 'float edge = clamp( 1.0 - length( vSpot ), 0.0, 1.0 );\ndiffuseColor.a *= edge * edge;'
      : shape === 'ring'
        ? 'float d = length( vSpot );\ndiffuseColor.a *= smoothstep( 0.74, 0.86, d ) * ( 1.0 - smoothstep( 0.9, 1.0, d ) );'
        : '';
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFade;\nvarying vec2 vSpot;')
      .replace('#include <alphamap_fragment>', `#include <alphamap_fragment>\n${round}\ndiffuseColor.a *= vFade;`);
  };
  m.customProgramCacheKey = () => key;
  return m;
}

interface Bit {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  t: number; life: number; size: number;
  /** Sterretje: hoe ver het al gedraaid is en hoe snel het tolt. Wolkje: een vaste draai. */
  spin: number; turn: number;
  r: number; g: number; b: number;
}

/** Eén soort stukjes (sterretjes, wolkjes of flitsen): een vast aantal plekken in één tekenopdracht. */
class Layer {
  readonly mesh: THREE.InstancedMesh;
  readonly bits: Bit[] = [];
  private fade: THREE.InstancedBufferAttribute;

  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, cap: number, order: number) {
    this.fade = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
    geo.setAttribute('fade', this.fade);
    this.mesh = new THREE.InstancedMesh(geo, mat, cap);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = false;
    this.mesh.renderOrder = order;
    this.mesh.count = 0;
    this.mesh.visible = false;
    // (elk stukje heeft een eigen kleur)
    this.mesh.setColorAt(0, new THREE.Color(0xffffff));
  }

  get room(): number {
    return this.mesh.instanceMatrix.count - this.bits.length;
  }

  /** Schrijf de stukjes naar de tekenopdracht; `put` vult per stukje de plek, de draai en de maat in en geeft terug hoe fel het is. */
  flush(put: (bit: Bit, m: THREE.Matrix4) => number): void {
    const n = this.bits.length, color = this.mesh.instanceColor!;
    for (let i = 0; i < n; i++) {
      const bit = this.bits[i];
      this.fade.array[i] = put(bit, M);
      this.mesh.setMatrixAt(i, M);
      color.setXYZ(i, bit.r, bit.g, bit.b);
    }
    this.mesh.count = n;
    this.mesh.visible = n > 0;
    if (!n) return;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.fade.needsUpdate = true;
    color.needsUpdate = true;
  }
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), QZ = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3();
const AXIS_Z = new THREE.Vector3(0, 0, 1), COLOR = new THREE.Color(), GOLD = new THREE.Color(POOF.gold), WHITE = new THREE.Color(0xffffff);

export class Poofs {
  private stars: Layer;
  private clouds: Layer;
  private glows: Layer;
  private rings: Layer;

  constructor(scene: THREE.Scene) {
    this.stars = new Layer(starGeo(), fading(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 'poof-star'), POOF.cap, 6);
    // de wolkjes hebben vlakjes, net als de wolken in de lucht en de stofwolkjes
    this.clouds = new Layer(new THREE.IcosahedronGeometry(1, 0), fading(new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, transparent: true, depthWrite: false }), 'poof-cloud'), POOF.cap, 4);
    const glow = (): THREE.Material => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    this.glows = new Layer(new THREE.PlaneGeometry(1, 1), fading(glow(), 'poof-glow', 'glow'), 16, 5);
    this.rings = new Layer(new THREE.PlaneGeometry(1, 1), fading(glow(), 'poof-ring', 'ring'), 16, 5);
    scene.add(this.clouds.mesh, this.glows.mesh, this.rings.mesh, this.stars.mesh);
  }

  /**
   * Een pof op deze plek (in de wereld). `size`: hoe groot (bij een olifant wat groter dan bij een kip). `color`: de
   * kleur van de sterretjes van dit dier (zie starColor); om en om met goud.
   */
  burst(x: number, y: number, z: number, size = 1, color: number = POOF.gold): void {
    const tint = COLOR.setHex(color);
    const bit = (life: number, s: number, c: THREE.Color): Bit => ({ x, y, z, vx: 0, vy: 0, vz: 0, t: 0, life, size: s, spin: 0, turn: 0, r: c.r, g: c.g, b: c.b });
    if (this.glows.room > 0) this.glows.bits.push(bit(POOF.flashLife, 0.6 * size, WHITE.clone().lerp(tint, 0.35)));
    if (this.rings.room > 0) this.rings.bits.push(bit(POOF.ringLife, 0.5 * size, WHITE.clone().lerp(tint, 0.5)));
    for (let i = 0; i < POOF.clouds && this.clouds.room > 0; i++) {
      const a = (i / POOF.clouds) * Math.PI * 2 + Math.random() * 0.7, v = (0.32 + Math.random() * 0.3) * size;
      const c = bit(POOF.cloudLife * (0.8 + Math.random() * 0.4), (0.045 + Math.random() * 0.03) * size, WHITE);
      c.x += Math.sin(a) * 0.04 * size;
      c.z += Math.cos(a) * 0.04 * size;
      c.vx = Math.sin(a) * v;
      c.vz = Math.cos(a) * v;
      c.vy = 0.1 + Math.random() * 0.18;
      c.spin = Math.random() * 6;
      this.clouds.bits.push(c);
    }
    for (let i = 0; i < POOF.stars && this.stars.room > 0; i++) {
      const a = (i / POOF.stars) * Math.PI * 2 + Math.random() * 0.5, v = (0.5 + Math.random() * 0.45) * size;
      const s = bit(POOF.starLife * (0.75 + Math.random() * 0.4), (0.04 + Math.random() * 0.028) * size, i % 2 ? GOLD : tint);
      s.vx = Math.sin(a) * v;
      s.vz = Math.cos(a) * v;
      s.vy = 0.45 + Math.random() * 0.6;
      s.spin = Math.random() * 6;
      s.turn = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 6);
      this.stars.bits.push(s);
    }
  }

  /** Elk beeldje: alles vliegt, tolt en dooft uit. `cam`: de camera die nu tekent (de sterretjes kijken ernaar). */
  update(dt: number, cam: THREE.Camera): void {
    if (!this.stars.bits.length && !this.clouds.bits.length && !this.glows.bits.length && !this.rings.bits.length) {
      if (this.stars.mesh.visible || this.clouds.mesh.visible || this.glows.mesh.visible || this.rings.mesh.visible) for (const l of this.layers()) l.flush(() => 0);
      return;
    }
    const drag = Math.max(0, 1 - dt * 2.6);
    for (const layer of this.layers()) {
      for (const b of layer.bits) {
        b.t += dt;
        b.vx *= drag;
        b.vz *= drag;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        b.spin += b.turn * dt;
      }
      for (let i = layer.bits.length - 1; i >= 0; i--) if (layer.bits[i].t >= layer.bits[i].life) layer.bits.splice(i, 1);
    }
    // sterretjes vallen na hun sprong zachtjes terug
    for (const s of this.stars.bits) s.vy -= dt * 1.5;
    this.stars.flush((b, m) => {
      const u = b.t / b.life;
      QZ.setFromAxisAngle(AXIS_Z, b.spin);
      m.compose(P.set(b.x, b.y, b.z), Q.copy(cam.quaternion).multiply(QZ), SC.setScalar(b.size * poofGrow(u)));
      return poofGlow(u, 0.5);
    });
    this.clouds.flush((b, m) => {
      const u = b.t / b.life;
      QZ.setFromAxisAngle(AXIS_Z, b.spin);
      m.compose(P.set(b.x, b.y, b.z), QZ, SC.setScalar(b.size * (0.5 + 1.2 * Math.sqrt(u))));
      return 0.6 * poofGlow(u, 0.2);
    });
    const disc = (grow: number) => (b: Bit, m: THREE.Matrix4): number => {
      const u = b.t / b.life;
      m.compose(P.set(b.x, b.y, b.z), cam.quaternion, SC.setScalar(b.size * (0.35 + grow * (1 - (1 - u) * (1 - u)))));
      return 0.85 * (1 - u) * (1 - u);
    };
    this.glows.flush(disc(1.1));
    this.rings.flush(disc(1.6));
  }

  private layers(): Layer[] {
    return [this.stars, this.clouds, this.glows, this.rings];
  }
}

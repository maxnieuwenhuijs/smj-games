// Het geraamte voor de röntgenfoto bij de dokter (zie xrayGame in vetgame.ts). Elk diermodel heeft dezelfde botten (zie
// rig.ts): de romp, de kop, de oogleden, vier poten (of vleugels, of vinnen) en twee stukken staart. Uit de draaipunten
// van die botten en de hoekpunten die eraan hangen tekenen we hier een geraamte dat in het lijf past: een schedel, een
// ruggengraat van kraaltjes tot in de punt van de staart, ribben, schouderbladen en een bekken, en in elke poot, vleugel
// of vin twee of drie lange botten. In één lang bot zit een breuk: die moet de speler vinden.
//
// Niets hier raakt het scherm aan (de tekening is SVG als tekst) en het toeval komt van buiten: zo is het te testen.

/** Een punt in het model (model-eenheden): x is links, y is omhoog en z is vooruit. */
export type V3 = readonly [number, number, number];
/** Een punt op het plaatje van het dier: van 0 tot 1, van links en van boven. */
export interface P2 {
  x: number;
  y: number;
}

/** De botten van een model waar hoekpunten aan hangen (zie rig.ts). */
export type PartName = 'body' | 'head' | 'lids' | 'leg_FL' | 'leg_FR' | 'leg_HL' | 'leg_HR' | 'tail1' | 'tail2';
export const PART_NAMES: PartName[] = ['body', 'head', 'lids', 'leg_FL', 'leg_FR', 'leg_HL', 'leg_HR', 'tail1', 'tail2'];
/** Eén deel van het model: het draaipunt van zijn bot, en de hoekpunten die er het meest aan hangen (x, y, z achter elkaar). */
export interface BodyPart {
  pivot: V3;
  cloud: number[];
}
export type BodyParts = Partial<Record<PartName, BodyPart>>;

/** Hoe het model op het plaatje staat: waar een punt van het model terechtkomt, en hoeveel plaatje één model-eenheid is. */
export interface XrayView {
  at: (p: V3) => P2;
  scale: number;
}

/**
 * Eén bot op de röntgenfoto, in maten van het plaatje.
 *   long: een lang bot met een knobbel aan elk eind (in een poot, vleugel of vin); `pts` is begin en eind.
 *   plate: een plat bot (schouderblad, bekken): breed bij het eerste punt, smal bij het tweede.
 *   rib: een gebogen lijn; `pts` zijn de punten van de boog.
 *   bead: één wervel van de ruggengraat; `pts` is het midden.
 *   skull: de schedel; `pts` is het midden van de hersenpan, de punt van de snuit en het oog; `w` is de straal.
 * `w`: hoe dik het bot is. `far`: aan de kant van het dier die je niet ziet (valer getekend).
 */
export type BoneKind = 'long' | 'plate' | 'rib' | 'bead' | 'skull';
export interface XrayBone {
  kind: BoneKind;
  pts: P2[];
  w: number;
  far?: boolean;
}

/** Welk bot gebroken is (de plek in de lijst), en waar op het plaatje de breuk zit. */
export interface XrayBreak {
  bone: number;
  at: P2;
}

/**
 * De getallen van het geraamte.
 *   bead: een wervel is zo dik, als deel van hoe dik de romp is; op het plaatje nooit dunner of dikker dan `thin` en
 *         `thick`; de wervels liggen `gap` keer hun dikte uit elkaar en worden naar de punt van de staart `taper` keer zo klein.
 *   ribs: zoveel ribben, over dit stuk van de rug (van de nek naar de heup, 0 tot 1); een rib is `ribW` keer zo dik als
 *         een wervel, reikt tot `ribWide` van de halve breedte van de romp en tot `ribDeep` van de buik; `ribShape`: hoe
 *         lang elke rib is, van voren naar achteren (de middelste zijn het langst).
 *   limb: een bot in een poot is zo dik, als deel van hoe dik de poot is; nooit dunner of dikker dan `thin` en `limbThick`.
 *         `bend`: een knik in de poot telt als gewricht vanaf dit deel van zijn lengte; hooguit `bones` botten per poot.
 *   plate: een schouderblad of bekken komt er alleen als het draaipunt zo ver (in wervels) van de ruggengraat zit.
 *   skull: de straal van de schedel, als deel van de afstand tussen de ogen en van de hoogte van de kop.
 *   breakMin: een bot waar de breuk in kan zitten is op het plaatje minstens zo lang.
 */
export const BONES = {
  bead: 0.11, thin: 0.02, thick: 0.036, gap: 1.12, taper: 0.5,
  ribs: 5, ribFrom: 0.1, ribTo: 0.62, ribW: 0.5, ribWide: 0.8, ribDeep: 0.84, ribShape: [0.78, 0.96, 1, 0.94, 0.8],
  limb: 0.42, limbThick: 0.042, bend: 0.09, bones: 3,
  plate: 1.6,
  skullEyes: 1.25, skullHigh: 0.36,
  breakMin: 0.07,
};

// ------------------------------------------------------------ rekenen met punten
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const along = (a: V3, d: V3, k: number): V3 => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const unit = (a: V3): V3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Hetzelfde punt, maar midden in het dier (x = 0): de ruggengraat loopt door het midden. */
const mid = (p: V3): V3 => [0, p[1], p[2]];
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const dist2 = (a: P2, b: P2): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Hoe ver de wolk naar elke kant reikt. */
function box(cloud: readonly number[]): { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number } {
  const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity };
  for (let i = 0; i + 2 < cloud.length; i += 3) {
    b.x0 = Math.min(b.x0, cloud[i]);
    b.x1 = Math.max(b.x1, cloud[i]);
    b.y0 = Math.min(b.y0, cloud[i + 1]);
    b.y1 = Math.max(b.y1, cloud[i + 1]);
    b.z0 = Math.min(b.z0, cloud[i + 2]);
    b.z1 = Math.max(b.z1, cloud[i + 2]);
  }
  return b;
}

/** Het midden van de punten van de wolk waarvoor `keep` geldt; null als er geen zijn. */
function centroid(cloud: readonly number[], keep: (x: number, y: number, z: number) => boolean = () => true): V3 | null {
  let x = 0, y = 0, z = 0, n = 0;
  for (let i = 0; i + 2 < cloud.length; i += 3) {
    if (!keep(cloud[i], cloud[i + 1], cloud[i + 2])) continue;
    x += cloud[i];
    y += cloud[i + 1];
    z += cloud[i + 2];
    n++;
  }
  return n ? [x / n, y / n, z / n] : null;
}

/**
 * De middenlijn van een wolk hoekpunten tussen `from` en `to`: de wolk in `bins` plakken gesneden (dwars op de lijn),
 * en van elke plak het midden. Wat voor `from` of voorbij `to` ligt, telt bij de eerste of de laatste plak. Een lege
 * plak krijgt het punt op de rechte lijn.
 */
export function centerline(cloud: readonly number[], from: V3, to: V3, bins: number): V3[] {
  const axis = sub(to, from), l2 = dot(axis, axis) || 1;
  const sum = Array.from({ length: bins }, () => [0, 0, 0, 0]);
  for (let i = 0; i + 2 < cloud.length; i += 3) {
    const s = ((cloud[i] - from[0]) * axis[0] + (cloud[i + 1] - from[1]) * axis[1] + (cloud[i + 2] - from[2]) * axis[2]) / l2;
    const b = sum[clamp(Math.floor(s * bins), 0, bins - 1)];
    b[0] += cloud[i];
    b[1] += cloud[i + 1];
    b[2] += cloud[i + 2];
    b[3]++;
  }
  return sum.map((b, k): V3 => (b[3] ? [b[0] / b[3], b[1] / b[3], b[2] / b[3]] : along(from, axis, (k + 0.5) / bins)));
}

/** De punt van een deel: het midden van het stukje (`share` van de hoekpunten) dat het verst van `from` af ligt. */
export function tipOf(cloud: readonly number[], from: V3, share = 0.08): V3 {
  const far: number[] = [];
  for (let i = 0; i + 2 < cloud.length; i += 3) far.push(Math.hypot(cloud[i] - from[0], cloud[i + 1] - from[1], cloud[i + 2] - from[2]));
  if (!far.length) return from;
  const edge = [...far].sort((a, b) => b - a)[Math.min(far.length - 1, Math.floor(far.length * share))];
  let n = -1;
  return centroid(cloud, () => far[++n] >= edge) ?? from;
}

/**
 * De gewrichten van een poot: van de lijn `path` blijven het begin, het eind en de punten met de grootste knik over
 * (hooguit `most` botten). Een rechte poot krijgt één gewricht in het midden: een knie.
 */
export function joints(path: readonly V3[], most = BONES.bones): V3[] {
  if (path.length < 3) return [...path];
  const keep = [0, path.length - 1];
  let total = 0;
  for (let i = 1; i < path.length; i++) total += len(sub(path[i], path[i - 1]));
  while (keep.length - 1 < most) {
    let best = -1, far = total * BONES.bend;
    for (let k = 0; k + 1 < keep.length; k++) {
      const a = path[keep[k]], d = sub(path[keep[k + 1]], a), l2 = dot(d, d) || 1;
      for (let i = keep[k] + 1; i < keep[k + 1]; i++) {
        const off = len(sub(path[i], along(a, d, clamp(dot(sub(path[i], a), d) / l2, 0, 1))));
        if (off > far) {
          far = off;
          best = i;
        }
      }
    }
    if (best < 0) break;
    keep.push(best);
    keep.sort((a, b) => a - b);
  }
  if (keep.length === 2) keep.splice(1, 0, path.length >> 1);
  return keep.map(i => path[i]);
}

// ------------------------------------------------------------ het geraamte
/**
 * Het geraamte van een dier, uit de delen van zijn model, in maten van het plaatje. De botten staan in de volgorde
 * waarin ze getekend worden: eerst wat achteraan ligt (de verre kant), de schedel het laatst. Zonder romp of kop: niets.
 */
export function skeleton(parts: BodyParts, view: XrayView): XrayBone[] {
  const body = parts.body, head = parts.head;
  if (!body || !head || body.cloud.length < 9 || head.cloud.length < 9) return [];
  const bb = box(body.cloud), hb = box(head.cloud);
  const neck = mid(head.pivot);
  const hip: V3 = parts.tail1 ? mid(parts.tail1.pivot) : [0, bb.y0 + (bb.y1 - bb.y0) * 0.7, bb.z0];
  const back = sub(hip, neck), long = len(back) || 1, u = unit(back);
  // de buikkant: dwars op de rug, naar beneden en naar voren (bij een dier op vier poten of een vis is dat naar beneden,
  // bij een pinguïn die rechtop staat naar voren). Niet naar het midden van de romp: bij een dolfijn zit daar de rugvin.
  const belly = ((): V3 => {
    const v: V3 = [0, -u[2], u[1]];
    return v[2] - v[1] >= 0 ? v : [0, -v[1], -v[2]];
  })();
  // een wervel: zo dik als past bij de romp (de dunste kant van de romp telt), binnen de grenzen van het plaatje
  const deep = Math.min(bb.y1 - bb.y0, bb.z1 - bb.z0);
  const bead3 = clamp(deep * BONES.bead, BONES.thin / view.scale, BONES.thick / view.scale), bead = bead3 * view.scale;

  // ---- de schedel: achter de ogen de hersenpan, naar voren de snuit of de snavel
  const eye = centroid(parts.lids?.cloud ?? [], x => x > 0) ?? [hb.x1 * 0.5, hb.y0 + (hb.y1 - hb.y0) * 0.7, hb.z0 + (hb.z1 - hb.z0) * 0.75];
  const slab = Math.max(1e-3, (hb.z1 - hb.z0) * 0.12);
  let low = Infinity, high = -Infinity;
  for (let i = 0; i + 2 < head.cloud.length; i += 3) {
    if (Math.abs(head.cloud[i + 2] - eye[2]) > slab) continue;
    low = Math.min(low, head.cloud[i + 1]);
    high = Math.max(high, head.cloud[i + 1]);
  }
  const tall = high > low ? high - low : hb.y1 - hb.y0;
  const r = Math.max(bead3 * 0.9, Math.min(Math.abs(eye[0]) * BONES.skullEyes, tall * BONES.skullHigh));
  const brain: V3 = [0, eye[1] + r * 0.2, eye[2] - r * 0.75];
  const nose = muzzleOf(head.cloud);
  const snout = along(nose, unit(sub(brain, nose)), Math.min(r * 0.3, len(sub(brain, nose)) * 0.5));

  // ---- de ruggengraat: van de schedel door de nek en over de rug tot in de punt van de staart
  const spine: { p: V3; f: number }[] = [];
  const reach = len(sub(neck, brain));
  if (reach > r) {
    const line = centerline(head.cloud, neck, brain, 6).map(mid).filter(p => len(sub(p, brain)) > r * 1.15 && dot(sub(p, neck), sub(brain, neck)) > 0);
    const last = line.length ? line[line.length - 1] : neck;
    spine.push({ p: along(brain, unit(sub(last, brain)), r * 0.9), f: 1 });
    for (let i = line.length - 1; i >= 0; i--) spine.push({ p: line[i], f: 1 });
  }
  spine.push({ p: neck, f: 1 }, { p: hip, f: 1 });
  const t1 = parts.tail1, t2 = parts.tail2;
  if (t1 && t2 && t2.cloud.length >= 9) {
    const knee = mid(t2.pivot), tip = lerp(knee, mid(tipOf(t2.cloud, t2.pivot, 0.1)), 0.92);
    const span = len(sub(knee, hip)) + len(sub(tip, knee)) || 1, part = len(sub(knee, hip)) / span;
    const f = (k: number): number => 1 - (1 - BONES.taper) * k;
    if (t1.cloud.length >= 9) spine.push({ p: mid(centerline(t1.cloud, hip, knee, 3)[1]), f: f(part * 0.5) });
    spine.push({ p: knee, f: f(part) }, { p: mid(centerline(t2.cloud, knee, tip, 3)[1]), f: f(part + (1 - part) * 0.5) }, { p: tip, f: f(1) });
  }

  // ---- de ribben: bogen vanaf de rug om de borst heen, aan allebei de kanten
  const ribs: { pts: V3[]; far: boolean }[] = [];
  for (let i = 0; i < BONES.ribs; i++) {
    const s = BONES.ribFrom + ((BONES.ribTo - BONES.ribFrom) * i) / Math.max(1, BONES.ribs - 1), at = along(neck, back, s);
    // hoe breed en hoe diep de romp hier is
    // (een romp van weinig hoekpunten, een blok met alleen punten aan de uiteinden, heeft hier geen: dan de hele romp)
    let wide = 0, drop = 0, allWide = 0, allDrop = 0;
    for (let k = 0; k + 2 < body.cloud.length; k += 3) {
      const p: V3 = [body.cloud[k], body.cloud[k + 1], body.cloud[k + 2]], d = sub(p, at);
      allWide = Math.max(allWide, Math.abs(p[0]));
      allDrop = Math.max(allDrop, dot(d, belly));
      if (Math.abs(dot(d, u)) > long * 0.12) continue;
      wide = Math.max(wide, Math.abs(p[0]));
      drop = Math.max(drop, dot(d, belly));
    }
    if (wide <= 0 || drop <= 0) [wide, drop] = [allWide, allDrop];
    const shape = BONES.ribShape[i] ?? 0.8, a = wide * BONES.ribWide * shape, b = (drop * BONES.ribDeep * shape) / 2;
    if (a <= 0 || b <= 0) continue;
    for (const side of [-1, 1]) {
      const pts: V3[] = [];
      for (let k = 0; k <= 6; k++) {
        const angle = (k / 6) * (Math.PI * 0.86);
        pts.push([side * a * Math.sin(angle), at[1] + belly[1] * b * (1 - Math.cos(angle)), at[2] + belly[2] * b * (1 - Math.cos(angle))]);
      }
      ribs.push({ pts, far: side < 0 });
    }
  }

  // ---- de poten, vleugels en vinnen: lange botten van het draaipunt naar de punt; en het platte bot waar ze aan vastzitten
  const limbs: { pts: V3[]; w: number; far: boolean }[] = [], plates: { pts: [V3, V3]; far: boolean }[] = [];
  for (const name of ['leg_FL', 'leg_FR', 'leg_HL', 'leg_HR'] as const) {
    const limb = parts[name];
    if (!limb || limb.cloud.length < 36) continue;
    const far = name.endsWith('R'), tip = tipOf(limb.cloud, limb.pivot);
    const axis = sub(tip, limb.pivot), size = len(axis);
    if (size < bead3) continue;
    const path = [limb.pivot, ...centerline(limb.cloud, limb.pivot, tip, 6).slice(1)];
    // hoe dik de poot is: zo ver liggen zijn hoekpunten gemiddeld van de lijn van het draaipunt naar de punt
    let off = 0, n = 0;
    for (let k = 0; k + 2 < limb.cloud.length; k += 3, n++) {
      const d = sub([limb.cloud[k], limb.cloud[k + 1], limb.cloud[k + 2]], limb.pivot);
      off += len(sub(d, along([0, 0, 0], axis, clamp(dot(d, axis) / (size * size), 0, 1))));
    }
    limbs.push({ pts: joints(path), w: clamp((off / Math.max(1, n)) * BONES.limb * view.scale, BONES.thin, BONES.limbThick), far });
    // het schouderblad of het bekken: van de ruggengraat naar het draaipunt, als dat er een eind vandaan zit
    const on = along(neck, back, clamp(dot(sub(mid(limb.pivot), neck), back) / (long * long), 0, 1));
    if (len(sub(limb.pivot, on)) > bead3 * BONES.plate) plates.push({ pts: [on, limb.pivot], far });
  }

  // ---- alles naar het plaatje, van achteren naar voren
  const out: XrayBone[] = [];
  const flat = (pts: readonly V3[]): P2[] => pts.map(view.at);
  for (const side of [true, false]) {
    for (const rib of ribs) if (rib.far === side) out.push({ kind: 'rib', pts: flat(rib.pts), w: bead * BONES.ribW, ...(side ? { far: true } : {}) });
    for (const plate of plates) if (plate.far === side) out.push({ kind: 'plate', pts: flat(plate.pts), w: bead, ...(side ? { far: true } : {}) });
    for (const limb of limbs) {
      if (limb.far !== side) continue;
      const pts = flat(limb.pts);
      for (let i = 0; i + 1 < pts.length; i++) out.push({ kind: 'long', pts: [pts[i], pts[i + 1]], w: limb.w, ...(side ? { far: true } : {}) });
    }
    // de ruggengraat ligt in het midden: tussen de verre en de dichte kant in
    if (side) out.push(...beads(spine.map(s => ({ p: view.at(s.p), f: s.f })), bead));
  }
  out.push({ kind: 'skull', pts: [view.at(brain), view.at(snout), view.at(eye)], w: r * view.scale });
  return out;
}

/**
 * De punt van de snuit of de snavel: het voorste stukje van de kop, in het midden, en daarvan de onderste helft (net
 * als de snuit in rig.ts, maar in de stand waarin het dier op het plaatje staat).
 */
export function muzzleOf(cloud: readonly number[]): V3 {
  const b = box(cloud), front = b.z1 - (b.z1 - b.z0) * 0.14;
  let y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i + 2 < cloud.length; i += 3) {
    if (cloud[i + 2] < front) continue;
    y0 = Math.min(y0, cloud[i + 1]);
    y1 = Math.max(y1, cloud[i + 1]);
  }
  return [0, y0 + (y1 - y0) * 0.4, b.z1];
}

/**
 * De wervels langs een lijn op het plaatje: kraaltjes van `size` dik (keer `f` van die plek: naar de punt van de staart
 * worden ze kleiner), steeds een eigen dikte en een beetje uit elkaar.
 */
export function beads(line: readonly { p: P2; f: number }[], size: number): XrayBone[] {
  const out: XrayBone[] = [];
  let carry = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], l = dist2(a.p, b.p);
    let s = carry;
    while (s <= l) {
      const k = l > 0 ? s / l : 0, w = size * (a.f + (b.f - a.f) * k);
      out.push({ kind: 'bead', pts: [{ x: a.p.x + (b.p.x - a.p.x) * k, y: a.p.y + (b.p.y - a.p.y) * k }], w });
      s += Math.max(1e-4, w * BONES.gap);
    }
    carry = s - l;
  }
  return out;
}

/**
 * Als het hele dier er niet is (geen model, geen WebGL) speelt de röntgenfoto op het kopplaatje: dan liggen er een paar
 * losse botjes op deze plekken, elk een eigen kant op.
 */
export function looseBones(spots: readonly P2[], rnd: () => number = Math.random): XrayBone[] {
  return spots.map(p => {
    const a = rnd() * Math.PI, dx = Math.cos(a) * 0.09, dy = Math.sin(a) * 0.09;
    return { kind: 'long', pts: [{ x: p.x - dx, y: p.y - dy }, { x: p.x + dx, y: p.y + dy }], w: 0.034 };
  });
}

/**
 * Kiest het gebroken bot: een lang bot (in een poot, vleugel of vin) aan de kant die je ziet, lang genoeg om de breuk
 * goed te zien. Is er zo geen, dan een aan de verre kant, en anders het langste dat er is. De breuk zit in het midden.
 * Null als er geen enkel lang bot is.
 */
export function pickBreak(bones: readonly XrayBone[], rnd: () => number = Math.random): XrayBreak | null {
  const all = bones.map((b, i) => ({ b, i, l: b.kind === 'long' ? dist2(b.pts[0], b.pts[1]) : 0 })).filter(e => e.b.kind === 'long');
  if (!all.length) return null;
  const good = all.filter(e => e.l >= BONES.breakMin);
  const pool = [good.filter(e => !e.b.far), good, [all.reduce((a, e) => (e.l > a.l ? e : a))]].find(list => list.length)!;
  const { b, i } = pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
  return { bone: i, at: { x: (b.pts[0].x + b.pts[1].x) / 2, y: (b.pts[0].y + b.pts[1].y) / 2 } };
}

// ------------------------------------------------------------ de tekening
/** De kleuren van de röntgenfoto: het bot, de donkere foto erachter (voor de gaten in de schedel) en het rood van de breuk. */
export const XRAY_COLORS = { bone: '#e9f5ff', film: '#10202f', crack: '#ff5a4d' };

/**
 * De botten als SVG (de binnenkant van een <svg viewBox="0 0 1000 1000">; 1000 is van rand tot rand). Het gebroken bot
 * ligt in twee stukken met een rafelrand, het ene stuk een beetje scheef; ertussen een rode barst, eromheen een rode
 * gloed (klasse vg-ouch) die klopt. De botten aan de verre kant zitten in een groep met de klasse vg-far.
 */
export function boneSvg(bones: readonly XrayBone[], brk: XrayBreak | null = null): string {
  const n = (v: number): string => (v * 1000).toFixed(1);
  const at = (p: P2): string => `${n(p.x)} ${n(p.y)}`;
  const dot1 = (p: P2, r: number): string => `<circle cx="${n(p.x)}" cy="${n(p.y)}" r="${n(r)}"/>`;
  const move = (p: P2, ux: number, uy: number, a: number, b = 0): P2 => ({ x: p.x + ux * a - uy * b, y: p.y + uy * a + ux * b });
  /** De twee knobbels aan het eind van een lang bot. */
  const knobs = (p: P2, ux: number, uy: number, w: number): string => dot1(move(p, ux, uy, 0, w * 0.42), w * 0.62) + dot1(move(p, ux, uy, 0, -w * 0.42), w * 0.62);
  const draw = (bone: XrayBone, i: number): string => {
    const [a, b] = bone.pts, w = bone.w;
    if (bone.kind === 'bead') return dot1(a, w / 2);
    if (bone.kind === 'rib') return `<path d="M${bone.pts.map(at).join(' L')}" fill="none" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const l = dist2(a, b) || 1e-6, ux = (b.x - a.x) / l, uy = (b.y - a.y) / l;
    if (bone.kind === 'plate') {
      const d = [move(a, ux, uy, 0, w * 0.7), move(b, ux, uy, 0, w * 0.32), move(b, ux, uy, 0, -w * 0.32), move(a, ux, uy, 0, -w * 0.7)];
      return `<path class="vg-plate" d="M${d.map(at).join(' L')}Z" stroke-width="${n(w * 0.4)}" stroke-linejoin="round"/>`;
    }
    if (bone.kind === 'skull') {
      const eye = bone.pts[2] ?? a;
      const d = [move(a, ux, uy, 0, w * 0.82), move(b, ux, uy, 0, w * 0.4), move(b, ux, uy, 0, -w * 0.4), move(a, ux, uy, 0, -w * 0.82)];
      const hole = `fill="${XRAY_COLORS.film}" stroke="none"`;
      return dot1(a, w) + `<path d="M${at(d[0])} L${at(d[1])} A${n(w * 0.4)} ${n(w * 0.4)} 0 0 0 ${at(d[2])} L${at(d[3])}Z"/>` +
        `<circle cx="${n(eye.x)}" cy="${n(eye.y)}" r="${n(w * 0.3)}" ${hole}/>` +
        (l > w * 1.3 ? `<circle cx="${n(b.x - ux * w * 0.1)}" cy="${n(b.y - uy * w * 0.1)}" r="${n(w * 0.11)}" ${hole}/>` : '');
    }
    const shaft = (p: P2, q: P2): string => `<path d="M${at(p)} L${at(q)}" fill="none" stroke-width="${n(w)}" stroke-linecap="round"/>`;
    if (!brk || brk.bone !== i) return shaft(a, b) + knobs(a, ux, uy, w) + knobs(b, ux, uy, w);
    // gebroken: twee stukken met een rafelrand; het tweede stuk staat een beetje scheef (het draait om zijn eigen eind)
    const h = w / 2, gap = Math.max(w * 0.7, 0.012), tooth = w * 0.45, m = brk.at;
    const p = move(m, ux, uy, -gap / 2), q = move(m, ux, uy, gap / 2);
    const one = [move(a, ux, uy, 0, h), move(p, ux, uy, tooth, h), move(p, ux, uy, -tooth * 0.5, h / 3), move(p, ux, uy, tooth * 0.6, -h / 3), move(p, ux, uy, -tooth * 0.3, -h), move(a, ux, uy, 0, -h)];
    const two = [move(b, ux, uy, 0, h), move(q, ux, uy, tooth, h), move(q, ux, uy, -tooth * 0.5, h / 3), move(q, ux, uy, tooth * 0.6, -h / 3), move(q, ux, uy, -tooth * 0.3, -h), move(b, ux, uy, 0, -h)];
    const piece = (d: P2[]): string => `<path d="M${d.map(at).join(' L')}Z" stroke-width="${n(w * 0.18)}" stroke-linejoin="round"/>`;
    const crack = [move(m, ux, uy, -gap * 0.25, h * 2.3), move(m, ux, uy, gap * 0.45, h * 0.8), move(m, ux, uy, -gap * 0.45, -h * 0.8), move(m, ux, uy, gap * 0.25, -h * 2.3)];
    return `<circle class="vg-ouch" cx="${n(m.x)}" cy="${n(m.y)}" r="${n(Math.max(w * 2.1, 0.05))}" fill="${XRAY_COLORS.crack}" stroke="none"/>` +
      `<g class="vg-break">${piece(one)}${knobs(a, ux, uy, w)}<g transform="rotate(14 ${at(b)})">${piece(two)}</g>${knobs(b, ux, uy, w)}` +
      `<path d="M${crack.map(at).join(' L')}" fill="none" stroke="${XRAY_COLORS.crack}" stroke-width="${n(Math.max(w * 0.3, 0.008))}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  };
  const group = (far: boolean): string => bones.map((b, i) => (!!b.far === far ? draw(b, i) : '')).join('');
  const style = `fill="${XRAY_COLORS.bone}" stroke="${XRAY_COLORS.bone}" stroke-width="0"`;
  return `<g class="vg-far" ${style}>${group(true)}</g><g ${style}>${group(false)}</g>`;
}

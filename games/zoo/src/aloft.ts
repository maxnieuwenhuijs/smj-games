// Hoog in een boom of in de lucht: klimmen, hangen, slingeren, springen van boom naar boom, vliegen en neerstrijken.
// Een plan is een rij stukjes (Seg) achter elkaar. Elk stukje heeft een begin- en een eindpunt (x en y op het raster,
// h de hoogte in tegels) en een eigen beweging. Hier staan alleen de sommen: waar het dier op tel t is, hoe het lijf
// staat en wat de poten, vleugels, kop en staart doen. De plannen zelf maken climb.ts (klimmers) en flight.ts
// (vogels); animal.ts tekent het als het kunstje 'aloft'. Zonder scherm, zodat het te testen is.

/** Een punt: x en y op het raster, h de hoogte boven de grond (tegels). */
export type P3 = [number, number, number];

/**
 * De soorten stukjes. Klimmers: `walk` (een paar stapjes naar de stam), `rear` (rechtop tegen de stam gaan staan),
 * `climb` (omhoog of omlaag langs de stam), `mount` (bovenop de kruin of op een plank klauteren), `sit` (zitten,
 * liggen of slapen), `swing` (hand over hand langs een tak), `hang` (aan de handen hangen en zwaaien), `leap` (van
 * boom naar boom springen), `flip` (onder de tak gaan hangen, de luiaard), `upside` (ondersteboven hangen), `cling`
 * (de stam vasthouden en soezen, de koala) en `hop` (van de stam op de grond springen). Vogels: `takeoff`
 * (opstijgen), `fly` (vliegen), `land` (neerstrijken) en `flutter` (een fladdersprongetje, de kip).
 */
export type SegKind = 'walk' | 'rear' | 'climb' | 'mount' | 'sit' | 'swing' | 'hang' | 'leap' | 'flip' | 'upside' | 'cling' | 'hop' | 'takeoff' | 'fly' | 'land' | 'flutter';

/** Wat er op een moment te zien of te horen is: ritselende blaadjes, vleugelslagen met veertjes, stof bij het landen, een plons, of de roep van het dier. */
export type AloftCue = 'leaves' | 'flap' | 'land' | 'splash' | 'cry';

export interface Seg {
  kind: SegKind;
  /** Begin en duur, in tellen vanaf het begin van het plan. */
  t0: number;
  dur: number;
  /** Waar de voeten (de wortel van het model) zijn aan het begin en aan het eind. */
  a: P3;
  b: P3;
  /** Bij `swing` en `hang`: waar de handen zijn, aan het begin en aan het eind (daar hangt het dier aan). */
  ha: P3;
  hb: P3;
  /** De kant waar het dier naartoe kijkt aan het begin en aan het eind (radialen, zoals `heading` in animal.ts). */
  face: number;
  face2: number;
  /** Voorover (plus) of achterover (min), en om de lengteas, aan het begin en aan het eind. */
  p0: number;
  p1: number;
  r0: number;
  r1: number;
  /** Hangen: hoe ver het lijf naar voren gezwaaid is aan het begin en aan het eind (radialen). */
  d0: number;
  d1: number;
  /** De animatie uit het model, en hoe snel. */
  clip: string;
  speed: number;
  /** Hoe hoog de boog is (vliegen, springen), of hoe groot het zwaaien (hangen). */
  arc: number;
  /** Vliegen: vleugelslagen per tel, het deel van de tijd dat de vogel zweeft, en hoe ver de poten naar achteren gaan. */
  flap: number;
  glide: number;
  legs: number;
  /** Een variant: 'lounge' (liggen met hangende poten), 'upright' (rechtop springen, de maki), 'wave' (één hand los en zwaaien), 'doze' (soezen). */
  style: string;
}

/** Iets om te zien of te horen: op tel `t`, wat, en waar (x, y, h). */
export type Cue = [t: number, what: AloftCue, x: number, y: number, h: number];

export interface Plan {
  segs: Seg[];
  cues: Cue[];
  seconds: number;
  /** Naar deze plek springt het dier als het plan halverwege stopt terwijl het in een boom zat: een vrije tegel ernaast. */
  foot: [number, number];
  /** Hoe het afloopt: weer op de grond, of boven blijven (slapen op een plank van de klimboom). */
  end: 'ground' | 'roost';
  /** Wat het dier vooral doet, voor het menu van het dier: klimmen, vliegen, hangen of hoog zitten. */
  doing: 'climb' | 'fly' | 'hang' | 'perch';
}

/** De maten van een dier die het klimmen en hangen nodig heeft, al in tegels. */
export interface Body {
  /** Hoe hoog het dier is. */
  tall: number;
  /** Van het midden tot de neus, en van het midden tot achteraan. */
  front: number;
  back: number;
  /** Waar de voorpoten (armen, vleugels) aan het lijf zitten: hoe hoog (zo lang is de poot ook) en hoe ver naar voren. */
  armY: number;
  armZ: number;
}

/** Een dier van één tegel lang, voor als er niets gemeten is. */
export const SOME_BODY: Body = { tall: 0.5, front: 0.4, back: 0.2, armY: 0.2, armZ: 0.18 };

/**
 * Wat het dier op een tel doet: de plek en hoogte van de voeten, de kijkrichting, hoe het lijf kantelt en geschaald
 * is, de eigen beweging van kop, staart, poten en oogleden (zie BonePose in rig.ts) en de animatie uit het model.
 * `calm`: het dier zit of hangt rustig; dan mag het ook nog om zich heen kijken (zie sauce.ts).
 */
export interface AirPose {
  x: number;
  y: number;
  h: number;
  face: number;
  pitch: number;
  roll: number;
  sx: number;
  sy: number;
  sz: number;
  nod: number;
  turn: number;
  tilt: number;
  wag: number;
  tailUp: number;
  fl: number;
  fr: number;
  hl: number;
  hr: number;
  spread: number;
  splay: number;
  shut: number;
  clip: string;
  speed: number;
  calm: boolean;
}

export const newPose = (): AirPose => ({
  x: 0, y: 0, h: 0, face: 0, pitch: 0, roll: 0, sx: 1, sy: 1, sz: 1, nod: 0, turn: 0, tilt: 0, wag: 0, tailUp: 0,
  fl: 0, fr: 0, hl: 0, hr: 0, spread: 0, splay: 0, shut: 0, clip: 'Idle', speed: 1, calm: false,
});

/** Zo schuin hangt een klimmer tegen de stam: bijna rechtop, de buik naar de stam. */
export const CLIMB_PITCH = -1.3;
/** Een klimmer trekt zich per greep zoveel van zijn eigen hoogte op (met een minimum, voor de kleintjes). */
export const STRIDE = { part: 0.3, least: 0.07 };
/** Hand over hand langs een tak: zo ver per greep, en zo ver zwaait het lijf daarbij heen en weer (radialen). */
export const HOLD = { reach: 0.42, swing: 0.32 };
/** Aan de handen hangen: zo snel zwaait het lijf (radialen per tel), zo snel dempt de eerste zwaai uit, en zo groot blijft het zachte zwaaien. */
export const HANG = { speed: 2.6, damp: 0.55, steady: 0.12 };
/** De vleugels: zo ver gespreid tijdens het zweven, en zo groot is een slag (radialen, om de lengteas van het lijf). */
export const WING = { glide: 1.45, beat: 0.75 };

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const ease = (v: number): number => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, q: number): number => a + (b - a) * q;
/** Het kortste stuk draaien van hoek a naar hoek b. */
export const wrap = (d: number): number => Math.atan2(Math.sin(d), Math.cos(d));
const turnTo = (a: number, b: number, q: number): number => a + wrap(b - a) * q;

/**
 * Aan de handen hangen op punt `hand`, met de buik naar `face`, het lijf `swing` radialen naar voren gezwaaid: waar
 * zijn dan de voeten? De armen wijzen langs het lijf omhoog (zie hangPose). Geeft ook de stand van het lijf: hoe ver
 * voorover (min is achterover; rechtop hangen is min een halve pi).
 */
export function hangRoot(hand: P3, face: number, swing: number, body: Body): [x: number, y: number, h: number, pitch: number] {
  // de handen in het model: de armen omhoog langs het lijf (B.fl = ARM_UP), dus boven en een tikje achter de schouder
  const hy = body.armY * 1.18, hz = body.armZ + body.armY * 0.98;
  const c = Math.cos(swing), s = Math.sin(swing);
  const fwd = hy * c + hz * s, down = hz * c - hy * s;
  return [hand[0] + Math.sin(face) * fwd, hand[1] + Math.cos(face) * fwd, hand[2] - down, -Math.PI / 2 - swing];
}

/** De armen recht omhoog, om aan een tak te hangen (radialen, zie B.fl in rig.ts: min is naar voren). */
export const ARM_UP = -1.75;

/**
 * Het dier kantelt in animal.ts nog een stukje omhoog als het voor- of achterover staat (anders zakt de staart door
 * de grond). In de lucht en in een boom hoort de plek precies te kloppen: zoveel gaat er dan weer af.
 */
export const tiltLift = (pitch: number, body: Body): number => (pitch ? Math.abs(Math.sin(pitch)) * (pitch > 0 ? body.front : body.back) * 0.5 : 0);

/** Het stukje van het plan op tel `t` (het laatste als het plan al voorbij is). */
export function segAt(plan: Plan, t: number): number {
  const segs = plan.segs;
  for (let i = 0; i < segs.length; i++) if (t < segs[i].t0 + segs[i].dur) return i;
  return segs.length - 1;
}

/** Vult `out` met wat het dier op tel `t` van het plan doet, en geeft terug in welk stukje het is. */
export function poseAt(plan: Plan, t: number, body: Body, out: AirPose): number {
  const i = segAt(plan, t), seg = plan.segs[i];
  posePart(seg, t - seg.t0, body, out);
  return i;
}

function rest(out: AirPose): void {
  out.pitch = out.roll = out.nod = out.turn = out.tilt = out.wag = out.tailUp = 0;
  out.fl = out.fr = out.hl = out.hr = out.spread = out.splay = out.shut = 0;
  out.sx = out.sy = out.sz = 1;
  out.calm = false;
}

/** Eén stukje, `tau` tellen na zijn begin. */
export function posePart(seg: Seg, tau: number, body: Body, out: AirPose): void {
  rest(out);
  const q = clamp01(tau / seg.dur), [ax, ay, ah] = seg.a, [bx, by, bh] = seg.b;
  out.clip = seg.clip;
  out.speed = seg.speed;
  out.face = seg.face;
  const at = (k: number): void => {
    out.x = lerp(ax, bx, k);
    out.y = lerp(ay, by, k);
    out.h = lerp(ah, bh, k);
  };
  switch (seg.kind) {
    case 'walk': {
      at(q);
      break;
    }
    case 'rear': {
      // rechtop tegen de stam gaan staan (of weer op vier poten): de voorpoten gaan alvast omhoog
      const e = ease(q);
      at(e);
      out.pitch = lerp(seg.p0, seg.p1, e);
      const up = Math.abs(out.pitch / CLIMB_PITCH);
      out.fl = out.fr = -1.0 * up;
      out.hl = out.hr = -0.4 * up;
      out.face = turnTo(seg.face, seg.face2, e);
      break;
    }
    case 'climb': {
      // langs de stam omhoog of omlaag: per greep een ruk, om en om met de andere hand, het lijf wiebelt mee
      const dist = Math.abs(bh - ah), stride = Math.max(STRIDE.least, body.tall * STRIDE.part), n = Math.max(1, Math.round(dist / stride));
      const g = q * n, k = Math.min(n - 1, Math.floor(g)), f = g - k, pull = f < 0.6 ? ease(f / 0.6) : 1, side = k % 2 ? 1 : -1, beat = Math.sin(f * Math.PI);
      at((k + pull) / n);
      out.face = turnTo(seg.face, seg.face2, ease(q));
      if (seg.style === 'around') {
        // om de stam heen schuiven (het midden van de stam staat in `ha`), met de buik steeds naar de stam
        const [cx, cy] = seg.ha, r = Math.hypot(ax - cx, ay - cy), a = turnTo(Math.atan2(ax - cx, ay - cy), Math.atan2(bx - cx, by - cy), ease(q));
        out.x = cx + Math.sin(a) * r;
        out.y = cy + Math.cos(a) * r;
        out.face = a + Math.PI;
      }
      out.pitch = CLIMB_PITCH + beat * 0.06;
      out.roll = side * beat * 0.12;
      out.fl = -1.0 - side * 0.45 * beat;
      out.fr = -1.0 + side * 0.45 * beat;
      out.hl = -0.45 + side * 0.35 * beat;
      out.hr = -0.45 - side * 0.35 * beat;
      out.sy = 1 + 0.05 * beat;
      out.tailUp = -0.15;
      break;
    }
    case 'mount': {
      // van de stam bovenop klauteren (of andersom): het lijf draait van rechtop naar plat, met een hupje
      const e = ease(q), scramble = Math.sin(q * Math.PI * 4) * Math.sin(q * Math.PI);
      at(e);
      out.h += Math.sin(q * Math.PI) * 0.06;
      out.pitch = lerp(seg.p0, seg.p1, e);
      out.face = turnTo(seg.face, seg.face2, e);
      out.fl = -0.4 * Math.sin(q * Math.PI) + scramble * 0.35;
      out.fr = -0.4 * Math.sin(q * Math.PI) - scramble * 0.35;
      out.hl = -scramble * 0.3;
      out.hr = scramble * 0.3;
      break;
    }
    case 'sit': {
      // zitten, liggen of slapen; af en toe kijkt het om zich heen (zie sauce.ts)
      at(1);
      out.face = turnTo(seg.face, seg.face2, ease(clamp01(tau / 0.6)));
      out.pitch = seg.p1;
      out.calm = seg.clip !== 'Sleep';
      if (seg.style === 'lounge') {
        // languit op een tak: de poten en de staart bungelen naar beneden
        const dangle = Math.sin(tau * 1.3) * 0.12;
        out.fl = 0.35 + dangle;
        out.fr = 0.35 - dangle;
        out.hl = 0.55 - dangle;
        out.hr = 0.55 + dangle;
        out.spread = out.splay = 0.12;
        out.tailUp = -0.9;
        out.wag = Math.sin(tau * 0.9) * 0.25;
      }
      break;
    }
    case 'swing':
    case 'hang': {
      swingPose(seg, tau, q, body, out);
      break;
    }
    case 'leap': {
      // van boom naar boom: door de knieen, een boog door de lucht en inveren bij de landing
      const crouch = 0.18, land = 0.84;
      if (q < crouch) {
        // door de knieen, en alvast de goede kant op draaien (de maki draait pas in de lucht)
        const e = ease(q / crouch);
        at(0);
        out.sy = 1 - 0.18 * e;
        out.sx = out.sz = 1 + 0.06 * e;
        out.pitch = seg.p0 + (seg.style === 'upright' ? 0 : 0.12 * e);
        if (seg.style !== 'upright') out.face = turnTo(seg.face, seg.face2, e);
      } else if (q < land) {
        const p = (q - crouch) / (land - crouch);
        at(p);
        out.h += seg.arc * 4 * p * (1 - p);
        if (seg.style === 'upright') {
          // de maki springt rechtop, met de benen vooruit, en draait in de lucht naar de nieuwe stam
          out.pitch = CLIMB_PITCH + Math.sin(p * Math.PI) * 0.25;
          out.face = turnTo(seg.face, seg.face2, ease(p));
          out.hl = out.hr = -0.9 * Math.sin(p * Math.PI);
          out.fl = out.fr = -1.4;
        } else {
          // uitgestrekt: de armen vooruit, de benen naar achteren, de staart als roer
          out.pitch = -0.35 * Math.cos(p * Math.PI);
          out.sz = 1 + 0.15 * Math.sin(p * Math.PI);
          out.fl = out.fr = -1.1 * Math.sin(p * Math.PI);
          out.hl = out.hr = 0.6 * Math.sin(p * Math.PI);
          out.tailUp = 0.3;
          out.face = seg.face2;
        }
      } else {
        const p = (q - land) / (1 - land), s = Math.sin(p * Math.PI);
        at(1);
        out.face = seg.face2;
        out.pitch = seg.p1 + (seg.style === 'upright' ? 0 : 0.1 * s);
        out.sy = 1 - 0.18 * s;
        out.sx = out.sz = 1 + 0.06 * s;
        if (seg.style === 'upright') out.fl = out.fr = -1.1;
      }
      break;
    }
    case 'flip': {
      // de luiaard draait heel langzaam van rechtop tegen de stam naar ondersteboven onder de tak (en terug)
      const e = ease(q);
      at(e);
      out.pitch = lerp(seg.p0, seg.p1, e);
      out.roll = lerp(seg.r0, seg.r1, e);
      out.face = turnTo(seg.face, seg.face2, e);
      out.fl = out.fr = -0.3 * Math.sin(q * Math.PI);
      break;
    }
    case 'upside': {
      // ondersteboven aan de tak: heel zacht heen en weer, af en toe een paar tellen de ogen dicht
      at(1);
      out.x += Math.sin(seg.face) * Math.sin(tau * 0.3) * 0.03;
      out.y += Math.cos(seg.face) * Math.sin(tau * 0.3) * 0.03;
      out.roll = Math.PI + Math.sin(tau * 0.8) * 0.05;
      out.pitch = seg.p1;
      out.sy = 1 + Math.sin(tau * 1.4) * 0.025;
      const doze = (tau % 11) / 11;
      out.shut = doze > 0.35 && doze < 0.85 ? ease(clamp01(Math.min(doze - 0.35, 0.85 - doze) / 0.06)) : 0;
      out.turn = Math.sin(tau * 0.35) * 0.45 * (1 - out.shut);
      break;
    }
    case 'cling': {
      // de stam vasthouden met armen en benen, de wang ertegen, en soezen
      at(1);
      out.pitch = CLIMB_PITCH;
      out.fl = out.fr = -1.15;
      out.spread = -0.2;
      out.hl = out.hr = -0.65;
      out.splay = -0.12;
      out.sy = 1 + Math.sin(tau * 1.5) * 0.025;
      const side = seg.style === 'left' ? 1 : -1, settle = ease(clamp01(tau / 0.8));
      out.turn = 0.55 * side * settle;
      out.tilt = -0.2 * side * settle;
      out.nod = 0.1 * settle;
      if (seg.style === 'doze' || seg.style === 'left') {
        const doze = (tau % 9) / 9;
        out.shut = doze > 0.3 && doze < 0.9 ? ease(clamp01(Math.min(doze - 0.3, 0.9 - doze) / 0.07)) : 0;
      }
      break;
    }
    case 'hop': {
      // van de stam af springen: nog in de lucht weer plat, en inveren op de grond
      const e = ease(q);
      at(e);
      out.h = lerp(ah, bh, q * q) + Math.sin(q * Math.PI) * Math.min(0.1, 0.04 + ah * 0.2);
      out.pitch = lerp(seg.p0, seg.p1, ease(clamp01(q * 1.4)));
      out.face = turnTo(seg.face, seg.face2, e);
      const land = clamp01((q - 0.75) / 0.25);
      out.sy = 1 - 0.16 * Math.sin(land * Math.PI);
      out.fl = out.fr = -0.5 * (1 - e);
      break;
    }
    case 'takeoff': {
      // eerst door de poten, de goede kant op draaien en de vleugels omhoog, dan met grote slagen de lucht in
      if (q < 0.35) {
        const e = ease(q / 0.35);
        at(0);
        out.face = turnTo(seg.face, seg.face2, e);
        out.sy = 1 - 0.14 * e;
        out.spread = 1.1 * e;
        out.pitch = 0.1 * e;
      } else {
        const p = (q - 0.35) / 0.65;
        out.face = seg.face2;
        at(1 - (1 - p) * (1 - p));
        out.spread = WING.glide + (WING.beat + 0.1) * Math.sin(tau * Math.PI * 2 * seg.flap);
        out.pitch = -0.35 * Math.sin(Math.min(1, p * 2) * Math.PI * 0.5);
        out.hl = out.hr = (0.3 + 0.6 * p) * seg.legs;
        out.sy = 1 + 0.06 * (1 - p);
        out.nod = -0.1;
      }
      break;
    }
    case 'fly': {
      // vliegen: om en om een paar slagen en een stukje zweven, schuin in de wind; de poten naar achteren
      const e = 0.7 * q + 0.3 * ease(q);
      at(e);
      const lift = seg.arc * Math.sin(Math.PI * e);
      out.h += lift;
      const cycle = 1.4, w = 0.5 + 0.5 * Math.cos((Math.PI * 2 * tau) / cycle), beating = seg.glide > 0 ? ease(clamp01((w - seg.glide * 0.8) / 0.3)) : 1;
      const wing = Math.sin(tau * Math.PI * 2 * seg.flap);
      out.spread = WING.glide + WING.beat * wing * beating;
      out.h -= 0.015 * wing * beating;
      // de neus omhoog als het stijgt, omlaag als het daalt
      const climbing = (bh - ah + seg.arc * Math.PI * Math.cos(Math.PI * e)) / Math.max(0.3, Math.hypot(bx - ax, by - ay));
      out.pitch = Math.max(-0.4, Math.min(0.3, -climbing * 0.5)) - 0.05;
      out.roll = Math.sin(tau * 1.3 + ax) * 0.12;
      out.hl = out.hr = seg.legs;
      out.nod = -0.15;
      out.tailUp = 0.1;
      break;
    }
    case 'land': {
      // neerstrijken: rechtop remmen met snelle slagen naar voren, de poten vooruit, inveren en de vleugels vouwen
      if (q < 0.65) {
        const p = q / 0.65;
        at(1 - (1 - p) * (1 - p));
        out.h = lerp(ah, bh, ease(p));
        out.pitch = -0.2 - 0.4 * p;
        out.spread = WING.glide - 0.15 + (WING.beat + 0.05) * Math.sin(tau * Math.PI * 2 * seg.flap * 1.4);
        out.fl = out.fr = -0.5 * p;
        out.hl = out.hr = lerp(seg.legs, -0.6, p);
      } else {
        const p = (q - 0.65) / 0.35, s = Math.sin(p * Math.PI);
        at(1);
        out.pitch = -0.6 * (1 - ease(p));
        out.sy = 1 - 0.16 * s;
        out.spread = (WING.glide - 0.15) * (1 - ease(p)) + Math.sin(tau * 30) * 0.15 * (1 - p);
        out.hl = out.hr = -0.6 * (1 - ease(p));
      }
      out.face = seg.face;
      break;
    }
    case 'flutter': {
      // de kip: door de poten, wild fladderend een klein boogje, en weer neer
      const up = 0.2, down = 0.85;
      if (q < up) {
        const e = ease(q / up);
        at(0);
        out.face = turnTo(seg.face, seg.face2, e);
        out.sy = 1 - 0.14 * e;
        out.spread = 0.9 * e;
      } else if (q < down) {
        const p = (q - up) / (down - up);
        out.face = seg.face2;
        at(p);
        out.h += seg.arc * 4 * p * (1 - p);
        out.spread = 1.2 + 0.8 * Math.sin(tau * Math.PI * 2 * seg.flap);
        out.pitch = -0.25;
        out.hl = out.hr = -0.3;
        out.nod = -0.1;
      } else {
        const p = (q - down) / (1 - down), s = Math.sin(p * Math.PI);
        at(1);
        out.face = seg.face2;
        out.sy = 1 - 0.15 * s;
        out.spread = 0.9 * (1 - p) + Math.sin(tau * 30) * 0.1 * (1 - p);
      }
      break;
    }
  }
  out.h -= tiltLift(out.pitch, body);
}

/** Hand over hand langs een tak (`swing`), of stil aan een tak hangen en zachtjes zwaaien (`hang`). */
function swingPose(seg: Seg, tau: number, q: number, body: Body, out: AirPose): void {
  let hand: P3, swing: number, reach = 0, k = 0, f = 0;
  if (seg.kind === 'swing') {
    // elke greep: het lijf zwaait van achter naar voor, en de hand die vrij is, grijpt alvast verder
    const [ax, ay, ah] = seg.ha, [bx, by, bh] = seg.hb, dist = Math.hypot(bx - ax, by - ay, bh - ah), n = Math.max(1, Math.round(dist / HOLD.reach));
    const g = q * n;
    k = Math.min(n - 1, Math.floor(g));
    f = g - k;
    const along = (k + ease(f)) / n;
    hand = [lerp(ax, bx, along), lerp(ay, by, along), lerp(ah, bh, along) - Math.sin(f * Math.PI) * 0.04];
    swing = -HOLD.swing * Math.cos(f * Math.PI);
    if (k === 0) swing = lerp(seg.d0, swing, ease(f));
    if (k === n - 1) swing = lerp(swing, seg.d1, ease(f));
    reach = Math.sin(f * Math.PI);
    out.face = turnTo(seg.face, seg.face2, ease(q));
  } else {
    // eerst zwaait het lijf nog uit, daarna blijft er een zacht zwaaien over; aan het eind naar de stand voor wat erna komt
    hand = seg.ha;
    const fade = Math.exp(-tau * HANG.damp), wave = HANG.speed * tau;
    const base = seg.d0 * Math.cos(wave) * fade + HANG.steady * Math.sin(wave) * (1 - fade);
    const toEnd = ease(clamp01((tau - (seg.dur - 0.6)) / 0.6));
    swing = lerp(base, seg.d1, toEnd);
    out.face = seg.face;
    out.calm = true;
  }
  const [x, y, h, pitch] = hangRoot(hand, out.face, swing, body);
  out.x = x;
  out.y = y;
  out.h = h;
  out.pitch = pitch;
  const side = k % 2 ? 1 : -1;
  out.fl = ARM_UP - side * 0.35 * reach;
  out.fr = ARM_UP + side * 0.35 * reach;
  if (seg.kind === 'hang' && seg.style === 'wave') {
    // halverwege laat één hand even los en zwaait naar de gasten
    const free = ease(clamp01(Math.min(tau - seg.dur * 0.35, seg.dur * 0.7 - tau) / 0.4));
    out.fr = lerp(ARM_UP, -0.5 + Math.sin(tau * 9) * 0.35, free);
    out.roll = 0.12 * free;
  }
  // de benen bungelen recht naar beneden en trappelen een beetje, de staart hangt omlaag
  const kick = seg.kind === 'hang' ? Math.sin(tau * 3.1) : Math.sin(f * Math.PI * 2);
  out.hl = LEG_DANGLE + 0.25 * kick;
  out.hr = LEG_DANGLE - 0.25 * kick;
  out.tailUp = -0.45;
  out.wag = Math.sin(tau * 1.7) * 0.2;
  if (seg.kind === 'swing') {
    // van de stam af (of terug naar de stam): de poten gaan over van klimmen naar hangen
    const grip = seg.d0 < -0.1 ? 1 - ease(clamp01(q * 3)) : seg.d1 < -0.1 ? ease(clamp01((q - 0.67) * 3)) : 0;
    out.fl = lerp(out.fl, CLIMB_ARMS, grip);
    out.fr = lerp(out.fr, CLIMB_ARMS, grip);
    out.hl = lerp(out.hl, CLIMB_LEGS, grip);
    out.hr = lerp(out.hr, CLIMB_LEGS, grip);
  }
}

/** De poten van een klimmer tegen de stam (voorpoten en achterpoten), en de achterpoten als hij aan zijn handen hangt. */
const CLIMB_ARMS = -1.0, CLIMB_LEGS = -0.45, LEG_DANGLE = 1.3;

/**
 * Het maken van een plan: steeds een stukje erbij, vanaf waar het vorige ophield. Houdt bij waar de voeten zijn,
 * waar het dier naartoe kijkt en hoe het lijf staat, zodat de stukjes zonder sprong op elkaar aansluiten.
 */
export class Path {
  readonly segs: Seg[] = [];
  readonly cues: Cue[] = [];
  t = 0;
  pitch = 0;
  roll = 0;
  swing = 0;
  constructor(public x: number, public y: number, public h: number, public face: number) {}

  /** Een stukje erbij van `dur` tellen, naar punt `to` (null: blijft waar het is). */
  add(kind: SegKind, dur: number, to: P3 | null, o: Partial<Seg> = {}): Seg {
    const from: P3 = [this.x, this.y, this.h];
    const seg: Seg = {
      kind, t0: this.t, dur: Math.max(0.05, dur), a: from, b: to ?? from, ha: from, hb: from, face: this.face, face2: o.face2 ?? o.face ?? this.face,
      p0: this.pitch, p1: this.pitch, r0: this.roll, r1: this.roll, d0: this.swing, d1: 0, clip: 'Idle', speed: 1, arc: 0, flap: 0, glide: 0, legs: 0, style: '', ...o,
    };
    this.segs.push(seg);
    this.t += seg.dur;
    [this.x, this.y, this.h] = seg.b;
    this.face = seg.face2;
    this.pitch = seg.p1;
    this.roll = seg.r1;
    this.swing = seg.kind === 'swing' || seg.kind === 'hang' ? seg.d1 : 0;
    return seg;
  }

  /** Iets om te zien of te horen, `after` tellen na nu (min: zoveel tellen geleden). */
  cue(what: AloftCue, after = 0, at: P3 | null = null): void {
    const [x, y, h] = at ?? [this.x, this.y, this.h];
    this.cues.push([Math.max(0, this.t + after), what, x, y, h]);
  }

  /** Het plan zelf. */
  plan(foot: [number, number], doing: Plan['doing'], end: Plan['end'] = 'ground'): Plan {
    this.cues.sort((p, q) => p[0] - q[0]);
    return { segs: this.segs, cues: this.cues, seconds: this.t, foot, end, doing };
  }
}

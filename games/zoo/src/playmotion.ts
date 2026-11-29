// Hoe de speelspullen bewegen bij het spelen met een dier (zie animalplay.ts): een bal die stuitert en uitrolt, een
// touw dat doorhangt en strak springt. Alleen sommen, zonder scherm, zodat het te testen is. De regels van de
// spelletjes zelf (hoe vaak, hoe lang) staan in playplan.ts: daar verandert dit niets aan.
import { arcAt } from './care';

/** Een punt op het raster met een hoogte erbij (in tegels). */
export type Spot = [x: number, y: number, h: number];

/** Zo hard valt iets naar de grond (tegels per tel in het kwadraat): daaruit volgt hoe lang een stuit duurt. */
export const GRAVITY = 5.5;

/**
 * Hoe elk ding door de lucht gaat en neerkomt. `flight`: zo lang is het in de lucht tot het de grond raakt, en
 * `rise`: zo hoog gaat de boog. `hops`: hoe hoog het daarna nog stuitert, per stuit. `run`: zo ver komt het na de
 * eerste klap nog (tegels), waarvan het laatste stukje `roll` uitrollen is, in `rollTime` tellen.
 */
export interface TossStyle {
  flight: number;
  rise: number;
  hops: number[];
  run: number;
  roll: number;
  rollTime: number;
}
export const TOSS: Record<'ball' | 'push' | 'stick', TossStyle> = {
  // een rubberen bal: twee keer flink stuiteren en dan een stukje uitrollen
  ball: { flight: 0.8, rise: 0.7, hops: [0.2, 0.075], run: 0.32, roll: 0.08, rollTime: 0.4 },
  // de grote bal is zwaar: één keer laag opveren en dan langzaam uitrollen
  push: { flight: 0.85, rise: 0.6, hops: [0.09], run: 0.26, roll: 0.12, rollTime: 0.6 },
  // een stok stuitert bijna niet: een klein hupje en hij ligt
  stick: { flight: 0.8, rise: 0.75, hops: [0.06], run: 0.2, roll: 0.04, rollTime: 0.25 },
};

/** Zo lang duurt een stuit die `h` hoog komt. */
export const hopTime = (h: number): number => 2 * Math.sqrt((2 * Math.max(0, h)) / GRAVITY);

/** Een worp van begin tot eind: de boog, de stuiten en het uitrollen, elk met zijn begintijd. */
export interface Toss {
  from: Spot;
  /** Waar het ding de grond voor het eerst raakt, en waar het blijft liggen. */
  hit: Spot;
  to: Spot;
  style: TossStyle;
  /** De stuiten na de eerste klap: van wanneer tot wanneer, van waar tot waar langs de grond (0 tot 1 van hit naar to) en hoe hoog. */
  hops: { t0: number; t1: number; u0: number; u1: number; top: number }[];
  /** Wanneer het uitrollen begint, waar dat is (0 tot 1 van hit naar to), en wanneer het ding stil ligt. */
  rollAt: number;
  rollFrom: number;
  total: number;
}

/**
 * Plan een worp van `from` naar `to` (waar het ding blijft liggen, op zijn eigen rusthoogte). Het raakt de grond een
 * stukje vóór `to`, stuitert en rolt uit tot precies `to`. Gooi je heel dichtbij, dan wordt het stukje na de klap
 * korter, zodat het ding nooit terug hoeft: hooguit het deel `cap` van de hele afstand gaat over de grond (een duw
 * over de grond: bijna alles).
 */
export function planToss(from: Spot, to: Spot, style: TossStyle, cap = 0.35): Toss {
  const dx = to[0] - from[0], dy = to[1] - from[1], dist = Math.hypot(dx, dy);
  const run = Math.min(style.run, dist * cap), k = dist > 1e-6 ? run / dist : 0;
  const hit: Spot = [to[0] - dx * k, to[1] - dy * k, to[2]];
  const roll = run > 1e-6 ? Math.min(style.roll, run * 0.45) / run : 0;
  // de stuiten verdelen het stuk tot het uitrollen naar hoe lang ze duren (een lage stuit komt minder ver)
  const times = style.hops.map(hopTime), sum = times.reduce((a, b) => a + b, 0);
  const hops: Toss['hops'] = [];
  let t = style.flight, u = 0;
  style.hops.forEach((top, i) => {
    const du = sum > 0 ? ((1 - roll) * times[i]) / sum : 0;
    hops.push({ t0: t, t1: t + times[i], u0: u, u1: u + du, top });
    t += times[i];
    u += du;
  });
  return { from, hit, to, style, hops, rollAt: t, rollFrom: u, total: t + style.rollTime };
}

/** Waar het ding is na `t` tellen, hoe ver het al over de grond is gegaan sinds het begin (voor het draaien), en hoe vaak het de grond al raakte. */
export function tossAt(toss: Toss, t: number): { at: Spot; gone: number; hits: number; air: boolean } {
  const { from, hit, to, style } = toss;
  const far = Math.hypot(hit[0] - from[0], hit[1] - from[1]), run = Math.hypot(to[0] - hit[0], to[1] - hit[1]);
  const along = (u: number): Spot => [hit[0] + (to[0] - hit[0]) * u, hit[1] + (to[1] - hit[1]) * u, to[2]];
  if (t < style.flight) {
    const p = Math.max(0, t) / style.flight;
    return { at: arcAt(from, hit, p, style.rise), gone: far * p, hits: 0, air: true };
  }
  let hits = 1;
  for (const h of toss.hops) {
    if (t < h.t1) {
      const p = (t - h.t0) / (h.t1 - h.t0), at = along(h.u0 + (h.u1 - h.u0) * p);
      at[2] += 4 * h.top * p * (1 - p);
      return { at, gone: far + run * (h.u0 + (h.u1 - h.u0) * p), hits, air: true };
    }
    hits++;
  }
  // uitrollen: eerst nog vlot, dan steeds langzamer tot het ding stil ligt
  const p = Math.min(1, (t - toss.rollAt) / Math.max(1e-6, style.rollTime)), q = 1 - (1 - p) * (1 - p);
  const u = toss.rollFrom + (1 - toss.rollFrom) * q;
  return { at: along(u), gone: far + run * u, hits, air: false };
}

/**
 * Een touw tussen twee punten dat doorhangt: het punt op `u` (0 bij a, 1 bij b). `sag`: zo ver zakt het midden. Het
 * touw komt nooit lager dan `floor` (dan ligt het op de grond). `out` wordt ingevuld en teruggegeven.
 */
export function ropeAt(a: readonly number[], b: readonly number[], u: number, sag: number, floor: number, out: number[] = [0, 0, 0]): number[] {
  out[0] = a[0] + (b[0] - a[0]) * u;
  out[1] = Math.max(Math.min(floor, a[1], b[1]), a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u));
  out[2] = a[2] + (b[2] - a[2]) * u;
  return out;
}

/**
 * Hoe ver een touw van lengte `length` doorhangt tussen twee punten die `span` uit elkaar staan. Staat het strak
 * (span is minstens de lengte), dan hangt het niet door. (Een boog met een doorhang s is ongeveer span + 8s²/3span lang.)
 */
export function ropeSag(length: number, span: number): number {
  if (span >= length || span <= 0) return 0;
  return Math.sqrt((3 * span * (length - span)) / 8);
}

/**
 * Een veer die naar zijn doel toe trekt en daarbij even doorschiet (het touw dat strak springt, een trommelvel dat
 * natrilt). Geeft de nieuwe plek en snelheid terug. `stiff`: hoe hard hij trekt; `damp`: hoe snel hij tot rust komt.
 */
export function spring(at: number, speed: number, to: number, dt: number, stiff = 120, damp = 9): [at: number, speed: number] {
  // in kleine stapjes, zodat een hapering in het beeld de veer niet laat ontploffen
  const steps = Math.max(1, Math.ceil(dt / 0.016)), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    speed += ((to - at) * stiff - speed * damp) * h;
    at += speed * h;
  }
  return [at, speed];
}

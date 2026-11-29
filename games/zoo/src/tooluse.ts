// Gereedschap in je handen in de loopstand: de bezem (poep en vlekken wegvegen), de prikker (afval oprapen), de
// voeremmer (een voerbak vullen) en de tuinslang (een vies dier wassen). Hier staan alleen de regels en de bewegingen
// als getallen: geen Three.js en geen DOM, zodat dit los te testen is. Het tekenen staat in walktool.ts en wat er in
// het park gebeurt (het poepje is weg, de bak is vol) in game.ts.

export type ToolKind = 'broom' | 'picker' | 'bucket' | 'hose';
export const TOOL_KINDS: ToolKind[] = ['broom', 'picker', 'bucket', 'hose'];

export interface ToolRule {
  /** Zo dicht ga je bij het ding staan (tegels) voor je begint; dichterbij dan `near` doe je een stapje terug. */
  reach: number;
  near: number;
  /** Zo lang duurt het werk (tellen). */
  seconds: number;
  /**
   * Op dit deel van het werk (0 tot 1) gebeurt het echt: het poepje is weg, het afval zit aan de prikker, het voer
   * valt in de bak, de slang begint te spuiten.
   */
  hit: number;
  /** Zo lang houd je het gereedschap daarna nog vast (tellen): ligt er nog een poepje, dan hoef je de bezem niet opnieuw te pakken. */
  keep: number;
  /** Zo lang is het ding (tegels), van je hand tot de punt. */
  length: number;
}

export const TOOL: Record<ToolKind, ToolRule> = {
  broom: { reach: 1, near: 0.7, seconds: 1.3, hit: 0.72, keep: 3, length: 0.8 },
  picker: { reach: 1, near: 0.7, seconds: 1.15, hit: 0.4, keep: 3, length: 0.82 },
  bucket: { reach: 1.05, near: 0.6, seconds: 1.7, hit: 0.5, keep: 1.5, length: 0.3 },
  hose: { reach: 2.2, near: 1.1, seconds: 2.1, hit: 0.14, keep: 1.5, length: 0.2 },
};

/** De tuinslang spuit van dit deel tot dit deel van het werk (0 tot 1). */
export const SPRAY: [number, number] = [TOOL.hose.hit, 0.9];
/** De bezem gaat op dit deel van het werk de eerste keer over het poepje heen: een stofwolkje, en het schuift een stukje op. */
export const SWEEP_TOUCH = 0.28;
/** De voeremmer giet van dit deel tot dit deel van het werk. */
export const POUR: [number, number] = [0.36, 0.72];
/** Het gereedschap komt in zoveel tellen van onderen in beeld, en zakt in zoveel tellen weer weg. */
export const TOOL_SHOW = { up: 0.2, down: 0.3 };

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (v: number): number => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
/** Van `a` tot `b` loopt dit zacht van 0 naar 1; ervoor is het 0, erna 1. */
export const ramp = (k: number, a: number, b: number): number => smooth((k - a) / (b - a));

/**
 * De bezem op deel `k` (0 tot 1) van het vegen: twee halen van rechts naar links over het poepje. `side`: waar de
 * borstel is, van 1 (rechts ervan) tot -1 (links ervan); `lift`: hoe ver hij van de grond is (0 = op de grond, 1 =
 * opgetild); `work`: hoe ver het gereedschap van de rusthouding naar het werk toe is (0 tot 1).
 */
export function sweepPose(k: number): { side: number; lift: number; work: number } {
  const work = ramp(k, 0, 0.14) * (1 - ramp(k, 0.88, 1));
  // erheen (tot 0,14), eerste haal (tot 0,42), optillen en terug (tot 0,58), tweede haal (tot 0,86), weg
  if (k < 0.14) return { side: 1, lift: 1 - ramp(k, 0.04, 0.14), work };
  if (k < 0.42) return { side: 1 - 2 * ramp(k, 0.14, 0.42), lift: 0, work };
  if (k < 0.58) {
    const back = ramp(k, 0.42, 0.58);
    return { side: -1 + 2 * back, lift: Math.sin(Math.PI * back), work };
  }
  if (k < 0.86) return { side: 1 - 2 * ramp(k, 0.58, 0.86), lift: 0, work };
  return { side: -1, lift: ramp(k, 0.86, 1), work };
}

/**
 * De prikker op deel `k`: mikken boven het afval, prikken (dan zit het eraan), optillen en in je zak stoppen.
 * `down`: 0 = de punt hangt erboven, 1 = in het afval; `up`: hoe ver het afval al opgetild is (0 tot 1); `stow`: hoe
 * ver het in je zak verdwenen is (0 tot 1); `work`: zie sweepPose.
 */
export function jabPose(k: number): { down: number; up: number; stow: number; work: number } {
  return {
    work: ramp(k, 0, 0.2) * (1 - ramp(k, 0.9, 1)),
    down: ramp(k, 0.28, TOOL.picker.hit),
    up: ramp(k, 0.46, 0.74),
    stow: ramp(k, 0.76, 0.92),
  };
}

/**
 * De voeremmer op deel `k`: naar de bak toe, kantelen, gieten en weer terug. `tilt`: hoe ver hij gekanteld is (0 =
 * rechtop, 1 = helemaal om); `pouring`: valt er nu voer uit? `work`: zie sweepPose.
 */
export function pourPose(k: number): { tilt: number; pouring: boolean; work: number } {
  return {
    work: ramp(k, 0, 0.24) * (1 - ramp(k, 0.84, 1)),
    tilt: ramp(k, 0.18, 0.4) * (1 - ramp(k, 0.74, 0.9)),
    pouring: k >= POUR[0] && k <= POUR[1],
  };
}

/** De tuinslang op deel `k`: richten, spuiten en weer laten zakken. `spraying`: komt er nu water uit? */
export function sprayPose(k: number): { spraying: boolean; work: number } {
  return { work: ramp(k, 0, 0.12) * (1 - ramp(k, 0.92, 1)), spraying: k >= SPRAY[0] && k <= SPRAY[1] };
}

/**
 * Waar de hand en de punt van een stuk gereedschap van `length` lang komen, als de hand in rust op `grip` is en de
 * punt naar `tip` moet (in het beeld van de camera: rechts, omhoog, naar je toe). Is `tip` dichterbij dan het ding
 * lang is, dan schuift de hand naar achteren; is het verder weg, dan wijst het ding ernaartoe en komt de punt zo ver
 * als hij kan. Geeft [hand, punt].
 */
export function reachOut(grip: readonly [number, number, number], tip: readonly [number, number, number], length: number): [[number, number, number], [number, number, number]] {
  const d: [number, number, number] = [tip[0] - grip[0], tip[1] - grip[1], tip[2] - grip[2]];
  const dist = Math.hypot(d[0], d[1], d[2]);
  // recht vooruit als er niets te wijzen valt
  const dir: [number, number, number] = dist > 1e-6 ? [d[0] / dist, d[1] / dist, d[2] / dist] : [0, 0, -1];
  if (dist >= length) return [[grip[0], grip[1], grip[2]], [grip[0] + dir[0] * length, grip[1] + dir[1] * length, grip[2] + dir[2] * length]];
  return [[tip[0] - dir[0] * length, tip[1] - dir[1] * length, tip[2] - dir[2] * length], [tip[0], tip[1], tip[2]]];
}

/**
 * Welk gereedschap bij een stuk afval hoort: een vlek (een gevallen ijsje) veeg je weg met de bezem, de rest prik
 * je op.
 */
export const litterTool = (splat: boolean): ToolKind => (splat ? 'broom' : 'picker');

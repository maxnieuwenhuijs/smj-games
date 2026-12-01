// Hoe het speelgoed beweegt dat vast in een verblijf staat en zelf geen los onderdeel heeft (zie TOY_PIVOT in data.ts
// voor wat wel een los onderdeel heeft): de tunnel die rammelt, het water dat rimpelt, de waterval die stroomt, het
// gras op de heuvel, de wiebelsteen, de warmtelamp en het ijsblok. Alleen sommen, zonder scherm, zodat het te testen
// is. Het dier (animal.ts) en het beeld (animateToy in view.ts) rekenen met dezelfde tel `u`: zoveel tellen geleden
// begon het dier te spelen.
import { sway } from './data';

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const ease = (v: number): number => v * v * (3 - 2 * v);

/**
 * Rustig op gang en rustig weer stil: 0 voor het begin, 1 na `rise` tellen, en in de laatste `fall` tellen voor
 * `seconds` terug naar 0. Zo begint en eindigt geen beweging met een schok.
 */
export const swell = (u: number, seconds: number, rise = 0.4, fall = 0.6): number => clamp01(Math.min(u / rise, (seconds - u) / fall));

// --- de tunnel
/**
 * Een dier rent door de tunnel (animal.ts: het zit erin van `from` tot `until` tellen). De planken van de boog
 * rammelen dan: ze kantelen hooguit `roll` radialen om de lengte van de tunnel, `speed` keer heen en weer per 2π
 * tellen, en trillen daarna in `fade` uit. Steekt het dier alleen zijn kop erin, dan is het `peek` keer zo weinig.
 */
export const RUMBLE = { from: 0.35, full: 0.55, until: 1.6, fade: 2.6, roll: 0.07, speed: 21, peek: 0.3 };
/** De tunnel op tel `u`: hoe ver de planken kantelen (radialen) en hoe hard ze rammelen (0 tot 1). */
export function rumbleAt(u: number, through = true): [roll: number, rattle: number] {
  if (u <= RUMBLE.from) return [0, 0];
  const e = (u < RUMBLE.until ? clamp01((u - RUMBLE.from) / (RUMBLE.full - RUMBLE.from)) : Math.exp(-(u - RUMBLE.until) * RUMBLE.fade)) * (through ? 1 : RUMBLE.peek);
  return [RUMBLE.roll * e * Math.sin(u * RUMBLE.speed), e];
}

// --- het water van de vijver en van het bakje onder de waterval
/**
 * Een dier drinkt: het water klotst `rise` tegels op en neer en wordt `wide` (een deel) wijder en smaller, en om de
 * `every` tellen loopt er een kring van het midden naar de rand, `rings` tegelijk. Het riet wuift `reed` radialen.
 */
export const LAP = { rise: 0.012, wide: 0.05, speed: 7, rings: 2, every: 1.3, reed: 0.1, reedSpeed: 4.2 };
/** Het water op tel `u` van de `seconds`: hoe ver het omhoog staat (tegels, ook onder nul) en hoeveel wijder het is (deel). */
export function lapAt(u: number, seconds: number): [rise: number, wide: number] {
  const e = swell(u, seconds);
  return [LAP.rise * e * Math.sin(u * LAP.speed), LAP.wide * e * Math.sin(u * LAP.speed + 1.3)];
}
/** Hoe ver het riet op tel `u` overhelt (radialen). */
export const reedAt = (u: number, seconds: number): number => LAP.reed * swell(u, seconds) * Math.sin(u * LAP.reedSpeed);
/**
 * Kring `i` op het water: hoe ver hij van het midden naar de rand is (0 tot 1). Geeft -1 als er nu geen kring is:
 * voor het drinken, erna, en een kring die niet meer tot de rand zou komen begint er niet meer aan.
 */
export function ringAt(i: number, u: number, seconds: number): number {
  if (u <= 0 || u >= seconds) return -1;
  const t = u / LAP.every - i / LAP.rings;
  if (t < 0) return -1;
  // wanneer deze kring begon: komt hij nog tot de rand voor het drinken ophoudt?
  const born = (Math.floor(t) + i / LAP.rings) * LAP.every;
  return born + LAP.every > seconds ? -1 : t - Math.floor(t);
}

// --- de waterval
/**
 * De waterval stroomt altijd: `flakes` witte vlokken schuim zakken langs het water, elk in `fall` tellen van boven
 * naar beneden, en het water zelf wordt `shimmer` (een deel) breder en smaller. Met een dier eronder (`lively` 1)
 * spat het harder: de vlokken zijn dan `big` keer zo groot en het water golft twee keer zo ver.
 */
export const FLOW = { flakes: 4, fall: 1.5, shimmer: 0.09, big: 1.35 };
/** Vlok `i` op klok `t`: hoe ver hij gezakt is (0 boven, 1 beneden) en hoe groot hij is (0 tot 1: hij groeit boven en verdwijnt beneden in het water). */
export function flakeAt(i: number, t: number): [down: number, size: number] {
  const p = (((t / FLOW.fall + i / FLOW.flakes) % 1) + 1) % 1;
  return [p, Math.sqrt(Math.sin(Math.PI * p))];
}
/** Hoe breed het vallende water op klok `t` is (1 is gewoon). */
export const shimmerAt = (t: number, lively = 0): number => 1 + FLOW.shimmer * (1 + lively) * Math.sin(t * 13) * (0.6 + 0.4 * Math.sin(t * 5.3));

// --- de heuvel en de rotsen
/** De heuvel is rond: zo ver uit het midden houdt hij op. De rotsen: binnen `top` sta je op de bovenste kei, binnen `base` op de onderste (`step` hoog). */
export const SLOPE = { hill: 0.5, top: 0.3, base: 0.46, step: 0.14 };
/**
 * Hoe hoog een dier staat dat `d` tegels van het midden van de heuvel of de rotsen is (`top`: zo hoog is het ding).
 * Zo loopt het de helling op, of stapt het de keien op, in plaats van er ineens bovenop te staan.
 */
export function slopeLift(kind: 'hill' | 'rocks', top: number, d: number): number {
  if (kind === 'hill') return d >= SLOPE.hill ? 0 : top * Math.sqrt(1 - (d / SLOPE.hill) ** 2);
  return d < SLOPE.top ? top : d < SLOPE.base ? Math.min(top, SLOPE.step) : 0;
}
/**
 * Het dier is boven: het gras en de bloemen op de heuvel wuiven na en de bovenste kei wiebelt (tussen -1 en 1, het
 * dooft vanzelf uit), en de heuvel veert een klein beetje in (`squash`, een deel van zijn hoogte).
 */
export const LAND = { speed: 9, fade: 1.5, squash: 0.05 };
export const landAt = (u: number): number => sway(u, LAND.speed, LAND.fade);

// --- het klimrek
/**
 * Het klimrek op: het dier loopt eerst naar de voet van de ladder (`foot` tegels voor het midden), klimt daar omhoog
 * en stapt bovenaan de vlonder op. Geeft terug hoe ver het op weg is van waar het stond (0) naar het midden van het
 * klimrek (1), op het deel `p` (0 tot 1) van de klim. `dist`: zo ver stond het van het midden.
 */
export const CLIMB_FOOT = 0.66;
export function climbGo(p: number, dist: number, foot = CLIMB_FOOT): number {
  const atFoot = dist > foot ? 1 - foot / dist : 0;
  if (p <= 0.2) return atFoot * ease(clamp01(p / 0.2));
  if (p < 0.8) return atFoot;
  return atFoot + (1 - atFoot) * ease(clamp01((p - 0.8) / 0.2));
}

// --- de warmtelamp en het ijsblok
/** Een dier ligt onder de warmtelamp: de lamp wiegt `swing` radialen en de gloed op de grond wordt `glow` (een deel) groter en kleiner. */
export const LAMP = { swing: 0.11, speed: 2.6, glow: 0.1, glowSpeed: 3.4 };
export function lampAt(u: number, seconds: number): [swing: number, glow: number] {
  const e = swell(u, seconds, 0.8, 1.2);
  return [LAMP.swing * e * Math.sin(u * LAMP.speed), 1 + LAMP.glow * e * Math.sin(u * LAMP.glowSpeed)];
}
/**
 * Een dier ligt bij het ijsblok: er stijgen wolkjes kou op, `puffs` na elkaar, elk in `rise` tellen `high` tegels
 * omhoog. Wolkje `i` op tel `u`: hoe ver het omhoog is (0 tot 1) en hoe groot (0 tot 1: het groeit en lost weer op).
 */
export const MIST = { puffs: 3, rise: 2.2, high: 0.34 };
export function puffAt(i: number, u: number, seconds: number): [up: number, size: number] {
  if (u <= 0 || u >= seconds) return [0, 0];
  const p = (u / MIST.rise + i / MIST.puffs) % 1;
  return [p, Math.sin(Math.PI * p) * swell(u, seconds, 0.6, 0.8)];
}

// Een vieze kraam poetsen (shopclean.ts), zonder scherm: welke spelletjes een beurt krijgt, de kleuren van elke soort
// kraam, en de getallen en rekenregels van elk spelletje. Alles hier is zonder beeld en krijgt zijn toeval van buiten
// (`rnd`), zodat het te testen is. Plekken en afstanden zijn in de maten van de tekening: 320 breed en 220 hoog.

/**
 * De tien spelletjes, elk met iets anders voor je vinger:
 *   counter: de toonbank afnemen (heen en weer vegen met een doekje),
 *   window: de ruit zemen (de trekker van boven naar beneden halen, baan voor baan),
 *   toss: propjes in de prullenbak gooien (een propje wegschieten),
 *   flies: vliegen wegjagen (tikken op wat rondvliegt),
 *   mop: modderpootjes dweilen (het spoor volgen),
 *   bag: de volle vuilniszak eruit trekken (lang omhoog trekken),
 *   hose: het dak afspuiten (vasthouden en richten),
 *   gum: kauwgom eraf krabben (tik, tik, tik op dezelfde plek),
 *   sign: het bord poetsen (rondjes draaien),
 *   crumbs: kruimels op het blik vegen (alles voor de veger uit duwen).
 */
export type StallGame = 'counter' | 'window' | 'toss' | 'flies' | 'mop' | 'bag' | 'hose' | 'gum' | 'sign' | 'crumbs';
export const CLEAN_GAMES: StallGame[] = ['counter', 'window', 'toss', 'flies', 'mop', 'bag', 'hose', 'gum', 'sign', 'crumbs'];
/**
 * De zes spelletjes voor een vieze wc, ook elk met iets anders voor je vinger:
 *   bowl: de wc-pot borstelen (heen en weer schrobben met de wc-borstel),
 *   mirror: de spiegel zemen (de trekker van boven naar beneden, net als de ruit),
 *   roll: nieuwe wc-rollen ophangen (een rol uit de mand naar een lege houder slepen),
 *   plunger: de wc ontstoppen (pomp, pomp, pomp met de ontstopper),
 *   stink: de stinkwolkjes wegwapperen (er met je vinger doorheen vegen),
 *   soap: het zeeppompje bijvullen (vasthouden: de fles giet).
 */
export type WcGame = 'bowl' | 'mirror' | 'roll' | 'plunger' | 'stink' | 'soap';
export const WC_GAMES: WcGame[] = ['bowl', 'mirror', 'roll', 'plunger', 'stink', 'soap'];
export type CleanGame = StallGame | WcGame;
/** De spelletjes voor deze soort: een wc heeft zijn eigen, alle andere (kramen en het restaurant) die van een kraam. */
export const gamesFor = (kind: string): readonly CleanGame[] => (kind === 'toilet' ? WC_GAMES : CLEAN_GAMES);

/** Een plek in de tekening (320 breed, 220 hoog). */
export interface Spot {
  x: number;
  y: number;
}
/** Een vak in de tekening: van x0 tot x1 en van y0 tot y1. */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** De tekening van elk spelletje is zo breed en zo hoog. */
export const SCENE = { w: 320, h: 220 };

/**
 * Hoe vies een kraam kan worden (`dirt` in game.ts). Vanaf 1 is hij vies; daarna wordt hij met elke verkoop nog wat
 * viezer, tot DIRT_MOST. Vanaf VERY_DIRTY is hij heel vies: dan krijg je bij het poetsen twee spelletjes.
 */
export const DIRT_MOST = 2;
export const VERY_DIRTY = 1.5;
export const veryDirty = (dirt: number): boolean => dirt >= VERY_DIRTY;
/** Zoveel spelletjes krijgt een beurt poetsen: één, en twee als de kraam heel vies is. */
export const turnSize = (very: boolean): number => (very ? 2 : 1);
/** Zoveel spelletjes van de vorige beurten komen niet meteen terug: zo zie je ze een voor een allemaal. */
export const RECENT = 5;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
/**
 * Bijna schoon is schoon: zo blijft er na de laatste veeg nooit een haartje vuil over. (Alleen naar schoon toe: een
 * heel klein veegje op een vlek die nog helemaal vies is, telt gewoon mee.)
 */
const gone = (v: number): number => (v < 0.03 ? 0 : v);
function shuffled<T>(list: readonly T[], rnd: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * De spelletjes van deze beurt: `n` verschillende. Wat in `recent` staat (de vorige beurten) komt pas terug als er
 * niets anders meer is, en dan eerst wat het langst geleden was. Zo is elke beurt anders.
 */
export function pickClean(n: number, recent: readonly CleanGame[] = [], rnd: () => number = Math.random, games: readonly CleanGame[] = CLEAN_GAMES): CleanGame[] {
  const fresh = shuffled(games.filter(g => !recent.includes(g)), rnd);
  const old = games.filter(g => recent.includes(g)).sort((a, b) => recent.lastIndexOf(a) - recent.lastIndexOf(b));
  return [...fresh, ...old].slice(0, Math.max(1, Math.min(n, games.length)));
}

/** Onthoudt de spelletjes van deze beurt achter die van de vorige beurten: de laatste RECENT. */
export const remember = (recent: readonly CleanGame[], turn: readonly CleanGame[]): CleanGame[] => [...recent.filter(g => !turn.includes(g)), ...turn].slice(-RECENT);

/** Hoe vies de kraam bovenaan de kaart er nog uitziet (1 vies, 0 brandschoon) na `done` van de `total` spelletjes. */
export const dirtLeft = (done: number, total: number): number => clamp01(1 - done / Math.max(1, total));

// ------------------------------------------------------------ de kleuren van elke kraam
/** Wat er bij het vegen op de grond ligt: kruimels, stukjes friet, popcorn, hagelslag, confetti of strootjes (van de strohoedjes). */
export type CrumbKind = 'crumb' | 'fry' | 'pop' | 'sprinkle' | 'confetti' | 'straw';

/** Hoe een kraam eruitziet in de tekeningen: dezelfde kleuren als het model in het park (zie booth in view.ts). */
export interface StallLook {
  /** Het doek achterin, de twee kleuren van de banen van het zeil, en de voorkant van de toonbank. */
  cloth: string;
  roofA: string;
  roofB: string;
  counter: string;
  /** De kleuren van de vlekken op de toonbank: ketchup en mosterd bij de eetkraam, roze en chocola bij de ijskraam. */
  mess: [string, string];
  /** Wat er voor deze kraam op de grond ligt. */
  crumbs: CrumbKind[];
}
/** Per soort kraam (en het restaurant, dat ook vies wordt). Een andere soort krijgt de kleuren van de eetkraam. */
export const STALL_LOOK: Record<string, StallLook> = {
  foodstall: { cloth: '#e9c27a', roofA: '#e0584f', roofB: '#f7f4ec', counter: '#a8743f', mess: ['#d8362e', '#f2c230'], crumbs: ['fry', 'crumb'] },
  drinkstall: { cloth: '#f4f1e8', roofA: '#4a90e2', roofB: '#9fd8f5', counter: '#4a90e2', mess: ['#f5a623', '#9b6bd6'], crumbs: ['confetti', 'crumb'] },
  icecream: { cloth: '#ffd9e6', roofA: '#f48fb1', roofB: '#f7f4ec', counter: '#f48fb1', mess: ['#f06aa6', '#7a4a22'], crumbs: ['sprinkle', 'crumb'] },
  candy: { cloth: '#d9f0ff', roofA: '#f9a8c9', roofB: '#f7f4ec', counter: '#9fd8f5', mess: ['#f06aa6', '#4a90e2'], crumbs: ['pop', 'sprinkle'] },
  balloon: { cloth: '#c9a3e8', roofA: '#b06ad9', roofB: '#ffd23f', counter: '#b06ad9', mess: ['#8a6a3a', '#e0584f'], crumbs: ['confetti', 'crumb'] },
  hats: { cloth: '#bfe3a8', roofA: '#6cc04a', roofB: '#f7f4ec', counter: '#5fa544', mess: ['#8a6a3a', '#f5a623'], crumbs: ['straw', 'confetti'] },
  facepaint: { cloth: '#d9f3ef', roofA: '#2bb5a8', roofB: '#f7f4ec', counter: '#2bb5a8', mess: ['#a06ad9', '#f06aa6'], crumbs: ['confetti', 'sprinkle'] },
  souvenir: { cloth: '#ffe08a', roofA: '#7a5cc9', roofB: '#b99be8', counter: '#7a5cc9', mess: ['#8a6a3a', '#f5a623'], crumbs: ['confetti', 'crumb'] },
  restaurant: { cloth: '#fff7e0', roofA: '#e0584f', roofB: '#fff7e0', counter: '#c58a4b', mess: ['#d8362e', '#f2c230'], crumbs: ['fry', 'crumb'] },
  // de wc: witte tegels, blauwe deuren en dak (zoals het model), bruine en gele vegen
  toilet: { cloth: '#eef6f8', roofA: '#4a90e2', roofB: '#9fd8f5', counter: '#4a90e2', mess: ['#8a6a3a', '#c9a84a'], crumbs: ['crumb', 'confetti'] },
};
export const lookOf = (kind: string): StallLook => STALL_LOOK[kind] ?? STALL_LOOK.foodstall;

// ------------------------------------------------------------ de getallen van de spelletjes
/**
 * De getallen van de spelletjes. Afstanden zijn in de maten van de tekening; `reach` is altijd ruim, want de vinger
 * van een kleuter is dik en de tekening klein.
 *   counter: zoveel vlekken; zo ver moet het doekje er in totaal overheen vegen; zoveel haalt één los tikje weg.
 *   window: zoveel banen in de ruit; vanaf `done` is een baan helemaal schoon; zoveel trekt één los tikje.
 *   toss: zoveel propjes; zo dichtbij pak je er een; zo lang (tellen) vliegt een propje naar de prullenbak.
 *   flies: zoveel vliegen; zo dichtbij jaag je er een weg; zo lang blijft een vlieg op een plek hangen (van, tot), en
 *          zo lang duurt het zoeven naar een andere plek.
 *   mop: zoveel pootjes in het spoor; zo dichtbij raakt de dweil een pootje; zo ver moet hij erover; een tikje: zoveel.
 *   bag: zo ver (omhoog) trek je de zak eruit; zoveel komt hij met een los tikje omhoog.
 *   hose: zoveel vlekken op het dak; zo dichtbij raakt het water een vlek; zo lang (tellen) spuit je een vlek schoon.
 *   gum: zoveel kauwgompjes; zoveel tikken per stuk; zo dichtbij raakt de krabber het.
 *   sign: zoveel rondjes poetsen tot het bord glimt; vegen zonder rondjes telt voor `line` mee; een tikje: zoveel.
 *   crumbs: zoveel kruimels; zo dichtbij duwt de veger een kruimel mee; zo dichtbij het blik glijdt een kruimel er
 *           vanzelf op; een tik duwt de kruimels binnen `tap` een stuk van `hop` naar het blik.
 */
export const CLEAN = {
  counter: { spots: 3, reach: 38, rub: 130, tap: 0.34 },
  window: { lanes: 3, done: 0.92, tap: 0.34 },
  toss: { balls: 3, grab: 48, flight: 0.55 },
  flies: { flies: 4, reach: 50, hover: [1.5, 2.6] as [number, number], zip: 0.4 },
  mop: { prints: 7, reach: 32, rub: 30, tap: 0.5 },
  bag: { pull: 120, tap: 0.25 },
  hose: { spots: 3, reach: 42, seconds: 0.9, tap: 0.34 },
  gum: { blobs: 3, taps: 3, reach: 46 },
  sign: { turns: 2.5, line: 0.3, tap: 0.12 },
  crumbs: { crumbs: 12, reach: 32, magnet: 30, tap: 52, hop: 46 },
  // de wc:
  //   bowl: zoveel vegen in de pot; zo dichtbij raakt de borstel er een; zo ver moet hij erover; een tikje: zoveel.
  //   roll: zoveel lege houders; zo dichtbij de mand pak je een rol; zo lang (tellen) vliegt een rol naar zijn houder.
  //   plunger: zo vaak pompen tot de wc weer doorloopt.
  //   stink: zoveel wolkjes; zo dichtbij waait je vinger er een weg.
  //   soap: zo lang (tellen) gieten tot het pompje vol is; een los tikje giet zoveel.
  bowl: { spots: 4, reach: 34, rub: 110, tap: 0.34 },
  roll: { holders: 3, grab: 60, flight: 0.5 },
  plunger: { pumps: 6 },
  stink: { clouds: 4, reach: 46 },
  soap: { seconds: 2.4, tap: 0.12 },
};

/** Vegen, dweilen of poetsen: hoe vies een plekje nog is (1 tot 0) na een veeg van `len` lang eroverheen. */
export const rubOff = (dirt: number, len: number, rub: number): number => gone(clamp01(dirt - len / rub));

/**
 * De ruit: hoe ver een baan al schoon is (0 tot 1, van boven naar beneden) als de trekker nu op hoogte `y` is (0
 * boven, 1 onder). Wat schoon is, wordt nooit meer vies; vanaf CLEAN.window.done is de baan helemaal schoon.
 */
export function squeegee(done: number, y: number): number {
  const v = Math.max(done, clamp01(y));
  return v >= CLEAN.window.done ? 1 : v;
}

/** Een propje dat in de prullenbak vliegt (of een zak die in de container hupt): waar het is op `k` (0 tot 1) van de vlucht, in een boog `lift` hoog. */
export function arc(from: Spot, to: Spot, k: number, lift = 60): Spot {
  const t = clamp01(k);
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t - lift * 4 * t * (1 - t) };
}

/** Een plekje waar een vlieg even blijft hangen: rond de lekkernij op de toonbank, nooit tegen de rand. */
export function hoverSpot(rnd: () => number = Math.random): Spot {
  return { x: 46 + rnd() * 228, y: 34 + rnd() * 112 };
}

/**
 * De modderpootjes: `n` stapjes over de vloer, van links naar rechts in een golvend spoor dat elke keer anders loopt.
 * Elk pootje: waar het staat, welke kant het op wijst (graden, 0 is naar rechts) en of het een linker- of rechterpoot
 * is (-1 of 1): die staan om en om een stukje naast het spoor.
 */
export function pawTrail(n: number, rnd: () => number = Math.random): { x: number; y: number; a: number; side: number }[] {
  const x0 = 38, x1 = 262, mid = 130 + rnd() * 20, amp = 22 + rnd() * 22, waves = 0.7 + rnd() * 0.7, phase = rnd() * Math.PI * 2;
  const line = (x: number): number => mid + amp * Math.sin(phase + ((x - x0) / (x1 - x0)) * waves * Math.PI * 2);
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / Math.max(1, n - 1);
    const a = Math.atan2(line(x + 1) - line(x - 1), 2);
    const side = i % 2 ? 1 : -1;
    return { x: x - Math.sin(a) * side * 9, y: line(x) + Math.cos(a) * side * 9, a: (a * 180) / Math.PI, side };
  });
}

/**
 * De vuilniszak: hoe ver hij eruit is (0 tot 1) als de vinger `rise` omhoog is gegaan sinds hij de zak pakte, toen die
 * al `base` uit was. Hij zakt nooit terug (`now` is hoe ver hij nu is); bijna eruit is eruit.
 */
export function pulled(now: number, base: number, rise: number): number {
  const v = Math.max(now, clamp01(base + rise / CLEAN.bag.pull));
  return v > 0.97 ? 1 : v;
}

/** Het dak afspuiten: hoe vies een vlek nog is (1 tot 0) na `dt` tellen water erop. */
export const sprayed = (dirt: number, dt: number): number => gone(clamp01(dirt - dt / CLEAN.hose.seconds));

/** De wc ontstoppen: hoe verstopt hij nog is (1 tot 0) na zoveel keer pompen. Bij 0 loopt hij weer door. */
export const plungeLeft = (pumps: number): number => clamp01(1 - pumps / CLEAN.plunger.pumps);

/** Het zeeppompje: hoe vol het is (0 tot 1) na `dt` tellen gieten. Bijna vol is vol. */
export function poured(level: number, dt: number): number {
  const v = clamp01(level + dt / CLEAN.soap.seconds);
  return v > 0.97 ? 1 : v;
}

/** Kauwgom: hoe groot het stukje nog is (1 tot 0) na zoveel tikken met de krabber. Bij 0 springt het eraf. */
export const gumLeft = (taps: number): number => clamp01(1 - taps / CLEAN.gum.taps);

/** Hoe ver de vinger (van `a` naar `b`) om het punt `c` heen is gedraaid, in radialen: altijd de korte kant, zonder teken. */
export function turned(a: Spot, b: Spot, c: Spot): number {
  const d = Math.atan2(b.y - c.y, b.x - c.x) - Math.atan2(a.y - c.y, a.x - c.x);
  return Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
}

/**
 * Het bord poetsen: hoe ver het al glimt (0 tot 1) na een stukje poetsen van `a` naar `b` rond het midden `c`. Rondjes
 * draaien telt het meest (CLEAN.sign.turns rondjes); heen en weer vegen telt ook een beetje, zodat het altijd lukt.
 * Vlak bij het midden draait elke kleine beweging een grote hoek: daar telt alleen het vegen.
 */
export function polish(shine: number, a: Spot, b: Spot, c: Spot): number {
  const line = Math.min(60, Math.hypot(b.x - a.x, b.y - a.y));
  const round = Math.hypot(b.x - c.x, b.y - c.y) < 20 || Math.hypot(a.x - c.x, a.y - c.y) < 20 ? 0 : turned(a, b, c);
  // een rondje van een gewone maat (straal 50) is zo'n 314 lang: het vegen telt dan voor `line` van een rondje mee
  const gain = (round / (Math.PI * 2) + (line / 314) * CLEAN.sign.line) / CLEAN.sign.turns;
  const v = clamp01(shine + gain);
  return v > 0.98 ? 1 : v;
}

/** Hoe ver punt `p` van het stuk lijn van `a` naar `b` ligt. */
export function segDist(p: Spot, a: Spot, b: Spot): number {
  const dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}
const inside = (p: Spot, box: Box): Spot => ({ x: Math.max(box.x0, Math.min(box.x1, p.x)), y: Math.max(box.y0, Math.min(box.y1, p.y)) });
/** Het midden van een vak. */
export const middle = (box: Box): Spot => ({ x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2 });
/** Hoe ver een punt buiten een vak ligt (0 als het erin ligt). */
export const outside = (p: Spot, box: Box): number => Math.hypot(Math.max(box.x0 - p.x, 0, p.x - box.x1), Math.max(box.y0 - p.y, 0, p.y - box.y1));

/**
 * Vegen: de veger gaat van `a` naar `b`. Een kruimel waar hij overheen gaat, schuift mee met de veger; de rest blijft
 * liggen. Niets schuift van de vloer (`floor`) af. Geeft de nieuwe plek van elke kruimel.
 */
export function sweep(crumbs: readonly Spot[], a: Spot, b: Spot, floor: Box): Spot[] {
  const dx = b.x - a.x, dy = b.y - a.y;
  return crumbs.map(c => (segDist(c, a, b) > CLEAN.crumbs.reach ? c : inside({ x: c.x + dx, y: c.y + dy }, floor)));
}

/** Een tik op de vloer: de kruimels dichtbij springen een stukje naar het blik toe (nooit eroverheen). */
export function nudge(crumbs: readonly Spot[], tap: Spot, pan: Box): Spot[] {
  const to = middle(pan);
  return crumbs.map(c => {
    if (Math.hypot(c.x - tap.x, c.y - tap.y) > CLEAN.crumbs.tap) return c;
    const d = Math.hypot(to.x - c.x, to.y - c.y), step = Math.min(d, CLEAN.crumbs.hop);
    return d ? { x: c.x + ((to.x - c.x) / d) * step, y: c.y + ((to.y - c.y) / d) * step } : c;
  });
}

/** Ligt deze kruimel op het blik, of zo dichtbij dat hij er vanzelf op glijdt? */
export const onPan = (c: Spot, pan: Box): boolean => outside(c, pan) <= CLEAN.crumbs.magnet;

/**
 * Kiest `n` plekken in een vak die minstens `gap` uit elkaar liggen, voor vlekken en kauwgompjes. Lukt dat niet, dan
 * mogen ze wat dichter bij elkaar. Er komen er altijd precies `n` terug, allemaal in het vak.
 */
export function spread(n: number, box: Box, gap: number, rnd: () => number = Math.random): Spot[] {
  let best: Spot[] = [];
  for (let need = gap; need >= 1; need *= 0.8) {
    const out: Spot[] = [];
    for (let tries = 0; tries < 300 && out.length < n; tries++) {
      const p = { x: box.x0 + rnd() * (box.x1 - box.x0), y: box.y0 + rnd() * (box.y1 - box.y0) };
      if (out.every(q => Math.hypot(p.x - q.x, p.y - q.y) >= need)) out.push(p);
    }
    if (out.length > best.length) best = out;
    if (best.length >= n) break;
  }
  while (best.length < n) best.push(middle(box));
  return best.slice(0, n);
}

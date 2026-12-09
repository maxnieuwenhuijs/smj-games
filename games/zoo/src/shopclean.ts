// Een kraam poetsen: een tik met de veger op een vieze kraam opent een spelletje, en bij een heel vieze kraam twee.
// Een vieze wc heeft zijn eigen zes spelletjes (zie WC_GAMES): borstelen, de spiegel, wc-rollen, ontstoppen,
// stinkwolkjes en het zeeppompje.
// Er zijn er tien, elk met iets anders voor je vinger (zie CLEAN_GAMES in shopcleanplan.ts):
//   de toonbank afnemen (heen en weer vegen), de ruit zemen (de trekker van boven naar beneden), propjes in de
//   prullenbak gooien (wegschieten), vliegen wegjagen (tikken op wat rondvliegt), modderpootjes dweilen (het spoor
//   volgen), de volle vuilniszak eruit trekken (lang omhoog), het dak afspuiten (vasthouden en richten), kauwgom
//   eraf krabben (tik, tik, tik), het bord poetsen (rondjes draaien) en kruimels op het blik vegen (voor je uit duwen).
// Elke tekening heeft de kleuren van de kraam zelf (het zeil, het doek, de toonbank) en wat hij verkoopt, en is elke
// keer een beetje anders. Bovenaan staat de kraam zelf (het model uit het park, zie stallpic.ts): eerst bruinig en met
// vliegjes eromheen, na elk spelletje schoner, en aan het eind staat hij groot en glimmend in beeld. Fout gaan kan
// niet: een tik ernaast doet niets, en losse tikjes helpen ook bij alles wat je moet slepen of vasthouden. Wegklikken
// mag altijd: dan blijft de kraam vies. Het spel roept playClean aan en hoort via onDone of de kraam schoon is.
import './shopclean.css';
import { t } from '@smj/shared';
import { sfx } from './audio';
import { cleanIcon, gamePic } from './cleanicons';
import { icon } from './icons';
import { burst, openCard, track, type PlayCard, type Point } from './playcard';
import {
  CLEAN, SCENE, arc, dirtLeft, gamesFor, gumLeft, hoverSpot, lookOf, middle, nudge, onPan, pawTrail, pickClean, plungeLeft, polish, poured, pulled, remember, rubOff, spread, sprayed, squeegee, sweep, turnSize,
  type Box, type CleanGame, type CrumbKind, type Spot, type StallLook,
} from './shopcleanplan';

export interface CleanOptions {
  /** Wat voor kraam het is (zoals 'foodstall'): voor de kleuren in de tekeningen. */
  kind: string;
  /** Het plaatje van de kraam (HTML, zoals icon('foodstall')): bovenaan de kaart tot het echte plaatje er is, en op het bord. */
  picture: string;
  /** Het echte plaatje van de kraam, het model uit het park (zie stallPicture in stallpic.ts): een adres, of null. Mag ontbreken. */
  look?: () => Promise<string | null>;
  /** Wat de kraam verkoopt (HTML-plaatjes): achter de ruit en op de toonbank. Zonder: het plaatje van de kraam. */
  goods?: string[];
  /** Welke spelletjes, in deze volgorde. Zonder kiest het spel er zelf een (twee als `very`), andere dan de vorige keren. */
  games?: CleanGame[];
  /** De kraam is heel vies: dan zijn het twee spelletjes. */
  very?: boolean;
  /** De uitleg van elk spelletje wordt hiermee voorgelezen (de tekst zelf staat er ook); mag ontbreken. */
  say?: (text: string) => void;
  /** Eén keer aangeroepen als de kaart dichtgaat: is de kraam schoon, of is de kaart weggeklikt? */
  onDone: (clean: boolean) => void;
}

/** Eén beurt poetsen. */
interface Turn {
  card: PlayCard;
  opts: CleanOptions;
  games: CleanGame[];
  /** Het hoeveelste spelletje (vanaf 0). */
  at: number;
  look: StallLook;
  goods: string[];
  /** Wat het spelletje van nu moet stoppen als het klaar is. */
  stop: (() => void)[];
  /** Het plaatje van de kraam bovenaan, en het echte plaatje van de kraam (een adres) zodra het er is. */
  stall: HTMLElement | null;
  src: string | null;
}

/** Eén spelletje binnen een beurt: het vak met de tekening, en wat elk spelletje nodig heeft. */
interface Play {
  turn: Turn;
  card: PlayCard;
  look: StallLook;
  goods: string[];
  /** Het vak met de tekening (daar volgt het spelletje de vinger) en de tekening zelf. */
  scene: HTMLElement;
  svg: SVGSVGElement;
  /** Doet iets een poosje later, maar alleen als dit spelletje dan nog bezig is. */
  later(ms: number, fn: () => void): void;
  /** Roept `fn` elk beeldje aan, tot dit spelletje klaar is. */
  frame(fn: (dt: number) => void): void;
  /** Het spelletje is gelukt: sterretjes op deze plekken (van 0 tot 1 in het vak), en dan het volgende. */
  done(at: Point[]): void;
}

const W = SCENE.w, H = SCENE.h;
const INK = '#3a2a1a', WOOD_TOP = '#f1dfbd', WOOD_EDGE = '#d6bb8a', PAVE = '#ecdfc6', PAVE_LINE = '#dccaa7';
/** De spelletjes van de vorige beurten, zodat de volgende anders is (zie remember). */
let recent: CleanGame[] = [];

const rnd = (n: number): number => Math.floor(Math.random() * n);
const f1 = (v: number): string => v.toFixed(1);
/** Een plek in de tekening als plek in het vak (van 0 tot 1), en andersom. */
const toPoint = (x: number, y: number): Point => ({ x: x / W, y: y / H });
const spotOf = (q: Point): Spot => ({ x: q.x * W, y: q.y * H });
const dist = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Een kleur lichter (k boven 1) of donkerder (k onder 1) maken. */
function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const part = (v: number): number => Math.max(0, Math.min(255, Math.round(k > 1 ? v + (255 - v) * (k - 1) : v * k)));
  return `rgb(${part(n >> 16)}, ${part((n >> 8) & 255)}, ${part(n & 255)})`;
}
const q = <T extends SVGElement = SVGElement>(p: Play, sel: string): T => p.svg.querySelector<T>(sel)!;

// ------------------------------------------------------------ tekenen
/** Zet de tekening in het vak: alles binnen een vak met ronde hoeken. */
function draw(p: Play, inner: string): void {
  p.scene.innerHTML =
    `<svg class="sc-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="sc-frame"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs>` +
    `<g clip-path="url(#sc-frame)">${inner}</g></svg>`;
  p.svg = p.scene.querySelector('svg')!;
}

/** Een plaatje (HTML van icon() of een dierenkopje) als stukje van de tekening, met zijn midden op (x, y) en `s` groot. */
function embed(html: string, x: number, y: number, s: number): string {
  const box = `x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${s}" height="${s}"`;
  const src = /<img[^>]*\ssrc="([^"]+)"/.exec(html)?.[1];
  if (src) return `<image href="${src}" ${box} preserveAspectRatio="xMidYMid meet"/>`;
  const view = /viewBox="([^"]+)"/.exec(html)?.[1] ?? '0 0 48 48';
  return html.replace(/^\s*<svg[^>]*>/, `<svg ${box} viewBox="${view}" overflow="visible">`);
}

/** Het zeil van de kraam: banen in de twee kleuren, met onderaan ronde flappen en een schaduwtje eronder. */
function awning(look: StallLook, y: number, h: number, n = 8): string {
  const w = W / n, flap = (x: number, dy: number): string => `M${f1(x)} ${y} H${f1(x + w)} V${y + h + dy} A${f1(w / 2)} ${f1(w * 0.42)} 0 0 1 ${f1(x)} ${y + h + dy}Z`;
  let shadow = '', stripes = '';
  for (let i = 0; i < n; i++) {
    shadow += `<path d="${flap(i * w, 3)}" fill="#000" opacity=".1"/>`;
    stripes += `<path d="${flap(i * w, 0)}" fill="${i % 2 ? look.roofB : look.roofA}"/>`;
  }
  return shadow + stripes + `<path d="M0 ${y + 1.5} H${W}" stroke="${shade(look.roofA, 0.72)}" stroke-width="3"/>`;
}

/** De voorkant van de toonbank, van y0 tot y1: in de kleur van de kraam, met lichte planken. */
function front(look: StallLook, y0: number, y1: number): string {
  let s = `<rect x="0" y="${y0}" width="${W}" height="${y1 - y0}" fill="${look.counter}"/>`;
  for (let x = 14; x < W; x += 42) s += `<rect x="${x}" y="${y0 + 7}" width="22" height="${Math.max(0, y1 - y0 - 14)}" rx="5" fill="${shade(look.counter, 1.18)}" opacity=".5"/>`;
  return s + `<path d="M0 ${y0 + 2} H${W}" stroke="${shade(look.counter, 0.78)}" stroke-width="4"/>`;
}

/** De tegels van het pad voor de kraam, vanaf hoogte y. */
function paving(y: number): string {
  let s = `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${PAVE}"/>`;
  for (let r = 0, row = y + 24; row < H + 24; row += 26, r++) {
    if (row < H) s += `<path d="M0 ${row} H${W}" stroke="${PAVE_LINE}" stroke-width="2"/>`;
    for (let x = r % 2 ? 26 : 52; x < W; x += 52) s += `<path d="M${x} ${Math.max(y, row - 26)} V${Math.min(H, row)}" stroke="${PAVE_LINE}" stroke-width="2"/>`;
  }
  return s;
}

/** De toonbank van boven, schuin gezien: van y0 (achter) tot y1 (voor), met planken. */
function counterTop(y0: number, y1: number): string {
  const d = (y1 - y0) * 0.22;
  let s = `<path d="M${d} ${y0} H${W - d} L${W} ${y1} H0Z" fill="${WOOD_TOP}" stroke="${WOOD_EDGE}" stroke-width="3" stroke-linejoin="round"/>`;
  for (let k = 1; k < 4; k++) {
    const y = y0 + ((y1 - y0) * k) / 4, x = d * (1 - k / 4);
    s += `<path d="M${f1(x)} ${f1(y)} H${f1(W - x)}" stroke="${WOOD_EDGE}" stroke-width="1.6" opacity=".6"/>`;
  }
  return s;
}

/** Een prullenbak van het park (groen, met lichte streepjes), met de opening op (x, y). Het deksel staat open, achter de opening omhoog. */
function bin(x: number, y: number, cls = ''): string {
  return `<g class="sc-bin ${cls}"><path d="M${x - 30} ${y - 2} Q${x - 32} ${y - 42} ${x} ${y - 44} Q${x + 32} ${y - 42} ${x + 30} ${y - 2}Z" fill="#2c6a43"/>` +
    `<path d="M${x - 21} ${y - 6} Q${x} ${y - 36} ${x + 21} ${y - 6}" fill="none" stroke="#3d8b5a" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${x - 30} ${y} H${x + 30} L${x + 23} ${y + 86} Q${x + 22} ${y + 90} ${x + 17} ${y + 90} H${x - 17} Q${x - 22} ${y + 90} ${x - 23} ${y + 86}Z" fill="#3d8b5a"/>` +
    `<path d="M${x - 10} ${y + 18} V${y + 74} M${x + 10} ${y + 18} V${y + 74}" stroke="#bfe6c9" stroke-width="4" stroke-linecap="round"/>` +
    `<rect x="${x - 34}" y="${y - 6}" width="68" height="12" rx="5" fill="#2c6a43"/><ellipse cx="${x}" cy="${y}" rx="28" ry="5" fill="#173d26"/></g>`;
}

/** Iets wat de vinger volgt (het doekje, de dweil, de veger, de krabber): een plaatje boven de tekening. */
function tool(p: Play, html: string, cls: string): { el: HTMLElement; to: (at: Point) => void; off: () => void } {
  const el = document.createElement('span');
  el.className = `sc-tool ${cls}`;
  el.innerHTML = html;
  p.scene.append(el);
  return {
    el,
    to: at => {
      el.style.left = `${(at.x * 100).toFixed(1)}%`;
      el.style.top = `${(at.y * 100).toFixed(1)}%`;
      el.classList.add('on');
    },
    off: () => el.classList.remove('on'),
  };
}

/** Een klein plaatje dat even op een plek in het vak staat en dan weer weg is (een sterretje van het poetsen, een druppel). */
function flash(p: Play, cls: string, at: Point, html = '', ms = 700): void {
  const el = document.createElement('i');
  el.className = cls;
  el.innerHTML = html;
  el.style.left = `${(at.x * 100).toFixed(1)}%`;
  el.style.top = `${(at.y * 100).toFixed(1)}%`;
  p.scene.append(el);
  setTimeout(() => el.remove(), ms);
}

/** Een vieze vlek als tekening rond (0, 0), ongeveer 50 breed: een klodder met druppels en een glimmertje. */
const splat = (c: string): string =>
  `<path d="M-24 2 Q-26 -10 -12 -12 Q-6 -20 6 -14 Q20 -16 22 -4 Q30 4 20 10 Q14 18 2 14 Q-10 18 -16 12 Q-28 12 -24 2Z" fill="${c}"/>` +
  `<circle cx="29" cy="-11" r="4" fill="${c}"/><circle cx="-31" cy="9" r="3" fill="${c}"/><circle cx="14" cy="19" r="2.6" fill="${c}"/>` +
  '<ellipse cx="-7" cy="-5" rx="8" ry="3.6" fill="#fff" opacity=".35"/>';

// ------------------------------------------------------------ de toonbank afnemen
/**
 * De toonbank van dichtbij, met achterin wat de kraam verkoopt. Er zitten een paar plakkerige vlekken op (ketchup en
 * mosterd bij de eetkraam, roze bij de ijskraam). Veeg er met het doekje heen en weer overheen: elke veeg maakt een
 * vlek lichter. Drie losse tikjes op een vlek maken hem ook schoon.
 */
function counterGame(p: Play): void {
  const spots = spread(CLEAN.counter.spots, { x0: 64, y0: 114, x1: 256, y1: 150 }, 66).map((s, i) => ({ ...s, dirt: 1, c: p.look.mess[i % 2], r: rnd(360) }));
  const goods = p.goods.slice(0, 3);
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="${p.look.cloth}"/>` + awning(p.look, 0, 24) +
      goods.map((g, i) => embed(g, 160 + (i - (goods.length - 1) / 2) * 84, 64, 46)).join('') +
      counterTop(88, 170) + front(p.look, 170, 208) + paving(208) +
      spots.map((s, i) => `<g class="sc-spot" data-i="${i}" transform="translate(${f1(s.x)} ${f1(s.y)}) scale(1 .7) rotate(${s.r})">${splat(s.c)}</g>`).join(''),
  );
  const cloth = tool(p, icon('cloth'), 'sc-cloth');
  let last: Spot | null = null, over = false;
  const hint = (s: Spot): void => p.card.hint(p.scene, 'rub', toPoint(s.x - 28, s.y), toPoint(s.x + 28, s.y));
  const clean = (at: Spot, len: number): void => {
    for (const [i, s] of spots.entries()) {
      if (s.dirt <= 0 || dist(at, s) > CLEAN.counter.reach) continue;
      s.dirt = rubOff(s.dirt, len, CLEAN.counter.rub);
      const el = q(p, `.sc-spot[data-i="${i}"]`);
      el.style.setProperty('--dirt', s.dirt.toFixed(2));
      if (s.dirt > 0) continue;
      el.classList.add('clean');
      burst(p.scene, toPoint(s.x, s.y), ['sparkle'], 4);
      sfx('place', { volume: 0.5, rate: 1.3 });
      const left = spots.filter(o => o.dirt > 0);
      if (left.length) {
        hint(left[0]);
        continue;
      }
      over = true;
      p.later(250, () => {
        cloth.off();
        p.done(spots.map(o => toPoint(o.x, o.y)));
      });
    }
  };
  track(p.scene, {
    down: at => {
      if (over) return;
      last = spotOf(at);
      cloth.to(at);
      clean(last, CLEAN.counter.rub * CLEAN.counter.tap);
    },
    move: (at, pressed) => {
      if (!pressed || !last || over) return;
      const s = spotOf(at);
      cloth.to(at);
      clean(s, dist(s, last));
      last = s;
      sfx('clean.wipe', { volume: 0.4, every: 0.28 });
    },
    up: () => {
      last = null;
    },
  });
  hint(spots[0]);
}

// ------------------------------------------------------------ de ruit zemen
/** Zeepschuim op een baan van de ruit: een vuile laag met belletjes, strepen en een moddervlek, van x tot x + w. Elke baan anders. */
function foam(x: number, y: number, w: number, h: number): string {
  const r = (a: number, b: number): number => a + Math.random() * (b - a);
  let s = `<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="${h}" fill="#efe9dc" opacity=".93"/><path d="`;
  for (let k = 0; k < 3; k++) {
    const sy = y + 16 + k * (h / 3) + r(0, 18);
    s += `M${f1(x + r(4, 12))} ${f1(sy)} q${f1(w * 0.3)} ${f1(r(-14, 14))} ${f1(w * r(0.5, 0.75))} ${f1(r(-6, 6))} `;
  }
  s += '" fill="none" stroke="#d8cfbd" stroke-width="5" stroke-linecap="round"/>';
  s += `<ellipse cx="${f1(x + w * r(0.3, 0.7))}" cy="${f1(y + r(30, h - 30))}" rx="${f1(w * r(0.14, 0.22))}" ry="${f1(r(6, 9))}" fill="#cbbf9f" opacity=".75"/>`;
  for (let k = 0; k < 8; k++) s += `<circle cx="${f1(x + r(8, w - 8))}" cy="${f1(y + r(8, h - 8))}" r="${f1(r(2.5, 7))}" fill="#fff" stroke="#d6dde2" stroke-width="1.4"/>`;
  return s;
}

/**
 * Een vitrine op de toonbank, met achter het glas wat de kraam verkoopt. Het glas zit onder het zeepschuim. Trek de
 * trekker van boven naar beneden over elke baan (waar je begint maakt niet uit, alleen naar beneden telt): wat de
 * trekker gehad heeft, is schoon. Een los tikje op een baan trekt hem een stuk verder. Alle banen schoon: klaar.
 */
function windowGame(p: Play): void {
  const goods = p.goods.length ? p.goods : [p.turn.opts.picture];
  laneGame(p, {
    back: `<rect width="${W}" height="${H}" fill="${p.look.cloth}"/>` + awning(p.look, 0, 22) +
      `<rect x="0" y="174" width="${W}" height="14" fill="${WOOD_TOP}"/><path d="M0 175 H${W}" stroke="${WOOD_EDGE}" stroke-width="3"/>` + front(p.look, 186, H),
    frame: '#f7f4ec', edge: '#cfc7b6', glass: '#dff3fb',
    behind: (lanes, lw) => `<path d="M46 140 H274" stroke="#bfe0ee" stroke-width="4"/>` + lanes.map((l, i) => embed(goods[i % goods.length], l.x + lw / 2, 104, 56)).join(''),
  });
}

/** Wat het spelletje met de trekker (de ruit van de kraam, de spiegel in de wc) tekent: alles behalve het glas zelf. */
interface LaneLook {
  /** Wat eromheen staat (onder de lijst). */
  back: string;
  /** De lijst om het glas: de kleur, en de kleur van zijn rand. */
  frame: string;
  edge: string;
  /** Het glas, en wat erachter (of in de spiegel) te zien is als het schoon is. */
  glass: string;
  behind: (lanes: { x: number }[], lw: number) => string;
}

/**
 * Glas onder het zeepschuim, in banen naast elkaar. Trek de trekker van boven naar beneden over elke baan (waar je
 * begint maakt niet uit, alleen naar beneden telt): wat de trekker gehad heeft, is schoon. Een los tikje op een baan
 * trekt hem een stuk verder. Alle banen schoon: klaar.
 */
function laneGame(p: Play, look: LaneLook): void {
  const n = CLEAN.window.lanes, gx0 = 46, gx1 = 274, gy0 = 40, gy1 = 166, bar = 6, gh = gy1 - gy0;
  const lw = (gx1 - gx0 - bar * (n - 1)) / n;
  const lanes = Array.from({ length: n }, (_, i) => ({ x: gx0 + i * (lw + bar), done: 0 }));
  const drops = (x: number): string => [0.25, 0.5, 0.75].map((k, j) => `<circle cx="${f1(x + lw * k)}" cy="${gy1 - 4}" r="${3 + (j % 2)}" fill="#8fd0ee" style="animation-delay:${j * 0.15}s"/>`).join('');
  draw(
    p,
    look.back +
      `<rect x="36" y="30" width="248" height="148" rx="10" fill="${look.frame}" stroke="${look.edge}" stroke-width="3"/>` +
      `<rect x="${gx0}" y="${gy0}" width="${gx1 - gx0}" height="${gh}" fill="${look.glass}"/>` + look.behind(lanes, lw) +
      lanes.map((l, i) => `<path d="M${f1(l.x + 10)} ${gy0 + 30} L${f1(l.x + 30)} ${gy0 + 10} M${f1(l.x + 12)} ${gy0 + 50} L${f1(l.x + 46)} ${gy0 + 16}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7" class="sc-glint" data-i="${i}"/>`).join('') +
      lanes.map((l, i) => `<clipPath id="sc-lane${i}"><rect class="sc-laneclip" data-i="${i}" x="${f1(l.x)}" y="${gy0}" width="${f1(lw)}" height="${gh}"/></clipPath><g clip-path="url(#sc-lane${i})">${foam(l.x, gy0, lw, gh)}</g>`).join('') +
      lanes.slice(1).map(l => `<rect x="${f1(l.x - bar)}" y="${gy0}" width="${bar}" height="${gh}" fill="${look.frame}"/>`).join('') +
      lanes.map((l, i) => `<g class="sc-drips" data-i="${i}">${drops(l.x)}</g>`).join('') +
      // de trekker: de rubberen lat ligt op de vinger, de steel steekt schuin omhoog
      `<g class="sc-squeegee"><path d="M0 -4 L18 -46" stroke="#4a90e2" stroke-width="7" stroke-linecap="round"/><rect x="${f1(-lw / 2 + 6)}" y="-11" width="${f1(lw - 12)}" height="9" rx="3" fill="#ffd23f" stroke="#e5b520" stroke-width="2"/>` +
      `<rect x="${f1(-lw / 2 + 2)}" y="-3" width="${f1(lw - 4)}" height="7" rx="3.5" fill="#3d4f5a"/></g>`,
  );
  const squee = q(p, '.sc-squeegee');
  const laneAt = (x: number): number => Math.max(0, Math.min(n - 1, Math.floor((x - gx0 + bar / 2) / (lw + bar))));
  const clampY = (y: number): number => Math.max(gy0 + 4, Math.min(gy1, y));
  const place = (i: number, y: number): void => squee.setAttribute('transform', `translate(${f1(lanes[i].x + lw / 2)} ${f1(y)})`);
  const hint = (): void => {
    const l = lanes.find(o => o.done < 1);
    if (l) p.card.hint(p.scene, 'drag', toPoint(l.x + lw / 2, gy0 + 14 + l.done * gh * 0.8), toPoint(l.x + lw / 2, gy1 - 8));
  };
  let lane = 0, from: Spot | null = null, moved = false, over = false;
  /** Zet het schuim van baan `i` goed; is hij net helemaal schoon, dan druppelt hij en glinstert hij. */
  const show = (i: number): void => {
    const l = lanes[i], clip = q(p, `.sc-laneclip[data-i="${i}"]`);
    clip.setAttribute('y', f1(gy0 + l.done * gh));
    clip.setAttribute('height', f1(Math.max(0, gh * (1 - l.done))));
    if (l.done < 1) return;
    q(p, `.sc-drips[data-i="${i}"]`).classList.add('on');
    q(p, `.sc-glint[data-i="${i}"]`).classList.add('on');
    burst(p.scene, toPoint(l.x + lw / 2, gy1 - 30), ['sparkle'], 4);
    sfx('place', { volume: 0.5, rate: 1.35 });
    if (lanes.some(o => o.done < 1)) return hint();
    over = true;
    p.later(350, () => {
      squee.classList.add('away');
      p.done(lanes.map(o => toPoint(o.x + lw / 2, 90)));
    });
  };
  place(0, gy0 + 6);
  track(p.scene, {
    down: at => {
      if (over) return;
      from = spotOf(at);
      moved = false;
      lane = laneAt(from.x);
      place(lane, clampY(from.y));
    },
    move: (at, pressed) => {
      if (!pressed || !from || over) return;
      const s = spotOf(at);
      if (dist(s, from) > 6) moved = true;
      // over de ruit schuiven mag: de trekker gaat mee naar de baan onder je vinger
      lane = laneAt(s.x);
      const y = clampY(s.y), l = lanes[lane];
      place(lane, y);
      if (l.done >= 1) return;
      const next = squeegee(l.done, (y - gy0) / gh);
      if (next <= l.done + 0.004) return;
      l.done = next;
      sfx('clean.squeegee', { volume: 0.5, every: 0.35 });
      show(lane);
    },
    up: () => {
      // een los tikje: de trekker gaat een stuk naar beneden
      if (from && !moved && !over && lanes[lane].done < 1) {
        const l = lanes[lane];
        l.done = squeegee(l.done, l.done + CLEAN.window.tap);
        place(lane, gy0 + Math.min(1, l.done) * gh);
        sfx('clean.squeegee', { volume: 0.5 });
        show(lane);
      }
      from = null;
    },
  });
  hint();
}

// ------------------------------------------------------------ propjes in de prullenbak gooien
/** Een propje papier rond (0, 0): een bolletje met kreukels, in een lichte kleur. */
const paperBall = (c: string): string =>
  `<circle r="17" fill="${c}" stroke="#8a8f98" stroke-width="2"/>` +
  '<path d="M-12 -3 L-3 1 L-5 10 M-3 1 L7 -6 L14 0 M7 -6 L5 -15 M-1 15 L3 6 L12 8" fill="none" stroke="#b4bac2" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>';

/**
 * Voor de kraam liggen propjes op de grond; rechts staat de prullenbak met het deksel open. Pak een propje en schiet
 * het weg (of tik erop): het vliegt in een boog in de prullenbak, waar je het ook loslaat. Alles erin: klaar.
 */
function tossGame(p: Play): void {
  const hole = { x: 262, y: 118 };
  const tints = ['#ffffff', '#fff4c2', '#e3f2ff', '#ffe3ec'];
  const balls = spread(CLEAN.toss.balls, { x0: 44, y0: 156, x1: 196, y1: 194 }, 50).map((s, i) => ({ ...s, k: -1, from: s, spin: rnd(360), c: tints[i % tints.length] }));
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="${p.look.cloth}"/>` + awning(p.look, 0, 20) + front(p.look, 70, 120) + paving(120) +
      bin(hole.x, hole.y) +
      balls.map((b, i) => `<g class="sc-ball" data-i="${i}" transform="translate(${f1(b.x)} ${f1(b.y)}) rotate(${b.spin})">${paperBall(b.c)}</g>`).join(''),
  );
  const put = (i: number, x: number, y: number, turn: number, size = 1): void =>
    q(p, `.sc-ball[data-i="${i}"]`).setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${turn.toFixed(0)}) scale(${size.toFixed(2)})`);
  const hint = (): void => {
    const b = balls.find(o => o.k < 0);
    if (b) p.card.hint(p.scene, 'drag', toPoint(b.x, b.y), toPoint(b.x + (hole.x - b.x) * 0.45, b.y + (hole.y - b.y) * 0.45));
  };
  let held = -1, over = false;
  const toss = (i: number): void => {
    const b = balls[i];
    q(p, `.sc-ball[data-i="${i}"]`).classList.remove('held');
    b.from = { x: b.x, y: b.y };
    b.k = 0;
    sfx('erase', { volume: 0.45 });
  };
  p.frame(dt => {
    for (const [i, b] of balls.entries()) {
      if (b.k < 0 || b.k >= 1) continue;
      b.k = Math.min(1, b.k + dt / CLEAN.toss.flight);
      const at = arc(b.from, hole, b.k, Math.max(40, b.from.y - hole.y + 30));
      put(i, at.x, at.y, b.spin + b.k * 540, 1 - b.k * 0.3);
      if (b.k < 1) continue;
      // erin: het deksel wipt even, en een sterretje
      q(p, `.sc-ball[data-i="${i}"]`).classList.add('in');
      const can = q(p, '.sc-bin');
      can.classList.remove('wobble');
      void can.getBoundingClientRect();
      can.classList.add('wobble');
      sfx('park.bin', { volume: 0.8 });
      burst(p.scene, toPoint(hole.x, hole.y - 12), ['sparkle'], 4);
      if (balls.some(o => o.k < 1)) {
        hint();
        continue;
      }
      over = true;
      p.later(350, () => p.done([toPoint(hole.x, hole.y - 20), toPoint(150, 150), toPoint(70, 120)]));
    }
  });
  track(p.scene, {
    down: at => {
      if (over) return;
      const s = spotOf(at);
      const pick = balls.map((b, i) => ({ b, i, d: dist(s, b) })).filter(o => o.b.k < 0).sort((a, b) => a.d - b.d)[0];
      if (!pick || pick.d > CLEAN.toss.grab) return;
      held = pick.i;
      q(p, `.sc-ball[data-i="${held}"]`).classList.add('held');
    },
    move: (at, pressed) => {
      if (!pressed || held < 0) return;
      const b = balls[held], s = spotOf(at);
      b.x = Math.max(16, Math.min(W - 16, s.x));
      b.y = Math.max(20, Math.min(H - 14, s.y));
      put(held, b.x, b.y, b.spin, 1.08);
    },
    // loslaten, ook na alleen een tikje: het propje vliegt in de prullenbak
    up: () => {
      if (held >= 0) toss(held);
      held = -1;
    },
  });
  hint();
}

// ------------------------------------------------------------ vliegen wegjagen
/** Een vliegje rond (0, 0): een donker lijfje met grote ogen en doorzichtige vleugels die snel klapperen. */
const FLY =
  '<g class="sc-wings"><ellipse cx="-7" cy="-9" rx="6.5" ry="9.5" transform="rotate(-28 -7 -9)" fill="#e6f5ff" stroke="#9fb8c9" stroke-width="1.6"/>' +
  '<ellipse cx="7" cy="-9" rx="6.5" ry="9.5" transform="rotate(28 7 -9)" fill="#e6f5ff" stroke="#9fb8c9" stroke-width="1.6"/></g>' +
  `<path d="M-6 9 l-5 4 M6 9 l5 4" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="0" cy="3" rx="9" ry="10" fill="#3d4450"/>` +
  `<circle cx="-4" cy="-1.5" r="4.2" fill="#fff"/><circle cx="4" cy="-1.5" r="4.2" fill="#fff"/><circle cx="-3.3" cy="-0.8" r="2" fill="${INK}"/><circle cx="4.7" cy="-0.8" r="2" fill="${INK}"/>` +
  '<path d="M-3 5.5 Q0 8 3 5.5" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>';

/** Kramen met eten of drinken: daar zoemen de vliegen om wat de kraam zelf verkoopt. */
const FOOD_STALLS = ['foodstall', 'drinkstall', 'icecream', 'candy', 'restaurant'];

/**
 * Op de toonbank staat iets lekkers (bij een kraam zonder eten: een ijsje dat iemand heeft laten staan), en daar
 * zoemen vliegen omheen. Ze blijven telkens even op een plekje hangen en zoeven dan naar een ander. Tik op een vlieg
 * (of vlak ernaast): hij schrikt en vliegt weg. Allemaal weg: klaar.
 */
function fliesGame(p: Play): void {
  const n = CLEAN.flies.flies, treat = FOOD_STALLS.includes(p.turn.opts.kind) ? p.goods[0] : icon('scoop');
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="${p.look.cloth}"/>` + awning(p.look, 0, 24) + counterTop(134, 166) + front(p.look, 166, 208) + paving(208) +
      `<ellipse cx="160" cy="148" rx="66" ry="11" fill="#fff" stroke="#d6dde2" stroke-width="3"/>` + embed(treat, 160, 108, 88) +
      Array.from({ length: n }, (_, i) => `<g class="sc-flyer" data-i="${i}"><g transform="scale(1.55)">${FLY}</g></g>`).join(''),
  );
  const flies = Array.from({ length: n }, (_, i) => {
    const s = hoverSpot();
    return { x: s.x, y: s.y, from: s, to: s, k: 1, wait: 0.5 + i * 0.45 + Math.random() * 0.5, ph: Math.random() * 6, gone: false, out: false, vx: 0, vy: 0 };
  });
  // de vlieg waar het handje naar wijst, blijft op zijn plekje zitten tot hij weggejaagd is: zo klopt het handje
  // altijd, en is er altijd een makkelijke
  let time = 0, over = false, target = 0;
  const put = (i: number, x: number, y: number, tilt: number): void => q(p, `.sc-flyer[data-i="${i}"]`).setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${tilt.toFixed(0)})`);
  const hint = (): void => {
    target = flies.findIndex(o => !o.gone);
    const f = flies[target];
    if (f) p.card.hint(p.scene, 'tap', toPoint(f.k < 1 ? f.to.x : f.x, f.k < 1 ? f.to.y : f.y));
  };
  p.frame(dt => {
    time += dt;
    flies.forEach((f, i) => {
      if (f.out) return;
      if (f.gone) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        put(i, f.x, f.y, (Math.atan2(f.vy, f.vx) * 180) / Math.PI + 90);
        if (f.x < -40 || f.x > W + 40 || f.y < -40 || f.y > H + 40) f.out = true;
        return;
      }
      if (f.k < 1) {
        f.k = Math.min(1, f.k + dt / CLEAN.flies.zip);
        const e = f.k * f.k * (3 - 2 * f.k);
        f.x = f.from.x + (f.to.x - f.from.x) * e;
        f.y = f.from.y + (f.to.y - f.from.y) * e;
      } else if (i !== target && (f.wait -= dt) <= 0) {
        // zoeven naar een plekje een eindje verderop
        let to = hoverSpot();
        for (let k = 0; k < 5 && dist(to, f) < 60; k++) to = hoverSpot();
        f.from = { x: f.x, y: f.y };
        f.to = to;
        f.k = 0;
        f.wait = CLEAN.flies.hover[0] + Math.random() * (CLEAN.flies.hover[1] - CLEAN.flies.hover[0]);
      }
      // een vlieg hangt nooit helemaal stil: hij zoemt een beetje heen en weer
      put(i, f.x + Math.sin(time * 9 + f.ph) * 3, f.y + Math.cos(time * 7 + f.ph) * 2.5, Math.sin(time * 5 + f.ph) * 12);
    });
  });
  track(p.scene, {
    down: at => {
      if (over) return;
      const s = spotOf(at);
      const pick = flies.map((f, i) => ({ f, i, d: dist(s, f) })).filter(o => !o.f.gone).sort((a, b) => a.d - b.d)[0];
      if (!pick || pick.d > CLEAN.flies.reach) return void sfx('tap', { volume: 0.3, every: 0.15 });
      const f = pick.f;
      f.gone = true;
      // weg van de vinger, en altijd een stukje omhoog
      const dx = f.x - s.x, dy = f.y - s.y - 40, len = Math.hypot(dx, dy) || 1;
      f.vx = (dx / len) * 420;
      f.vy = (dy / len) * 420;
      q(p, `.sc-flyer[data-i="${pick.i}"]`).classList.add('shoo');
      sfx('clean.buzz', { volume: 0.7 });
      burst(p.scene, toPoint(f.x, f.y), ['sparkle'], 3);
      if (flies.some(o => !o.gone)) return hint();
      over = true;
      p.later(600, () => p.done([toPoint(160, 100), toPoint(80, 70), toPoint(240, 70)]));
    },
  });
  hint();
}

// ------------------------------------------------------------ modderpootjes dweilen
/** Een modderpootje rond (0, 0), met de teentjes naar rechts (de kant waar het dier naartoe liep). */
const PAW =
  '<ellipse cx="-2" cy="0" rx="8" ry="9.5" fill="#7a5132"/><g fill="#7a5132"><circle cx="8" cy="-8.5" r="3.4"/><circle cx="11.5" cy="-3" r="3.4"/><circle cx="11.5" cy="3" r="3.4"/><circle cx="8" cy="8.5" r="3.4"/></g>' +
  '<ellipse cx="-4" cy="-2.5" rx="3" ry="2" fill="#9c6b44"/>';

/**
 * Er is een dier langs de kraam gelopen met modderpootjes: een golvend spoor over de tegels, elke keer anders. Ga er
 * met de dweil overheen, het spoor achterna: elk pootje waar de dweil overheen gaat, verdwijnt. Twee losse tikjes op
 * een pootje doen het ook. Alles weg: klaar.
 */
function mopGame(p: Play): void {
  const prints = pawTrail(CLEAN.mop.prints).map(pr => ({ ...pr, dirt: 1 }));
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="${PAVE}"/>` + front(p.look, 14, 62) + awning(p.look, 0, 14) + paving(62) +
      // een emmer sop in de hoek
      '<path d="M276 178 Q292 156 308 178" fill="none" stroke="#8a8f98" stroke-width="2.6"/><path d="M274 178 H310 L306 214 H278Z" fill="#7fa7c9" stroke="#5f8db3" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<ellipse cx="292" cy="178" rx="18" ry="5" fill="#dff3fb"/><g fill="#fff" stroke="#c9d6dc" stroke-width="1.2"><circle cx="286" cy="175" r="3.4"/><circle cx="296" cy="174" r="2.6"/><circle cx="301" cy="178" r="2"/></g>' +
      prints.map((pr, i) => `<g class="sc-paw" data-i="${i}" transform="translate(${f1(pr.x)} ${f1(pr.y)}) rotate(${pr.a.toFixed(0)}) scale(1.25)">${PAW}</g>`).join(''),
  );
  const mop = tool(p, cleanIcon('mop'), 'sc-mop');
  let last: Spot | null = null, over = false;
  const hint = (): void => {
    const i = prints.findIndex(pr => pr.dirt > 0);
    if (i < 0) return;
    const to = prints[Math.min(prints.length - 1, i + 2)];
    p.card.hint(p.scene, 'drag', toPoint(prints[i].x, prints[i].y), toPoint(to.x, to.y));
  };
  const wipe = (at: Spot, len: number): void => {
    for (const [i, pr] of prints.entries()) {
      if (pr.dirt <= 0 || dist(at, pr) > CLEAN.mop.reach) continue;
      pr.dirt = rubOff(pr.dirt, len, CLEAN.mop.rub);
      const el = q(p, `.sc-paw[data-i="${i}"]`);
      el.style.setProperty('--dirt', pr.dirt.toFixed(2));
      if (pr.dirt > 0) continue;
      el.classList.add('clean');
      flash(p, 'sc-wet', toPoint(pr.x, pr.y), '', 900);
      sfx('place', { volume: 0.45, rate: 1.4, every: 0.05 });
      if (prints.some(o => o.dirt > 0)) {
        hint();
        continue;
      }
      over = true;
      p.later(250, () => {
        mop.off();
        p.done([prints[0], prints[3], prints[prints.length - 1]].map(o => toPoint(o.x, o.y)));
      });
    }
  };
  track(p.scene, {
    down: at => {
      if (over) return;
      last = spotOf(at);
      mop.to(at);
      wipe(last, CLEAN.mop.rub * CLEAN.mop.tap);
    },
    move: (at, pressed) => {
      if (!pressed || !last || over) return;
      const s = spotOf(at);
      mop.to(at);
      wipe(s, dist(s, last));
      last = s;
      sfx('clean.mop', { volume: 0.45, every: 0.35 });
    },
    up: () => {
      last = null;
    },
  });
  hint();
}

// ------------------------------------------------------------ de volle vuilniszak eruit trekken
/**
 * Naast de kraam staat een prullenbak die overvol zit: de zak puilt eruit, met een bananenschil en een blikje erin, en
 * er hangt een luchtje omheen. Pak de zak en trek hem omhoog, helemaal eruit (losse tikjes trekken hem ook steeds een
 * stuk verder). Dan hupt hij in de grote container, en er zit meteen een schone zak in de prullenbak.
 */
function bagGame(p: Play): void {
  const bx = 112, rim = 128, lift = 116;
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="${p.look.cloth}"/>` + awning(p.look, 0, 18) + front(p.look, 64, 112) + paving(112) +
      // de container rechts, met het deksel open
      '<g class="sc-lid"><path d="M206 96 L300 80 L302 90 L208 106Z" fill="#2f5a3f"/></g>' +
      '<path d="M210 104 H302 L296 200 H216Z" fill="#3f7f55" stroke="#2f5a3f" stroke-width="3" stroke-linejoin="round"/><rect x="204" y="98" width="104" height="12" rx="4" fill="#2f5a3f"/>' +
      '<ellipse cx="256" cy="104" rx="44" ry="5" fill="#1d3a28"/><circle cx="226" cy="204" r="8" fill="#3a3f46"/><circle cx="286" cy="204" r="8" fill="#3a3f46"/>' +
      // de zak (achter de voorkant van de prullenbak, zodat zijn onderkant erin zit): open, en zo vol dat er een
      // bananenschil, een blikje en een propje bovenuit steken
      '<g class="sc-bag">' +
      `<g transform="translate(${bx - 20} 76) rotate(-24)"><path d="M-7 10 Q-9 -4 0 -12 Q9 -4 7 10Z" fill="#ffd23f" stroke="#e5b520" stroke-width="2" stroke-linejoin="round"/><path d="M-6 0 Q-16 -2 -18 6 M6 0 Q16 -2 18 6" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/><path d="M0 -12 V-17" stroke="#7a5132" stroke-width="3" stroke-linecap="round"/></g>` +
      `<g transform="translate(${bx + 20} 74) rotate(16)"><rect x="-8" y="-13" width="16" height="26" rx="3.5" fill="#e0584f" stroke="#b83a32" stroke-width="2"/><rect x="-8" y="-13" width="16" height="6" rx="2" fill="#c8cdd4"/><path d="M-8 2 H8" stroke="#fff" stroke-width="3"/></g>` +
      `<g transform="translate(${bx} 70)"><circle r="12" fill="#fff" stroke="#8a8f98" stroke-width="2"/><path d="M-8 -2 L-2 1 L-3 7 M-2 1 L5 -4 L9 0" fill="none" stroke="#b4bac2" stroke-width="1.6" stroke-linejoin="round"/></g>` +
      `<path d="M${bx - 37} ${rim} Q${bx - 44} 100 ${bx - 34} 84 L${bx - 26} 90 L${bx - 16} 80 L${bx - 6} 88 L${bx + 4} 79 L${bx + 14} 88 L${bx + 24} 80 L${bx + 34} 86 Q${bx + 44} 100 ${bx + 37} ${rim} L${bx + 30} ${rim + 80} H${bx - 30}Z" fill="#5f7a8c" stroke="#3d5363" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${bx - 26} 98 Q${bx - 30} 108 ${bx - 27} 118" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/></g>` +
      // de voorkant van de prullenbak, en straks de nieuwe zak die over de rand hangt
      `<path d="M${bx - 42} ${rim} H${bx + 42} L${bx + 34} 210 Q${bx + 33} 214 ${bx + 28} 214 H${bx - 28} Q${bx - 33} 214 ${bx - 34} 210Z" fill="#3d8b5a"/>` +
      `<path d="M${bx - 14} ${rim + 18} V${rim + 70} M${bx + 14} ${rim + 18} V${rim + 70}" stroke="#bfe6c9" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="${bx - 46}" y="${rim - 6}" width="92" height="12" rx="5" fill="#2c6a43"/>` +
      `<path class="sc-newbag" d="M${bx - 44} ${rim - 6} Q${bx - 47} ${rim + 8} ${bx - 40} ${rim + 12} M${bx + 44} ${rim - 6} Q${bx + 47} ${rim + 8} ${bx + 40} ${rim + 12}" fill="none" stroke="#dfe7ec" stroke-width="5" stroke-linecap="round"/>` +
      // het luchtje
      `<g class="sc-stink" fill="none" stroke="#8fae3a" stroke-width="3.4" stroke-linecap="round"><path d="M${bx - 40} 70 q-5 -6 0 -12 t0 -12"/><path d="M${bx + 42} 68 q-5 -6 0 -12 t0 -12"/><path d="M${bx - 4} 52 q-5 -6 0 -12 t0 -12"/></g>`,
  );
  const bag = q(p, '.sc-bag');
  let out = 0, base = 0, startY = 0, grabbed = false, moved = false, over = false;
  /** De zak vliegt in de container, het deksel klapt dicht en er komt een nieuwe zak in de prullenbak. */
  const pop = (): void => {
    over = true;
    p.card.hint();
    q(p, '.sc-stink').classList.add('gone');
    sfx('erase', { volume: 0.5 });
    const from = { x: 0, y: -lift }, to = { x: 256 - bx, y: 104 - rim - 10 };
    let k = 0;
    p.frame(dt => {
      if (k >= 1) return;
      k = Math.min(1, k + dt / 0.6);
      const at = arc(from, to, k, 50);
      bag.setAttribute('transform', `translate(${f1(at.x)} ${f1(at.y)}) scale(${(1 - k * 0.45).toFixed(2)})`);
      if (k < 1) return;
      bag.classList.add('in');
      q(p, '.sc-lid').classList.add('shut');
      sfx('park.bin', { volume: 0.9 });
      burst(p.scene, toPoint(256, 96), ['sparkle'], 5);
      p.later(350, () => {
        q(p, '.sc-newbag').classList.add('on');
        sfx('place', { volume: 0.6, rate: 1.2 });
        burst(p.scene, toPoint(bx, rim - 4), ['sparkle'], 4);
        p.later(350, () => p.done([toPoint(bx, rim - 10), toPoint(256, 90)]));
      });
    });
  };
  const show = (): void => {
    bag.setAttribute('transform', `translate(0 ${f1(-out * lift)})`);
    if (out >= 1 && !over) pop();
  };
  track(p.scene, {
    down: at => {
      if (over) return;
      grabbed = true;
      moved = false;
      startY = spotOf(at).y;
      base = out;
    },
    move: (at, pressed) => {
      if (!pressed || !grabbed || over) return;
      const y = spotOf(at).y;
      if (Math.abs(y - startY) > 6) moved = true;
      const next = pulled(out, base, startY - y);
      if (next <= out) return;
      out = next;
      sfx('clean.bag', { volume: 0.5, every: 0.4 });
      show();
    },
    up: () => {
      // een los tikje: de zak komt een stuk omhoog
      if (grabbed && !moved && !over) {
        out = pulled(out, out, CLEAN.bag.tap * CLEAN.bag.pull);
        sfx('clean.bag', { volume: 0.5 });
        bag.classList.remove('tug');
        void bag.getBoundingClientRect();
        bag.classList.add('tug');
        show();
      }
      grabbed = false;
    },
  });
  p.card.hint(p.scene, 'drag', toPoint(bx, 104), toPoint(bx, 22));
}

// ------------------------------------------------------------ het dak afspuiten
/** Wat er op het zeil zit, rond (0, 0): een vogelpoepje, een moddervlek of een paar natte blaadjes. */
function muck(kind: number): string {
  if (kind === 0) {
    return '<path d="M-16 4 Q-18 -8 -6 -9 Q0 -16 8 -9 Q19 -9 17 2 Q20 11 8 12 Q0 17 -8 12 Q-19 13 -16 4Z" fill="#fbfbf6" stroke="#cfcfc4" stroke-width="1.6"/>' +
      '<path d="M-4 12 Q-5 20 -2 24 Q1 20 0 12Z M9 11 Q9 17 11 19 Q13 16 12 10Z" fill="#fbfbf6" stroke="#cfcfc4" stroke-width="1.4"/><ellipse cx="2" cy="1" rx="6" ry="4" fill="#9aa0a6"/>';
  }
  if (kind === 1) return splat('#8a6a3a');
  return '<path d="M-18 4 Q-8 -12 6 -4 Q-6 10 -18 4Z" fill="#7a9a3a" stroke="#5a7a2a" stroke-width="1.6"/><path d="M-2 10 Q8 -6 20 2 Q10 14 -2 10Z" fill="#a8743f" stroke="#7a5132" stroke-width="1.6"/>' +
    '<path d="M-6 -10 Q4 -20 14 -12 Q4 -4 -6 -10Z" fill="#9c8a3a" stroke="#6f6228" stroke-width="1.6"/><circle cx="-12" cy="12" r="5" fill="#8a6a3a"/><circle cx="14" cy="12" r="4" fill="#8a6a3a"/>';
}

/**
 * Het zeil van de kraam van dichtbij, met vogelpoep, modder en natte blaadjes erop. Linksonder ligt de tuinslang.
 * Houd je vinger op een vlek: het water spuit erheen en de vlek spoelt weg (losse tikjes spuiten ook een beetje). Alles
 * schoon: er komt een regenboogje in het water.
 */
function hoseGame(p: Play): void {
  const spots = spread(CLEAN.hose.spots, { x0: 52, y0: 38, x1: 268, y1: 96 }, 74).map((s, i) => ({ ...s, dirt: 1, kind: i % 3, r: rnd(50) - 25 }));
  const n = 6, w = W / n, top = 14, h = 92;
  let stripes = '';
  for (let i = 0; i < n; i++) {
    const x = i * w;
    stripes += `<path d="M${f1(x)} ${top} H${f1(x + w)} V${top + h + 3} A${f1(w / 2)} ${f1(w * 0.42)} 0 0 1 ${f1(x)} ${top + h + 3}Z" fill="#000" opacity=".1"/>`;
    stripes += `<path d="M${f1(x)} ${top} H${f1(x + w)} V${top + h} A${f1(w / 2)} ${f1(w * 0.42)} 0 0 1 ${f1(x)} ${top + h}Z" fill="${i % 2 ? p.look.roofB : p.look.roofA}"/>`;
  }
  const nozzle = { x: 46, y: 196 };
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="#cdeefd"/><rect x="0" y="${top + 60}" width="${W}" height="${H}" fill="${p.look.cloth}"/>` +
      counterTop(176, 196) + front(p.look, 196, H) + stripes + `<path d="M0 ${top + 1} H${W}" stroke="${shade(p.look.roofA, 0.72)}" stroke-width="4"/>` +
      spots.map((s, i) => `<g class="sc-muck" data-i="${i}" transform="translate(${f1(s.x)} ${f1(s.y)}) rotate(${s.r}) scale(1.25)">${muck(s.kind)}</g>`).join('') +
      `<g class="sc-rainbow" fill="none" stroke-width="6" stroke-linecap="round">${['#e0584f', '#f5a623', '#ffd23f', '#6cc04a', '#4a90e2'].map((c, i) => `<path d="M${70 + i * 6} 120 A${90 - i * 6} ${70 - i * 6} 0 0 1 ${250 - i * 6} 120" stroke="${c}"/>`).join('')}</g>` +
      // het water: een boog van de slang naar je vinger, met een lichte stroom erin
      '<path class="sc-jet" fill="none" stroke="#3f9fd8" stroke-width="12" stroke-linecap="round"/><path class="sc-jet" fill="none" stroke="#8fd0ee" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="sc-jet sc-flow" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-dasharray="8 12"/>' +
      `<path d="M-10 216 Q18 218 ${nozzle.x - 8} ${nozzle.y + 6}" fill="none" stroke="#2f7f3a" stroke-width="11" stroke-linecap="round"/><path d="M-10 216 Q18 218 ${nozzle.x - 8} ${nozzle.y + 6}" fill="none" stroke="#4fb35a" stroke-width="6" stroke-linecap="round"/>` +
      `<g class="sc-nozzle" transform="translate(${nozzle.x} ${nozzle.y}) rotate(-50)"><rect x="-12" y="-8" width="30" height="16" rx="6" fill="#ffd23f" stroke="#e5b520" stroke-width="2.4"/><rect x="16" y="-5" width="10" height="10" rx="2.5" fill="#e5b520"/></g>`,
  );
  const jets = [...p.svg.querySelectorAll<SVGPathElement>('.sc-jet')], noz = q(p, '.sc-nozzle');
  let aim: Spot | null = null, over = false, dripAt = 0;
  const hint = (): void => {
    const s = spots.find(o => o.dirt > 0);
    if (s) p.card.hint(p.scene, 'hold', toPoint(s.x, s.y));
  };
  /** Het water naar plek `s` (of weg, zonder plek); de slang draait mee. */
  const spray = (s: Spot | null): void => {
    p.scene.classList.toggle('spraying', !!s);
    if (!s) return;
    const turn = (Math.atan2(s.y - nozzle.y, s.x - nozzle.x) * 180) / Math.PI;
    noz.setAttribute('transform', `translate(${nozzle.x} ${nozzle.y}) rotate(${turn.toFixed(0)})`);
    const a = turn * (Math.PI / 180), tip = { x: nozzle.x + Math.cos(a) * 26, y: nozzle.y + Math.sin(a) * 26 };
    const d = `M${f1(tip.x)} ${f1(tip.y)} Q${f1((tip.x + s.x) / 2)} ${f1(Math.min(tip.y, s.y) - 36)} ${f1(s.x)} ${f1(s.y)}`;
    for (const jet of jets) jet.setAttribute('d', d);
  };
  const wash = (at: Spot, amount: number | null, dt: number): void => {
    for (const [i, s] of spots.entries()) {
      if (s.dirt <= 0 || dist(at, s) > CLEAN.hose.reach) continue;
      s.dirt = amount === null ? sprayed(s.dirt, dt) : Math.max(0, s.dirt - amount);
      if (s.dirt < 0.03) s.dirt = 0;
      const el = q(p, `.sc-muck[data-i="${i}"]`);
      el.style.setProperty('--dirt', s.dirt.toFixed(2));
      if (s.dirt > 0) continue;
      el.classList.add('clean');
      burst(p.scene, toPoint(s.x, s.y), ['sparkle'], 4);
      sfx('park.splash', { volume: 0.7 });
      if (spots.some(o => o.dirt > 0)) {
        hint();
        continue;
      }
      over = true;
      p.later(300, () => {
        aim = null;
        spray(null);
        q(p, '.sc-rainbow').classList.add('on');
        p.done([toPoint(160, 50), toPoint(80, 70), toPoint(240, 70)]);
      });
    }
  };
  p.frame(dt => {
    if (!aim || over) return;
    wash(aim, null, dt);
    sfx('clean.spray', { volume: 0.45, every: 0.5 });
    // druppels die van het zeil vallen, waar het water komt
    dripAt -= dt;
    if (dripAt > 0) return;
    dripAt = 0.12;
    flash(p, 'sc-splash', toPoint(aim.x + rnd(24) - 12, aim.y + rnd(10)), '', 600);
  });
  track(p.scene, {
    down: at => {
      if (over) return;
      aim = spotOf(at);
      spray(aim);
      wash(aim, CLEAN.hose.tap, 0);
    },
    move: (at, pressed) => {
      if (!pressed || !aim || over) return;
      aim = spotOf(at);
      spray(aim);
    },
    up: () => {
      aim = null;
      spray(null);
    },
  });
  hint();
}

// ------------------------------------------------------------ kauwgom eraf krabben
/** Een kauwgompje rond (0, 0): een roze klodder met een lichte glans en een paar tandafdrukjes. */
const GUM =
  '<path d="M-18 2 Q-20 -12 -6 -15 Q4 -20 12 -12 Q22 -8 18 4 Q20 15 6 16 Q-4 20 -12 13 Q-20 12 -18 2Z" fill="#f48fb1" stroke="#d9668f" stroke-width="2.2"/>' +
  '<ellipse cx="-5" cy="-6" rx="7" ry="4" fill="#fbd0e0"/><path d="M2 6 q3 3 6 0 M-8 8 q2 3 5 1" fill="none" stroke="#d9668f" stroke-width="1.8" stroke-linecap="round"/>';

/**
 * De voorkant van de toonbank van dichtbij: er zit kauwgom op geplakt. Tik op een kauwgompje: de krabber duwt ertegen
 * en er springt een stukje af. Na drie tikken springt het er helemaal af. Alles eraf: klaar.
 */
function gumGame(p: Play): void {
  const blobs = spread(CLEAN.gum.blobs, { x0: 62, y0: 78, x1: 258, y1: 172 }, 74).map(s => ({ ...s, taps: 0, rot: rnd(360), size: 1 + Math.random() * 0.25 }));
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="${p.look.counter}"/>` + `<rect x="0" y="0" width="${W}" height="30" fill="${WOOD_TOP}"/><path d="M0 30 H${W}" stroke="${WOOD_EDGE}" stroke-width="4"/>` +
      Array.from({ length: 5 }, (_, i) => `<rect x="${12 + i * 62}" y="42" width="44" height="148" rx="8" fill="${shade(p.look.counter, 1.18)}" opacity=".45"/>`).join('') +
      `<rect x="0" y="202" width="${W}" height="18" fill="${PAVE}"/><path d="M0 202 H${W}" stroke="${shade(p.look.counter, 0.75)}" stroke-width="4"/>` +
      blobs.map((b, i) => `<g class="sc-gum" data-i="${i}" transform="translate(${f1(b.x)} ${f1(b.y)})"><g class="sc-gumfly" style="--x:${b.x < 160 ? -70 : 70}px"><g class="sc-gumbody" transform="rotate(${b.rot}) scale(${(b.size * 1.25).toFixed(2)})">${GUM}</g></g></g>`).join(''),
  );
  const scraper = tool(p, cleanIcon('scraper'), 'sc-scraper');
  let over = false;
  const hint = (): void => {
    const b = blobs.find(o => o.taps < CLEAN.gum.taps);
    if (b) p.card.hint(p.scene, 'tap', toPoint(b.x, b.y));
  };
  track(p.scene, {
    down: at => {
      if (over) return;
      const s = spotOf(at);
      const pick = blobs.map((b, i) => ({ b, i, d: dist(s, b) })).filter(o => o.b.taps < CLEAN.gum.taps).sort((a, b) => a.d - b.d)[0];
      if (!pick || pick.d > CLEAN.gum.reach) return void sfx('tap', { volume: 0.3, every: 0.15 });
      const b = pick.b, g = q(p, `.sc-gum[data-i="${pick.i}"]`);
      b.taps++;
      // de krabber duwt van links tegen het kauwgompje aan
      scraper.to(toPoint(b.x - 8, b.y + 4));
      scraper.el.classList.remove('push');
      void scraper.el.offsetWidth;
      scraper.el.classList.add('push');
      sfx('clean.scrape', { volume: 0.7, rate: 0.9 + b.taps * 0.15 });
      for (let k = 0; k < 3; k++) flash(p, 'sc-bit', toPoint(b.x + rnd(16) - 8, b.y + rnd(16) - 8), '', 600);
      const left = gumLeft(b.taps);
      q(p, `.sc-gum[data-i="${pick.i}"] .sc-gumbody`).setAttribute('transform', `rotate(${b.rot + b.taps * 12}) scale(${(b.size * 1.25 * (0.45 + left * 0.55)).toFixed(2)})`);
      if (left > 0) {
        g.classList.remove('wiggle');
        void g.getBoundingClientRect();
        g.classList.add('wiggle');
        return;
      }
      // eraf: hij springt weg
      g.classList.add('off');
      sfx('erase', { volume: 0.6 });
      burst(p.scene, toPoint(b.x, b.y), ['sparkle'], 4);
      if (blobs.some(o => o.taps < CLEAN.gum.taps)) return hint();
      over = true;
      p.later(400, () => {
        scraper.off();
        p.done(blobs.map(o => toPoint(o.x, o.y)));
      });
    },
  });
  hint();
}

// ------------------------------------------------------------ het bord poetsen
/**
 * Het bord van de kraam van dichtbij, met het plaatje van de kraam erop, dof en stoffig. Poets het in rondjes met het
 * doekje: om het plaatje loopt een stippellijn die geel volloopt, en het stof verdwijnt. Heen en weer vegen helpt ook,
 * en losse tikjes ook een beetje. Glimt het bord, dan gaat er een glans overheen.
 */
function signGame(p: Play): void {
  const c = { x: 160, y: 94 }, ring = 62, frame = shade(p.look.counter, 0.9);
  const board = '<rect x="62" y="20" width="196" height="148" rx="30"/>';
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="#cdeefd"/><g fill="#fff" opacity=".85"><ellipse cx="34" cy="40" rx="26" ry="11"/><ellipse cx="292" cy="58" rx="24" ry="10"/></g>` +
      `<path d="M96 160 V198 M224 160 V198" stroke="#a8743f" stroke-width="9" stroke-linecap="round"/>` + awning(p.look, 186, 16, 8) +
      `<clipPath id="sc-board">${board}</clipPath>` +
      `<rect x="62" y="20" width="196" height="148" rx="30" fill="#fff7e0" stroke="${frame}" stroke-width="9"/>` +
      embed(p.turn.opts.picture, c.x, c.y, 104) +
      `<g class="sc-dust" clip-path="url(#sc-board)"><rect x="60" y="18" width="200" height="152" fill="#b9b2a4"/>` +
      '<path d="M84 46 q30 -14 60 4 M176 136 q30 10 60 -8 M92 120 q20 16 40 2 M190 50 q22 -8 44 6" fill="none" stroke="#a39c8e" stroke-width="7" stroke-linecap="round"/>' +
      '<g fill="#cfc8ba"><circle cx="110" cy="70" r="4"/><circle cx="214" cy="104" r="5"/><circle cx="146" cy="150" r="3.6"/><circle cx="232" cy="40" r="3"/></g></g>' +
      `<circle cx="${c.x}" cy="${c.y}" r="${ring}" fill="none" stroke="#ffd23f" stroke-width="5" stroke-dasharray="6 9" opacity=".75"/>` +
      `<circle class="sc-ringfill" cx="${c.x}" cy="${c.y}" r="${ring}" fill="none" stroke="#ffb428" stroke-width="8" stroke-linecap="round" pathLength="100" transform="rotate(-90 ${c.x} ${c.y})"/>` +
      `<g clip-path="url(#sc-board)"><path class="sc-sweep" d="M20 180 L80 0 H120 L60 180Z" fill="#fff"/></g>`,
  );
  const cloth = tool(p, icon('cloth'), 'sc-cloth');
  const dust = q(p, '.sc-dust'), fill = q(p, '.sc-ringfill');
  let shine = 0, last: Spot | null = null, trail = 0, glints = 0, over = false;
  const show = (): void => {
    dust.style.opacity = (0.92 * (1 - shine)).toFixed(3);
    fill.style.strokeDashoffset = (100 * (1 - shine)).toFixed(1);
    // na elk derde deel een glinstering op het bord
    while (glints < Math.floor(shine * 3) && glints < 2) {
      glints++;
      burst(p.scene, toPoint(100 + rnd(120), 40 + rnd(100)), ['sparkle'], 3);
      sfx('tap', { volume: 0.4, rate: 1.8 });
    }
    if (shine < 1 || over) return;
    over = true;
    p.card.hint();
    p.scene.classList.add('gleam');
    p.later(450, () => {
      cloth.off();
      p.done([toPoint(c.x, c.y), toPoint(90, 40), toPoint(230, 150)]);
    });
  };
  show();
  track(p.scene, {
    down: at => {
      if (over) return;
      last = spotOf(at);
      cloth.to(at);
      shine = Math.min(1, shine + CLEAN.sign.tap);
      show();
    },
    move: (at, pressed) => {
      if (!pressed || !last || over) return;
      const s = spotOf(at);
      cloth.to(at);
      shine = polish(shine, last, s, c);
      trail += dist(s, last);
      last = s;
      sfx('clean.wipe', { volume: 0.35, every: 0.3 });
      // waar het doekje langs gaat, twinkelt het
      if (trail > 34) {
        trail = 0;
        flash(p, 'sc-twinkle', at, icon('sparkle'), 700);
      }
      show();
    },
    up: () => {
      last = null;
    },
  });
  p.card.hint(p.scene, 'circle', toPoint(c.x, c.y), toPoint(c.x + 50, c.y));
}

// ------------------------------------------------------------ kruimels op het blik vegen
/** Een kruimel als tekening rond (0, 0): een kruimeltje, een stukje friet, popcorn, hagelslag, confetti of een strootje. */
function crumb(kind: CrumbKind, color: string, pink: boolean): string {
  switch (kind) {
    case 'fry': return '<rect x="-9" y="-2.6" width="18" height="5.2" rx="1.6" fill="#ffd23f" stroke="#e5b520" stroke-width="1.2"/>';
    case 'pop': return `<g fill="${pink ? '#fcc4dc' : '#fffaf0'}" stroke="${pink ? '#f3a6b8' : '#e8d9b0'}" stroke-width="1.2"><circle cx="-3.5" cy="1" r="4.4"/><circle cx="3.5" cy="0" r="4.4"/><circle cx="0" cy="-4" r="4"/></g>`;
    case 'sprinkle': return `<rect x="-6" y="-1.8" width="12" height="3.6" rx="1.8" fill="${color}"/>`;
    case 'confetti': return `<rect x="-4" y="-4" width="8" height="8" rx="1.5" fill="${color}"/>`;
    case 'straw': return '<path d="M-10 1 Q0 -3 10 0" fill="none" stroke="#e9cf6a" stroke-width="3.4" stroke-linecap="round"/><path d="M-6 -0.5 Q0 -2.5 6 -1" fill="none" stroke="#c9a83a" stroke-width="1.2" stroke-linecap="round"/>';
    default: return '<path d="M-6 -3 L1 -7 L7 -2 L5 5 L-3 6Z" fill="#b07a4a" stroke="#7a5132" stroke-width="1.3" stroke-linejoin="round"/>';
  }
}

/**
 * Voor de kraam liggen twee hoopjes kruimels (wat de kraam verkoopt: frietjes, hagelslag, popcorn, confetti). Rechts
 * ligt het blik. Veeg met de veger: alles waar hij overheen gaat, schuift mee, en wat bij het blik komt, glijdt erop.
 * Een tik naast een hoopje laat de kruimels een stuk naar het blik springen. Alles op het blik: klaar.
 */
function crumbsGame(p: Play): void {
  const floor: Box = { x0: 10, y0: 104, x1: 312, y1: 212 }, pan: Box = { x0: 244, y0: 162, x1: 300, y1: 204 };
  // drie hoopjes, elk op een andere hoogte: zo veeg je ze een voor een op het blik
  const rows = [120 + rnd(12), 158 + rnd(10), 192 + rnd(8)].sort(() => Math.random() - 0.5);
  const piles = rows.map((y, i) => ({ x: 44 + i * 64 + rnd(24), y }));
  const colors = ['#e0584f', '#4a90e2', '#ffd23f', '#6cc04a', '#f06aa6', '#a06ad9'];
  const crumbs = Array.from({ length: CLEAN.crumbs.crumbs }, (_, i) => {
    const at = piles[i % piles.length];
    return { x: at.x + rnd(36) - 18, y: Math.min(floor.y1 - 4, at.y + rnd(20) - 10), kind: p.look.crumbs[i % p.look.crumbs.length], rot: rnd(360), color: colors[i % colors.length], done: false };
  });
  draw(
    p,
    `<rect width="${W}" height="${H}" fill="${p.look.cloth}"/>` + awning(p.look, 0, 16) + front(p.look, 52, 100) + paving(100) +
      // het blik: de mond naar links, met de steel rechts omhoog
      '<path d="M300 182 L320 158" stroke="#b83a32" stroke-width="8" stroke-linecap="round"/><path d="M244 166 L298 158 L304 206 L238 208Z" fill="#e0584f" stroke="#b83a32" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M298 158 L304 206" stroke="#b83a32" stroke-width="6" stroke-linecap="round"/><path d="M240 207 L244 167" stroke="#f08a80" stroke-width="3" stroke-linecap="round"/>' +
      crumbs.map((c, i) => `<g class="sc-crumb" data-i="${i}" style="transform:translate(${f1(c.x)}px, ${f1(c.y)}px) rotate(${c.rot}deg) scale(1.4)">${crumb(c.kind, c.color, p.turn.opts.kind === 'candy')}</g>`).join(''),
  );
  const broom = tool(p, icon('broom'), 'sc-broom');
  let last: Spot | null = null, from: Spot | null = null, swept = false, over = false;
  const put = (i: number, slide: boolean): void => {
    const c = crumbs[i], el = q(p, `.sc-crumb[data-i="${i}"]`);
    el.classList.toggle('slide', slide);
    el.style.transform = `translate(${f1(c.x)}px, ${f1(c.y)}px) rotate(${c.rot}deg) scale(${c.done ? 1.1 : 1.4})`;
  };
  const hint = (): void => {
    const rest = crumbs.filter(c => !c.done);
    if (!rest.length) return;
    const mx = rest.reduce((s, c) => s + c.x, 0) / rest.length, my = rest.reduce((s, c) => s + c.y, 0) / rest.length;
    const from = { x: Math.min(mx, pan.x0 - 60) - 30, y: my };
    p.card.hint(p.scene, 'drag', toPoint(from.x, from.y), toPoint(pan.x0 + 10, (pan.y0 + pan.y1) / 2));
  };
  /** Kruimels die bij het blik zijn, glijden erop. */
  const collect = (): void => {
    let got = 0;
    for (const [i, c] of crumbs.entries()) {
      if (c.done || !onPan(c, pan)) continue;
      c.done = true;
      got++;
      // een plekje op het blik
      c.x = pan.x0 + 10 + rnd(pan.x1 - pan.x0 - 20);
      c.y = pan.y0 + 12 + rnd(pan.y1 - pan.y0 - 20);
      put(i, true);
    }
    if (!got) return;
    sfx('tap', { volume: 0.45, rate: 1.7, every: 0.05 });
    if (crumbs.some(c => !c.done)) return;
    over = true;
    p.card.hint();
    burst(p.scene, toPoint(middle(pan).x, middle(pan).y), ['sparkle'], 5);
    p.later(400, () => {
      broom.off();
      p.done([toPoint(272, 176), toPoint(120, 150), toPoint(200, 130)]);
    });
  };
  track(p.scene, {
    down: at => {
      if (over) return;
      last = from = spotOf(at);
      swept = false;
      broom.to(at);
    },
    move: (at, pressed) => {
      if (!pressed || !last || !from || over) return;
      const s = spotOf(at);
      broom.to(at);
      if (dist(s, from) > 6) swept = true;
      const rest = crumbs.filter(c => !c.done);
      const moved = sweep(rest, last, s, floor);
      rest.forEach((c, k) => {
        if (moved[k] === c) return;
        c.x = moved[k].x;
        c.y = moved[k].y;
        put(crumbs.indexOf(c), false);
      });
      if (dist(s, last) > 1.5) sfx('sweep', { volume: 0.35, every: 0.32 });
      last = s;
      collect();
    },
    up: () => {
      // een tikje (niet geveegd): de kruimels dichtbij springen een stuk naar het blik
      if (from && !swept && !over) {
        const rest = crumbs.filter(c => !c.done);
        const moved = nudge(rest, from, pan);
        rest.forEach((c, k) => {
          if (moved[k] === c) return;
          c.x = moved[k].x;
          c.y = moved[k].y;
          put(crumbs.indexOf(c), true);
        });
        sfx('sweep', { volume: 0.3, every: 0.2 });
        collect();
      }
      last = from = null;
    },
  });
  hint();
}

// ------------------------------------------------------------ de wc
const TILE = '#eef6f8', TILE_LINE = '#d3e4ea', FLOOR_A = '#e3ebef', FLOOR_B = '#cfdce2', PORC_EDGE = '#c9d6dc', WC_WATER = '#bfe6f5';

/** De muur van de wc, van boven tot hoogte y: witte tegels, met onderaan een blauwe rand in de kleur van de deuren. */
function wcWall(p: Play, y: number): string {
  let s = `<rect width="${W}" height="${y}" fill="${TILE}"/>`;
  for (let r = 26; r < y; r += 26) s += `<path d="M0 ${r} H${W}" stroke="${TILE_LINE}" stroke-width="2"/>`;
  for (let x = 26; x < W; x += 26) s += `<path d="M${x} 0 V${y}" stroke="${TILE_LINE}" stroke-width="2"/>`;
  return s + `<rect x="0" y="${y - 10}" width="${W}" height="10" fill="${p.look.roofA}"/>`;
}

/** De vloer van de wc vanaf hoogte y: grijze en witte blokjes. */
function wcFloor(y: number): string {
  let s = `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${FLOOR_A}"/>`;
  for (let r = 0, row = y; row < H; row += 22, r++) for (let x = r % 2 ? 0 : 22; x < W; x += 44) s += `<rect x="${x}" y="${row}" width="22" height="${Math.min(22, H - row)}" fill="${FLOOR_B}"/>`;
  return s + `<path d="M0 ${y} H${W}" stroke="${PORC_EDGE}" stroke-width="3"/>`;
}

/**
 * De wc van voren, schuin van boven: de stortbak tegen de muur, de voet, de bril omhoog en de pot met de rand. De pot
 * heeft zijn midden op (160, cy). `inside`: wat er in de pot komt (het water, vlekken), binnen de rand geknipt.
 */
function wcPot(cy: number, inside: string): string {
  return `<rect x="108" y="${cy - 128}" width="104" height="56" rx="12" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/>` +
    `<ellipse cx="160" cy="${cy - 116}" rx="14" ry="5" fill="#dfe8ec" stroke="${PORC_EDGE}" stroke-width="2"/>` +
    `<path d="M120 ${cy + 22} Q124 ${cy + 62} 134 ${cy + 76} H186 Q196 ${cy + 62} 200 ${cy + 22}Z" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/>` +
    `<path d="M92 ${cy - 10} Q92 ${cy - 80} 160 ${cy - 80} Q228 ${cy - 80} 228 ${cy - 10}Z" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/>` +
    `<path d="M106 ${cy - 14} Q106 ${cy - 66} 160 ${cy - 66} Q214 ${cy - 66} 214 ${cy - 14}" fill="none" stroke="#e4ecef" stroke-width="6"/>` +
    `<ellipse cx="160" cy="${cy}" rx="96" ry="44" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/>` +
    `<clipPath id="sc-pot"><ellipse cx="160" cy="${cy + 2}" rx="74" ry="31"/></clipPath>` +
    `<ellipse cx="160" cy="${cy + 2}" rx="74" ry="31" fill="#e9f1f4" stroke="#d3dfe4" stroke-width="2"/>` +
    `<g clip-path="url(#sc-pot)">${inside}</g>` +
    `<path d="M88 ${cy - 12} Q110 ${cy - 34} 150 ${cy - 38}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>`;
}

/**
 * De wc-pot borstelen. In de pot zitten bruine en gele vegen. Schrob er met de wc-borstel heen en weer overheen: elke
 * veeg maakt een vlek lichter. Drie losse tikjes op een vlek maken hem ook schoon. Alles schoon: hij wordt doorgetrokken.
 */
function bowlGame(p: Play): void {
  const cy = 138;
  const spots = spread(CLEAN.bowl.spots, { x0: 112, y0: 124, x1: 208, y1: 158 }, 42).map((s, i) => ({ ...s, dirt: 1, c: p.look.mess[i % 2], r: rnd(360) }));
  draw(
    p,
    wcWall(p, 150) + wcFloor(150) +
      wcPot(cy, `<ellipse cx="160" cy="${cy + 10}" rx="46" ry="17" fill="${WC_WATER}"/>` +
        spots.map((s, i) => `<g class="sc-spot" data-i="${i}" transform="translate(${f1(s.x)} ${f1(s.y)}) scale(.72 .46) rotate(${s.r})">${splat(s.c)}</g>`).join('') +
        `<g class="sc-swirl" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M138 ${cy + 8} q22 -12 44 0"/><path d="M146 ${cy + 15} q14 -8 28 0"/></g>`),
  );
  const brush = tool(p, cleanIcon('toiletbrush'), 'sc-tbrush');
  let last: Spot | null = null, over = false;
  const hint = (s: Spot): void => p.card.hint(p.scene, 'rub', toPoint(s.x - 24, s.y), toPoint(s.x + 24, s.y));
  const scrub = (at: Spot, len: number): void => {
    for (const [i, s] of spots.entries()) {
      if (s.dirt <= 0 || dist(at, s) > CLEAN.bowl.reach) continue;
      s.dirt = rubOff(s.dirt, len, CLEAN.bowl.rub);
      const el = q(p, `.sc-spot[data-i="${i}"]`);
      el.style.setProperty('--dirt', s.dirt.toFixed(2));
      if (s.dirt > 0) continue;
      el.classList.add('clean');
      burst(p.scene, toPoint(s.x, s.y), ['sparkle'], 4);
      sfx('place', { volume: 0.5, rate: 1.3 });
      const left = spots.filter(o => o.dirt > 0);
      if (left.length) {
        hint(left[0]);
        continue;
      }
      over = true;
      p.later(250, () => {
        brush.off();
        // doortrekken: het water draait rond en glinstert
        sfx('flush', { volume: 0.7 });
        p.scene.classList.add('flushed');
        p.later(500, () => p.done([toPoint(160, cy), toPoint(110, cy - 20), toPoint(210, cy - 20)]));
      });
    }
  };
  track(p.scene, {
    down: at => {
      if (over) return;
      last = spotOf(at);
      brush.to(at);
      scrub(last, CLEAN.bowl.rub * CLEAN.bowl.tap);
    },
    move: (at, pressed) => {
      if (!pressed || !last || over) return;
      const s = spotOf(at);
      brush.to(at);
      scrub(s, dist(s, last));
      last = s;
      sfx('clean.brush', { volume: 0.45, every: 0.28 });
    },
    up: () => {
      last = null;
    },
  });
  hint(spots[0]);
}

/**
 * De spiegel boven de wastafel zit onder de vegen en het schuim. Trek hem baan voor baan schoon met de trekker, net als
 * de ruit van een kraam; in de schone spiegel zie je de wc.
 */
function mirrorGame(p: Play): void {
  laneGame(p, {
    back: wcWall(p, H) +
      // de wastafel onder de spiegel, met de kraan
      `<rect x="152" y="178" width="16" height="12" rx="3" fill="#b9c4cc"/><path d="M160 184 V176 H176" fill="none" stroke="#9aa7b0" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M66 190 H254 Q250 214 216 220 H104 Q70 214 66 190Z" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/><ellipse cx="160" cy="194" rx="60" ry="6" fill="#e3edf1"/>`,
    frame: '#d5dde2', edge: '#9aa7b0', glass: '#e4f4fb',
    behind: (lanes, lw) => `<rect x="46" y="128" width="228" height="10" fill="${p.look.roofA}" opacity=".35"/>` +
      `<path d="M60 70 L90 46 M64 96 L112 52" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>` +
      embed(p.turn.opts.picture, lanes[1].x + lw / 2, 104, 64),
  });
}

/** Een volle wc-rol op de houder, rond (0, 0): de rol, met het flapje dat naar beneden hangt. */
const ROLL =
  `<rect x="-26" y="-20" width="52" height="40" rx="13" fill="#fff" stroke="#b9c4cc" stroke-width="2.4"/><ellipse cx="-17" cy="0" rx="5" ry="12" fill="#c8a06a"/>` +
  `<path d="M-14 16 H22 V46 L17 42 L12 46 L7 42 L2 46 L-3 42 L-8 46 L-14 42Z" fill="#fff" stroke="#b9c4cc" stroke-width="2.4" stroke-linejoin="round"/>` +
  '<g fill="#dfe6ea"><circle cx="-4" cy="26" r="2"/><circle cx="6" cy="31" r="2"/><circle cx="14" cy="24" r="2"/></g>';
/** Een lege koker op de houder, rond (0, 0). */
const TUBE = '<rect x="-14" y="-10" width="28" height="20" rx="6" fill="#d4ad74" stroke="#a8743f" stroke-width="2.2"/><ellipse cx="-9" cy="0" rx="3" ry="7" fill="#a8743f"/>';

/**
 * Aan de muur hangen houders met alleen nog een lege koker. Onderaan staat een mand met nieuwe rollen. Pak een rol uit
 * de mand en sleep hem naar een houder: waar je hem ook loslaat, hij vliegt naar de dichtstbijzijnde lege houder, en de
 * lege koker valt eraf. Een tik op de mand of op een lege houder stuurt er ook een rol heen. Alles vol: klaar.
 */
function rollGame(p: Play): void {
  const basket = { x: 160, y: 188 }, flight = CLEAN.roll.flight;
  const holders = Array.from({ length: CLEAN.roll.holders }, (_, i) => ({ x: 70 + i * 90, y: 78, done: false, busy: false }));
  draw(
    p,
    wcWall(p, 168) + wcFloor(168) +
      holders.map((h, i) =>
        `<g transform="translate(${h.x} ${h.y})"><rect x="-6" y="-26" width="12" height="22" rx="3" fill="#9aa7b0"/><rect x="-38" y="-5" width="76" height="10" rx="5" fill="#c4ced5" stroke="#8a97a0" stroke-width="2"/>` +
        `<g class="sc-tube" data-i="${i}">${TUBE}</g><g class="sc-hung" data-i="${i}">${ROLL}</g></g>`).join('') +
      // de mand met nieuwe rollen
      `<g transform="translate(${basket.x} ${basket.y})"><g transform="translate(-30 -30) scale(.7)">${ROLL}</g><g transform="translate(30 -28) scale(.7)">${ROLL}</g><g transform="translate(0 -36) scale(.7)">${ROLL}</g>` +
      '<path d="M-56 -14 H56 L48 30 H-48Z" fill="#d9a35a" stroke="#a8743f" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M-52 0 H52 M-50 14 H50 M-30 -14 L-26 30 M0 -14 V30 M30 -14 L26 30" stroke="#b8833f" stroke-width="2.4"/></g>' +
      holders.map((_, i) => `<g class="sc-flyroll" data-i="${i}">${ROLL}</g>`).join('') + `<g class="sc-carry">${ROLL}</g>`,
  );
  const carry = q(p, '.sc-carry');
  const flights: { i: number; from: Spot; k: number }[] = [];
  let held = false, from: Spot | null = null, moved = false, over = false;
  const open = (): typeof holders => holders.filter(h => !h.done && !h.busy);
  const hint = (): void => {
    const h = open()[0];
    if (h) p.card.hint(p.scene, 'drag', toPoint(basket.x, basket.y - 20), toPoint(h.x, h.y));
  };
  const put = (el: SVGElement, s: Spot): void => el.setAttribute('transform', `translate(${f1(s.x)} ${f1(s.y)})`);
  /** Een rol vliegt van `start` naar de lege houder die het dichtst bij `near` is. */
  const send = (start: Spot, near: Spot): void => {
    const h = open().sort((a, b) => dist(a, near) - dist(b, near))[0];
    if (!h) return;
    h.busy = true;
    const i = holders.indexOf(h);
    flights.push({ i, from: start, k: 0 });
    put(q(p, `.sc-flyroll[data-i="${i}"]`), start);
    q(p, `.sc-flyroll[data-i="${i}"]`).classList.add('on');
    sfx('clean.bag', { volume: 0.4, rate: 1.3 });
  };
  p.frame(dt => {
    for (const f of [...flights]) {
      f.k = Math.min(1, f.k + dt / flight);
      const h = holders[f.i], el = q(p, `.sc-flyroll[data-i="${f.i}"]`);
      put(el, arc(f.from, h, f.k, 50));
      if (f.k < 1) continue;
      flights.splice(flights.indexOf(f), 1);
      el.classList.remove('on');
      h.done = true;
      h.busy = false;
      q(p, `.sc-tube[data-i="${f.i}"]`).classList.add('drop');
      q(p, `.sc-hung[data-i="${f.i}"]`).classList.add('on');
      burst(p.scene, toPoint(h.x, h.y), ['sparkle'], 4);
      sfx('place', { volume: 0.6, rate: 1.2 });
      if (holders.some(o => !o.done)) {
        hint();
        continue;
      }
      over = true;
      p.later(500, () => p.done(holders.map(o => toPoint(o.x, o.y))));
    }
  });
  track(p.scene, {
    down: at => {
      if (over || !open().length) return;
      from = spotOf(at);
      moved = false;
      // een tik op een lege houder: daar gaat een rol heen
      const h = open().find(o => dist(o, from!) < 46);
      if (h) {
        send({ x: basket.x, y: basket.y - 20 }, h);
        from = null;
        return;
      }
      if (dist(from, basket) > CLEAN.roll.grab) return void sfx('tap', { volume: 0.3, every: 0.15 });
      held = true;
      put(carry, from);
      carry.classList.add('on');
      sfx('clean.bag', { volume: 0.35, rate: 1.5 });
    },
    move: (at, pressed) => {
      if (!pressed || !held || !from) return;
      const s = spotOf(at);
      if (dist(s, from) > 8) moved = true;
      put(carry, s);
    },
    up: at => {
      if (!held) return;
      held = false;
      carry.classList.remove('on');
      const s = at ? spotOf(at) : from!;
      // losgelaten (of alleen getikt op de mand): de rol vliegt naar de lege houder die het dichtstbij is
      send(s, moved ? s : { x: basket.x, y: 0 });
      from = null;
    },
  });
  hint();
}

/**
 * De wc is verstopt: het water staat tot bijna aan de rand en is troebel. Tik op de ontstopper: hij pompt, het borrelt,
 * en het water wordt steeds helderder en zakt een stukje. Na de laatste keer pompen gaat het met een flinke blub weg,
 * en is het water weer blauw en schoon.
 */
function plungerGame(p: Play): void {
  const cy = 142;
  draw(
    p,
    wcWall(p, 150) + wcFloor(150) +
      wcPot(cy, `<ellipse cx="160" cy="${cy + 10}" rx="46" ry="17" fill="${WC_WATER}"/>` +
        `<g class="sc-murk"><ellipse cx="160" cy="${cy + 2}" rx="76" ry="32" fill="#b3a46e"/><g fill="#9c8d58"><circle cx="128" cy="${cy + 6}" r="5"/><circle cx="196" cy="${cy}" r="4"/><circle cx="176" cy="${cy + 16}" r="3"/></g></g>` +
        `<g class="sc-swirl" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M138 ${cy + 8} q22 -12 44 0"/><path d="M146 ${cy + 15} q14 -8 28 0"/></g>`) +
      // de ontstopper: de rode kop staat in de pot, de steel steekt omhoog
      `<g class="sc-plunger"><rect x="154" y="${cy - 104}" width="12" height="104" rx="5" fill="#c58a4b" stroke="#a8743f" stroke-width="2"/>` +
      `<path d="M134 ${cy + 6} Q134 ${cy - 18} 160 ${cy - 18} Q186 ${cy - 18} 186 ${cy + 6}Z" fill="#e0584f" stroke="#b83a32" stroke-width="2.4"/><path d="M142 ${cy - 4} Q146 ${cy - 12} 154 ${cy - 13}" fill="none" stroke="#f08a80" stroke-width="3" stroke-linecap="round"/></g>`,
  );
  const plunger = q(p, '.sc-plunger'), murk = q(p, '.sc-murk');
  let pumps = 0, over = false;
  track(p.scene, {
    down: () => {
      if (over) return;
      pumps++;
      plunger.classList.remove('pump');
      void plunger.getBoundingClientRect();
      plunger.classList.add('pump');
      sfx('clean.plunge', { volume: 0.7, rate: 0.9 + pumps * 0.05 });
      for (let k = 0; k < 3; k++) flash(p, 'sc-bubble', toPoint(130 + rnd(60), cy - 4 - rnd(14)), '', 800);
      const left = plungeLeft(pumps);
      murk.style.opacity = (0.25 + left * 0.75).toFixed(2);
      murk.setAttribute('transform', `translate(0 ${f1((1 - left) * 6)})`);
      if (left > 0) return;
      over = true;
      p.card.hint();
      plunger.classList.add('away');
      p.later(350, () => {
        sfx('flush', { volume: 0.8 });
        murk.classList.add('gone');
        p.scene.classList.add('flushed');
        p.later(600, () => p.done([toPoint(160, cy), toPoint(110, cy - 30), toPoint(210, cy - 30)]));
      });
    },
  });
  p.card.hint(p.scene, 'tap', toPoint(160, cy - 70));
}

/** Een stinkwolkje rond (0, 0): een groen wolkje met kringeltjes, dichtgeknepen oogjes en een vies bibberend mondje. */
const CLOUD =
  '<path d="M-26 6 Q-34 -8 -18 -12 Q-14 -26 2 -21 Q14 -30 23 -16 Q37 -14 30 2 Q35 16 16 14 Q4 23 -9 14 Q-28 20 -26 6Z" fill="#a9c95c" stroke="#7fa33a" stroke-width="2.4" stroke-linejoin="round"/>' +
  '<path d="M-15 -6 l6 3.5 l-6 3.5 M15 -6 l-6 3.5 l6 3.5" fill="none" stroke="#4f6a1e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M-9 10 q2.25 -3 4.5 0 t4.5 0 t4.5 0 t4.5 0" fill="none" stroke="#4f6a1e" stroke-width="2.2" stroke-linecap="round"/>' +
  '<path d="M-20 -24 q-4 -6 0 -10 q4 -4 0 -9 M22 -26 q4 -6 0 -10" fill="none" stroke="#7fa33a" stroke-width="2.4" stroke-linecap="round"/>';

/**
 * Er hangen stinkwolkjes in de wc. Veeg er met je vinger doorheen (of tik erop): de luchtverfrisser sproeit, het
 * wolkje waait weg en er komen bloemetjes voor in de plaats. Allemaal weg: klaar.
 */
function stinkGame(p: Play): void {
  const anchors = spread(CLEAN.stink.clouds, { x0: 50, y0: 40, x1: 270, y1: 120 }, 80);
  const clouds = anchors.map(a => ({ ax: a.x, ay: a.y, x: a.x, y: a.y, ph: Math.random() * 6, gone: false, out: false, vx: 0, vy: 0 }));
  draw(
    p,
    wcWall(p, 168) + wcFloor(168) +
      // de wc achterin, met de bril dicht
      `<rect x="122" y="96" width="76" height="40" rx="10" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/><path d="M130 176 Q132 200 140 212 H180 Q188 200 190 176Z" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/>` +
      `<ellipse cx="160" cy="166" rx="64" ry="22" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/><ellipse cx="160" cy="162" rx="58" ry="18" fill="${p.look.roofB}" stroke="${PORC_EDGE}" stroke-width="2"/>` +
      clouds.map((_, i) => `<g class="sc-cloud" data-i="${i}"><g class="sc-cloudbody">${CLOUD}</g></g>`).join(''),
  );
  const spray = tool(p, cleanIcon('freshener'), 'sc-spray');
  let time = 0, over = false, last: Spot | null = null;
  const put = (i: number, x: number, y: number, s = 1): void => q(p, `.sc-cloud[data-i="${i}"]`).setAttribute('transform', `translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(2)})`);
  const hint = (): void => {
    const c = clouds.find(o => !o.gone);
    if (c) p.card.hint(p.scene, 'rub', toPoint(c.ax - 30, c.ay), toPoint(c.ax + 30, c.ay));
  };
  p.frame(dt => {
    time += dt;
    clouds.forEach((c, i) => {
      if (c.out) return;
      if (c.gone) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        put(i, c.x, c.y, 1.15);
        if (c.x < -60 || c.x > W + 60 || c.y < -60 || c.y > H + 60) c.out = true;
        return;
      }
      // een wolkje dobbert langzaam rond zijn plekje
      c.x = c.ax + Math.sin(time * 0.9 + c.ph) * 12;
      c.y = c.ay + Math.cos(time * 0.7 + c.ph) * 7;
      put(i, c.x, c.y, 1 + Math.sin(time * 2 + c.ph) * 0.05);
    });
  });
  /** Waait de vinger op `s` (van `from` af) een wolkje weg? */
  const blow = (s: Spot, from: Spot | null): void => {
    for (const [i, c] of clouds.entries()) {
      if (c.gone || dist(s, c) > CLEAN.stink.reach) continue;
      c.gone = true;
      // weg in de richting van de veeg, en altijd een stukje omhoog
      const dx = from ? s.x - from.x : c.x - 160, dy = (from ? s.y - from.y : 0) - 30, len = Math.hypot(dx, dy) || 1;
      c.vx = (dx / len) * 360;
      c.vy = (dy / len) * 360;
      q(p, `.sc-cloud[data-i="${i}"]`).classList.add('blown');
      flash(p, 'sc-puff', toPoint(c.x, c.y), '', 700);
      burst(p.scene, toPoint(c.x, c.y), ['sparkle', 'heart'], 4);
      sfx('clean.spritz', { volume: 0.6 });
      if (clouds.some(o => !o.gone)) {
        hint();
        continue;
      }
      over = true;
      p.later(500, () => {
        spray.off();
        p.done(anchors.map(a => toPoint(a.x, a.y)));
      });
    }
  };
  track(p.scene, {
    down: at => {
      if (over) return;
      last = spotOf(at);
      spray.to(at);
      flash(p, 'sc-puff small', at, '', 500);
      blow(last, null);
    },
    move: (at, pressed) => {
      if (!pressed || !last || over) return;
      const s = spotOf(at);
      spray.to(at);
      blow(s, last);
      last = s;
    },
    up: () => {
      last = null;
    },
  });
  hint();
}

/**
 * Het zeeppompje bij de wastafel is bijna leeg. Houd je vinger op de grote fles: hij kantelt en giet roze zeep in het
 * pompje, dat steeds voller wordt (losse tikjes gieten ook een scheutje). Vol: er komen zeepbellen uit.
 */
function soapGame(p: Play): void {
  const box = { x0: 168, y0: 66, x1: 224, y1: 150 }, bh = box.y1 - box.y0 - 8;
  draw(
    p,
    wcWall(p, H) +
      `<path d="M40 190 H200 Q196 212 166 218 H74 Q44 212 40 190Z" fill="#fff" stroke="${PORC_EDGE}" stroke-width="3"/><ellipse cx="120" cy="194" rx="52" ry="5" fill="#e3edf1"/>` +
      `<path d="M120 188 V178 H134" fill="none" stroke="#9aa7b0" stroke-width="6" stroke-linecap="round"/>` +
      // het pompje aan de muur: een doorzichtig bakje, met de zeep erin en een tuitje eronder
      `<rect x="${box.x0 - 6}" y="${box.y0 - 10}" width="${box.x1 - box.x0 + 12}" height="10" rx="4" fill="#9aa7b0"/>` +
      `<clipPath id="sc-soapbox"><rect x="${box.x0 + 4}" y="${box.y0 + 4}" width="${box.x1 - box.x0 - 8}" height="${bh}" rx="6"/></clipPath>` +
      `<rect x="${box.x0}" y="${box.y0}" width="${box.x1 - box.x0}" height="${box.y1 - box.y0}" rx="10" fill="#eef9fc" stroke="#9fb8c9" stroke-width="3"/>` +
      `<g clip-path="url(#sc-soapbox)"><rect class="sc-soaplevel" x="${box.x0}" y="${box.y1}" width="${box.x1 - box.x0}" height="${bh}" fill="#f48fb1"/></g>` +
      `<path d="M${box.x0 + 10} ${box.y0 + 10} V${box.y1 - 14}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M196 150 V162 H184" fill="none" stroke="#9aa7b0" stroke-width="6" stroke-linecap="round"/>` +
      // de grote fles zeep, die kantelt als je erop drukt
      `<path class="sc-stream" d="M163 52 Q188 46 196 78" fill="none" stroke="#f48fb1" stroke-width="7" stroke-linecap="round"/>` +
      `<g class="sc-tilt"><rect x="112" y="16" width="36" height="58" rx="10" fill="#f48fb1" stroke="#d9668f" stroke-width="3"/>` +
      `<rect x="122" y="2" width="16" height="16" rx="3" fill="#fff" stroke="#d9668f" stroke-width="2.4"/><path d="M120 34 H140 M120 44 H140" stroke="#fbd0e0" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="130" cy="58" r="7" fill="#fff" opacity=".8"/></g>`,
  );
  const level = q(p, '.sc-soaplevel');
  let fill = 0.08, pouring = false, over = false;
  const show = (): void => {
    level.setAttribute('y', f1(box.y1 - 4 - fill * bh));
    if (fill < 1 || over) return;
    over = true;
    pouring = false;
    p.scene.classList.remove('pouring');
    p.card.hint();
    for (let k = 0; k < 6; k++) p.later(k * 110, () => flash(p, 'sc-bubble big', toPoint(box.x0 + rnd(60), box.y0 - rnd(20)), '', 1200));
    sfx('place', { volume: 0.6, rate: 1.4 });
    p.later(700, () => p.done([toPoint(196, 100), toPoint(130, 50), toPoint(120, 190)]));
  };
  show();
  p.frame(dt => {
    if (!pouring || over) return;
    fill = poured(fill, dt);
    sfx('pour', { volume: 0.5, every: 0.9 });
    show();
  });
  track(p.scene, {
    down: () => {
      if (over) return;
      pouring = true;
      p.scene.classList.add('pouring');
      fill = poured(fill, CLEAN.soap.tap * CLEAN.soap.seconds);
      show();
    },
    up: () => {
      pouring = false;
      p.scene.classList.remove('pouring');
    },
  });
  p.card.hint(p.scene, 'hold', toPoint(130, 44));
}

const GAMES: Record<CleanGame, (p: Play) => void> = {
  counter: counterGame, window: windowGame, toss: tossGame, flies: fliesGame, mop: mopGame, bag: bagGame, hose: hoseGame, gum: gumGame, sign: signGame, crumbs: crumbsGame,
  bowl: bowlGame, mirror: mirrorGame, roll: rollGame, plunger: plungerGame, stink: stinkGame, soap: soapGame,
};

// ------------------------------------------------------------ de beurt
/** Het plaatje van de kraam bovenaan de kaart: de kraam zelf met twee vliegjes eromheen (zie .sc-stall). */
const stallHtml = (pic: string): string =>
  `<span class="sc-stall"><span class="sc-stallpic">${pic}</span><i class="sc-fly f1">${cleanIcon('fly')}</i><i class="sc-fly f2">${cleanIcon('fly')}</i></span>`;

/** Hoe vies de kraam bovenaan er nog uitziet, en hij veert even op. */
function stallClean(turn: Turn): void {
  const s = turn.stall;
  if (!s) return;
  const dirt = dirtLeft(turn.at, turn.games.length);
  s.style.setProperty('--dirt', dirt.toFixed(2));
  s.classList.toggle('clean', dirt <= 0);
  s.classList.remove('hop');
  void s.offsetWidth;
  s.classList.add('hop');
}

/** Het volgende spelletje, of het eind van de beurt. */
function next(turn: Turn): void {
  for (const stop of turn.stop) stop();
  turn.stop = [];
  turn.card.steps(turn.games.map(gamePic), turn.at);
  if (turn.at >= turn.games.length) return finale(turn);
  const index = turn.at, game = turn.games[index];
  turn.card.stage.innerHTML = '<div class="sc-scene"></div>';
  const scene = turn.card.stage.querySelector<HTMLElement>('.sc-scene')!;
  const p: Play = {
    turn, card: turn.card, look: turn.look, goods: turn.goods, scene, svg: null as unknown as SVGSVGElement,
    later: (ms, fn) => turn.card.later(ms, () => {
      if (turn.at === index) fn();
    }),
    frame: fn => void turn.stop.push(turn.card.frame(fn)),
    done: at => {
      if (turn.at !== index) return;
      turn.at++;
      turn.card.hint();
      turn.card.steps(turn.games.map(gamePic), turn.at);
      scene.classList.add('shine');
      for (const spot of at) burst(scene, spot, ['sparkle', 'star'], 5);
      sfx('chime', { volume: 0.7 });
      stallClean(turn);
      turn.card.later(1100, () => next(turn));
    },
  };
  turn.card.title(t(`clean.${game}.how`));
  GAMES[game](p);
}

/** Alles schoon: de kraam staat groot en glimmend in beeld, tussen de sterretjes, en de kaart gaat vanzelf dicht. */
function finale(turn: Turn): void {
  const big = turn.src ? `<img class="ic" src="${turn.src}" alt="" draggable="false">` : turn.opts.picture;
  turn.card.stage.innerHTML = `<div class="sc-final"><i class="sc-rays"></i><i class="sc-ground"></i><span class="sc-big">${big}</span></div>`;
  const fin = turn.card.stage.querySelector<HTMLElement>('.sc-final')!;
  turn.card.title(t('clean.done'));
  sfx('chime');
  burst(fin, { x: 0.5, y: 0.45 }, ['sparkle', 'star'], 8);
  turn.card.later(350, () => {
    burst(fin, { x: 0.25, y: 0.35 }, ['sparkle'], 5);
    burst(fin, { x: 0.75, y: 0.35 }, ['sparkle'], 5);
  });
  turn.card.later(1900, () => turn.card.finish());
}

// ------------------------------------------------------------ voor het spel
/** Opent het poetsen van een kraam over het spel heen. Staat er al een kaart open, dan gaat die eerst dicht. */
export function playClean(opts: CleanOptions): void {
  const games = opts.games?.length ? opts.games : pickClean(turnSize(!!opts.very), recent, Math.random, gamesFor(opts.kind));
  if (!opts.games?.length) recent = remember(recent, games);
  const card = openCard({ kind: 'clean', label: t(opts.kind === 'toilet' ? 'clean.title.wc' : 'clean.title'), picture: stallHtml(opts.picture), say: opts.say, onClose: opts.onDone });
  const turn: Turn = {
    card, opts, games, at: 0, look: lookOf(opts.kind), goods: opts.goods?.length ? opts.goods : [opts.picture], stop: [],
    stall: document.querySelector<HTMLElement>('#playcard .sc-stall'), src: null,
  };
  // het echte plaatje van de kraam (het model uit het park) komt erbij zodra het er is
  void opts.look?.().then(src => {
    if (!src || !card.open) return;
    turn.src = src;
    const pic = turn.stall?.querySelector('.sc-stallpic');
    if (pic) pic.innerHTML = `<img class="ic" src="${src}" alt="" draggable="false">`;
  }).catch(() => undefined);
  next(turn);
}

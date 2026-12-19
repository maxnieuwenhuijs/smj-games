// De dokter: een ziek dier maak je beter met een paar kleine spelletjes. Er zijn er negentien (koorts meten, pleisters
// plakken, het hart zoeken, een doorn eruit trekken, een drankje geven, een wondje schoonvegen, tanden poetsen, een
// prik geven, gips om een zere poot, oogdruppels, een ijszakje, een röntgenfoto, een pilletje in een koekje, de vacht
// borstelen, nagels knippen, diep ademhalen, vitamientjes geven, vlooien vangen en meten); een bezoek krijgt er twee
// of drie, elke keer andere. De patiënt is het plaatje van het dier zelf: eerst grijs en sip, na
// elk spelletje met wat meer kleur, en aan het eind springt het blij op tussen de hartjes.
// Fout gaan kan niet: een verkeerde tik doet niets of schudt even. Wegklikken mag altijd; dan blijft het dier ziek.
// Het spel roept playVet aan en hoort via onDone of het dier beter is. De getallen en regels staan in vetplan.ts.
import './vetgame.css';
import { t } from '@smj/shared';
import { drum, sfx } from './audio';
import { icon, type IconId } from './icons';
import { burst, openCard, track, type PlayCard, type Point } from './playcard';
import { VET, VET_GAMES, boundsOf, breath, castStrips, heartBeat, measured, near, onSpot, pickSpots, pickVisit, pulled, shotIn, sickAfter, thornOut, warmUp, wipe, type VetGame } from './vetplan';
import { BODY_GAMES, type VetBody } from './vetplan';
import { boneSvg, looseBones, pickBreak, type XrayBone } from './vetbones';
import { GUMMY_COLORS, makeVitamins, pickVitaminKind, vitaminFits, vitaminSay, type GummyColor, type VitaminKind, type VitaminPlan } from './vetplan';

export interface VetOptions {
  /** Het plaatje van het zieke dier (HTML, van speciesIcon). */
  picture: string;
  /** Welke spelletjes, in deze volgorde. Zonder kiest de dokter er zelf twee of drie, andere dan de vorige keer. */
  games?: VetGame[];
  /** Spelletjes die dit dier niet krijgt (zie skipFor: geen tanden, geen vacht, geen klauwen, geen poten); mag ontbreken. */
  skip?: readonly VetGame[];
  /** Het eten van het dier (HTML), waar het pilletje in gaat; zonder: een koekje. */
  food?: string;
  /** Welke soort vitamientjes: tellen, een kleur of allebei (zie VitaminKind). Zonder kiest de dokter zelf, elke keer een andere. */
  vitamins?: VitaminKind;
  /** De uitleg van elk spelletje wordt hiermee voorgelezen (de tekst zelf staat er ook); mag ontbreken. */
  say?: (text: string) => void;
  /** Het dier laat zich horen, als het weer beter is; mag ontbreken. */
  voice?: () => void;
  /** Eén keer aangeroepen als de kaart dichtgaat: is het dier beter, of is de kaart weggeklikt? */
  onDone: (cured: boolean) => void;
  /**
   * Het hele dier (zie vetbody.ts): een plaatje van het hele lijf, met de plek van het hart en het geraamte. Voor de
   * spelletjes op het lijf (BODY_GAMES: het hart zoeken en de röntgenfoto); pas gevraagd als zo'n spelletje aan de beurt
   * is. Zonder, of als het niet lukt, blijft het kopplaatje.
   */
  body?: () => Promise<VetBody | null>;
}

/** Het plaatje bij elk spelletje, voor de bolletjes bovenaan de kaart. */
const TOOL: Record<VetGame, IconId> = {
  thermo: 'thermo', plaster: 'plaster', stetho: 'stetho', thorn: 'tweezers', syrup: 'syrup', cotton: 'cotton', teeth: 'toothbrush', shot: 'syringe', cast: 'bandage',
  drops: 'dropper', ice: 'icepack', xray: 'xray', pill: 'pill', brush: 'comb', nails: 'clippers', breathe: 'lungs', vitamins: 'vitamin', fleas: 'flea', measure: 'ruler',
};
/** De kleuren van de drankjes. */
const SYRUPS = ['#f06aa6', '#6cc04a', '#f5a623', '#4a90e2', '#9b6bd6'];
/** De spelletjes van het vorige bezoek, zodat het volgende anders is. */
let lastVisit: VetGame[] = [];
/** De soort vitamientjes van de vorige keer (tellen, een kleur of allebei), zodat het de volgende keer een andere is. */
let lastVitamins: VitaminKind | undefined;

/** Eén bezoek aan de dokter. */
interface Visit {
  card: PlayCard;
  opts: VetOptions;
  games: VetGame[];
  /** Het hoeveelste spelletje (vanaf 0). */
  at: number;
  /** Het vak met het dier, de laag eroverheen waar een spelletje zijn dingen neerzet, en het vak eronder voor het gereedschap. */
  patient: HTMLElement;
  layer: HTMLElement;
  tray: HTMLElement;
  /** Zit er op deze plek van het plaatje dier (en geen lucht)? */
  solid: (x: number, y: number) => boolean;
  /** De kleur van het dier (het gemiddelde van zijn plaatje) en een donkerdere voor de rand: voor de poot die getekend wordt. */
  coat: [string, string];
  /** Wat het spelletje van nu moet stoppen als het klaar is. */
  stop: (() => void)[];
  /** Welk plaatje er nu staat: de kop (het kopplaatje) of het hele dier (zie dress), het hele dier zodra het er is, en waar daarop het hart en de botten zitten. */
  look?: 'head' | 'body';
  body?: Promise<VetBody | null>;
  heart?: Point | null;
  bones?: XrayBone[] | null;
  /** De vitamientjes van dit bezoek (als die erbij zijn): al bij het begin gekozen, want de uitleg hangt ervan af. */
  vitamins?: VitaminPlan;
}

const rnd = (n: number): number => Math.floor(Math.random() * n);
function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const pct = (v: number): string => `${(v * 100).toFixed(1)}%`;
const spot = (p: Point): string => `left:${pct(p.x)};top:${pct(p.y)}`;
const within = (p: Point): Point => ({ x: Math.max(0.04, Math.min(0.96, p.x)), y: Math.max(0.04, Math.min(0.96, p.y)) });

/** Laat een dierenplaatje vertellen waar het dicht is. Zonder plaatje (een getekend pootje): een rondje in het midden. */
function solidOf(img: HTMLImageElement | null): (x: number, y: number) => boolean {
  const round = (x: number, y: number): boolean => Math.hypot(x - 0.5, y - 0.5) < 0.36;
  if (!img || !img.naturalWidth) return round;
  try {
    const n = 40, canvas = document.createElement('canvas');
    canvas.width = canvas.height = n;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, n, n);
    const data = ctx.getImageData(0, 0, n, n).data;
    return (x, y) => x >= 0 && x < 1 && y >= 0 && y < 1 && data[(Math.floor(y * n) * n + Math.floor(x * n)) * 4 + 3] > 128;
  } catch {
    return round;
  }
}

/** De kleur van het dier: het gemiddelde van zijn plaatje, en een donkerdere voor de rand. Zonder plaatje: zandkleur. */
function coatOf(img: HTMLImageElement | null): [string, string] {
  const sand: [string, string] = ['#dcbf94', '#a98556'];
  if (!img || !img.naturalWidth) return sand;
  try {
    const n = 24, canvas = document.createElement('canvas');
    canvas.width = canvas.height = n;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, n, n);
    const data = ctx.getImageData(0, 0, n, n).data;
    let r = 0, g = 0, b = 0, count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
      count++;
    }
    if (!count) return sand;
    const rgb = (k: number): string => `rgb(${Math.round((r / count) * k)},${Math.round((g / count) * k)},${Math.round((b / count) * k)})`;
    return [rgb(1), rgb(0.68)];
  } catch {
    return sand;
  }
}

/** Het dier reageert even: `hop` (blij opveren), `ouch` (schrikken) of `nope` (nee schudden). */
function react(v: Visit, how: 'hop' | 'ouch' | 'nope'): void {
  v.patient.classList.remove('hop', 'ouch', 'nope');
  void v.patient.offsetWidth;
  v.patient.classList.add(how);
}

/** Het volgende spelletje, of het eind van het bezoek. */
function next(v: Visit): void {
  for (const stop of v.stop) stop();
  v.stop = [];
  v.layer.innerHTML = '';
  v.tray.innerHTML = '';
  v.patient.classList.remove('mouth');
  v.card.steps(v.games.map(g => icon(TOOL[g])), v.at);
  if (v.at >= v.games.length) return cured(v);
  const game = v.games[v.at];
  v.card.title(t(howKey(v, game)));
  dress(v, game, () => GAMES[game](v, () => stepDone(v)));
}

/** De uitleg boven een spelletje. Bij de vitamientjes zegt hij ook welke kleur en hoeveel (zie vitaminSay). */
function howKey(v: Visit, game: VetGame): string {
  const p = game === 'vitamins' ? v.vitamins : undefined;
  return p ? vitaminSay(p.kind, p.color, p.want) : `vet.${game}.how`;
}

/**
 * Het hart zoeken en de röntgenfoto (de spelletjes uit BODY_GAMES) doet de dokter op het hele dier, de rest op het kopplaatje.
 * Staat er nog het andere plaatje, dan wisselt het eerst (het hele dier wordt pas nu gevraagd, zie VetOptions.body),
 * en dan pas begint het spelletje. Lukt het hele dier niet, dan blijft de kop staan.
 */
function dress(v: Visit, game: VetGame, go: () => void): void {
  const want = BODY_GAMES.includes(game) && v.opts.body ? 'body' : 'head';
  if (want === (v.look ?? 'head')) return go();
  if (want === 'head') {
    v.heart = null;
    v.bones = null;
    return repaint(v, 'head', v.opts.picture, go);
  }
  void (v.body ??= v.opts.body!().catch(() => null)).then(body => {
    if (!v.card.open || v.games[v.at] !== game) return;
    if (!body) return go();
    v.heart = body.heart;
    v.bones = body.bones;
    repaint(v, 'body', `<img class="ic" src="${body.src}" alt="" draggable="false">`, go);
  });
}

/** Een ander plaatje van het dier neerzetten, en opnieuw bekijken waar op het plaatje dier zit (zie solidOf); dan `go`. */
function repaint(v: Visit, look: 'head' | 'body', html: string, go: () => void): void {
  const pic = v.patient.querySelector<HTMLElement>('.vg-pic')!;
  pic.innerHTML = html;
  v.look = look;
  pic.classList.remove('swap');
  void pic.offsetWidth;
  pic.classList.add('swap');
  const img = pic.querySelector<HTMLImageElement>('img');
  const ready = (): void => {
    if (!v.card.open) return;
    v.solid = solidOf(img);
    v.coat = coatOf(img);
    go();
  };
  if (img && !img.complete) {
    img.addEventListener('load', ready, { once: true });
    img.addEventListener('error', ready, { once: true });
  } else ready();
}

/** Een spelletje is gelukt: het dier krijgt wat meer kleur en veert op, en dan komt het volgende. */
function stepDone(v: Visit): void {
  v.at++;
  v.card.hint();
  v.card.steps(v.games.map(g => icon(TOOL[g])), v.at);
  v.patient.style.setProperty('--sick', sickAfter(v.at, v.games.length).toFixed(2));
  react(v, 'hop');
  sfx('chime', { volume: 0.7 });
  burst(v.patient, { x: 0.5, y: 0.45 }, ['sparkle', 'heart']);
  v.card.later(1000, () => next(v));
}

/** Alles gedaan: het dier is weer op kleur, springt blij op en neer, en de kaart gaat vanzelf dicht. */
function cured(v: Visit): void {
  v.patient.classList.replace('sick', 'well');
  // de verzorger zegt het straks zelf: hier staat het alleen
  v.card.title(t('say.healed'), true);
  burst(v.patient, { x: 0.5, y: 0.5 }, ['heart', 'sparkle'], 8);
  v.opts.voice?.();
  v.card.later(1500, () => v.card.finish());
}

// ------------------------------------------------------------ koorts meten
/**
 * Houd je vinger op het dier: de thermometer onderaan loopt vol tot de ster. Loslaten mag, hij zakt niet terug; en
 * een paar losse tikjes vullen hem ook.
 */
function thermoGame(v: Visit, done: () => void): void {
  v.layer.innerHTML = `<span class="vg-tool vg-inmouth">${icon('thermo')}</span><div class="vg-pad"></div>`;
  v.tray.innerHTML = `<div class="vg-gauge"><span class="vg-bulb"></span><span class="vg-tube"><i class="vg-fill"></i></span><span class="vg-goal">${icon('star')}</span></div>`;
  const fill = v.tray.querySelector<HTMLElement>('.vg-fill')!, gauge = v.tray.querySelector<HTMLElement>('.vg-gauge')!;
  let level = 0, held = false, over = false;
  const show = (): void => {
    fill.style.width = pct(level);
    if (level < 1 || over) return;
    over = true;
    gauge.classList.add('full');
    done();
  };
  const hold = (): void => {
    if (over) return;
    held = true;
    v.patient.classList.add('held');
    level = Math.min(1, level + VET.thermo.tap);
    sfx('tap', { volume: 0.5, rate: 0.8 + level * 0.6 });
    show();
  };
  const release = (): void => {
    held = false;
    v.patient.classList.remove('held');
  };
  // vasthouden kan op het dier en op de thermometer zelf
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, { down: hold, up: release });
  track(gauge, { down: hold, up: release });
  v.stop.push(release, v.card.frame(dt => {
    if (!held || over) return;
    level = warmUp(level, dt);
    show();
  }));
  v.card.hint(v.layer, 'hold', { x: 0.5, y: 0.55 });
}

// ------------------------------------------------------------ pleisters plakken
/** Op het dier zitten een paar zere plekken (rode kloppende rondjes). Een tik op een plek plakt er een pleister op. */
function plasterGame(v: Visit, done: () => void): void {
  const sores = pickSpots(v.solid, VET.plaster.spots, 0.3);
  v.layer.innerHTML = sores.map((p, i) => `<button class="vg-sore" type="button" style="${spot(p)};--r:${rnd(120) - 60}deg" data-i="${i}"><i></i></button>`).join('');
  // onderaan liggen de pleisters klaar: bij elke plek gaat er een weg
  v.tray.innerHTML = `<span class="vg-stock">${sores.map(() => `<i>${icon('plaster')}</i>`).join('')}</span>`;
  let left = sores.length;
  for (const b of v.layer.querySelectorAll<HTMLButtonElement>('.vg-sore'))
    b.addEventListener('click', () => {
      if (b.classList.contains('done')) return;
      b.classList.add('done');
      b.innerHTML = icon('plaster');
      v.tray.querySelector('.vg-stock i:not(.used)')?.classList.add('used');
      sfx('place', { volume: 0.7 });
      left--;
      if (left === 0) done();
      else v.card.hint(v.layer, 'tap', sores[[...v.layer.querySelectorAll('.vg-sore')].findIndex(s => !s.classList.contains('done'))]);
    });
  v.card.hint(v.layer, 'tap', sores[0]);
}

// ------------------------------------------------------------ het hart zoeken
/**
 * Schuif de stethoscoop over het dier (met een muis hoef je niet eens te drukken). Hoe dichter bij het hart, hoe harder
 * en sneller het klopt: het hart onderaan wordt groter en je hoort de slag. Blijf je even op de goede plek, dan heb je
 * het gevonden. Wie lang zoekt, ziet de plek zachtjes oplichten.
 */
function stethoGame(v: Visit, done: () => void): void {
  // op het hele dier zit het hart op de borst (uit het model, zie vetbody.ts); op het kopplaatje ergens op het dier
  const heart = v.heart ?? pickSpots(v.solid, 1, 0)[0];
  v.layer.innerHTML =
    `<i class="vg-glow" style="${spot(heart)}"></i><span class="vg-found" style="${spot(heart)}">${icon('heart')}</span>` +
    `<span class="vg-tool vg-scope">${icon('stetho')}</span><div class="vg-pad"></div>`;
  v.tray.innerHTML = `<span class="vg-beat">${icon('heart')}</span><span class="vg-loud"><i></i><i></i><i></i><i></i><i></i></span>`;
  const scope = v.layer.querySelector<HTMLElement>('.vg-scope')!, beat = v.tray.querySelector<HTMLElement>('.vg-beat')!;
  const bars = [...v.tray.querySelectorAll<HTMLElement>('.vg-loud i')];
  // de stethoscoop begint zo ver mogelijk van het hart
  let at: Point = { x: heart.x < 0.5 ? 0.85 : 0.15, y: heart.y < 0.5 ? 0.85 : 0.15 }, near = 0, searched = 0, phase = 0, found = false;
  const place = (p: Point): void => {
    at = within(p);
    scope.style.left = pct(at.x);
    scope.style.top = pct(at.y);
  };
  place(at);
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, { down: place, move: place });
  v.stop.push(v.card.frame(dt => {
    if (found) return;
    const loud = heartBeat(Math.hypot(at.x - heart.x, at.y - heart.y));
    bars.forEach((bar, i) => bar.classList.toggle('on', loud > i / bars.length));
    beat.style.setProperty('--loud', loud.toFixed(2));
    // de hartslag: boem-boem, van dichtbij harder en vlugger
    phase += dt * (1 + loud * 1.2);
    if (phase >= 1) {
      phase -= 1;
      beat.classList.remove('thump');
      void beat.offsetWidth;
      beat.classList.add('thump');
      if (loud > 0.02) {
        drum(true, 0.2 + loud * 0.8);
        v.card.later(150, () => drum(true, 0.1 + loud * 0.45));
      }
    }
    near = loud >= 1 ? near + dt : Math.max(0, near - dt * 0.5);
    searched += dt;
    if (searched > VET.stetho.help) v.layer.querySelector('.vg-glow')?.classList.add('on');
    if (near < VET.stetho.seconds) return;
    found = true;
    v.layer.querySelector('.vg-found')?.classList.add('on');
    done();
  }));
  v.card.hint(v.layer, 'rub', { x: 0.28, y: 0.32 }, { x: 0.72, y: 0.62 });
}

// ------------------------------------------------------------ een doorn eruit trekken
/** De doorn als tekening: hij wijst naar rechts, met de punt (links) in het dier. */
const THORN_SVG =
  '<svg viewBox="0 0 60 24" aria-hidden="true"><path d="M2 12 L40 5 Q56 4 57 12 Q56 20 40 19Z" fill="#8a5a3c" stroke="#5a3d22" stroke-width="2.5" stroke-linejoin="round"/>' +
  '<path d="M14 11 L42 9" stroke="#b98a5a" stroke-width="2.5" stroke-linecap="round"/></svg>';

/**
 * In het dier zit een doorn. Sleep hem eruit, de kant op waar hij naartoe wijst (waar je begint maakt niet uit), of
 * tik er een paar keer op: bij elke tik komt hij een stukje verder los. Is hij eruit, dan vliegt hij weg.
 */
function thornGame(v: Visit, done: () => void): void {
  const [at] = pickSpots(v.solid, 1, 0);
  // de doorn wijst van het midden van het dier af naar buiten
  let ux = at.x - 0.5, uy = at.y - 0.5;
  if (Math.hypot(ux, uy) < 0.06) [ux, uy] = [0.7, -0.7];
  const len = Math.hypot(ux, uy);
  ux /= len;
  uy /= len;
  const angle = (Math.atan2(uy, ux) * 180 / Math.PI).toFixed(0);
  v.layer.innerHTML =
    `<i class="vg-wound" style="${spot(at)}"></i>` +
    `<span class="vg-thorn" style="${spot(at)};--a:${angle}deg">${THORN_SVG}</span>` +
    `<span class="vg-tool vg-grip" style="--a:${angle}deg">${icon('tweezers')}</span><div class="vg-pad"></div>`;
  const thorn = v.layer.querySelector<HTMLElement>('.vg-thorn')!, grip = v.layer.querySelector<HTMLElement>('.vg-grip')!;
  let from: Point | null = null, base = 0, out = 0, over = false;
  const show = (): void => {
    thorn.style.setProperty('--out', out.toFixed(3));
    // het pincet houdt de kop van de doorn vast (de doorn is ruim een derde van het plaatje lang)
    grip.style.left = pct(at.x + ux * (0.41 + out * VET.thorn.pull));
    grip.style.top = pct(at.y + uy * (0.41 + out * VET.thorn.pull));
    if (out < 1 || over) return;
    over = true;
    thorn.classList.add('gone');
    grip.classList.add('gone');
    v.layer.querySelector('.vg-wound')?.classList.add('healed');
    sfx('erase', { volume: 0.8 });
    done();
  };
  show();
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: p => {
      if (over) return;
      from = p;
      base = out;
      react(v, 'ouch');
    },
    move: (p, pressed) => {
      if (!pressed || !from || over) return;
      out = Math.max(out, Math.min(1, base + thornOut(p.x - from.x, p.y - from.y, ux, uy)));
      show();
    },
    up: p => {
      // een los tikje (niet gesleept): de doorn komt een stukje verder los
      if (from && !over && Math.hypot(p.x - from.x, p.y - from.y) < 0.03) {
        out = Math.min(1, out + 1 / VET.thorn.taps);
        sfx('tap', { volume: 0.6 });
        show();
      }
      from = null;
    },
  });
  v.card.hint(v.layer, 'drag', { x: at.x + ux * 0.12, y: at.y + uy * 0.12 }, { x: at.x + ux * 0.42, y: at.y + uy * 0.42 });
}

// ------------------------------------------------------------ een drankje geven
/** Het flesje met het drankje: het etiket heeft de kleur van het drankje. */
const bottle = (color: string): string =>
  '<svg viewBox="0 0 48 64" aria-hidden="true"><rect x="17" y="2" width="14" height="9" rx="2.5" fill="#fff" stroke="#8a8f98" stroke-width="2"/><rect x="19" y="10" width="10" height="9" fill="#a8622a"/>' +
  `<rect x="7" y="17" width="34" height="44" rx="7" fill="#a8622a" stroke="#7a4318" stroke-width="2"/><rect x="11" y="27" width="26" height="24" rx="3" fill="${color}" stroke="#fff" stroke-width="2.5"/>` +
  '<path d="M24 32 V46 M17 39 H31" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>';
/** Een lepel met een drankje in deze kleur. */
const spoon = (color: string): string =>
  '<svg viewBox="0 0 48 64" aria-hidden="true"><path d="M24 34 V58" stroke="#9aa0a6" stroke-width="7" stroke-linecap="round"/><path d="M24 34 V58" stroke="#c8cdd4" stroke-width="3" stroke-linecap="round"/>' +
  `<ellipse cx="24" cy="20" rx="15" ry="18" fill="#c8cdd4" stroke="#8a8f98" stroke-width="2"/><ellipse cx="24" cy="21" rx="10.5" ry="13" fill="${color}"/>` +
  '<ellipse cx="20" cy="15" rx="3" ry="4.5" fill="#fff" opacity=".5"/></svg>';

/** Naast het dier staat een flesje; onderaan liggen drie lepels. Tik op de lepel met de kleur van het flesje. */
function syrupGame(v: Visit, done: () => void): void {
  const colors = shuffle(SYRUPS).slice(0, VET.syrup.spoons), right = colors[rnd(colors.length)];
  v.layer.innerHTML = `<span class="vg-tool vg-bottle">${bottle(right)}</span>`;
  v.tray.innerHTML = colors.map(c => `<button class="vg-spoon" type="button" data-c="${c}">${spoon(c)}</button>`).join('');
  let over = false;
  for (const b of v.tray.querySelectorAll<HTMLButtonElement>('.vg-spoon'))
    b.addEventListener('click', () => {
      if (over) return;
      if (b.dataset.c !== right) {
        // de verkeerde lepel schudt alleen even: gewoon nog een keer proberen
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
        sfx('nope', { volume: 0.6, every: 0.2 });
        return;
      }
      over = true;
      b.classList.add('give');
      sfx('guest.slurp', { volume: 0.9 });
      v.card.later(450, done);
    });
}

// ------------------------------------------------------------ vegen: een wondje schoonmaken en tanden poetsen
/**
 * Vegen met iets in je hand (een watje, een tandenborstel): het volgt je vinger over `pad`, en elk plekje waar je
 * overheen veegt wordt schoner (`--dirt` van 1 naar 0). Een los tikje veegt ook een stukje. Alles schoon: klaar.
 * `wide`: zoveel keer zo breed als hoog is een plekje (een winding gips loopt over de hele breedte van de poot).
 */
function rubGame(v: Visit, tool: IconId, marks: { el: Element; at: Point }[], reach: number, rub: number, sound: string, done: () => void, wide = 1, down = false): void {
  v.layer.insertAdjacentHTML('beforeend', `<span class="vg-tool vg-rubber">${icon(tool)}</span><div class="vg-pad"></div>`);
  const hand = v.layer.querySelector<HTMLElement>('.vg-rubber')!;
  const dirt = marks.map(() => 1);
  let last: Point | null = null, left = marks.length;
  const move = (p: Point): void => {
    hand.style.left = pct(p.x);
    hand.style.top = pct(p.y);
    hand.classList.add('on');
  };
  const clean = (p: Point, len: number): void => {
    marks.forEach((mark, i) => {
      if (dirt[i] <= 0 || Math.hypot((p.x - mark.at.x) / wide, p.y - mark.at.y) > reach) return;
      dirt[i] = wipe(dirt[i], len, rub);
      (mark.el as HTMLElement).style.setProperty('--dirt', dirt[i].toFixed(2));
      if (dirt[i] > 0) return;
      mark.el.classList.add('clean');
      burst(v.layer, mark.at, ['sparkle'], 4);
      sfx('place', { volume: 0.5, rate: 1.3 });
      left--;
      if (left === 0) done();
    });
  };
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: p => {
      last = p;
      move(p);
      // drie losse tikjes op een plekje maken het ook schoon
      clean(p, rub * 0.34);
    },
    move: (p, pressed) => {
      if (!pressed || !last) return;
      move(p);
      // (kammen: alleen naar beneden telt, zoals je een vacht kamt)
      clean(p, down ? Math.max(0, p.y - last.y) : Math.hypot(p.x - last.x, p.y - last.y));
      last = p;
      sfx(sound, { volume: 0.35, every: 0.3 });
    },
    up: () => {
      last = null;
    },
  });
  if (down) v.card.hint(v.layer, 'drag', { x: marks[0].at.x, y: marks[0].at.y - 0.13 }, { x: marks[0].at.x, y: marks[0].at.y + 0.13 });
  else v.card.hint(v.layer, 'rub', { x: marks[0].at.x - 0.1, y: marks[0].at.y }, { x: marks[0].at.x + 0.1, y: marks[0].at.y });
}

/** Op het dier zitten een paar vieze plekjes: veeg ze weg met het watje. */
function cottonGame(v: Visit, done: () => void): void {
  const at = pickSpots(v.solid, VET.cotton.spots, 0.28);
  v.layer.innerHTML = at.map((p, i) => `<i class="vg-smudge" style="${spot(p)};--r:${i * 67}deg"></i>`).join('');
  const marks = [...v.layer.querySelectorAll('.vg-smudge')].map((el, i) => ({ el, at: at[i] }));
  rubGame(v, 'cotton', marks, VET.cotton.reach, VET.cotton.rub, 'paint', done);
}

/** De tanden van dichtbij: een open mond met zes tanden, elk met een gele aanslag. De plekken zijn in het vak van het dier. */
function mouth(): { html: string; teeth: Point[] } {
  const teeth: Point[] = [];
  let html = '';
  const n = VET.teeth.teeth / 2;
  for (let row = 0; row < 2; row++)
    for (let i = 0; i < n; i++) {
      const w = 56 / n, x = 22 + i * w, y = row ? 56 : 24;
      teeth.push({ x: (x + w / 2) / 100, y: (y + 10) / 100 });
      html +=
        `<g class="vg-tooth"><rect x="${x + 1.2}" y="${y}" width="${w - 2.4}" height="20" rx="4.5" fill="#fff" stroke="#c9d3da" stroke-width="1.2"/>` +
        `<path class="vg-plaque" d="M${x + 3} ${y + 6} q${w * 0.2} -4 ${w * 0.4} 0 t${w * 0.38} 1 v8 q-${w * 0.2} 4 -${w * 0.42} 0 t-${w * 0.36} -1Z" fill="#d9c94a"/>` +
        `<circle class="vg-plaque" cx="${x + w * 0.62}" cy="${y + 13}" r="2.2" fill="#8fae3a"/></g>`;
    }
  return {
    teeth,
    html:
      '<svg class="vg-mouth" viewBox="0 0 100 100" aria-hidden="true"><path d="M8 50 Q8 14 50 14 Q92 14 92 50 Q92 88 50 88 Q8 88 8 50Z" fill="#c9484f" stroke="#8f2e36" stroke-width="3"/>' +
      '<path d="M16 50 Q16 22 50 22 Q84 22 84 50 Q84 80 50 80 Q16 80 16 50Z" fill="#6b1f2a"/><path d="M30 76 Q50 60 70 76 Q60 81 50 81 Q40 81 30 76Z" fill="#f08aa0"/>' +
      html + '</svg>',
  };
}

/** Het dier doet zijn mond wijd open (het plaatje schuift naar de hoek): poets alle tanden schoon. */
function teethGame(v: Visit, done: () => void): void {
  const m = mouth();
  v.patient.classList.add('mouth');
  v.layer.innerHTML = m.html;
  const marks = [...v.layer.querySelectorAll('.vg-tooth')].map((el, i) => ({ el, at: m.teeth[i] }));
  rubGame(v, 'toothbrush', marks, VET.teeth.reach, VET.teeth.rub, 'sweep', done);
}

// ------------------------------------------------------------ een prik geven
/**
 * De spuit als tekening: de punt van de naald zit links (op 0, 15). De zuiger (`vg-plunger`) schuift naar links en het
 * drankje (`vg-juice`) wordt korter naarmate de spuit leger is.
 */
const SYRINGE_TRAVEL = 42.5, SYRINGE_FULL = 45;
const SYRINGE_SVG =
  '<svg viewBox="0 0 140 30" aria-hidden="true"><path d="M1 15 H30" stroke="#8a8f98" stroke-width="2.4" stroke-linecap="round"/>' +
  '<rect x="26" y="11" width="8" height="8" rx="2" fill="#c8cdd4" stroke="#3a2a1a" stroke-width="1.6"/>' +
  '<rect x="33" y="4" width="50" height="22" rx="4" fill="#fff" stroke="#3a2a1a" stroke-width="2.2"/>' +
  `<rect class="vg-juice" x="35.5" y="6.5" width="${SYRINGE_FULL}" height="17" rx="2" fill="#6fc3ee"/>` +
  '<path d="M45 4 v6 M55 4 v6 M65 4 v6 M75 4 v6" stroke="#3a2a1a" stroke-width="1.4"/><path d="M83 1 V29" stroke="#3a2a1a" stroke-width="3.4" stroke-linecap="round"/>' +
  '<g class="vg-plunger"><rect x="83" y="12.5" width="48" height="5" fill="#c8cdd4" stroke="#3a2a1a" stroke-width="1.4"/><rect x="78" y="6" width="5" height="18" rx="1.5" fill="#3a2a1a"/>' +
  '<path d="M132 5 V25" stroke="#3a2a1a" stroke-width="4.5" stroke-linecap="round"/></g></svg>';

/**
 * Op het dier klopt een blauw rondje: daar moet de prik. De spuit volgt je vinger; zet de naald op het rondje en houd
 * vast, dan duwt de zuiger het drankje erin. Loslaten mag, de spuit loopt niet terug; een paar losse tikjes op het
 * rondje doen het ook. Ergens anders gebeurt er niets. Is de spuit leeg, dan komt er een pleister op.
 */
function shotGame(v: Visit, done: () => void): void {
  const [at] = pickSpots(v.solid, 1, 0);
  // de spuit komt van de kant waar de meeste ruimte is
  const angle = at.x > 0.55 ? -142 : -38;
  v.layer.innerHTML =
    `<span class="vg-mark" style="${spot(at)}"><i></i></span><span class="vg-syringe" style="--a:${angle}deg">${SYRINGE_SVG}</span><div class="vg-pad"></div>`;
  v.tray.innerHTML = `<div class="vg-gauge vg-dose"><span class="vg-doseicon">${icon('syringe')}</span><span class="vg-tube"><i class="vg-fill"></i></span><span class="vg-goal">${icon('star')}</span></div>`;
  const mark = v.layer.querySelector<HTMLElement>('.vg-mark')!, syringe = v.layer.querySelector<HTMLElement>('.vg-syringe')!;
  const juice = syringe.querySelector('.vg-juice')!, plunger = syringe.querySelector('.vg-plunger')!;
  const fill = v.tray.querySelector<HTMLElement>('.vg-fill')!, gauge = v.tray.querySelector<HTMLElement>('.vg-gauge')!;
  // de spuit begint zo ver mogelijk van de plek
  let tip: Point = { x: at.x < 0.5 ? 0.82 : 0.18, y: at.y < 0.5 ? 0.85 : 0.18 }, level = 0, pressed = false, pricked = false, aimed = false, over = false;
  const good = (): boolean => onSpot(Math.hypot(tip.x - at.x, tip.y - at.y));
  const show = (): void => {
    // staat de spuit goed en druk je, dan zit de naald precies op de plek
    const p = over || (pressed && good()) ? at : tip;
    syringe.style.left = pct(p.x);
    syringe.style.top = pct(p.y);
    mark.classList.toggle('on', good());
    juice.setAttribute('width', (SYRINGE_FULL * (1 - level)).toFixed(1));
    plunger.setAttribute('transform', `translate(${(-SYRINGE_TRAVEL * level).toFixed(1)} 0)`);
    fill.style.width = pct(level);
    // staat hij voor het eerst goed, dan wijst het handje: hier vasthouden
    if (good() && !aimed && !over) {
      aimed = true;
      v.card.hint(v.layer, 'hold', at);
    }
  };
  const give = (next: number): void => {
    if (over || !good()) return;
    if (!pricked) {
      pricked = true;
      react(v, 'ouch');
      sfx('tap', { volume: 0.6 });
    }
    level = Math.min(1, next);
    sfx('pour', { volume: 0.25, every: 0.5 });
    if (level >= 1) {
      over = true;
      gauge.classList.add('full');
      syringe.classList.add('gone');
      mark.classList.add('done');
      mark.innerHTML = icon('plaster');
      sfx('place', { volume: 0.7 });
    }
    show();
    if (over) done();
  };
  const place = (p: Point): void => {
    if (over) return;
    tip = within(p);
    show();
  };
  show();
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: p => {
      pressed = true;
      place(p);
      give(level + VET.shot.tap);
    },
    move: place,
    up: () => {
      pressed = false;
      show();
    },
  });
  v.stop.push(v.card.frame(dt => {
    if (pressed && !over) give(shotIn(level, dt));
  }));
  v.card.hint(v.layer, 'drag', tip, at);
}

// ------------------------------------------------------------ gips om een zere poot
/** Een poot van dichtbij met een zere plek, en de windingen gips die eromheen komen. De plekken zijn in het vak van het dier. */
function leg(coat: [string, string]): { html: string; strips: Point[] } {
  const strips = castStrips();
  let bands = '';
  strips.forEach((p, i) => {
    const y = p.y * 100;
    bands +=
      `<g class="vg-strip" transform="rotate(${i % 2 ? 5 : -5} 50 ${y})"><rect x="28" y="${y - 7.5}" width="44" height="15" rx="6" fill="#fff" stroke="#c9d3da" stroke-width="1.6"/>` +
      `<path d="M33 ${y + 1.5} H67" stroke="#e3e9ee" stroke-width="2" stroke-linecap="round"/></g>`;
  });
  return {
    strips,
    html:
      '<svg class="vg-leg" viewBox="0 0 100 100" aria-hidden="true"><path d="M36 2 H64 V78 Q79 80 79 90 Q79 97 69 97 H33 Q25 97 25 90 Q25 82 36 78Z" fill="' + coat[0] + '" stroke="' + coat[1] + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 96 V89 M52 96 V89 M64 96 V89" stroke="' + coat[1] + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<g class="vg-crack"><circle cx="50" cy="46" r="10" fill="#f0837c" opacity=".75"/><path d="M44 41 l6 4 l-4 3 l7 5" fill="none" stroke="#c9302c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>' +
      bands + '<path class="vg-castheart" d="M50 53 C40 46 43 37 50 42 C57 37 60 46 50 53Z" fill="#e0584f"/></svg>',
  };
}

/**
 * Het dier steekt zijn zere poot uit (het plaatje schuift naar de hoek). Veeg met de rol gips heen en weer over de
 * poot: bij elke hoogte komt er een winding omheen. Zit alles erom, dan staat er een hartje op het gips.
 */
function castGame(v: Visit, done: () => void): void {
  const l = leg(v.coat);
  v.patient.classList.add('mouth');
  v.layer.innerHTML = l.html;
  const marks = [...v.layer.querySelectorAll('.vg-strip')].map((el, i) => ({ el, at: l.strips[i] }));
  rubGame(v, 'bandage', marks, VET.cast.reach, VET.cast.rub, 'sweep', () => {
    v.layer.querySelector('.vg-leg')?.classList.add('set');
    done();
  }, 2.4);
}

// ------------------------------------------------------------ hulpjes voor de nieuwe spelletjes
/** Hoe ver twee plekken uit elkaar liggen (in breedtes van het plaatje). */
const dist = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Een plek zo ver mogelijk van `at`: daar begint iets wat je naar `at` toe moet slepen. */
const farFrom = (at: Point): Point => ({ x: at.x < 0.5 ? 0.82 : 0.18, y: at.y < 0.5 ? 0.85 : 0.18 });
/** Een balkje onderaan dat volloopt tot de ster, met een plaatje ervoor. */
const doseBar = (ic: IconId, cls = ''): string =>
  `<div class="vg-gauge vg-dose ${cls}"><span class="vg-doseicon">${icon(ic)}</span><span class="vg-tube"><i class="vg-fill"></i></span><span class="vg-goal">${icon('star')}</span></div>`;

// ------------------------------------------------------------ oogdruppels
/** Het oog van dichtbij: wit met rode adertjes (die verdwijnen per druppel, `--red`), een bruine iris en een ooglid dat knippert. */
const eye = (coat: [string, string]): string =>
  '<div class="vg-eyebox"><svg class="vg-eye" viewBox="0 0 100 100" aria-hidden="true">' +
  `<path d="M4 50 Q50 2 96 50 Q50 98 4 50Z" fill="${coat[0]}" stroke="${coat[1]}" stroke-width="3"/>` +
  '<path d="M14 50 Q50 18 86 50 Q50 82 14 50Z" fill="#fff" stroke="#c9b9a8" stroke-width="2"/>' +
  '<g class="vg-veins" fill="none" stroke="#e0584f" stroke-width="1.6" stroke-linecap="round"><path d="M18 50 q8 -3 12 2 q4 4 9 1"/><path d="M82 48 q-7 4 -12 -1 q-5 -3 -9 2"/><path d="M24 58 q6 1 9 -3"/><path d="M76 58 q-6 2 -10 -2"/></g>' +
  '<circle cx="50" cy="50" r="17" fill="#8a5a32"/><circle cx="50" cy="50" r="8.5" fill="#2a1d12"/><circle cx="44" cy="44" r="4" fill="#fff"/></svg>' +
  `<i class="vg-lid" style="background:${coat[0]}"></i></div>`;

/**
 * Het dier laat zijn oog van dichtbij zien (het plaatje schuift naar de hoek). Het druppelflesje volgt je vinger; een
 * tik boven het oog laat er een druppel in vallen. Bij elke druppel knippert het dier en wordt het oog witter.
 */
function dropsGame(v: Visit, done: () => void): void {
  v.patient.classList.add('mouth');
  v.layer.innerHTML = eye(v.coat) + `<span class="vg-tool vg-dropper">${icon('dropper')}</span><div class="vg-pad"></div>`;
  v.tray.innerHTML = `<span class="vg-stock vg-dropstock">${Array.from({ length: VET.drops.drops }, () => '<i class="vg-dropdot"></i>').join('')}</span>`;
  const box = v.layer.querySelector<HTMLElement>('.vg-eyebox')!, dropper = v.layer.querySelector<HTMLElement>('.vg-dropper')!;
  const middle: Point = { x: 0.5, y: 0.5 };
  let count = 0;
  const place = (p: Point): void => {
    dropper.style.left = pct(p.x);
    dropper.style.top = pct(p.y);
    dropper.classList.add('on');
  };
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: p => {
      place(p);
      if (count >= VET.drops.drops || !near(dist(p, middle), VET.drops.reach)) return;
      count++;
      // de druppel valt vanaf het flesje naar beneden, het oog in
      const drop = document.createElement('i');
      drop.className = 'vg-drop';
      drop.style.cssText = spot(p);
      v.layer.append(drop);
      v.card.later(500, () => drop.remove());
      box.style.setProperty('--red', (1 - count / VET.drops.drops).toFixed(2));
      box.classList.remove('blink');
      void box.offsetWidth;
      box.classList.add('blink');
      v.tray.querySelectorAll('.vg-dropdot')[count - 1]?.classList.add('used');
      sfx('tap', { volume: 0.6, rate: 1.5 });
      if (count >= VET.drops.drops) v.card.later(450, done);
    },
    move: place,
  });
  v.card.hint(v.layer, 'tap', { x: 0.5, y: 0.46 });
}

// ------------------------------------------------------------ een ijszakje op een bult
/**
 * Op het dier zit een rode bult. Sleep het ijszakje erheen en houd het vast: het balkje onderaan loopt vol en de bult
 * wordt kleiner. Loslaten mag (het balkje loopt niet terug); losse tikjes op de bult helpen ook.
 */
function iceGame(v: Visit, done: () => void): void {
  const [at] = pickSpots(v.solid, 1, 0);
  v.layer.innerHTML = `<i class="vg-bump" style="${spot(at)}"></i><span class="vg-tool vg-ice">${icon('icepack')}</span><div class="vg-pad"></div>`;
  v.tray.innerHTML = doseBar('icepack', 'vg-cold');
  const bump = v.layer.querySelector<HTMLElement>('.vg-bump')!, pack = v.layer.querySelector<HTMLElement>('.vg-ice')!;
  const fill = v.tray.querySelector<HTMLElement>('.vg-fill')!, gauge = v.tray.querySelector<HTMLElement>('.vg-gauge')!;
  let p = farFrom(at), level = 0, pressed = false, over = false, aimed = false;
  const good = (): boolean => near(dist(p, at), VET.ice.reach);
  const show = (): void => {
    const q = over || (pressed && good()) ? at : p;
    pack.style.left = pct(q.x);
    pack.style.top = pct(q.y);
    pack.classList.toggle('cool', pressed && good());
    bump.style.setProperty('--bump', (1 - level * 0.75).toFixed(2));
    fill.style.width = pct(level);
    if (good() && !aimed && !over) {
      aimed = true;
      v.card.hint(v.layer, 'hold', at);
    }
  };
  const give = (next: number): void => {
    if (over || !good()) return;
    level = Math.min(1, next);
    if (level >= 1) {
      over = true;
      gauge.classList.add('full');
      pack.classList.add('gone');
      bump.classList.add('gone');
    }
    show();
    if (over) done();
  };
  show();
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: q => {
      pressed = true;
      if (!over) p = within(q);
      show();
      give(level + VET.ice.tap);
      if (good()) sfx('stone', { volume: 0.3, rate: 1.4 });
    },
    move: q => {
      if (over) return;
      p = within(q);
      show();
    },
    up: () => {
      pressed = false;
      show();
    },
  });
  v.stop.push(v.card.frame(dt => {
    if (pressed && !over) give(level + dt / VET.ice.seconds);
  }));
  v.card.hint(v.layer, 'drag', p, at);
}

// ------------------------------------------------------------ een röntgenfoto
/**
 * Schuif het fotoscherm over het hele dier (met een muis hoef je niet eens te drukken). Door het scherm kijk je dwars
 * door het lijf heen: het dier is doorzichtig en je ziet zijn geraamte, de schedel, de wervels, de ribben en de botten
 * in de poten (uit het model, zie vetbones.ts). Eén bot is gebroken: dat ligt in twee stukken, met een rode barst die
 * klopt. Houd het scherm daar even stil, dan klikt de camera: de foto licht even helemaal op, over het hele dier, en
 * om het gebroken bot komt een pleister. Wie lang zoekt, ziet de plek zachtjes oplichten.
 * Is het hele dier er niet (geen model, geen WebGL), dan liggen er een paar losse botjes in het kopplaatje.
 */
function xrayGame(v: Visit, done: () => void): void {
  const bones = v.bones?.length ? v.bones : looseBones(pickSpots(v.solid, 3, 0.28));
  const brk = pickBreak(bones) ?? { bone: -1, at: pickSpots(v.solid, 1, 0)[0] };
  // het scherm steekt hooguit een klein stukje buiten het vak: zo ver kan zijn midden komen, en daar ligt de breuk dus ook
  const half = VET.xray.screen / 2, edge = half * 0.6;
  const inBox = (p: Point): Point => ({ x: Math.max(edge, Math.min(1 - edge, p.x)), y: Math.max(edge, Math.min(1 - edge, p.y)) });
  const goal = inBox(brk.at);
  const ghost = v.patient.querySelector<HTMLElement>('.vg-pic')?.innerHTML ?? '';
  v.layer.innerHTML =
    `<i class="vg-glow vg-glowblue" style="${spot(goal)}"></i>` +
    `<div class="vg-xray"><span class="vg-ghost">${ghost}</span><svg class="vg-bonesvg" viewBox="0 0 1000 1000" aria-hidden="true">${boneSvg(bones, brk.bone >= 0 ? brk : null)}</svg></div>` +
    `<span class="vg-screen"></span><span class="vg-found" style="${spot(goal)}">${icon('plaster')}</span><div class="vg-pad"></div>`;
  v.tray.innerHTML = `<span class="vg-photo">${icon('xray')}</span>`;
  const screen = v.layer.querySelector<HTMLElement>('.vg-screen')!, xray = v.layer.querySelector<HTMLElement>('.vg-xray')!;
  // het scherm is een venster op de röntgenfoto: alleen wat eronder ligt is te zien (een rechthoek met ronde hoeken)
  let at: Point = farFrom(goal), held = 0, searched = 0, found = false, seen = false;
  const place = (p: Point): void => {
    if (found) return;
    at = inBox(p);
    screen.style.left = pct(at.x);
    screen.style.top = pct(at.y);
    xray.style.clipPath = `inset(${pct(at.y - half)} ${pct(1 - at.x - half)} ${pct(1 - at.y - half)} ${pct(at.x - half)} round 14px)`;
  };
  place(at);
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, { down: place, move: place });
  v.stop.push(v.card.frame(dt => {
    if (found) return;
    const d = dist(at, goal);
    // het gebroken bot komt in beeld: een zacht piepje, één keer
    const inView = Math.abs(at.x - goal.x) < half * 0.85 && Math.abs(at.y - goal.y) < half * 0.85;
    if (inView && !seen) sfx('tap', { volume: 0.4, rate: 1.8 });
    seen = inView;
    held = near(d, VET.xray.reach) ? held + dt : Math.max(0, held - dt * 0.5);
    screen.classList.toggle('aim', near(d, VET.xray.reach));
    searched += dt;
    if (searched > VET.xray.help) v.layer.querySelector('.vg-glow')?.classList.add('on');
    if (held < VET.xray.seconds) return;
    found = true;
    // klik: de foto is gemaakt, en even zie je het hele geraamte over het hele dier
    screen.classList.add('snap', 'gone');
    xray.classList.add('all');
    xray.style.clipPath = 'inset(0% 0% 0% 0% round 14px)';
    v.layer.querySelector('.vg-glow')?.classList.remove('on');
    v.tray.querySelector('.vg-photo')?.classList.add('done');
    sfx('camera', { volume: 0.8 });
    v.card.later(1300, () => {
      xray.classList.add('gone');
      v.layer.querySelector('.vg-found')?.classList.add('on');
      sfx('place', { volume: 0.7 });
      done();
    });
  }));
  v.card.hint(v.layer, 'rub', { x: 0.28, y: 0.32 }, { x: 0.72, y: 0.62 });
}

// ------------------------------------------------------------ een pilletje in een koekje
/** Een koekje met chocoladestukjes (als het dier geen eigen eten heeft); met het pilletje erin steekt er een puntje uit. */
const COOKIE_SVG =
  '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#d9a35b" stroke="#a8743f" stroke-width="2.5"/>' +
  '<g fill="#6b4226"><circle cx="16" cy="17" r="3"/><circle cx="30" cy="14" r="2.5"/><circle cx="31" cy="29" r="3"/><circle cx="18" cy="31" r="2.5"/><circle cx="24" cy="22" r="2"/></g>' +
  '</svg>';

/**
 * Een pilletje vindt geen dier lekker, zijn eigen eten wel. Sleep het pilletje in het eten (of tik erop, dan springt het
 * er vanzelf in), en tik dan op het eten: het dier eet het op.
 */
function pillGame(v: Visit, done: () => void): void {
  const cookieAt: Point = { x: 0.2, y: 0.82 }, home: Point = { x: 0.8, y: 0.82 };
  // het pilletje gaat in het eten van het dier zelf (vis voor een pinguïn, vlees voor een leeuw); zonder: een koekje
  v.layer.innerHTML =
    `<span class="vg-tool vg-cookie" style="${spot(cookieAt)}">${v.opts.food ?? COOKIE_SVG}<i class="vg-pillpeek">${icon('pill')}</i></span>` +
    `<span class="vg-tool vg-pillx" style="${spot(home)}">${icon('pill')}</span><div class="vg-pad"></div>`;
  const cookie = v.layer.querySelector<HTMLElement>('.vg-cookie')!, pill = v.layer.querySelector<HTMLElement>('.vg-pillx')!;
  let p = home, grab: Point | null = null, moved = false, inside = false, over = false;
  const put = (q: Point): void => {
    p = within(q);
    pill.style.left = pct(p.x);
    pill.style.top = pct(p.y);
  };
  const tuck = (): void => {
    inside = true;
    put(cookieAt);
    pill.classList.add('gone');
    cookie.classList.add('full');
    sfx('place', { volume: 0.7 });
    v.card.hint(v.layer, 'tap', cookieAt);
  };
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: q => {
      if (over) return;
      if (inside) {
        // het koekje met het pilletje erin: naar het dier, hap
        over = true;
        cookie.classList.add('eat');
        sfx('guest.slurp', { volume: 0.9 });
        v.card.later(550, done);
        return;
      }
      if (near(dist(q, p), 0.18)) {
        grab = q;
        moved = false;
      }
    },
    move: (q, pressed) => {
      if (!pressed || !grab || inside) return;
      if (dist(q, grab) > 0.03) moved = true;
      put(q);
    },
    up: () => {
      if (!grab || inside) return;
      grab = null;
      // in het koekje gelegd, of alleen even op het pilletje getikt: dan springt het er zelf in
      if (!moved || near(dist(p, cookieAt), VET.pill.reach)) tuck();
    },
  });
  v.card.hint(v.layer, 'drag', home, cookieAt);
}

// ------------------------------------------------------------ de vacht borstelen
/** In de vacht zitten een paar klitten: kam ze eruit, van boven naar beneden. */
function brushGame(v: Visit, done: () => void): void {
  const at = pickSpots(v.solid, VET.brush.knots, 0.28);
  const knot =
    // een warrige pluk in de donkere kleur van het dier, met lichte krullen erin
    '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 Q25 8 31 5 Q31 12 37 14 Q32 19 36 25 Q29 25 27 32 Q22 28 16 33 Q14 26 6 25 Q10 19 5 13 Q12 12 12 5 Q17 8 20 3Z" fill="currentColor" stroke="#fff" stroke-width="1.8" stroke-opacity=".75" stroke-linejoin="round"/>' +
    '<path d="M12 20 q4 -9 11 -4 q7 5 -1 9 q-8 3 -5 -5 q3 -7 11 -2" fill="none" stroke="#fff" stroke-width="2.2" stroke-opacity=".85" stroke-linecap="round"/></svg>';
  v.layer.innerHTML = at.map((p, i) => `<i class="vg-knot" style="${spot(p)};--r:${i * 55}deg;color:${v.coat[1]}">${knot}</i>`).join('');
  const marks = [...v.layer.querySelectorAll('.vg-knot')].map((el, i) => ({ el, at: at[i] }));
  rubGame(v, 'comb', marks, VET.brush.reach, VET.brush.rub, 'sweep', done, 1, true);
}

// ------------------------------------------------------------ nagels knippen
/** Een poot van dichtbij, met vier lange nagels; de punt van elke nagel kan eraf (`vg-tip`). */
function paw(coat: [string, string]): { html: string; tips: Point[] } {
  const xs = [26, 42, 58, 74], tips = xs.map(x => ({ x: x / 100, y: 0.86 }));
  const claws = xs.map((x, i) =>
    `<g class="vg-claw" data-i="${i}"><path d="M${x - 5} 66 L${x + 5} 66 L${x + 2} 75 L${x - 2} 75Z" fill="#e8e2d6" stroke="#a89f90" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path class="vg-tip" d="M${x - 2} 74 L${x + 2} 74 L${x} 92Z" fill="#e8e2d6" stroke="#a89f90" stroke-width="1.6" stroke-linejoin="round"/></g>`).join('');
  return {
    tips,
    html:
      '<svg class="vg-paw" viewBox="0 0 100 100" aria-hidden="true">' + claws +
      `<path d="M34 2 H66 V30 Q86 34 86 52 Q86 68 70 68 H30 Q14 68 14 52 Q14 34 34 30Z" fill="${coat[0]}" stroke="${coat[1]}" stroke-width="3" stroke-linejoin="round"/>` +
      `<g fill="${PAD}">${xs.map(x => `<ellipse cx="${x}" cy="60" rx="6.5" ry="5.5"/>`).join('')}<ellipse cx="50" cy="45" rx="13" ry="9"/></g></svg>`,
  };
}
const PAD = '#e8a2a8';

/** Het dier steekt zijn poot uit (het plaatje schuift naar de hoek): tik op elke lange nagel, dan knip je hem kort. */
function nailsGame(v: Visit, done: () => void): void {
  const pw = paw(v.coat);
  v.patient.classList.add('mouth');
  v.layer.innerHTML = pw.html + pw.tips.map((p, i) => `<button class="vg-nail" type="button" style="${spot(p)}" data-i="${i}"></button>`).join('');
  v.tray.innerHTML = `<span class="vg-tool vg-clipicon">${icon('clippers')}</span>`;
  let left = pw.tips.length;
  for (const b of v.layer.querySelectorAll<HTMLButtonElement>('.vg-nail'))
    b.addEventListener('click', () => {
      if (b.disabled) return;
      b.disabled = true;
      const i = Number(b.dataset.i);
      v.layer.querySelector(`.vg-claw[data-i="${i}"]`)?.classList.add('cut');
      burst(v.layer, pw.tips[i], ['sparkle'], 3);
      sfx('tap', { volume: 0.7, rate: 1.7 });
      left--;
      if (left === 0) v.card.later(300, done);
      else v.card.hint(v.layer, 'tap', pw.tips[[...v.layer.querySelectorAll<HTMLButtonElement>('.vg-nail')].findIndex(n => !n.disabled)]);
    });
  v.card.hint(v.layer, 'tap', pw.tips[0]);
}

// ------------------------------------------------------------ diep ademhalen
/**
 * Om het dier zit een bel die groot en klein wordt: zo ademt het. Tik als de bel groot is, dan telt die adem; drie
 * keer. Te vroeg tikken doet niets (de bel wiebelt even): gewoon wachten tot hij weer groot is.
 */
function breatheGame(v: Visit, done: () => void): void {
  v.layer.innerHTML = '<i class="vg-breath"></i><div class="vg-pad"></div>';
  v.tray.innerHTML = `<span class="vg-puffs">${Array.from({ length: VET.breathe.breaths }, () => `<i>${icon('lungs')}</i>`).join('')}</span>`;
  const ring = v.layer.querySelector<HTMLElement>('.vg-breath')!;
  let time = 0, count = 0, ready = true, over = false;
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: () => {
      if (over) return;
      if (breath(time) >= VET.breathe.big && ready) {
        ready = false;
        count++;
        v.tray.querySelectorAll('.vg-puffs i')[count - 1]?.classList.add('done');
        ring.classList.remove('good');
        void ring.offsetWidth;
        ring.classList.add('good');
        sfx('ride.swoosh', { volume: 0.4 });
        if (count >= VET.breathe.breaths) {
          over = true;
          v.card.later(500, done);
        }
      } else {
        ring.classList.remove('wait');
        void ring.offsetWidth;
        ring.classList.add('wait');
      }
    },
  });
  v.stop.push(v.card.frame(dt => {
    time += dt;
    const b = breath(time);
    // de bel is weer klein geweest: de volgende grote adem telt weer
    if (b < 0.3) ready = true;
    ring.style.setProperty('--b', b.toFixed(3));
    v.patient.style.setProperty('--b', b.toFixed(3));
  }));
  v.card.hint(v.layer, 'tap', { x: 0.5, y: 0.5 });
}

// ------------------------------------------------------------ vitamientjes: tellen, een kleur of allebei
/** Een vitamientje: een gummibeertje-achtig snoepje in een vrolijke kleur. */
const gummy = (color: string): string =>
  `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6 Q33 6 36 13 Q42 15 41 23 Q40 30 35 32 Q37 41 28 42 Q24 45 20 42 Q11 41 13 32 Q8 30 7 23 Q6 15 12 13 Q15 6 24 6Z" fill="${color}" stroke="rgba(0,0,0,.25)" stroke-width="2.4" stroke-linejoin="round"/>` +
  '<circle cx="18" cy="20" r="2.6" fill="#3a2a1a"/><circle cx="30" cy="20" r="2.6" fill="#3a2a1a"/><path d="M18 27 Q24 32 30 27" fill="none" stroke="#3a2a1a" stroke-width="2.6" stroke-linecap="round"/>' +
  '<ellipse cx="17" cy="13" rx="4" ry="2.4" fill="#fff" opacity=".5"/></svg>';

/** De vitamientjes voor een bezoek: van de soort die gevraagd is, of zelf gekozen (een andere dan de vorige keer). */
function planVitamins(kind?: VitaminKind): VitaminPlan {
  if (!kind) kind = lastVitamins = pickVitaminKind(lastVitamins);
  return makeVitamins(kind);
}

/**
 * Het bordje: wat het dier moet hebben. Tellen: het getal en evenveel stippen. Een kleur: een vitamientje in die kleur
 * (in plaats van het getal). Allebei: het getal met een vitamientje in die kleur ernaast, en stippen in die kleur. Een
 * stip vult zich met het vitamientje dat erin gaat; gaat het om een kleur, dan schemert die kleur er al doorheen.
 */
function vitaminBoard(plan: VitaminPlan): string {
  const tint = plan.color ? GUMMY_COLORS[plan.color] : null;
  const pic = tint ? `<i class="vg-wantgummy">${gummy(tint.color)}</i>` : '';
  if (plan.kind === 'color') return `<span class="vg-count vg-bycolor">${pic}</span>`;
  const dots = Array.from({ length: plan.want }, () => '<i></i>').join('');
  return `<span class="vg-count"${tint ? ` style="--dot:${tint.shade};--fill:${tint.color}"` : ''}><span class="vg-want"><b>${plan.want}</b>${pic}</span><span class="vg-dots">${dots}</span></span>`;
}

/**
 * Vitamientjes geven, in drie soorten (zie VitaminKind): tellen (zoveel als er stippen zijn, de kleur maakt niet uit),
 * een kleur (alle rode) of allebei (drie gele). Tik ze één voor één in het bakje. Een verkeerde kleur telt niet mee:
 * het snoepje wiebelt, het dier schudt nee en er klinkt een zacht nee, en dan probeer je het gewoon nog eens. Te veel
 * kan niet: als het er genoeg zijn, eet het dier ze op.
 */
function vitaminsGame(v: Visit, done: () => void): void {
  const plan = v.vitamins ?? planVitamins(v.opts.vitamins);
  v.layer.innerHTML =
    vitaminBoard(plan) +
    '<span class="vg-tool vg-bowl"><span class="vg-inbowl"></span><svg viewBox="0 0 60 30" aria-hidden="true"><path d="M2 6 H58 Q56 28 30 28 Q4 28 2 6Z" fill="#fff" stroke="#8a8f98" stroke-width="2.5"/><path d="M8 13 H52" stroke="#4a90e2" stroke-width="3"/></svg></span>';
  v.tray.innerHTML = plan.gummies.map(c => `<button class="vg-gummy" type="button" data-c="${c}">${gummy(GUMMY_COLORS[c].color)}</button>`).join('');
  const bowl = v.layer.querySelector<HTMLElement>('.vg-inbowl')!, dots = [...v.layer.querySelectorAll<HTMLElement>('.vg-dots i')];
  let count = 0;
  for (const b of v.tray.querySelectorAll<HTMLButtonElement>('.vg-gummy'))
    b.addEventListener('click', () => {
      if (b.disabled || count >= plan.want) return;
      const c = b.dataset.c as GummyColor;
      if (!vitaminFits(plan, c, count)) {
        // de verkeerde kleur: het snoepje wiebelt, het dier schudt nee, en een zacht nee; gewoon nog eens proberen
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
        react(v, 'nope');
        sfx('nope', { volume: 0.45, every: 0.2 });
        return;
      }
      b.disabled = true;
      b.classList.add('used');
      count++;
      const dot = dots[count - 1];
      dot?.style.setProperty('--fill', GUMMY_COLORS[c].color);
      dot?.classList.add('on');
      bowl.insertAdjacentHTML('beforeend', `<i>${gummy(GUMMY_COLORS[c].color)}</i>`);
      sfx('place', { volume: 0.6, rate: 0.9 + count * 0.15 });
      if (count < plan.want) return;
      for (const other of v.tray.querySelectorAll<HTMLButtonElement>('.vg-gummy')) other.disabled = true;
      v.card.later(400, () => {
        bowl.classList.add('eaten');
        sfx('guest.slurp', { volume: 0.9 });
        v.card.later(450, done);
      });
    });
}

// ------------------------------------------------------------ vlooien vangen
/** Op het dier springen een paar vlooien rond. Tik er een, dan zit hij in het potje onderaan. Allemaal gevangen: klaar. */
function fleasGame(v: Visit, done: () => void): void {
  const spots = pickSpots(v.solid, 10, 0.14);
  const n = VET.fleas.fleas;
  v.layer.innerHTML = Array.from({ length: n }, (_, i) => `<button class="vg-flea" type="button" data-i="${i}" style="${spot(spots[i])}">${icon('flea')}</button>`).join('');
  v.tray.innerHTML = `<span class="vg-jar">${Array.from({ length: n }, () => `<i>${icon('flea')}</i>`).join('')}</span>`;
  const fleas = [...v.layer.querySelectorAll<HTMLButtonElement>('.vg-flea')];
  const where = fleas.map((_, i) => i);
  const timers = fleas.map((_, i) => VET.fleas.hop * (0.5 + i / n));
  let caught = 0;
  fleas.forEach((b, i) =>
    b.addEventListener('click', () => {
      if (b.disabled) return;
      b.disabled = true;
      b.classList.add('caught');
      burst(v.layer, spots[where[i]], ['sparkle'], 3);
      v.tray.querySelectorAll('.vg-jar i')[caught]?.classList.add('in');
      caught++;
      sfx('tap', { volume: 0.7, rate: 1.4 });
      if (caught >= n) v.card.later(400, done);
    }));
  v.stop.push(v.card.frame(dt => {
    fleas.forEach((b, i) => {
      if (b.disabled) return;
      timers[i] -= dt;
      if (timers[i] > 0) return;
      timers[i] = VET.fleas.hop * (0.8 + Math.random() * 0.5);
      // springen naar een plek waar nu geen andere vlo zit
      const free = spots.map((_, k) => k).filter(k => !where.includes(k));
      where[i] = free[rnd(free.length)] ?? where[i];
      b.style.cssText = spot(spots[where[i]]);
      b.classList.remove('hop');
      void b.offsetWidth;
      b.classList.add('hop');
    });
  }));
  v.card.hint(v.layer, 'tap', spots[0]);
}

// ------------------------------------------------------------ meten
/**
 * Meten op het hele dier, in twee stappen. Eerst hoe hoog: links staat een meetlint, trek het omhoog tot de ster
 * boven het dier (waar je begint maakt niet uit; alleen omhoog telt). Dan hoe lang: onder het dier ligt een meetlint,
 * trek het naar rechts tot de ster voorbij zijn neus of staart. Losse tikjes trekken het meetlint ook steeds een stukje
 * verder. De twee linten blijven staan, zodat je ziet hoe groot het hele dier is.
 */
function measureGame(v: Visit, done: () => void): void {
  const box = boundsOf(v.solid);
  // het lint in de lengte ligt net onder de pootjes, van de ene kant van het dier tot de andere; het lint in de hoogte
  // staat daar ook op, zodat de twee samen een hoek maken
  const x0 = Math.max(0.05, box.left - 0.02), x1 = Math.min(0.95, box.right + 0.02), y = Math.min(0.9, box.bottom + 0.02);
  const top = Math.max(0.08, box.top - 0.03), from = y;
  v.layer.innerHTML =
    `<i class="vg-line" style="top:${pct(top)}"></i><span class="vg-tool vg-topstar" style="left:12%;top:${pct(top)}">${icon('star')}</span>` +
    `<span class="vg-tape" style="--from:${pct(from)}"><i class="vg-tapehandle"></i></span>` +
    `<span class="vg-tool vg-topstar vg-endstar" style="left:${pct(x1)};top:${pct(y - 0.1)}" hidden>${icon('star')}</span>` +
    `<span class="vg-tape vg-long" style="--x:${pct(x0)};--y:${pct(y)}" hidden><i class="vg-tapehandle"></i></span><div class="vg-pad"></div>`;
  v.tray.innerHTML = `<span class="vg-tool vg-rulericon">${icon('ruler')}</span>`;
  const [tall, long] = [...v.layer.querySelectorAll<HTMLElement>('.vg-tape')];
  let step: 'tall' | 'long' | 'over' = 'tall', level = 0, start = 0, base = 0;
  const show = (): void => {
    if (step === 'tall') tall.style.height = pct(level * (from - top));
    else if (step === 'long') long.style.width = pct(level * (x1 - x0));
    if (level < 1 || step === 'over') return;
    if (step === 'tall') {
      // de hoogte is af: nu de lengte
      v.layer.querySelector('.vg-topstar')?.classList.add('on');
      tall.classList.add('done');
      sfx('chime', { volume: 0.5 });
      step = 'long';
      level = 0;
      for (const el of v.layer.querySelectorAll<HTMLElement>('.vg-endstar, .vg-long')) el.hidden = false;
      v.card.title(t('vet.measure.long'));
      v.card.hint(v.layer, 'drag', { x: x0 + 0.04, y }, { x: x1, y });
      show();
      return;
    }
    step = 'over';
    v.layer.querySelector('.vg-endstar')?.classList.add('on');
    long.classList.add('done');
    done();
  };
  show();
  track(v.layer.querySelector<HTMLElement>('.vg-pad')!, {
    down: p => {
      if (step === 'over') return;
      start = step === 'tall' ? p.y : p.x;
      base = level;
    },
    move: (p, pressed) => {
      if (!pressed || step === 'over') return;
      const more = step === 'tall' ? measured(start, start - (from - top), p.y) : pulled(start, x1 - x0, p.x);
      const next = Math.max(level, Math.min(1, base + more));
      if (next > level + 0.02) sfx('tap', { volume: 0.25, rate: 0.8 + next, every: 0.08 });
      level = next;
      show();
    },
    up: p => {
      // een los tikje: het meetlint komt een stuk verder
      if (step !== 'over' && Math.abs((step === 'tall' ? p.y : p.x) - start) < 0.03) {
        level = Math.min(1, level + 1 / VET.measure.taps);
        sfx('tap', { volume: 0.5, rate: 0.8 + level });
        show();
      }
    },
  });
  v.card.hint(v.layer, 'drag', { x: 0.12, y: 0.85 }, { x: 0.12, y: top + 0.05 });
}

const GAMES: Record<VetGame, (v: Visit, done: () => void) => void> = {
  thermo: thermoGame, plaster: plasterGame, stetho: stethoGame, thorn: thornGame, syrup: syrupGame, cotton: cottonGame, teeth: teethGame, shot: shotGame, cast: castGame,
  drops: dropsGame, ice: iceGame, xray: xrayGame, pill: pillGame, brush: brushGame, nails: nailsGame, breathe: breatheGame, vitamins: vitaminsGame, fleas: fleasGame, measure: measureGame,
};

// ------------------------------------------------------------ voor het spel
/** Opent de dokter over het spel heen. Staat er al een kaart open, dan gaat die eerst dicht. */
export function playVet(opts: VetOptions): void {
  const games = opts.games?.length ? opts.games : pickVisit(lastVisit, Math.random, VET_GAMES.filter(g => !opts.skip?.includes(g)));
  if (!opts.games?.length) lastVisit = games;
  const card = openCard({ kind: 'vet', label: t('vet.title'), picture: icon('vet'), say: opts.say, onClose: opts.onDone });
  card.stage.innerHTML = `<div class="vg-patient sick"><span class="vg-pic">${opts.picture}</span><div class="vg-layer"></div></div><div class="vg-tray"></div>`;
  const patient = card.stage.querySelector<HTMLElement>('.vg-patient')!;
  const v: Visit = {
    card, opts, games, at: 0, patient,
    layer: patient.querySelector<HTMLElement>('.vg-layer')!,
    tray: card.stage.querySelector<HTMLElement>('.vg-tray')!,
    solid: () => true,
    coat: coatOf(null),
    stop: [],
    // de vitamientjes: tellen, een kleur of allebei; nu al gekozen, want de uitleg bovenaan hangt ervan af
    vitamins: games.includes('vitamins') ? planVitamins(opts.vitamins) : undefined,
  };
  patient.addEventListener('animationend', e => {
    if (e.target === patient) patient.classList.remove('hop', 'ouch', 'nope');
  });
  // de plekken op het dier kiezen we op het plaatje zelf: dat moet er dus eerst zijn
  const img = patient.querySelector<HTMLImageElement>('.vg-pic img');
  const begin = (): void => {
    if (!card.open) return;
    v.solid = solidOf(img);
    v.coat = coatOf(img);
    next(v);
  };
  if (img && !img.complete) {
    img.addEventListener('load', begin, { once: true });
    img.addEventListener('error', begin, { once: true });
  } else begin();
}

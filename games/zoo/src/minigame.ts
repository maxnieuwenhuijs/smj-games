// Puzzeltjes die over het park heen komen als een schoolklas of een gast om hulp vraagt. Er zijn negentien soorten:
// een som onder de tien, tellen, waar zijn de meeste, een woord van drie letters leggen, dingen op volgorde zetten,
// memory, wat hoort er niet bij, wat komt er daarna, van welk dier is deze schaduw, wat eet dit dier, wie slaapt hier,
// welk dier maakt dit geluid, het lievelingsdier van een gast raden aan de hand van een paar hints, betalen met
// munten, een ijsje stapelen, kaartjes knippen, afval sorteren, warm of koud en het aquarium poetsen.
// Bijna alles gaat met plaatjes: de dingen van het evenement (kisten, munten, ballonnen) of de dieren uit het park.
// Het spel roept playMini aan en hoort via onDone hoe het ging. Wegklikken met het kruisje mag altijd.
// Welke som, welk rijtje en welke dieren er komen, staat in miniask.ts (zonder scherm, met tests).
import './minigame.css';
import { t } from '@smj/shared';
import { sfx } from './audio';
import { AQUATIC, CLIMATE, SPECIES, type SpeciesId } from './data';
import { ICON_IDS, icon, type IconId } from './icons';
import {
  BINS, CLIMATE_CLEAR, COUNT_MAX, EAT_CLEAR, FLAVORS, MORE_GRID, SHADOW_CLEAR, SOUND_CLEAR, TANK, TICKETS, WASTE, answersNear, askPool, bedChoices, coinFits, dealPairs, eatChoices,
  freshOf, makeClimate, pickBonus, stepFor, wordLength, makeCount, makeMore, makeOdd, makePattern, makePrice, makeScoops, makeSum, makeTank, makeTickets, makeWaste, memoryClean, memoryPairs, scatter,
  scrub, shadowChoices, soundChoices, sumKey, unseen, type Bin, type Spot,
  BEADS, MORE_MAX, beadColors, countLook, makeFewest, moreLook, oddLook, orderNumbers, patternLook, ring, tidy, turnAround,
} from './miniask';
import { speciesIcon } from './models';
import { letterSvg } from './letters';

export type MiniKind = 'sum' | 'count' | 'more' | 'spell' | 'order' | 'memory' | 'odd' | 'pattern' | 'shadow' | 'eat' | 'bed' | 'sound' | 'guess'
  | 'pay' | 'scoops' | 'tickets' | 'sort' | 'climate' | 'tank';
/** Alle soorten puzzeltjes op een rij (voor de proefpagina). */
export const MINI_KINDS: MiniKind[] = [
  'sum', 'count', 'more', 'spell', 'order', 'memory', 'odd', 'pattern', 'shadow', 'eat', 'bed', 'sound', 'guess', 'pay', 'scoops', 'tickets', 'sort', 'climate', 'tank',
];
export interface MiniResult { won: boolean; right: number; rounds: number; skipped: boolean }
export interface MiniOptions {
  kind: MiniKind;
  /** Hoeveel vragen achter elkaar; gewoon drie (bij raden één, bij memory twee). */
  rounds?: number;
  /** Klein plaatje bovenaan (al HTML, bijvoorbeeld een svg van icon()); mag ontbreken. */
  picture?: string;
  /**
   * Waarmee geteld, gerekend en gelegd wordt: de plaatjes die bij het evenement horen (kisten, munten, ballonnen).
   * Zonder: een paar gewone dingen (een appel, een bal, een ster).
   */
  things?: IconId[];
  /** Het gaat over dieren: een woord van een dier (koe, aap, kip), of tellen, rekenen en leggen met de dieren zelf. */
  animals?: boolean;
  /** De diersoorten die in het park wonen: een vraag gaat het liefst over je eigen dieren. */
  park?: string[];
  /** Volgorde: waarmee het begint, plaatjes van klein naar groot ('size') of groepjes van weinig naar veel ('count'). Anders is dat een gok. */
  first?: 'size' | 'count';
  /**
   * Raden: het goede dier, de plaatjes om uit te kiezen (soorten) en de hints: de kleuren van het dier en hoeveel
   * poten het heeft. `sound`: speelt het geluid van het dier (de knop met de luidspreker).
   */
  guess?: { answer: string; options: string[]; colors: string[]; legs: number; sound?: () => void };
  /** Welk dier maakt dit geluid: speelt het geluid van deze diersoort. Zonder dit wordt die puzzel een schaduw raden. */
  sound?: (species: string) => void;
  /** De uitleg boven de vraag wordt hiermee voorgelezen (de tekst zelf staat er ook); mag ontbreken. */
  say?: (text: string) => void;
  /** Eén keer aangeroepen: als het puzzeltje klaar is of met het kruisje is weggeklikt. */
  onDone: (result: MiniResult) => void;
}

// ------------------------------------------------------------ woorden
/** Een woord met zijn plaatje: een getekend plaatje (icons.ts) of het kopplaatje van een diersoort. */
interface Word {
  word: string;
  icon?: IconId;
  species?: string;
}
const WORDS_NL: Word[] = [
  { word: 'koe', species: 'cow' },
  { word: 'aap', species: 'monkey' },
  { word: 'kip', species: 'chicken' },
  { word: 'uil', species: 'owl' },
  { word: 'jak', species: 'yak' },
  { word: 'rog', species: 'ray' },
  { word: 'vis', icon: 'fish' },
  { word: 'bal', icon: 'ball' },
  { word: 'hek', icon: 'fence' },
  { word: 'bos', icon: 'forest' },
  { word: 'zon', icon: 'sun' },
  { word: 'net', icon: 'net' },
  { word: 'pet', icon: 'cap_red' },
  { word: 'put', icon: 'well' },
  { word: 'wip', icon: 'seesaw' },
  { word: 'sap', icon: 'juice' },
  { word: 'beer', species: 'bear' },
  { word: 'eend', species: 'duck' },
  { word: 'geit', species: 'goat' },
  { word: 'wolf', species: 'wolf' },
  { word: 'haai', species: 'shark' },
  { word: 'ezel', species: 'donkey' },
  { word: 'orka', species: 'orca' },
  { word: 'boom', icon: 'tree' },
  { word: 'maan', icon: 'moon' },
  { word: 'ster', icon: 'star' },
  { word: 'melk', icon: 'milk' },
  { word: 'trom', icon: 'drum' },
  { word: 'zebra', species: 'zebra' },
  { word: 'panda', species: 'panda' },
  { word: 'otter', species: 'otter' },
  { word: 'koala', species: 'koala' },
  { word: 'lemur', species: 'lemur' },
  { word: 'bever', species: 'beaver' },
  { word: 'paard', species: 'horse' },
  { word: 'giraf', species: 'giraffe' },
  { word: 'bizon', species: 'bison' },
  { word: 'taart', icon: 'cake' },
];
const WORDS_EN: Word[] = [
  { word: 'cow', species: 'cow' },
  { word: 'pig', species: 'pig' },
  { word: 'owl', species: 'owl' },
  { word: 'hen', species: 'chicken' },
  { word: 'yak', species: 'yak' },
  { word: 'ray', species: 'ray' },
  { word: 'sun', icon: 'sun' },
  { word: 'net', icon: 'net' },
  { word: 'cap', icon: 'cap_red' },
  { word: 'hat', icon: 'hat_straw' },
  { word: 'log', icon: 'log' },
  { word: 'bin', icon: 'bin' },
  { word: 'hay', icon: 'hay' },
  { word: 'bear', species: 'bear' },
  { word: 'duck', species: 'duck' },
  { word: 'goat', species: 'goat' },
  { word: 'wolf', species: 'wolf' },
  { word: 'lion', species: 'lion' },
  { word: 'seal', species: 'seal' },
  { word: 'tree', icon: 'tree' },
  { word: 'moon', icon: 'moon' },
  { word: 'star', icon: 'star' },
  { word: 'milk', icon: 'milk' },
  { word: 'drum', icon: 'drum' },
  { word: 'cake', icon: 'cake' },
  { word: 'zebra', species: 'zebra' },
  { word: 'panda', species: 'panda' },
  { word: 'otter', species: 'otter' },
  { word: 'koala', species: 'koala' },
  { word: 'shark', species: 'shark' },
  { word: 'camel', species: 'camel' },
  { word: 'hippo', species: 'hippo' },
  { word: 'rhino', species: 'rhino' },
  { word: 'tiger', species: 'tiger' },
  { word: 'horse', species: 'horse' },
  { word: 'sheep', species: 'sheep' },
];
/** Letters voor de verkeerde tegels: gewone letters die een kind al vroeg leert. */
const LETTERS = 'abdeghklmnoprstuvz';

// ------------------------------------------------------------ plaatjes
/** Een plaatje om mee te tellen, te rekenen of te leggen: zijn naam (zo weten we wat al geweest is) en de HTML. */
interface Pic {
  id: string;
  html: string;
}
/** Gewone dingen die klein en groot goed te herkennen zijn: voor een puzzel zonder eigen plaatjes. */
const THINGS: IconId[] = ['fruit', 'star', 'ball', 'fish', 'heart', 'balloon_red', 'sun', 'veg', 'ducky', 'cake', 'lolly', 'tree', 'balloon_blue', 'hat_party', 'moon', 'gift'];
/** Dieren die elk kind kent: voor een park waar nog te weinig soorten wonen. */
const BEASTS: SpeciesId[] = ['pig', 'cow', 'sheep', 'chicken', 'rabbit', 'duck', 'lion', 'giraffe', 'elephant', 'monkey', 'penguin', 'zebra'];
/**
 * Wat hoort er niet bij: groepen van dingen die bij elkaar horen. Groepen die op elkaar lijken staan samen in één rij
 * (eten en drinken, bomen en bloemen): de vreemde eend komt altijd uit een andere rij. De dieren komen er als rij bij.
 */
const ODD_FAMILIES: IconId[][][] = [
  [['fruit', 'veg', 'fries', 'pancake', 'hotdog', 'cake', 'scoop', 'lolly'], ['lemonade', 'milk', 'juice']],
  [['hat_straw', 'hat_party', 'hat_crown', 'cap_red', 'cap_blue']],
  [['balloon_red', 'balloon_blue', 'balloon_yellow', 'balloon_heart']],
  [['tree', 'pine', 'palm', 'cactus', 'oak', 'cherry'], ['tulips', 'roses', 'sunflowers', 'daisies']],
  [['slide', 'swing', 'seesaw', 'trampoline', 'springer']],
  [['hammer', 'broom', 'rake', 'bucket', 'can']],
];
/** Wat hoort er niet bij, in een andere kleur: dingen met één felle kleur, zodat je de andere kleur meteen ziet. */
const ODD_COLOURS: IconId[] = ['heart', 'star', 'balloon_red', 'balloon_blue', 'balloon_yellow', 'ducky', 'sun', 'cap_red', 'cap_blue', 'lolly'];
/** Memory: zo lang (in milliseconden) blijven twee verschillende kaartjes open liggen om te onthouden. */
const MEMORY_PEEK = 1100;
/** Memory: het plaatje midden op de achterkant van de kaartjes, per ronde een ander (met een eigen kleur en patroon). */
const MEMORY_BACKS: IconId[] = ['paw', 'star', 'heart'];

/** Het spel zet de taal op de pagina (main.ts); daar kijken we naar voor de woordenlijst. */
const dutch = (): boolean => document.documentElement.lang.toLowerCase().startsWith('nl');

/** Heeft deze diersoort een eigen plaatje? Zonder geeft speciesIcon een pootje, en daar kun je niets mee raden. */
const hasPicture = (species: string): boolean => speciesIcon(species).startsWith('<img') || (ICON_IDS as string[]).includes(species);
const thingPic = (id: IconId): Pic => ({ id, html: icon(id) });
const beastPic = (species: string): Pic => ({ id: species, html: speciesIcon(species) });

/** Het plaatje bij een woord, of null als dat plaatje er niet is (dan doet het woord niet mee). */
function wordPicture(w: Word): string | null {
  if (w.icon) return icon(w.icon);
  return w.species && hasPicture(w.species) ? speciesIcon(w.species) : null;
}

// ------------------------------------------------------------ hulpjes
const rnd = (n: number): number => Math.floor(Math.random() * n);
const pick = <T>(list: T[]): T => list[rnd(list.length)];
function shuffle<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Een stapeltje van `n` keer hetzelfde plaatje om te tellen, vijf op een rij. De laatste `gone` zijn doorgestreept:
 * die gaan eraf. `cls`: 'a' of 'b' voor de twee stapeltjes van een som, 's' voor het kleine stapeltje op een prijskaartje.
 */
function pile(pic: string, n: number, cls: string, gone = 0): string {
  let html = '';
  for (let i = 0; i < n; i++) html += `<i${i >= n - gone ? ' class="gone"' : ''}>${pic}</i>`;
  return `<span class="mg-pile ${cls}" style="--n:${Math.max(1, Math.min(5, n))}">${html}</span>`;
}

/**
 * Een antwoord met een getal: het cijfer groot, met eronder zoveel stippen om na te tellen, vijf op een rij zoals op
 * een rekenrek. De stippen nemen altijd twee rijen ruimte in, zodat de cijfers in een rij even hoog staan.
 */
const numberTile = (n: number): string =>
  `<b class="mg-numeral">${n}</b><span class="mg-dots" style="--c:${Math.max(1, Math.min(5, n))}">${'<i></i>'.repeat(n)}</span>`;

/** Waar de dingen in een vak liggen: een rooster van `cols` bij `rows` hokjes, en per ding een plek van 0 tot 1. */
interface Layout {
  cols: number;
  rows: number;
  spots: { x: number; y: number }[];
}
const spotAt = (p: { x: number; y: number }): string => `left:${(p.x * 100).toFixed(1)}%;top:${(p.y * 100).toFixed(1)}%`;
/**
 * Een vak met dingen erin (tellen, waar zijn de meeste). `pics`: per ding het plaatje, `place`: waar ze liggen.
 * `tag`: 'button' als je de dingen kunt aantikken om mee te tellen, anders 'i'. `cls`: hoe het vak eruitziet (gras, een
 * rekenrek, een bord). `cells`: lege vakjes eronder (bij het rekenrek).
 */
function scene(pics: string[], tag: 'button' | 'i', place: Layout, cls = '', cells: { x: number; y: number }[] = []): string {
  const holes = cells.map(p => `<i class="mg-cell" style="${spotAt(p)}"></i>`);
  const things = place.spots.map((p, i) => `<${tag} class="mg-thing"${tag === 'button' ? ' type="button"' : ''} style="${spotAt(p)}">${pics[i]}</${tag}>`);
  return `<span class="mg-scene ${cls}" style="--cols:${place.cols};--rows:${place.rows}">${holes.join('')}${things.join('')}</span>`;
}

const CLOSE_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12 L36 36 M36 12 L12 36" fill="none" stroke="#3a2a1a" stroke-width="7" stroke-linecap="round"/></svg>';
const ARROW = '<path d="M46 22 H80 M70 12 L82 22 L70 32" fill="none" stroke="#3a2a1a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>';
/** Een pijl naar rechts: van het plaatje naar wat je zelf maakt. */
const ARROW_SVG = `<svg class="mg-arrow" viewBox="40 6 46 32" aria-hidden="true">${ARROW}</svg>`;
/** Volgorde: een dikke pijl naar rechts in de kleur van het puzzeltje (zo leg je ze ook neer, van links naar rechts). */
const WAY_SVG =
  '<svg class="mg-way" viewBox="0 0 56 28" aria-hidden="true"><path d="M5 14 H46 M35 4 L48 14 L35 24" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/** Een groepje stippen voor het hulpje bij volgorde: één stip of vijf (zoals op een dobbelsteen). */
const dice = (n: 1 | 5): string => `<span class="mg-die n${n}">${'<i></i>'.repeat(n)}</span>`;
/**
 * Het hulpje boven volgorde: wat links komt, een pijl, wat rechts komt. Plaatjes: hetzelfde plaatje klein en groot.
 * Getallen: één stip en vijf stippen. `down`: andersom (groot links, klein rechts).
 */
function orderHint(pic: string | null, down: boolean): string {
  const small = pic ? `<span class="mg-size" style="--k:0.3">${pic}</span>` : dice(1);
  const big = pic ? `<span class="mg-size" style="--k:0.62">${pic}</span>` : dice(5);
  return `<div class="mg-hint">${down ? big : small}${WAY_SVG}${down ? small : big}</div>`;
}

// ------------------------------------------------------------ één puzzeltje
interface Session {
  opts: MiniOptions;
  rounds: number;
  /** De hoeveelste vraag (vanaf 0). */
  round: number;
  /** De eigen extra moeilijkheid van dit puzzeltje, en hoe moeilijk deze vraag is (zie stepFor). */
  bonus: number;
  step: number;
  /** Per vraag die klaar is: in één keer goed? */
  marks: boolean[];
  /** Deze vraag nog zonder fout. */
  clean: boolean;
  /** Tussen twee vragen in: tikken doet even niets. */
  busy: boolean;
  /** De sterren staan er: een tik sluit het puzzeltje. */
  result: boolean;
  since: number;
  timer: number;
  /** Wat al geweest is, zodat dezelfde som, hetzelfde woord of hetzelfde plaatje niet twee keer komt. */
  seen: Set<string>;
  /** Volgorde: om en om plaatjes en getallen. */
  sizes: boolean;
  /** Per vraag die geweest is: ging hij andersom (de minste, van groot naar klein)? Zie turnAround. */
  turns: boolean[];
  /** Per vraag die geweest is: hoe hij eruitzag (zie de looks in miniask.ts), zodat de volgende er anders uitziet. */
  looks: string[];
  /** De plaatjes van dit puzzeltje: de dingen van het evenement of, als het over dieren gaat, de dieren uit het park. */
  pics: Pic[];
  /** De diersoorten uit het park die een eigen plaatje hebben (met te weinig soorten: een paar bekende dieren erbij). */
  park: string[];
}

let root: HTMLDivElement | null = null;
let session: Session | null = null;

const part = (cls: string): HTMLElement => root!.querySelector<HTMLElement>(`.${cls}`)!;
const buttons = (): HTMLButtonElement[] => [...root!.querySelectorAll<HTMLButtonElement>('.mg-body .mg-btn')];
const slots = (): HTMLElement[] => [...root!.querySelectorAll<HTMLElement>('.mg-slot')];

function ensureRoot(): HTMLDivElement {
  if (root) return root;
  root = document.createElement('div');
  root.id = 'minigame';
  root.hidden = true;
  root.innerHTML =
    '<div class="mg-card" role="dialog" aria-modal="true">' +
    `<button class="mg-close" type="button"><span>${CLOSE_SVG}</span></button>` +
    '<div class="mg-head"><span class="mg-pic"></span><span class="mg-pips"></span></div>' +
    '<div class="mg-title"></div><div class="mg-body"></div></div>';
  document.body.append(root);
  root.addEventListener('click', e => {
    const s = session;
    if (!s) return;
    if ((e.target as Element).closest('.mg-close')) stop();
    // niet meteen: anders tikt een kind de sterren weg voordat het ze gezien heeft
    else if (s.result && performance.now() - s.since > 350) finish(false);
  });
  root.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') stop();
  });
  return root;
}

/** Doet iets een poosje later, maar alleen als dit puzzeltje dan nog open is. */
function later(s: Session, ms: number, fn: () => void): void {
  clearTimeout(s.timer);
  s.timer = window.setTimeout(() => {
    if (session === s) fn();
  }, ms);
}

function finish(skipped: boolean): void {
  const s = session;
  if (!s || !root) return;
  session = null;
  clearTimeout(s.timer);
  root.hidden = true;
  part('mg-body').innerHTML = '';
  const right = s.marks.filter(Boolean).length;
  // gewonnen: minstens twee derde van de vragen in één keer goed
  s.opts.onDone({ won: !skipped && right * 3 >= s.rounds * 2, right, rounds: s.rounds, skipped });
}

/** Dicht voordat het klaar is: dat telt als overgeslagen. Staan de sterren er al, dan telt de uitslag gewoon. */
function stop(): void {
  finish(!session?.result);
}

/** De sterren bovenaan: goed gedaan is geel, de vraag van nu beweegt, de rest is grijs. */
function drawPips(s: Session): void {
  let html = '';
  for (let i = 0; i < s.rounds; i++) html += `<span class="mg-pip${s.marks[i] ? ' ok' : i === s.round && i >= s.marks.length ? ' now' : ''}">${icon('star')}</span>`;
  part('mg-pips').innerHTML = html;
}

/** Wie de uitleg voorleest, en wat er het laatst gezegd is: dezelfde zin klinkt niet bij elke vraag opnieuw. */
let speak: ((text: string) => void) | null = null;
let spoken = '';
function tell(text: string): void {
  if (text === spoken) return;
  spoken = text;
  speak?.(text);
}

function show(title: string, html: string): void {
  // de kaart weet welk puzzeltje er nu is: zo krijgt elk puzzeltje zijn eigen kleur (minigame.css, [data-kind])
  if (session) part('mg-card').dataset.kind = session.opts.kind;
  part('mg-title').textContent = title;
  tell(title);
  part('mg-body').innerHTML = `<div class="mg-round">${html}</div>`;
}

/** Fout getikt: de tegel schudt, en deze vraag telt niet meer als in één keer goed. */
function miss(s: Session, b: HTMLElement, cls: 'no' | 'oops'): void {
  s.clean = false;
  sfx('nope', { volume: 0.6, every: 0.2 });
  b.classList.remove(cls);
  void b.offsetWidth; // zo begint het schudden opnieuw bij een tweede fout
  b.classList.add(cls);
}

/** De vraag is opgelost: even laten zien, dan de volgende vraag of de sterren. */
function roundDone(s: Session): void {
  s.busy = true;
  s.marks.push(s.clean);
  drawPips(s);
  // wat tot nu toe verborgen was (de getallen bij de groepjes, de kleuren van een schaduw) mag nu gezien worden
  part('mg-body').firstElementChild?.classList.add('done');
  sfx('chime');
  later(s, 850, () => {
    s.round++;
    if (s.round < s.rounds) startRound(s);
    else showResult(s);
  });
}

function startRound(s: Session): void {
  s.clean = true;
  s.busy = false;
  s.step = stepFor(s.round, s.bonus);
  drawPips(s);
  ROUNDS[s.opts.kind](s);
}

function showResult(s: Session): void {
  const right = s.marks.filter(Boolean).length;
  const won = right * 3 >= s.rounds * 2;
  s.result = true;
  s.since = performance.now();
  part('mg-card').classList.add('done');
  part('mg-title').textContent = t(won ? 'mini.done.good' : 'mini.done.try');
  tell(t(won ? 'mini.done.good' : 'mini.done.try'));
  // eerst de gele sterren, dan de grijze: zo tel je makkelijk hoeveel er goed waren
  const stars = [...s.marks].sort((a, b) => Number(b) - Number(a));
  part('mg-body').innerHTML =
    '<div class="mg-round mg-result">' +
    stars.map((ok, i) => `<span class="mg-star${ok ? ' ok' : ''}" style="animation-delay:${i * 0.12}s">${icon('star')}</span>`).join('') +
    '</div>';
  if (won) sfx('cheer', { volume: 0.3 });
  later(s, 1300, () => finish(false));
}

/** Een plaatje van dit puzzeltje dat nog niet geweest is. */
function freshPic(s: Session): Pic {
  const fresh = s.pics.filter(p => !s.seen.has(p.id));
  const p = pick(fresh.length ? fresh : s.pics);
  s.seen.add(p.id);
  return p;
}

/** `n` verschillende plaatjes van dit puzzeltje; heeft het er te weinig (alleen munten), dan komen er gewone dingen bij. */
function picsFor(s: Session, n: number): Pic[] {
  const own = shuffle(s.pics);
  const more = shuffle(THINGS.filter(id => !own.some(p => p.id === id))).map(thingPic);
  return [...own, ...more].slice(0, n);
}

/**
 * Een vraag met een paar tegels om uit te kiezen (zo gaan de meeste puzzeltjes): bovenaan `top`, daaronder de tegels.
 * Een foute tegel schudt, wordt rood en kan niet nog een keer: zo blijft er steeds minder over. De goede wordt groen
 * en dan is de vraag klaar. `rowCls`: een eigen opmaak voor de rij; `on.right` en `on.wrong`: iets extra's bij een tik.
 */
function choose(
  s: Session, title: string, top: string, options: { html: string; right: boolean; cls?: string }[], rowCls = '',
  on: { right?: (b: HTMLButtonElement) => void; wrong?: (i: number) => void } = {},
): void {
  show(title, `${top}<div class="mg-row ${rowCls}">${options.map((o, i) => `<button class="mg-btn ${o.cls ?? ''}" type="button" data-i="${i}">${o.html}</button>`).join('')}</div>`);
  for (const btn of buttons())
    btn.addEventListener('click', () => {
      if (s.busy) return;
      const i = Number(btn.dataset.i);
      if (options[i].right) {
        btn.classList.add('ok');
        on.right?.(btn);
        roundDone(s);
      } else {
        btn.disabled = true;
        miss(s, btn, 'no');
        on.wrong?.(i);
      }
    });
}

/** Drie dieren om uit te kiezen, als tegels. `dark`: als schaduw. */
const beastTiles = (options: string[], answer: string, dark = false): { html: string; right: boolean; cls: string }[] =>
  options.map(sp => ({ html: speciesIcon(sp), right: sp === answer, cls: `mg-animal${dark ? ' mg-dark' : ''}` }));

// ------------------------------------------------------------ som
/**
 * Een som met dingen die je kunt tellen. Plus: twee bakjes naast elkaar (blauw en oranje), vijf op een rij. Min: één
 * bakje waarvan de laatste zijn doorgestreept: wat overblijft kun je tellen. Eronder staat de som in cijfers, in de
 * kleuren van de bakjes, en op elk antwoord staat het getal met zoveel stippen.
 */
function sumRound(s: Session): void {
  const { a, b, minus, answer } = unseen(makeSum, sumKey, s.seen);
  const { html: pic } = freshPic(s);
  choose(
    s,
    t(minus ? 'mini.sum.minus' : 'mini.sum.plus'),
    '<div class="mg-sum">' +
      `<div class="mg-piles${minus ? ' mg-minus' : ''}">${minus ? pile(pic, a, 'a', b) : `${pile(pic, a, 'a')}<b class="mg-op">+</b>${pile(pic, b, 'b')}`}</div>` +
      `<div class="mg-eq"><b class="mg-chip a">${a}</b><b class="mg-op">${minus ? '−' : '+'}</b><b class="mg-chip ${minus ? 'gone' : 'b'}">${b}</b>` +
      '<b class="mg-op">=</b><span class="mg-ask"><b>?</b></span></div></div>',
    answersNear(answer, 0, COUNT_MAX).map(n => ({ html: numberTile(n), right: n === answer, cls: 'mg-answer' })),
    '',
    {
      right: () => {
        const ask = part('mg-ask');
        ask.classList.add('ok');
        ask.querySelector('b')!.textContent = String(answer);
      },
    },
  );
}

// ------------------------------------------------------------ tellen
/**
 * Hoeveel zijn het er? Een vak met dingen (of dieren uit het park) en drie getallen om uit te kiezen. Elke vraag liggen
 * ze anders (zie countLook): netjes op een rij, in een rekenrek van twee keer vijf, los in het gras of in een kring op
 * een bord. Tik je de dingen een voor een aan, dan komt op elk het volgende getal te staan: zo tel je mee.
 */
function countRound(s: Session): void {
  const n = unseen(() => makeCount(s.step), q => `n${q}`, s.seen);
  const look = countLook(s.step, s.looks.at(-1));
  s.looks.push(look);
  // dieren tellen: allerlei dieren door elkaar; dingen tellen: steeds hetzelfde ding
  const mixed = !!s.opts.animals;
  const one = freshPic(s);
  const pics = Array.from({ length: n }, () => (mixed ? pick(s.pics) : one).html);
  let place: Layout, cells: { x: number; y: number }[] = [];
  if (look === 'ring') place = ring(n);
  else if (look === 'field') place = scatter(n);
  else if (look === 'frame') {
    place = { cols: 5, rows: 2, spots: tidy(n, 5, 2) };
    cells = tidy(10, 5, 2);
  } else {
    // op een rij: tot vijf naast elkaar, meer in twee rijen
    const cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2;
    place = { cols, rows, spots: tidy(n, cols, rows) };
  }
  choose(s, t('mini.count'), scene(pics, 'button', place, `mg-${look}`, cells), answersNear(n, 1, COUNT_MAX).map(v => ({ html: numberTile(v), right: v === n, cls: 'mg-answer' })));
  let counted = 0;
  for (const thing of root!.querySelectorAll<HTMLElement>('.mg-scene .mg-thing'))
    thing.addEventListener('click', () => {
      if (s.busy || thing.classList.contains('counted')) return;
      counted++;
      thing.classList.add('counted');
      thing.insertAdjacentHTML('beforeend', `<b>${counted}</b>`);
      sfx('place', { volume: 0.4, rate: 1 + counted * 0.06, every: 0.03 });
    });
}

// ------------------------------------------------------------ waar zijn de meeste
/**
 * Twee of drie groepjes van hetzelfde ding: tik op het groepje met de meeste, of soms juist de minste (zie turnAround).
 * De groepjes liggen netjes op een rij onder elkaar (dan zie je het aan de lengte), los op een rij, of los in vakjes
 * naast elkaar (zie moreLook). Daarna zie je bij elk groepje het getal.
 */
function moreRound(s: Session): void {
  const few = turnAround(s.turns, s.step);
  s.turns.push(few);
  // drie groepjes pas bij de laatste vragen; drie vakjes naast elkaar alleen als het scherm er breed genoeg voor is
  const groups = s.step >= 2 ? 3 : 2;
  const look = moreLook(s.step, groups < 3 || window.innerWidth >= 560, s.looks.at(-1));
  s.looks.push(look);
  // de eerste vraag zie je in één oogopslag; daarna scheelt het soms maar één
  const gap = s.step === 0 ? 2 : 1;
  const counts = unseen(() => (few ? makeFewest : makeMore)(groups, gap), q => `m${few ? '-' : '+'}${q.join()}`, s.seen);
  const pic = freshPic(s).html, goal = few ? Math.min(...counts) : Math.max(...counts);
  const strip = { cols: MORE_MAX, rows: 1 };
  const group = (n: number): string => {
    const pics = Array<string>(n).fill(pic);
    if (look === 'box') return scene(pics, 'i', { ...MORE_GRID, spots: scatter(n, Math.random, MORE_GRID).spots });
    return scene(pics, 'i', { ...strip, spots: look === 'line' ? tidy(n, MORE_MAX, 1) : scatter(n, Math.random, strip).spots });
  };
  choose(
    s, t(few ? 'mini.more.few' : 'mini.more'), '',
    counts.map(n => ({ html: `${group(n)}<b class="mg-n">${n}</b>`, right: n === goal, cls: look === 'box' ? 'mg-group' : 'mg-strip' })),
    look === 'box' ? 'mg-groups' : 'mg-strips',
  );
  // zo weet de opmaak hoe breed een groepje mag zijn
  if (look === 'box') part('mg-groups').style.setProperty('--k', String(groups));
}

// ------------------------------------------------------------ woord
/**
 * Leg het woord bij het plaatje. Het plaatje staat in een lijstje, daaronder een vakje per letter (op een schrijflijn,
 * het volgende vakje knippert zachtjes) en de letters om uit te kiezen.
 */
function spellRound(s: Session): void {
  const known = (dutch() ? WORDS_NL : WORDS_EN).flatMap(w => {
    const pic = wordPicture(w);
    return pic ? [{ word: w.word, pic, animal: !!w.species || w.icon === 'fish' }] : [];
  });
  // alleen dieren, als daar genoeg plaatjes van zijn voor alle vragen
  const beasts = s.opts.animals ? known.filter(w => w.animal) : [];
  const all = beasts.length >= s.rounds ? beasts : known;
  // de moeilijkheid kiest hoe lang het woord is (3, 4 of 5 letters); is er van die lengte niets nieuws, dan een andere
  const len = wordLength(s.step);
  const fresh = all.filter(w => !s.seen.has(w.word));
  const sized = fresh.filter(w => w.word.length === len);
  const { word, pic } = pick(sized.length ? sized : fresh.length ? fresh : all);
  s.seen.add(word);
  // op een smal scherm één foute letter erbij, anders twee
  // (bij een lang woord blijft het bij één, anders past het niet meer goed)
  const narrow = window.innerWidth < 440;
  const extra = shuffle([...LETTERS].filter(l => !word.includes(l))).slice(0, narrow || word.length >= 5 ? 1 : 2);
  let tiles = shuffle([...word, ...extra]);
  // het woord mag er niet al kant-en-klaar staan
  for (let i = 0; i < 10 && tiles.join('').startsWith(word); i++) tiles = shuffle(tiles);
  // de vakjes passen altijd op één rij; de letters op een smal scherm in twee rijen, dan blijven ze groot genoeg
  const perRow = tiles.length <= 4 || !narrow ? tiles.length : Math.ceil(tiles.length / 2);
  let pos = 0;

  show(
    t('mini.spell'),
    `<div class="mg-word mg-photo">${pic}</div>` +
      `<div class="mg-row mg-fit mg-lines" style="--n:${word.length}">${[...word].map((_, i) => `<span class="mg-slot${i ? '' : ' next'}"></span>`).join('')}</div>` +
      `<div class="mg-row mg-fit" style="--n:${perRow}">${tiles.map(l => `<button class="mg-btn mg-letter" type="button" data-v="${l}" aria-label="${l}">${letterSvg(l)}</button>`).join('')}</div>`,
  );
  const places = slots();
  for (const b of buttons())
    b.addEventListener('click', () => {
      if (s.busy) return;
      const slot = places[pos];
      if (b.dataset.v === word[pos]) {
        slot.innerHTML = letterSvg(word[pos]);
        slot.classList.remove('hint', 'next');
        slot.classList.add('full');
        b.classList.add('used');
        b.disabled = true;
        pos++;
        if (pos < word.length) {
          places[pos].classList.add('next');
          sfx('place', { volume: 0.6 });
        } else {
          for (const p of places) p.classList.add('ok');
          roundDone(s);
        }
      } else {
        miss(s, b, 'oops');
        // na een fout staat de goede letter licht in het vakje, als hulpje
        slot.innerHTML = letterSvg(word[pos]);
        slot.classList.add('hint');
      }
    });
}

// ------------------------------------------------------------ volgorde
/**
 * Om en om: hetzelfde plaatje in drie (later vier) maten, en drie (later vier) getallen met zoveel stippen. Meestal van
 * klein naar groot, maar soms andersom, van groot naar klein (zie turnAround; de eerste vraag nooit). Bovenaan staat
 * een hulpje dat laat zien hoe het moet: klein, een pijl, groot (of andersom). Het vakje dat aan de beurt is, knippert.
 */
function orderRound(s: Session): void {
  const sizes = s.sizes;
  s.sizes = !sizes;
  const down = turnAround(s.turns, s.step);
  s.turns.push(down);
  const { html: pic } = freshPic(s);
  /** Wat op een tegel staat en de hoeveelste hij is van klein naar groot. */
  let items: { rank: number; html: string }[];
  if (sizes) {
    // hoe groot het plaatje is, als deel van de tegel
    const scale = s.step >= 2 ? [0.3, 0.46, 0.62, 0.8] : [0.3, 0.55, 0.8];
    items = scale.map((k, rank) => ({ rank, html: `<span class="mg-size" style="--k:${k}">${pic}</span>` }));
  } else items = orderNumbers(s.step).map(n => ({ rank: n, html: numberTile(n) }));
  const sorted = [...items].sort((p, q) => (down ? q.rank - p.rank : p.rank - q.rank));
  // ze mogen er niet al goed staan
  let tiles = shuffle(items);
  for (let i = 0; i < 10 && tiles.every((it, k) => it === sorted[k]); i++) tiles = shuffle(items);
  let pos = 0;
  const kind = sizes ? '' : ' mg-num';
  const title = sizes ? (down ? 'mini.order.big' : 'mini.order.size') : down ? 'mini.order.high' : 'mini.order.count';

  show(
    t(title),
    orderHint(sizes ? pic : null, down) +
      `<div class="mg-row mg-fit" style="--n:${items.length}">${items.map((_, i) => `<span class="mg-slot${kind}${i ? '' : ' next'}"></span>`).join('')}</div>` +
      `<div class="mg-row mg-fit" style="--n:${items.length}">${tiles.map(it => `<button class="mg-btn${kind}" type="button" data-v="${it.rank}">${it.html}</button>`).join('')}</div>`,
  );
  const places = slots();
  for (const b of buttons())
    b.addEventListener('click', () => {
      if (s.busy) return;
      if (Number(b.dataset.v) === sorted[pos].rank) {
        places[pos].innerHTML = sorted[pos].html;
        places[pos].classList.remove('next');
        places[pos].classList.add('full');
        b.classList.add('used');
        b.disabled = true;
        pos++;
        if (pos < sorted.length) {
          places[pos].classList.add('next');
          sfx('place', { volume: 0.6 });
        } else {
          for (const p of places) p.classList.add('ok');
          roundDone(s);
        }
      } else miss(s, b, 'oops');
    });
}

// ------------------------------------------------------------ memory
/**
 * Zoek twee dezelfde. De kaartjes liggen dicht (elke ronde een andere achterkant: een eigen kleur, patroon en plaatje);
 * tik er twee om en ze draaien om. Dezelfde blijven open liggen, verschillende gaan na een tel weer dicht (of meteen,
 * als je al een volgend kaartje omdraait). Missen hoort erbij en klinkt niet als fout; alleen met heel veel missers is
 * de ronde niet 'in één keer goed' (zie memoryClean).
 */
function memoryRound(s: Session): void {
  const pairs = memoryPairs(s.step);
  const pics = picsFor(s, pairs);
  const back = s.round % MEMORY_BACKS.length;
  show(
    t('mini.memory'),
    `<div class="mg-cards b${back}" style="--cols:${pairs <= 2 ? 2 : pairs === 3 ? 3 : 4}">` +
      dealPairs(pairs)
        .map(v => `<button class="mg-btn mg-flip" type="button" data-v="${v}"><span class="mg-flipin"><span class="mg-back"><span class="mg-emblem">${icon(MEMORY_BACKS[back])}</span></span><span class="mg-face">${pics[v].html}</span></span></button>`)
        .join('') +
      '</div>',
  );
  let open: HTMLButtonElement[] = [], found = 0, misses = 0, closing = 0;
  const shut = (): void => {
    clearTimeout(closing);
    for (const b of open) b.classList.remove('open');
    open = [];
  };
  for (const b of buttons())
    b.addEventListener('click', () => {
      if (s.busy || b.classList.contains('open')) return;
      // er liggen nog twee verschillende open: die gaan eerst dicht
      if (open.length === 2) shut();
      b.classList.add('open');
      open.push(b);
      if (open.length < 2) return;
      const [first, second] = open;
      if (first.dataset.v !== second.dataset.v) {
        misses++;
        closing = window.setTimeout(() => {
          if (session === s) shut();
        }, MEMORY_PEEK);
        return;
      }
      for (const card of open) {
        card.classList.add('ok');
        card.disabled = true;
      }
      open = [];
      found++;
      if (found < pairs) return sfx('place', { volume: 0.6 });
      s.clean = memoryClean(misses, pairs);
      roundDone(s);
    });
}

// ------------------------------------------------------------ wat hoort er niet bij
/**
 * Vier plaatjes: drie horen bij elkaar, één niet. Elke vraag op een andere manier (zie oddLook): drie keer hetzelfde en
 * één heel ander ding, vier keer hetzelfde met één in een andere kleur of één op zijn kop (die draait weer om als je
 * hem vindt), of drie uit één groep en één uit een andere groep. Op een rij of in een vierkantje van twee bij twee.
 */
function oddRound(s: Session): void {
  const look = oddLook(s.step, s.looks.at(-1));
  s.looks.push(look);
  let items: string[], odd: number;
  if (look === 'colour' || look === 'turn') {
    const pool = look === 'colour' ? ODD_COLOURS.map(thingPic) : [...ODD_FAMILIES.flat(2).map(thingPic), ...s.park.map(beastPic)];
    const fresh = pool.filter(p => !s.seen.has(p.id));
    const p = pick(fresh.length ? fresh : pool);
    s.seen.add(p.id);
    odd = rnd(4);
    // een andere kleur: het plaatje een flink stuk de kleurencirkel rond
    const other = look === 'colour' ? `<span class="mg-tint" style="--hue:${110 + rnd(140)}deg">${p.html}</span>` : `<span class="mg-upside">${p.html}</span>`;
    items = [0, 1, 2, 3].map(i => (i === odd ? other : p.html));
  } else {
    const families: Pic[][][] = [...ODD_FAMILIES.map(family => family.map(group => group.map(thingPic))), [s.park.map(beastPic)]];
    const q = makeOdd(families, look === 'same');
    if (!q) return sumRound(s);
    items = q.items.map(p => p.html);
    odd = q.odd;
  }
  choose(s, t('mini.odd'), '', items.map((html, i) => ({ html, right: i === odd, cls: 'mg-one' })), Math.random() < 0.5 ? 'mg-quad' : 'mg-fit');
}

// ------------------------------------------------------------ wat komt er daarna
/** Rijtje in maten: hoe groot het plaatje is (als deel van het vakje) voor 0, 1 en 2: klein, groot, en middel. */
const PATTERN_SIZES = [0.38, 0.84, 0.6];
/**
 * Een rijtje dat steeds herhaalt, met een leeg vakje aan het eind: wat komt daar? Elke vraag anders (zie patternLook):
 * met plaatjes, met gekleurde kralen aan een touwtje, of met één plaatje in een kleine en een grote maat. Het rijtje is
 * ook niet altijd even lang (zie makePattern).
 */
function patternRound(s: Session): void {
  const look = patternLook(s.step, s.looks.at(-1));
  s.looks.push(look);
  const q = makePattern(s.step, Math.random, window.innerWidth < 440 ? 6 : 7);
  let face: (k: number) => string;
  if (look === 'beads') {
    const colors = beadColors().map(i => BEADS[i]);
    face = k => `<i class="mg-ball" style="--c:${colors[k].color};--d:${colors[k].shade}"></i>`;
  } else if (look === 'sizes') {
    const pic = freshPic(s).html;
    face = k => `<span class="mg-size" style="--k:${PATTERN_SIZES[k]}">${pic}</span>`;
  } else {
    const pics = picsFor(s, 3);
    face = k => pics[k].html;
  }
  choose(
    s, t('mini.pattern'),
    `<div class="mg-beads${look === 'beads' ? ' mg-string' : ''}" style="--n:${q.shown.length + 1}">` +
      `${q.shown.map(k => `<span class="mg-bead">${face(k)}</span>`).join('')}<span class="mg-bead mg-next"><b>?</b></span></div>`,
    shuffle([0, 1, 2]).map(k => ({ html: face(k), right: k === q.answer, cls: `mg-one mg-pick-${look}` })),
    '',
    {
      right: () => {
        const next = part('mg-next');
        next.classList.add('ok');
        next.innerHTML = face(q.answer);
      },
    },
  );
}

// ------------------------------------------------------------ vragen over dieren
/** Het dier waar deze vraag over gaat: uit het park als het kan, en niet een dier dat al geweest is. Null: er is geen plaatje. */
function askBeast(s: Session, clear: readonly SpeciesId[]): SpeciesId | null {
  const pool = askPool(s.park, clear, s.rounds).filter(hasPicture);
  return pool.length ? freshOf(pool, s.seen) : null;
}

/**
 * Van welk dier is deze schaduw? Om en om: een grote schaduw met drie dieren eronder, of een dier met drie schaduwen.
 * Alleen dieren met een vorm die je herkent (zie SHADOW_CLEAR). Na het goede antwoord krijgt de schaduw zijn kleur terug.
 */
function shadowRound(s: Session): void {
  const answer = askBeast(s, SHADOW_CLEAR);
  if (!answer) return sumRound(s);
  const turned = s.round % 2 === 1;
  choose(s, t(turned ? 'mini.shadow.pick' : 'mini.shadow'), `<div class="mg-word${turned ? '' : ' mg-dark'}">${speciesIcon(answer)}</div>`, beastTiles(shadowChoices(answer, s.park), answer, turned));
}

/** Wat eet dit dier? Het dier groot, met drie soorten voer eronder (het goede staat in SPECIES). */
function eatRound(s: Session): void {
  const answer = askBeast(s, EAT_CLEAR);
  if (!answer) return sumRound(s);
  choose(s, t('mini.eat'), `<div class="mg-word">${speciesIcon(answer)}</div>`, eatChoices(answer).map(food => ({ html: icon(food), right: food === SPECIES[answer].food, cls: 'mg-one' })));
}

/** Wie slaapt hier? Een slaapplek groot, met drie dieren eronder. Elke vraag een andere slaapplek. */
function bedRound(s: Session): void {
  const pool = askPool(s.park, Object.keys(SPECIES) as SpeciesId[], Math.max(6, s.rounds)).filter(hasPicture);
  if (!pool.length) return sumRound(s);
  const fresh = pool.filter(sp => !s.seen.has(SPECIES[sp].bed));
  const answer = pick(fresh.length ? fresh : pool), bed = SPECIES[answer].bed;
  s.seen.add(bed);
  choose(s, t('mini.bed'), `<div class="mg-word mg-night">${icon(bed)}</div>`, beastTiles(bedChoices(answer, s.park).filter(hasPicture), answer));
}

/**
 * Welk dier maakt dit geluid? Een grote knop met een luidspreker (het geluid klinkt ook vanzelf één keer) en drie
 * dieren. Tik je een verkeerd dier aan, dan hoor je hoe dat dier klinkt.
 */
function soundRound(s: Session): void {
  const play = s.opts.sound;
  const answer = play ? askBeast(s, SOUND_CLEAR) : null;
  if (!play || !answer) return shadowRound(s);
  const options = soundChoices(answer, s.park).filter(hasPicture);
  choose(
    s, t('mini.sound'), `<button class="mg-clue mg-sound mg-loud" type="button" aria-label="${t('mini.guess.sound')}">${icon('sound_on')}</button>`, beastTiles(options, answer), '',
    { wrong: i => play(options[i]) },
  );
  root!.querySelector('.mg-sound')?.addEventListener('click', () => play(answer));
  // het geluid klinkt meteen één keer, na de uitleg
  later(s, 1600, () => play(answer));
}

// ------------------------------------------------------------ raden
/** Een pootafdruk, om de poten te tellen. */
const PAW =
  '<svg class="mg-paw" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="6.5" ry="5.5" fill="#8a5a3c"/>' +
  '<g fill="#8a5a3c"><circle cx="4.5" cy="9" r="2.6"/><circle cx="9.5" cy="5" r="2.6"/><circle cx="14.5" cy="5" r="2.6"/><circle cx="19.5" cy="9" r="2.6"/></g></svg>';

/**
 * Welk dier vindt deze gast het leukst? Bovenaan drie hints: de kleuren van het dier, hoeveel poten het heeft en een
 * knop met zijn geluid. Daaronder drie dieren uit het park. Fout: de tegel schudt en je hoort 'nee, probeer nog eens'.
 * Wie het goede dier vindt, heeft het geraden, ook na een fout.
 */
function guessRound(s: Session): void {
  const g = s.opts.guess;
  if (!g) return sumRound(s);
  const colors = `<span class="mg-clue mg-swatch">${g.colors.map(c => `<i style="background:${c}"></i>`).join('')}</span>`;
  const legs = `<span class="mg-clue mg-legs"><b>${g.legs}</b><span class="mg-feet">${g.legs ? PAW.repeat(g.legs) : icon('fish')}</span></span>`;
  const sound = g.sound ? `<button class="mg-clue mg-sound" type="button" aria-label="${t('mini.guess.sound')}">${icon('sound_on')}</button>` : '';
  show(
    t('mini.guess'),
    `<div class="mg-row mg-clues">${colors}${legs}${sound}</div>` +
      `<div class="mg-row">${g.options.map(sp => `<button class="mg-btn mg-animal" type="button" data-v="${sp}">${speciesIcon(sp)}</button>`).join('')}</div>`,
  );
  root!.querySelector('.mg-sound')?.addEventListener('click', () => g.sound?.());
  // het geluid klinkt meteen één keer, na de uitleg
  later(s, 1600, () => g.sound?.());
  for (const btn of buttons())
    btn.addEventListener('click', () => {
      if (s.busy) return;
      if (btn.dataset.v === g.answer) {
        btn.classList.add('ok');
        s.clean = true;
        roundDone(s);
      } else {
        btn.disabled = true;
        miss(s, btn, 'no');
        // een zachte 'nee': elke keer opnieuw te horen
        part('mg-title').textContent = t('mini.guess.no');
        spoken = '';
        tell(t('mini.guess.no'));
      }
    });
}

// ------------------------------------------------------------ de kassa
/** Wat een gast koopt: iets uit het park dat je meteen herkent. */
const PAY_THINGS: IconId[] = ['icecream', 'lolly', 'balloon_red', 'juice', 'fries', 'hotdog', 'hat_party', 'cake'];

/**
 * Betalen: bovenaan wat de gast koopt met het prijskaartje (het getal en zoveel muntjes). Tik op de munt: hij valt in het
 * bakje en het bakje telt mee. Te veel past niet (de munt stuitert terug); een munt in het bakje aantikken haalt hem
 * eruit. Precies genoeg: klaar. Bij de laatste vraag is er ook een grote munt die twee telt.
 */
function payRound(s: Session): void {
  const { price, twos } = unseen(() => makePrice(s.step), q => `p${q.price}${q.twos}`, s.seen);
  const fresh = PAY_THINGS.filter(k => !s.seen.has(k));
  const goods = pick(fresh.length ? fresh : PAY_THINGS);
  s.seen.add(goods);
  const coin = icon('coin');
  show(
    t(twos ? 'mini.pay.two' : 'mini.pay'),
    `<div class="mg-shop"><span class="mg-goods">${icon(goods)}</span><span class="mg-tag"><b>${price}</b>${pile(coin, price, 's')}</span></div>` +
      `<div class="mg-dish"><span class="mg-paid"></span><b class="mg-total">0</b></div>` +
      `<div class="mg-row"><button class="mg-btn mg-coin" type="button" data-v="1">${coin}</button>` +
      (twos ? `<button class="mg-btn mg-coin two" type="button" data-v="2">${coin}<b>2</b></button>` : '') +
      '</div>',
  );
  let paid = 0;
  const dish = part('mg-paid'), sum = part('mg-total'), tray = part('mg-dish');
  const count = (): void => {
    sum.textContent = String(paid);
    sum.classList.toggle('ok', paid === price);
  };
  for (const b of buttons())
    b.addEventListener('click', () => {
      if (s.busy) return;
      const v = Number(b.dataset.v);
      if (!coinFits(paid, v, price)) {
        miss(s, b, 'oops');
        tray.classList.remove('full');
        void tray.offsetWidth;
        tray.classList.add('full');
        return;
      }
      paid += v;
      const c = document.createElement('i');
      c.className = `mg-paidcoin${v === 2 ? ' two' : ''}`;
      c.dataset.v = String(v);
      c.innerHTML = v === 2 ? `${coin}<b>2</b>` : coin;
      dish.append(c);
      count();
      sfx('coin', { volume: 0.5, rate: 1 + paid * 0.05, every: 0.03 });
      if (paid === price) roundDone(s);
    });
  // een munt uit het bakje terugpakken
  dish.addEventListener('click', e => {
    const c = (e.target as Element).closest<HTMLElement>('.mg-paidcoin');
    if (!c || s.busy) return;
    paid -= Number(c.dataset.v);
    c.remove();
    count();
    sfx('place', { volume: 0.4, rate: 0.8 });
  });
}

// ------------------------------------------------------------ ijsjes stapelen
/** Een ijsje: de horen met de bolletjes erop (van onder naar boven). `slots`: zoveel plekjes, de lege als stippellijn. */
function coneHtml(scoops: number[], slots: number, cls = ''): string {
  let balls = '';
  for (let i = 0; i < slots; i++) {
    const f = FLAVORS[scoops[i]];
    balls += f ? `<i style="--c:${f.color};--d:${f.shade}"></i>` : '<i class="empty"></i>';
  }
  return `<span class="mg-cone ${cls}"><span class="mg-balls">${balls}</span><span class="mg-wafer"></span></span>`;
}

/**
 * IJsjes: links het plaatje van het ijsje dat het kind wil, rechts een lege horen. Tik de bakken in de goede volgorde
 * aan (van onder naar boven): het bolletje springt op de horen. De verkeerde bak schudt, en het bolletje dat je zoekt
 * op het plaatje knippert even.
 */
function scoopsRound(s: Session): void {
  const { order, tubs } = unseen(() => makeScoops(s.step), q => `i${q.order.join('')}`, s.seen);
  show(
    t('mini.scoops'),
    `<div class="mg-ices"><span class="mg-order">${coneHtml(order, order.length, 'small')}</span>${ARROW_SVG}<span class="mg-build">${coneHtml([], order.length)}</span></div>` +
      `<div class="mg-row">${tubs.map(k => `<button class="mg-btn mg-tub" type="button" data-v="${k}" style="--c:${FLAVORS[k].color};--d:${FLAVORS[k].shade}"><i></i><span></span></button>`).join('')}</div>`,
  );
  let pos = 0;
  const want = (): HTMLElement => root!.querySelectorAll<HTMLElement>('.mg-order .mg-balls i')[pos];
  for (const b of buttons())
    b.addEventListener('click', () => {
      if (s.busy) return;
      if (Number(b.dataset.v) !== order[pos]) {
        miss(s, b, 'oops');
        const w = want();
        w.classList.remove('look');
        void w.offsetWidth;
        w.classList.add('look');
        return;
      }
      const slot = root!.querySelectorAll<HTMLElement>('.mg-build .mg-balls i')[pos];
      slot.className = 'drop';
      slot.style.setProperty('--c', FLAVORS[order[pos]].color);
      slot.style.setProperty('--d', FLAVORS[order[pos]].shade);
      pos++;
      sfx('place', { volume: 0.6, rate: 1 + pos * 0.1 });
      if (pos === order.length) roundDone(s);
    });
}

// ------------------------------------------------------------ kaartjes knippen
const SHAPES: Record<string, string> = {
  heart: '<path d="M31 33 C20 26 16 20 20 15.5 C23 12 28 13 31 17 C34 13 39 12 42 15.5 C46 20 42 26 31 33Z" fill="#fff"/>',
  star: '<path d="M31 11 L34.5 19.5 L43.5 20 L36.5 25.8 L39 34.5 L31 29.6 L23 34.5 L25.5 25.8 L18.5 20 L27.5 19.5Z" fill="#fff"/>',
  circle: '<circle cx="31" cy="23" r="10" fill="#fff"/>',
  triangle: '<path d="M31 12 L42 33 L20 33Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>',
};
const SKINS = ['#f6cfa6', '#e8b88a', '#c68e5f', '#8d5a3b'];
const HAIRS = ['#7a4a22', '#2f2a26', '#e8c25a', '#c8552f', '#b9bcc2'];
/**
 * Een gast in de rij: steeds een ander hoofd (huid, haar, kapsel). De trui is bij iedereen licht: zo heeft alleen het
 * kaartje een kleur, en daar gaat de vraag over.
 */
function passenger(i: number): string {
  const skin = SKINS[(i * 3) % SKINS.length], hair = HAIRS[(i * 2 + 1) % HAIRS.length], style = (i * 3 + 1) % 4;
  const top =
    style === 0
      ? `<path d="M12.5 17 Q12 4.5 24 4.5 Q36 4.5 35.5 17 Q30 10.5 24 11 Q18 10.5 12.5 17Z" fill="${hair}"/>` // kort
      : style === 1
        ? `<path d="M11.5 27 Q8.5 5 24 4.5 Q39.5 5 36.5 27 L33.6 27 Q35.5 13 24 11.5 Q12.5 13 14.4 27Z" fill="${hair}"/>` // lang
        : style === 2
          ? `<circle cx="10.5" cy="12.5" r="4.4" fill="${hair}"/><circle cx="37.5" cy="12.5" r="4.4" fill="${hair}"/><path d="M12.5 16.5 Q12.5 5 24 5 Q35.5 5 35.5 16.5 Q24 9.5 12.5 16.5Z" fill="${hair}"/>` // twee knotjes
          : `<path d="M12.6 15.5 Q13 5 24 5 Q35 5 35.4 15.5 Q31 9.6 27 12.4 Q21 8.4 12.6 15.5Z" fill="${hair}"/><path d="M22 6 Q25 0.5 29.5 3" fill="none" stroke="${hair}" stroke-width="3" stroke-linecap="round"/>`; // een kuif
  return (
    '<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">' +
    '<path d="M6 46 Q6 30 24 30 Q42 30 42 46Z" fill="#eef1f4" stroke="#cfd6dd" stroke-width="1.6"/>' +
    `<circle cx="24" cy="18" r="11.5" fill="${skin}"/>${top}` +
    '<circle cx="19.8" cy="19.4" r="1.7" fill="#3a2a1a"/><circle cx="28.2" cy="19.4" r="1.7" fill="#3a2a1a"/><path d="M20 24 Q24 27.5 28 24" fill="none" stroke="#3a2a1a" stroke-width="1.8" stroke-linecap="round"/></svg>'
  );
}
/** Het schaartje dat een goed kaartje knipt: twee bladen en twee rode ogen. */
const SNIP_SVG =
  '<svg viewBox="0 0 48 48" aria-hidden="true"><g class="mg-blade"><path d="M22 26 L37 4 Q40 9 28.5 27.5Z" fill="#cfd6dd" stroke="#8a929b" stroke-width="1.6" stroke-linejoin="round"/><circle cx="17" cy="36" r="6.5" fill="none" stroke="#e0584f" stroke-width="4"/></g>' +
  '<g class="mg-blade two"><path d="M26 26 L11 4 Q8 9 19.5 27.5Z" fill="#e3e8ee" stroke="#8a929b" stroke-width="1.6" stroke-linejoin="round"/><circle cx="31" cy="36" r="6.5" fill="none" stroke="#e0584f" stroke-width="4"/></g>' +
  '<circle cx="24" cy="26.5" r="2" fill="#5d646c"/></svg>';
/** Een kaartje: de kleur met een eigen vorm erop, en rechts het stukje dat eraf geknipt wordt. */
function ticketSvg(k: number): string {
  const c = TICKETS[k];
  return (
    '<svg class="mg-ticket" viewBox="0 0 80 46" aria-hidden="true">' +
    `<path d="M5 3 H75 a2 2 0 0 1 2 2 V17 a6 6 0 0 0 0 12 V41 a2 2 0 0 1 -2 2 H5 a2 2 0 0 1 -2 -2 V29 a6 6 0 0 0 0 -12 V5 a2 2 0 0 1 2 -2Z" fill="${c.color}" stroke="${c.shade}" stroke-width="3"/>` +
    `<path d="M58 6 V40" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 3" opacity=".8"/>${SHAPES[c.shape]}<circle cx="68" cy="23" r="3.5" fill="#fff" opacity=".7"/></svg>`
  );
}

/**
 * Kaartjes knippen: bovenaan de attractie met het kaartje dat erbij hoort. Daaronder een rij gasten met hun kaartje.
 * Tik op een goed kaartje: knip, er gaat een stukje af en de gast mag erin. Een kaartje van een andere kleur schudt.
 */
function ticketsRound(s: Session): void {
  const { want, row } = unseen(() => makeTickets(s.step), q => `t${q.want}${q.row.join('')}`, s.seen);
  const ride = pick<IconId>(['carousel', 'ferris', 'coaster', 'swinger', 'flume', 'train']);
  show(
    t('mini.tickets'),
    `<div class="mg-gate"><span class="mg-ride">${icon(ride)}</span><span class="mg-want">${ticketSvg(want)}</span></div>` +
      `<div class="mg-row mg-queue">${row.map((k, i) => `<button class="mg-btn mg-pass" type="button" data-i="${i}">${passenger(i + s.round * 3)}${ticketSvg(k)}</button>`).join('')}</div>`,
  );
  let left = row.filter(k => k === want).length;
  for (const b of buttons())
    b.addEventListener('click', () => {
      if (s.busy || b.classList.contains('cut')) return;
      if (row[Number(b.dataset.i)] !== want) {
        b.disabled = true;
        return miss(s, b, 'no');
      }
      // knip: het schaartje hapt, het stukje valt eraf en de gast huppelt blij
      b.classList.add('cut');
      b.insertAdjacentHTML('beforeend', `<span class="mg-snip">${SNIP_SVG}</span><i class="mg-stub" style="--c:${TICKETS[want].color};--d:${TICKETS[want].shade}"></i>`);
      b.disabled = true;
      left--;
      sfx('place', { volume: 0.6, rate: 1.4 });
      if (!left) roundDone(s);
    });
}

// ------------------------------------------------------------ afval sorteren
/** Het afval, getekend: elk ding met een lichte en een donkere kant, zodat het vorm heeft. */
const WASTE_SVG: Record<string, string> = {
  // een opgevouwen krant, een beetje scheef, met een kop, een foto en regels
  newspaper:
    '<g transform="rotate(-6 24 24)"><rect x="10" y="12.5" width="32" height="27" rx="2" fill="#cfd2cd"/><rect x="7" y="9" width="32" height="27.5" rx="2" fill="#fbfaf5" stroke="#9aa0a6" stroke-width="2"/>' +
    '<rect x="10.5" y="12" width="25" height="4.6" rx="1" fill="#3f4d5c"/><rect x="10.5" y="19" width="11.5" height="9.5" rx="1" fill="#9fc3e8"/><path d="M10.5 28.5 l4 -4.4 l2.6 2.4 l1.8 -1.6 l3.1 3.6Z" fill="#6da35a"/><circle cx="19" cy="21.6" r="1.4" fill="#ffd23f"/>' +
    '<path d="M25 20 H35.5 M25 23.5 H35.5 M25 27 H35.5 M10.5 31.4 H35.5 M10.5 34 H29" stroke="#9aa0a6" stroke-width="1.8" stroke-linecap="round"/></g>',
  // een open kartonnen doos met twee flappen
  box:
    '<path d="M7 19 L24 13 L41 19 V37 L24 43 L7 37Z" fill="#d9a96f"/><path d="M24 25 L41 19 V37 L24 43Z" fill="#bf8b4f"/><path d="M7 19 L24 25 L41 19 L24 13Z" fill="#8c6235"/>' +
    '<path d="M7 19 L2.5 12.5 L18 7.5 L24 13Z" fill="#e8c08a" stroke="#a87a43" stroke-width="1.8" stroke-linejoin="round"/><path d="M41 19 L45.5 12.5 L30 7.5 L24 13Z" fill="#ddb077" stroke="#a87a43" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M7 19 L24 13 L41 19 V37 L24 43 L7 37Z M7 19 L24 25 L41 19 M24 25 V43" fill="none" stroke="#a87a43" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M12.5 26 l7 2.5 v5.5 l-7 -2.5Z" fill="#f6efe0"/><path d="M31 27.6 l5.5 -2 M31 31.6 l5.5 -2" stroke="#9c7140" stroke-width="1.6" stroke-linecap="round"/>',
  // een papieren tas met een hengsel en een donkere zijkant
  paperbag:
    '<path d="M17 15.5 C17 3.5 31 3.5 31 15.5" fill="none" stroke="#8c6a3d" stroke-width="2.6" stroke-linecap="round"/><path d="M11 15 H37 L39 43 H9Z" fill="#dfbb8b"/><path d="M30 15 H37 L39 43 H32.5Z" fill="#c59b66"/>' +
    '<path d="M11 15 L14.5 9.5 H33.5 L37 15Z" fill="#c9a06a"/><path d="M11 15 H37 L39 43 H9Z M11 15 L14.5 9.5 H33.5 L37 15" fill="none" stroke="#a8814f" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M14.5 23 l7.5 5 M13.5 35 l5 -3 M25 36.5 l4.5 2.5" stroke="#b8905a" stroke-width="1.8" stroke-linecap="round"/>',
  // een plastic fles, schuin, met een dop, een etiket en een glans
  bottle:
    '<g transform="rotate(14 24 24)"><rect x="20" y="2.5" width="8" height="5.8" rx="1.6" fill="#3d8be0"/><rect x="19" y="8" width="10" height="3.2" rx="1.2" fill="#a9d2f2"/>' +
    '<path d="M20 11 H28 C28 15 34 16 34 22 V41 a3 3 0 0 1 -3 3 H17 a3 3 0 0 1 -3 -3 V22 C14 16 20 15 20 11Z" fill="#dbeefc" stroke="#79b4e6" stroke-width="2"/>' +
    '<rect x="14" y="23" width="20" height="10.5" fill="#4aa3e8"/><path d="M14 23 H34 M14 33.5 H34" stroke="#2f7fc4" stroke-width="1.4"/><circle cx="24" cy="28.2" r="3.1" fill="#fff"/>' +
    '<path d="M17.4 15 C16.4 17.5 16.6 19 16.6 20.5 M17 37 V41" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/><path d="M14.8 38 H33.2" stroke="#79b4e6" stroke-width="1.4"/></g>',
  // een chipszak met gekartelde randen, een chipje erop en een glimmende vouw
  crisps:
    '<path d="M11 9 H37 L35.5 14 C38.5 22 38.5 30 35.5 36 L37 41 H11 L12.5 36 C9.5 30 9.5 22 12.5 14Z" fill="#e8574c"/><path d="M30 14 C33 22 33 30 30 36 H35.5 C38.5 30 38.5 22 35.5 14Z" fill="#cf463c"/>' +
    '<path d="M11 9 H37 L35.5 14 H12.5Z M12.5 36 H35.5 L37 41 H11Z" fill="#c23a31"/><path d="M15 9.5 v4 M19.5 9.5 v4 M24 9.5 v4 M28.5 9.5 v4 M33 9.5 v4 M15 36.5 v4 M19.5 36.5 v4 M24 36.5 v4 M28.5 36.5 v4 M33 36.5 v4" stroke="#ef7a70" stroke-width="1.4" stroke-linecap="round"/>' +
    '<ellipse cx="23" cy="25" rx="8.5" ry="7.5" fill="#ffd23f"/><path d="M17.6 25.4 q2.7 -4.2 5.4 0 t5.4 0" fill="none" stroke="#e59a1f" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M14.6 17 C13.6 21 13.6 26 14.3 30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55" fill="none"/>',
  // een kartonnen beker met een bolle deksel, een oranje band en een rietje
  cup:
    '<path d="M27 12 L31 1.5" stroke="#e0584f" stroke-width="3.2" stroke-linecap="round"/><path d="M13 15 H35 L32 43 a2 2 0 0 1 -2 1.6 H18 a2 2 0 0 1 -2 -1.6Z" fill="#fff" stroke="#9aa0a6" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M14.2 23 H33.8 L32.6 34 H15.4Z" fill="#f08a2c"/><circle cx="24" cy="28.5" r="3.6" fill="#fff"/><path d="M29 16 H34 L31.3 42.5 H27.6Z" fill="#9aa0a6" opacity=".18"/>' +
    '<path d="M12 15 Q12 8.5 24 8.5 Q36 8.5 36 15Z" fill="#eef2f5" stroke="#9aa0a6" stroke-width="2" stroke-linejoin="round"/><rect x="10" y="13.5" width="28" height="4" rx="2" fill="#dfe4e8" stroke="#9aa0a6" stroke-width="1.6"/>',
  // een klokhuis: boven en onder nog rood, in het midden afgekloven, met pitjes, een steeltje en een blaadje
  apple:
    '<path d="M24 9 Q24 4 27.5 2" fill="none" stroke="#7a5230" stroke-width="2.6" stroke-linecap="round"/><path d="M27 6.5 Q33 3 35 8 Q30 11 27 6.5Z" fill="#6cc04a"/>' +
    '<path d="M14.5 13 C14.5 6.5 33.5 6.5 33.5 13 C33.5 17 28.5 18.5 28 23 V27 C28.5 31.5 34 33 34 38 C34 44.5 14 44.5 14 38 C14 33 19.5 31.5 20 27 V23 C19.5 18.5 14.5 17 14.5 13Z" fill="#fdf3d3" stroke="#dcc58d" stroke-width="1.8"/>' +
    '<path d="M14.5 13 C14.5 6.5 33.5 6.5 33.5 13 C33.5 15 31.5 16.2 30 17.4 C26 15.6 22 15.6 18 17.4 C16.5 16.2 14.5 15 14.5 13Z" fill="#e0584f"/>' +
    '<path d="M14 38 C14 44.5 34 44.5 34 38 C34 36 32.5 34.8 31 33.6 C26.5 35.6 21.5 35.6 17 33.6 C15.5 34.8 14 36 14 38Z" fill="#e0584f"/>' +
    '<ellipse cx="22.4" cy="25" rx="1.2" ry="2" fill="#6b4a2a"/><ellipse cx="25.8" cy="25.6" rx="1.2" ry="2" fill="#6b4a2a"/><path d="M18 10.6 Q20 8.7 23 8.7" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".6"/>',
  // een bananenschil: drie slippen die openvallen, met bruine vlekjes
  banana:
    '<path d="M21 17 C14 22 8 30 4.5 40 C12.5 37.5 19 31 23 22Z" fill="#ffd23f" stroke="#c9a020" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 17 C34 22 40 30 43.5 40 C35.5 37.5 29 31 25 22Z" fill="#f6c52c" stroke="#c9a020" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M21 18 C20 28 21.5 37 24 45 C26.5 37 28 28 27 18Z" fill="#fff0a6" stroke="#c9a020" stroke-width="1.8" stroke-linejoin="round"/><path d="M21.5 9 h5 l1 9.5 h-7Z" fill="#f2cf35" stroke="#c9a020" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<rect x="22.2" y="4" width="3.6" height="6" rx="1" fill="#6b4a2a"/><circle cx="11" cy="33" r="1.4" fill="#a8791e"/><circle cx="36" cy="31.5" r="1.3" fill="#a8791e"/><circle cx="16.5" cy="27" r="1" fill="#a8791e"/><circle cx="31" cy="26" r="1" fill="#a8791e"/>',
  // een wortel met loof, een lichte kant en ribbeltjes
  carrot:
    '<path d="M23.5 15 C21 9.5 17 6 13.5 5 M24.5 15 C25.6 9 25.6 5 24.6 1.5 M25.6 15 C29.5 9.5 33.5 7.6 36.8 7.6" stroke="#5aa83a" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M17 18 C17 13.5 31 13.5 31 18 C31 24 26.5 37 23.5 44 C22.8 45.6 21.2 45.6 20.8 44 C18.5 35.5 17 24 17 18Z" fill="#f08a2c" stroke="#c8681b" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M26 16.5 C28 16.8 29.3 17.3 29.3 18.3 C29.3 23 26.5 32 24 39" fill="none" stroke="#d9741c" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M19.5 24 h4 M20.3 30 h3.2 M21.2 36 h2.2" stroke="#c8681b" stroke-width="1.8" stroke-linecap="round"/><path d="M20 18.5 C19.6 21 19.8 24 20.3 27" stroke="#ffb866" stroke-width="2" stroke-linecap="round" fill="none"/>',
};
const wasteSvg = (k: string): string => `<svg class="mg-waste" viewBox="0 0 48 48" aria-hidden="true">${WASTE_SVG[k]}</svg>`;
/** Elke bak met zijn kleur (licht, donker en de binnenkant) en een plaatje van wat erin hoort. */
const BIN_LOOK: Record<Bin, { color: string; shade: string; dark: string; show: string }> = {
  paper: { color: '#4a90e2', shade: '#2f6fb8', dark: '#1f4f88', show: 'newspaper' },
  plastic: { color: '#f08a2c', shade: '#c8681b', dark: '#8f4a12', show: 'bottle' },
  green: { color: '#6cc04a', shade: '#4f9a35', dark: '#346b22', show: 'apple' },
};
/** Een rolcontainer: een wiel, een klep die aan de linkerkant scharniert (en opengaat als er iets in valt) en een rond plaatje op de voorkant. */
function binSvg(bin: Bin): string {
  const b = BIN_LOOK[bin];
  return (
    '<svg class="mg-bin" viewBox="0 0 64 76" aria-hidden="true">' +
    '<circle cx="17" cy="68" r="6.4" fill="#3a3f47"/><circle cx="17" cy="68" r="2.5" fill="#9aa0a6"/>' +
    `<path d="M9 18 H55 L54 26 H10Z" fill="${b.dark}"/>` +
    `<path d="M10 22 H54 L50.5 66.5 a3.5 3.5 0 0 1 -3.5 3.2 H17 a3.5 3.5 0 0 1 -3.5 -3.2Z" fill="${b.color}" stroke="${b.shade}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M45 24 H52.4 L49.2 66 a2 2 0 0 1 -2 1.9 H42.5Z" fill="${b.shade}" opacity=".4"/><path d="M16 28 L18.2 63" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>` +
    `<g class="mg-lid"><rect x="24" y="3.5" width="16" height="8" rx="3.2" fill="none" stroke="${b.shade}" stroke-width="3"/><path d="M5 12.5 Q5 9.5 8 9.5 H56 Q59 9.5 59 12.5 V19.5 a2.5 2.5 0 0 1 -2.5 2.5 H7.5 A2.5 2.5 0 0 1 5 19.5Z" fill="${b.shade}"/>` +
    '<rect x="8.5" y="11.5" width="47" height="3" rx="1.5" fill="#fff" opacity=".28"/></g>' +
    `<circle cx="32" cy="46" r="15.5" fill="#fff"/><svg x="18.5" y="32.5" width="27" height="27" viewBox="0 0 48 48">${WASTE_SVG[b.show]}</svg></svg>`
  );
}

/**
 * Een paar dingen na elkaar, met een paar knoppen om uit te kiezen (afval sorteren, warm of koud). Bovenaan steeds één
 * ding groot; tik op de goede knop en het vliegt die kant op. Een verkeerde knop schudt. Alles weg: de vraag is klaar.
 */
function oneByOne(s: Session, title: string, items: { html: string; answer: number }[], options: { html: string; cls?: string }[], rowCls: string): void {
  show(
    title,
    `<div class="mg-up"><span class="mg-item"></span><span class="mg-left"></span></div>` +
      `<div class="mg-row ${rowCls}">${options.map((o, i) => `<button class="mg-btn ${o.cls ?? ''}" type="button" data-i="${i}">${o.html}<span class="mg-got"></span></button>`).join('')}</div>`,
  );
  let pos = 0;
  const item = part('mg-item'), left = part('mg-left');
  const next = (): void => {
    // een knop die net fout was, is bij het volgende ding weer gewoon
    for (const b of buttons()) b.classList.remove('no');
    item.className = 'mg-item';
    item.innerHTML = items[pos].html;
    left.innerHTML = items.slice(pos + 1).map(it => `<i>${it.html}</i>`).join('');
  };
  next();
  for (const b of buttons())
    b.addEventListener('click', () => {
      if (s.busy || item.classList.contains('fly')) return;
      const i = Number(b.dataset.i);
      if (i !== items[pos].answer) return miss(s, b, 'no');
      // het ding vliegt naar de knop, en komt er klein onder te liggen
      const from = item.getBoundingClientRect(), to = b.getBoundingClientRect();
      item.style.setProperty('--dx', `${to.left + to.width / 2 - (from.left + from.width / 2)}px`);
      item.style.setProperty('--dy', `${to.top + to.height / 2 - (from.top + from.height / 2)}px`);
      item.classList.add('fly');
      b.classList.remove('gulp');
      void b.offsetWidth;
      b.classList.add('gulp');
      b.querySelector('.mg-got')!.insertAdjacentHTML('beforeend', `<i>${items[pos].html}</i>`);
      sfx('place', { volume: 0.6, rate: 1 + pos * 0.08 });
      pos++;
      if (pos === items.length) return roundDone(s);
      later(s, 380, next);
    });
}

/** Afval sorteren: steeds één ding, en drie bakken met een plaatje erop. Tik op de bak waar het in hoort. */
function sortRound(s: Session): void {
  const items = makeWaste(s.step);
  oneByOne(s, t('mini.sort'), items.map(k => ({ html: wasteSvg(k), answer: BINS.indexOf(WASTE[k]) })), BINS.map(bin => ({ html: binSvg(bin), cls: 'mg-binbtn' })), 'mg-bins');
}

// ------------------------------------------------------------ warm of koud
/** Warm of koud: steeds één dier, en twee knoppen: de warmtelamp en het ijsblok. Tik op wat dit dier wil. */
function climateRound(s: Session): void {
  const pool = CLIMATE_CLEAR.filter(hasPicture);
  const list = makeClimate(s.step, pool, s.seen);
  if (!list.length) return eatRound(s);
  oneByOne(
    s, t('mini.climate'), list.map(sp => ({ html: speciesIcon(sp), answer: CLIMATE[sp] === 'lamp' ? 0 : 1 })),
    [{ html: icon('lamp'), cls: 'mg-warm' }, { html: icon('icebox'), cls: 'mg-cold' }], 'mg-temps',
  );
}

// ------------------------------------------------------------ aquarium poetsen
/**
 * Het aquarium poetsen: een bak met water, zand, koraal en vissen die rondzwemmen. Op het glas zitten groene plekken
 * alg: veeg ze weg met je vinger (het doekje gaat mee). In het water drijft afval: tik erop en het netje vist het eruit.
 * Alles schoon: de vissen springen blij op. Fout gaan kan niet.
 */
/** Op de bodem van het aquarium: drie wieren met blaadjes die meedeinen, een roze koraal met ronde toppen en een steen. */
const WEED_SVG =
  '<svg viewBox="0 0 70 60" aria-hidden="true">' +
  '<g class="mg-weed"><path d="M12 60 C7 49 17 41 12 30 C8 22 14 14 12 5" stroke="#4f9a35" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M12 44 q-8 -2 -9 -9 q8 1 9 9Z M13 31 q8 -3 8 -10 q-8 2 -8 10Z M11.5 19 q-7 -2 -7.5 -8 q7 1 7.5 8Z" fill="#5fae42"/></g>' +
  '<g class="mg-weed two"><path d="M27 60 C31 50 23 43 28 33 C32 25 26 19 29 11" stroke="#6cc04a" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M27.5 47 q8 -1 10 -8 q-8 0 -10 8Z M27 35 q-8 -2 -8.5 -9 q8 1 8.5 9Z M28.5 22 q7 -2 8 -8 q-7 1 -8 8Z" fill="#86d262"/></g>' +
  '<path d="M50 60 V42 M50 50 L41 39 M50 46 L59 35 M41 39 L39 30 M59 35 L61.5 26 M50 42 L50 31" stroke="#f5879a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
  '<g fill="#fbb3c0"><circle cx="39" cy="29" r="3.3"/><circle cx="61.5" cy="25" r="3.3"/><circle cx="50" cy="30" r="3.3"/></g>' +
  '<path d="M58 60 Q58 51 65 51 Q70 51 70 60Z" fill="#9aa5ad"/><path d="M61 55 q3 -2.5 6 -0.5" fill="none" stroke="#c3ccd2" stroke-width="1.8" stroke-linecap="round"/></svg>';
/** Een zeester en een schelp, links op het zand. */
const SHORE_SVG =
  '<svg viewBox="0 0 60 30" aria-hidden="true"><path d="M17 3 L20.5 12 L30 13 L22.5 19 L25 28 L17 23 L9 28 L11.5 19 L4 13 L13.5 12Z" fill="#f29a4a" stroke="#d97b2a" stroke-width="1.6" stroke-linejoin="round"/>' +
  '<circle cx="17" cy="16" r="1.2" fill="#d97b2a"/><circle cx="13.5" cy="14.5" r="0.9" fill="#d97b2a"/><circle cx="20.5" cy="14.5" r="0.9" fill="#d97b2a"/>' +
  '<path d="M40 27 Q39 14 49 13 Q59 14 58 27Z" fill="#fbe9d2" stroke="#d9b98f" stroke-width="1.6" stroke-linejoin="round"/><path d="M49 27 V14 M44.5 27 L45.5 15.5 M53.5 27 L52.5 15.5" stroke="#d9b98f" stroke-width="1.4"/></svg>';

function tankRound(s: Session): void {
  const { algae, litter } = makeTank(s.step);
  const sea = shuffle(s.park.filter(sp => (AQUATIC as string[]).includes(sp)));
  const fish = [...sea.slice(0, 2).map(sp => speciesIcon(sp)), icon('fish'), icon('fish')].slice(0, 3);
  const junk = shuffle(['bottle', 'crisps', 'cup']);
  const pc = (v: number): string => `${(v * 100).toFixed(1)}%`;
  show(
    t('mini.tank'),
    '<div class="mg-tank"><div class="mg-water">' +
      '<i class="mg-ray"></i><i class="mg-ray two"></i>' +
      // elke vis in drie lagen: de buitenste zwemt heen en weer en keert om, de middelste deint op en neer, het plaatje kwispelt
      fish.map((f, i) => `<span class="mg-fish f${i}"><i>${f}</i></span>`).join('') +
      [0, 1, 2, 3, 4].map(i => `<i class="mg-bubble b${i}"></i>`).join('') +
      `<span class="mg-sand"></span><span class="mg-shore">${SHORE_SVG}</span><span class="mg-coral">${WEED_SVG}</span>` +
      litter.map((p, i) => `<button class="mg-junk" type="button" style="left:${pc(p.x)};top:${pc(p.y)}">${wasteSvg(junk[i % junk.length])}</button>`).join('') +
      algae.map(p => `<span class="mg-algae" style="left:${pc(p.x)};top:${pc(p.y)};--dirt:1"></span>`).join('') +
      `<span class="mg-cloth">${icon('cloth')}</span></div></div>`,
  );
  const water = part('mg-water'), cloth = part('mg-cloth');
  const blobs = [...root!.querySelectorAll<HTMLElement>('.mg-algae')];
  const dirt = algae.map(() => 1);
  let junkLeft = litter.length, algaeLeft = algae.length, last: Spot | null = null;
  const check = (): void => {
    if (junkLeft || algaeLeft || s.busy) return;
    water.classList.add('shiny');
    roundDone(s);
  };
  const at = (e: PointerEvent): Spot => {
    const r = water.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  const rub = (p: Spot, len: number): void => {
    cloth.style.left = pc(p.x);
    cloth.style.top = pc(p.y);
    cloth.classList.add('on');
    algae.forEach((a, i) => {
      if (dirt[i] <= 0 || Math.hypot(p.x - a.x, (p.y - a.y) * 0.75) > TANK.reach) return;
      dirt[i] = scrub(dirt[i], len);
      blobs[i].style.setProperty('--dirt', dirt[i].toFixed(2));
      if (dirt[i] > 0) return;
      blobs[i].classList.add('clean');
      algaeLeft--;
      sfx('place', { volume: 0.5, rate: 1.3 });
      check();
    });
  };
  water.addEventListener('pointerdown', e => {
    if (s.busy) return;
    last = at(e);
    // een los tikje veegt ook een stukje: drie tikjes op een plek maken hem schoon
    rub(last, TANK.rub * 0.34);
  });
  water.addEventListener('pointermove', e => {
    if (!last || s.busy) return;
    const p = at(e);
    rub(p, Math.hypot(p.x - last.x, p.y - last.y));
    last = p;
    sfx('paint', { volume: 0.3, every: 0.3 });
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave'] as const)
    water.addEventListener(ev, () => {
      last = null;
      cloth.classList.remove('on');
    });
  for (const j of root!.querySelectorAll<HTMLButtonElement>('.mg-junk'))
    j.addEventListener('click', () => {
      if (s.busy || j.classList.contains('caught')) return;
      j.classList.add('caught');
      j.insertAdjacentHTML('beforeend', `<span class="mg-net">${icon('net')}</span>`);
      junkLeft--;
      sfx('place', { volume: 0.6, rate: 0.9 });
      check();
    });
}

/** Bij elke soort puzzel: wat één vraag op het scherm zet. */
const ROUNDS: Record<MiniKind, (s: Session) => void> = {
  sum: sumRound, count: countRound, more: moreRound, spell: spellRound, order: orderRound, memory: memoryRound, odd: oddRound, pattern: patternRound,
  shadow: shadowRound, eat: eatRound, bed: bedRound, sound: soundRound, guess: guessRound,
  pay: payRound, scoops: scoopsRound, tickets: ticketsRound, sort: sortRound, climate: climateRound, tank: tankRound,
};

// ------------------------------------------------------------ voor het spel
/** Opent het puzzeltje over het spel heen. Staat er al een open, dan gaat die eerst dicht (zijn onDone krijgt skipped: true). */
export function playMini(opts: MiniOptions): void {
  speak = opts.say ?? null;
  spoken = '';
  stop();
  const el = ensureRoot();
  // de dieren uit het park met een eigen plaatje; wonen er te weinig, dan doen een paar bekende dieren mee
  const own = [...new Set(opts.park ?? [])].filter(hasPicture);
  const park = own.length >= 3 ? own : [...own, ...BEASTS.filter(sp => !own.includes(sp) && hasPicture(sp))];
  const s: Session = {
    opts,
    // raden is één vraag (het lievelingsdier van één gast); een memory duurt langer, dus daarvan twee
    rounds: Math.max(1, Math.round(opts.rounds ?? (opts.kind === 'guess' ? 1 : opts.kind === 'memory' ? 2 : 3))),
    round: 0,
    bonus: pickBonus(),
    step: 0,
    marks: [],
    clean: true,
    busy: false,
    result: false,
    since: 0,
    timer: 0,
    seen: new Set(),
    sizes: opts.first ? opts.first === 'size' : Math.random() < 0.5,
    turns: [],
    looks: [],
    pics: opts.animals && park.length ? park.map(beastPic) : (opts.things?.length ? opts.things : THINGS).map(thingPic),
    park,
  };
  session = s;
  part('mg-close').setAttribute('aria-label', t('mini.close'));
  part('mg-pic').innerHTML = opts.picture ?? '';
  const card = part('mg-card');
  card.classList.remove('done');
  el.hidden = false;
  // de kaart springt bij elk nieuw puzzeltje opnieuw in beeld
  card.style.animation = 'none';
  void card.offsetWidth;
  card.style.animation = '';
  card.scrollTop = 0;
  startRound(s);
}

/** Staat er nu een puzzeltje in beeld? (Het spel wacht dan met zijn tips.) */
export function miniOpen(): boolean {
  return session !== null;
}

/** Sluit het puzzeltje zonder het af te maken (onDone krijgt skipped: true). Waren alle vragen al gedaan, dan telt de uitslag. */
export function closeMini(): void {
  stop();
}

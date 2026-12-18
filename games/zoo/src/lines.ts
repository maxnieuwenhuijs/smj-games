// Alles wat de figuren kunnen zeggen. Het spel bouwt zijn zinnen hier, en het stemmenscript
// (tools/voice) vraagt hier de volledige lijst op, zodat elke zin ook ingesproken kan worden.
// Geen DOM en geen Three.js in dit bestand: het draait ook buiten de browser.
import { ALSO, AQUATIC, CLIMATE, GOAL_OWNER, LEVELS, PREY_OF, SEASONS, SPECIES, type FenceNeed, type Goal, type Season, type SpeciesId, type WishId, TOY_OF, SPACE, WILD_PROPS, herdOf } from './data';
import { ESCAPE_WAY } from './data';
import { STAFF, TEACHERS, type FigureId, type Mood, type TeacherId } from './figures';
import { STAR_FACTORS, type StarFactor } from './stars';
import { SAY_COLORS, VET, VET_GAMES, vitaminSay } from './vetplan';
import { MENDS, type Mend } from './wear';
import { CLEAN_GAMES, WC_GAMES } from './shopcleanplan';
import { TOP_TIER } from './restaurantplan';

export type Vars = Record<string, string | number>;
export type Tr = (key: string, vars?: Vars) => string;

/** Eén zin van een figuur. */
export interface Line {
  who: FigureId;
  mood: Mood;
  key: string;
  vars?: Vars;
  /** Voor de wachttijd tussen twee dezelfde meldingen. */
  id?: string;
  /**
   * Waar de melding over gaat, in rastercoördinaten: tik je op de melding, dan gaat het beeld daarheen. Het is een
   * functie, zodat het klopt als het dier of de gast intussen verder gelopen is; null als het er niet meer is.
   */
  at?: () => [number, number] | null;
  /** Wat er gebeurt als je op de melding tikt (na het beeld erheen), bijvoorbeeld een spelletje dat opengaat. */
  go?: () => void;
}

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Invullen van {zo} in een tekst. */
export function fill(text: string, vars?: Vars): string {
  let s = text;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export function speciesVars(tr: Tr, sp: SpeciesId): Vars {
  const the = tr(`species.${sp}.the`);
  const info = SPECIES[sp];
  return {
    the,
    The: cap(the),
    many: tr(`species.${sp}.many`),
    food: tr(`food.${info.food}`).toLowerCase(),
    // met de mix erbij: 'zand met een stukje droog gras en rotsgrond'
    terrain: ALSO[sp]?.length
      ? tr('terrain.mix', { main: tr(`terrain.${info.terrain}.want`), also: ALSO[sp]!.map(k => tr(`terrain.${k}.want`)).join(tr('list.and')) })
      : tr(`terrain.${info.terrain}.want`),
    bed: tr(`bed.${info.bed}.a`),
    toy: TOY_OF[sp] ? tr(`toy.${TOY_OF[sp]}.a`) : '',
    climate: CLIMATE[sp] ? tr(`toy.${CLIMATE[sp]}.a`) : '',
    herd: String(herdOf(sp)),
  };
}

export function goalKey(g: Goal): string {
  if (g.type === 'sold') return g.product ? `goal.sold.${g.product}` : g.shop ? `goal.sold.shop.${g.shop}` : 'goal.sold';
  if (g.type === 'shop') return `goal.shop.${g.shop}${g.n > 1 ? '.n' : ''}`;
  if (g.type === 'rode') return `goal.rode.${g.shop}`;
  // een zeedier: de zin zegt erbij dat het in een bak van glas met water woont
  if (g.type === 'happy' && g.species && AQUATIC.includes(g.species)) return 'goal.happy.aqua';
  return g.n === 1 && (g.type === 'fed' || g.type === 'born' || g.type === 'healed' || g.type === 'caught' || g.type === 'keeper' || g.type === 'young') ? `goal.${g.type}.1` : `goal.${g.type}`;
}

export function goalVars(tr: Tr, g: Goal): Vars {
  return {
    n: g.n,
    many: g.species ? tr(`species.${g.species}.many`) : '',
    // twee soorten samen in één verblijf: 'de alpaca' en 'de geit'
    the: g.species ? tr(`species.${g.species}.the`) : '',
    mate: g.mate ? tr(`species.${g.mate}.the`) : '',
    // dieren uit één wereld: 'van de savanne'
    of: g.world ? tr(`world.${g.world}.of`) : '',
  };
}

export function goalLine(tr: Tr, g: Goal): Line {
  return { who: GOAL_OWNER[g.type], mood: 'happy', key: goalKey(g), vars: goalVars(tr, g) };
}

/**
 * Een dier wacht al een poos op iets. `toy`: het speelgoed dat het mist; is dat niet zijn lievelingsding (het wil
 * er nog iets bij), dan klinkt er voor alle dieren dezelfde zin.
 */
export function wishLine(tr: Tr, wish: WishId, sp: SpeciesId, need: FenceNeed | null, urgent: boolean, ask?: string, toy?: string): Line {
  // natuur: voor alle dieren dezelfde zin. `ask`: wat er bij moet ('more.tuft', 'more.pebbles', ...: de lieveling
  // van het dier) of waar te veel van staat ('green.less' of 'stone.less')
  if (wish === 'wild') return { who: 'keeper', mood: 'worried', key: `alert.wild.${ask ?? 'more.tuft'}` };
  if (wish === 'fun' && toy !== TOY_OF[sp]) return { who: 'keeper', mood: 'worried', key: 'alert.fun.more', id: `alert.fun.${sp}` };
  // een poort voor het personeel: voor alle dieren dezelfde zin (het spel zegt liever precies wat er mis is, zie say.cantReach)
  if (wish === 'gate') return say.noGate();
  const fence = wish === 'enclosure' && need;
  return {
    who: wish === 'enclosure' || wish === 'space' ? 'builder' : 'keeper',
    mood: urgent ? 'urgent' : 'worried',
    // een zeedier zonder echt aquarium: de bak moet helemaal vol water staan
    key: fence ? `alert.${need}` : wish === 'friend' && herdOf(sp) > 2 ? 'alert.herd' : wish === 'terrain' && AQUATIC.includes(sp) ? 'alert.tank' : `alert.${wish}`,
    vars: speciesVars(tr, sp),
    id: `alert.${wish}.${sp}`,
  };
}

/** Waarom het personeel ergens niet bij kan: geen poort, iets voor of achter de poort, een poort die uitkomt in een ander
 * verblijf, een poort waar het niet bij kan komen, geen vrije plek naast de voerbak, niet bij de voeremmer buiten het glas,
 * of het kan niet in een aquarium duiken (geen trapje en nergens een vrij plekje tegen het glas, zie diver.ts). */
export type ReachWhy = 'nogate' | 'blocked' | 'inner' | 'far' | 'trough' | 'bucket' | 'tank';
export const REACH_WHYS: ReachWhy[] = ['nogate', 'blocked', 'inner', 'far', 'trough', 'bucket', 'tank'];

/** Complimenten bij een gehaald level, elk van een ander figuur en in een andere stijl: praise.1, praise.2, ... */
export const PRAISE: FigureId[] = ['director', 'director', 'keeper', 'builder', 'host', 'cashier', 'director', 'keeper'];
/** Zinnen waarin de naam van de speler voorkomt. Die klinken alleen bij leuke dingen (level gehaald) en bij nood. */
export const NAMED: Record<string, FigureId> = {
  'name.hello': 'director',
  'name.done.1': 'director',
  'name.done.2': 'director',
  'name.done.3': 'keeper',
  'name.done.4': 'builder',
  'name.done.5': 'host',
  'name.help.1': 'keeper',
  'name.help.2': 'keeper',
};

/** De drie soorten zinnen bij een evenement: de vraag om hulp, goed afgelopen en niet gelukt. */
export type EventPart = 'ask' | 'good' | 'bad';
/**
 * Wie er bij een evenement praat, en hoeveel verschillende zinnen er zijn voor de vraag (ask), voor goed afgelopen
 * (good) en voor niet gelukt (bad). Het spel kiest er elke keer een andere uit. Staat er geen `who`, dan praat de juf
 * of de meester van de klas. De teksten heten say.event.<id>.1, say.event.<id>.good.1, say.event.<id>.bad.1, ...
 *   class.sum, class.count, class.draw, class.line, class.quiz, class.game, class.guide: wat de klas kan vragen
 *   class.go: de klas laat zien welk dier ze zoekt; class: hoe het puzzeltje afliep; class.bye: de klas gaat naar huis
 *   party.count, photo.shadow, crates.eat, ...: een evenement dat om een ander puzzeltje vraagt dan gewoonlijk, met een
 *   eigen vraag. Wat daar op nul staat (meestal hoe het afliep), komt van het evenement zelf.
 */
export const EVENT_SAYS: Record<string, { who?: FigureId; ask: number; good: number; bad: number }> = {
  'class.sum': { ask: 2, good: 0, bad: 0 },
  'class.count': { ask: 2, good: 0, bad: 0 },
  'class.draw': { ask: 2, good: 0, bad: 0 },
  'class.line': { ask: 2, good: 0, bad: 0 },
  'class.quiz': { ask: 2, good: 0, bad: 0 },
  'class.game': { ask: 2, good: 0, bad: 0 },
  // de tekening kan ook een schaduw zijn, en de rij ook een rijtje dat verdergaat: elk met een eigen vraag
  'class.shadow': { ask: 1, good: 0, bad: 0 },
  'class.row': { ask: 1, good: 0, bad: 0 },
  'class.guide': { ask: 2, good: 2, bad: 0 },
  'class.go': { ask: 1, good: 0, bad: 0 },
  class: { ask: 0, good: 3, bad: 2 },
  'class.bye': { ask: 0, good: 3, bad: 2 },
  party: { who: 'host', ask: 2, good: 2, bad: 2 },
  celeb: { who: 'host', ask: 2, good: 2, bad: 2 },
  delivery: { who: 'host', ask: 2, good: 2, bad: 2 },
  photo: { who: 'host', ask: 2, good: 2, bad: 2 },
  build: { who: 'builder', ask: 2, good: 2, bad: 2 },
  bedtime: { who: 'keeper', ask: 2, good: 2, bad: 2 },
  crates: { who: 'keeper', ask: 2, good: 2, bad: 2 },
  till: { who: 'cashier', ask: 2, good: 2, bad: 2 },
  mayor: { who: 'director', ask: 2, good: 2, bad: 2 },
  guess: { who: 'host', ask: 2, good: 2, bad: 1 },
  'party.count': { who: 'host', ask: 1, good: 0, bad: 0 },
  'party.game': { who: 'host', ask: 1, good: 1, bad: 1 },
  'celeb.quiz': { who: 'host', ask: 1, good: 0, bad: 1 },
  'photo.shadow': { who: 'host', ask: 1, good: 0, bad: 1 },
  'photo.pairs': { who: 'host', ask: 1, good: 0, bad: 1 },
  'build.count': { who: 'builder', ask: 1, good: 0, bad: 0 },
  'build.pattern': { who: 'builder', ask: 1, good: 0, bad: 0 },
  'bedtime.bed': { who: 'keeper', ask: 1, good: 1, bad: 1 },
  'crates.eat': { who: 'keeper', ask: 1, good: 1, bad: 1 },
  'mayor.quiz': { who: 'director', ask: 1, good: 0, bad: 1 },
  // de nieuwe spelletjes (29 november): elk met een eigen vraag, en meestal ook een eigen goed en fout
  'till.pay': { who: 'cashier', ask: 1, good: 1, bad: 1 },
  'till.tickets': { who: 'cashier', ask: 1, good: 1, bad: 1 },
  'party.scoops': { who: 'host', ask: 1, good: 1, bad: 1 },
  'mayor.sort': { who: 'director', ask: 1, good: 1, bad: 1 },
  'crates.climate': { who: 'keeper', ask: 1, good: 1, bad: 1 },
  'crates.tank': { who: 'keeper', ask: 1, good: 1, bad: 1 },
  'class.tickets': { ask: 1, good: 0, bad: 0 },
  'class.sort': { ask: 1, good: 0, bad: 0 },
};
/**
 * De uitleg boven een puzzeltje (minigame.ts): wie om hulp vroeg, leest hem voor. Elke nieuwe uitleg hoort hier bij,
 * dan wordt hij ook ingesproken.
 */
export const MINI_SAYS = [
  'mini.sum.plus', 'mini.sum.minus', 'mini.count', 'mini.more', 'mini.more.few', 'mini.spell', 'mini.order.size', 'mini.order.count', 'mini.order.big', 'mini.order.high', 'mini.memory', 'mini.odd', 'mini.pattern',
  'mini.shadow', 'mini.shadow.pick', 'mini.eat', 'mini.bed', 'mini.sound', 'mini.done.good', 'mini.done.try',
  'mini.pay', 'mini.pay.two', 'mini.scoops', 'mini.tickets', 'mini.sort', 'mini.climate', 'mini.tank',
  'mini.eat.who', 'mini.bed.where', 'mini.sort.pick', 'mini.climate.warm', 'mini.climate.cold', 'mini.tank.wipe', 'mini.tank.fish',
  'mini.pay.both', 'mini.pay.purse', 'mini.scoops.cup', 'mini.tickets.shape',
];

/** Zoveel verschillende zinnen zijn er als je een verdwaald kind op de verkeerde plek loslaat (say.lost.bad.1, ...). */
export const LOST_BAD = 2;

/** Voor deze winkels heeft de gastvrouw een eigen zin als het er te druk is (host.busy.<soort>); voor al het andere een algemene. */
export const BUSY_KINDS: string[] = ['foodstall', 'drinkstall', 'toilet', 'icecream', 'playground', 'bench', 'balloon', 'hats', 'souvenir', 'fountain', 'carousel', 'umbrellas', 'shelter', 'facepaint', 'candy'];

export const say = {
  praise: (i: number): Line => ({ who: PRAISE[i % PRAISE.length], mood: 'happy', key: `praise.${(i % PRAISE.length) + 1}` }),
  named: (key: string, name: string): Line => ({ who: NAMED[key], mood: key.includes('help') ? 'urgent' : 'happy', key, vars: { name } }),
  welcome: (): Line => ({ who: 'director', mood: 'happy', key: 'say.welcome' }),
  level: (n: number): Line => ({ who: 'director', mood: 'happy', key: `say.level.${n}` }),
  free: (): Line => ({ who: 'director', mood: 'happy', key: 'say.free' }),
  soon: (): Line => ({ who: 'director', mood: 'happy', key: 'say.soon' }),
  done: (): Line => ({ who: 'director', mood: 'happy', key: 'say.done' }),
  pen: (name: string): Line => ({ who: 'builder', mood: 'happy', key: 'say.pen', vars: { name } }),
  penColor: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.pen.color' }),
  bigger: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.bigger' }),
  night: (): Line => ({ who: 'director', mood: 'happy', key: 'say.night' }),
  nightNew: (): Line => ({ who: 'director', mood: 'happy', key: 'say.night.new' }),
  aquaNew: (): Line => ({ who: 'director', mood: 'happy', key: 'say.aqua.new' }),
  /** Het eerste aquarium staat er: zet er ook een waterfilter in (zeedieren willen dat graag, zie de wens 'water'). */
  filterNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.filter.new' }),
  /** Uitleg bij iets wat anders ongemerkt vrijkomt: de wensen per dag, het kijkraam, het karretje, slijtende hekken en nieuw personeel. */
  moodsNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.moods.new' }),
  windowNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.window.new' }),
  cartNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.cart.new' }),
  wearNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.wear.new' }),
  staffNew: (role: 'photo' | 'guide' | 'vet'): Line => ({ who: role === 'vet' ? 'keeper' : 'host', mood: 'happy', key: `say.staff.new.${role}` }),
  reopen: (name: string): Line => ({ who: 'builder', mood: 'happy', key: 'say.reopen', vars: { name } }),
  wrongFood: (tr: Tr, sp: SpeciesId): Line => ({ who: 'keeper', mood: 'worried', key: 'alert.wrongfood', vars: speciesVars(tr, sp) }),
  taken: (tr: Tr, sp: SpeciesId): Line => ({ who: 'keeper', mood: 'urgent', key: 'say.taken', vars: speciesVars(tr, sp) }),
  /** Een dier van een eerder level is weg (zie keptAnimals): zet er weer bij, anders kun je niet verder. */
  back: (tr: Tr, sp: SpeciesId): Line => ({ who: 'keeper', mood: 'worried', key: 'say.back', vars: speciesVars(tr, sp) }),
  born: (name: string): Line => ({ who: 'keeper', mood: 'happy', key: 'say.born', vars: { name } }),
  grown: (name: string): Line => ({ who: 'keeper', mood: 'happy', key: 'say.grown', vars: { name } }),
  moved: (name: string): Line => ({ who: 'keeper', mood: 'happy', key: 'say.moved', vars: { name } }),
  sick: (tr: Tr, sp: SpeciesId): Line => wishLine(tr, 'health', sp, null, false),
  healed: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.healed' }),
  /**
   * Een dier wil ontsnappen: het staat nog even onrustig naar het hek te kijken. Tik op de melding, dan zie je het
   * gebeuren (daarna volgt `escaped`).
   */
  escaping: (tr: Tr, sp: SpeciesId): Line => ({ who: 'keeper', mood: 'urgent', key: 'say.escaping', vars: speciesVars(tr, sp), id: `say.escaping.${sp}` }),
  /** Een dier is ontsnapt. `need`: het hek was verkeerd; dan zegt de verzorger ook welk hek helpt. */
  escaped: (tr: Tr, sp: SpeciesId, need?: FenceNeed | null): Line => ({
    who: 'keeper', mood: 'urgent', key: need && need !== 'glass' ? `say.escaped.${need}` : 'say.escaped', vars: speciesVars(tr, sp), id: `say.escaped.${sp}`,
  }),
  /** De bewaker heeft een ontsnapt dier weer thuisgebracht. */
  guardBack: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.guard.back' }),
  /** Vanaf FEATURE.guard kun je een bewaker aannemen. */
  guardNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.guard.new' }),
  caught: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.caught' }),
  hired: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.hired' }),
  tipKeeper: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.tip.keeper' }),
  cheer: (i: number): Line => ({ who: CHEERS[i].who, mood: 'happy', key: `cheer.${i + 1}` }),
  decorNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.decor.new' }),
  noGate: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.nogate' }),
  /** Waarom het personeel ergens niet bij kan (zie Game.reachProblem): geen poort, iets voor de poort, en meer. */
  cantReach: (why: ReachWhy): Line =>
    why === 'nogate' ? say.noGate()
    : why === 'trough' || why === 'bucket' ? { who: 'keeper', mood: 'worried', key: `say.${why}.blocked` }
    : { who: 'builder', mood: 'worried', key: `say.gate.${why}` },
  staffHow: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.staff.how' }),
  /** Een hek is kapot. `mend`: wat voor hek, zodat de bouwer zegt hoe je het maakt (timmeren, metselen, knopen of lijmen). */
  broken: (mend: Mend = 'wood'): Line => ({ who: 'builder', mood: 'worried', key: mend === 'wood' ? 'alert.broken' : `alert.broken.${mend}` }),
  funNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.fun.new' }),
  /** Een ouder spel: de dieren willen nu elk hun eigen speelgoed en hun eigen hoeveelheid groen en steen. */
  keysNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.keys.new' }),
  /** Een ouder spel: elk dier heeft nu een eigen lievelingsplant, -steen en -boom. */
  favsNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.favs.new' }),
  host: (key: 'first' | 'food' | 'drink' | 'toilet' | 'sad' | 'litter' | 'product' | 'new' | 'accident' | 'nopath' | 'dark' | 'astray' | 'rain' | 'wide', mood: Mood = 'worried'): Line => ({ who: 'host', mood, key: `host.${key}` }),
  /** Het is ergens te druk. Heeft de gastvrouw voor die winkel geen eigen zin, dan zegt ze het algemeen. */
  busy: (kind?: string): Line => ({ who: 'host', mood: 'worried', key: `host.busy.${kind && BUSY_KINDS.includes(kind) ? kind : 'any'}` }),
  cash: (key: 'short' | 'full' | 'wage'): Line => ({ who: 'cashier', mood: key === 'full' ? 'happy' : 'worried', key: `cash.${key}` }),
  hiredAs: (role: 'feed' | 'clean' | 'fix' | 'vet' | 'guide' | 'photo' | 'guard'): Line => ({ who: 'keeper', mood: 'happy', key: `say.hired.${role}` }),
  /** Het weetje van een diersoort, verteld door de verzorger. */
  fact: (sp: SpeciesId): Line => ({ who: 'keeper', mood: 'happy', key: `fact.${sp}` }),
  climateNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.climate.new' }),
  wildNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.wild.new' }),
  /** Vanaf FEATURE.safe: sommige dieren zijn bang voor elkaar. */
  safeNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.safe.new' }),
  /** `prey` is bang voor `hunter` in hetzelfde verblijf: "De zebra's zijn bang voor de leeuw!" */
  scared: (tr: Tr, prey: SpeciesId, hunter: SpeciesId): Line => ({
    who: 'keeper',
    mood: 'worried',
    key: 'alert.safe',
    vars: { many: tr(`species.${prey}.many`), hunter: tr(`species.${hunter}.the`) },
    id: `alert.safe.${prey}`,
  }),
  tapAnimal: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.tap.animal' }),
  rare: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.rare' }),
  pals: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.pals' }),
  season: (season: Season): Line => ({ who: 'director', mood: 'happy', key: `say.season.${season}` }),
  rain: (): Line => ({ who: 'host', mood: 'worried', key: 'say.rain' }),
  rainbow: (): Line => ({ who: 'director', mood: 'happy', key: 'say.rainbow' }),
  celebHappy: (): Line => ({ who: 'host', mood: 'happy', key: 'say.celeb.happy' }),
  /**
   * Het verdwaalde kind (zie lostplan.ts): de gastvrouw vertelt dat het kind papa en mama kwijt is (`lost`), en welk
   * dier het zoekt: sleep het kind daarheen (`lostTo`; ook de hint bij een tik op het kind). De spelers kunnen nog niet
   * lezen, dus het dier moet je horen. Daarna: goed losgelaten (`lostGood`) of nog niet (`lostBad`, om en om een andere).
   */
  lost: (): Line => ({ who: 'host', mood: 'urgent', key: 'say.lost' }),
  lostTo: (tr: Tr, sp: SpeciesId): Line => ({ who: 'host', mood: 'happy', key: 'say.lost.to', vars: speciesVars(tr, sp) }),
  lostGood: (): Line => ({ who: 'host', mood: 'happy', key: 'say.lost.good' }),
  lostBad: (n: number): Line => ({ who: 'host', mood: 'worried', key: `say.lost.bad.${(n % LOST_BAD) + 1}` }),
  // evenementen: de uitleg bij het eerste kaartje, en per evenement de vraag om hulp en hoe het afliep (goed of niet)
  eventNew: (): Line => ({ who: 'host', mood: 'happy', key: 'say.event.new' }),
  /** Zin nummer `n` (vanaf 0) van een evenement uit EVENT_SAYS. `teacher`: wie er praat als het de klas is. */
  event: (id: string, part: EventPart, n: number, teacher: TeacherId = 'teacher'): Line => ({
    who: EVENT_SAYS[id].who ?? teacher,
    mood: part === 'bad' ? 'worried' : 'happy',
    key: `say.event.${id}${part === 'ask' ? '' : `.${part}`}.${n + 1}`,
  }),
  found: (): Line => ({ who: 'host', mood: 'happy', key: 'say.found' }),
  /** De eerste keer dat een ballon wegvliegt, een ijsje valt of een kind geen geld heeft (zie kids.ts), en het eerste dank je wel. */
  kid: (key: 'balloon' | 'icecream' | 'coin' | 'thanks'): Line => ({ who: 'host', mood: key === 'thanks' ? 'happy' : 'worried', key: `say.kid.${key}` }),
  /** Het treintje: een halte zonder spoor (leg rails!), de eerste trein die rijdt, een ouder spel van voor de rails, en de eerste overweg. */
  trainOne: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.train.one' }),
  trainGo: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.train.go' }),
  trainOld: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.train.old' }),
  trainCrossing: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.train.crossing' }),
  /** Een ouder spel: een attractie is groter geworden en paste niet meer op zijn plek. Je hebt de munten terug. */
  ridesBigger: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.rides.bigger' }),
  /**
   * Het restaurant in vijf niveaus (zie restaurantplan.ts): het kan groter worden (tik erop), het is net een niveau
   * gegroeid (wat er nieuw is: niveau 2 tot 5), er hebben nog niet genoeg gasten gegeten, of er is geen plek om te groeien.
   */
  restaurantReady: (): Line => ({ who: 'host', mood: 'happy', key: 'say.restaurant.ready' }),
  restaurantGrown: (tier: number): Line => ({ who: 'director', mood: 'happy', key: `say.restaurant.tier.${tier}` }),
  restaurantMeals: (): Line => ({ who: 'host', mood: 'happy', key: 'say.restaurant.meals' }),
  restaurantRoom: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.restaurant.room' }),
  /** De tribune past hier niet: die moet tegen de bak van de dolfijnen staan. En de eerste show begint. */
  showWhere: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.show.where' }),
  showFirst: (): Line => ({ who: 'host', mood: 'happy', key: 'say.show.first' }),
  /**
   * De kabelbaan: het eerste huisje staat, het volgende huisje of de tussenpaal past daar niet, de tussenpaal staat
   * voor het eerst in de rij, en hij gaat voor het eerst open.
   */
  cableOne: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.cable.one' }),
  cableWhere: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.cable.where' }),
  cableNeedPole: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.cable.needpole' }),
  cablePole: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.cable.pole' }),
  /** Een tussenpaal staat in een verblijf of niet langs een pad: hij hoort naast een pad, net als een lantaarn. */
  cablePath: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.cable.path' }),
  cableFirst: (): Line => ({ who: 'host', mood: 'happy', key: 'say.cable.first' }),
  /** Vuurwerk: een hele wereld is af, en de grote show na het allerlaatste level. */
  fireworkWorld: (): Line => ({ who: 'director', mood: 'happy', key: 'say.firework.world' }),
  fireworkFinale: (): Line => ({ who: 'director', mood: 'happy', key: 'say.firework.finale' }),
  /** De safaritrein: het station staat niet tegen een verblijf aan (of het verblijf is te klein of te vol voor een rondje). */
  safariWhere: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.safari.where' }),
  /** Het safarispoor: bij het eerste station legt de bouwer uit dat je een spoor voor de jeep kunt vegen. */
  trailHow: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.trail.how' }),
  /** Een ouder spel dat al een station heeft: de bouwer zegt één keer dat het safarispoor er is, en waar je het vindt. */
  trailNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.trail.new' }),
  /** De glazen tunnel: hij past daar niet (hij hoort in een bak van glas), en de eerste keer dat hij vrijkomt. */
  tunnelWhere: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.tunnel.where' }),
  tunnelNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.tunnel.new' }),
  /** Het avondfeest: de directeur vertelt het 's ochtends, wijst om acht uur op de gong, en zegt iets bij het begin en het eind. */
  partyToday: (): Line => ({ who: 'director', mood: 'happy', key: 'say.party.today' }),
  partyGong: (): Line => ({ who: 'director', mood: 'happy', key: 'say.party.gong' }),
  partyStart: (): Line => ({ who: 'director', mood: 'happy', key: 'say.party.start' }),
  partyEnd: (): Line => ({ who: 'director', mood: 'happy', key: 'say.party.end' }),
  /** Spelen met het seizoen en de nacht: de eerste herfst met de hark, het eerste kind in de blaadjes, de eerste winter met sneeuw, de eerste sneeuwpop, de lampjes en het eerste lichtfeestje. */
  leavesNew: (): Line => ({ who: 'host', mood: 'happy', key: 'say.leaves.new' }),
  leavesJump: (): Line => ({ who: 'host', mood: 'happy', key: 'say.leaves.jump' }),
  snowNew: (): Line => ({ who: 'director', mood: 'happy', key: 'say.snow.new' }),
  snowman: (): Line => ({ who: 'director', mood: 'happy', key: 'say.snowman' }),
  lampsNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.lamps.new' }),
  lampsWave: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.lamps.wave' }),
  /** De optocht: nieuw in dit level, hij begint, of de clown moet nog even uitrusten. */
  paradeNew: (): Line => ({ who: 'director', mood: 'happy', key: 'say.parade.new' }),
  paradeGo: (): Line => ({ who: 'host', mood: 'happy', key: 'say.parade.go' }),
  paradeRest: (): Line => ({ who: 'host', mood: 'happy', key: 'say.parade.rest' }),
  /** De schminktent is nieuw; en de eerste gast die de weg kwijt is: je kunt de weg wijzen met je vinger. */
  paintNew: (): Line => ({ who: 'host', mood: 'happy', key: 'say.paint.new' }),
  wayTip: (): Line => ({ who: 'host', mood: 'happy', key: 'say.way.tip' }),
  /** De eerste keer rondlopen in je eigen park (de loopstand, zie walkmode.ts). */
  walkNew: (): Line => ({ who: 'host', mood: 'happy', key: 'say.walk.new' }),
  /** De eerste keer dat je iets koopt terwijl je rondloopt (zie walkhand.ts). */
  walkBuy: (): Line => ({ who: 'host', mood: 'happy', key: 'say.walk.buy' }),
  /** In de loopstand, als er iets staat waar je in kunt: je kunt zelf instappen. */
  walkRide: (): Line => ({ who: 'host', mood: 'happy', key: 'say.walk.ride' }),
  /** In de loopstand: de kabelbaan is dicht en staat helemaal stil, of het treintje slaapt. Morgen weer! */
  walkShut: (what: 'cable' | 'train'): Line => ({ who: 'host', mood: 'happy', key: `say.walk.shut.${what}` }),
  dirty: (): Line => ({ who: 'host', mood: 'worried', key: 'say.dirty' }),
  /** Alleen de wc is vies (geen kraam): een eigen zin. */
  dirtyWc: (): Line => ({ who: 'host', mood: 'worried', key: 'say.dirty.wc' }),
  pettingNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.petting.new' }),
  pettingOpen: (): Line => ({ who: 'host', mood: 'happy', key: 'say.petting.open' }),
  pettingSmall: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.petting.small' }),
  pettingGate: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.petting.gate' }),
  /** De sterren van het park: de uitleg, een ster erbij (2 tot 5) en een tip als er een ster af ging. */
  starsNew: (): Line => ({ who: 'director', mood: 'happy', key: 'say.stars.new' }),
  stars: (n: number): Line => ({ who: 'director', mood: 'happy', key: `say.stars.${n}` }),
  starsTip: (about: StarFactor): Line => ({ who: 'host', mood: 'happy', key: `say.stars.tip.${about}`, id: 'say.stars.tip' }),
  /** Snoepjes en de tuinslang bij de actieknop (care.ts): de uitleg als ze nieuw zijn, en waarom het even niet kan. */
  treatNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.treat.new' }),
  treatFull: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.treat.full' }),
  treatSick: (): Line => ({ who: 'keeper', mood: 'worried', key: 'say.treat.sick' }),
  hoseNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.hose.new' }),
  hoseMud: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.hose.mud' }),
  /** Het water in een bak van glas is vies, en de tip daarna: een waterfilter. */
  murky: (): Line => ({ who: 'keeper', mood: 'worried', key: 'alert.murky' }),
  /** Een dier is helemaal stoffig: wassen met de slang. */
  dusty: (): Line => ({ who: 'keeper', mood: 'worried', key: 'alert.dusty' }),
  filterTip: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.filter.tip' }),
  /** Een voerbak midden in het water van een aquarium: die moet tegen het glas, dan wordt het een voeremmer. */
  bucketGlass: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.bucket.glass' }),
  /** De eerste voeremmer aan het glas: de verzorger legt uit hoe hij werkt. */
  bucketNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.bucket.new' }),
  /** Er staat wel een slaapplek, maar er is te weinig plek voor alle dieren (zie beds.ts): er moet er nog een bij. */
  bedMore: (): Line => ({ who: 'keeper', mood: 'worried', key: 'alert.bed.more' }),
  /** De eerste keer dat iemand van het personeel in een aquarium duikt (zie diver.ts): de verzorger vertelt wat er gebeurt. */
  diveFirst: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.dive.first' }),
  /**
   * Dinoland (zie dinos.ts en electric.ts): welkom in Dinoland, de eerste dino die brult, de eerste keer dat gasten van
   * een brul schrikken, het stroomhek voor de T-rex, en na het allerlaatste level: daar is de T-rex.
   */
  dinoNew: (): Line => ({ who: 'director', mood: 'happy', key: 'say.dino.new' }),
  roarNew: (): Line => ({ who: 'keeper', mood: 'happy', key: 'say.roar.new' }),
  roarFirst: (): Line => ({ who: 'host', mood: 'happy', key: 'say.roar.first' }),
  electricNew: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.electric.new' }),
  trexNew: (): Line => ({ who: 'director', mood: 'happy', key: 'say.trex.new' }),
  /** Er is een dino uitgebroken en de gasten rennen alle kanten op (grappige paniek, zie panic.ts). */
  panic: (): Line => ({ who: 'host', mood: 'urgent', key: 'say.panic' }),
  /** Het stroomhek staat nog uit (geen stroomkast), er staat voor het eerst stroom op, of de kast hangt niet aan een stroomhek. */
  powerOff: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.power.off' }),
  powerOn: (): Line => ({ who: 'builder', mood: 'happy', key: 'say.power.on' }),
  boxWhere: (): Line => ({ who: 'builder', mood: 'worried', key: 'say.box.where' }),
};

/** De uitleg bij elk spelletje van de dokter (vetgame.ts): de verzorger leest hem voor. */
export const VET_SAYS = VET_GAMES.map(game => `vet.${game}.how`);

/**
 * De uitleg bij de vitamientjes met een kleur erin (zie vitaminSay): "Geef alle rode vitamientjes", en als het om de
 * kleur en het aantal gaat "Geef drie gele vitamientjes". Een zin voor elke kleur, en voor elke kleur met elk aantal.
 * Bij tellen is het de gewone uitleg uit VET_SAYS. De verzorger leest ze voor.
 */
export const VITAMIN_SAYS = SAY_COLORS.flatMap(color => [
  vitaminSay('color', color),
  ...Array.from({ length: VET.vitamins.bothMax - VET.vitamins.min + 1 }, (_, i) => vitaminSay('both', color, VET.vitamins.min + i)),
]);

/** De uitleg bij het maken van een hek (fixgame.ts): de bouwer leest hem voor. */
export const FIX_SAYS = ['fix.wood.how', 'fix.stone.how', 'fix.stone.how2', 'fix.net.how', 'fix.net.how2', 'fix.glass.how', 'fix.glass.how2', 'fix.done'];

/** De uitleg bij het poetsen van een kraam (shopclean.ts), en 'weer brandschoon' aan het eind: de gastvrouw leest hem voor. */
export const CLEAN_SAYS = [...[...CLEAN_GAMES, ...WC_GAMES].map(game => `clean.${game}.how`), 'clean.done'];

/** De uitleg bij het spelen met een dier in de loopstand (animalplay.ts): de verzorger leest hem voor. */
export const PLAY_SAYS = [
  'play.treats', 'play.fetch', 'play.fetch.stick', 'play.tug', 'play.simon.watch', 'play.simon.you', 'play.brush', 'play.tickle', 'play.rhythm.watch', 'play.rhythm.you',
  'play.hide.close', 'play.hide.find', 'play.done',
];

/** De tekst van een zin, zoals hij op het scherm komt en wordt uitgesproken. */
export const textOf = (tr: Tr, line: Line): string => tr(line.key, line.vars);

/**
 * Sleutel van het geluidsbestand bij een zin: een korte vingerafdruk van wie het zegt en wat er gezegd
 * wordt. Het spel en het stemmenscript rekenen hem allebei zo uit.
 */
export function voiceId(who: string, text: string): string {
  let h1 = 0x811c9dc5, h2 = 0x1b873593;
  const s = `${who}|${text}`;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ c, 0x85ebca6b) ^ (h2 >>> 13);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

/** De zinnen met de naam van één speler erin. */
export function namedLines(tr: Tr, name: string): { who: FigureId; text: string }[] {
  const lines = Object.keys(NAMED).map(key => {
    const line = say.named(key, name);
    return { who: line.who, text: textOf(tr, line) };
  });
  // elk figuur kan de speler ook alleen bij zijn naam roepen, vlak voor een gewone melding: "Senna, ..."
  return [...lines, ...STAFF.map(who => ({ who, text: callText(tr, name) }))];
}

/** De aanroep vóór een melding: alleen de naam. */
export const callText = (tr: Tr, name: string): string => tr('name.call', { name });

/** Elke zin die in het spel kan klinken, één keer. */
/**
 * Complimentjes tussendoor, als het goed gaat. `about`: waar het over gaat, zodat het klopt met wat je ziet
 * (blije dieren, blije gasten, een mooi park, een goed gevulde kas).
 */
export const CHEERS: { who: FigureId; about: 'animals' | 'guests' | 'park' | 'coins' }[] = [
  { who: 'keeper', about: 'animals' },
  { who: 'keeper', about: 'animals' },
  { who: 'host', about: 'guests' },
  { who: 'host', about: 'guests' },
  { who: 'director', about: 'park' },
  { who: 'director', about: 'park' },
  { who: 'builder', about: 'park' },
  { who: 'cashier', about: 'coins' },
];

export function allLines(tr: Tr): { who: FigureId; text: string }[] {
  const out = new Map<string, { who: FigureId; text: string }>();
  const add = (line: Line): void => {
    const text = textOf(tr, line);
    out.set(voiceId(line.who, text), { who: line.who, text });
  };
  add(say.welcome());
  PRAISE.forEach((_, i) => add(say.praise(i)));
  add(say.free());
  add(say.soon());
  add(say.done());
  LEVELS.forEach((level, i) => {
    add(say.level(i + 1));
    for (const g of level.goals) add(goalLine(tr, g));
  });
  add(say.penColor());
  add(say.bigger());
  for (const name of tr('names.pens').split(',')) {
    add(say.pen(name));
    add(say.reopen(name));
  }
  for (const name of [...tr('names.boys').split(','), ...tr('names.girls').split(',')]) {
    add(say.born(name));
    add(say.grown(name));
    add(say.moved(name));
  }
  const wishes: WishId[] = ['health', 'enclosure', 'food', 'bed', 'terrain', 'friend', 'clean', 'space', 'fun', 'climate', 'water'];
  for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
    for (const wish of wishes) {
      // alleen wat dit dier ook echt kan willen
      if ((wish === 'fun' && !TOY_OF[sp]) || (wish === 'space' && !SPACE[sp]) || (wish === 'climate' && !CLIMATE[sp]) || (wish === 'water' && !AQUATIC.includes(sp))) continue;
      add(wishLine(tr, wish, sp, null, false, undefined, wish === 'fun' ? TOY_OF[sp] : undefined));
    }
    const need = SPECIES[sp].need;
    if (need) add(wishLine(tr, 'enclosure', sp, need, false));
    add(say.wrongFood(tr, sp));
    add(say.taken(tr, sp));
    add(say.back(tr, sp));
    add(say.escaped(tr, sp));
    if (need && need !== 'glass') add(say.escaped(tr, sp, need));
    // de waarschuwing vlak voordat een dier ontsnapt (een zeedier ontsnapt nooit)
    if (ESCAPE_WAY[sp]) add(say.escaping(tr, sp));
    add(say.fact(sp));
    // het verdwaalde kind zoekt dit dier: sleep het kind daarheen
    add(say.lostTo(tr, sp));
    // bang voor een roofdier: één zin per roofdier en dier dat bang voor hem is
    for (const prey of PREY_OF[sp] ?? []) add(say.scared(tr, prey, sp));
  }
  add(say.safeNew());
  add(say.healed());
  add(say.caught());
  add(say.guardBack());
  add(say.guardNew());
  add(say.hired());
  add(say.funNew());
  for (const mend of MENDS) add(say.broken(mend));
  // de uitleg bij het maken van een hek, in de stem van de bouwer
  for (const key of FIX_SAYS) add({ who: 'builder', mood: 'happy', key });
  // de uitleg bij het poetsen van een kraam, in de stem van de gastvrouw
  for (const key of CLEAN_SAYS) add({ who: 'host', mood: 'happy', key });
  add(say.noGate());
  for (const why of REACH_WHYS) add(say.cantReach(why));
  add(say.staffHow());
  add(say.decorNew());
  CHEERS.forEach((_, i) => add(say.cheer(i)));
  add(say.tipKeeper());
  add(say.tapAnimal());
  for (const key of ['first', 'food', 'drink', 'toilet', 'sad', 'litter', 'product', 'new', 'accident', 'nopath', 'dark', 'astray', 'rain', 'wide'] as const) add(say.host(key));
  for (const season of SEASONS) add(say.season(season));
  for (const ask of [...WILD_PROPS.map(k => `more.${k}`), 'green.less', 'stone.less']) add(wishLine(tr, 'wild', 'pig', null, false, ask));
  // een dier wil er nog iets bij om mee te spelen (niet zijn lievelingsding): voor alle dieren dezelfde zin
  add(wishLine(tr, 'fun', 'pig', null, false, undefined, 'tyre'));
  add(say.keysNew());
  add(say.favsNew());
  for (const line of [say.climateNew(), say.wildNew(), say.rare(), say.pals(), say.rain(), say.rainbow(), say.celebHappy(), say.lost(), say.found(), say.trainOne(), say.trainGo(), say.trainOld(), say.trainCrossing(), say.ridesBigger(),
    say.dirty(), say.dirtyWc(), say.pettingNew(), say.pettingOpen(), say.pettingSmall(), say.pettingGate(), say.murky(), say.dusty(), say.filterTip(), say.bucketGlass(), say.bucketNew(), say.showWhere(), say.showFirst(),
    say.cableOne(), say.cableWhere(), say.cableNeedPole(), say.cablePath(), say.cablePole(), say.tunnelWhere(), say.tunnelNew(), say.safariWhere(), say.trailHow(), say.trailNew(), say.fireworkWorld(), say.fireworkFinale(), say.cableFirst(), say.partyToday(), say.partyGong(), say.partyStart(), say.partyEnd(), say.treatNew(), say.treatFull(), say.treatSick(), say.hoseNew(), say.hoseMud(), say.leavesNew(), say.leavesJump(), say.snowNew(), say.snowman(), say.lampsNew(), say.lampsWave()]) add(line);
  for (const key of ['balloon', 'icecream', 'coin', 'thanks'] as const) add(say.kid(key));
  // het restaurant: het kan groter, wat er op elk niveau nieuw is, nog niet genoeg maaltijden, en geen plek
  for (const line of [say.restaurantReady(), say.restaurantMeals(), say.restaurantRoom()]) add(line);
  for (let tier = 2; tier <= TOP_TIER; tier++) add(say.restaurantGrown(tier));
  // het verdwaalde kind: goed losgelaten, of nog niet
  add(say.lostGood());
  for (let n = 0; n < LOST_BAD; n++) add(say.lostBad(n));
  add(say.eventNew());
  add(say.starsNew());
  for (let n = 2; n <= 5; n++) add(say.stars(n));
  for (const about of STAR_FACTORS) add(say.starsTip(about));
  // elke variant van elk evenement; wat de klas zegt, is er in de stem van de juf en in die van de meester
  for (const [id, e] of Object.entries(EVENT_SAYS))
    for (const who of e.who ? [undefined] : TEACHERS)
      for (const part of ['ask', 'good', 'bad'] as const)
        for (let n = 0; n < e[part]; n++) add(say.event(id, part, n, who));
  // de uitleg bij een puzzeltje, in de stem van wie om hulp vroeg
  for (const who of ['host', 'keeper', 'builder', 'cashier', 'director', 'teacher', 'master'] as const)
    for (const key of MINI_SAYS) add({ who, mood: 'happy', key });
  // de uitleg bij de spelletjes van de dokter (en de vitamientjes met een kleur erin), in de stem van de verzorger
  for (const key of [...VET_SAYS, ...VITAMIN_SAYS]) add({ who: 'keeper', mood: 'happy', key });
  // de uitleg bij het spelen met een dier in de loopstand, ook in de stem van de verzorger
  for (const key of PLAY_SAYS) add({ who: 'keeper', mood: 'happy', key });
  // de optocht, de schminktent, de weg wijzen, en de uitleg bij raden (in de stem van de gastvrouw)
  for (const line of [say.paradeNew(), say.paradeGo(), say.paradeRest(), say.paintNew(), say.wayTip(), say.busy('facepaint'), say.walkNew(), say.walkBuy(), say.walkRide()]) add(line);
  for (const key of ['mini.guess', 'mini.guess.no']) add({ who: 'host', mood: 'happy', key });
  for (const what of ['cable', 'train'] as const) add(say.walkShut(what));
  // het park gaat om middernacht dicht en om zeven uur weer open
  add({ who: 'director', mood: 'happy', key: 'say.park.closed' });
  add({ who: 'director', mood: 'happy', key: 'say.park.open' });
  add(say.night());
  add(say.nightNew());
  // te weinig plek op de slaapplekken: voor alle dieren dezelfde zin
  add(say.bedMore());
  add(say.aquaNew());
  add(say.filterNew());
  add(say.diveFirst());
  // Dinoland: welkom, brullen, paniek, het stroomhek en de stroomkast, en de T-rex
  for (const line of [say.dinoNew(), say.roarNew(), say.roarFirst(), say.electricNew(), say.trexNew(), say.panic(), say.powerOff(), say.powerOn(), say.boxWhere()]) add(line);
  for (const line of [say.moodsNew(), say.windowNew(), say.cartNew(), say.wearNew(), say.staffNew('photo'), say.staffNew('guide'), say.staffNew('vet')]) add(line);
  for (const kind of [...BUSY_KINDS, 'any']) add(say.busy(kind));
  add(say.cash('short'));
  add(say.cash('full'));
  add(say.cash('wage'));
  add(say.hiredAs('feed'));
  add(say.hiredAs('clean'));
  add(say.hiredAs('fix'));
  add(say.hiredAs('vet'));
  add(say.hiredAs('guide'));
  add(say.hiredAs('photo'));
  add(say.hiredAs('guard'));
  return [...out.values()];
}

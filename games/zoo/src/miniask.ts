// De vragen van de puzzeltjes (minigame.ts), zonder scherm: welke som, hoeveel dingen, welk rijtje, welke dieren.
// Hier staan de getallen en de rekenregels. Alles krijgt zijn toeval van buiten (`rnd`), zodat het te testen is.
import { CLIMATE, SPECIES, type BedKind, type FoodId, type SpeciesId } from './data';

export type Rnd = () => number;

const int = (n: number, rnd: Rnd): number => Math.floor(rnd() * n);
export const pickOf = <T>(list: readonly T[], rnd: Rnd = Math.random): T => list[int(list.length, rnd)];
export function shuffled<T>(list: readonly T[], rnd: Rnd = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = int(i + 1, rnd);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Eentje uit de lijst die nog niet geweest is (`seen`); zijn ze allemaal geweest, dan gewoon een. Onthoudt de keuze. */
export function freshOf<T extends string>(list: readonly T[], seen: Set<string>, rnd: Rnd = Math.random): T {
  const fresh = list.filter(item => !seen.has(item));
  const item = pickOf(fresh.length ? fresh : list, rnd);
  seen.add(item);
  return item;
}

/** Maakt een paar keer een vraag, tot er een komt die nog niet geweest is, en onthoudt hem. */
export function unseen<T>(make: () => T, key: (q: T) => string, seen: Set<string>): T {
  let q = make();
  for (let i = 0; i < 20 && seen.has(key(q)); i++) q = make();
  seen.add(key(q));
  return q;
}

/** Iets anders dan de vorige keer: een gok uit de lijst zonder `last` (als er dan nog iets over is). */
export function pickOther<T>(list: readonly T[], last: T | undefined, rnd: Rnd = Math.random): T {
  const other = list.filter(item => item !== last);
  return pickOf(other.length ? other : list, rnd);
}

/**
 * Kiest het puzzeltje bij een kaartje uit de lijst van dat kaartje. `used`: wat er bij dit kaartje al geweest is, het
 * laatste achteraan: eerst komen ze allemaal een keer aan de beurt, daarna alles behalve het laatste. Liefst ook een
 * andere soort dan het puzzeltje dat het laatst gespeeld is (`lastKind`), zodat er niet twee keer achter elkaar een som
 * komt. `can`: welke nu kunnen (zonder geluid geen 'welk dier maakt dit geluid').
 */
export function pickSetup<T extends { kind: string }>(list: readonly T[], used: readonly T[], lastKind: string, can: (item: T) => boolean = () => true, rnd: Rnd = Math.random): T {
  const able = list.filter(can);
  const pool = able.length ? able : [...list];
  const unused = pool.filter(item => !used.includes(item));
  const fresh = unused.length ? unused : pool.filter(item => item !== used[used.length - 1]);
  const other = fresh.filter(item => item.kind !== lastKind);
  return pickOf(other.length ? other : fresh.length ? fresh : pool, rnd);
}

// ------------------------------------------------------------ som en tellen
/** Het grootste getal in een som of om te tellen: alles blijft onder de tien. */
export const COUNT_MAX = 9;

/**
 * De moeilijkheid wisselt: elk puzzeltje krijgt een eigen extra moeilijkheid (`pickBonus`: 0, 1 of 2) en elke vraag
 * mag een stapje makkelijker of moeilijker uitvallen (`wobble` van de keren). De eerste vraag blijft makkelijk (hooguit
 * stap 1), zodat een kind er altijd goed in komt. De puzzeltjes zelf houden hun moeilijkste stap als grens.
 */
export const VARY = { bonus: [0, 0, 1, 1, 2], wobble: 0.35, firstMax: 1 };
export const pickBonus = (rnd: Rnd = Math.random): number => VARY.bonus[int(VARY.bonus.length, rnd)];
export function stepFor(round: number, bonus: number, rnd: Rnd = Math.random): number {
  const wobble = rnd() < VARY.wobble ? (rnd() < 0.5 ? -1 : 1) : 0;
  const step = Math.max(0, round + bonus + wobble);
  return round === 0 ? Math.min(VARY.firstMax, step) : step;
}

/** Hoe lang het woord bij het woordspelletje is: 3 letters bij stap 0, daarna ook 4, en vanaf stap 2 ook 5. */
export function wordLength(step: number, rnd: Rnd = Math.random): number {
  if (step <= 0) return 3;
  if (step === 1) return rnd() < 0.5 ? 3 : 4;
  return rnd() < 0.5 ? 4 : 5;
}

export interface Sum {
  a: number;
  b: number;
  minus: boolean;
  answer: number;
}
/** Een som onder de tien: a + b (uitkomst 2 tot en met 9) of, vier op de tien keer, a − b (uitkomst 0 tot en met 8). */
export function makeSum(rnd: Rnd = Math.random): Sum {
  if (rnd() < 0.4) {
    const a = 1 + int(COUNT_MAX, rnd), b = 1 + int(a, rnd);
    return { a, b, minus: true, answer: a - b };
  }
  const sum = 2 + int(COUNT_MAX - 1, rnd), a = 1 + int(sum - 1, rnd);
  return { a, b: sum - a, minus: false, answer: sum };
}
export const sumKey = (q: Sum): string => `${q.a}${q.minus ? '-' : '+'}${q.b}`;

/** Drie antwoorden om uit te kiezen, door elkaar: het goede en twee vlak ernaast (van `lo` tot en met `hi`). */
export function answersNear(answer: number, lo: number, hi: number, rnd: Rnd = Math.random): number[] {
  const wrong = shuffled([answer - 2, answer - 1, answer + 1, answer + 2].filter(n => n >= lo && n <= hi), rnd).slice(0, 2);
  return shuffled([answer, ...wrong], rnd);
}

/** Hoeveel dingen er liggen om te tellen: de eerste vraag weinig (1 tot 4), daarna steeds wat meer (tot 9). */
export function makeCount(round: number, rnd: Rnd = Math.random): number {
  const lo = Math.min(1 + round * 2, 5), hi = Math.min(4 + round * 2, COUNT_MAX);
  return lo + int(hi - lo + 1, rnd);
}

/**
 * Waar `n` dingen in een vak liggen: op een rooster van `cols` bij `rows`, elk een klein stukje van het midden van
 * zijn hokje af (hooguit een tiende hokje), zodat het er los uitziet en ze elkaar toch nooit raken. De plekken zijn
 * van 0 tot 1, van links naar rechts en van boven naar beneden.
 */
export function scatter(n: number, rnd: Rnd = Math.random, grid?: { cols: number; rows: number }): { cols: number; rows: number; spots: { x: number; y: number }[] } {
  // zonder vast rooster: ongeveer twee keer zo breed als hoog, net groot genoeg
  const cols = grid?.cols ?? Math.max(2, Math.ceil(Math.sqrt(n * 2))), rows = grid?.rows ?? Math.max(1, Math.ceil(n / cols));
  const cells = shuffled(Array.from({ length: cols * rows }, (_, i) => i), rnd).slice(0, n).sort((a, b) => a - b);
  const spots = cells.map(i => ({
    x: ((i % cols) + 0.5 + (rnd() - 0.5) * 0.2) / cols,
    y: (Math.floor(i / cols) + 0.5 + (rnd() - 0.5) * 0.2) / rows,
  }));
  return { cols, rows, spots };
}

/** Het grootste groepje bij 'waar zijn de meeste', en het rooster waarop elk groepje ligt (overal even groot). */
export const MORE_MAX = 8;
export const MORE_GRID = { cols: 4, rows: 2 };
/**
 * Waar zijn de meeste: `groups` groepjes met elk een ander aantal. Het grootste groepje heeft minstens `gap` meer dan
 * elk ander: met een groot verschil zie je het in één oogopslag, met een klein verschil moet je tellen.
 */
export function makeMore(groups: number, gap: number, rnd: Rnd = Math.random): number[] {
  const lo = groups - 1 + gap;
  const most = lo + int(MORE_MAX - lo + 1, rnd);
  const smaller = shuffled(Array.from({ length: most - gap }, (_, i) => i + 1), rnd).slice(0, groups - 1);
  return shuffled([most, ...smaller], rnd);
}
/** Waar zijn de minste: net andersom. Het kleinste groepje heeft minstens `gap` minder dan elk ander. */
export function makeFewest(groups: number, gap: number, rnd: Rnd = Math.random): number[] {
  const hi = MORE_MAX - gap - (groups - 2);
  const least = 1 + int(hi, rnd);
  const bigger = shuffled(Array.from({ length: MORE_MAX - least - gap + 1 }, (_, i) => least + gap + i), rnd).slice(0, groups - 1);
  return shuffled([least, ...bigger], rnd);
}

// ------------------------------------------------------------ andersom, en steeds anders neergelegd
/**
 * Gaat deze vraag andersom (de minste in plaats van de meeste, van groot naar klein)? De eerste vraag en een heel
 * makkelijke vraag (stap 0) nooit: die zijn zoals een kind het kent. Daarna op goed geluk, maar nooit drie keer achter
 * elkaar hetzelfde. `before`: hoe de vorige vragen van dit puzzeltje gingen.
 */
export function turnAround(before: readonly boolean[], step: number, rnd: Rnd = Math.random): boolean {
  if (!before.length || step <= 0) return false;
  const [a, b] = before.slice(-2);
  if (before.length >= 2 && a === b) return !a;
  return rnd() < 0.5;
}

/**
 * Hoe de dingen bij tellen liggen: netjes op een rij (het makkelijkst), in een rekenrek van twee keer vijf, los in het
 * gras of in een kring op een bord. Elke vraag anders dan de vorige (`last`).
 */
export type CountLook = 'line' | 'frame' | 'field' | 'ring';
export function countLook(step: number, last: string | undefined, rnd: Rnd = Math.random): CountLook {
  const looks: CountLook[] = step <= 0 ? ['line', 'frame'] : step === 1 ? ['line', 'frame', 'field', 'ring'] : ['frame', 'field', 'ring'];
  return pickOther(looks, last as CountLook, rnd);
}

/** Plekken netjes in een rooster van `cols` bij `rows`, van links naar rechts en van boven naar beneden (van 0 tot 1). */
export function tidy(n: number, cols: number, rows: number): { x: number; y: number }[] {
  return Array.from({ length: n }, (_, i) => ({ x: ((i % cols) + 0.5) / cols, y: (Math.floor(i / cols) + 0.5) / rows }));
}

/**
 * `n` plekken in een kring, op een rond bord van `cols` bij `rows` hokjes (even breed als hoog). De buren staan minstens
 * een hokje uit elkaar en niemand komt over de rand van het bord.
 */
export function ring(n: number, rnd: Rnd = Math.random): { cols: number; rows: number; spots: { x: number; y: number }[] } {
  if (n <= 1) return { cols: 2, rows: 2, spots: [{ x: 0.5, y: 0.5 }] };
  const r = Math.max(0.9, 0.55 / Math.sin(Math.PI / n));
  const size = Math.ceil(2 * r + 1.4);
  const start = rnd() * Math.PI * 2;
  const spots = Array.from({ length: n }, (_, i) => {
    const a = start + (i * Math.PI * 2) / n;
    return { x: (size / 2 + r * Math.cos(a)) / size, y: (size / 2 + r * Math.sin(a)) / size };
  });
  return { cols: size, rows: size, spots };
}

/**
 * Hoe de groepjes bij 'waar zijn de meeste' liggen: netjes op een rij onder elkaar (dan zie je het aan de lengte), los
 * op een rij, of los in vakjes naast elkaar. Vakjes alleen als `boxes` (drie vakjes passen niet op een smal scherm).
 */
export type MoreLook = 'line' | 'strip' | 'box';
export function moreLook(step: number, boxes: boolean, last: string | undefined, rnd: Rnd = Math.random): MoreLook {
  if (step <= 0) return 'line';
  const looks: MoreLook[] = step === 1 ? ['line', 'strip', 'box'] : ['strip', 'box'];
  return pickOther(boxes ? looks : looks.filter(l => l !== 'box'), last as MoreLook, rnd);
}

/** Volgorde: de getallen om te leggen. Eerst drie kleine (tot vijf), dan tot zeven, en daarna vier tot negen. */
export function orderNumbers(step: number, rnd: Rnd = Math.random): number[] {
  const count = step >= 2 ? 4 : 3, hi = step <= 0 ? 5 : step === 1 ? 7 : COUNT_MAX;
  return shuffled(Array.from({ length: hi }, (_, i) => i + 1), rnd).slice(0, count);
}

// ------------------------------------------------------------ rijtje, wat hoort er niet bij, memory
/** De rijtjes die steeds herhalen: per plek welk plaatje (0, 1 of 2). Het eerste (om en om) is het makkelijkst. */
export const PATTERNS: number[][] = [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 0, 1, 1]];
/** Zoveel plaatjes van het rijtje zie je hooguit en minstens; het volgende is de vraag. */
export const PATTERN_LEN = { min: 4, max: 7 };
export interface Pattern {
  shown: number[];
  answer: number;
}
/**
 * Een rijtje dat steeds herhaalt, met het volgende plaatje als vraag. De eerste vraag is om en om, daarna een van de
 * langere. Het rijtje is niet altijd even lang: anderhalf tot twee keer het stukje dat herhaalt, en hooguit `max` lang (op een
 * smal scherm wat korter, anders worden de plaatjes te klein).
 */
export function makePattern(round: number, rnd: Rnd = Math.random, max = PATTERN_LEN.max): Pattern {
  const unit = round <= 0 ? PATTERNS[0] : pickOf(PATTERNS.slice(1), rnd);
  const len = Math.max(PATTERN_LEN.min, Math.min(max, unit.length + 2 + int(unit.length, rnd)));
  return { shown: Array.from({ length: len }, (_, i) => unit[i % unit.length]), answer: unit[len % unit.length] };
}
/** Waarmee het rijtje gelegd wordt: plaatjes, gekleurde kralen aan een touwtje, of één plaatje in een kleine en een grote maat. */
export type PatternLook = 'pics' | 'beads' | 'sizes';
export function patternLook(step: number, last: string | undefined, rnd: Rnd = Math.random): PatternLook {
  return pickOther<PatternLook>(step <= 0 ? ['pics', 'beads'] : ['pics', 'beads', 'sizes'], last as PatternLook, rnd);
}
/** De kralen: felle kleuren die goed van elkaar te onderscheiden zijn. */
export const BEADS = [
  { id: 'red', color: '#e8574c', shade: '#b8423b' },
  { id: 'yellow', color: '#ffd23f', shade: '#d9a520' },
  { id: 'blue', color: '#4a90e2', shade: '#2f6fb8' },
  { id: 'green', color: '#6cc04a', shade: '#4f9a35' },
  { id: 'purple', color: '#9b6ad8', shade: '#7448b4' },
  { id: 'orange', color: '#f59a3c', shade: '#c8681b' },
] as const;
/** Drie kralen voor een rijtje (nummers in BEADS). Nooit rood en groen samen: die lijken voor sommige kinderen op elkaar. */
export function beadColors(rnd: Rnd = Math.random): number[] {
  const red = BEADS.findIndex(b => b.id === 'red'), green = BEADS.findIndex(b => b.id === 'green');
  const drop = rnd() < 0.5 ? red : green;
  return shuffled(BEADS.map((_, i) => i).filter(i => i !== drop), rnd).slice(0, 3);
}

/**
 * Hoe 'wat hoort er niet bij' gaat: drie keer hetzelfde en één heel ander ding (het makkelijkst), vier keer hetzelfde met
 * één in een andere kleur, vier keer hetzelfde met één op zijn kop, of drie uit één groep en één uit een andere groep.
 */
export type OddLook = 'same' | 'colour' | 'turn' | 'family';
export function oddLook(step: number, last: string | undefined, rnd: Rnd = Math.random): OddLook {
  const looks: OddLook[] = step <= 0 ? ['same', 'colour'] : step === 1 ? ['colour', 'turn', 'family'] : ['turn', 'family'];
  return pickOther(looks, last as OddLook, rnd);
}

/**
 * Wat hoort er niet bij: drie uit één groep en één vreemde eend, door elkaar. `families`: groepen die bij elkaar horen
 * staan samen in een familie (eten en drinken, bomen en bloemen); de vreemde eend komt altijd uit een andere familie,
 * zodat er geen twijfel is. `same`: de drie zijn drie keer hetzelfde plaatje (het makkelijkst). Null: er valt niets te kiezen.
 */
export function makeOdd<T>(families: readonly (readonly (readonly T[])[])[], same: boolean, rnd: Rnd = Math.random): { items: T[]; odd: number } | null {
  const homes = families.flatMap((family, f) => family.filter(g => g.length >= (same ? 1 : 3)).map(group => ({ group, f })));
  if (!homes.length) return null;
  const home = pickOf(homes, rnd);
  const three = same ? Array<T>(3).fill(pickOf(home.group, rnd)) : shuffled(home.group, rnd).slice(0, 3);
  const strangers = families.filter((_, f) => f !== home.f).flat(2) as T[];
  if (!strangers.length) return null;
  const odd = int(4, rnd);
  const items = [...three];
  items.splice(odd, 0, pickOf(strangers, rnd));
  return { items, odd };
}

/**
 * Memory. `pairs`: hoeveel paren er in de eerste, tweede en derde ronde liggen. `grace`: missen hoort bij memory;
 * pas met meer missers dan zoveel keer het aantal paren telt een ronde niet meer als in één keer goed. Zo haalt een
 * kind dat een beetje onthoudt het altijd, en alleen wie maar wat omdraait niet.
 */
export const MEMORY = { pairs: [2, 3, 4], grace: 2 };
export const memoryPairs = (round: number): number => MEMORY.pairs[Math.max(0, Math.min(round, MEMORY.pairs.length - 1))];
/** De kaartjes door elkaar: elk getal van 0 tot `pairs` ligt er twee keer. */
export const dealPairs = (pairs: number, rnd: Rnd = Math.random): number[] => shuffled(Array.from({ length: pairs * 2 }, (_, i) => i >> 1), rnd);
export const memoryClean = (misses: number, pairs: number): boolean => misses <= pairs * MEMORY.grace;

// ------------------------------------------------------------ vragen over dieren
const isSpecies = (sp: string): sp is SpeciesId => sp in SPECIES;

/**
 * De dieren voor een vraag: wat er in het park woont en in `clear` staat (dieren waarbij het antwoord duidelijk is),
 * aangevuld met andere dieren uit `clear` tot er minstens `min` zijn. Zo gaat een vraag het liefst over je eigen dieren.
 */
export function askPool(park: readonly string[], clear: readonly SpeciesId[], min: number, rnd: Rnd = Math.random): SpeciesId[] {
  const own = [...new Set(park)].filter((sp): sp is SpeciesId => clear.includes(sp as SpeciesId));
  const rest = shuffled(clear.filter(sp => !own.includes(sp)), rnd);
  return [...own, ...rest.slice(0, Math.max(0, min - own.length))];
}

/** Voer dat op elkaar lijkt, staat in dezelfde groep: daar kies je nooit tussen (hooi of blaadjes, vlees of vis). */
const FOOD_GROUP: Record<FoodId, number> = { hay: 0, grain: 0, leaves: 0, bamboo: 0, fern: 0, veg: 1, fruit: 1, meat: 2, fish: 2 };
/** Dieren waarvan een kind weet wat ze eten: een leeuw vlees, een pinguïn vis, een panda bamboe, een konijn een wortel. */
export const EAT_CLEAR: SpeciesId[] = [
  'lion', 'tiger', 'cheetah', 'panther', 'wolf', 'crocodile', 'shark',
  'penguin', 'seal', 'dolphin', 'orca', 'pelican', 'otter', 'walrus',
  'panda', 'redpanda', 'giraffe', 'koala', 'sloth',
  'monkey', 'parrot', 'toucan', 'lemur',
  'cow', 'sheep', 'zebra', 'bison', 'reindeer',
  'rabbit', 'pig', 'turtle', 'chicken', 'duck',
];
/** Wat eet dit dier: het goede voer (uit SPECIES) en `n - 1` soorten voer die er niet op lijken, door elkaar. */
export function eatChoices(sp: SpeciesId, rnd: Rnd = Math.random, n = 3): FoodId[] {
  const right = SPECIES[sp].food;
  const wrong = shuffled((Object.keys(FOOD_GROUP) as FoodId[]).filter(f => FOOD_GROUP[f] !== FOOD_GROUP[right]), rnd).slice(0, n - 1);
  return shuffled([right, ...wrong], rnd);
}
/**
 * Wie eet dit (de omgekeerde vraag): het dier `answer` en `n - 1` dieren uit EAT_CLEAR die iets heel anders eten
 * (ander soort voer, en ook niet hetzelfde als elkaar als dat kan). Het liefst dieren uit `park`.
 */
export function eaterChoices(answer: SpeciesId, park: readonly string[], rnd: Rnd = Math.random, n = 3): SpeciesId[] {
  const food = SPECIES[answer].food;
  const far = EAT_CLEAR.filter(sp => sp !== answer && FOOD_GROUP[SPECIES[sp].food] !== FOOD_GROUP[food]);
  const order = [...shuffled(far.filter(sp => park.includes(sp)), rnd), ...shuffled(far.filter(sp => !park.includes(sp)), rnd)];
  // eerst dieren die elk iets anders eten, dan (als het moet) de rest
  const picked: SpeciesId[] = [];
  for (const sp of order) if (picked.length < n - 1 && !picked.some(p => SPECIES[p].food === SPECIES[sp].food)) picked.push(sp);
  for (const sp of order) if (picked.length < n - 1 && !picked.includes(sp)) picked.push(sp);
  return shuffled([answer, ...picked], rnd);
}

/** Slaapplekken die op elkaar lijken (stro of stal, rots of grot, boom of klimboom): daar kies je nooit tussen. */
const BED_GROUP: Record<BedKind, number> = { straw: 0, shed: 0, fernbed: 0, rock: 1, cave: 1, shade: 2, climb: 2, nest: 3, coral: 4 };
/**
 * Wie slaapt hier: het dier `answer` en twee dieren die ergens heel anders slapen, door elkaar. Het liefst dieren uit
 * `park`; wonen daar te weinig andere slapers, dan komen er andere dieren bij.
 */
export function bedChoices(answer: SpeciesId, park: readonly string[], rnd: Rnd = Math.random, n = 3): SpeciesId[] {
  const group = BED_GROUP[SPECIES[answer].bed];
  const far = (sp: string): sp is SpeciesId => isSpecies(sp) && sp !== answer && BED_GROUP[SPECIES[sp].bed] !== group;
  const own = shuffled([...new Set(park)].filter(far), rnd);
  const rest = shuffled((Object.keys(SPECIES) as SpeciesId[]).filter(sp => far(sp) && !own.includes(sp)), rnd);
  return shuffled([answer, ...[...own, ...rest].slice(0, n - 1)], rnd);
}
/**
 * Waar slaapt dit dier (de omgekeerde vraag): zijn eigen slaapplek en `n - 1` slaapplekken die er niet op lijken, elk
 * uit een andere groep (dus nooit stro en een stal samen). Er zijn vijf groepen: hooguit vijf plekken.
 */
export function bedSpots(answer: SpeciesId, rnd: Rnd = Math.random, n = 3): BedKind[] {
  const right = SPECIES[answer].bed;
  const picked: BedKind[] = [];
  for (const bed of shuffled(Object.keys(BED_GROUP) as BedKind[], rnd))
    if (picked.length < n - 1 && BED_GROUP[bed] !== BED_GROUP[right] && !picked.some(p => BED_GROUP[p] === BED_GROUP[bed])) picked.push(bed);
  return shuffled([right, ...picked], rnd);
}

/** Dieren met een geluid dat een kind kent. Wie hetzelfde getal heeft, klinkt te veel als de ander (schaap en geit). */
const SOUND_GROUP: Partial<Record<SpeciesId, number>> = {
  cow: 0, pig: 1, sheep: 2, goat: 2, horse: 3, donkey: 4, chicken: 5, duck: 6, lion: 7, tiger: 7, elephant: 8, monkey: 9, owl: 10, wolf: 11, parrot: 12, seal: 13, dolphin: 14,
};
export const SOUND_CLEAR = Object.keys(SOUND_GROUP) as SpeciesId[];
/** Schaduwen die je aan hun vorm herkent (oren, hoorns, een slurf, een snavel). Wie dezelfde naam heeft, lijkt te veel op de ander. */
const SHADOW_GROUP: Partial<Record<SpeciesId, string>> = {
  rabbit: 'ears', kangaroo: 'ears', horse: 'horse', zebra: 'horse', donkey: 'horse', giraffe: 'giraffe', goat: 'horns', gazelle: 'horns', reindeer: 'antlers',
  elephant: 'trunk', crocodile: 'croc', flamingo: 'flamingo', toucan: 'beak', pelican: 'beak', duck: 'beak', ostrich: 'ostrich', peacock: 'peacock', chicken: 'chicken',
  dolphin: 'fish', shark: 'fish', orca: 'fish', ray: 'ray', turtle: 'turtle', rhino: 'rhino', hippo: 'hippo', yak: 'bull', bison: 'bull', cow: 'bull', pig: 'pig',
  wolf: 'wolf', arcticfox: 'wolf', walrus: 'walrus', camel: 'camel', seal: 'seal',
};
export const SHADOW_CLEAR = Object.keys(SHADOW_GROUP) as SpeciesId[];

/**
 * Drie dieren om uit te kiezen, door elkaar: `answer` en twee andere uit `clear` die er volgens `group` niet op lijken
 * (en ook niet op elkaar). Het liefst dieren uit `park`.
 */
function unlikeChoices(answer: SpeciesId, park: readonly string[], group: Partial<Record<SpeciesId, number | string>>, rnd: Rnd, n = 3): SpeciesId[] {
  const clear = Object.keys(group) as SpeciesId[];
  const order = [...shuffled(clear.filter(sp => park.includes(sp)), rnd), ...shuffled(clear.filter(sp => !park.includes(sp)), rnd)];
  const picked = [answer];
  for (const sp of order) {
    if (picked.length >= n) break;
    if (!picked.some(p => p === sp || group[p] === group[sp])) picked.push(sp);
  }
  return shuffled(picked, rnd);
}
/** Welk dier maakt dit geluid: het goede dier en twee (of `n - 1`) die heel anders klinken. */
export const soundChoices = (answer: SpeciesId, park: readonly string[], rnd: Rnd = Math.random, n = 3): SpeciesId[] => unlikeChoices(answer, park, SOUND_GROUP, rnd, n);
/** Van welk dier is deze schaduw: het goede dier en twee (of `n - 1`) met een heel andere vorm. */
export const shadowChoices = (answer: SpeciesId, park: readonly string[], rnd: Rnd = Math.random, n = 3): SpeciesId[] => unlikeChoices(answer, park, SHADOW_GROUP, rnd, n);

/** Uit hoeveel plaatjes je kiest bij een vraag over dieren of afval: drie, en bij een moeilijke vraag (stap 2 en hoger) vier. */
export const choiceCount = (step: number): number => (step >= 2 ? 4 : 3);

/**
 * Per vraag: de gewone vraag (false) of de omgekeerde (true), zoals 'wat eet dit dier' en 'wie eet dit'. De eerste is
 * een gok, daarna meestal de andere, soms dezelfde nog eens, maar nooit drie keer dezelfde achter elkaar. Bij twee of
 * meer vragen komen ze allebei een keer.
 */
export function turnPlan(rounds: number, rnd: Rnd = Math.random): boolean[] {
  const out: boolean[] = [];
  for (let i = 0; i < rounds; i++) {
    const prev = out[i - 1];
    if (i === 0) out.push(rnd() < 0.5);
    else if (i >= 2 && out[i - 2] === prev) out.push(!prev);
    else out.push(rnd() < 0.75 ? !prev : prev);
  }
  if (rounds >= 2 && out.every(v => v === out[0])) out[rounds - 1] = !out[0];
  return out;
}

/// ------------------------------------------------------------ de kassa: betalen met munten
/** Een stap (uit stepFor) als plek in een tabelletje van drie: 0, 1 of 2. */
const tier = (step: number): number => Math.max(0, Math.min(2, Math.round(step)));

/**
 * De kassa. Per stap: wat één ding kost (eerst 2 tot 4 munten, dan 3 tot 6, dan 5 tot 8). Vanaf stap 1 koopt de gast
 * soms twee dingen (`both`: zo vaak, elk 1 tot `bothMax` munten), of pak je de munten uit een portemonnee in plaats
 * van van de stapel (`purse`: zo vaak). Vanaf stap 2 is er ook een grote munt die twee telt.
 */
export const PAY = { prices: [[2, 4], [3, 6], [5, 8]] as [number, number][], twosFrom: 2, both: 0.35, bothMax: [3, 3, 4], purse: 0.45 };
/**
 * Hoe het prijskaartje de prijs laat zien: het getal met de muntjes eronder ('both'), alleen de muntjes om te tellen
 * ('dots'), of alleen het getal ('number': de kassa telt mee, dus je ziet wanneer het klopt).
 */
export type PriceShow = 'both' | 'dots' | 'number';
export interface Pay {
  /** Wat elk ding kost (één of twee dingen). */
  items: number[];
  /** Wat het samen kost: zoveel moet er in het bakje. */
  price: number;
  show: PriceShow;
  /** Er is een grote munt die twee telt. */
  twos: boolean;
  /** De munten in de portemonnee (1 of 2), of null: dan pak je ze van een stapel die nooit op raakt. */
  purse: number[] | null;
}
export function makePay(step: number, rnd: Rnd = Math.random): Pay {
  const r = tier(step);
  if (r >= 1 && rnd() < PAY.both) {
    const hi = PAY.bothMax[r];
    const items = [1 + int(hi, rnd), 1 + int(hi, rnd)];
    return { items, price: items[0] + items[1], show: 'both', twos: false, purse: null };
  }
  const [lo, hi] = PAY.prices[r];
  const price = lo + int(hi - lo + 1, rnd);
  const twos = r >= PAY.twosFrom;
  const show: PriceShow = r === 0 ? 'both' : r === 1 ? (rnd() < 0.5 ? 'dots' : 'both') : rnd() < 0.4 ? 'number' : 'both';
  const purse = r >= 1 && rnd() < PAY.purse ? purseFor(price, twos, rnd) : null;
  return { items: [price], price, show, twos, purse };
}
/**
 * De munten in de portemonnee: altijd wat meer dan nodig, en zo dat je nooit vast komt te zitten (er past altijd nog
 * een munt tot het precies genoeg is). Met grote munten: één of twee daarvan, en genoeg kleine om het af te maken.
 */
export function purseFor(price: number, twos: boolean, rnd: Rnd = Math.random): number[] {
  if (!twos) return Array<number>(price + 1 + int(2, rnd)).fill(1);
  const big = 1 + int(Math.min(2, Math.floor(price / 2)), rnd);
  return shuffled([...Array<number>(big).fill(2), ...Array<number>(price - big * 2 + 2).fill(1)], rnd);
}
export const payKey = (q: Pay): string => `p${q.items.join('+')}${q.show}${q.twos ? 't' : ''}${q.purse ? 'p' : ''}`;
/** Past er nog een munt van `coin` bij in het bakje, of wordt het dan te veel? */
export const coinFits = (paid: number, coin: number, price: number): boolean => paid + coin <= price;

// ------------------------------------------------------------ ijsjes stapelen
/** De smaken: aardbei, vanille, chocola, munt en bosbes (kleur van het bolletje en van de bak). */
export const FLAVORS = [
  { id: 'strawberry', color: '#f5879a', shade: '#d9607a' },
  { id: 'vanilla', color: '#fbe6a6', shade: '#e2c574' },
  { id: 'chocolate', color: '#9a6240', shade: '#714328' },
  { id: 'mint', color: '#9be0c0', shade: '#5fbf96' },
  { id: 'blueberry', color: '#8fa8f0', shade: '#5f7fd6' },
] as const;
/** Wat er bovenop kan: een kers, een wafeltje of een parasolletje. */
export const TOPPINGS = ['cherry', 'wafer', 'parasol'] as const;
/**
 * Per stap: hoeveel bolletjes (van tot en met) en uit hoeveel bakken je kiest. `cup`: zo vaak in een bekertje in plaats
 * van een horen. `top`: vanaf stap 1 zo vaak iets bovenop, als laatste.
 */
export const SCOOPS = { scoops: [[2, 2], [2, 3], [3, 4]] as [number, number][], tubs: [3, 4, 5], cup: 0.4, top: 0.5 };
export interface Scoops {
  /** De smaken van onder naar boven (nummers in FLAVORS). */
  order: number[];
  /** De bakken waaruit je kiest. */
  tubs: number[];
  /** In een bekertje (anders een horen). */
  cup: boolean;
  /** Wat er bovenop moet (nummer in TOPPINGS), of null. */
  top: number | null;
}
/**
 * Een ijsje om na te maken. Twee keer dezelfde smaak boven op elkaar mag (zo blijf je kijken), maar het hele ijsje is
 * nooit één smaak.
 */
export function makeScoops(step: number, rnd: Rnd = Math.random): Scoops {
  const r = tier(step);
  const [lo, hi] = SCOOPS.scoops[r];
  const n = lo + int(hi - lo + 1, rnd);
  const tubs = shuffled(FLAVORS.map((_, i) => i), rnd).slice(0, SCOOPS.tubs[r]);
  let order: number[] = [];
  for (let i = 0; i < 20 && new Set(order).size < 2; i++) order = Array.from({ length: n }, () => pickOf(tubs, rnd));
  if (new Set(order).size < 2) order[0] = tubs.find(k => k !== order[1]) ?? order[0];
  const cup = rnd() < SCOOPS.cup;
  const top = r >= 1 && rnd() < SCOOPS.top ? int(TOPPINGS.length, rnd) : null;
  return { order, tubs, cup, top };
}
export const scoopsKey = (q: Scoops): string => `i${q.order.join('')}${q.cup ? 'c' : ''}${q.top ?? ''}`;

// ------------------------------------------------------------ kaartjes knippen
/** De kaartjes: elke kleur met een eigen vorm erop, zodat je ze ook zonder kleur uit elkaar houdt. */
export const TICKETS = [
  { id: 'red', color: '#e0584f', shade: '#b8423b', shape: 'heart' },
  { id: 'blue', color: '#4a90e2', shade: '#2f6fb8', shape: 'star' },
  { id: 'yellow', color: '#ffd23f', shade: '#d9a520', shape: 'circle' },
  { id: 'green', color: '#6cc04a', shade: '#4f9a35', shape: 'triangle' },
] as const;
/**
 * Per stap: hoeveel gasten er in de rij staan (van tot en met), hoeveel daarvan het goede kaartje hebben (van tot en
 * met) en hoeveel soorten kaartjes er zijn. `shape`: vanaf stap 1 gaat het zo vaak om het plaatje op het kaartje in
 * plaats van de kleur (dan hebben alle kaartjes dezelfde kleur).
 */
export const TICKET_ROW = {
  row: [[4, 5], [5, 6], [6, 7]] as [number, number][], right: [[2, 2], [2, 3], [3, 4]] as [number, number][], kinds: [2, 3, 4], shape: 0.4,
};
export interface Tickets {
  /** 'color': knip de kaartjes met deze kleur; 'shape': met dit plaatje. */
  by: 'color' | 'shape';
  /** Het kaartje van de attractie (nummer in TICKETS). */
  want: number;
  /** De kaartjes in de rij. */
  row: number[];
}
export function makeTickets(step: number, rnd: Rnd = Math.random): Tickets {
  const r = tier(step);
  const [rowLo, rowHi] = TICKET_ROW.row[r], [rightLo, rightHi] = TICKET_ROW.right[r];
  const n = rowLo + int(rowHi - rowLo + 1, rnd);
  const right = Math.min(n - 1, rightLo + int(rightHi - rightLo + 1, rnd));
  const kinds = shuffled(TICKETS.map((_, i) => i), rnd).slice(0, TICKET_ROW.kinds[r]);
  const want = kinds[0], others = kinds.slice(1);
  const row = [...Array<number>(right).fill(want), ...Array.from({ length: n - right }, () => pickOf(others, rnd))];
  const by = r >= 1 && rnd() < TICKET_ROW.shape ? 'shape' : 'color';
  return { by, want, row: shuffled(row, rnd) };
}
export const ticketsKey = (q: Tickets): string => `t${q.by[0]}${q.want}${q.row.join('')}`;
/** Zoveel gasten staan er naast elkaar: tot vier in één rij, anders in twee rijen (de bovenste het langst). */
export const queuePer = (n: number): number => (n <= 4 ? n : Math.ceil(n / 2));

// ------------------------------------------------------------ afval sorteren
/** De drie bakken: papier (blauw), plastic (oranje) en groente en fruit (groen), elk met een plaatje erop. */
export type Bin = 'paper' | 'plastic' | 'green';
export const BINS: Bin[] = ['paper', 'plastic', 'green'];
/** Wat er weggegooid wordt, en in welke bak het hoort. */
export const WASTE: Record<string, Bin> = {
  newspaper: 'paper', box: 'paper', paperbag: 'paper',
  bottle: 'plastic', crisps: 'plastic', cup: 'plastic',
  apple: 'green', banana: 'green', carrot: 'green',
};
/** Hoeveel dingen er per vraag weg moeten: 3, 4, 5. */
export const SORT_COUNT = [3, 4, 5];
/** De dingen voor één vraag: nooit twee keer hetzelfde, en elke bak van `bins` komt minstens een keer aan de beurt. */
export function makeWaste(round: number, rnd: Rnd = Math.random, bins: readonly Bin[] = BINS): string[] {
  const n = SORT_COUNT[Math.max(0, Math.min(round, SORT_COUNT.length - 1))];
  const all = Object.keys(WASTE).filter(k => bins.includes(WASTE[k]));
  const first = bins.map(bin => pickOf(all.filter(k => WASTE[k] === bin), rnd));
  const rest = shuffled(all.filter(k => !first.includes(k)), rnd).slice(0, Math.max(0, n - first.length));
  return shuffled([...first, ...rest], rnd).slice(0, n);
}

/** Welke bakken er staan: bij de makkelijkste vraag (stap 0) twee van de drie, daarna alle drie. Altijd in dezelfde volgorde. */
export function sortBins(step: number, rnd: Rnd = Math.random): Bin[] {
  if (step > 0) return [...BINS];
  const skip = pickOf(BINS, rnd);
  return BINS.filter(b => b !== skip);
}
/**
 * Wat hoort in deze bak (de omgekeerde vraag): één ding dat in `bin` hoort en `n - 1` dingen uit de andere bakken
 * (om en om uit allebei), door elkaar.
 */
export function wastePick(bin: Bin, n: number, rnd: Rnd = Math.random): { items: string[]; answer: string } {
  const all = Object.keys(WASTE);
  const answer = pickOf(all.filter(k => WASTE[k] === bin), rnd);
  const others = shuffled(BINS.filter(b => b !== bin), rnd).map(b => shuffled(all.filter(k => WASTE[k] === b), rnd));
  const wrong: string[] = [];
  for (let i = 0; wrong.length < n - 1 && i < 6; i++) {
    const k = others[i % 2][i >> 1];
    if (k) wrong.push(k);
  }
  return { items: shuffled([answer, ...wrong], rnd), answer };
}

// ------------------------------------------------------------ warm of koud
/** De dieren die het warm willen (een warmtelamp) of koud (een ijsblok): dezelfde als in het spel (CLIMATE). */
export const CLIMATE_CLEAR = Object.keys(CLIMATE) as SpeciesId[];
/** Hoeveel dieren per vraag: 2, 3, 3. */
export const CLIMATE_COUNT = [2, 3, 3];
/**
 * De dieren voor één vraag (uit `pool`, dieren met een plaatje): liefst die nog niet geweest zijn, en altijd minstens
 * één die het warm en één die het koud wil, zodat je echt moet kiezen. Leeg als dat niet kan.
 */
export function makeClimate(round: number, pool: readonly SpeciesId[], seen: Set<string>, rnd: Rnd = Math.random): SpeciesId[] {
  const n = CLIMATE_COUNT[Math.max(0, Math.min(round, CLIMATE_COUNT.length - 1))];
  const fresh = (list: SpeciesId[]): SpeciesId[] => [...shuffled(list.filter(sp => !seen.has(sp)), rnd), ...shuffled(list.filter(sp => seen.has(sp)), rnd)];
  const warm = fresh(pool.filter(sp => CLIMATE[sp] === 'lamp')), cold = fresh(pool.filter(sp => CLIMATE[sp] === 'icebox'));
  if (!warm.length || !cold.length) return [];
  const rest = fresh(pool.filter(sp => sp !== warm[0] && sp !== cold[0] && CLIMATE[sp]));
  const out = shuffled([warm[0], cold[0], ...rest.slice(0, n - 2)], rnd);
  for (const sp of out) seen.add(sp);
  return out;
}

/**
 * Wie wil het warm (`want` is 'lamp') of wie wil het koud ('icebox'): één dier dat dat wil en `n - 1` dieren die het
 * juist andersom willen, uit `pool`. Liefst dieren die nog niet geweest zijn (`seen`). Null als het niet kan.
 */
export function climatePick(want: 'lamp' | 'icebox', pool: readonly SpeciesId[], n: number, seen: Set<string>, rnd: Rnd = Math.random): { options: SpeciesId[]; answer: SpeciesId } | null {
  const fresh = (list: SpeciesId[]): SpeciesId[] => [...shuffled(list.filter(sp => !seen.has(sp)), rnd), ...shuffled(list.filter(sp => seen.has(sp)), rnd)];
  const yes = fresh(pool.filter(sp => CLIMATE[sp] === want)), no = fresh(pool.filter(sp => CLIMATE[sp] && CLIMATE[sp] !== want));
  if (!yes.length || !no.length) return null;
  const answer = yes[0];
  seen.add(answer);
  return { options: shuffled([answer, ...no.slice(0, n - 1)], rnd), answer };
}

// ------------------------------------------------------------ aquarium poetsen
/**
 * Per vraag: zoveel plekken alg op het glas (3, 4, 5) en zoveel stukjes afval in het water (1, 2, 2). `reach`: zo dicht
 * (van 0 tot 1) moet je vinger bij een plek alg zijn om hem weg te vegen; `rub`: zo lang moet je erover vegen.
 */
export const TANK = { algae: [3, 4, 5], litter: [1, 2, 2], reach: 0.13, rub: 0.5, fishOnly: [2, 3, 4] };
/** Wat er in het aquarium te doen is: alleen het glas vegen, alleen afval vissen (dan `fishOnly` stukjes), of allebei. */
export type TankJob = 'wipe' | 'fish' | 'both';
/** De makkelijkste vraag (stap 0) is één klusje, stap 1 soms één en soms allebei, daarna altijd allebei. */
export function tankJob(step: number, rnd: Rnd = Math.random): TankJob {
  if (step >= 2 || (step === 1 && rnd() < 0.5)) return 'both';
  return rnd() < 0.5 ? 'wipe' : 'fish';
}
export interface Spot { x: number; y: number }
/**
 * Waar de algen en het afval zitten, als punten van 0 tot 1 in het glas. Ze liggen niet op elkaar, en niet helemaal
 * aan de rand of op de bodem (daar ligt het zand).
 */
export function makeTank(round: number, rnd: Rnd = Math.random, job: TankJob = 'both'): { algae: Spot[]; litter: Spot[] } {
  const r = Math.max(0, Math.min(round, TANK.algae.length - 1));
  const spots: Spot[] = [];
  const place = (): Spot => {
    let best: Spot = { x: 0.5, y: 0.4 }, far = -1;
    // een paar keer gooien en de plek nemen die het verst van de rest ligt
    for (let i = 0; i < 16; i++) {
      const p = { x: 0.12 + rnd() * 0.76, y: 0.14 + rnd() * 0.58 };
      const d = Math.min(9, ...spots.map(q => Math.hypot(p.x - q.x, p.y - q.y)));
      if (d > far) {
        far = d;
        best = p;
      }
    }
    spots.push(best);
    return best;
  };
  const algae = Array.from({ length: job === 'fish' ? 0 : TANK.algae[r] }, place);
  const litter = Array.from({ length: job === 'wipe' ? 0 : job === 'fish' ? TANK.fishOnly[r] : TANK.litter[r] }, place);
  return { algae, litter };
}
/** Hoeveel alg er na een veeg van lengte `len` over is (van 1 naar 0): een paar keer flink heen en weer is genoeg. */
export const scrub = (dirt: number, len: number, rub = TANK.rub): number => Math.max(0, dirt - len / rub);

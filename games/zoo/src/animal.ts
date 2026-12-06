// Eén dier: wat het wil, wat het doet en welke animatie daarbij hoort.
import * as THREE from 'three';
import { dusty } from './care';
import {
  ALSO, AQUATIC, CLIMATE, MIX_TILES, MUD_LOVERS, PETTABLE, TANK_WATER, TOY_DRINK, TOY_LIFT, type Nature, type Rare, type Terrain, type ToyKind,
  MAX_POOPS_CLEAN, SPACE, SPECIES, TERRAINS, WISH_ORDER, herdOf, palsOf, scares, spaceNeed, wildRange, wildFav, WILD_KINDS, PROP, PROPS, type PropGroup, type PropKind, type WildKind, type FenceNeed, type SpeciesId, type Variant, type WishId, type EscapeWay,
} from './data';
import { CLIMB_SECONDS, PUSH, ROCK_SECONDS, SWING, SWING_SECONDS, TETHER, TOY_PIVOT, UNDER, likesToy, rockAt, swingAt, toyGap, wishOrder, type Beat, type ShowMove } from './data';
import { climbGo, slopeLift } from './toymotion';
import { MURK, murkyWater } from './data';
import { CATCH } from './care';
import { dirtLook, dirtSkin, setDirt, type DirtLook } from './dirt';
import { Grid, tileIndex, tileXY } from './grid';
import { MODEL_SCALE, modelInfo, spawnModel, type ModelInfo, type Spawned } from './models';
import { BonePose, Rig } from './rig';
import { SCRUFF, dropAt, hangDepth, newSwing, sideOn, swingStep, type Swing } from './scruff';
import { toWorldX, toWorldZ } from './view';
import { SLOT_TAKEN, bedRoom, bedSlots, bedsShort, freeSlot, sleepSize, slotAt } from './beds';
import { newPose, poseAt, segAt, type AirPose, type AloftCue, type Body, type P3, type Plan } from './aloft';
import { CLIMBERS, CLIMB_TREES, bedDown, bedPlan, bedSeat, pickMove, treePlan, treeSize, type BedAt, type BedSeat, type ClimbCtx, type Climber, type TreeAt } from './climb';
import { FLYERS, YOUNG_FLIGHT, flightPlan, groundSpot, lineFree, type Flyer, type FlyTarget, type Sky } from './flight';
import { FAN_TAIL, FLOURISH, GAZE, LIE, PADDLERS, RUN_WINGS, SIT, STAND, SWIM, coatOf, flourishPose, gazeTurn, newBody3, pickFlourish, sauceGap, sauceOf, sizeOf, type Flourish, type Posture } from './sauce';
import { fenceFits } from './electric';
import { SCARY } from './data';

export interface Bed {
  x: number;
  y: number;
  kind: string;
  /** Hoeveel kwartslagen de slaapplek gedraaid staat: de plekjes waar de dieren liggen draaien mee (zie beds.ts), en de planken van de klimboom (zie climb.ts). */
  rot?: number;
}

export interface Trough {
  x: number;
  y: number;
  food: string | null;
  amount: number;
  /**
   * Een voeremmer die aan het glas van een aquarium hangt: het punt op het glas waar hij hangt. Zo'n emmer neemt
   * geen tegel in; de zeedieren zwemmen eronder en eten daar, met hun neus naar het glas.
   */
  hang?: [number, number];
}

export interface Toy {
  x: number;
  y: number;
  kind: string;
  /** Hoeveel kwartslagen het gedraaid is; een tunnel ligt dan van boven naar beneden in plaats van links naar rechts. */
  rot?: number;
  /**
   * De losse stukken (de ballen, de liggende stam): waar elk nu ligt, in tegels vanaf het midden van de tegel, en
   * hoe dik het is. `line`: een stam, die rolt uit zichzelf weer terug.
   */
  loose?: { ox: number; oy: number; r: number; line?: boolean }[];
}

/** Wat een dier van het park moet weten en kunnen. */
export interface AnimalWorld {
  /** Midden in de nacht (tussen twaalf en vijf): dan slaapt elk dier. */
  deepNight(): boolean;
  grid: Grid;
  troughs: Trough[];
  beds: Bed[];
  toys: Toy[];
  /** Willen dieren al iets leuks in hun verblijf (vanaf level 10)? */
  wantsFun(): boolean;
  /** Hoeveel levels er gehaald zijn: daar hangt aan welk speelgoed er al te koop is (en dus waar een dier om kan vragen). */
  levelsDone(): number;
  /**
   * De dag van vandaag, voor wat een dier het belangrijkst vindt: elke dag kiest elk dier opnieuw (zie wishOrder).
   * Null zolang de volgorde nog vast is (op de boerderij).
   */
  wishDay(): number | null;
  /** De bomen, planten en stenen in dit verblijf: daar loopt een dier af en toe naartoe. Steeds dezelfde lijst: niet bewaren. */
  wildSpots(regionId: number): readonly WildSpot[];
  /** Een dier doet iets met een boom, plant of steen: een paar blaadjes of stofjes op die plek. */
  nibbled(gx: number, gy: number, kind: WildKind): void;
  /** Is het nacht? Dan slapen de meeste dieren. */
  isNight(): boolean;
  /**
   * Een dier speelt zoveel seconden met dit ding: het ding beweegt mee. `facing`: de kant waar het dier naartoe kijkt.
   * `hits`: 1 = het dier geeft er stootjes tegen (in plaats van erop te zitten), -1 = het snuffelt er alleen aan.
   */
  playWith(toy: Toy, seconds: number, facing?: number, hits?: number): void;
  /** Een dier op (fromX, fromY) geeft een los stuk van dit ding een duwtje: het rolt van het dier weg. Lukt niet als het ding weg is. */
  nudgeToy(toy: Toy, piece: number, fromX: number, fromY: number): boolean;
  animals: Animal[];
  poopsIn(regionId: number): number;
  /** Hoe vies het water in dit verblijf is (0 tot 1); 0 als het geen bak van glas is. */
  murkIn(regionId: number): number;
  dropPoop(gx: number, gy: number): void;
  dropPuddle(gx: number, gy: number): void;
  /** Een dier poept of plast: af en toe hoor je dat. */
  messSound(kind: 'poop' | 'pee'): void;
  /** Hoeveel sneller dieren honger krijgen: meer als een level om voeren vraagt. */
  hungerRate(): number;
  /** De gast die het dichtst bij staat te kijken (binnen een paar tegels), of null. */
  guestNear(gx: number, gy: number): [number, number] | null;
  /** Een hartje boven deze plek. */
  heart(gx: number, gy: number, height: number): void;
  /** Een dier beweegt door het water: een paar spatters op deze plek. */
  splash(gx: number, gy: number): void;
  ate(trough: Trough): void;
  /** Hoe snel dieren moeten poepen; sneller als het level om opruimen vraagt. */
  poopRate(): number;
  /** Is er een hek van dit verblijf helemaal kapot? Dan voelen de dieren zich niet veilig. */
  brokenPen(regionId: number): boolean;
  /** Staat deze tegel in een bak van glas vol water? Dan zwemt een dier hoger: in het water in de bak. */
  inTank(tile: number): boolean;
  /** Regent het? Dan schuilen de meeste dieren bij hun slaapplek. */
  raining(): boolean;
  /** Willen dieren al warmte of kou (vanaf FEATURE.climate)? */
  wantsClimate(): boolean;
  /** Willen zeedieren al een waterfilter in hun bak (vanaf FEATURE.murk, tegelijk met het aquarium)? */
  wantsWater(): boolean;
  /** Willen dieren al groen en steen in hun verblijf (vanaf FEATURE.wild)? */
  wantsWild(): boolean;
  /** Zijn dieren al bang voor een roofdier in hun verblijf (vanaf FEATURE.safe)? */
  wantsSafe(): boolean;
  /**
   * Kan het personeel niet in dit verblijf (geen poort, of iets voor de poort)? Pas vanaf het level met personeel, en
   * nooit bij een aquarium: dat doet het personeel van buiten. Dan wil een dier een poort (de wens 'gate').
   */
  staffLocked(regionId: number): boolean;
  /** Een bang dier schrikt en rent weg: een uitroepteken boven zijn kop. */
  fright(animal: Animal): void;
  /** Hoeveel bomen, planten en stenen er in dit verblijf staan (in stuks), en hoeveel tegels land het heeft. */
  wildIn(region: { id: number; tiles: number[] }): Record<WildKind, number> & { land: number; by: Partial<Record<PropKind, number>> };
  /** Hoeveel levels er gehaald zijn: welke natuur er al te koop is (zie wildFav). */
  wildDone(): number;
  /** Staat er op deze tegel een boom of een rots? Daar loopt een dier omheen. */
  solidAt(tile: number): boolean;
  /** Regenplassen in het park: daar rollen varkens en andere modderliefhebbers in. */
  rainPuddles: { gx: number; gy: number }[];
  /** Is dit verblijf een kinderboerderij (wit hekje)? Daar mogen de boerderijdieren door elkaar. */
  pettingPen(regionId: number): boolean;
  /** De gasten die naar dit verblijf staan te kijken (of er in de kinderboerderij in staan). Steeds dezelfde lijst: niet bewaren. */
  watchers(regionId: number): readonly Watcher[];
  /** De kinderen die nu langs dit verblijf lopen. Steeds dezelfde lijst: niet bewaren. */
  passers(regionId: number): readonly Watcher[];
  /** Mag er in dit verblijf weer een dier iets voor de gasten doen? Zo ja, dan duurt het een poosje tot het volgende. */
  showTurn(regionId: number): boolean;
  /** Een dier begint aan een kunstje voor de gasten: wie staat te kijken, heeft er plezier van. */
  showOff(animal: Animal): void;
  /** Een dier laat zich horen. `loud`: het brult, en daar schrikken de gasten bij het hek even van. */
  cry(animal: Animal, loud: boolean): void;
  /** Een paar druppels water die vanaf deze plek en hoogte omhoog spuiten (de olifant). */
  spray(gx: number, gy: number, height: number): void;
  /** Het geluid bij een kunstje, één keer als het begint (de plons: als het dier weer in het water landt). */
  trickSound(animal: Animal, kind: TrickSound): void;
  /**
   * Een moment tijdens het ontsnappen (zie BoltFx) op (gx, gy), op hoogte `height`. (ex, ey): het midden van het stuk
   * hek waar het dier overheen of doorheen gaat, (nx, ny): de kant naar buiten.
   */
  boltFx(animal: Animal, fx: BoltFx, gx: number, gy: number, height: number, ex: number, ey: number, nx: number, ny: number): void;
  /** Vanwaar er gekeken wordt: in de loopstand de speler (`walk`), anders een punt ver weg in de richting van de camera. */
  viewer(): { gx: number; gy: number; walk: boolean };
  /** Iets om te zien en te horen als een dier klimt of vliegt (zie aloft.ts): blaadjes, veertjes, stof of een plons op (gx, gy), op hoogte `height`. */
  liveFx(animal: Animal, fx: LiveFx, gx: number, gy: number, height: number): void;
}

/** Wat er te zien en te horen is bij klimmen en vliegen (de roep van het dier gaat via `cry`). */
export type LiveFx = Exclude<AloftCue, 'cry'>;

/**
 * Wat je ziet en hoort tijdens het ontsnappen: afzetten en landen (stof), het hek dat trilt als een dier erin klimt,
 * fladderen en veertjes, met een poot over de grond schrapen, ertegenaan rammen (het hek zwiept terug), het hek
 * omduwen, het hek openwringen en erdoor wurmen, en er aan de andere kant uit floepen.
 */
export type BoltFx = 'takeoff' | 'land' | 'rattle' | 'flap' | 'feathers' | 'paw' | 'ram' | 'smash' | 'bend' | 'squeeze' | 'pop';

/** Een boom, plant of steen in een verblijf: waar hij staat, en of hij een hele tegel inneemt (dan loop je eromheen). */
export interface WildSpot {
  gx: number;
  gy: number;
  kind: WildKind;
  solid: boolean;
  /** Wat voor ding het precies is (een boom, den of palm): daar klimt een aap in of strijkt een vogel op neer. */
  prop?: PropKind;
}

/** De geluiden bij een kunstje: stampen, trappelen, klappen met de vinnen, op de buik glijden, pronken met de veren en de plons na een sprong. */
export type TrickSound = 'stomp' | 'trot' | 'clap' | 'slide' | 'fan' | 'splash';

/** Iemand die bij een verblijf staat te kijken of erlangs loopt: een gast. */
export interface Watcher {
  readonly gx: number;
  readonly gy: number;
  readonly child: boolean;
  /** Staat in het verblijf zelf (in de kinderboerderij). */
  readonly inside: boolean;
  /** Is het park uit. */
  readonly gone: boolean;
}

type State = 'idle' | 'walk' | 'eat' | 'poop' | 'pee' | 'rest' | 'emote';

// Een volle bak (vier porties) houdt twee volwassen dieren ongeveer een kwartier zoet; daarna duurt het
// nog een paar minuten voor ze echt honger hebben. Jongen eten mee zonder dat de bak er leger van wordt, en
// poepen niet. Zo wordt het zorgen niet zwaarder als er jongen bij komen.
const HUNGER_PER_SEC = 1 / 1200;
/** Zo hoog ligt een dier dat op zijn slaapplek slaapt: boven op de rots of het stro, niet erin. */
const BED_LIFT: Record<string, number> = { straw: 0.1, shed: 0.1, rock: 0.22, nest: 0.07, cave: 0.03, fernbed: 0.08 };
/** Tot deze hoogte ligt het schaduwvlekje op de slaapplek; wie hoger zit (een schommel, een paal), heeft het op de grond. */
const BLOB_PERCH = 0.25;
const WATER_TILE = TERRAINS.indexOf('water');
/** Ligt hier water? Ook boven de glazen tunnel in een bak staat water: daar zwemmen de dieren gewoon overheen. */
const wet = (w: AnimalWorld, tile: number): boolean => w.grid.terrain[tile] === WATER_TILE || (w.grid.tube >= 0 && w.grid.terrain[tile] === w.grid.tube);
/** Kunstjes die een dier zomaar kan doen: hoe lang ze duren en welke animatie uit het model erbij hoort. */
type Solo = 'hop' | 'spin' | 'roll' | 'shake' | 'wiggle' | 'stretch' | 'sniff' | 'dig' | 'bow' | 'jumpturn' | 'sway' | 'peek' | 'survey'
  // voor de gasten bij het hek: brullen, huilen, stampen, zwaaien, de poten op het hek, bedelen, trappelen, knikken,
  // pronken, de nek buigen, spuiten, klappen en happen
  | 'roar' | 'howl' | 'stomp' | 'wave' | 'hoof' | 'beg' | 'prance' | 'bob' | 'fan' | 'lean' | 'spray' | 'clap' | 'snap'
  // als je in de loopstand een dier aantikt (zie `poked`): een salto, springend ronddraaien, rondjes rennen,
  // heupwiegen en dood spelen
  | 'flip' | 'twirl' | 'zoom' | 'shimmy' | 'playdead'
  // touwtrekken met de speler (zie animalplay.ts)
  | 'tug'
  // spelen met de speler: bukken en iets in de bek nemen, het weer neerleggen, een duw met de kop of de neus, snuffelen
  // aan je hand, kiekeboe van achter een schuilplek, en op de rug liggen kronkelen van het kriebelen
  | 'pickup' | 'putdown' | 'nudge' | 'snuffle' | 'peekaboo' | 'tickled'
  // het touw schiet los (de speler wint het touwtrekken): voorover struikelen en lachend op de rug rollen
  | 'tumble';
type Trick = Solo | 'nuzzle' | 'greet' | 'dance' | 'leap' | 'look' | 'tunnel' | 'peekin' | 'fetch'
  // bij het speelgoed dat zelf beweegt: schommelen, wippen, stootjes geven, klimmen en ergens onderdoor lopen
  | 'swing' | 'rock' | 'punch' | 'climb' | 'under'
  // voor de gasten: uit het water springen (een zeedier) en op de buik glijden
  | 'breach' | 'slide'
  // bang in een hoekje: klein maken en trillen
  | 'tremble'
  // ontsnappen: over, door of tegen het hek (zie `escape`)
  | 'bolt'
  // een snoepje vangen en opeten, en stil staan onder de tuinslang (zie care.ts)
  | 'treat' | 'wash'
  // in een boom of de klimboom klimmen, hangen en slingeren, en vliegen (zie aloft.ts)
  | 'aloft';
const { up: CATCH_UP, munch: MUNCH } = CATCH;
/** Hoe lang het ontsnappen zelf duurt (na het rondkijken en het rennen naar het hek). */
const BOLT: Record<EscapeWay, number> = { jump: 1.6, climb: 2.9, fly: 2.3, push: 3.3, slip: 2.7 };
/** Zo lang kijkt een dier eerst stiekem om zich heen, voor het naar het hek rent. */
const BOLT_PEEK = 1.1;
/** Op dit stukje van het omduwen valt het hek om (de tweede keer dat het dier ertegenaan rent). */
const BOLT_HIT = 0.68;
/**
 * De momenten tijdens het ontsnappen waarop er iets te zien of te horen is (zie BoltFx), als stukje van het
 * ontsnappen zelf, met de plek: 'in' vlak voor het hek, 'back' een stukje daarachter, 'fence' op het hek en 'out'
 * buiten, waar het dier landt. Het laatste getal: hoe hoog (voor de veertjes).
 */
const BOLT_CUES: Record<EscapeWay, [number, BoltFx, 'in' | 'back' | 'fence' | 'out', number][]> = {
  jump: [[0.25, 'takeoff', 'in', 0], [0.8, 'land', 'out', 0]],
  climb: [[0.1, 'rattle', 'fence', 0], [0.21, 'rattle', 'fence', 0], [0.32, 'rattle', 'fence', 0], [0.43, 'rattle', 'fence', 0], [0.56, 'rattle', 'fence', 0], [0.92, 'land', 'out', 0]],
  fly: [[0.14, 'flap', 'in', 0.15], [0.4, 'feathers', 'fence', 0.9], [0.62, 'flap', 'fence', 1.05], [0.92, 'land', 'out', 0.1]],
  push: [[0.12, 'paw', 'back', 0], [0.2, 'paw', 'back', 0], [0.34, 'ram', 'fence', 0], [0.5, 'paw', 'back', 0], [BOLT_HIT, 'smash', 'fence', 0], [0.97, 'land', 'out', 0]],
  slip: [[0.33, 'bend', 'fence', 0], [0.5, 'squeeze', 'fence', 0], [0.6, 'squeeze', 'fence', 0], [0.73, 'pop', 'out', 0]],
};
/** Zo hoog is een hek ongeveer: daar moet een dier overheen. */
const FENCE_TOP = 0.55;
const SHOW: Record<Solo, [number, string]> = {
  hop: [1.6, 'Happy'], spin: [1.1, 'Play'], roll: [2.6, 'Lie'], shake: [0.9, 'Idle'], wiggle: [1.4, 'Idle'], stretch: [2.2, 'Idle'],
  sniff: [2.62, 'Eat'], dig: [2.2, 'Eat'], bow: [1.8, 'Idle'], jumpturn: [1.8, 'Happy'], sway: [2.95, 'Idle'], peek: [2.6, 'Idle'], survey: [5.24, 'Idle'],
  roar: [2.2, 'Idle'], howl: [3, 'Sit'], stomp: [2.6, 'Idle'], wave: [2.6, 'Idle'], hoof: [3, 'Idle'], beg: [2.2, 'Idle'], prance: [2.6, 'Run'],
  bob: [2.2, 'Idle'], fan: [3.4, 'Idle'], lean: [3.6, 'Idle'], spray: [2.8, 'Idle'], clap: [2.4, 'Idle'], snap: [2.07, 'Idle'],
  flip: [1.6, 'Happy'], twirl: [2.4, 'Happy'], zoom: [3, 'Run'], shimmy: [2.6, 'Idle'], playdead: [3.6, 'Idle'],
  tug: [60, 'Idle'],
  pickup: [0.9, 'Eat'], putdown: [0.8, 'Eat'], nudge: [1.1, 'Idle'], snuffle: [1.3, 'Idle'], peekaboo: [1.7, 'Idle'], tickled: [2.8, 'Idle'], tumble: [2.5, 'Idle'],
};
/** Rondjes rennen: zo lang duurt het rennen zelf; daarna hijgt het dier nog uit. */
const ZOOM_RUN = 2.3;
/**
 * De momenten in een kunstje waarop er stof opstuift of iets te horen is (zie BoltFx): bij het afzetten en landen
 * van de salto, het neerploffen bij dood spelen, de poten bij het rondjes rennen, en het omtuimelen.
 */
const TRICK_FX: Partial<Record<Trick, [number, BoltFx][]>> = {
  flip: [[0.3, 'takeoff'], [1.1, 'land']],
  playdead: [[0.85, 'land']],
  zoom: [[0.45, 'paw'], [0.85, 'paw'], [1.25, 'paw'], [1.65, 'paw'], [ZOOM_RUN, 'land']],
  tumble: [[0.6, 'land']],
  tickled: [[0.4, 'paw']],
};
/** Bij het oppakken en neerleggen: op dit moment (in tellen) zit het ding in de bek, of ligt het op de grond. */
export const PICK_AT = 0.45;
/** Bij een duw met de kop: op dit moment raakt de kop de bal. */
export const NUDGE_AT = 0.46;
/**
 * Wat een dier kan doen als je het in de loopstand aantikt (zie `poked`): elke keer iets anders. 'own' is het kunstje
 * van zijn eigen soort (zie SHOW_OF). In het water: wat daar kan.
 */
export const POKE_LAND = ['dance', 'twirl', 'flip', 'zoom', 'shimmy', 'playdead', 'hop', 'jumpturn', 'spin', 'roll', 'bow', 'prance', 'wave', 'stretch', 'shake', 'own'] as const;
export const POKE_WATER = ['breach', 'clap', 'spin', 'twirl', 'flip', 'shake'] as const;
export type PokeMove = (typeof POKE_LAND)[number] | (typeof POKE_WATER)[number];
/** Een kunstje uit de lijst, maar niet hetzelfde als de vorige keer. */
export function pickPoke(list: readonly PokeMove[], last: PokeMove | null, rnd: () => number = Math.random): PokeMove {
  const other = list.filter(m => m !== last);
  const from = other.length ? other : list;
  return from[Math.floor(rnd() * from.length)];
}
/**
 * Wat een dier laat zien als er gasten bij het hek staan. Elke soort heeft zijn eigen manier:
 * `roar` brullen met de kop omhoog, `howl` kwispelen en huilen, `stomp` stampen en loeien, `wave` rechtop gaan staan
 * en zwaaien, `ape` op en neer springen en dan terugzwaaien, `fence` met de voorpoten tegen het hek, `roll` rollen,
 * `prance` steigeren en trappelen, `run` langs het hek rennen, `hop` springen op de plaats, `bob` knikken met de kop,
 * `fan` pronken met een trotse draai, `lean` de nek naar de gast buigen, `spray` water spuiten, `clap` met de vinnen
 * klappen of op de buik glijden, `snap` happen met de bek, `jump` uit het water springen.
 */
export type ShowStyle = 'roar' | 'howl' | 'stomp' | 'wave' | 'ape' | 'fence' | 'roll' | 'prance' | 'run' | 'hop' | 'bob' | 'fan' | 'lean' | 'spray' | 'clap' | 'snap' | 'jump';
export const SHOW_OF: Record<SpeciesId, ShowStyle> = {
  // boerderij
  pig: 'roll', cow: 'stomp', sheep: 'fence', horse: 'prance', donkey: 'stomp', goat: 'fence', alpaca: 'fence', chicken: 'bob', duck: 'bob', rabbit: 'hop',
  // savanne
  lion: 'roar', elephant: 'spray', giraffe: 'lean', zebra: 'prance', rhino: 'stomp', hippo: 'roar', cheetah: 'run', gazelle: 'prance', ostrich: 'run', camel: 'stomp',
  // jungle
  monkey: 'ape', parrot: 'bob', tiger: 'roar', gorilla: 'ape', crocodile: 'snap', panda: 'wave', peacock: 'fan', toucan: 'bob', sloth: 'wave', panther: 'roar',
  // ijs
  penguin: 'clap', seal: 'clap', polarbear: 'wave', reindeer: 'prance', wolf: 'howl', arcticfox: 'howl', bear: 'wave', yak: 'stomp', owl: 'bob', walrus: 'clap',
  // verre landen
  flamingo: 'fan', turtle: 'lean', otter: 'roll', beaver: 'wave', pelican: 'snap', koala: 'wave', redpanda: 'wave', lemur: 'ape', bison: 'stomp', kangaroo: 'hop',
  // aquarium
  dolphin: 'jump', orca: 'jump', ray: 'jump', shark: 'jump',
  // Dinoland: stampen, de lange nek naar de gast buigen, langs het hek rennen of happen. De T-rex stampt bij het hek;
  // zijn grote brul komt af en toe vanzelf (zie dinos.ts)
  tricera: 'stomp', stego: 'stomp', parasaur: 'bob', brachio: 'lean', ankylo: 'stomp', ptero: 'bob', spino: 'snap', dilo: 'snap', raptor: 'run', trex: 'stomp',
  iguanodon: 'wave', diplo: 'lean', mosa: 'jump', pachy: 'hop', plesio: 'jump',
};
/** Hoe graag een dier iets voor de gasten doet als het aan de beurt is, naar zijn karakter. */
const KEEN: Record<Nature, number> = { plain: 0.5, shy: 0.12, playful: 0.8, sleepy: 0.25, brave: 0.7 };
/** De vier tegels om een tegel heen. */
const AROUND: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const SEEK_FOOD = 0.4;
const HUNGRY = 0.6;
/** Hoe snel een dier loopt, naar zijn karakter. */
const PACE: Record<Nature, number> = { plain: 1, shy: 0.85, playful: 1.2, sleepy: 0.85, brave: 1 };
/** Komt het roofdier dichterbij dan dit (in tegels), dan rent een bang dier weg. */
const FEAR_NEAR = 2;
/** Dingen voor dieren op het land: een zeedier doet er niets mee. */
const LAND_TOYS: string[] = ['hill', 'rocks', 'frame', 'tunnel', 'drink', 'fall', 'lamp', 'icebox', 'tyre', 'rocker', 'tetherball', 'logarch', 'tyreswing', 'pole', 'stoneball', 'eggs', 'bone'];
/** Zoveel ruimte blijft er tussen het lijf van een dier en het hek. */
const FENCE_GAP = 0.1;
const GOLD = new THREE.Color(0xf2c14e);
const WHITE = new THREE.Color(0xffffff);
const TINT = new THREE.Color();
/** Rekenhulpjes voor het hangen aan het nekvel (zie `hang`): de draaiing van het lijf, van de slinger, en het nekvel zelf. */
const HANG_BODY = new THREE.Quaternion(), HANG_SWING = new THREE.Quaternion(), HANG_TURN = new THREE.Euler(), HANG_NECK = new THREE.Vector3();

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
/** Zacht aanzwellen en weer afnemen: 0 aan het begin en het eind van `len` tellen, 1 ertussen; `edge`: zo lang duurt het op- en afbouwen. */
const swell = (u: number, len: number, edge: number): number => {
  const s = clamp(Math.min(u, len - u) / edge, 0, 1);
  return s * s * (3 - 2 * s);
};
const luminance = (c: THREE.Color): number => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/** De gekke felle kleuren: roze, geel, groen en blauw. */
const FUNNY: Partial<Record<Rare, THREE.Color>> = { pink: new THREE.Color(0xff6fb8), yellow: new THREE.Color(0xffdc3a), green: new THREE.Color(0x4fd662), blue: new THREE.Color(0x45aeff) };
/**
 * Een zeldzame kleur: wit, goud, donker, glimmend (iets lichter; het glimmen zelf zit in het materiaal) of een gekke
 * felle kleur. Heel donkere stukjes (ogen, neus) en zuiver wit blijven zoals ze zijn.
 */
function tint(c: THREE.Color, kind: Rare, floor: number): void {
  if (luminance(c) < floor || (c.r > 0.98 && c.g > 0.98 && c.b > 0.98)) return;
  const funny = FUNNY[kind];
  if (kind === 'white') c.lerp(WHITE, 0.75);
  else if (kind === 'gold') c.lerp(GOLD, 0.55);
  else if (kind === 'dark') c.multiplyScalar(0.42);
  else if (kind === 'shiny') c.lerp(WHITE, 0.14);
  else if (funny) {
    // de felle kleur, maar licht en donker van het dier zelf blijven te zien (vlekken, strepen, een lichte buik)
    const shade = clamp(0.5 + 1.1 * luminance(c), 0.5, 1.25);
    c.copy(funny).multiplyScalar(shade);
  }
}

/** Een tegel waar een dier niet overheen loopt: daar staat een voerbak, een boom of een rots. */
const isTroughTile = (w: AnimalWorld, i: number): boolean => w.solidAt(i) || w.troughs.some(t => !t.hang && tileIndex(t.x, t.y) === i);
/**
 * Zo hoog `lift` staat zolang een dier klimt of vliegt: net niet nul, zodat het niet gaat zwemmen als het boven het
 * water is. De echte hoogte komt dan uit het plan (zie aloft.ts).
 */
const AIR = 0.001;
/** Kladblaadjes voor elk beeldje (zie sauceLayer): de stand van het hele dier, en wat een gebaartje daaraan verandert. */
const LIVE = { y: 0, pitch: 0, roll: 0, sx: 1, sy: 1, sz: 1 };
const FLOURISH_BODY = newBody3();

export class Animal {
  readonly model: Spawned;
  readonly info: ModelInfo;
  readonly young: boolean;
  gx: number;
  gy: number;
  hunger = 0.7;
  name = '';
  /** Loopt op zolang het dier iets mist; bij te veel wordt het opgehaald. */
  neglect = 0;
  /** De grond die nog ontbreekt (eerst de eigen grond, dan de mix), en welke stukjes van de mix er nog niet zijn. */
  missing: Terrain | null = null;
  lacking: Terrain[] = [];
  /** De eigen grond klopt; er ontbreekt alleen nog een stukje van de mix. Daar wordt een dier nooit voor opgehaald. */
  mixOnly = false;
  mainOk = false;
  /** Het verblijf heeft niet het hek dat dit dier nodig heeft: 'wall' (stenen muur) of 'net' (hoog net). */
  needsFence: FenceNeed | null = null;
  /** Ziek: het dier ligt stil tot de dokter is geweest. */
  sick = false;
  /** Ontsnapt: het dier loopt buiten zijn verblijf rond tot je het terugzet. */
  escaped = false;
  /** Het hek dat het nodig had toen het ontsnapte (het hek was verkeerd), of null. Voor de melding. */
  fledFence: FenceNeed | null = null;
  /** De tegel waar het dier woonde voor het ontsnapte: daar brengt de bewaker het het liefst weer heen. */
  homeTile = -1;
  happy = false;
  unmet: WishId | null = 'enclosure';
  /**
   * Wat er aan natuur niet klopt in het verblijf: te weinig (`more`) of te veel bomen, planten of stenen, en
   * hoeveel stuks het scheelt (`by`). `group` is groen of steen: daar praat de verzorger over. `prop`: wat er
   * precies bij moet (de lieveling van dit dier, zie WILD_FAV) of wat er het best af kan.
   */
  wildAsk: { kind: WildKind; group: PropGroup; prop: PropKind; more: boolean; by: number } | null = null;
  /**
   * Het speelgoed dat dit dier nog mist: het liefste ding uit zijn lijstje dat nog niet in het verblijf staat
   * (`funAsk`), hoeveel verschillende dingen er nog bij moeten (`funShort`), wat er al staat uit zijn lijstje
   * (`funGot`) en hoeveel het er in dit verblijf wil (`funNeed`). Zie toyGap in data.ts.
   */
  funAsk: ToyKind | null = null;
  funShort = 0;
  funGot: ToyKind[] = [];
  funNeed = 0;
  /** Een eigen getal voor dit dier: daarmee kiest het elke dag wat het het belangrijkst vindt (zie wishOrder). */
  seed = Math.floor(Math.random() * 0x7fffffff);
  /** De volgorde van de wensen van vandaag, en voor welke dag die gekozen is. */
  wishes: WishId[] = WISH_ORDER;
  private wishesDay: number | null | undefined = undefined;
  /** Het karakter: verlegen, speels, slaperig of dapper. Je ziet het aan hoe het dier loopt en wat het doet. */
  nature: Nature = 'plain';
  /** Het roofdier in het verblijf waar dit dier bang voor is (vanaf FEATURE.safe), of null. */
  scaredOf: SpeciesId | null = null;
  /** Over zoveel tellen kijkt een bang dier weer of het roofdier dichtbij is. */
  private fearIn = 0;
  /** Een zeldzame kleur (zie `setRare`). */
  rare: Rare | null = null;

  private state: State = 'idle';
  private timeLeft = 1;
  private route: number[] = [];
  private eatAt: Trough | null = null;
  private anim = '';
  private heading = Math.random() * Math.PI * 2;
  private poopIn = 160 + Math.random() * 160;
  private dropped = false;
  /** Zoveel seconden slapen zodra het dier op zijn slaapplek aankomt. */
  private napFor = 0;
  /** De slaapplek waar het dier naartoe loopt. */
  private napBed: Bed | null = null;
  /** Het plekje op die slaapplek (zie bedSlots in beds.ts), of -1: dan gaat het midden op de slaapplek liggen. */
  private napSlot = -1;
  /** Hoeveel slaapplekken er nog bij moeten zodat iedereen in het verblijf een plekje heeft (0: genoeg). */
  bedShort = 0;
  /** Er staat wel een goede slaapplek, maar er zijn te weinig plekjes: daar wordt het dier nooit voor opgehaald. */
  bedFull = false;
  /** Hoeveel soortgenoten er nog bij moeten voor het dier zich thuis voelt. */
  lonely = 0;
  /** Het hek van het verblijf is kapot (en niet gewoon open). */
  fenceBroken = false;
  /** Het speelgoed waar het dier naartoe loopt om mee te spelen. */
  private playAt: Toy | null = null;
  /** Hoe hoog het dier klimt bij het kunstje 'climb': de vlonder van de klimpaal of van het klimrek. */
  private climbTop = TOY_LIFT.pole ?? 1;
  /** De heuvel of de rotsen waar het dier op loopt, op staat of net af komt: zo hoog als de helling daar is, staat het dier. */
  private slope: Toy | null = null;
  /**
   * Het ontsnappen: eerst stiekem rondkijken op (fx, fy) (`peek` tellen), dan rennen naar (ix, iy) vlak voor het hek
   * (`run` tellen), dan op de eigen manier over of door het hek bij (ex, ey) naar (tx, ty) buiten (`seconds` tellen).
   * (nx, ny): de kant naar buiten. `cue`: hoeveel momenten uit BOLT_CUES er al geweest zijn. `wait`: zoveel tellen
   * van het rondkijken staat het dier eerst onrustig naar het hek te kijken (de verzorger waarschuwt dan al).
   */
  private bolt: { way: EscapeWay; fx: number; fy: number; ix: number; iy: number; ex: number; ey: number; tx: number; ty: number; nx: number; ny: number; peek: number; run: number; seconds: number; cue: number; wait: number } | null = null;
  /** Loopt achter de bewaker aan: steeds naar het punt dat dit geeft; null betekent dat de bewaker het dier loslaat. */
  private leash: (() => [number, number] | null) | null = null;
  /** De sprong door de hoepel: van waar naar waar. */
  private leap: { fx: number; fy: number; tx: number; ty: number; top: number; seconds: number; dry?: boolean } | null = null;
  /** Een zeedier: leeft alleen in water. */
  readonly aquatic: boolean;
  /** Hoe hoog het dier nu ligt en moet liggen (boven op een slaapplek). */
  private lift = 0;
  private y = 0;
  /** Vaste kleine afwijking, zodat dieren niet precies op elkaar staan. */
  private ox = (Math.random() - 0.5) * 0.36;
  private oy = (Math.random() - 0.5) * 0.36;
  /** Zoveel staat het dier anders getekend dan waar het echt is: zo steekt een lang lijf niet door het hek. */
  private nx = 0;
  private ny = 0;
  /** Meteen op de goede plek zetten (na het neerzetten), zonder te schuiven. */
  private snap = true;
  /** Tussen deze grenzen mag het getekende midden van het dier komen. */
  private x0 = -Infinity;
  private x1 = Infinity;
  private y0 = -Infinity;
  private y1 = Infinity;
  /** Staat boven op een heuvel, de rotsen of het klimrek: daarna komt het eerst naar beneden. */
  private perched = false;
  /** De ren door de tunnel: van waar naar waar. Ook voor het lopen onder de kruipboog door en de sprong op de bandenschommel. */
  private dash: { fx: number; fy: number; tx: number; ty: number; seconds: number; down?: boolean } | null = null;
  /**
   * Stootjes geven tegen de slingerbal of de bandenschommel: wanneer (`first`, `every`, `hits`), hoe lang het hele
   * spel duurt, hoe ver het dier daarvoor naar voren of naar achteren stapt (`back`) en hoe ver het uithaalt (`lunge`).
   */
  private hit: (Beat & { seconds: number; back: number; lunge: number }) | null = null;
  /**
   * Spelen met een bal of een stam: achter welk los stuk het dier aan gaat (`i`), hoe vaak het nog duwt, hoe lang
   * het eerst kijkt hoe het ding rolt (`wait`), de tel van het duwtje zelf (`bump`) en hoe lang het er al niet bij kan.
   */
  private fetch: { toy: Toy; i: number; kicks: number; wait: number; bump: number; stuck: number } | null = null;
  /** Het kunstje dat hierna komt (uitrekken na het slapen, een sprong na het eten). */
  private encore: Solo | null = null;
  /**
   * Waar het dier naartoe loopt om te rollen ('roll') of om iemand te begroeten ('come'); en naar een gast bij het
   * hek om hem aan te kijken ('look'), zijn kunstje te laten zien ('show') of te bedelen ('beg').
   */
  private goal: 'roll' | 'come' | 'look' | 'show' | 'beg' | 'rub' | 'nibble' | 'gaze' | 'play' | 'lively' | null = null;
  /** Spelen met de speler (zie animalplay.ts): zolang dit aan staat, gaat het dier niet uit zichzelf iets anders doen. */
  playing = false;
  /** Touwtrekken: hoe ver de speler het touw al naar zich toe heeft (0 tot 1); zo leunt het dier minder achterover. */
  tugPull = 0;
  /** Touwtrekken: hoe hard het dier op dit moment terugrukt (0 tot 1); daar springt het touw strak van. */
  tugJerk = 0;
  /** Zo lang duurt het kunstje dat het dier nu doet (in tellen). */
  private trickLen = 0;
  /** Zo lang (in tellen) glimt de vacht nog van het borstelen. */
  private gleam = 0;
  /** Het dier draagt iets in zijn bek (een bal of een stok): de kop trots omhoog en kwispelen. */
  carrying = false;
  /** Aan komen huppelen (naar de speler toe) in plaats van gewoon lopen. */
  private skip = false;
  /** Bij het spelen: het laatste stukje precies naar het punt lopen (de bal, de plek voor de speler). */
  private exact = false;
  /** Waar het dier dit beeldje getekend staat, met de stapjes van zijn kunstje erbij: daar stuift het stof op. */
  private drawX = 0;
  private drawY = 0;
  /** Hoeveel momenten uit TRICK_FX er in dit kunstje al geweest zijn, en hoe ver de speler het touw de vorige keer had. */
  private fxDone = 0;
  private tugSeen = 0;
  /** De botten van het model, met de eigen bewegingen boven op de clips (zie rig.ts), en de houding van dit beeldje. */
  readonly rig: Rig;
  private readonly bones = new BonePose();
  /** De loopstand: bij het hek (of bij de speler in het verblijf) aangekomen doet het dier iets verrassends, en wat het de vorige keer deed. */
  private surprise = false;
  private lastPoke: PokeMove | null = null;
  private spotX = 0;
  private spotY = 0;
  /** Tikkertje: het dier rent naar zijn vriendje, en dat rent dan weg. */
  private chasing = false;
  /** Heen en weer rennen: nog harder dan gewoon rennen. */
  private rush = false;
  /** Wat het dier op zijn slaapplek doet: slapen, of zitten of liggen (schuilen voor de regen). */
  private napClip = 'Sleep';
  /** Hier drinkt het dier uit. */
  private drinkAt: Toy | null = null;
  /** Rolt in een plas: dat spat. */
  private mud = false;
  /** De kant waar het dier rustig naartoe draait (naar een gast), of null. */
  private faceTo: number | null = null;
  /** Het dier doet iets voor de gasten bij het hek (een kunstje, langs het hek rennen, met een kind meedraven). */
  private acting = false;
  /** Over zoveel tellen laat het dier zich horen (0: niet), en of het dan brult. */
  private cryIn = 0;
  private cryLoud = false;
  /** Het kind waar het dier langs het hek mee meedraaft, hoe lang nog, en wanneer het weer kijkt waar het kind is. */
  private tail: Watcher | null = null;
  private tailLeft = 0;
  private tailCheck = 0;
  /** Zo lang draaft het dier niet opnieuw met iemand mee. */
  private tailRest = 0;
  /** Zo plat gaat het dier bij het glijden op de buik: een dier dat rechtop staat (pinguïn) kantelt helemaal voorover. */
  private flat = 0;
  /** Verdoofd: het dier wordt niet wakker van de zon. */
  private drugged = false;
  /** Voor de zeldzame kleur: de eigen kleuren van dit ene dier, en de gewone om terug te zetten. */
  private tinted: { mesh: THREE.Mesh; base: THREE.BufferGeometry; own: THREE.BufferGeometry }[] = [];
  private painted: { color: THREE.Color; base: THREE.Color }[] = [];
  private tintReady = false;
  /** Hoe stoffig het dier is: 0 schoon, 1 heel stoffig (vanaf FEATURE.hose; zie care.ts). */
  dust = 0;
  /** Het eigen tempo waarin dit dier vies wordt (zie dustPace in care.ts): de een is veel eerder vies dan de ander. */
  dustRate = 1;
  /** Modder op de vacht van een modderliefhebber die net gerold heeft (0 tot 1): alleen om te zien. */
  muddy = 0;
  /** Zo lang (in tellen) is het dier nog extra blij: na een snoepje of een wasbeurt. */
  glee = 0;
  /** Het snoepje: zo lang kijkt het dier omhoog voor het springt, en zo hoog springt het. */
  private treatWait = 0;
  private treatHop = 0;
  private treatStage = 0;
  /**
   * Aan het nekvel opgepakt (zie scruff.ts): boven welk punt de hand het vasthoudt (in tegels) en hoe hoog, waar de
   * hand het vorige beeldje was (in de wereld), hoe het slingert, hoe lang het al hangt en naar welke kant het keek.
   * Null: het staat gewoon op de grond.
   */
  private held: { gx: number; gy: number; h: number; was: [number, number] | null; swing: Swing; t: number; yaw: number } | null = null;
  /** Neergezet: zo lang (tellen) valt en veert het dier nog, en van welke hoogte (tegels). */
  private plop = 0;
  private plopFrom = 0;

  constructor(readonly species: SpeciesId, readonly variant: Variant, gx: number, gy: number) {
    this.aquatic = AQUATIC.includes(species);
    const key = `${species}_${variant}`;
    this.model = spawnModel(key);
    this.rig = new Rig(this.model.root);
    this.info = modelInfo(key);
    this.young = variant.startsWith('young');
    this.gx = gx;
    this.gy = gy;
    this.play('Idle');
    this.place();
  }

  get tile(): number {
    return tileIndex(Math.floor(this.gx), Math.floor(this.gy));
  }

  /** Hoogte boven de grond voor het wolkje, in tegels. */
  get top(): number {
    return this.info.height * MODEL_SCALE + 0.25;
  }

  /** Waar het dier getekend staat (voor wolkjes en hartjes): net iets anders dan `gx`, `gy` als het bij een hek staat. */
  get px(): number {
    return this.gx + this.nx;
  }

  get py(): number {
    return this.gy + this.ny;
  }

  /**
   * De eigen materialen van dit ene dier, met hoe mat ze van zichzelf zijn. Pas gemaakt als het nodig is: voor een
   * glimmende vacht, of voor vuil op de vacht (zie dirt.ts). Tot dan deelt het dier zijn materiaal met zijn soortgenoten.
   */
  private skins: { mat: THREE.MeshStandardMaterial; rough: number; metal: number }[] | null = null;
  private glossy = false;
  /** Het vuil op de vacht: wat de tekenkaart moet weten, en hoeveel stof en modder er nu te zien is (0 tot 1). */
  private dirtLook: DirtLook | null = null;
  private dirtNow: [number, number] = [0, 0];

  private ownSkins(): { mat: THREE.MeshStandardMaterial; rough: number; metal: number }[] {
    if (this.skins) return this.skins;
    const skins: { mat: THREE.MeshStandardMaterial; rough: number; metal: number }[] = [];
    this.model.root.traverse(o => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      const names = mesh.skeleton?.bones.map(bone => bone.name) ?? [];
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
      const box = mesh.geometry.boundingBox!;
      const look = (this.dirtLook ??= dirtLook(this.info.height, box.min.y, box.max.y, this.seed, names.indexOf('head'), names.indexOf('lids')));
      const many = Array.isArray(mesh.material);
      const own = ((many ? mesh.material : [mesh.material]) as THREE.Material[]).map(m => {
        // (een model zonder kleuren in de punten heeft voor zijn zeldzame kleur al eigen materialen: zie setRare)
        const mine = this.painted.length ? m : m.clone();
        if (mine instanceof THREE.MeshStandardMaterial) {
          dirtSkin(mine, look);
          skins.push({ mat: mine, rough: mine.roughness, metal: mine.metalness });
        }
        return mine;
      });
      mesh.material = many ? own : own[0];
    });
    return (this.skins = skins);
  }

  /** Een glimmende vacht: dit ene dier weerkaatst het licht fel. */
  private setGloss(on: boolean): void {
    if (on === this.glossy) return;
    this.glossy = on;
    for (const s of this.ownSkins()) {
      s.mat.roughness = on ? 0.16 : s.rough;
      s.mat.metalness = on ? 0.3 : s.metal;
    }
  }

  /**
   * Zoveel stof en modder hoort er op de vacht te zitten (allebei 0 tot 1, zie dirtCover en mudCover in care.ts). Het
   * komt er zacht bij en gaat er zacht af (na het wassen spoelt het in een tel weg). Het zijn vlekken in de vacht zelf.
   */
  soil(dust: number, mud: number, dt: number): void {
    const now = this.dirtNow;
    if (now[0] === dust && now[1] === mud) return;
    const k = Math.min(1, dt * 2.5);
    now[0] = Math.abs(dust - now[0]) < 0.01 ? dust : now[0] + (dust - now[0]) * k;
    now[1] = Math.abs(mud - now[1]) < 0.01 ? mud : now[1] + (mud - now[1]) * k;
    this.ownSkins();
    if (this.dirtLook) setDirt(this.dirtLook, now[0], now[1]);
  }

  /**
   * Een zeldzame kleur voor dit ene dier: wit, goud of donker; `null` zet de gewone kleur terug.
   * De kleuren zitten in de punten van het model, dus dit dier krijgt een eigen lijst met kleuren.
   */
  setRare(kind: Rare | null): void {
    this.rare = kind;
    this.setGloss(kind === 'shiny');
    if (!kind && !this.tintReady) return;
    if (!this.tintReady) {
      this.tintReady = true;
      this.model.root.traverse(o => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const base = mesh.geometry;
        const src = base.getAttribute('color');
        if (src) {
          // alles delen met het gewone model, behalve de kleuren
          const own = new THREE.BufferGeometry();
          own.index = base.index;
          for (const name in base.attributes) own.setAttribute(name, base.attributes[name]);
          own.morphAttributes = base.morphAttributes;
          own.morphTargetsRelative = base.morphTargetsRelative;
          for (const g of base.groups) own.addGroup(g.start, g.count, g.materialIndex);
          own.boundingBox = base.boundingBox;
          own.boundingSphere = base.boundingSphere;
          const dst = new THREE.BufferAttribute(new Float32Array(src.count * src.itemSize), src.itemSize);
          if (src.itemSize > 3) for (let i = 0; i < src.count; i++) dst.setW(i, src.getW(i));
          own.setAttribute('color', dst);
          this.tinted.push({ mesh, base, own });
        } else {
          // een model zonder kleuren in de punten: dan de kleur van het materiaal
          const many = Array.isArray(mesh.material);
          const own = ((many ? mesh.material : [mesh.material]) as THREE.Material[]).map(m => m.clone());
          mesh.material = many ? own : own[0];
          for (const m of own) {
            const color = (m as THREE.MeshStandardMaterial).color;
            if (color) this.painted.push({ color, base: color.clone() });
          }
        }
      });
    }
    for (const p of this.painted) {
      p.color.copy(p.base);
      if (kind) tint(p.color, kind, 0.08);
    }
    for (const t of this.tinted) {
      if (!kind) {
        t.mesh.geometry = t.base;
        continue;
      }
      const src = t.base.getAttribute('color'), dst = t.own.getAttribute('color') as THREE.BufferAttribute;
      // een dier dat zelf donker is (panter, gorilla, orka): dan blijven alleen de echt zwarte stukjes zwart
      let dark = 0;
      for (let i = 0; i < src.count; i++) if (luminance(TINT.setRGB(src.getX(i), src.getY(i), src.getZ(i), THREE.LinearSRGBColorSpace)) < 0.08) dark++;
      const floor = dark > src.count * 0.3 ? 0.015 : 0.08;
      for (let i = 0; i < src.count; i++) {
        tint(TINT.setRGB(src.getX(i), src.getY(i), src.getZ(i), THREE.LinearSRGBColorSpace), kind, floor);
        dst.setXYZ(i, TINT.r, TINT.g, TINT.b);
      }
      dst.needsUpdate = true;
      t.mesh.geometry = t.own;
    }
  }

  /**
   * Een kunstje boven op de gewone animatie: het hele dier springt, draait, rolt, schudt of rekt zich uit.
   * Zo heeft elk dier veel meer bewegingen dan de twaalf uit het model.
   */
  private trick: { kind: Trick; t: number } | null = null;
  /** Het dier rent (in plaats van loopt) naar zijn doel. */
  private fast = false;
  /** Net uit het water: aan land schudt het zich droog. */
  private wet = false;
  /** Het vriendje waar het dier naartoe loopt om te kroelen. */
  private pal: Animal | null = null;

  /** Hoe diep het dier in het water ligt, en de tel voor het dobberen. */
  private sink = 0;
  private bob = Math.random() * 6;

  private place(): void {
    // in het water zakt het dier een stuk weg en dobbert het: zo zwemt het
    this.y += (this.lift - this.sink - this.y) * 0.18;
    const wave = this.sink ? Math.sin(this.bob * 3) * 0.02 : 0;
    let y = this.y + wave, yaw = this.heading, roll = 0, pitch = 0, sx = 1, sy = 1, sz = 1;
    // een stukje naar voren of opzij, voor kunstjes waarbij het dier even van zijn plek gaat
    let along = 0, aside = 0;
    // wat de kop, de staart, de poten en de oogleden er dit beeldje zelf bij doen, boven op de clip (zie rig.ts)
    const B = this.bones;
    B.clear();
    const k = this.trick;
    if (k) {
      const u = k.t, tall = this.info.height * MODEL_SCALE;
      if (k.kind === 'hop' || k.kind === 'greet' || k.kind === 'dance') {
        // springen, met een beetje indrukken en uitrekken
        const h = Math.abs(Math.sin(u * (k.kind === 'greet' ? 7 : 6)));
        y += h * tall * (k.kind === 'greet' ? 0.3 : 0.5);
        sy = 1 + (h - 0.5) * 0.16;
        sx = sz = 1 - (h - 0.5) * 0.08;
        if (k.kind === 'dance') yaw += Math.sin(u * 5) * 0.6;
        if (k.kind === 'greet') yaw += Math.sin(u * 12) * 0.12;
        // de kop wipt mee met elke sprong, en de staart kwispelt (bij het dansen zwiert de kop ook opzij)
        B.nod = (0.5 - h) * 0.22;
        B.wag = Math.sin(u * 14) * 0.35;
        B.tailUp = 0.25;
        if (k.kind === 'dance') B.tilt = Math.sin(u * 5) * 0.2;
      } else if ((k.kind === 'leap' || k.kind === 'breach') && this.leap) {
        // door de hoepel (of zomaar uit het water): een boog van de ene kant naar de andere, neus eerst omhoog en dan omlaag
        const p = Math.min(1, u / this.leap.seconds);
        this.gx = this.leap.fx + (this.leap.tx - this.leap.fx) * p;
        this.gy = this.leap.fy + (this.leap.ty - this.leap.fy) * p;
        y += Math.sin(p * Math.PI) * this.leap.top;
        pitch = -Math.cos(p * Math.PI) * 0.95;
      } else if (k.kind === 'bolt' && this.bolt) {
        const b = this.bolt;
        const at = (ax: number, ay: number, bx: number, by: number, q: number): void => {
          this.gx = ax + (bx - ax) * q;
          this.gy = ay + (by - ay) * q;
        };
        const ease = (q: number): number => q * q * (3 - 2 * q);
        // vlak voor het hek (mx, my), net erachter (ox, oy)
        const mx = b.ex - b.nx * 0.12, my = b.ey - b.ny * 0.12, ox = b.ex + b.nx * 0.25, oy = b.ey + b.ny * 0.25;
        const lead = b.peek + b.run;
        if (u < b.wait) {
          // het plan smeden (de verzorger waarschuwt al): onrustig staan trappelen, steeds naar het hek kijken en weer
          // om zich heen, met een voorpoot schrapen en met de staart zwiepen
          const s = swell(u, b.wait, 0.3);
          at(b.fx, b.fy, b.fx, b.fy, 0);
          y += Math.abs(Math.sin(u * 7)) * tall * 0.025 * s;
          roll = Math.sin(u * 3.5) * 0.05 * s;
          pitch = 0.04 * s;
          B.turn = Math.sin(u * 2.3) * 0.55 * s;
          B.nod = (0.08 + Math.sin(u * 5.1) * 0.05) * s;
          B.wag = Math.sin(u * 9) * 0.45 * s;
          B.tailUp = 0.2 * s;
          if (this.rig.info.frontLegs) B.fl -= Math.max(0, Math.sin(u * 6)) * 0.3 * s;
        } else if (u < b.peek) {
          // eerst stiekem om zich heen kijken: een beetje ineengedoken, kop naar links en naar rechts (is er niemand?)
          const s = swell(u - b.wait, b.peek - b.wait, 0.25), q = (u - b.wait) / (b.peek - b.wait);
          at(b.fx, b.fy, b.fx, b.fy, 0);
          sy = 1 - 0.07 * s;
          sx = sz = 1 + 0.02 * s;
          pitch = 0.06 * s;
          yaw += Math.sin(q * Math.PI * 2) * 0.7 * s;
        } else if (u < lead) {
          // naar het hek rennen: eerst wat langzamer, dan op volle snelheid, met grote sprongen
          const q = (u - b.peek) / b.run;
          at(b.fx, b.fy, b.ix, b.iy, q * q * (2 - q));
          y += Math.abs(Math.sin(u * 13)) * tall * 0.06;
          pitch = -0.05;
        } else {
          const p = clamp((u - lead) / b.seconds, 0, 1);
          if (b.way === 'jump') {
            if (p < 0.25) {
              // door de knieen en mikken: diep ineengedoken, de kont een beetje omhoog, en trillen van spanning
              const q = ease(p / 0.25);
              at(b.ix, b.iy, b.ix, b.iy, 0);
              sy = 1 - 0.24 * q;
              sx = sz = 1 + 0.07 * q;
              pitch = 0.14 * q;
              yaw += Math.sin(u * 38) * 0.03 * q;
            } else if (p < 0.8) {
              // de sprong: lang uitgerekt en neus omhoog over het hek, dan neus omlaag naar de landing
              const q = (p - 0.25) / 0.55, arc = Math.sin(q * Math.PI);
              at(b.ix, b.iy, b.tx - b.nx * 0.08, b.ty - b.ny * 0.08, q);
              y += arc * (FENCE_TOP + 0.3 + tall * 0.2);
              pitch = -Math.cos(q * Math.PI) * 0.6;
              sz = 1 + 0.2 * arc;
              sy = 1 - 0.05 * arc + (q < 0.12 ? 0.12 * Math.sin((q / 0.12) * Math.PI) : 0);
              sx = 1 - 0.05 * arc;
            } else {
              // landen: diep inveren, een stapje doorschuiven en weer overeind
              const q = (p - 0.8) / 0.2, s = Math.sin(Math.min(1, q * 1.7) * Math.PI);
              at(b.tx - b.nx * 0.08, b.ty - b.ny * 0.08, b.tx, b.ty, ease(q));
              sy = 1 - 0.26 * s;
              sx = sz = 1 + 0.09 * s;
              pitch = 0.2 * (1 - q);
            }
          } else if (b.way === 'climb') {
            if (p < 0.1) {
              // tegen het hek aan gaan staan, de voorpoten omhoog
              const q = ease(p / 0.1);
              at(b.ix, b.iy, mx, my, q);
              pitch = -1.2 * q;
            } else if (p < 0.56) {
              // klimmen: vier keer optrekken, telkens met de andere poot (een beetje opzij hangen), en dan even vastklampen
              const q = (p - 0.1) / 0.46, n = Math.min(3, Math.floor(q * 4)), f = q * 4 - n, pull = f < 0.6 ? ease(f / 0.6) : 1;
              at(mx, my, mx, my, 0);
              pitch = -1.2 + Math.sin(f * Math.PI) * 0.08;
              y += ((n + pull) / 4) * FENCE_TOP;
              roll = (n % 2 ? 1 : -1) * Math.sin(f * Math.PI) * 0.16;
              sy = 1 + Math.sin(f * Math.PI) * 0.06;
            } else if (p < 0.64) {
              // boven op het hek: schrijlings zitten en rondkijken
              const q = (p - 0.56) / 0.08;
              at(mx, my, b.ex, b.ey, ease(q));
              y += FENCE_TOP + Math.sin(q * Math.PI) * 0.05;
              pitch = -1.2 * (1 - ease(q));
              yaw += Math.sin(q * Math.PI * 2) * 0.5;
            } else if (p < 0.76) {
              // eroverheen kantelen, de kop eerst naar beneden
              const q = (p - 0.64) / 0.12;
              at(b.ex, b.ey, b.ex + b.nx * 0.1, b.ey + b.ny * 0.1, q);
              y += FENCE_TOP - q * 0.08;
              pitch = 0.9 * ease(q);
            } else {
              // naar beneden klauteren met kleine rukjes, en het laatste stukje springen
              const q = (p - 0.76) / 0.24, steps = q < 0.7 ? (Math.floor((q / 0.7) * 3) + ease(((q / 0.7) * 3) % 1)) / 3 : 1;
              at(b.ex + b.nx * 0.1, b.ey + b.ny * 0.1, b.tx, b.ty, q);
              y += (FENCE_TOP - 0.08) * (1 - steps) + (q > 0.7 ? Math.sin(((q - 0.7) / 0.3) * Math.PI) * 0.06 : 0);
              pitch = 0.9 * (1 - ease(q));
            }
          } else if (b.way === 'fly') {
            const flap = Math.sin(u * 32);
            if (p < 0.14) {
              // in elkaar duiken en alvast de vleugels uitslaan
              const q = p / 0.14, s = Math.sin(q * Math.PI);
              at(b.ix, b.iy, b.ix, b.iy, 0);
              sy = 1 - 0.16 * s;
              sx = 1 + flap * 0.1 * q;
              pitch = 0.1 * s;
            } else if (p < 0.55) {
              // fladderend omhoog en naar het hek, steeds een rukje bij elke slag
              const q = (p - 0.14) / 0.41, rise = 1 - (1 - q) * (1 - q);
              at(b.ix, b.iy, b.ex, b.ey, ease(q));
              y += rise * (FENCE_TOP + 0.55) + flap * 0.04;
              sx = 1 + flap * 0.14;
              sy = 1 - flap * 0.03;
              pitch = -0.4 * (1 - q * 0.5);
              roll = Math.sin(u * 7) * 0.12;
            } else if (p < 0.68) {
              // even boven het hek blijven hangen, rustig fladderen
              const q = (p - 0.55) / 0.13;
              at(b.ex, b.ey, b.ex + b.nx * 0.1, b.ey + b.ny * 0.1, q);
              y += FENCE_TOP + 0.55 + Math.sin(u * 16) * 0.04;
              sx = 1 + Math.sin(u * 16) * 0.12;
              pitch = -0.2;
            } else if (p < 0.93) {
              // naar beneden zweven met gespreide vleugels, schuin in de bocht
              const q = (p - 0.68) / 0.25;
              at(b.ex + b.nx * 0.1, b.ey + b.ny * 0.1, b.tx, b.ty, ease(q));
              y += (FENCE_TOP + 0.55) * (1 - q * q);
              sx = 1.12 + Math.sin(u * 9) * 0.04;
              pitch = 0.22;
              roll = Math.sin(q * Math.PI) * 0.25;
            } else {
              // neerstrijken: inveren en de vleugels nog even uitschudden
              const q = (p - 0.93) / 0.07, s = Math.sin(q * Math.PI);
              at(b.tx, b.ty, b.tx, b.ty, 0);
              sy = 1 - 0.14 * s;
              sx = 1 + flap * 0.08 * (1 - q);
            }
          } else if (b.way === 'push') {
            // omduwen zoals een stier: kop omlaag, met een poot over de grond schrapen, aanrennen en botsen (het hek
            // zwiept terug en het dier wankelt), nog een keer schrapen, harder aanrennen, en dan valt het hek om
            const back = (k2: number): [number, number] => [b.ix - b.nx * k2, b.iy - b.ny * k2];
            const [b1x, b1y] = back(0.15), [b2x, b2y] = back(0.24);
            if (p < 0.26) {
              const q = p / 0.26, scrape = Math.max(0, Math.sin(q * Math.PI * 4));
              at(b.ix, b.iy, b1x, b1y, ease(q));
              pitch = 0.22 + scrape * 0.06;
              roll = scrape * 0.07;
              sy = 1 - 0.05 * scrape;
            } else if (p < 0.34) {
              const q = (p - 0.26) / 0.08;
              at(b1x, b1y, mx, my, q * q);
              pitch = 0.28;
              sz = 1 + 0.08 * q;
            } else if (p < 0.46) {
              // de botsing: in elkaar gedrukt, een stukje terugstuiteren en duizelig heen en weer wiebelen
              const q = (p - 0.34) / 0.12, hit = Math.max(0, 1 - q * 3);
              at(mx, my, b.ix, b.iy, ease(q));
              sz = 1 - 0.14 * hit;
              sy = 1 + 0.05 * hit;
              roll = Math.sin(u * 22) * 0.12 * (1 - q * 0.5);
              yaw += Math.sin(u * 13) * 0.15;
              pitch = 0.1;
            } else if (p < 0.56) {
              // nog een keer kop schudden en schrapen, en een stukje verder teruglopen voor een betere aanloop
              const q = (p - 0.46) / 0.1, scrape = Math.max(0, Math.sin(q * Math.PI * 3));
              at(b.ix, b.iy, b2x, b2y, ease(q));
              pitch = 0.25 + scrape * 0.06;
              roll = Math.sin(u * 18) * 0.08 * (1 - q);
              sy = 1 - 0.05 * scrape;
            } else if (p < BOLT_HIT) {
              const q = (p - 0.56) / (BOLT_HIT - 0.56);
              at(b2x, b2y, mx, my, q * q);
              pitch = 0.32;
              sz = 1 + 0.1 * q;
              y += Math.abs(Math.sin(u * 16)) * tall * 0.05;
            } else if (p < 0.78) {
              // het hek gaat om: doorstruikelen en even schudden
              const q = (p - BOLT_HIT) / (0.78 - BOLT_HIT);
              at(mx, my, b.ex + b.nx * 0.05, b.ey + b.ny * 0.05, ease(q));
              pitch = 0.32 * (1 - q);
              roll = Math.sin(u * 28) * 0.1 * (1 - q);
              sz = 1.1 - 0.1 * q;
            } else {
              // over de planken stappen, kop omhoog: gelukt
              const q = (p - 0.78) / 0.22;
              at(b.ex + b.nx * 0.05, b.ey + b.ny * 0.05, b.tx, b.ty, q);
              y += Math.abs(Math.sin(q * Math.PI * 2)) * 0.06;
              pitch = -0.15 * Math.sin(q * Math.PI);
            }
          } else {
            // erdoor glippen: langs het hek snuffelen naar een kier, de neus erin, het hek openwringen, zich er
            // smal en wiebelend doorheen wurmen, er met een floep uit schieten en zich uitschudden
            const tx0 = -b.ny, ty0 = b.nx;
            if (p < 0.28) {
              const q = p / 0.28, side = Math.sin(q * Math.PI * 2) * 0.22;
              at(b.ix, b.iy, b.ix, b.iy, 0);
              this.gx += tx0 * side;
              this.gy += ty0 * side;
              pitch = 0.16 + Math.sin(u * 9) * 0.03;
              yaw += Math.round(Math.sin(u * 4.8) * 1.5) * 0.2;
            } else if (p < 0.4) {
              const q = (p - 0.28) / 0.12;
              at(b.ix, b.iy, mx, my, ease(q));
              sx = 1 - 0.3 * q;
              pitch = 0.16 - 0.06 * q;
            } else if (p < 0.73) {
              // wurmen: niet gelijkmatig, maar met horten en stoten (even vast, dan weer een stukje)
              const q = (p - 0.4) / 0.33, jerk = q - Math.sin(q * Math.PI * 4) / (Math.PI * 4);
              at(mx, my, ox, oy, jerk);
              sx = 0.66 + Math.sin(u * 20) * 0.03;
              sy = 0.9;
              sz = 1.08;
              yaw += Math.sin(u * 18) * 0.2;
              roll = Math.sin(u * 18 + 1) * 0.09;
              pitch = 0.1;
            } else if (p < 0.85) {
              // eruit floepen: een hupje, en weer zijn eigen dikte (eerst even te dik)
              const q = (p - 0.73) / 0.12, s = Math.sin(q * Math.PI);
              at(ox, oy, ox + b.nx * 0.15, oy + b.ny * 0.15, q);
              y += s * tall * 0.3;
              sx = 0.66 + 0.34 * q + s * 0.12;
              pitch = -0.25 * s;
            } else {
              // zich uitschudden, van kop tot staart
              const q = (p - 0.85) / 0.15;
              at(ox + b.nx * 0.15, oy + b.ny * 0.15, b.tx, b.ty, ease(q));
              roll = Math.sin(u * 42) * 0.18 * (1 - q);
              yaw += Math.sin(u * 30) * 0.06 * (1 - q);
            }
          }
        }
      } else if (k.kind === 'flip') {
        // een salto: diep door de knieen (de kop omlaag, de poten uit elkaar), hoog de lucht in en een hele keer
        // achterover, opgerold met de poten ingetrokken (een vogel slaat zijn vleugels uit), en dan inveren bij de landing
        const crouch = u < 0.3 ? Math.sin((u / 0.3) * Math.PI * 0.5) : 0;
        const p = clamp((u - 0.3) / 0.8, 0, 1), air = u >= 0.3 && u < 1.1, land = u >= 1.1 ? Math.sin(clamp((u - 1.1) / 0.5, 0, 1) * Math.PI) : 0;
        const tuck = air ? Math.sin(p * Math.PI) : 0;
        if (air) {
          y += Math.sin(p * Math.PI) * (tall * 0.75 + 0.12);
          pitch = -p * p * (3 - 2 * p) * Math.PI * 2;
          // om het midden van het lijf draaien, niet om de poten
          y += (1 - Math.cos(pitch)) * tall * 0.5;
        }
        sy = 1 - 0.2 * crouch - 0.2 * land;
        sx = sz = 1 + 0.06 * (crouch + land);
        sz -= 0.1 * tuck;
        B.nod = 0.3 * crouch + 0.5 * tuck + 0.2 * land;
        B.tailUp = 0.5 * crouch - 0.6 * tuck + 0.45 * land;
        B.wag = Math.sin(u * 20) * 0.35 * land;
        if (this.rig.info.frontLegs) {
          B.front(-0.3 * crouch + 0.95 * tuck - 0.25 * land);
          B.hind(0.25 * crouch - 0.95 * tuck + 0.25 * land);
          B.spread = B.splay = 0.12 * (crouch + land);
        } else {
          // armen, vleugels of vinnen: wijd uit in de lucht, met een paar slagen
          B.spread = 0.25 * crouch + (0.7 + Math.sin(u * 30) * 0.3) * tuck + 0.3 * land;
          B.hind(-0.6 * tuck);
        }
      } else if (k.kind === 'twirl') {
        // springend ronddraaien, als een dansje: de staart en de poten zwieren naar buiten en de kop knikt op de maat
        const h = Math.abs(Math.sin(u * 6)), s = swell(u, 2.4, 0.3);
        y += h * tall * 0.35;
        yaw += u * 5.2;
        sy = 1 + (h - 0.5) * 0.12;
        B.nod = (0.12 - h * 0.3) * s;
        B.tilt = 0.18 * s;
        B.wag = (-0.55 + Math.sin(u * 12) * 0.15) * s;
        B.tailUp = (0.3 + h * 0.3) * s;
        B.spread = (this.rig.info.frontLegs ? h * 0.22 : 0.5 + h * 0.4) * s;
        B.splay = h * 0.18 * s;
      } else if (k.kind === 'zoom') {
        // rondjes rennen: twee rondjes om de eigen plek, eerst op gang komen, slippend door de bocht (de neus naar
        // binnen, de kont naar buiten), met een slip tot stilstand komen en dan uithijgen
        const p = clamp(u / ZOOM_RUN, 0, 1), a = (p * p * (3 - 2 * p)) * Math.PI * 4, r = Math.min(0.42, 0.12 + tall * 0.6);
        const speed = Math.sin(p * Math.PI), pant = clamp((u - ZOOM_RUN) / 0.2, 0, 1) * clamp((3 - u) / 0.15, 0, 1), huff = Math.sin(u * 21) * pant;
        along = Math.sin(a) * r;
        aside = (1 - Math.cos(a)) * r;
        yaw -= a - 0.35 * speed;
        y += Math.abs(Math.sin(u * 14)) * tall * 0.07 * (1 - pant);
        roll = -0.2 * speed;
        pitch = -0.12 * clamp((p - 0.86) / 0.14, 0, 1) * (1 - pant);
        // uithijgen: de flanken gaan snel op en neer, de kop hangt en de ogen vallen half dicht
        sy = 1 + huff * 0.035;
        sx = 1 - huff * 0.02;
        B.nod = 0.08 * speed + (0.22 + huff * 0.04) * pant;
        B.tailUp = 0.5 * speed - 0.2 * pant;
        B.wag = 0.3 * speed;
        B.shut = 0.35 * pant;
      } else if (k.kind === 'shimmy') {
        // heupwiegen: de kont zwaait van links naar rechts op de maat en de kop gaat er juist tegenin, zodat hij je
        // blijft aankijken; de staart zwiept mee met de heupen
        const s = swell(u, 2.6, 0.3), beat = Math.sin(u * 9);
        roll = beat * 0.15 * s;
        aside = beat * 0.05 * s;
        y += Math.abs(beat) * tall * 0.04 * s;
        yaw += (beat * 0.22 + Math.sin(u * 2.2) * 0.35) * s;
        B.turn = -beat * 0.3 * s;
        B.tilt = -beat * 0.22 * s;
        B.nod = (-0.08 + Math.abs(beat) * 0.08) * s;
        B.wag = beat * 0.7 * s;
        B.tailUp = 0.35 * s;
        B.hl = beat * 0.14 * s;
        B.hr = -beat * 0.14 * s;
        if (!this.rig.info.frontLegs) B.spread = (0.3 + Math.abs(beat) * 0.3) * s;
      } else if (k.kind === 'playdead') {
        // dood spelen: wankelen, omvallen als een boom en doorrollen tot op de rug, de poten stijf omhoog en de ogen
        // dicht; dan stiekem even kijken of je nog kijkt, weer dood, en ineens weer opspringen
        const sway = clamp(1 - Math.abs(u - 0.2) / 0.2, 0, 1), fall = clamp((u - 0.35) / 0.5, 0, 1), up = clamp((u - 2.9) / 0.4, 0, 1);
        const stiff = fall * fall * (3 - 2 * fall) * (1 - up * up * (3 - 2 * up));
        // even naveren als het lijf de grond raakt
        const thud = u > 0.85 && u < 1.25 ? Math.sin(((u - 0.85) / 0.4) * Math.PI * 2) * (1.25 - u) * 0.35 : 0;
        roll = Math.sin(u * 16) * 0.09 * sway + (2.55 + thud) * stiff;
        const [up2, side] = this.lieOver(roll, 0.6);
        y += up2 + Math.sin(up * Math.PI) * tall * 0.5;
        aside += side;
        const peek = clamp(1 - Math.abs(u - 2.05) / 0.3, 0, 1), twitch = u > 1.3 && u < 1.6 ? Math.sin(u * 40) * 0.12 : 0;
        B.shut = stiff * (1 - peek);
        B.nod = -0.3 * sway - 0.25 * stiff + 0.35 * peek * stiff;
        B.tilt = 0.3 * stiff * (1 - peek);
        B.spread = B.splay = 0.22 * stiff;
        B.front(-0.2 * stiff);
        B.hind(0.2 * stiff);
        B.hl += twitch;
        B.tailUp = -0.3 * stiff;
      } else if (k.kind === 'tug') {
        // touwtrekken: schrap in de grond met de poten ver naar voren en het lijf laag en achterover, de kop omlaag en
        // schuddend aan het touw; hoe verder de speler trekt, hoe verder het dier al glijdend naar voren komt
        const pull = this.tugPull, jerk = Math.sin(u * 13) * 0.5 + 0.5, set = clamp(u / 0.35, 0, 1), brace = (0.3 + 0.12 * jerk * (1 - pull)) * set;
        this.tugJerk = jerk;
        if (this.rig.info.frontLegs) {
          // de poten schuin naar voren: het lijf zakt en schuift naar achteren, zodat de voeten op hun plek blijven
          const leg = this.rig.info.shoulder * MODEL_SCALE;
          B.front(-brace);
          B.hind(-brace);
          y -= leg * (1 - Math.cos(brace));
          along -= leg * Math.sin(brace);
          pitch = -0.06 * set;
        } else {
          // armen, vleugels of vinnen: naar voren aan het touw, en achterover hangen
          B.front(-0.7 * set);
          pitch = (-0.16 - 0.1 * jerk * (1 - pull)) * set;
        }
        along += 0.22 * pull;
        roll = Math.sin(u * 17) * 0.03;
        sy = 1 - 0.03 * jerk * set;
        B.nod = (0.22 + 0.08 * jerk) * set;
        B.turn = Math.sin(u * 15) * 0.2 * jerk * set;
        B.tilt = Math.sin(u * 15 + 1) * 0.14 * jerk * set;
        B.tailUp = 0.3 * set;
        B.wag = Math.sin(u * 9) * 0.25 * set;
      } else if (k.kind === 'pickup' || k.kind === 'putdown') {
        // bukken en happen, of neerleggen: de clip Eat brengt de kop naar de grond; daar een korte hap (of de bek open),
        // en al kwispelend weer omhoog
        const s = swell(u, SHOW[k.kind][0], 0.3), snap = clamp(1 - Math.abs(u - PICK_AT) / 0.13, 0, 1);
        B.nod = 0.07 * snap * (k.kind === 'pickup' ? 1 : -1);
        B.tilt = Math.sin(u * 9) * 0.08 * s;
        B.wag = Math.sin(u * 17) * 0.4 * s;
        B.tailUp = 0.3 * s;
        along = 0.03 * snap;
      } else if (k.kind === 'nudge') {
        // een duw met de kop of de neus: eerst een stukje terug met de kop omlaag, dan in één keer naar voren met de
        // kop omhoog (in het water: de neus flitst omhoog), en nakijken waar de bal blijft
        const back = clamp(u / (NUDGE_AT - 0.08), 0, 1), hit = clamp((u - NUDGE_AT + 0.08) / 0.1, 0, 1), out = clamp((u - NUDGE_AT - 0.04) / 0.5, 0, 1);
        const wind = back * back * (3 - 2 * back) * (1 - hit), punch = hit * (1 - out * out * (3 - 2 * out));
        along = -0.1 * wind + 0.17 * punch;
        B.nod = 0.32 * wind - 0.42 * punch;
        pitch = this.sink ? 0.1 * wind - 0.55 * punch : 0.07 * wind - 0.1 * punch;
        sz = 1 - 0.05 * wind + 0.09 * punch;
        sy = 1 + 0.03 * wind - 0.04 * punch;
        B.front(0.25 * wind - 0.3 * punch);
        B.tailUp = 0.45 * punch + 0.2 * out * (1 - out) * 4;
        B.wag = Math.sin(u * 18) * 0.35 * out * (1 - out) * 4;
        if (this.sink) y += punch * tall * 0.25;
      } else if (k.kind === 'snuffle') {
        // snuffelen aan je hand: de kop naar voren en een beetje omhoog, met snelle kleine knikjes, en kwispelen
        const s = swell(u, 1.3, 0.25), sniff = Math.sin(u * 24);
        B.nod = (-0.2 + sniff * 0.05) * s;
        B.turn = Math.sin(u * 5.5) * 0.14 * s;
        B.tilt = Math.sin(u * 3.1) * 0.08 * s;
        along = (0.05 + Math.max(0, sniff) * 0.012) * s;
        B.wag = Math.sin(u * 15) * 0.5 * s;
        B.tailUp = 0.25 * s;
        sz = 1 + 0.03 * s;
      } else if (k.kind === 'peekaboo') {
        // kiekeboe: van achter zijn schuilplek tevoorschijn floepen, je even aankijken met het kopje scheef en een
        // knipoog, en weer wegduiken
        const grow = clamp(u / 0.28, 0, 1), away = clamp((u - 1.35) / 0.3, 0, 1);
        const pop = grow < 1 ? grow * grow * (3 - 2 * grow) + Math.sin(grow * Math.PI) * 0.18 : 1, size = Math.max(0.02, pop * (1 - away * away));
        sx = sy = sz = size;
        y += Math.sin(clamp(u / 0.5, 0, 1) * Math.PI) * tall * 0.3;
        const look = swell(u - 0.3, 1.0, 0.2);
        B.tilt = Math.sin(u * 5) * 0.22 * look;
        B.nod = -0.12 * look;
        B.shut = clamp(1 - Math.abs(u - 0.85) / 0.09, 0, 1);
        B.wag = Math.sin(u * 16) * 0.5 * look;
        B.tailUp = 0.3 * look;
      } else if (k.kind === 'tickled' || k.kind === 'tumble') {
        // op de rug liggen kronkelen van het kriebelen: omrollen, met de poten in de lucht trappelen, de ogen dicht van
        // het lachen, en weer overeind. Na het touwtrekken (`tumble`) struikelt het dier eerst voorover: het touw schoot los
        const trips = k.kind === 'tumble', t0 = trips ? 0.28 : 0, len = SHOW[k.kind][0];
        const over = clamp((u - t0) / 0.45, 0, 1), up = clamp((u - len + 0.45) / 0.4, 0, 1), s = over * over * (3 - 2 * over) * (1 - up * up * (3 - 2 * up));
        const kick = Math.sin(u * 15);
        if (trips) {
          const trip = clamp(1 - Math.abs(u - 0.2) / 0.2, 0, 1);
          pitch = 0.3 * trip;
          along = 0.16 * clamp(u / 0.3, 0, 1) * (1 - up);
          B.nod = 0.25 * trip;
        }
        roll = s * (Math.PI - 0.25) + Math.sin(u * 6) * 0.2 * s;
        const [up2, side] = this.lieOver(roll);
        y += up2;
        aside += side;
        B.fl = kick * 0.5 * s;
        B.fr = -kick * 0.5 * s;
        B.hl = -kick * 0.45 * s;
        B.hr = kick * 0.45 * s;
        B.spread = 0.2 * s;
        B.splay = 0.2 * s;
        B.shut = s;
        B.tilt = Math.sin(u * 7) * 0.2 * s;
        B.wag = Math.sin(u * 19) * 0.5 * s;
        y += Math.sin(up * Math.PI) * tall * 0.25;
      } else if (k.kind === 'spin') yaw += u * 7.5;
      else if (k.kind === 'roll') {
        // rollen: om en om op de ene en de andere zij, boven de grond, met trappelende poten en de ogen dicht van plezier
        roll = Math.sin(u * 2.4) * 1.25;
        const [up2, side] = this.lieOver(roll, 0, true), s = Math.abs(Math.sin(u * 2.4)), kick = Math.sin(u * 13) * s;
        y += up2;
        aside += side;
        B.fl = kick * 0.3;
        B.fr = -kick * 0.3;
        B.hl = -kick * 0.25;
        B.hr = kick * 0.25;
        B.spread = B.splay = 0.14 * s;
        B.tilt = -roll * 0.15;
        B.shut = clamp((s - 0.6) / 0.2, 0, 1);
        B.wag = Math.sin(u * 17) * 0.4 * s;
      }
      else if (k.kind === 'shake') roll = Math.sin(u * 40) * 0.16;
      else if (k.kind === 'wiggle') yaw += Math.sin(u * 15) * 0.24;
      else if (k.kind === 'stretch') {
        const s = Math.sin(Math.min(1, u / 2.2) * Math.PI);
        sz = 1 + s * 0.18;
        sy = 1 - s * 0.1;
      } else if (k.kind === 'nuzzle') {
        roll = Math.sin(u * 6) * 0.1;
        y += Math.abs(Math.sin(u * 6)) * tall * 0.06;
      } else if (k.kind === 'sniff') {
        // snuffelen: neus omlaag, met kleine rukjes naar links en rechts en een schuifelpasje
        pitch = 0.1 + Math.sin(u * 9) * 0.03;
        yaw += Math.round(Math.sin(u * 4.8) * 1.5) * 0.24;
        along = Math.sin(u * 2.4) * 0.05;
      } else if (k.kind === 'dig') {
        // graven: snel op en neer met de neus bij de grond
        const s = Math.sin(u * 20);
        pitch = 0.14 + s * 0.08;
        sz = 1 + s * 0.04;
        y += Math.abs(s) * tall * 0.03;
      } else if (k.kind === 'bow') {
        // buigen: diep voorover en weer omhoog
        const s = Math.sin(Math.min(1, u / 1.8) * Math.PI);
        pitch = s * 0.3;
        sy = 1 - s * 0.07;
      } else if (k.kind === 'jumpturn') {
        // twee sprongen met elke keer een halve draai: weg en weer terug
        const h = u / 0.9, n = Math.min(1, Math.floor(h)), f = Math.min(1, h - n), up = Math.sin(f * Math.PI);
        y += up * tall * 0.6;
        yaw += (n + f * f * (3 - 2 * f)) * Math.PI;
        sy = 1 + (up - 0.5) * 0.14;
        sx = sz = 1 - (up - 0.5) * 0.07;
      } else if (k.kind === 'sway') {
        // wiegen: rustig van links naar rechts
        const s = Math.sin(u * 3.2);
        roll = s * 0.13;
        aside = s * 0.05;
      } else if (k.kind === 'peek') {
        // zich lang maken en naar links en rechts kijken
        const s = clamp(Math.min(u * 3, (2.6 - u) * 3), 0, 1);
        sy = 1 + s * 0.2;
        sx = sz = 1 - s * 0.06;
        pitch = -s * 0.12;
        yaw += Math.sin(u * 3.4) * 0.75 * s;
      } else if (k.kind === 'survey') yaw += Math.sin(u * 1.2) * 1.1; // rondkijken: langzaam heen en weer draaien
      else if (k.kind === 'treat') {
        // eerst omhoog kijken naar het snoepje, dan springen om het te vangen (een zeedier uit het water), dan smullen
        const jump = (u - this.treatWait) / CATCH_UP;
        if (jump < 0) {
          const s = swell(u, this.treatWait + 0.3, 0.2);
          pitch = -0.35 * s;
          sy = 1 + 0.05 * s;
        } else if (jump < 1) {
          const h = Math.sin(jump * Math.PI);
          y += h * this.treatHop;
          pitch = this.sink ? -Math.cos(jump * Math.PI) * 0.9 : -0.3 * h;
          sy = 1 + (h - 0.5) * 0.12;
        } else {
          const m = Math.sin((u - this.treatWait - CATCH_UP) * 14);
          pitch = this.sink ? 0 : 0.06 + 0.05 * m;
          sy = 1 + 0.03 * m;
        }
      } else if (k.kind === 'wash') {
        // onder de tuinslang: stil staan en genieten, een beetje heen en weer wiegen
        roll = Math.sin(u * 5) * 0.05;
        sy = 1 - 0.03 * Math.abs(Math.sin(u * 7));
        pitch = -0.08;
      } else if (k.kind === 'tremble') {
        // bang: een beetje ineengedoken, en snel en klein trillen (af en toe wat harder)
        const s = swell(u, Math.max(u, this.timeLeft + u), 0.3), hard = 0.6 + 0.4 * Math.max(0, Math.sin(u * 2.3));
        sy = 1 - 0.07 * s;
        sx = sz = 1 + 0.02 * s;
        roll = Math.sin(u * 47) * 0.045 * s * hard;
        yaw += Math.sin(u * 31) * 0.03 * s * hard;
      }
      else if (k.kind === 'look') {
        // naar een gast kijken: iets langer, kopje scheef
        const s = clamp(Math.min(u * 2, (2.6 - u) * 2), 0, 1);
        sy = 1 + s * 0.05;
        roll = Math.sin(u * 2.2) * 0.06 * s;
      } else if (k.kind === 'tunnel' && this.dash) {
        // door de tunnel: het dier duikt erin weg en komt er aan de andere kant met een sprongetje weer uit
        const d = this.dash, p = Math.min(1, u / d.seconds);
        // langs de tunnel gelijkmatig; dwars erop schuift het dier snel naar het midden
        const q = Math.min(1, p / 0.3);
        this.gx = d.fx + (d.tx - d.fx) * (d.down ? q : p);
        this.gy = d.fy + (d.ty - d.fy) * (d.down ? p : q);
        const inside = p < 0.5 ? clamp((p - 0.2) / 0.12, 0, 1) : clamp((0.8 - p) / 0.12, 0, 1);
        sx = sy = sz = 1 - inside * 0.97;
        if (p > 0.8) y += Math.sin(((p - 0.8) / 0.2) * Math.PI) * tall * 0.45;
      } else if (k.kind === 'peekin') {
        // alleen even in de tunnel kijken en weer terug
        const s = Math.sin(Math.min(1, u / 2.2) * Math.PI);
        along = s * 0.42;
        sx = sy = sz = 1 - s * 0.45;
      } else if (k.kind === 'fetch' && this.fetch?.bump) {
        // het duwtje tegen de bal of de stam: een stootje naar voren, met de neus omlaag
        const s = Math.sin((1 - this.fetch.bump / 0.3) * Math.PI);
        along = s * 0.1;
        pitch = s * 0.12;
      } else if (k.kind === 'swing' && this.dash) {
        // op de bandenschommel: met een sprongetje erop, en dan mee heen en weer; de neus gaat mee omhoog en omlaag
        const d = this.dash, p = Math.min(1, u / d.seconds), rope = (TOY_PIVOT.tyreswing?.[1] ?? 1.25) - SWING.seat, a = swingAt(u);
        this.gx = d.fx + (d.tx - d.fx) * p;
        this.gy = d.fy + (d.ty - d.fy) * p;
        if (p < 1) y += Math.sin(p * Math.PI) * 0.22;
        along = Math.sin(a) * rope;
        y += (1 - Math.cos(a)) * rope;
        pitch = -a;
      } else if (k.kind === 'rock') {
        // op de wipplank: mee voorover en achterover, met het gewicht steeds naar de lage kant
        const a = rockAt(u);
        pitch = a;
        along = Math.sin(a) * 0.3;
      } else if (k.kind === 'punch' && this.hit) {
        // stootjes tegen de slingerbal of de schommel: op de goede afstand gaan staan en steeds even uithalen met de neus
        const h = this.hit, i = clamp(Math.round((u - h.first) / h.every), 0, h.hits - 1);
        const near = clamp(1 - Math.abs(u - h.first - i * h.every) / 0.16, 0, 1), s = near * near * (3 - 2 * near);
        along = h.back * clamp(Math.min(u, h.seconds - u) / 0.4, 0, 1) + s * h.lunge;
        pitch = s * 0.1;
      } else if (k.kind === 'climb') {
        // de klimpaal op: een stapje achteruit, rechtop tegen de paal, met kleine rukjes omhoog en bovenaan de vlonder op
        const p = Math.min(1, u / CLIMB_SECONDS), rear = clamp(p / 0.2, 0, 1) * clamp((1 - p) / 0.2, 0, 1), rise = clamp((p - 0.15) / 0.65, 0, 1);
        const d = this.dash, wings = !this.rig.info.frontLegs;
        if (d) {
          // het klimrek: eerst naar de voet van de ladder, daar omhoog, en bovenaan de vlonder op (zie climbGo)
          const q = climbGo(p, Math.hypot(d.tx - d.fx, d.ty - d.fy));
          this.gx = d.fx + (d.tx - d.fx) * q;
          this.gy = d.fy + (d.ty - d.fy) * q;
        }
        if (d && wings) {
          // een vogel klimt niet: die fladdert in een paar slagen omhoog
          const flap = Math.sin(u * 26) * clamp(p / 0.1, 0, 1) * clamp((1 - p) / 0.1, 0, 1);
          pitch = -0.35 * rear;
          B.fl = B.fr = -0.5 * Math.abs(flap);
          B.spread = 0.5 + 0.5 * flap;
          y += Math.sin(rise * Math.PI) * 0.12 + flap * 0.02;
        } else {
          along = d ? -0.12 * rear : -0.4 * rear;
          pitch = -1.15 * rear;
        }
        this.lift = this.climbTop * (rise + Math.sin(rise * Math.PI * 8) * 0.02);
      } else if (k.kind === 'under' && this.dash) {
        // onder de kruipboog door: bukken (een hoog dier maakt zich klein) en aan de andere kant weer rechtop
        const d = this.dash, p = Math.min(1, u / d.seconds), q = Math.min(1, p / 0.3);
        this.gx = d.fx + (d.tx - d.fx) * (d.down ? q : p);
        this.gy = d.fy + (d.ty - d.fy) * (d.down ? p : q);
        const low = clamp(Math.min(p - 0.2, 0.8 - p) / 0.12, 0, 1);
        sy = 1 - low * (1 - clamp(UNDER.clear / tall, 0.6, 0.92));
        pitch = low * 0.1;
      } else if (k.kind === 'roar') {
        // brullen: de kop omhoog, een stapje naar voren, en trillen van het geluid. Een dino brult in zijn eigen
        // animatie (Play, zie bigRoar): dan doet dit er maar een beetje bovenop
        const s = swell(u, this.trickLen || 2.2, 0.3) * (this.anim === 'Play' ? 0.45 : 1);
        pitch = -0.3 * s;
        along = 0.08 * s;
        roll = Math.sin(u * 38) * 0.035 * s;
        sy = 1 + 0.05 * s;
        B.nod = (-0.22 + Math.sin(u * 38) * 0.03) * s;
        B.wag = Math.sin(u * 6) * 0.45 * s;
        B.tailUp = 0.2 * s;
      } else if (k.kind === 'howl') {
        // huilen: eerst kwispelen, dan de neus recht omhoog
        const s = swell(u - 0.7, 2.3, 0.4);
        if (u < 0.8) yaw += Math.sin(u * 20) * 0.14;
        pitch = -0.55 * s;
        roll = Math.sin(u * 2.6) * 0.05 * s;
        B.nod = -0.35 * s;
        B.shut = s;
        B.wag = u < 0.8 ? Math.sin(u * 20) * 0.5 : 0;
        B.tailUp = 0.25 * (1 - s);
      } else if (k.kind === 'stomp') {
        // stampen: de kop omlaag en met de poten op de grond, daarna de kop omhoog (en loeien)
        const down = swell(u, 1.5, 0.25), up = swell(u - 1.5, 1.1, 0.25), beat = Math.sin(u * 10);
        pitch = 0.14 * down - 0.22 * up;
        y += Math.abs(beat) * tall * 0.05 * down;
        along = beat * 0.04 * down;
        // om en om gaat een voorpoot omhoog en stampt hij neer; de kop knikt mee op de maat
        B.fl = -Math.max(0, beat) * 0.45 * down;
        B.fr = -Math.max(0, -beat) * 0.45 * down;
        B.nod = Math.abs(beat) * 0.16 * down - 0.2 * up;
        B.wag = Math.sin(u * 5) * 0.4 * (down + up);
        B.tailUp = 0.3 * up;
      } else if (k.kind === 'wave') {
        // rechtop op de achterpoten en zwaaien: het lijf wiebelt heen en weer
        const s = swell(u, 2.6, 0.4);
        pitch = -0.95 * s;
        yaw += Math.sin(u * 9) * 0.2 * s;
        roll = Math.sin(u * 9 + 1) * 0.06 * s;
        // één voorpoot (of arm, of vleugel) gaat omhoog en zwaait; de kop kijkt je aan
        B.fl = (-0.9 + Math.sin(u * 11) * 0.35) * s;
        B.spread = (0.25 + Math.sin(u * 11) * 0.2) * s;
        B.nod = 0.55 * s;
        B.tilt = Math.sin(u * 4.5) * 0.12 * s;
      } else if (k.kind === 'hoof') {
        // met de voorpoten tegen het hek: half overeind, zo ver naar voren als kan, en nieuwsgierig knikken
        const s = swell(u, 3, 0.4);
        pitch = (-0.62 + Math.sin(u * 5) * 0.05) * s;
        along = 0.14 * s;
      } else if (k.kind === 'beg') {
        // bedelen: de neus omhoog naar de hand, met kleine duwtjes naar voren
        const s = swell(u, 2.2, 0.3);
        pitch = -0.2 * s;
        along = Math.abs(Math.sin(u * 5)) * 0.1 * s;
        yaw += Math.sin(u * 11) * 0.06 * s;
      } else if (k.kind === 'prance') {
        // steigeren en trappelen: hoog op de poten, huppend, en de flank laten zien
        const s = swell(u, 2.6, 0.3), beat = Math.sin(u * 9), turn = Math.sin(u * 2.4);
        y += Math.abs(beat) * tall * 0.14 * s;
        pitch = (-0.16 + beat * 0.1) * s;
        yaw += turn * 0.55 * s;
        aside = turn * 0.12 * s;
      } else if (k.kind === 'bob') {
        // knikken met de kop, met kleine sprongetjes en een beetje heen en weer draaien
        const s = swell(u, 2.2, 0.25);
        pitch = Math.max(0, Math.sin(u * 11)) * 0.12 * s;
        y += Math.abs(Math.sin(u * 5.5)) * tall * 0.1 * s;
        yaw += Math.sin(u * 2.8) * 0.3 * s;
        // het knikken zit in de kop zelf; de staart wipt tegen de maat in
        B.nod = Math.max(0, Math.sin(u * 11)) * 0.38 * s;
        B.tailUp = Math.max(0, -Math.sin(u * 11)) * 0.3 * s;
      } else if (k.kind === 'fan') {
        // pronken: zich groot maken, langzaam een hele draai, en aan het eind de veren schudden
        const s = swell(u, 3.4, 0.4), p = clamp((u - 0.4) / 2.2, 0, 1);
        sy = 1 + 0.12 * s;
        sx = 1 + 0.08 * s;
        pitch = -0.1 * s;
        yaw += p * p * (3 - 2 * p) * Math.PI * 2;
        if (u > 2.6) roll = Math.sin(u * 32) * 0.05 * s;
      } else if (k.kind === 'lean') {
        // de nek naar beneden buigen, naar de gast toe, en even knikken
        const s = swell(u, 3.6, 0.8);
        pitch = (0.36 + Math.sin(u * 4) * 0.03) * s;
        along = 0.12 * s;
        sy = 1 - 0.05 * s;
      } else if (k.kind === 'spray') {
        // de kop (en de slurf) omhoog, en spuiten
        const s = swell(u, 2.8, 0.45);
        pitch = -0.3 * s;
        sy = 1 + 0.05 * s;
        roll = Math.sin(u * 3) * 0.04 * s;
      } else if (k.kind === 'clap') {
        // klappen met de vinnen: half overeind en snel wiebelen van links naar rechts
        const s = swell(u, 2.4, 0.3);
        pitch = -0.45 * s;
        roll = Math.sin(u * 17) * 0.07 * s;
        y += Math.abs(Math.sin(u * 8.5)) * tall * 0.05 * s;
        // de vinnen, vleugels of voorpoten gaan naar voren en slaan tegen elkaar
        B.front(-0.55 * s);
        B.spread = (0.2 + Math.sin(u * 17) * 0.45) * s;
        B.nod = 0.3 * s + Math.abs(Math.sin(u * 8.5)) * 0.08 * s;
      } else if (k.kind === 'snap') {
        // happen: de bek gaat langzaam open (de kop omhoog) en klapt met een rukje naar voren dicht
        const f = (u * 1.45) % 1, open = f < 0.7 ? f / 0.7 : 0, shut = f < 0.7 ? 0 : Math.sin(((f - 0.7) / 0.3) * Math.PI);
        pitch = -0.16 * open + 0.06 * shut;
        along = shut * 0.14;
        sy = 1 + 0.07 * open;
        B.nod = -0.25 * open + 0.22 * shut;
        B.wag = Math.sin(u * 4) * 0.3;
      } else if (k.kind === 'slide' && this.dash) {
        // op de buik glijden: plat voorover, een tegel ver (eerst snel, dan uitglijden), en weer overeind
        const d = this.dash, p = Math.min(1, u / d.seconds), q = 1 - (1 - p) * (1 - p);
        this.gx = d.fx + (d.tx - d.fx) * q;
        this.gy = d.fy + (d.ty - d.fy) * q;
        pitch = this.flat * clamp(Math.min(p / 0.15, (1 - p) / 0.2), 0, 1);
        // het lijf ligt dan op de grond, niet erin
        y += Math.sin(pitch) * this.info.back * MODEL_SCALE * 0.5;
      } else if (k.kind === 'aloft' && this.air) {
        // in een boom of in de lucht: de plek, de stand en de botten komen uit het plan (zie aloft.ts)
        const p = this.poseAloft(u, B);
        yaw = p.face;
        y += p.h;
        pitch = p.pitch;
        roll = p.roll;
        sx = p.sx;
        sy = p.sy;
        sz = p.sz;
      }
      // voorover of achterover: iets optillen, anders zakt de neus of de staart door de grond (niet op de schommel of de wipplank: daar kantelt het dier mee)
      if (pitch && k.kind !== 'leap' && k.kind !== 'breach' && k.kind !== 'swing' && k.kind !== 'rock' && k.kind !== 'flip') y += Math.abs(Math.sin(pitch)) * (pitch > 0 ? this.info.length - this.info.back : this.info.back) * MODEL_SCALE * 0.5;
    } else if (this.anim === 'Sleep') {
      sy = 1 + Math.sin(this.bob * 1.7) * 0.035; // ademen in de slaap
      // af en toe een schokje: het dier droomt
      const dream = Math.sin(this.bob * 0.83) - 0.965;
      if (dream > 0) roll = Math.sin(this.bob * 34) * dream * 1.6;
    }
    if (this.carrying && !this.sink) {
      // iets in de bek: de kop trots omhoog, en kwispelen
      B.nod -= 0.16;
      B.wag += Math.sin(this.bob * 15) * 0.4;
      B.tailUp += 0.3;
    }
    if (this.skip && this.state === 'walk') {
      // aan komen huppelen: de oren en de staart doen mee, en de kop wipt op de maat
      B.nod += Math.sin(this.bob * 12.6) * 0.08 - 0.06;
      B.wag += Math.sin(this.bob * 13) * 0.35;
      B.tailUp += 0.25;
    }
    // levendig: gebaartjes, rondkijken, ademen en een eigen maat (zie sauce.ts)
    this.sauceLayer(B, k, y, pitch, roll, sx, sy, sz);
    ({ y, pitch, roll, sx, sy, sz } = LIVE);
    let px = this.gx + this.nx, py = this.gy + this.ny;
    if (along || aside) {
      // ook een kunstje gaat nooit door het hek
      const s = Math.sin(this.heading), c = Math.cos(this.heading);
      const fx = px + s * along + c * aside, fy = py + c * along - s * aside;
      px = clamp(fx, Math.min(px, this.x0), Math.max(px, this.x1));
      py = clamp(fy, Math.min(py, this.y0), Math.max(py, this.y1));
    }
    this.drawX = px;
    this.drawY = py;
    if (this.plop > 0) {
      // net neergezet na het hangen aan het nekvel: het laatste stukje vallen en dan inveren (zie dropAt)
      const d = dropAt(SCRUFF.drop - this.plop, this.plopFrom);
      y += d.up;
      sy *= 1 - 0.22 * d.squash;
      sx *= 1 + 0.1 * d.squash;
      sz *= 1 + 0.1 * d.squash;
    }
    const root = this.model.root;
    root.position.set(toWorldX(px), y, toWorldZ(py));
    root.rotation.order = 'YXZ';
    root.rotation.set(pitch, yaw, roll);
    root.scale.set(MODEL_SCALE * sx, MODEL_SCALE * sy, MODEL_SCALE * sz);
    // de eigen bewegingen van kop, staart, poten en oogleden, boven op de clip
    this.rig.apply(B);
  }

  /**
   * Op de zij of op de rug gaan liggen: het dier draait om zijn lengteas, maar het lijf blijft boven de grond (zonder
   * dit draait het om zijn poten en zakt het half in de grond weg). `angle`: hoe ver (een halve pi is op de zij, pi
   * op de rug). `topple`: 0 = het rolt om op zijn plek, 1 = het valt om als een boom, om zijn poten heen. `lying`: het
   * dier ligt al (de clip Lie): zijn lijf is dan al gezakt tot vlak boven de grond. Geeft terug hoeveel het dier
   * daarvoor omhoog en opzij moet (in tegels; opzij is naar zijn linkerkant).
   */
  private lieOver(angle: number, topple = 0, lying = false): [up: number, aside: number] {
    const [stand, a, b] = this.rig.info.body, c = lying ? b * 1.2 : stand, r = Math.min(Math.PI, Math.abs(angle)), sin = Math.sin(r), cos = Math.cos(r);
    // het midden van het lijf: staand op hoogte c, op de zij op de halve breedte a, op de rug op de halve hoogte b
    const h = r <= Math.PI / 2 ? c * cos * cos + a * sin * sin : a * sin * sin + b * cos * cos;
    return [(h - c * cos) * MODEL_SCALE, Math.sign(angle) * (1 - topple) * c * sin * MODEL_SCALE];
  }

  /** Waar de snuit nu is, in de wereld: daar draagt het dier een bal of een stok (zie animalplay.ts). */
  mouth(out: THREE.Vector3): THREE.Vector3 {
    return this.rig.mouth(out);
  }

  /** Hoe de kop nu staat, in de wereld: zo ligt een stok dwars in de bek. */
  headTurn(out: THREE.Quaternion): THREE.Quaternion {
    return this.rig.headTurn(out);
  }

  /** De kleur van de vacht (of de zeldzame kleur): voor sterretjes en plukjes haar in de kleur van het dier. */
  get coat(): number {
    const c = TINT.setHex(this.rig.info.coat);
    if (this.rare) tint(c, this.rare, 0.02);
    return c.getHex();
  }

  private play(name: string, timeScale = 1): void {
    if (this.anim === name) return;
    const next = this.model.actions[name];
    if (!next) return;
    const prev = this.model.actions[this.anim];
    next.reset();
    next.timeScale = timeScale;
    next.play();
    if (prev) prev.crossFadeTo(next, 0.25, false);
    this.anim = name;
  }

  /** Een kunstje doen: de animatie uit het model met een beweging van het hele dier eroverheen. */
  private doTrick(kind: Trick, seconds: number, clip: string): void {
    this.state = 'emote';
    this.timeLeft = seconds;
    this.trickLen = seconds;
    this.route = [];
    this.eatAt = null;
    this.play(clip);
    this.trick = { kind, t: 0 };
    this.fxDone = 0;
    this.tugSeen = this.tugPull;
  }

  /** Een van de losse kunstjes doen. */
  private show(kind: Solo): void {
    this.doTrick(kind, SHOW[kind][0], SHOW[kind][1]);
  }

  /** Er komt iets langs (de jeep van de safaritrein): een dier dat niets te doen heeft, kijkt ernaar; een speels of jong dier wordt er blij van. */
  lookAt(x: number, y: number): void {
    if (this.sick || this.escaped || this.sleeping || this.trick || this.state === 'walk' || this.state === 'eat') return;
    this.face(x, y);
    if ((this.young || this.nature === 'playful') && Math.random() < 0.25) this.emote('Happy', 1.2);
  }

  /** Rustig naar dit punt toe draaien. */
  private face(x: number, y: number): void {
    if (Math.hypot(x - this.gx, y - this.gy) > 0.1) this.faceTo = Math.atan2(x - this.gx, y - this.gy);
  }

  /** Feest: het dier danst (als een level gehaald is). */
  cheer(): void {
    // (wie in een boom of in de lucht is, gaat gewoon door: anders valt hij eruit)
    if (this.aloft) return;
    if (this.sick || this.escaped || this.anim === 'Sleep' || this.scaredOf) return;
    this.doTrick('dance', 2.4 + Math.random(), 'Happy');
  }

  /**
   * Het avondfeest: het dier staat op (ook als het sliep), loopt naar het hek bij (gx, gy) en laat daar het kunstje
   * van zijn soort zien. Staat het al vlakbij, dan danst het. Geeft terug of het meedoet (niet als het ziek, bang
   * of weggelopen is, of net al bezig is).
   */
  partyShow(w: AnimalWorld, gx: number, gy: number): boolean {
    if (this.sick || this.escaped || this.drugged || this.leash || this.scaredOf || this.acting || this.goal === 'show') return false;
    if (this.state === 'poop' || this.state === 'pee' || this.trick?.kind === 'leap' || this.trick?.kind === 'breach') return false;
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y);
    if (!region) return false;
    this.stop();
    this.state = 'idle';
    if (Math.hypot(gx - this.gx, gy - this.gy) > 1.6 && this.goNear(w, region.tiles, gx, gy, i => isTroughTile(w, i), 'show', 7)) {
      this.acting = true;
      return true;
    }
    this.doTrick('dance', 2.4 + Math.random(), 'Happy');
    this.face(gx, gy);
    this.acting = true;
    w.showOff(this);
    return true;
  }

  /**
   * De loopstand: de speler loopt als bezoeker door het park en tikt het dier aan vanaf (gx, gy). Het kijkt hem aan,
   * komt naar het hek als dat kan en laat daar het kunstje van zijn soort zien (zie SHOW_OF). Staat het al vlakbij,
   * dan doet het dat meteen. Geeft terug of het meedoet (niet als het slaapt, ziek of bang is, of net al bezig is).
   */
  /**
   * De loopstand: je tikt het dier aan vanaf (gx, gy), van buiten het hek of in het verblijf zelf. Het komt naar je toe
   * als dat kan, en doet dan elke keer iets anders: dansen, een salto, springend ronddraaien, rondjes rennen,
   * heupwiegen, dood spelen, buigen, rollen, of het kunstje van zijn soort (zie POKE_LAND en POKE_WATER). Staat het
   * al vlakbij, dan doet het dat meteen. Geeft terug wat het gaat doen, of null als het niet meedoet.
   */
  poked(w: AnimalWorld, gx: number, gy: number): PokeMove | 'come' | null {
    if (this.sick || this.escaped || this.sleeping || this.drugged || this.leash || this.scaredOf || this.goal === 'show') return null;
    const k = this.trick?.kind;
    if (this.state === 'poop' || this.state === 'pee' || k === 'leap' || k === 'breach' || k === 'treat' || k === 'wash' || k === 'bolt') return null;
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y);
    this.stop();
    this.state = 'idle';
    // het komt naar je toe, maar blijft met zijn neus een halve stap van je af (een leeuw of olifant vult anders je hele beeld)
    const room = Math.max(0.85, (this.info.length - this.info.back) * MODEL_SCALE + 0.5);
    if (region && Math.hypot(gx - this.gx, gy - this.gy) > Math.max(1.8, room + 0.6) && this.goNear(w, region.tiles, gx, gy, i => isTroughTile(w, i), 'show', 7, false, room)) {
      this.acting = true;
      this.surprise = true;
      return 'come';
    }
    return this.poke(w, gx, gy);
  }

  /** Doet iets verrassends voor de speler op (gx, gy), en geeft terug wat. */
  private poke(w: AnimalWorld, gx: number, gy: number): PokeMove {
    const move = pickPoke(this.sink ? POKE_WATER : POKE_LAND, this.lastPoke);
    this.lastPoke = move;
    this.acting = true;
    if (move === 'own') {
      this.perform(w, gx, gy);
      return move;
    }
    if (move === 'breach') this.breach(w);
    else if (move === 'dance') this.doTrick('dance', 2.4 + Math.random(), 'Happy');
    else this.show(move);
    if (move === 'clap') {
      if (this.sink) w.splash(this.gx, this.gy);
      w.trickSound(this, 'clap');
    }
    if (move === 'prance') w.trickSound(this, 'trot');
    // na de salto of het dood spelen nog even blij springen
    if (move === 'playdead' || move === 'flip') this.encore = 'hop';
    if (move !== 'zoom' && move !== 'breach') this.face(gx, gy);
    w.showOff(this);
    return move;
  }

  // ------------------------------------------------------------ spelen met de speler (zie animalplay.ts)
  /** Kan het dier nu spelen (niet ziek, bang, weggelopen, in slaap of bezig met ontsnappen of een snoepje)? */
  get canPlay(): boolean {
    const k = this.trick?.kind;
    return !this.sick && !this.escaped && !this.sleeping && !this.drugged && !this.leash && !this.scaredOf && k !== 'bolt' && k !== 'treat' && k !== 'wash';
  }

  /** Kan het dier niet meer verder spelen (ziek geworden, bang, weggelopen, in slaap gevallen)? Een snoepje vangen mag wel. */
  get playGone(): boolean {
    return this.sick || this.escaped || this.sleeping || this.drugged || !!this.leash || !!this.scaredOf || this.trick?.kind === 'bolt';
  }

  /**
   * Naar dit punt lopen (of rennen) in het eigen verblijf, zo dichtbij als kan. `skip`: aan komen huppelen, vrolijk en
   * wat vlotter dan lopen. `exact`: het laatste stukje precies naar het punt zelf (anders blijft het dier op het midden
   * van de tegel staan). Lukt dat (is er een weg)?
   */
  playGo(w: AnimalWorld, gx: number, gy: number, run = false, skip = false, exact = false): boolean {
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y);
    if (!region) return false;
    this.stop();
    this.state = 'idle';
    this.skip = false;
    const blocked = (i: number): boolean => isTroughTile(w, i) || this.dry(w, i);
    if (!this.goNear(w, region.tiles, gx, gy, blocked, 'play', 0, true)) return false;
    // (precies naar het punt alleen als dat op een vrije tegel van het eigen verblijf ligt)
    const at = tileIndex(Math.floor(gx), Math.floor(gy));
    this.exact = exact && region.tiles.includes(at) && !blocked(at);
    if (run) {
      this.fast = true;
      this.play('Run', this.young ? 2 : 1.5);
    } else if (skip) {
      // huppelen: de sprongetjes van de clip Happy (in het water: gewoon vlot zwemmen)
      this.skip = true;
      this.play(this.sink ? 'Run' : 'Happy', this.sink ? 1.2 : 1.15);
    }
    return true;
  }

  /** Staat het dier stil, zonder kunstje of iets waar het naartoe loopt? */
  get playIdle(): boolean {
    return this.state !== 'walk' && !this.trick && !this.goal;
  }

  /** Een beweging bij het spelen: een kunstje (nadoen, ritme), touwtrekken, dansen van blijdschap of even kijken. */
  playMove(w: AnimalWorld, kind: Solo | 'dance' | 'look' | 'breach', seconds?: number): void {
    this.stop();
    this.state = 'idle';
    if (kind === 'breach') {
      if (this.sink) this.breach(w);
      else this.show('jumpturn');
      return;
    }
    if (kind === 'dance') return this.doTrick('dance', seconds ?? 2.4, 'Happy');
    if (kind === 'look') return this.doTrick('look', seconds ?? 1.5, 'Idle');
    this.doTrick(kind, seconds ?? SHOW[kind][0], SHOW[kind][1]);
  }

  /** Rustig naar dit punt draaien (naar de speler, of de bal). */
  playFace(gx: number, gy: number): void {
    this.face(gx, gy);
  }

  /**
   * Met een boog naar dit punt springen (gevonden bij verstoppertje: het dier springt tevoorschijn).
   */
  playLeap(gx: number, gy: number): void {
    this.stop();
    this.state = 'idle';
    const far = Math.hypot(gx - this.gx, gy - this.gy);
    if (far > 0.05) this.heading = Math.atan2(gx - this.gx, gy - this.gy);
    this.leap = { fx: this.gx, fy: this.gy, tx: gx, ty: gy, top: Math.max(0.3, Math.min(0.6, this.top * 0.6)), seconds: 0.75, dry: true };
    this.doTrick('leap', 0.75, 'Play');
  }

  /** De vacht glimt zoveel tellen (net geborsteld). */
  shine(seconds: number): void {
    this.gleam = Math.max(this.gleam, seconds);
    this.setGloss(true);
  }

  /** Het spelletje is voorbij: niets meer vasthouden, en weer gewoon zelf bepalen wat het doet. */
  playDone(): void {
    this.playing = false;
    this.tugPull = 0;
    this.tugJerk = 0;
    this.carrying = false;
    this.skip = false;
    if (this.trick?.kind === 'tug' || this.trick?.kind === 'look' || this.trick?.kind === 'peekaboo') {
      this.trick = null;
      this.timeLeft = 0;
    }
    if (this.goal === 'play') this.goal = null;
    this.model.root.visible = true;
  }

  visitor(w: AnimalWorld, gx: number, gy: number): boolean {
    if (this.sick || this.escaped || this.sleeping || this.drugged || this.leash || this.scaredOf || this.goal === 'show') return false;
    const k = this.trick?.kind;
    if (this.state === 'poop' || this.state === 'pee' || k === 'leap' || k === 'breach' || k === 'treat' || k === 'wash' || k === 'bolt') return false;
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y);
    this.stop();
    this.state = 'idle';
    if (region && Math.hypot(gx - this.gx, gy - this.gy) > 1.8 && this.goNear(w, region.tiles, gx, gy, i => isTroughTile(w, i), 'show', 7)) {
      this.acting = true;
      return true;
    }
    this.perform(w, gx, gy);
    return true;
  }

  /**
   * De show bij de tribune: het dier doet het kunstje dat nu aan de beurt is (zie SHOW_ROUTINE in data.ts). `move`
   * null: het is niet aan de beurt en kijkt naar het publiek. `toy`: de hoepel, de bal of ander speelgoed in het
   * verblijf, voor het kunstje met speelgoed. (gx, gy): waar het publiek zit. Het hapje van de trainer ('fish')
   * gooit het spel zelf. Geeft terug of het dier meedeed.
   */
  showTrick(w: AnimalWorld, move: ShowMove | null, toy: Toy | null, gx: number, gy: number): boolean {
    // lag het dier nog te rusten, dan staat het nu op; bij het volgende kunstje doet het mee
    if (this.sleeping && !this.sick) {
      this.dawn(0.1);
      return false;
    }
    const busy = this.trick?.kind === 'leap' || this.trick?.kind === 'breach' || this.trick?.kind === 'treat';
    if (this.sick || this.escaped || this.sleeping || this.drugged || busy || move === 'fish') return false;
    // nog op weg naar de hoepel: eerst daar doorheen
    if (this.playAt && this.state === 'walk') return false;
    this.stop();
    this.state = 'idle';
    if (!move) {
      // niet aan de beurt: naar het publiek kijken
      this.doTrick('look', 2.2, 'Idle');
      this.face(gx, gy);
      return true;
    }
    if (move === 'toy' && toy && this.comePlay(w, toy)) return true;
    let turn = true;
    if (move === 'jump') {
      // uit het water springen; op het land een hoge sprong met een draai erachteraan
      if (this.sink) {
        this.breach(w);
        turn = false;
      } else {
        this.show('hop');
        this.encore = 'jumpturn';
      }
    } else if (move === 'spin' || move === 'toy') {
      // een rondje om de eigen as; de zeehond maakt een koprol
      this.show(this.species === 'seal' ? 'roll' : 'spin');
      turn = false;
    } else if (move === 'bow') this.show('bow');
    else if (SHOW_OF[this.species] === 'clap' || this.aquatic) {
      // met de vinnen klappen, met een plons als het in het water is
      this.show('clap');
      if (this.sink) w.splash(this.gx, this.gy);
      w.trickSound(this, 'clap');
    } else {
      // het eigen kunstje van deze soort: de olifant spuit, de aap springt en zwaait, de papegaai knikt
      this.perform(w, gx, gy);
      return true;
    }
    if (turn) this.face(gx, gy);
    this.acting = true;
    w.showOff(this);
    return true;
  }

  /**
   * Een enge dino brult (zie dinos.ts): de kop omhoog, een stapje naar voren en trillen van het geluid. Heeft het model
   * een eigen animatie 'Roar', dan speelt die eronder. Geeft false als het dier nu niet kan (slaapt, ziek, bezig).
   */
  bigRoar(): boolean {
    if (this.sick || this.sleeping || this.bolting || this.led || this.playing || this.trick || this.state === 'eat') return false;
    // de enge dino's brullen in hun animatie Play (1,5 tel: één brul, zie tools/animals/packs/60_dino.py)
    if (SCARY.includes(this.species) && this.model.actions.Play) this.doTrick('roar', 1.5, 'Play');
    else this.doTrick('roar', SHOW.roar[0], 'Idle');
    return true;
  }

  /** Kort gebaar, bijvoorbeeld blij na het voeren. */
  emote(name: 'Happy' | 'Sad' | 'Play', seconds: number): void {
    this.trick = null;
    this.drinkAt = null;
    this.faceTo = null;
    this.state = 'emote';
    this.timeLeft = seconds;
    this.route = [];
    this.eatAt = null;
    this.play(name);
  }

  /** Wat het dier nu doet, in één woord: voor het menu van het dier ('sleep', 'eat', 'walk', ...). */
  get doing(): string {
    if (this.sick) return 'sick';
    if (this.anim === 'Sleep') return 'sleep';
    const k = this.trick?.kind;
    // bang voor het roofdier: zit trillend in een hoekje (rennen, eten en lopen zie je gewoon)
    if (this.scaredOf && (k === 'tremble' || this.state === 'rest' || this.state === 'idle' || this.anim === 'Sad')) return 'scared';
    if (k) {
      if (k === 'aloft') return this.air?.doing ?? 'play';
      if (k === 'hop' || k === 'jumpturn' || k === 'dance' || k === 'spin' || k === 'breach' || k === 'prance' || k === 'bob' || k === 'flip' || k === 'twirl' || k === 'shimmy') return 'jump';
      if (k === 'zoom') return 'run';
      if (k === 'playdead') return 'roll';
      if (k === 'wave' || k === 'hoof' || k === 'beg' || k === 'lean' || k === 'roar' || k === 'howl' || k === 'stomp') return 'greet';
      if (k === 'fan') return 'watch';
      if (k === 'roll') return 'roll';
      if (k === 'shake') return 'shake';
      if (k === 'treat') return 'eat';
      if (k === 'wash') return 'stand';
      if (k === 'stretch' || k === 'bow') return 'stretch';
      if (k === 'nuzzle') return 'cuddle';
      if (k === 'greet' || k === 'look') return 'greet';
      if (k === 'leap') return 'leap';
      if (k === 'bolt') return 'run';
      if (k === 'sniff' || k === 'dig') return 'sniff';
      if (k === 'peek' || k === 'survey') return 'watch';
      return 'play';
    }
    if (this.anim === 'Eat') return this.drinkAt ? 'drink' : 'eat';
    if (this.state === 'poop' || this.state === 'pee') return 'poop';
    if (this.state === 'walk') return this.sink ? 'swim' : this.fast ? 'run' : 'walk';
    if (this.anim === 'Sit') return 'sit';
    if (this.anim === 'Lie') return 'lie';
    if (this.anim === 'Play') return 'play';
    if (this.anim === 'Happy') return 'happy';
    if (this.anim === 'Sad') return 'sad';
    return this.sink ? 'swim' : 'stand';
  }

  get sleeping(): boolean {
    return this.anim === 'Sleep';
  }

  /** Is het dier nu iets aan het doen voor de gasten bij het hek (een kunstje, rennen langs het hek, meedraven)? */
  get showing(): boolean {
    return this.acting && (!!this.trick || this.state === 'walk');
  }

  get hungry(): boolean {
    return this.hunger > 0.25;
  }

  private stop(): void {
    this.leash = null;
    this.trick = null;
    this.fast = false;
    this.skip = false;
    this.exact = false;
    this.pal = null;
    this.lift = 0;
    this.napBed = null;
    this.playAt = null;
    this.slope = null;
    this.route = [];
    this.perched = false;
    this.dash = null;
    this.drugged = false;
    this.drop();
  }

  /** Vergeet waar het dier mee bezig was of naartoe wilde. */
  private drop(): void {
    this.pal = null;
    this.chasing = false;
    this.rush = false;
    this.eatAt = null;
    this.napFor = 0;
    this.napBed = null;
    this.napClip = 'Sleep';
    this.goal = null;
    this.encore = null;
    this.drinkAt = null;
    this.mud = false;
    this.faceTo = null;
    this.acting = false;
    this.tail = null;
  }

  /** Is het dier ergens mee bezig dat eerst af moet? */
  private get busy(): boolean {
    return !!this.trick || this.state === 'eat' || this.state === 'poop' || this.state === 'pee' || !!this.eatAt || !!this.playAt || !!this.pal || this.napFor > 0 || !!this.goal || !!this.drinkAt || this.drugged || !!this.tail;
  }

  /** Slaapt een poosje, wat er ook gebeurt. */
  sedate(seconds: number): void {
    this.stop();
    this.drugged = true;
    this.state = 'rest';
    this.timeLeft = seconds;
    this.play('Sleep');
  }

  /** Krijgt voer uit de hand: meteen eten, honger is weg. */
  handFeed(): void {
    this.stop();
    this.hunger = 0;
    this.state = 'eat';
    this.timeLeft = 2.2;
    this.play('Eat');
  }

  /** Zwemt het dier (of ligt het in het water)? Dan spoelt het stof eraf. */
  get swimming(): boolean {
    return this.sink > 0;
  }

  /**
   * Voor het schaduwvlekje (zie blobs.ts): de hoogte van de grond onder het dier. Op een slaapplek is dat de
   * bovenkant ervan; op een speeltoestel (hoger dan BLOB_PERCH) de grond zelf. Null in het water: geen vlekje.
   */
  get groundLevel(): number | null {
    if (this.sink > 0 || this.y < -0.03) return null;
    return this.lift <= BLOB_PERCH ? this.lift : 0;
  }

  /** Rolt het dier over de grond (een varken in de modder)? */
  get rolling(): boolean {
    return this.trick?.kind === 'roll';
  }

  /** Kan het dier nu een snoepje vangen of gewassen worden? Niet als het ziek of verdoofd is, ontsnapt of aan de lijn loopt. */
  get careable(): boolean {
    return !this.sick && !this.escaped && !this.drugged && !this.leash && !this.bolt;
  }

  /**
   * Er komt een snoepje aan vanaf (fx, fy): het dier stopt met wat het deed (een slapend dier wordt wakker), kijkt
   * `wait` tellen omhoog en springt dan om het in de lucht te vangen; een zeedier springt uit het water. Daarna
   * smult het en maakt het een blij sprongetje. Geeft terug op welke hoogte het het snoepje vangt.
   */
  awaitTreat(fx: number, fy: number, wait: number): number {
    this.stop();
    this.faceTo = null;
    this.face(fx, fy);
    this.state = 'emote';
    this.route = [];
    this.eatAt = null;
    this.trick = { kind: 'treat', t: 0 };
    this.treatWait = Math.max(0.1, wait);
    this.treatStage = 0;
    this.timeLeft = this.treatWait + CATCH_UP + MUNCH;
    this.play('Idle');
    const tall = this.info.height * MODEL_SCALE;
    this.treatHop = this.sink ? this.sink + Math.max(0.5, tall * 0.9) : tall * 0.45;
    this.encore = 'hop';
    return this.sink ? this.treatHop - this.sink + tall * 0.5 : tall * 0.8 + this.treatHop;
  }

  /** Onder de straal van de tuinslang: het dier staat nog zoveel tellen stil en geniet. Lukt dat? */
  holdStill(seconds: number): boolean {
    if (!this.careable) return false;
    if (this.trick?.kind !== 'wash') {
      this.stop();
      this.state = 'emote';
      this.route = [];
      this.eatAt = null;
      this.faceTo = null;
      this.trick = { kind: 'wash', t: 0 };
      this.timeLeft = seconds;
      this.play('Idle');
    }
    this.timeLeft = Math.max(this.timeLeft, seconds);
    return true;
  }

  /** Schoon! Het dier schudt zich droog en maakt een sprongetje; een olifant draait zich naar (fx, fy) en spuit terug. */
  shakeDry(w: AnimalWorld, fx: number, fy: number): void {
    this.stop();
    this.dust = 0;
    this.muddy = 0;
    this.wet = false;
    w.splash(this.gx, this.gy);
    this.doTrick('shake', 1.3, 'Idle');
    if (this.species === 'elephant') {
      this.face(fx, fy);
      this.encore = 'spray';
    } else this.encore = 'hop';
  }

  /** Wordt ziek en gaat liggen. */
  fallIll(): void {
    this.stop();
    this.sick = true;
    this.state = 'rest';
    this.timeLeft = 4;
    this.play('Lie');
  }

  /** De dokter is geweest. */
  heal(): void {
    this.sick = false;
    this.emote('Happy', 1.6);
  }

  /**
   * Ontsnapt uit het verblijf en gaat rondlopen, met (gx, gy) buiten het verblijf. Met `way` en `edge` (het midden
   * van het stuk hek waar het overheen gaat) zie je het: eerst stiekem rondkijken, dan naar het hek rennen, dan
   * springen, klimmen, vliegen, het hek omduwen of erdoor glippen. Geeft terug na hoeveel tellen het hek omvalt.
   * `wait`: zoveel tellen staat het dier eerst onrustig naar het hek te kijken, zodat je erbij kunt zijn als het gebeurt.
   */
  escape(gx: number, gy: number, way?: EscapeWay, edge?: [number, number], wait = 0): number {
    if (!way || !edge) {
      this.moveTo(gx, gy);
      this.escaped = true;
      this.emote('Play', 1.2);
      return 0;
    }
    this.stop();
    this.escaped = true;
    const [ex, ey] = edge, len = Math.hypot(gx - ex, gy - ey) || 1, nx = (gx - ex) / len, ny = (gy - ey) / len;
    const ix = ex - nx * 0.35, iy = ey - ny * 0.35;
    const d = Math.hypot(ix - this.gx, iy - this.gy), run = Math.min(1.4, d / 1.8), seconds = BOLT[way], peek = BOLT_PEEK + Math.max(0, wait);
    this.bolt = { way, fx: this.gx, fy: this.gy, ix, iy, ex, ey, tx: gx, ty: gy, nx, ny, peek, run, seconds, cue: 0, wait: Math.max(0, wait) };
    this.doTrick('bolt', peek + run + seconds + 0.1, 'Idle');
    return peek + run + seconds * BOLT_HIT;
  }

  /** Welke animatie uit het model er bij dit stukje van het ontsnappen hoort (`p` van 0 tot 1), en hoe snel. */
  private boltClip(way: EscapeWay, p: number): [string, number] {
    if (way === 'jump') return p < 0.25 ? ['Idle', 1] : p < 0.8 ? ['Run', 0.6] : p < 0.9 ? ['Idle', 1] : ['Walk', 1.5];
    if (way === 'climb') return p < 0.1 ? ['Walk', 1.3] : p < 0.56 ? ['Walk', 2.6] : p < 0.64 ? ['Idle', 1] : p < 0.76 ? ['Walk', 1.2] : ['Run', 1.3];
    if (way === 'fly') return p < 0.14 || p > 0.93 ? ['Idle', 1] : ['Run', 2];
    if (way === 'push') return p < 0.26 ? ['Idle', 1] : p < 0.34 ? ['Run', 1.9] : p < 0.56 ? ['Idle', 1] : p < BOLT_HIT ? ['Run', 2] : ['Walk', 1.5];
    return p < 0.28 ? ['Walk', 1.4] : p < 0.73 ? ['Walk', 2.4] : p < 0.85 ? ['Run', 1.2] : ['Idle', 1];
  }

  /** Een animatie uit het model met deze snelheid, ook als die animatie al speelde (dan alleen de snelheid). */
  private playFast(name: string, speed: number): void {
    this.play(name, speed);
    const action = this.model.actions[name];
    if (action && this.anim === name) action.timeScale = speed;
  }

  /** Is het dier nog bezig met ontsnappen (over of door het hek)? */
  get bolting(): boolean {
    return !!this.bolt && this.trick?.kind === 'bolt';
  }

  /** De bewaker heeft gefloten: het dier loopt achter hem aan, naar het punt dat `to` geeft (null: hij laat los). */
  heel(to: () => [number, number] | null): void {
    this.stop();
    this.leash = to;
    this.state = 'emote';
    this.timeLeft = 0.5;
    this.play('Idle');
  }

  /** Loopt het dier achter de bewaker aan? */
  get led(): boolean {
    return !!this.leash;
  }

  /** De bewaker heeft het dier thuisgebracht: het is niet meer ontsnapt en blij. */
  settle(): void {
    this.leash = null;
    this.escaped = false;
    this.fledFence = null;
    this.emote('Happy', 1.4);
  }

  /** Achter de bewaker aan: lopen zolang hij nog een stukje voor is, anders even stilstaan. */
  private follow(to: [number, number], dt: number): void {
    const dx = to[0] - this.gx, dy = to[1] - this.gy, dist = Math.hypot(dx, dy);
    if (dist > 0.12) {
      // een stuk achter: even rennen om bij te komen
      const far = dist > 1, step = Math.min(dist, (far ? 1.4 : 0.85) * dt);
      this.gx += (dx / dist) * step;
      this.gy += (dy / dist) * step;
      this.turnTo(Math.atan2(dx, dy), dt);
      if (far) this.play('Run', this.young ? 2 : 1.5);
      else this.play('Walk', this.young ? 2.6 : 1.9);
    } else this.play('Idle');
  }

  /** Wordt opgetild en ergens anders neergezet. */
  moveTo(gx: number, gy: number): void {
    this.land();
    this.stop();
    this.escaped = false;
    this.gx = gx;
    this.gy = gy;
    this.nx = this.ny = 0;
    this.snap = true;
    this.state = 'idle';
    this.timeLeft = 0.8;
    this.play('Idle');
    this.place();
  }

  /** Hangt het dier aan zijn nekvel (zie `grab`)? */
  get carried(): boolean {
    return !!this.held;
  }

  /**
   * Opgepakt aan het nekvel (zie scruff.ts): het dier stopt met wat het deed (ook met ontsnappen) en hangt onder de
   * hand, tot het ergens wordt neergezet (`moveTo`) of losgelaten (`letGo`). Waar de hand is, zegt `hold`. `view`: de
   * kant waar je naar kijkt (zie View.viewYaw); dan hangt het met zijn zij naar je toe (zie sideOn).
   */
  grab(view?: number): void {
    this.stop();
    this.state = 'emote';
    this.timeLeft = 1;
    this.play('Idle');
    const yaw = view === undefined ? this.heading : sideOn(this.heading, view);
    this.held = { gx: this.px, gy: this.py, h: this.hangHeight, was: null, swing: newSwing(), t: 0, yaw };
  }

  /** De hand houdt het nekvel nu boven (gx, gy) in tegels, op hoogte `h`. */
  hold(gx: number, gy: number, h = this.hangHeight): void {
    if (!this.held) return;
    this.held.gx = gx;
    this.held.gy = gy;
    this.held.h = h;
  }

  /** Zo hoog (tegels) houdt de hand het nekvel: de laagste poot hangt dan net boven de grond (zie hangDepth). */
  get hangHeight(): number {
    const [y, z] = this.neckAt();
    return hangDepth(y, z, -this.info.back, this.hangTilt) * MODEL_SCALE + SCRUFF.clear;
  }

  /** Zo schuin hangt het lijf aan het nekvel: een dier op vier poten flink (de kont zakt), een rechtop staand dier of een vogel een beetje. */
  private get hangTilt(): number {
    return this.rig.info.frontLegs ? SCRUFF.tilt : SCRUFF.lean;
  }

  /** Losgelaten zonder neerzetten (weggeklikt, of het menu ging dicht): het dier valt terug op de plek waar het stond. */
  letGo(): void {
    if (!this.held) return;
    this.land();
    this.snap = true;
    this.state = 'idle';
    this.timeLeft = 0.6;
    this.play('Idle');
    this.place();
  }

  /** Het nekvel, in model-eenheden: boven op de romp, recht boven het draaipunt van de kop. */
  private neckAt(): [number, number] {
    const [mid, , half] = this.rig.info.body, [y, z] = this.rig.info.neck;
    return [Math.min(mid + half, y + half), z];
  }

  /** Niet meer vastgehouden: het valt het laatste stukje naar de grond en veert in (zie dropAt). */
  private land(): void {
    if (!this.held) return;
    this.plopFrom = Math.max(0, this.held.h - this.neckAt()[0] * MODEL_SCALE);
    this.plop = SCRUFF.drop;
    this.held = null;
  }

  /**
   * Hangen aan het nekvel: het nekvel zit precies onder de hand, het lijf hangt een beetje schuin met de kop omhoog en
   * slingert na als de hand beweegt. De poten bungelen, de staart hangt, de kop kijkt rond, en een vogel fladdert.
   */
  private hang(dt: number): void {
    const h = this.held!, t = (h.t += dt);
    const wx = toWorldX(h.gx), wz = toWorldZ(h.gy);
    // hoe snel de hand bewoog (tegels per tel): daar slingert het lijf van
    const step = Math.max(dt, 1e-3), [ux, uz] = h.was ? [(wx - h.was[0]) / step, (wz - h.was[1]) / step] : [0, 0];
    h.was = [wx, wz];
    swingStep(h.swing, ux, uz, dt);
    // eerst het lijf zelf (kop omhoog, zachtjes om zijn as draaien en schommelen), dan de slinger om de hand
    const root = this.model.root, tilt = this.hangTilt;
    HANG_BODY.setFromEuler(HANG_TURN.set(-tilt + Math.sin(t * 1.9) * SCRUFF.sway, h.yaw + Math.sin(t * 0.8) * SCRUFF.twist, Math.sin(t * 1.3) * SCRUFF.sway, 'YXZ'));
    HANG_SWING.setFromEuler(HANG_TURN.set(-h.swing.z, 0, h.swing.x, 'XYZ'));
    root.quaternion.copy(HANG_SWING).multiply(HANG_BODY);
    root.scale.setScalar(MODEL_SCALE);
    const [ny, nz] = this.neckAt();
    HANG_NECK.set(0, ny * MODEL_SCALE, nz * MODEL_SCALE).applyQuaternion(root.quaternion);
    root.position.set(wx - HANG_NECK.x, h.h - HANG_NECK.y, wz - HANG_NECK.z);
    // de poten hangen recht naar beneden (tegen het schuin hangen in) en trappelen om en om
    const B = this.bones, beat = t * SCRUFF.pace, kick = SCRUFF.kick;
    B.clear();
    if (this.rig.info.frontLegs) {
      B.fl = tilt + Math.sin(beat) * kick;
      B.fr = tilt - Math.sin(beat) * kick;
    } else B.spread = 0.45 + Math.sin(t * SCRUFF.flap) * 0.4; // vleugels, armen of vinnen: wijd uit en fladderen
    B.hl = tilt * 0.9 + Math.sin(beat + 1.7) * kick * 0.8;
    B.hr = tilt * 0.9 - Math.sin(beat + 1.7) * kick * 0.8;
    B.tailUp = -0.35 + Math.sin(t * 2.1) * 0.1;
    B.wag = Math.sin(t * 3.1) * 0.3;
    B.nod = 0.3 + Math.sin(t * 1.7) * 0.08;
    B.turn = Math.sin(t * 1.1) * 0.35;
    this.rig.apply(B);
  }

  /** Welke wensen zijn vervuld? */
  checkWishes(w: AnimalWorld): Record<WishId, boolean> {
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y);
    const info = SPECIES[this.species];
    // (een stroomhek telt pas als er een stroomkast aan hangt: zie electric.ts)
    this.needsFence = region && info.need && !fenceFits(w.grid, region, info.need) ? info.need : null;
    this.fenceBroken = !!region && w.brokenPen(region.id);
    const result: Record<WishId, boolean> = {
      health: !this.sick, enclosure: !!region && !this.needsFence && !this.fenceBroken, food: this.hunger < HUNGRY, bed: false, terrain: false, friend: false, clean: false, space: true, fun: true, climate: true, water: true, wild: true, safe: true,
      // een poort waar het personeel door kan (een lichte wens: zie staffLocked)
      gate: !region || !w.staffLocked(region.id),
    };
    // een roofdier in hetzelfde verblijf: daar is dit dier bang voor
    const hunter = region && w.wantsSafe() ? this.hunterNear(w) : null;
    this.scaredOf = hunter?.species ?? null;
    result.safe = !hunter;
    if (region && this.tameIn(w, region.id)) {
      // in de kinderboerderij wonen de boerderijdieren door elkaar: een stukje eigen grond, een slaapplek en wat gezelschap is genoeg
      const own = TERRAINS.indexOf(info.terrain);
      this.mainOk = region.tiles.filter(i => w.grid.terrain[i] === own).length >= MIX_TILES;
      this.lacking = [];
      this.missing = this.mainOk ? null : info.terrain;
      this.mixOnly = false;
      result.terrain = this.mainOk;
      this.lonely = Math.max(0, 2 - w.animals.filter(a => w.grid.regionOf[a.tile] === region.id).length);
      result.friend = this.lonely === 0;
      // een schoon hok, en zelf niet helemaal stoffig (dan wil het dier gewassen worden met de slang)
      result.clean = w.poopsIn(region.id) <= MAX_POOPS_CLEAN && !dusty(this.dust);
      result.bed = this.checkBed(w, region.id, true);
      // in de kinderboerderij is één ding uit het lijstje genoeg
      result.fun = this.checkFun(w, region, true);
    } else if (region) {
      const tilesOf = (kind: Terrain): number => {
        const k = TERRAINS.indexOf(kind);
        return region.tiles.filter(i => w.grid.terrain[i] === k).length;
      };
      // de mix: een paar tegels van elke extra soort (in een heel klein verblijf alleen de eerste); van wat
      // overblijft is minstens de helft de eigen grond
      const extras = (ALSO[this.species] ?? []).slice(0, Math.max(1, Math.floor((region.tiles.length - 1) / MIX_TILES)));
      this.mainOk = tilesOf(info.terrain) >= Math.max(1, Math.ceil((region.tiles.length - extras.length * MIX_TILES) / 2));
      // een zeedier wil een echt aquarium: een bak van glas die helemaal vol water staat (anders is het water laag)
      if (this.aquatic && !w.inTank(this.tile)) this.mainOk = false;
      this.lacking = extras.filter(kind => tilesOf(kind) < MIX_TILES);
      this.missing = !this.mainOk ? info.terrain : this.lacking[0] ?? null;
      this.mixOnly = this.mainOk && this.lacking.length > 0;
      result.terrain = this.mainOk && !this.lacking.length;
      // groepsdieren willen met meer bij elkaar zijn (een vriendje van een andere soort telt mee); grote dieren willen een groot verblijf
      const friends = palsOf(this.species);
      this.lonely = Math.max(0, herdOf(this.species) - w.animals.filter(a => (a.species === this.species || friends.includes(a.species)) && w.grid.regionOf[a.tile] === region.id).length);
      result.friend = this.lonely === 0;
      // (alle grote dieren in het verblijf samen: drie olifanten willen drie keer zoveel ruimte als een)
      result.space = !SPACE[this.species] || region.tiles.length >= spaceNeed(w.animals.filter(a => w.grid.regionOf[a.tile] === region.id));
      // een zeedier wil ook schoon water in zijn bak
      result.clean = w.poopsIn(region.id) <= MAX_POOPS_CLEAN && !(this.aquatic && murkyWater(w.murkIn(region.id))) && !dusty(this.dust);
      result.bed = this.checkBed(w, region.id, false);
      result.fun = this.checkFun(w, region, false);
    }
    if (region) {
      // warmte of kou: een lamp of een blok ijs in het verblijf
      const need = CLIMATE[this.species];
      result.climate = !need || !w.wantsClimate() || w.toys.some(t => t.kind === need && w.grid.regionOf[tileIndex(t.x, t.y)] === region.id);
      // een zeedier wil een waterfilter in zijn bak: dan blijft het water langer schoon
      result.water = !this.aquatic || !w.wantsWater() || w.toys.some(t => t.kind === 'filter' && w.grid.regionOf[tileIndex(t.x, t.y)] === region.id);
    }
    // bomen, planten en stenen: van elk niet te weinig en niet te veel (in de kinderboerderij hoeft het niet)
    this.wildAsk = null;
    if (region && w.wantsWild() && !this.tameIn(w, region.id)) {
      const have = w.wildIn(region), want = wildRange(this.species, have.land);
      // een verblijf met alleen water: daar kan niets staan, dus daar vraagt geen dier erom
      if (want && have.land) {
        // alleen de lieveling telt voor genoeg; alles van die soort samen telt voor te veel
        const favs = wildFav(this.species, w.wildDone());
        for (const kind of WILD_KINDS) {
          if (this.wildAsk) break;
          const group: PropGroup = kind === 'stone' ? 'stone' : 'green', [min, max] = want[kind], fav = favs[kind], mine = have.by[fav] ?? 0;
          if (mine < min) this.wildAsk = { kind, group, prop: fav, more: true, by: min - mine };
          else if (have[kind] > max) {
            // wat er het best af kan: waar het meest van staat en wat niet de lieveling is
            let spare: PropKind = fav, most = 0;
            for (const k of PROPS) if (PROP[k].wild === kind && k !== fav && (have.by[k] ?? 0) > most) [spare, most] = [k, have.by[k]!];
            this.wildAsk = { kind, group, prop: spare, more: false, by: have[kind] - max };
          }
        }
        result.wild = !this.wildAsk;
      }
    }
    // wat het dier vandaag het belangrijkst vindt, laat het als eerste zien (elke dag en bij elk dier anders)
    const day = w.wishDay();
    if (day !== this.wishesDay) {
      this.wishesDay = day;
      this.wishes = wishOrder(this.seed, day);
    }
    this.unmet = this.wishes.find(k => !result[k]) ?? null;
    this.happy = this.unmet === null;
    return result;
  }

  /**
   * Staat er een goede slaapplek met genoeg plekjes voor iedereen die erop slaapt (zie beds.ts: een groot dier neemt
   * twee plekjes, een jong de helft)? Zet ook `bedShort` (hoeveel slaapplekken er nog bij moeten) en `bedFull` (er
   * staat er wel een, maar hij is te vol). `tame`: in de kinderboerderij is elke slaapplek goed en slapen alle
   * boerderijdieren door elkaar.
   */
  private checkBed(w: AnimalWorld, regionId: number, tame: boolean): boolean {
    const own = SPECIES[this.species].bed, here = (tile: number): boolean => w.grid.regionOf[tile] === regionId;
    const beds = w.beds.filter(b => (tame || b.kind === own) && here(tileIndex(b.x, b.y))).map(b => b.kind);
    const sleepers = w.animals.filter(a => !a.escaped && here(a.tile) && (tame ? PETTABLE.includes(a.species) : SPECIES[a.species].bed === own));
    this.bedShort = bedsShort(sleepers, beds, own);
    this.bedFull = beds.length > 0 && this.bedShort > 0;
    return beds.length > 0 && this.bedShort === 0;
  }

  /**
   * Naar een vrij plekje op een slaapplek in dit verblijf lopen en daar `seconds` tellen `clip` doen: slapen, of zitten
   * of liggen als het regent. Ligt het dier al op zo'n plekje, dan blijft het daar. Zo liggen dieren naast elkaar in
   * plaats van op elkaar (de plekjes staan in beds.ts). `any`: elke slaapplek is goed (schuilen, de kinderboerderij),
   * anders alleen de eigen soort; de eigen soort en de dichtstbijzijnde gaan voor. `blocked`: tegels waar het dier niet
   * overheen loopt. Lukt het niet (geen slaapplek, alles bezet, geen weg), dan false.
   */
  private goToBed(w: AnimalWorld, regionId: number, clip: string, seconds: number, any: boolean, blocked?: (i: number) => boolean): boolean {
    const own = SPECIES[this.species].bed;
    const far = (b: Bed): number => Math.hypot(b.x + 0.5 - this.gx, b.y + 0.5 - this.gy);
    const beds = w.beds
      .filter(b => (any || b.kind === own) && w.grid.regionOf[tileIndex(b.x, b.y)] === regionId)
      .sort((p, q) => Number(q.kind === own) - Number(p.kind === own) || far(p) - far(q));
    if (!beds.length) return false;
    for (const b of beds)
      for (const s of bedSlots(b.kind)) {
        const [gx, gy] = slotAt(b.x, b.y, b.rot ?? 0, s);
        if (Math.hypot(gx - this.gx, gy - this.gy) > 0.05) continue;
        // ligt er al: blijven liggen
        this.lift = s.lift;
        this.rest(clip, seconds);
        return true;
      }
    // waar de andere dieren in dit verblijf nu zijn, en het plekje waar ze naartoe lopen om te gaan liggen
    const taken: [number, number][] = [], others = w.animals.filter(o => o !== this && !o.escaped && w.grid.regionOf[o.tile] === regionId);
    for (const o of others) {
      taken.push([o.gx, o.gy]);
      const s = o.napBed && o.napFor > 0 && o.napSlot >= 0 ? bedSlots(o.napBed.kind)[o.napSlot] : undefined;
      if (o.napBed && s) {
        const [gx, gy] = slotAt(o.napBed.x, o.napBed.y, o.napBed.rot ?? 0, s);
        taken.push([gx, gy]);
      }
    }
    const block = blocked ?? ((i: number): boolean => w.troughs.some(t => !t.hang && tileIndex(t.x, t.y) === i) || this.dry(w, i));
    for (const b of beds) {
      // een volle slaapplek: dan slaapt het dier ernaast (zo zie je dat er een slaapplek bij moet)
      if (this.bedUsed(b, others) + sleepSize(this.species, this.young) > bedRoom(b.kind) + 1e-9) continue;
      const k = freeSlot(b.x, b.y, b.rot ?? 0, b.kind, taken);
      const route = k < 0 ? null : w.grid.path(this.tile, tileIndex(b.x, b.y), block);
      if (!route) continue;
      [this.spotX, this.spotY] = slotAt(b.x, b.y, b.rot ?? 0, bedSlots(b.kind)[k]);
      this.startWalk(route);
      this.napFor = seconds;
      this.napBed = b;
      this.napSlot = k;
      this.napClip = clip;
      return true;
    }
    return false;
  }

  /**
   * Hoeveel plekjes van deze slaapplek al bezet zijn (zie beds.ts): door dieren die op een plekje liggen, zitten of
   * staan (wie er alleen overheen loopt niet), en door dieren die er nu naartoe lopen om te gaan liggen.
   */
  private bedUsed(bed: Bed, others: readonly Animal[]): number {
    const spots = bedSlots(bed.kind).map(s => slotAt(bed.x, bed.y, bed.rot ?? 0, s));
    let used = 0;
    for (const o of others) {
      const coming = o.napBed === bed && o.napFor > 0 && o.napSlot >= 0;
      const there = o.state !== 'walk' && spots.some(([gx, gy]) => Math.hypot(gx - o.gx, gy - o.gy) < SLOT_TAKEN);
      if (coming || there) used += sleepSize(o.species, o.young);
    }
    return used;
  }

  /** Aangekomen op zijn plekje van de slaapplek: precies daar, op de goede hoogte, en rustig de goede kant op draaien. */
  private lieOnSlot(bed: Bed, k: number): void {
    const s = bedSlots(bed.kind)[k];
    if (!s) return;
    const [gx, gy, heading] = slotAt(bed.x, bed.y, bed.rot ?? 0, s);
    this.gx = gx;
    this.gy = gy;
    this.lift = s.lift;
    // (elk dier net iets anders, zodat ze niet als soldaatjes naast elkaar liggen)
    this.faceTo = heading + this.ox * 0.7;
  }

  /**
   * 's Nachts: naar het eigen plekje op de slaapplek en daar slapen. Is alles vol, dan naast de slaapplek. Lukt dat
   * niet (er is geen slaapplek), dan false: dan slaapt het waar het is.
   */
  private bedtime(w: AnimalWorld, regionId: number): boolean {
    const tame = this.tameIn(w, regionId), seconds = 5 + Math.random() * 4;
    return this.goToBed(w, regionId, 'Sleep', seconds, tame) || this.besideBed(w, regionId, seconds, tame);
  }

  /**
   * Alle slaapplekken zijn vol: dan gaat het dier op een tegel naast de dichtstbijzijnde liggen slapen. Zo zie je dat
   * er een slaapplek bij moet. Ligt het daar al, dan blijft het liggen. Lukt het niet, dan false.
   */
  private besideBed(w: AnimalWorld, regionId: number, seconds: number, any: boolean): boolean {
    const own = SPECIES[this.species].bed;
    const beds = w.beds.filter(b => (any || b.kind === own) && w.grid.regionOf[tileIndex(b.x, b.y)] === regionId);
    if (!beds.length) return false;
    const onBed = new Set(w.beds.map(b => tileIndex(b.x, b.y)));
    const block = (i: number): boolean => onBed.has(i) || w.troughs.some(t => !t.hang && tileIndex(t.x, t.y) === i) || this.dry(w, i);
    // (niet in een boom of rots van de natuur gaan liggen)
    const near = new Set(beds.flatMap(b => w.grid.neighbors(tileIndex(b.x, b.y))).filter(i => w.grid.regionOf[i] === regionId && !block(i) && !w.solidAt(i)));
    if (near.has(this.tile)) {
      this.rest('Sleep', seconds);
      return true;
    }
    let best: number[] | null = null;
    for (const i of near) {
      const route = w.grid.path(this.tile, i, block);
      if (route && (!best || route.length < best.length)) best = route;
    }
    if (!best) return false;
    this.startWalk(best);
    this.napFor = seconds;
    this.napClip = 'Sleep';
    return true;
  }

  /**
   * Staat er genoeg speelgoed uit het lijstje van deze soort in het verblijf? Hoeveel verschillende dingen dat zijn,
   * hangt af van de grootte van het verblijf, de grootte van de groep en hoeveel er al te koop is (zie toyNeed).
   * `tame`: in de kinderboerderij is één ding genoeg.
   */
  private checkFun(w: AnimalWorld, region: { id: number; tiles: number[] }, tame: boolean): boolean {
    this.funAsk = null;
    this.funShort = this.funNeed = 0;
    this.funGot = [];
    if (!w.wantsFun()) return true;
    const have: string[] = [];
    for (const t of w.toys) if (w.grid.regionOf[tileIndex(t.x, t.y)] === region.id) have.push(t.kind);
    let group = 0;
    for (const a of w.animals) if (a.species === this.species && !a.escaped && w.grid.regionOf[a.tile] === region.id) group++;
    const gap = toyGap(this.species, w.levelsDone(), region.tiles.length, group, have);
    const need = tame ? Math.min(1, gap.need) : gap.need, short = Math.max(0, need - gap.got.length);
    this.funNeed = need;
    this.funGot = gap.got;
    this.funShort = short;
    this.funAsk = short ? gap.missing[0] ?? null : null;
    return short === 0;
  }

  /** Een boerderijdier in een kinderboerderij: extra tam, en tevreden met minder. */
  private tameIn(w: AnimalWorld, regionId: number): boolean {
    return PETTABLE.includes(this.species) && w.pettingPen(regionId);
  }

  /** Doet dit dier iets met dit ding? Een zeedier niet met dingen voor op het land. */
  private uses(toy: Toy): boolean {
    // met het waterfilter speelt niemand: dat is een machine
    return toy.kind !== 'filter' && (!this.aquatic || !LAND_TOYS.includes(toy.kind));
  }

  /** De tegels vanwaar het dier met dit ding speelt: ernaast, erbovenop (heuvel, rotsen, klimrek) of voor de ingang (tunnel). */
  private toySpots(w: AnimalWorld, toy: Toy, regionId: number, blocked: (i: number) => boolean): number[] {
    const ti = tileIndex(toy.x, toy.y);
    if (toy.kind === 'frame') {
      // het klimrek: naar de tegel voor de ladder, als daar plek is (anders klimt het dier er van onderen in)
      const base = ((toy.rot ?? 0) * Math.PI) / 2, dx = Math.round(Math.sin(base)), dy = Math.round(Math.cos(base));
      const foot = w.grid.inBounds(toy.x + dx, toy.y + dy) ? tileIndex(toy.x + dx, toy.y + dy) : -1;
      if (foot >= 0 && w.grid.regionOf[ti] === regionId && w.grid.regionOf[foot] === regionId && w.grid.canStep(toy.x, toy.y, dx, dy) && !blocked(foot)) return [foot];
    }
    if (TOY_LIFT[toy.kind as ToyKind] !== undefined) return w.grid.regionOf[ti] === regionId && !this.dry(w, ti) ? [ti] : [];
    const near = w.grid.neighbors(ti).filter(i => !blocked(i) && w.grid.regionOf[i] === regionId);
    // de tunnel ligt langs x; onder de kruipboog door en op de bandenschommel gaat het juist dwars daarop (langs z)
    const along = toy.kind === 'tunnel' ? 1 : toy.kind === 'logarch' || toy.kind === 'tyreswing' ? 0 : -1;
    if (along < 0) return near;
    const down = (toy.rot ?? 0) % 2 === along;
    const inLine = near.filter(i => (down ? tileXY(i)[0] === toy.x : tileXY(i)[1] === toy.y));
    // op de schommel springen kan desnoods ook van opzij
    return inLine.length || toy.kind !== 'tyreswing' ? inLine : near;
  }

  /** Naar dit ding toe lopen (of rennen) om ermee te spelen. Lukt dat? */
  private goPlay(w: AnimalWorld, toy: Toy, regionId: number, blocked: (i: number) => boolean, run: boolean): boolean {
    const spots = this.toySpots(w, toy, regionId, blocked);
    let best: number[] | null = null;
    if (run) {
      // wie geroepen wordt, neemt de kortste weg
      for (const i of spots) {
        const route = w.grid.path(this.tile, i, blocked);
        if (route && (!best || route.length < best.length)) best = route;
      }
    } else if (spots.length) best = w.grid.path(this.tile, spots[Math.floor(Math.random() * spots.length)], blocked);
    if (!best) return false;
    this.drop();
    this.playAt = toy;
    this.slope = toy.kind === 'hill' || toy.kind === 'rocks' ? toy : null;
    if (best.length > 1) {
      this.startWalk(best);
      if (run) {
        this.fast = true;
        this.play('Run', this.young ? 2 : 1.5);
      }
    } else this.startPlay(w);
    return true;
  }

  /**
   * Spelen met speelgoed dat zelf beweegt: wippen op de wipplank, de klimpaal op, schommelen op de band (of hem een
   * duw geven), stootjes tegen de slingerbal en onder de kruipboog door. Geeft terug of dit zulk speelgoed is.
   */
  private playMoving(w: AnimalWorld, toy: Toy): boolean {
    const kind = toy.kind as ToyKind, cx = toy.x + 0.5, cy = toy.y + 0.5, base = ((toy.rot ?? 0) * Math.PI) / 2;
    const tall = this.info.height * MODEL_SCALE, long = this.info.length * MODEL_SCALE;
    // langs deze lijn van het ding kijken: heen of terug, wat het dichtst bij is
    const facing = (line: number): number => (Math.cos(this.heading - line) >= 0 ? line : line + Math.PI);
    if (kind === 'rocker') {
      // de wipplank: erop gaan staan, in de lengte van de plank, en heen en weer wippen
      this.gx = cx;
      this.gy = cy;
      this.lift = TOY_LIFT.rocker ?? 0;
      this.heading = facing(base + Math.PI / 2);
      w.playWith(toy, ROCK_SECONDS, this.heading);
      this.doTrick('rock', ROCK_SECONDS, 'Idle');
      this.perched = true;
      return true;
    }
    if (kind === 'pole') {
      // de klimpaal: omhoog klimmen en boven op de vlonder rondkijken
      this.gx = cx;
      this.gy = cy;
      this.climbTop = TOY_LIFT.pole ?? 1;
      w.playWith(toy, CLIMB_SECONDS + 2.5);
      this.doTrick('climb', CLIMB_SECONDS, 'Walk');
      this.encore = Math.random() < 0.6 ? 'survey' : 'peek';
      this.perched = true;
      return true;
    }
    if (kind === 'frame') {
      // het klimrek: de ladder op (een vogel fladdert omhoog) en boven op de vlonder rondkijken; het touw slingert mee
      const far = Math.hypot(cx - this.gx, cy - this.gy);
      if (far > 0.2) this.heading = Math.atan2(cx - this.gx, cy - this.gy);
      this.dash = { fx: this.gx, fy: this.gy, tx: cx, ty: cy, seconds: CLIMB_SECONDS };
      this.climbTop = TOY_LIFT.frame ?? 0.8;
      w.playWith(toy, CLIMB_SECONDS + 3);
      this.doTrick('climb', CLIMB_SECONDS, 'Walk');
      this.encore = Math.random() < 0.6 ? 'survey' : 'peek';
      this.perched = true;
      return true;
    }
    if (kind !== 'tyreswing' && kind !== 'tetherball' && kind !== 'logarch') return false;
    const to = Math.atan2(cx - this.gx, cy - this.gy);
    this.heading = to;
    if (kind === 'tetherball') {
      // de slingerbal: een stootje, kijken hoe de bal om de paal draait, en nog een keer
      this.punch(w, toy, TETHER, 0.56, 0.26, 0);
      return true;
    }
    // de schommel en de boog hebben een richting (langs z): staat het dier er recht voor of recht achter?
    const inLine = Math.abs(Math.cos(to - base)) > 0.8, face = facing(base);
    if (kind === 'tyreswing') {
      if (tall <= 0.9 && long <= 1) {
        // klein genoeg: met een sprongetje op de band, en schommelen
        this.heading = face;
        this.dash = { fx: this.gx, fy: this.gy, tx: cx, ty: cy, seconds: SWING.hop };
        this.lift = SWING.seat;
        w.playWith(toy, SWING_SECONDS, face);
        this.doTrick('swing', SWING_SECONDS, 'Sit');
        this.perched = true;
      } else if (inLine) {
        // te groot om erop te zitten: de band een paar duwtjes geven
        this.heading = face;
        this.punch(w, toy, PUSH, 0.42, 0.14, 3);
      } else {
        w.playWith(toy, 2.5, undefined, -1);
        this.show('sniff');
      }
      return true;
    }
    // de kruipboog: eronderdoor naar de tegel aan de andere kant; wie te hoog is of er niet door kan, snuffelt alleen aan de slierten
    const dx = Math.round(Math.sin(face)), dy = Math.round(Math.cos(face)), far = tileIndex(toy.x + dx, toy.y + dy);
    if (!inLine || tall > 1.33 || !w.grid.canStep(toy.x, toy.y, dx, dy) || w.grid.regionOf[far] !== w.grid.regionOf[this.tile] || isTroughTile(w, far) || this.dry(w, far)) {
      w.playWith(toy, 2.5, undefined, -1);
      this.show('sniff');
      return true;
    }
    this.heading = face;
    this.dash = { fx: this.gx, fy: this.gy, tx: cx + dx, ty: cy + dy, seconds: UNDER.seconds, down: dx === 0 };
    w.playWith(toy, UNDER.seconds + 2.5, face);
    this.doTrick('under', UNDER.seconds, 'Walk');
    return true;
  }

  /**
   * Naast iets wat hangt gaan staan en er een paar keer met de neus tegenaan stoten. `gap`: zo ver blijft de neus van
   * het midden van het ding, `lunge`: zo ver haalt het dier uit, `after`: zo lang zwaait het ding daarna nog uit.
   */
  private punch(w: AnimalWorld, toy: Toy, beat: Beat, gap: number, lunge: number, after: number): void {
    const dist = Math.hypot(toy.x + 0.5 - this.gx, toy.y + 0.5 - this.gy), front = (this.info.length - this.info.back) * MODEL_SCALE;
    const seconds = beat.first + beat.every * beat.hits;
    this.hit = { first: beat.first, every: beat.every, hits: beat.hits, seconds, back: clamp(dist - front - gap, -0.4, 0.4), lunge };
    w.playWith(toy, seconds + after, this.heading, 1);
    this.doTrick('punch', seconds, 'Play');
  }

  /** Bij het speelgoed aangekomen: ernaar kijken en spelen; het ding beweegt mee. */
  private startPlay(w: AnimalWorld): void {
    const toy = this.playAt;
    this.playAt = null;
    if (!toy) return;
    const kind = toy.kind as ToyKind, cx = toy.x + 0.5, cy = toy.y + 0.5;
    if (this.playMoving(w, toy)) return;
    const up = TOY_LIFT[kind];
    if (up !== undefined) {
      // boven op de heuvel, de rotsen of het klimrek: rondkijken, zich lang maken of even zitten
      this.gx = cx;
      this.gy = cy;
      this.lift = up;
      // het gras op de heuvel wuift na, de bovenste kei wiebelt
      w.playWith(toy, 3.2);
      const p = Math.random();
      if (p < 0.45) this.show('survey');
      else if (p < 0.7) this.show('peek');
      else this.rest('Sit', 4 + Math.random() * 3);
      this.perched = true;
      return;
    }
    this.heading = Math.atan2(cx - this.gx, cy - this.gy);
    if (kind === 'tunnel') {
      // de tunnel ligt van links naar rechts, of gedraaid van boven naar beneden; een groot dier past er niet in en snuffelt er alleen aan
      const down = (toy.rot ?? 0) % 2 === 1;
      const side = down
        ? Math.floor(this.gx) !== toy.x ? 0 : Math.sign(toy.y - Math.floor(this.gy))
        : Math.floor(this.gy) !== toy.y ? 0 : Math.sign(toy.x - Math.floor(this.gx));
      if (!side || this.info.height * MODEL_SCALE > 0.8 || this.info.length * MODEL_SCALE > 1.3) return this.show('sniff');
      const dx = down ? 0 : side, dy = down ? side : 0;
      this.heading = Math.atan2(dx, dy);
      const far = tileIndex(toy.x + dx, toy.y + dy);
      const free = w.grid.canStep(toy.x, toy.y, dx, dy) && w.grid.regionOf[far] === w.grid.regionOf[this.tile] && !isTroughTile(w, far) && !this.dry(w, far);
      // de planken rammelen als het dier erdoor rent (en een beetje als het er alleen in kijkt)
      w.playWith(toy, free ? 3.2 : 2.4, undefined, free ? 1 : 0);
      if (!free) return this.doTrick('peekin', 2.2, 'Walk');
      this.dash = { fx: this.gx, fy: this.gy, tx: cx + dx, ty: cy + dy, seconds: 2, down };
      return this.doTrick('tunnel', 2, 'Run');
    }
    if (TOY_DRINK.includes(kind)) {
      // drinken uit de vijver of onder de waterval; van de waterval wordt het dier nat en schudt het zich droog
      w.splash(cx, cy);
      w.playWith(toy, 3);
      this.trick = null;
      this.state = 'emote';
      this.timeLeft = 3 + Math.random();
      this.route = [];
      this.play('Eat');
      this.drinkAt = toy;
      if (kind === 'fall') this.encore = 'shake';
      return;
    }
    if (kind === 'lamp' || kind === 'icebox') {
      // lekker bij de warmte of de kou gaan liggen
      if (CLIMATE[this.species] === kind) w.heart(this.gx, this.gy, this.top);
      // de lamp wiegt en gloeit, boven het ijsblok stijgen wolkjes kou op, zolang het dier erbij ligt
      const seconds = 7 + Math.random() * 4;
      w.playWith(toy, seconds);
      return this.rest('Lie', seconds);
    }
    if (toy.kind === 'hoop') {
      // de hoepel: erdoorheen springen naar de tegel aan de andere kant (als die vrij is)
      const tx = toy.x + 0.5 + (toy.x + 0.5 - this.gx), ty = toy.y + 0.5 + (toy.y + 0.5 - this.gy);
      const far = tileIndex(Math.floor(tx), Math.floor(ty));
      const free = w.grid.inBounds(Math.floor(tx), Math.floor(ty)) && w.grid.regionOf[far] === w.grid.regionOf[this.tile] && !isTroughTile(w, far) && !this.dry(w, far);
      this.leap = { fx: this.gx, fy: this.gy, tx: free ? tx : this.gx, ty: free ? ty : this.gy, top: 1.25 - this.top * 0.5, seconds: 1.5 };
      w.playWith(toy, 1.7, this.heading);
      w.splash(this.gx, this.gy);
      return this.doTrick('leap', 1.5, 'Play');
    }
    if (toy.loose?.length) {
      // een bal of een stam ligt los: het dier duwt er met zijn neus tegen, het ding rolt weg en het dier gaat erachteraan
      const log = !!toy.loose[0].line;
      w.playWith(toy, 3);
      this.fetch = { toy, i: 0, kicks: log ? 3 : 4 + Math.floor(Math.random() * 2), wait: 0.25, bump: 0, stuck: 0 };
      return this.doTrick('fetch', log ? 10 : 14, 'Play');
    }
    const seconds = 4 + Math.random() * 2;
    w.playWith(toy, seconds);
    this.emote('Play', seconds);
  }

  /** Mag het dier hier los lopen (niet van tegel naar tegel)? In het eigen verblijf, niet waar een voerbak, boom of rots staat, en een zeedier alleen in het water. */
  private roomAt(w: AnimalWorld, x: number, y: number, regionId: number): boolean {
    if (!w.grid.inBounds(x, y)) return false;
    const i = tileIndex(x, y);
    if (w.grid.regionOf[i] !== regionId || w.solidAt(i) || this.dry(w, i)) return false;
    for (const t of w.troughs) if (!t.hang && t.x === x && t.y === y) return false;
    return true;
  }

  /**
   * Een los stapje, recht op het doel af. Eerst opzij en dan vooruit: zo schuift het dier langs een hek of een bak
   * in plaats van erdoorheen te gaan. Geeft terug of het dier echt opschoot.
   */
  private stepFree(w: AnimalWorld, mx: number, my: number): boolean {
    const x = Math.floor(this.gx), y = Math.floor(this.gy), regionId = w.grid.regionOf[tileIndex(x, y)];
    let gain = 0;
    // een klein stukje van de rand af blijven, zodat het dier niet met zijn neus in het hek staat
    const nx = Math.floor(this.gx + mx + Math.sign(mx) * 0.2);
    if (mx && (nx === x || (w.grid.canStep(x, y, nx - x, 0) && this.roomAt(w, nx, y, regionId)))) {
      this.gx += mx;
      gain += Math.abs(mx);
    }
    const cx = Math.floor(this.gx), ny = Math.floor(this.gy + my + Math.sign(my) * 0.2);
    if (my && (ny === y || (w.grid.canStep(cx, y, 0, ny - y) && this.roomAt(w, cx, ny, regionId)))) {
      this.gy += my;
      gain += Math.abs(my);
    }
    return gain > 0.3 * (Math.abs(mx) + Math.abs(my));
  }

  /**
   * Spelen met een bal of een stam: ernaartoe rennen, een duwtje geven met de neus, kijken hoe het ding wegrolt,
   * en er weer achteraan. Bij twee ballen is daarna de andere aan de beurt.
   */
  private chase(dt: number, w: AnimalWorld): void {
    const f = this.fetch!, p = f.toy.loose?.[f.i];
    if (!p) {
      this.timeLeft = 0;
      return;
    }
    f.wait -= dt;
    f.bump = Math.max(0, f.bump - dt);
    const dx = f.toy.x + 0.5 + p.ox - this.gx, dy = f.toy.y + 0.5 + p.oy - this.gy, dist = Math.hypot(dx, dy);
    if (dist > 0.05) this.turnTo(Math.atan2(dx, dy), dt);
    // even kijken hoe het rolt (een stam komt vanzelf weer terug)
    if (f.wait > 0 || !f.kicks) return this.play('Play');
    const reach = clamp((this.info.length - this.info.back) * MODEL_SCALE, 0.2, 0.6) + p.r + 0.05;
    if (dist <= reach) {
      if (!w.nudgeToy(f.toy, f.i, this.gx, this.gy)) {
        this.timeLeft = 0;
        return;
      }
      f.kicks--;
      f.bump = 0.3;
      f.wait = p.line ? 1.9 : 0.5;
      f.stuck = 0;
      f.i = (f.i + 1) % f.toy.loose!.length;
      // na het laatste duwtje kijkt het dier het ding nog even na
      if (!f.kicks) this.timeLeft = Math.min(this.timeLeft, 1.6);
      return;
    }
    const speed = (this.young ? 0.72 : 0.92) * MODEL_SCALE * 2.3 * PACE[this.nature];
    const step = Math.min(speed * dt, 0.3, dist - reach * 0.9);
    if (this.stepFree(w, (dx / dist) * step, (dy / dist) * step)) {
      f.stuck = 0;
      this.play('Run', this.young ? 2 : 1.5);
    } else {
      // het ding ligt waar het dier niet bij kan: even wachten, en dan is het spelen voorbij
      f.stuck += dt;
      this.play('Play');
      if (f.stuck > 1.5) this.timeLeft = 0;
    }
  }

  /** Een zeedier kan niet over het droge: die tegels telt het als versperd. */
  private dry(w: AnimalWorld, tile: number): boolean {
    return this.aquatic && !wet(w, tile);
  }

  /** Iemand tikt op het speelgoed: het dier komt eraan en gaat ermee spelen. Lukt dat (is er een weg)? */
  comePlay(w: AnimalWorld, toy: Toy): boolean {
    if (this.sick || this.escaped || this.trick || this.anim === 'Sleep' || this.scaredOf || !this.uses(toy)) return false;
    const blocked = (i: number): boolean => isTroughTile(w, i) || this.dry(w, i);
    return this.goPlay(w, toy, w.grid.regionOf[this.tile], blocked, true);
  }

  /** Het eigen verblijf, als het dier nu iets nieuws kan gaan doen (niet bezig, ziek, ontsnapt of in slaap). */
  private freePen(w: AnimalWorld): { id: number; tiles: number[] } | null {
    if (this.sick || this.escaped || this.sleeping || this.busy || this.scaredOf) return null;
    const [x, y] = tileXY(this.tile);
    return w.grid.enclosureAt(x, y);
  }

  /** Loopt naar dit punt in het eigen verblijf en rolt daar (in een regenplas). Lukt dat? */
  rollAt(w: AnimalWorld, gx: number, gy: number): boolean {
    const region = this.aquatic ? null : this.freePen(w);
    return !!region && this.goRoll(w, region.id, gx, gy, i => isTroughTile(w, i));
  }

  private goRoll(w: AnimalWorld, regionId: number, gx: number, gy: number, blocked: (i: number) => boolean): boolean {
    const x = Math.floor(gx), y = Math.floor(gy);
    if (!w.grid.inBounds(x, y) || w.grid.regionOf[tileIndex(x, y)] !== regionId) return false;
    const route = w.grid.path(this.tile, tileIndex(x, y), blocked);
    if (!route) return false;
    this.drop();
    this.startWalk(route);
    this.goal = 'roll';
    this.spotX = gx;
    this.spotY = gy;
    return true;
  }

  /**
   * Loopt naar de tegel in het eigen verblijf die het dichtst bij dit punt ligt (een gast bij het hek, of in de
   * kinderboerderij), draait ernaartoe en begroet de gast. Lukt dat?
   */
  comeTo(w: AnimalWorld, gx: number, gy: number): boolean {
    const region = this.aquatic ? null : this.freePen(w);
    return !!region && this.goNear(w, region.tiles, gx, gy, i => isTroughTile(w, i));
  }

  /** De vrije tegel van het verblijf die het dichtst bij dit punt ligt (-1: geen). */
  private nearest(tiles: number[], gx: number, gy: number, blocked: (i: number) => boolean, onto = false, room = 0): number {
    // niet boven op de gast gaan staan (in de kinderboerderij loopt die in het verblijf); `onto`: de tegel van het punt
    // zelf mag wel (bij het spelen: daar ligt de bal). `room`: zo ver blijft het dier minstens van het punt af (een
    // groot dier komt de speler in de loopstand niet tot in zijn gezicht); kan dat nergens, dan gewoon zo dichtbij als kan
    const at = tileIndex(Math.floor(gx), Math.floor(gy));
    let best = -1, bestD = Infinity;
    for (const i of tiles) {
      if ((i === at && !onto) || blocked(i)) continue;
      const [x, y] = tileXY(i);
      const d = Math.hypot(x + 0.5 - gx, y + 0.5 - gy);
      if (d < bestD && d >= room) {
        bestD = d;
        best = i;
      }
    }
    return best < 0 && room > 0 ? this.nearest(tiles, gx, gy, blocked, onto) : best;
  }

  /**
   * Naar de tegel het dichtst bij dit punt lopen. `goal`: wat het dier daar doet. `most`: hooguit zoveel tegels ver;
   * is het verder, dan loopt het dier een eind die kant op en draaft het (anders is de gast al weg).
   */
  private goNear(w: AnimalWorld, tiles: number[], gx: number, gy: number, blocked: (i: number) => boolean, goal: 'come' | 'look' | 'show' | 'beg' | 'play' = 'come', most = 0, onto = false, room = 0): boolean {
    const best = this.nearest(tiles, gx, gy, blocked, onto, room);
    const route = best < 0 ? null : w.grid.path(this.tile, best, blocked);
    if (!route) return false;
    this.drop();
    this.startWalk(most && route.length > most ? route.slice(0, most) : route);
    if (most && route.length > 3) {
      this.fast = true;
      this.play('Run', this.young ? 2 : 1.5);
    }
    this.goal = goal;
    this.spotX = gx;
    this.spotY = gy;
    return true;
  }

  /**
   * Naar een boom, plant of steen in het eigen verblijf lopen en er iets mee doen. Bij iets kleins gaat het dier op
   * die tegel staan; om een boom of rots (een hele tegel) gaat het ernaast staan. Geeft terug of het dier op weg ging.
   */
  private goWild(w: AnimalWorld, spot: WildSpot, regionId: number, blocked: (i: number) => boolean): boolean {
    const at = tileIndex(Math.floor(spot.gx), Math.floor(spot.gy));
    const tiles = (spot.solid ? w.grid.neighbors(at) : [at]).filter(i => !blocked(i) && w.grid.regionOf[i] === regionId);
    const goal = tiles[Math.floor(Math.random() * tiles.length)];
    const route = goal === undefined ? null : w.grid.path(this.tile, goal, blocked);
    if (!route) return false;
    this.drop();
    this.startWalk(route);
    this.goal = spot.kind === 'tree' ? 'rub' : spot.kind === 'plant' ? 'nibble' : 'gaze';
    this.spotX = spot.gx;
    this.spotY = spot.gy;
    return true;
  }

  /**
   * Er staan gasten bij het hek, of er loopt een kind in de kinderboerderij: het dier loopt ernaartoe en kijkt, laat
   * zijn kunstje zien of bedelt om voer. Niet elk dier en niet steeds: per verblijf is er om de zoveel tellen één
   * aan de beurt (`showTurn`). Geeft terug of het dier iets ging doen.
   */
  private heedGuests(w: AnimalWorld, region: { id: number; tiles: number[] }, tame: boolean, blocked: (i: number) => boolean): boolean {
    const crowd = w.watchers(region.id);
    if (!crowd.length) return false;
    if (tame) {
      // in de kinderboerderij: naar de gast toe die het dichtst bij staat, en met de neus naar zijn hand
      let who: Watcher | null = null, near = 3.5;
      for (const g of crowd) {
        const d = Math.hypot(g.gx - this.gx, g.gy - this.gy);
        if (g.inside && d < near) {
          near = d;
          who = g;
        }
      }
      if (who && Math.random() < 0.5) {
        // niet met zijn allen tegelijk: twee dieren bij één gast is genoeg
        let there = 0;
        for (const a of w.animals) if (a !== this && Math.abs(a.gx - who.gx) < 1.3 && Math.abs(a.gy - who.gy) < 1.3) there++;
        if (there < 2 && this.goNear(w, region.tiles, who.gx, who.gy, blocked, 'beg')) return true;
      }
    }
    if (Math.random() > (KEEN[this.nature] + (this.young ? 0.15 : 0)) * (this.happy ? 1 : 0.5) || !w.showTurn(region.id)) return false;
    // het liefst naar een kind
    let who = crowd[Math.floor(Math.random() * crowd.length)];
    const other = crowd[Math.floor(Math.random() * crowd.length)];
    if (other.child && !who.child) who = other;
    if (this.nature === 'shy' && !tame) {
      // een verlegen dier komt niet dichterbij: het kijkt alleen, van waar het staat
      this.doTrick('look', 2.6, 'Idle');
      this.face(who.gx, who.gy);
      return true;
    }
    // een dier dat iets mist, komt alleen kijken; een blij dier laat meestal zijn kunstje zien
    const show = this.happy && Math.random() < 0.7;
    if (show && SHOW_OF[this.species] === 'run' && this.parade(w, region, who.gx, who.gy, blocked)) return true;
    return this.goNear(w, region.tiles, who.gx, who.gy, blocked, show ? 'show' : 'look', 7);
  }

  /** Langs het hek rennen, voor de gast langs: heen, terug, en dan naar hem toe. Lukt dat (is er ruimte)? */
  private parade(w: AnimalWorld, region: { id: number; tiles: number[] }, gx: number, gy: number, blocked: (i: number) => boolean): boolean {
    const mid = this.nearest(region.tiles, gx, gy, blocked);
    if (mid < 0) return false;
    const [mx, my] = tileXY(mid);
    // het hek loopt dwars op de lijn van de gast naar die tegel
    const dx = Math.floor(gx) === mx ? 1 : 0, dy = 1 - dx;
    const reach = (dir: number): number => {
      let n = 0;
      while (n < 4) {
        const x = mx + dx * dir * n, y = my + dy * dir * n, next = tileIndex(x + dx * dir, y + dy * dir);
        if (!w.grid.canStep(x, y, dx * dir, dy * dir) || w.grid.regionOf[next] !== region.id || blocked(next)) break;
        n++;
      }
      return n;
    };
    const a = reach(1), b = reach(-1);
    if (a + b < 2) return false;
    const route = w.grid.path(this.tile, tileIndex(mx + dx * a, my + dy * a), blocked);
    if (!route || route.length > 12) return false;
    for (let n = a - 1; n >= -b; n--) route.push(tileIndex(mx + dx * n, my + dy * n));
    for (let n = -b + 1; n <= 0; n++) route.push(tileIndex(mx + dx * n, my + dy * n));
    this.drop();
    this.startWalk(route);
    this.fast = true;
    this.rush = this.species === 'cheetah';
    this.play('Run', this.young ? 2 : 1.5);
    this.goal = 'look';
    this.spotX = gx;
    this.spotY = gy;
    this.acting = true;
    w.showOff(this);
    return true;
  }

  /** Bij de gast aangekomen: het kunstje van deze soort laten zien (zie SHOW_OF), met de neus naar de gast. */
  private perform(w: AnimalWorld, gx: number, gy: number): void {
    const style = SHOW_OF[this.species];
    let cry = 0, loud = false, turn = true;
    if (style === 'roar') {
      this.show('roar');
      cry = 0.3;
      loud = true;
    } else if (style === 'howl') {
      this.show('howl');
      cry = 1;
    } else if (style === 'stomp') {
      this.show('stomp');
      cry = 1.6;
      w.trickSound(this, 'stomp');
    } else if (style === 'wave') this.show('wave');
    else if (style === 'ape') {
      // op en neer springen, en daarna terugzwaaien
      this.show('hop');
      this.encore = 'wave';
    } else if (style === 'fence') {
      this.show('hoof');
      if (Math.random() < 0.5) cry = 0.8;
    } else if (style === 'roll') {
      this.show('roll');
      turn = false;
    } else if (style === 'prance') {
      this.show('prance');
      if (Math.random() < 0.4) cry = 0.5;
      w.trickSound(this, 'trot');
    } else if (style === 'hop') {
      this.show('hop');
      if (Math.random() < 0.5) this.encore = 'jumpturn';
    } else if (style === 'bob') {
      this.show('bob');
      if (Math.random() < 0.4) cry = 0.4;
    } else if (style === 'fan') {
      this.show('fan');
      w.trickSound(this, 'fan');
    } else if (style === 'lean') this.show('lean');
    else if (style === 'spray') {
      this.show('spray');
      if (Math.random() < 0.5) cry = 0.5;
    } else if (style === 'clap') {
      // glijden kan alleen op het droge en als er een tegel vrij is; de walrus is er te zwaar voor
      if (this.species !== 'walrus' && !this.sink && Math.random() < 0.5 && this.slide(w)) {
        turn = false;
        w.trickSound(this, 'slide');
      } else {
        this.show('clap');
        if (Math.random() < 0.5) cry = 0.4;
        w.trickSound(this, 'clap');
      }
    } else if (style === 'snap') this.show('snap');
    else if (style === 'jump' && this.sink) {
      this.breach(w);
      turn = false;
    } else this.show('spin'); // geen ruimte om langs het hek te rennen, of niet in het water: een rondje om de eigen as
    if (turn) this.face(gx, gy);
    this.cryIn = cry;
    this.cryLoud = loud;
    this.acting = true;
    w.showOff(this);
  }

  /** Een vrije tegel naast het dier, in het eigen verblijf, om naartoe te springen of te glijden (-1: geen). `water`: moet daar water liggen? */
  private sideTile(w: AnimalWorld, water: boolean): number {
    const [x, y] = tileXY(this.tile), regionId = w.grid.regionOf[this.tile], from = Math.floor(Math.random() * 4);
    for (let n = 0; n < 4; n++) {
      const [dx, dy] = AROUND[(from + n) % 4], i = tileIndex(x + dx, y + dy);
      if (w.grid.canStep(x, y, dx, dy) && this.roomAt(w, x + dx, y + dy, regionId) && wet(w, i) === water) return i;
    }
    return -1;
  }

  /** Een zeedier springt uit het water: een boog naar een tegel water ernaast, of anders recht omhoog. */
  private breach(w: AnimalWorld): void {
    const to = this.sideTile(w, true);
    let tx = this.gx, ty = this.gy;
    if (to >= 0) {
      [tx, ty] = tileXY(to);
      tx += 0.5 + this.ox;
      ty += 0.5 + this.oy;
      this.heading = Math.atan2(tx - this.gx, ty - this.gy);
    }
    this.leap = { fx: this.gx, fy: this.gy, tx, ty, top: Math.max(0.55, this.top * 0.9), seconds: 1.4 };
    w.splash(this.gx, this.gy);
    this.doTrick('breach', 1.4, 'Play');
  }

  /** Op de buik naar een tegel ernaast glijden (pinguïn, zeehond). Lukt dat? */
  private slide(w: AnimalWorld): boolean {
    const to = this.sideTile(w, false);
    if (to < 0) return false;
    const [x, y] = tileXY(to);
    this.dash = { fx: this.gx, fy: this.gy, tx: x + 0.5 + this.ox, ty: y + 0.5 + this.oy, seconds: 1.7 };
    this.heading = Math.atan2(this.dash.tx - this.gx, this.dash.ty - this.gy);
    this.flat = this.info.height > this.info.length ? 1.25 : 0.14;
    this.doTrick('slide', 1.7, 'Idle');
    return true;
  }

  /** Een kind loopt langs het verblijf: een jong of speels dier dat niets te doen heeft, draaft een stukje mee langs het hek. */
  private spotPasser(w: AnimalWorld): void {
    if (!this.happy || this.perched || (this.state !== 'idle' && this.state !== 'walk' && !(this.state === 'rest' && this.anim === 'Sit'))) return;
    const region = this.freePen(w);
    if (!region) return;
    let kid: Watcher | null = null, near = 4;
    for (const g of w.passers(region.id)) {
      const d = Math.hypot(g.gx - this.gx, g.gy - this.gy);
      if (d < near) {
        near = d;
        kid = g;
      }
    }
    if (!kid) return;
    this.drop();
    this.tail = kid;
    this.tailLeft = 5 + Math.random() * 3;
    this.tailCheck = 0;
    this.acting = true;
  }

  /** Meedraven met het kind: steeds naar de tegel het dichtst bij hem. Is hij weg of is het mooi geweest, dan kijkt het dier hem na. */
  private trail(dt: number, w: AnimalWorld): void {
    const kid = this.tail!;
    if (this.trick || (this.state !== 'idle' && this.state !== 'walk' && this.state !== 'rest')) {
      // er kwam iets tussen (het dier werd geaaid of geroepen)
      this.tail = null;
      return;
    }
    this.tailLeft -= dt;
    this.tailCheck -= dt;
    if (this.tailCheck > 0) return;
    this.tailCheck = 0.45;
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y), blocked = (i: number): boolean => isTroughTile(w, i) || this.dry(w, i);
    const to = region ? this.nearest(region.tiles, kid.gx, kid.gy, blocked) : -1;
    const route = to < 0 || kid.gone || this.tailLeft <= 0 || Math.hypot(tileXY(to)[0] + 0.5 - kid.gx, tileXY(to)[1] + 0.5 - kid.gy) > 1.8 ? null : w.grid.path(this.tile, to, blocked);
    if (!route || route.length > 8) {
      this.tail = null;
      this.tailRest = 18 + Math.random() * 10;
      this.fast = false;
      if (this.nature === 'playful' && Math.random() < 0.5) this.show('hop');
      else this.doTrick('look', 2.6, 'Idle');
      this.face(kid.gx, kid.gy);
      return;
    }
    if (route.length < 2) {
      // al naast het kind: blijven staan en naar hem kijken
      if (this.state !== 'walk') this.face(kid.gx, kid.gy);
      return;
    }
    if (to === this.route[this.route.length - 1]) return;
    this.startWalk(route);
    this.fast = true;
    this.play('Run', this.young ? 2 : 1.5);
  }

  /** Een verlegen dier loopt weg van een gast: naar een tegel die een stuk verder van hem af ligt. */
  private shyAway(w: AnimalWorld, tiles: number[], gx: number, gy: number, blocked: (i: number) => boolean): boolean {
    let best = -1, bestD = Math.hypot(gx - this.gx, gy - this.gy) + 0.8;
    for (let n = 0; n < 6; n++) {
      const i = tiles[Math.floor(Math.random() * tiles.length)];
      if (blocked(i)) continue;
      const [x, y] = tileXY(i);
      const d = Math.hypot(x + 0.5 - gx, y + 0.5 - gy);
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    }
    const route = best < 0 ? null : w.grid.path(this.tile, best, blocked);
    if (!route || route.length < 2) return false;
    this.startWalk(route);
    return true;
  }

  /** Tikkertje: een ander dier heeft dit dier getikt, en het rent weg. Lukt dat (heeft het dier niets anders te doen)? */
  private flee(w: AnimalWorld, gx: number, gy: number): boolean {
    const calm = this.state === 'idle' || this.state === 'walk' || (this.state === 'rest' && this.anim === 'Sit') || this.state === 'emote';
    const region = calm ? this.freePen(w) : null;
    if (!region) return false;
    const blocked = (i: number): boolean => isTroughTile(w, i) || this.dry(w, i);
    const far = region.tiles.filter(i => !blocked(i) && Math.hypot(tileXY(i)[0] + 0.5 - gx, tileXY(i)[1] + 0.5 - gy) > 2);
    const route = far.length ? w.grid.path(this.tile, far[Math.floor(Math.random() * far.length)], blocked) : null;
    if (!route || route.length < 2) return false;
    this.startWalk(route);
    this.fast = true;
    this.play('Run', this.young ? 2 : 1.5);
    return true;
  }

  /** Het dichtstbijzijnde roofdier in het eigen verblijf waar dit dier bang voor is, of null. */
  private hunterNear(w: AnimalWorld): Animal | null {
    if (this.escaped) return null;
    const region = w.grid.regionOf[this.tile];
    let best: Animal | null = null, bestD = Infinity;
    for (const a of w.animals) {
      if (a === this || a.escaped || w.grid.regionOf[a.tile] !== region || !scares(a.species, this.species)) continue;
      const d = Math.hypot(a.gx - this.gx, a.gy - this.gy);
      if (d < bestD) {
        bestD = d;
        best = a;
      }
    }
    return best;
  }

  /**
   * De weg naar het hoekje van het verblijf dat het verst van het roofdier af ligt (een van de tegels die bijna even
   * ver zijn: zo kruipen de bange dieren daar bij elkaar). Null als het dier daar al zit (en niet hoeft te rennen).
   */
  private hideFrom(w: AnimalWorld, hunter: Animal, run: boolean): number[] | null {
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y);
    if (!region) return null;
    const blocked = (i: number): boolean => isTroughTile(w, i) || this.dry(w, i);
    const away = (i: number): number => Math.hypot(tileXY(i)[0] + 0.5 - hunter.gx, tileXY(i)[1] + 0.5 - hunter.gy);
    const free = region.tiles.filter(i => !blocked(i));
    if (!free.length) return null;
    const most = Math.max(...free.map(away));
    const far = free.filter(i => away(i) >= most - 0.9);
    if (!run && far.includes(this.tile)) return null;
    const route = w.grid.path(this.tile, far[Math.floor(Math.random() * far.length)], blocked);
    return route && route.length > 1 ? route : null;
  }

  /**
   * Een bang dier kijkt steeds of het roofdier te dichtbij komt. Zo ja, dan schrikt het (een uitroepteken) en rent
   * het naar het verste hoekje; kan het niet verder weg, dan trilt het waar het is. Wat het aan het eten is, eet het op.
   */
  private watchHunter(dt: number, w: AnimalWorld): void {
    this.fearIn -= dt;
    if (this.fearIn > 0) return;
    this.fearIn = 0.5 + Math.random() * 0.5;
    const k = this.trick?.kind;
    const calm = !this.sick && !this.escaped && !this.drugged && !this.perched && !this.fast && !this.dash && !this.leap && !this.hit && !this.fetch &&
      (this.state === 'idle' || this.state === 'rest' || this.state === 'walk' || (this.state === 'emote' && (!k || k === 'tremble' || k === 'look' || k === 'sniff' || k === 'shake')));
    const hunter = calm ? this.hunterNear(w) : null;
    if (!hunter || Math.hypot(hunter.gx - this.gx, hunter.gy - this.gy) >= FEAR_NEAR) return;
    const route = this.hideFrom(w, hunter, true);
    if (route) {
      this.stop();
      this.startWalk(route);
      this.fast = true;
      this.play('Run', this.young ? 2 : 1.5);
      w.fright(this);
    } else if (k !== 'tremble') {
      this.stop();
      this.doTrick('tremble', 2 + Math.random(), 'Idle');
      this.face(hunter.gx, hunter.gy);
    }
  }

  /**
   * De zon komt op: het dier slaapt nog zoveel seconden door en wordt dan wakker met een flinke rek. Zo worden
   * de dieren een voor een wakker.
   */
  dawn(delay: number): void {
    if (this.sick || this.escaped || this.drugged || this.state !== 'rest') return;
    this.timeLeft = Math.max(0.1, delay);
    this.encore = 'stretch';
  }

  private choose(w: AnimalWorld): void {
    const encore = this.encore, wasUp = this.perched, acting = this.acting;
    this.trick = null;
    this.fast = false;
    this.perched = false;
    this.drugged = false;
    // het dier blijft boven op zijn slaapplek staan tot het wegloopt
    this.drop();
    const [x, y] = tileXY(this.tile);
    const region = w.grid.enclosureAt(x, y);
    const nature = this.nature;
    if (this.sick) return this.rest(Math.random() < 0.5 ? 'Lie' : 'Sad', 4);
    // aan het spelen met de speler: rustig blijven staan tot het spelletje zegt wat er moet gebeuren
    if (this.playing) {
      this.state = 'idle';
      this.timeLeft = 0.4;
      this.play('Idle');
      return;
    }
    if (encore && region) {
      // het kunstje dat nog moest komen: uitrekken na de nacht, een sprong na het eten, droogschudden na de waterval
      if (encore === 'shake') w.splash(this.gx, this.gy);
      this.show(encore);
      this.perched = wasUp;
      // het tweede deel van een kunstje voor de gasten (springen en dan zwaaien) hoort er nog bij
      this.acting = acting;
      return;
    }
    // hoog in de klimboom: blijven zitten of slapen, of weer naar beneden klimmen (zie climb.ts)
    if (wasUp && this.roost && this.roostNext(w)) return;
    // midden in de nacht slaapt elk dier, ook wie honger heeft: het park is dicht
    if (w.deepNight() && !this.escaped) {
      // een bang dier slaapt niet rustig: het schrikt steeds even wakker en trilt
      if (this.scaredOf && Math.random() < 0.5) return this.doTrick('tremble', 2.5 + Math.random() * 2, 'Sit');
      // eerst naar zijn eigen plekje op de slaapplek (is die er niet, of is alles vol, dan slaapt het waar het is)
      if (region && !this.scaredOf && this.bedtime(w, region.id)) return;
      this.trick = null;
      this.state = 'rest';
      this.timeLeft = 4 + Math.random() * 3;
      this.play('Sleep');
      return;
    }
    // 's nachts liggen de meeste dieren te slapen (wie honger heeft, gaat eerst eten)
    if (w.isNight() && !this.scaredOf && this.hunger < HUNGRY && Math.random() < (nature === 'sleepy' ? 0.85 : 0.65)) {
      // op zijn eigen plekje op de slaapplek gaan slapen, en anders waar het is even liggen
      if (region && this.bedtime(w, region.id)) return;
      return this.rest('Lie', 5 + Math.random() * 4);
    }
    if (!region) {
      if (this.escaped) {
        // buiten rondlopen: een paar stappen naar een willekeurige kant
        const route = [this.tile];
        for (let k = 0; k < 3; k++) {
          const options = w.grid.neighbors(route[route.length - 1]).filter(i => !route.includes(i) && !isTroughTile(w, i));
          if (!options.length) break;
          route.push(options[Math.floor(Math.random() * options.length)]);
        }
        if (route.length > 1) return this.startWalk(route);
      }
      this.state = 'emote';
      this.timeLeft = 3;
      this.play('Sad');
      return;
    }
    if (this.poopIn <= 0 && !this.young) {
      this.poopIn = 340 + Math.random() * 220;
      this.state = 'poop';
      this.timeLeft = 2.6;
      this.dropped = false;
      this.play('Poop');
      return;
    }
    const isTrough = (i: number): boolean => w.troughs.some(t => !t.hang && tileIndex(t.x, t.y) === i) || this.dry(w, i);
    const tame = this.tameIn(w, region.id);
    if (wasUp) {
      // eerst van de heuvel, de rotsen of het klimrek af
      const down = w.grid.neighbors(this.tile).filter(i => !isTrough(i) && w.grid.regionOf[i] === region.id);
      if (down.length) return this.startWalk([this.tile, down[Math.floor(Math.random() * down.length)]]);
      this.lift = 0;
    }
    if (this.hunger > SEEK_FOOD) {
      const food = SPECIES[this.species].food;
      for (const trough of w.troughs) {
        // in de kinderboerderij eet een dier uit elke bak waar iets in zit
        if ((trough.food !== food && !tame) || trough.amount <= 0) continue;
        const ti = tileIndex(trough.x, trough.y);
        if (w.grid.regionOf[ti] !== region.id) continue;
        // onder een voeremmer aan het glas zwemt het dier zelf; bij een bak gaat het ernaast staan
        const spots = trough.hang ? [ti].filter(i => !isTrough(i)) : w.grid.neighbors(ti).filter(i => !isTrough(i));
        const spot = spots[Math.floor(Math.random() * spots.length)];
        const route = spot === undefined ? null : w.grid.path(this.tile, spot, isTrough);
        if (route) {
          this.eatAt = trough;
          this.startWalk(route);
          return;
        }
      }
    }
    // bang voor een roofdier in het verblijf: wegkruipen in het hoekje dat het verst van hem af ligt, en daar
    // trillen en naar hem kijken. Spelen of rustig slapen doet het dier niet.
    const hunter = this.scaredOf ? this.hunterNear(w) : null;
    if (hunter) {
      const route = this.hideFrom(w, hunter, false);
      if (route) return this.startWalk(route);
      const r = Math.random();
      if (r < 0.45) this.doTrick('tremble', 2.5 + Math.random() * 2, 'Idle');
      else if (r < 0.7) this.rest('Sit', 3 + Math.random() * 2);
      else if (r < 0.85) this.emote('Sad', 2.5);
      else {
        this.state = 'idle';
        this.timeLeft = 1.5 + Math.random();
        this.play('Idle');
      }
      return this.face(hunter.gx, hunter.gy);
    }
    // een roofdier doet niets met de dieren die bang voor hem zijn: hooguit kijkt het even nieuwsgierig
    if (Math.random() < 0.1) {
      const prey = w.animals.find(a => a !== this && !a.escaped && a.scaredOf === this.species && w.grid.regionOf[a.tile] === region.id);
      if (prey) {
        this.doTrick('look', 2.6, 'Idle');
        return this.face(prey.gx, prey.gy);
      }
    }
    // in heel vies water is een zeedier verdrietig
    if (this.aquatic && w.murkIn(region.id) >= MURK.sad && Math.random() < 0.35) return this.emote('Sad', 3);
    if (w.raining() && !this.aquatic) {
      if (MUD_LOVERS.includes(this.species)) {
        // regen is feest: in een plas gaan rollen
        const pools = w.rainPuddles.filter(p => w.grid.inBounds(Math.floor(p.gx), Math.floor(p.gy)) && w.grid.regionOf[tileIndex(Math.floor(p.gx), Math.floor(p.gy))] === region.id);
        const pool = pools[Math.floor(Math.random() * pools.length)];
        if (pool && Math.random() < 0.5 && this.goRoll(w, region.id, pool.gx, pool.gy, isTrough)) return;
      } else if (SPECIES[this.species].terrain !== 'water' && Math.random() < 0.75) {
        // schuilen: op een vrij plekje bij de slaapplek gaan zitten of liggen tot het droog is (het liefst de eigen soort)
        const clip = Math.random() < 0.5 ? 'Sit' : 'Lie';
        if (this.goToBed(w, region.id, clip, 6 + Math.random() * 5, true, isTrough)) return;
        return this.rest(clip, 4 + Math.random() * 3);
      }
    }
    // levendig: een boom in klimmen, opvliegen, pronken, of na de regen uitschudden (zie climb.ts en flight.ts)
    if (this.goLively(w, region, isTrough)) return;
    // een speels dier doet van alles twee keer zo vaak, een slaperig dier wat minder
    const lively = nature === 'playful' ? 2 : nature === 'sleepy' ? 0.7 : 1;
    // een blij dier loopt graag naar zijn speelgoed, de heuvel of de drinkvijver en doet er iets mee; het liefst met zijn eigen ding
    if (this.happy && Math.random() < 0.22 * lively) {
      const here = w.toys.filter(t => w.grid.regionOf[tileIndex(t.x, t.y)] === region.id && this.uses(t));
      const mine = here.filter(t => likesToy(this.species, t.kind) || t.kind === CLIMATE[this.species]);
      const pool = mine.length && Math.random() < 0.7 ? mine : here;
      const toy = pool[Math.floor(Math.random() * pool.length)];
      if (toy && this.goPlay(w, toy, region.id, isTrough, false)) return;
    }
    // een blij dier doet ook iets met het groen en de stenen in zijn verblijf: tegen een boom schuren, van een
    // plant snoepen of bij een steen rondkijken. Zo staat de natuur er niet alleen om naar te kijken
    if (this.happy && !this.aquatic && Math.random() < 0.13 * lively) {
      const spots = w.wildSpots(region.id);
      const spot = spots[Math.floor(Math.random() * spots.length)];
      if (spot && this.goWild(w, spot, region.id, isTrough)) return;
    }
    // er staan gasten te kijken: af en toe loopt een dier naar ze toe, laat het zijn kunstje zien of bedelt het
    if (this.heedGuests(w, region, tame, isTrough)) return;
    // een gast in de buurt: een tam of dapper dier loopt ernaartoe, een verlegen dier loopt juist weg
    const guest = w.guestNear(this.gx, this.gy);
    if (guest) {
      const p = Math.random();
      if (tame ? p < 0.35 : nature === 'brave' && this.happy && p < 0.3) {
        if (this.goNear(w, region.tiles, guest[0], guest[1], isTrough)) return;
      } else if (nature === 'shy' && !tame && p < 0.45 && this.shyAway(w, region.tiles, guest[0], guest[1], isTrough)) return;
    }
    // een blij dier doet af en toe iets geks: springen, draaien, rollen, graven, buigen, rennen, tikkertje, kroelen, een gast begroeten
    if (this.happy && Math.random() < 0.3 * lively) {
      if (guest && Math.random() < (tame ? 0.6 : 0.4)) {
        // een verlegen dier begroet niemand: het kijkt alleen
        if (nature === 'shy' || Math.random() < 0.3) this.doTrick('look', 2.6, 'Idle');
        else this.doTrick('greet', 1.6, 'Happy');
        return this.face(guest[0], guest[1]);
      }
      if (nature === 'sleepy' && Math.random() < 0.45) return this.show('stretch'); // gapen
      const p = nature === 'playful' && Math.random() < 0.3 ? 0.7 : Math.random();
      if (p < 0.09) return this.show('hop');
      if (p < 0.15) return this.show('spin');
      if (p < 0.22) return this.show('roll');
      if (p < 0.27) return this.show('wiggle');
      if (p < 0.33) return this.show('stretch');
      if (p < 0.4) return this.show('sniff');
      if (p < 0.45) return this.show('dig');
      if (p < 0.5) return this.show('bow');
      if (p < 0.56) return this.show('jumpturn');
      if (p < 0.61) return this.show('sway');
      if (p < 0.67) return this.show('peek');
      if (p < 0.76) {
        // rennen: een sprintje naar de andere kant van het verblijf
        const far = region.tiles.filter(i => !isTrough(i) && Math.hypot(tileXY(i)[0] + 0.5 - this.gx, tileXY(i)[1] + 0.5 - this.gy) > 1.6);
        const goal = far[Math.floor(Math.random() * far.length)];
        const route = goal === undefined ? null : w.grid.path(this.tile, goal, isTrough);
        if (route && route.length > 1) {
          this.startWalk(route);
          this.fast = true;
          return this.play('Run', this.young ? 2 : 1.5);
        }
      } else if (p < 0.83) {
        // dolle bui: twee keer heel hard heen en weer
        const near = region.tiles.filter(i => {
          const d = Math.hypot(tileXY(i)[0] + 0.5 - this.gx, tileXY(i)[1] + 0.5 - this.gy);
          return !isTrough(i) && d > 1.4 && d < 3.3;
        });
        const route = near.length ? w.grid.path(this.tile, near[Math.floor(Math.random() * near.length)], isTrough) : null;
        if (route && route.length > 1 && route.length < 6) {
          const back = route.slice(0, -1).reverse();
          this.startWalk(route.concat(back, route.slice(1), back));
          this.fast = this.rush = true;
          return this.play('Run', this.young ? 2.4 : 1.9);
        }
      } else {
        // kroelen of tikkertje: naar een vriendje (ook van een bevriende soort) of naar mama lopen
        const friends = palsOf(this.species);
        const pals = w.animals.filter(a => a !== this && (a.species === this.species || friends.includes(a.species)) && w.grid.regionOf[a.tile] === region.id && !a.sick && !a.escaped);
        const pal = (this.young && pals.find(a => a.variant === 'female')) || pals[Math.floor(Math.random() * pals.length)];
        const spots = pal ? [pal.tile, ...w.grid.neighbors(pal.tile)].filter(i => !isTrough(i)) : [];
        const spot = spots[Math.floor(Math.random() * spots.length)];
        const route = spot === undefined ? null : w.grid.path(this.tile, spot, isTrough);
        if (pal && route && route.length > 1) {
          this.startWalk(route);
          this.pal = pal;
          if (p < 0.9) {
            this.chasing = this.fast = true;
            this.play('Run', this.young ? 2 : 1.5);
          }
          return;
        }
      }
    }
    // een slaperig dier loopt minder en ligt meer; een verlegen dier zit wat vaker stil
    const pWalk = nature === 'sleepy' ? 0.32 : nature === 'shy' ? 0.48 : 0.55;
    const pSit = pWalk + (nature === 'shy' ? 0.18 : 0.11), pLie = pSit + (nature === 'sleepy' ? 0.2 : 0.1), pBed = pLie + (nature === 'sleepy' ? 0.25 : 0.12);
    const r = Math.random();
    if (r < pWalk) {
      const free = region.tiles.filter(i => !isTrough(i));
      const goal = free[Math.floor(Math.random() * free.length)];
      const route = goal === undefined ? null : w.grid.path(this.tile, goal, isTrough);
      if (route && route.length > 1) return this.startWalk(route);
    }
    if (r < pSit) return this.rest('Sit', 4 + Math.random() * 3);
    if (r < pLie) return this.rest('Lie', 5 + Math.random() * 3);
    if (r < pBed) {
      // naar een vrij plekje op de eigen slaapplek lopen en daar gaan slapen (in de kinderboerderij is elke slaapplek goed)
      if (this.goToBed(w, region.id, 'Sleep', 10 + Math.random() * 6, tame, isTrough)) return;
      if (r < (pLie + pBed) / 2 && this.happy) return this.rest('Sleep', 8 + Math.random() * 4);
    }
    if (r < 0.92) return this.emote(this.happy ? 'Play' : 'Sad', 3);
    if (r < 0.96) {
      this.state = 'pee';
      this.timeLeft = 2.6;
      this.dropped = false;
      this.play('Pee');
      return;
    }
    // of even aan de grond snuffelen
    if (Math.random() < 0.5) return this.show('sniff');
    this.state = 'idle';
    this.timeLeft = 1.5 + Math.random() * 2.5;
    this.play('Idle');
  }

  private rest(name: string, seconds: number): void {
    this.trick = null;
    this.state = 'rest';
    // een slaperig dier blijft langer liggen
    this.timeLeft = seconds * (this.nature === 'sleepy' && name !== 'Sit' ? 1.5 : 1);
    this.play(name);
  }

  private startWalk(route: number[]): void {
    this.route = route.slice(1);
    this.lift = 0;
    this.perched = false;
    this.faceTo = null;
    this.drinkAt = null;
    this.state = 'walk';
    this.play('Walk', this.young ? 2.2 : 1.35);
  }

  private behind(distance: number): [number, number] {
    return [this.gx - Math.sin(this.heading) * distance, this.gy - Math.cos(this.heading) * distance];
  }

  private turnTo(target: number, dt: number): void {
    let d = target - this.heading;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.heading += d * Math.min(1, dt * 8);
  }

  /**
   * Een lang dier (orka, krokodil) loopt van tegel naar tegel, en dan steekt zijn kop of staart door het hek.
   * Daarom schuift het getekende dier zo ver naar binnen dat het hele lijf in het verblijf blijft.
   */
  private keepInside(dt: number, w: AnimalWorld): void {
    const x = Math.floor(this.gx), y = Math.floor(this.gy), kind = this.trick?.kind;
    let tx = 0, ty = 0;
    this.x0 = this.y0 = -Infinity;
    this.x1 = this.y1 = Infinity;
    if (!this.escaped && kind !== 'leap' && w.grid.enclosureAt(x, y)) {
      const front = (this.info.length - this.info.back) * MODEL_SCALE, back = this.info.back * MODEL_SCALE;
      const half = Math.min(front, back, 0.14 + this.info.height * MODEL_SCALE * 0.22);
      const s = Math.sin(this.heading), c = Math.cos(this.heading), as = Math.abs(s), ac = Math.abs(c);
      // hoe ver het lijf naar elke kant reikt; wie ronddraait heeft overal zijn hele lengte nodig
      const turning = kind === 'spin' || kind === 'dance' || kind === 'jumpturn' || kind === 'peek' || kind === 'survey' || kind === 'fan' || kind === 'prance' || kind === 'twirl' || kind === 'zoom' || kind === 'flip';
      const all = Math.max(front, back);
      const east = turning ? all : (s > 0 ? front : back) * as + half * ac, west = turning ? all : (s > 0 ? back : front) * as + half * ac;
      const south = turning ? all : (c > 0 ? front : back) * ac + half * as, north = turning ? all : (c > 0 ? back : front) * ac + half * as;
      // hoeveel tegels vrij tot het hek (of de rand van het park), hooguit drie
      let w0 = 0, e0 = 0, n0 = 0, s0 = 0;
      while (w0 < 3 && w.grid.canStep(x - w0, y, -1, 0)) w0++;
      while (e0 < 3 && w.grid.canStep(x + e0, y, 1, 0)) e0++;
      while (n0 < 3 && w.grid.canStep(x, y - n0, 0, -1)) n0++;
      while (s0 < 3 && w.grid.canStep(x, y + s0, 0, 1)) s0++;
      this.x0 = x - w0 + west + FENCE_GAP;
      this.x1 = x + 1 + e0 - east - FENCE_GAP;
      this.y0 = y - n0 + north + FENCE_GAP;
      this.y1 = y + 1 + s0 - south - FENCE_GAP;
      // te smal voor het lijf: dan in het midden
      if (this.x0 > this.x1) this.x0 = this.x1 = (this.x0 + this.x1) / 2;
      if (this.y0 > this.y1) this.y0 = this.y1 = (this.y0 + this.y1) / 2;
      tx = clamp(this.gx, this.x0, this.x1) - this.gx;
      ty = clamp(this.gy, this.y0, this.y1) - this.gy;
    }
    const f = this.snap ? 1 : Math.min(1, dt * (this.fast ? 14 : 8));
    this.snap = false;
    this.nx += (tx - this.nx) * f;
    this.ny += (ty - this.ny) * f;
  }

  /** Stof en geluid op de goede momenten van een kunstje (zie TRICK_FX), en bij het touwtrekken als het dier wegglijdt. */
  private trickFx(w: AnimalWorld, k: { kind: Trick; t: number }): void {
    const fx = (what: BoltFx): void => w.boltFx(this, what, this.drawX, this.drawY, 0, this.drawX, this.drawY, 0, 1);
    const cues = TRICK_FX[k.kind];
    if (cues && !this.sink) while (this.fxDone < cues.length && cues[this.fxDone][0] <= k.t) fx(cues[this.fxDone++][1]);
    if (k.kind === 'tug' && !this.sink && this.tugPull > this.tugSeen + 0.07) {
      // de speler trekt het dier naar zich toe: het glijdt, en dat stuift
      this.tugSeen = this.tugPull;
      fx('paw');
    } else if (k.kind === 'tug' && this.tugPull < this.tugSeen) this.tugSeen = this.tugPull;
    // na het rennen staat het dier uit te hijgen
    if (k.kind === 'zoom' && k.t > ZOOM_RUN) this.play('Idle');
  }

  /** Het snoepje: de animatie en de plons bij elk stuk (omhoog kijken, springen, smullen). */
  private treatStep(w: AnimalWorld): void {
    const u = this.trick!.t, stage = u < this.treatWait ? 0 : u < this.treatWait + CATCH_UP ? 1 : 2;
    if (stage === this.treatStage) return;
    this.treatStage = stage;
    if (stage === 1) {
      this.play(this.sink ? 'Play' : 'Happy');
      if (this.sink) w.splash(this.gx, this.gy);
    } else if (stage === 2) {
      this.play(this.sink ? 'Idle' : 'Eat');
      if (this.sink) {
        w.splash(this.gx, this.gy);
        w.trickSound(this, 'splash');
      }
      w.heart(this.px, this.py, this.top);
    }
  }

  update(dt: number, w: AnimalWorld): void {
    // de eigen bewegingen van vorig beeldje gaan eraf voor de clip weer aan de beurt is (zie rig.ts)
    this.rig.restore();
    this.model.mixer.update(dt);
    this.bob += dt;
    if (this.plop > 0) this.plop = Math.max(0, this.plop - dt);
    // aan het nekvel opgepakt: dan alleen hangen (zie hang)
    if (this.held) return this.hang(dt);
    if (this.trick) this.trick.t += dt;
    if (this.leap && this.trick?.kind !== 'leap' && this.trick?.kind !== 'breach') {
      const dry = this.leap.dry && !wet(w, this.tile);
      this.leap = null;
      // (een sprong over het land, bij verstoppertje: geen spatten)
      if (!dry) w.splash(this.gx, this.gy);
      // de plons hoor je alleen als het dier in het water landt
      if (wet(w, this.tile)) w.trickSound(this, 'splash');
    }
    if (this.bolt && this.trick?.kind !== 'bolt') this.bolt = null;
    if (this.bolt && this.trick) {
      // ontsnappen: eerst naar het hek kijken en ernaartoe rennen, dan naar buiten; met de animatie die erbij hoort
      const b = this.bolt, u = this.trick.t, lead = b.peek + b.run, p = clamp((u - lead) / b.seconds, 0, 1);
      const toEdge = u < lead, far = Math.hypot(b.ix - this.gx, b.iy - this.gy) > 0.05;
      this.turnTo(toEdge && far ? Math.atan2(b.ix - this.gx, b.iy - this.gy) : Math.atan2(b.nx, b.ny), dt * (u < b.peek ? 1.2 : 2.5));
      const [clip, speed] = u < b.peek ? ['Idle', 1] as [string, number] : toEdge ? ['Run', 1.6] as [string, number] : this.boltClip(b.way, p);
      this.playFast(clip, speed);
      // de momenten waarop er iets te zien of te horen is: stof, het hek dat meebeweegt, veertjes
      const cues = BOLT_CUES[b.way];
      while (!toEdge && b.cue < cues.length && cues[b.cue][0] <= p) {
        const [, fx, where, h] = cues[b.cue++];
        const [x, y] = where === 'in' ? [b.ix, b.iy] : where === 'back' ? [b.ix - b.nx * 0.3, b.iy - b.ny * 0.3] : where === 'fence' ? [b.ex, b.ey] : [b.tx, b.ty];
        w.boltFx(this, fx, x, y, h, b.ex, b.ey, b.nx, b.ny);
      }
    }
    // levendig: klimmen en vliegen (zie aloft.ts), en de gebaartjes en het rondkijken (zie sauce.ts)
    this.liveStep(dt, w);
    if (this.dash && this.trick?.kind !== 'tunnel' && this.trick?.kind !== 'under' && this.trick?.kind !== 'swing' && this.trick?.kind !== 'slide' && this.trick?.kind !== 'climb') this.dash = null;
    // voor de gasten: het geluid bij een kunstje (even na het begin), het water van de olifant, en meedraven met een kind
    if (this.cryIn > 0) {
      this.cryIn = this.trick ? this.cryIn - dt : 0;
      if (this.trick && this.cryIn <= 0) w.cry(this, this.cryLoud);
    }
    if (this.trick?.kind === 'spray' && this.trick.t > 0.7 && this.trick.t < 2.2 && Math.random() < dt * 10) {
      const front = (this.info.length - this.info.back) * MODEL_SCALE * 0.9;
      w.spray(this.px + Math.sin(this.heading) * front, this.py + Math.cos(this.heading) * front, this.top * 0.9);
    }
    if (this.trick?.kind === 'treat') this.treatStep(w);
    if (this.trick) this.trickFx(w, this.trick);
    if (this.trick?.kind === 'shake' && Math.random() < dt * 6) w.splash(this.gx, this.gy);
    if (this.glee > 0) this.glee = Math.max(0, this.glee - dt);
    if (this.gleam > 0) {
      this.gleam -= dt;
      if (this.gleam <= 0 && this.rare !== 'shiny') this.setGloss(false);
    }
    if (this.tailRest > 0) this.tailRest -= dt;
    if (this.tail) this.trail(dt, w);
    else if ((this.young || this.nature === 'playful') && this.tailRest <= 0 && Math.random() < dt * 0.8) this.spotPasser(w);
    if (this.hit && this.trick?.kind !== 'punch') this.hit = null;
    if (this.fetch && this.trick?.kind !== 'fetch') this.fetch = null;
    const swims = wet(w, this.tile) && !this.lift;
    // in een bak van glas staat het water hoger: daar zwemt het dier in het water, met de rug net boven
    this.sink = swims ? (w.inTank(this.tile) ? this.top * 0.62 - TANK_WATER : this.top * 0.34) : 0;
    if (swims) this.wet = true;
    // wie door het water loopt, spat af en toe
    if (swims && this.state === 'walk' && Math.random() < dt * 2.2) w.splash(this.gx, this.gy);
    this.hunger = Math.min(1, this.hunger + dt * HUNGER_PER_SEC * w.hungerRate() * (this.young ? 0.5 : 1));
    this.poopIn -= dt * w.poopRate();
    if (this.scaredOf) this.watchHunter(dt, w);
    if (this.leash) {
      // achter de bewaker aan, naar huis
      const to = this.leash();
      if (to) {
        this.follow(to, dt);
        this.keepInside(dt, w);
        this.place();
        return;
      }
      this.leash = null;
      this.timeLeft = 0.3;
    }

    if (this.state === 'walk') {
      const next = this.route[0], slope = this.slope;
      if (slope) {
        // de heuvel of de rotsen op of af: het dier volgt de helling in plaats van er ineens bovenop te staan
        const far = Math.hypot(slope.x + 0.5 - this.gx, slope.y + 0.5 - this.gy);
        this.lift = slopeLift(slope.kind as 'hill' | 'rocks', TOY_LIFT[slope.kind as ToyKind] ?? 0, far);
        if (far > 0.75 && this.playAt !== slope) this.slope = null;
      }
      // het laatste stukje naar de plas (of naar het eigen plekje op de slaapplek): precies naar die plek
      const toSpot = next === undefined && (this.goal === 'roll' || (this.goal === 'play' && this.exact) || (this.napFor > 0 && !!this.napBed && this.napSlot >= 0)) && Math.hypot(this.spotX - this.gx, this.spotY - this.gy) > 0.03;
      if (next === undefined && !toSpot) {
        this.fast = this.rush = this.skip = false;
        if (this.wet && !swims) {
          // net uit het water: even droogschudden
          this.wet = false;
          w.splash(this.gx, this.gy);
          this.doTrick('shake', 0.9, 'Idle');
        } else if (this.goal === 'lively') {
          // bij de boom of de klimboom aangekomen: erin klimmen (zie climb.ts)
          this.goal = null;
          this.liveArrive(w);
        } else if (this.goal === 'roll') {
          // in de plas: rollen, en dat spat
          this.goal = null;
          w.splash(this.gx, this.gy);
          w.heart(this.gx, this.gy, this.top);
          this.show('roll');
          this.mud = true;
        } else if (this.goal === 'play') {
          // spelen: aangekomen, en de speler (of de bal) aankijken
          this.goal = null;
          this.state = 'idle';
          this.timeLeft = 0.3;
          this.fast = false;
          this.play('Idle');
          this.face(this.spotX, this.spotY);
        } else if (this.goal === 'come') {
          // bij de gast: ernaartoe draaien en hem begroeten (een verlegen dier snuffelt alleen)
          this.goal = null;
          if (this.nature === 'shy') this.show('sniff');
          else this.doTrick('greet', 1.8, 'Happy');
          this.face(this.spotX, this.spotY);
        } else if (this.goal === 'show') {
          // bij de gasten aan het hek: het kunstje van deze soort (of, aangetikt in de loopstand, iets verrassends)
          this.goal = null;
          if (this.surprise) this.poke(w, this.spotX, this.spotY);
          else this.perform(w, this.spotX, this.spotY);
          this.surprise = false;
        } else if (this.goal === 'rub' || this.goal === 'nibble' || this.goal === 'gaze') {
          // bij de boom, de plant of de steen: ertegenaan schuren, ervan snoepen of er rondkijken
          const what = this.goal;
          this.goal = null;
          this.show(what === 'rub' ? 'sway' : what === 'nibble' ? 'sniff' : 'survey');
          this.face(this.spotX, this.spotY);
          w.nibbled(this.spotX, this.spotY, what === 'rub' ? 'tree' : what === 'nibble' ? 'plant' : 'stone');
        } else if (this.goal === 'look' || this.goal === 'beg') {
          // de gast aankijken, of in de kinderboerderij met de neus naar zijn hand
          if (this.goal === 'beg') this.show('beg');
          else this.doTrick('look', 2.6, 'Idle');
          this.goal = null;
          this.face(this.spotX, this.spotY);
        } else if (this.pal) {
          const pal = this.pal, chasing = this.chasing;
          this.pal = null;
          this.chasing = false;
          if (Math.hypot(pal.gx - this.gx, pal.gy - this.gy) > 0.1) this.heading = Math.atan2(pal.gx - this.gx, pal.gy - this.gy);
          if (chasing && pal.flee(w, this.gx, this.gy)) {
            // tikkertje: getikt, en het vriendje rent weg
            this.show('hop');
          } else {
            // bij het vriendje: neus aan neus, met een hartje
            w.heart((this.gx + pal.gx) / 2, (this.gy + pal.gy) / 2, this.top);
            this.doTrick('nuzzle', 1.8, 'Happy');
          }
        } else if (this.playAt) {
          this.startPlay(w);
        } else if (this.napFor && this.napBed && this.napClimb(w)) {
          // een klimmer klimt in zijn klimboom en gaat op een plank zitten of slapen (zie climb.ts)
        } else if (this.napFor) {
          const seconds = this.napFor, clip = this.napClip;
          this.napFor = 0;
          this.napClip = 'Sleep';
          // op zijn eigen plekje, naast de anderen (zie beds.ts)
          if (this.napBed && this.napSlot >= 0) this.lieOnSlot(this.napBed, this.napSlot);
          else if (this.napBed) {
            // midden op de slaapplek gaan liggen, en erbovenop (wie schuilt, zit er net naast het midden)
            const spread = clip === 'Sleep' ? 0 : 0.9;
            this.gx = this.napBed.x + 0.5 + this.ox * spread;
            this.gy = this.napBed.y + 0.5 + this.oy * spread;
            this.lift = BED_LIFT[this.napBed.kind] ?? 0;
          }
          this.rest(clip, seconds);
        } else if (this.eatAt && this.eatAt.amount > 0) {
          this.state = 'eat';
          this.timeLeft = 3;
          this.play('Eat');
        } else {
          this.state = 'idle';
          this.timeLeft = 1 + Math.random() * 2;
          this.play('Idle');
        }
      } else {
        // de ingang van de glazen tunnel is alleen voor mensen: een dier keert daar om
        if (next !== undefined && w.grid.tube >= 0 && w.grid.mouthBetween(this.tile, next)) {
          this.route = [];
          this.state = 'idle';
          this.timeLeft = 0.6 + Math.random();
          this.play('Idle');
          this.place();
          return;
        }
        let dx = this.spotX - this.gx, dy = this.spotY - this.gy;
        if (next !== undefined) {
          const [tx, ty] = tileXY(next);
          dx = tx + 0.5 + this.ox - this.gx;
          dy = ty + 0.5 + this.oy - this.gy;
        }
        const dist = Math.hypot(dx, dy);
        const step = (this.young ? 0.72 : 0.92) * MODEL_SCALE * dt * (this.fast ? (this.rush ? 3 : 2.3) : this.skip ? 1.6 : 1) * PACE[this.nature];
        if (dist <= step) {
          this.gx += dx;
          this.gy += dy;
          this.route.shift();
        } else {
          this.gx += (dx / dist) * step;
          this.gy += (dy / dist) * step;
          this.turnTo(Math.atan2(dx, dy), dt);
        }
      }
    } else {
      this.timeLeft -= dt;
      // spelen met een bal of een stam: erachteraan en een duwtje geven
      if (this.fetch) this.chase(dt, w);
      // rustig naar de gast toe draaien (kijken gaat langzamer dan begroeten)
      if (this.faceTo !== null) this.turnTo(this.faceTo, this.trick?.kind === 'look' ? dt * 0.35 : dt);
      if (this.drinkAt && Math.random() < dt * 1.3) w.splash(this.drinkAt.x + 0.5, this.drinkAt.y + 0.5);
      if (this.mud && this.trick?.kind === 'roll' && Math.random() < dt * 2.5) w.splash(this.gx, this.gy);
      if (this.state === 'eat' && this.eatAt) {
        const [fx, fy] = this.eatAt.hang ?? [this.eatAt.x + 0.5, this.eatAt.y + 0.5];
        this.turnTo(Math.atan2(fx - this.gx, fy - this.gy), dt);
        if (this.timeLeft <= 0) {
          this.hunger = 0;
          if (!this.young) w.ate(this.eatAt);
          this.eatAt = null;
        }
      }
      // lekker gegeten: een blij dier maakt daarna soms een sprong met een draai
      if (this.state === 'eat' && this.timeLeft <= 0 && this.happy && Math.random() < 0.5) this.encore = 'jumpturn';
      if ((this.state === 'poop' || this.state === 'pee') && !this.dropped && this.timeLeft < 1.2) {
        this.dropped = true;
        const reach = this.info.back * MODEL_SCALE + 0.12;
        let [px, py] = this.behind(this.state === 'poop' ? reach : reach * 0.7);
        // nooit buiten het eigen verblijf laten vallen
        if (!w.grid.inBounds(Math.floor(px), Math.floor(py)) || w.grid.regionOf[tileIndex(Math.floor(px), Math.floor(py))] !== w.grid.regionOf[this.tile])
          [px, py] = [this.gx, this.gy];
        w.messSound(this.state);
        if (this.state === 'poop') w.dropPoop(px, py);
        else w.dropPuddle(px, py);
      }
      // wie met een kind meedraaft, wacht op hem in plaats van iets anders te gaan doen
      if (this.timeLeft <= 0 && !this.tail) this.choose(w);
    }
    this.keepInside(dt, w);
    this.place();
  }

  // ------------------------------------------------------------ levendig: klimmen, vliegen en gebaartjes
  // (zie aloft.ts, climb.ts, flight.ts en sauce.ts)
  /** Het plan als het dier klimt of vliegt, wat het er dit beeldje van doet, hoe hoog het is, en hoe ver het plan al is. */
  private air: Plan | null = null;
  private readonly airPose = newPose();
  private airH = 0;
  private airCue = 0;
  private airSeg = -1;
  /** De maten voor klimmen en hangen (één keer uitgerekend, zie airBody). */
  private body: Body | null = null;
  /** Het dier zit boven op een plank van de klimboom en blijft daar: welke klimboom, waar, en wat het daar doet. */
  private roost: { bed: Bed; seat: BedSeat; clip: string; seconds: number } | null = null;
  /** Waar het dier naartoe loopt om erin te klimmen: een boom of de klimboom. */
  private liveTo: { tree?: WildSpot; bed?: Bed } | null = null;
  /** Nat geregend: als het weer droog is, schudt het zich uit. */
  private soaked = false;
  /** Het gebaartje van nu (zie sauce.ts), en het rondkijken: naar welk punt, hoe lang nog, en hoe ver de kop al gedraaid is. */
  private readonly sauce = { act: null as Flourish | null, t: 0, side: 1, next: 3 + Math.random() * 6, last: null as Flourish | null, lookIn: Math.random() * 3, left: 0, lx: 0, ly: 0, look: 0, up: false };
  /** Het eigen tintje in de vacht en de eigen maat (zie coatOf en sizeOf), en bij welk eigen getal ze horen. */
  private coats: { color: THREE.Color; base: THREE.Color }[] = [];
  private coatSeed = -1;
  private size = 1;

  /** Is het dier nu in een boom of in de lucht (klimmen, hangen, vliegen)? */
  get aloft(): boolean {
    return !!this.air && this.trick?.kind === 'aloft';
  }

  /** Zo hoog is het dier nu boven de grond (in een boom, op een plank, in de lucht): het wolkje en een tik gaan mee omhoog. */
  get rise(): number {
    return Math.max(0, this.y) + (this.aloft ? this.airH : 0);
  }

  /** De maten van dit dier voor klimmen en hangen, in tegels. */
  private airBody(): Body {
    if (!this.body) {
      const r = this.rig.info, len = this.info.length * MODEL_SCALE, back = this.info.back * MODEL_SCALE;
      this.body = { tall: this.info.height * MODEL_SCALE, front: len - back, back, armY: r.shoulder * MODEL_SCALE, armZ: r.shoulderZ !== undefined ? r.shoulderZ * MODEL_SCALE : (len - back) * 0.5 };
    }
    return this.body;
  }

  /** Begint aan een plan: klimmen of vliegen. */
  private startAloft(plan: Plan): void {
    this.drop();
    this.route = [];
    this.air = plan;
    this.airCue = 0;
    this.airSeg = 0;
    this.airH = 0;
    // in een boom en in de lucht zwemt een dier niet en ligt het niet op een slaapplek: de hoogte komt helemaal uit het plan
    this.lift = AIR;
    this.y = Math.min(this.y, 0);
    const first = plan.segs[0];
    this.doTrick('aloft', plan.seconds + 1, first.clip);
    this.playFast(first.clip, first.speed);
  }

  /** De houding van dit beeldje als het klimt of vliegt: zet de plek, de kijkrichting en de botten (zie poseAt). */
  private poseAloft(u: number, B: BonePose): AirPose {
    const p = this.airPose;
    poseAt(this.air!, u, this.airBody(), p);
    this.gx = p.x;
    this.gy = p.y;
    this.heading = p.face;
    this.airH = p.h;
    B.nod = p.nod;
    B.turn = p.turn;
    B.tilt = p.tilt;
    B.wag = p.wag;
    B.tailUp = p.tailUp;
    B.fl = p.fl;
    B.fr = p.fr;
    B.hl = p.hl;
    B.hr = p.hr;
    B.spread = p.spread;
    B.splay = p.splay;
    B.shut = p.shut;
    return p;
  }

  /** Elk beeldje: het klimmen of vliegen, het eigen tintje, nat worden van de regen, en de gebaartjes. */
  private liveStep(dt: number, w: AnimalWorld): void {
    if (this.coatSeed !== this.seed) this.paintCoat();
    if (this.air) {
      if (this.trick?.kind !== 'aloft') this.airGone(w);
      else this.airStep(w);
    }
    // uit de klimboom gehaald (opgetild, geschrokken, ziek geworden): dan zit het er niet meer
    if (this.roost && !this.perched && !this.air) this.roost = null;
    if (!this.aquatic && !this.sink && w.raining()) this.soaked = true;
    this.sauceStep(dt, w);
  }

  /** Wat er bij het plan hoort: de animatie uit het model per stukje, en blaadjes, veertjes, stof, een plons of een roep. */
  private airStep(w: AnimalWorld): void {
    const plan = this.air!, u = this.trick!.t;
    while (this.airCue < plan.cues.length && plan.cues[this.airCue][0] <= u) {
      const [, what, x, y, h] = plan.cues[this.airCue++];
      if (what === 'cry') w.cry(this, false);
      else w.liveFx(this, what, x, y, h);
    }
    const i = segAt(plan, u);
    if (i !== this.airSeg) {
      this.airSeg = i;
      this.playFast(plan.segs[i].clip, plan.segs[i].speed);
    }
    if (u >= plan.seconds) this.airEnd();
  }

  /** Het plan is klaar: weer op de grond (dan kiest het dier iets nieuws), of boven op een plank van de klimboom blijven. */
  private airEnd(): void {
    const plan = this.air!, last = plan.segs[plan.segs.length - 1];
    this.air = null;
    this.airH = 0;
    this.trick = null;
    this.lift = 0;
    this.gx = last.b[0];
    this.gy = last.b[1];
    if (plan.end === 'roost' && this.roost) {
      // op de plank blijven zitten of slapen; pas als het opstaat, klimt het weer naar beneden (zie roostNext)
      this.lift = this.y = last.b[2];
      this.perched = true;
      this.heading = last.face2;
      this.rest(this.roost.clip, this.roost.seconds);
      return;
    }
    this.state = 'idle';
    this.timeLeft = 0;
  }

  /** Het plan stopte halverwege (opgetild, een snoepje, geschrokken, ziek): zacht naar beneden, en uit de boom. */
  private airGone(w: AnimalWorld): void {
    const plan = this.air!, p = this.airPose;
    this.air = null;
    // nog op dezelfde plek: dan zakt het zacht naar beneden in plaats van ineens (niet als het ergens anders is neergezet)
    if (this.airH > 0.03 && Math.hypot(this.gx - p.x, this.gy - p.y) < 0.6) this.y = Math.max(this.y, this.airH);
    this.airH = 0;
    if (this.lift === AIR) this.lift = 0;
    if (plan.end === 'roost') this.roost = null;
    // zat het in een boom (een tegel waar je niet kunt staan), dan komt het op de tegel ernaast terecht: getekend schuift
    // het er zacht naartoe (keepInside haalt het verschil langzaam weg), dus het lijkt eruit te springen
    if (w.solidAt(this.tile)) {
      this.nx += this.gx - plan.foot[0];
      this.ny += this.gy - plan.foot[1];
      this.gx = plan.foot[0];
      this.gy = plan.foot[1];
    }
  }

  /**
   * Het eigen tintje in de vacht: een eigen kopie van het materiaal, iets lichter of donkerder en een tikje warmer of
   * koeler (zie coatOf), en de eigen maat. Pas als het eigen getal vaststaat: bij het laden komt dat na het maken.
   */
  private paintCoat(): void {
    this.coatSeed = this.seed;
    this.size = sizeOf(this.seed);
    if (!this.coats.length) {
      const mats: THREE.Material[] = this.skins ? this.skins.map(s => s.mat) : [];
      if (!this.skins)
        this.model.root.traverse(o => {
          const mesh = o as THREE.SkinnedMesh;
          if (!mesh.isSkinnedMesh) return;
          const many = Array.isArray(mesh.material);
          const own = ((many ? mesh.material : [mesh.material]) as THREE.Material[]).map(m => m.clone());
          mesh.material = many ? own : own[0];
          mats.push(...own);
        });
      for (const m of mats) {
        const color = (m as THREE.MeshStandardMaterial).color;
        if (color) this.coats.push({ color, base: color.clone() });
      }
    }
    const [r, g, b] = coatOf(this.seed);
    for (const c of this.coats) c.color.setRGB(c.base.r * r, c.base.g * g, c.base.b * b);
  }

  /** De houding voor de gebaartjes: staan, zitten, liggen of zwemmen; 0 als het dier nu iets anders doet. */
  private get posture(): Posture | 0 {
    if (this.sick || this.playing || this.escaped || this.drugged || this.scaredOf || this.leash) return 0;
    // hoog in een boom zitten (bovenop de kruin, of een vogel op zijn tak): dan mag het ook
    if (this.aloft && this.airPose.calm && this.air!.segs[this.airSeg]?.kind === 'sit') return this.anim === 'Sit' ? SIT : this.anim === 'Lie' ? LIE : this.anim === 'Idle' ? STAND : 0;
    if (this.trick) return 0;
    if (this.state === 'idle') return this.sink > 0 ? SWIM : this.anim === 'Idle' ? STAND : 0;
    if (this.state === 'rest') return this.anim === 'Sit' ? SIT : this.anim === 'Lie' ? LIE : 0;
    return 0;
  }

  /** Elk beeldje: een gebaartje beginnen of afmaken, en kijken naar wie er kijkt (zie sauce.ts). */
  private sauceStep(dt: number, w: AnimalWorld): void {
    const S = this.sauce, pose = this.posture;
    if (S.act) {
      const len = FLOURISH[S.act].seconds;
      S.t += dt;
      // past het niet meer (het dier gaat iets anders doen), dan zacht ophouden in plaats van ineens
      if (!(FLOURISH[S.act].fits & pose)) S.t = Math.max(S.t, len - Math.min(S.t, 0.3));
      if (S.t >= len) S.act = null;
    } else if (pose && (S.next -= dt) <= 0) {
      S.next = sauceGap(this.nature === 'playful' ? 1.5 : this.nature === 'sleepy' ? 0.6 : 1);
      const f = pickFlourish(sauceOf(this.species), pose, S.last);
      if (f) {
        S.act = S.last = f;
        S.t = 0;
        S.side = Math.random() < 0.5 ? -1 : 1;
        // het dier blijft staan of zitten tot het gebaartje af is
        this.timeLeft = Math.max(this.timeLeft, FLOURISH[f].seconds + 0.2);
      }
    }
    if (S.left > 0) S.left -= dt;
    if ((S.lookIn -= dt) <= 0) this.pickGaze(w);
    const on = S.left > 0 && (pose || (this.aloft && this.airPose.calm)) ? 1 : 0;
    S.look += (on - S.look) * Math.min(1, dt * GAZE.speed);
  }

  /** Kiest waar het dier straks naar kijkt: naar jou in de loopstand, naar een gast in de buurt, of van boven af en toe naar de camera. */
  private pickGaze(w: AnimalWorld): void {
    const S = this.sauce, [lo, hi] = GAZE.every;
    S.lookIn = lo + Math.random() * (hi - lo);
    if (this.aquatic || this.sick || this.sleeping) return;
    const hold = GAZE.hold[0] + Math.random() * (GAZE.hold[1] - GAZE.hold[0]), v = w.viewer();
    const look = (x: number, y: number, seconds: number, up: boolean): void => {
      S.lx = x;
      S.ly = y;
      S.left = seconds;
      S.up = up;
    };
    if (v.walk && Math.hypot(v.gx - this.gx, v.gy - this.gy) < 5 && Math.random() < 0.85) return look(v.gx, v.gy, hold, true);
    const guest = w.guestNear(this.gx, this.gy);
    if (guest && Math.random() < 0.6) return look(guest[0], guest[1], hold, false);
    if (!v.walk && Math.random() < 0.12) look(v.gx, v.gy, hold * 0.8, false);
  }

  /**
   * Wat de levendigheid aan dit beeldje verandert (in LIVE, vanaf de stand `y` ... `sz` die place() al had): de eigen
   * maat, het gebaartje, de kop naar wie er kijkt, ademen, rennen met de vleugels uit, deinen in het water, en de
   * pauw die zijn staart opzet.
   */
  private sauceLayer(B: BonePose, k: { kind: Trick; t: number } | null, y: number, pitch: number, roll: number, sx: number, sy: number, sz: number): void {
    const S = this.sauce, L = LIVE, s = this.size;
    L.y = y;
    L.pitch = pitch;
    L.roll = roll;
    L.sx = sx * s;
    L.sy = sy * s;
    L.sz = sz * s;
    if (S.act) {
      const o = FLOURISH_BODY;
      o.y = o.pitch = o.roll = 0;
      o.sy = o.sxz = 1;
      flourishPose(S.act, S.t, S.side, B, o, this.info.height * MODEL_SCALE);
      L.y += o.y;
      L.pitch += o.pitch;
      L.roll += o.roll;
      L.sy *= o.sy;
      L.sx *= o.sxz;
      L.sz *= o.sxz;
    }
    if (S.look > 0.01) {
      B.turn += gazeTurn(Math.atan2(S.lx - this.gx, S.ly - this.gy) - this.heading, this.species === 'owl' ? GAZE.owl : GAZE.most) * S.look;
      // naar jou in de loopstand: een klein dier kijkt omhoog
      if (S.up) B.nod -= 0.1 * S.look;
    }
    if (!k && this.state === 'rest' && (this.anim === 'Sit' || this.anim === 'Lie')) L.sy *= 1 + Math.sin(this.bob * 1.9) * 0.012;
    const run = RUN_WINGS[this.species];
    if (run && this.state === 'walk' && this.fast && !this.sink) B.spread += run[0] + run[1] * Math.sin(this.bob * run[2]);
    if (this.sink > 0 && !k && PADDLERS.includes(this.species)) {
      L.roll += Math.sin(this.bob * 6.5) * 0.05;
      B.wag += Math.sin(this.bob * 7) * 0.25;
    }
    if (k?.kind === 'fan' && FAN_TAIL.includes(this.species)) B.tailUp += 1.4 * swell(k.t, SHOW.fan[0], 0.4);
  }

  /** Iets levendigs beginnen (uit choose): een boom in klimmen, opvliegen, pronken, of na de regen uitschudden. Lukt dat? */
  private goLively(w: AnimalWorld, region: { id: number; tiles: number[] }, isTrough: (i: number) => boolean): boolean {
    if (this.aquatic) return false;
    if (this.soaked && !w.raining()) {
      // na de regen: de vacht (of de veren) uitschudden, met spatjes
      this.soaked = false;
      if (!this.sink && Math.random() < 0.85) {
        w.splash(this.gx, this.gy);
        this.show('shake');
        return true;
      }
    }
    // een dier dat iets mist, doet het minder vaak (maar nog wel: vaak mist het maar één ding)
    const keen = (this.nature === 'playful' ? 1.5 : this.nature === 'sleepy' ? 0.6 : 1) * (this.happy ? 1 : 0.5);
    const climber = CLIMBERS[this.species];
    if (climber && Math.random() < climber.often * keen && this.goClimb(w, region, climber, isTrough)) return true;
    const flyer = FLYERS[this.species];
    if (flyer && Math.random() < flyer.often * keen && this.goFly(w, region, flyer)) return true;
    // de pauw zet uit zichzelf ook af en toe zijn staart op
    if (FAN_TAIL.includes(this.species) && this.happy && !this.young && Math.random() < 0.07) {
      this.show('fan');
      w.trickSound(this, 'fan');
      return true;
    }
    return false;
  }

  /** Is er bij dit punt al een ander dier in een boom of in de lucht (dan zouden ze door elkaar heen zitten)? */
  private crowded(w: AnimalWorld, x: number, y: number, r: number): boolean {
    return w.animals.some(a => a !== this && (a.aloft || a.roost) && Math.hypot(a.gx - x, a.gy - y) < r);
  }

  /** Naar een boom of de klimboom in het eigen verblijf lopen, om erin te klimmen. Lukt dat (staat er iets vrij, en is er een weg)? */
  private goClimb(w: AnimalWorld, region: { id: number; tiles: number[] }, style: Climber, isTrough: (i: number) => boolean): boolean {
    const trees = w.wildSpots(region.id).filter(s => s.kind === 'tree' && s.solid && s.prop && (style.trees ?? CLIMB_TREES).includes(s.prop) && !this.crowded(w, s.gx, s.gy, 0.7));
    const beds = this.young && style.low ? [] : w.beds.filter(b => b.kind === 'climb' && w.grid.regionOf[tileIndex(b.x, b.y)] === region.id);
    const n = trees.length + beds.length;
    if (!n) return false;
    const blocked = (i: number): boolean => isTrough(i) || w.solidAt(i);
    const k = Math.floor(Math.random() * n);
    let goal = -1;
    if (k < trees.length) {
      // de tegel naast de boom die het dichtst bij is (zonder hek ertussen)
      const tree = trees[k], tile = tileIndex(Math.floor(tree.gx), Math.floor(tree.gy));
      let best = Infinity;
      for (const i of w.grid.neighbors(tile)) {
        if (w.grid.regionOf[i] !== region.id || blocked(i)) continue;
        const [x, y] = tileXY(i), d = Math.hypot(x + 0.5 - this.gx, y + 0.5 - this.gy);
        if (d < best) {
          best = d;
          goal = i;
        }
      }
      this.liveTo = { tree };
    } else {
      const bed = beds[k - trees.length];
      goal = tileIndex(bed.x, bed.y);
      this.liveTo = { bed };
    }
    const route = goal < 0 ? null : w.grid.path(this.tile, goal, blocked);
    if (!route) {
      this.liveTo = null;
      return false;
    }
    this.drop();
    if (route.length < 2) {
      this.liveArrive(w);
      return true;
    }
    this.startWalk(route);
    this.goal = 'lively';
    return true;
  }

  /** Bij de boom of de klimboom aangekomen: het plan maken en beginnen met klimmen (gaat het niet, dan even rondkijken). */
  private liveArrive(w: AnimalWorld): void {
    const to = this.liveTo, style = CLIMBERS[this.species], [x, y] = tileXY(this.tile), region = w.grid.enclosureAt(x, y);
    this.liveTo = null;
    const v = w.viewer(), blocked = (i: number): boolean => isTroughTile(w, i) || this.dry(w, i);
    // (is er intussen een ander dier in die boom geklommen, dan niet)
    if (to?.tree?.prop && style && region && w.wildSpots(region.id).includes(to.tree) && !this.crowded(w, to.tree.gx, to.tree.gy, 0.7)) {
      const tree: TreeAt = { x: to.tree.gx, y: to.tree.gy, prop: to.tree.prop }, feet = this.treeFeet(w, tree, region.id, blocked);
      if (feet.length) {
        const ctx: ClimbCtx = { body: this.airBody(), style, from: [this.gx, this.gy], view: Math.atan2(v.gx - tree.x, v.gy - tree.y), feet, next: style.across ? this.nearTree(w, tree, region.id, style, blocked) : null, rnd: Math.random };
        return this.startAloft(treePlan(tree, pickMove(style, Math.random), ctx));
      }
    }
    if (to?.bed && style && w.beds.includes(to.bed)) {
      const bed = to.bed, at: BedAt = { x: bed.x, y: bed.y, rot: bed.rot ?? 0 }, seat = this.freeSeat(w, bed, at, style);
      const ctx: ClimbCtx = { body: this.airBody(), style, from: [this.gx, this.gy], view: 0, feet: [this.bedFoot(bed)], rnd: Math.random };
      const [lo, hi] = style.stay;
      return this.startAloft(bedPlan(at, seat, ctx, Math.random() < 0.3 ? 'Lie' : 'Sit', lo + Math.random() * (hi - lo), false));
    }
    this.state = 'idle';
    this.timeLeft = 1;
    this.play('Idle');
  }

  /** De plekken om uit een boom op de grond te springen: op de vrije tegels ernaast, een eindje van de stam. */
  private treeFeet(w: AnimalWorld, tree: TreeAt, regionId: number, blocked: (i: number) => boolean): [number, number][] {
    const tx = Math.floor(tree.x), ty = Math.floor(tree.y), feet: [number, number][] = [];
    for (const [dx, dy] of AROUND) {
      if (!w.grid.canStep(tx, ty, dx, dy)) continue;
      const i = tileIndex(tx + dx, ty + dy);
      if (w.grid.regionOf[i] !== regionId || blocked(i)) continue;
      feet.push([tree.x + dx * 0.72 + this.ox * 0.3, tree.y + dy * 0.72 + this.oy * 0.3]);
    }
    return feet;
  }

  /** Een boom vlakbij om naartoe te slingeren of te springen (tot ruim twee tegels ver, zonder hek ertussen), of null. */
  private nearTree(w: AnimalWorld, tree: TreeAt, regionId: number, style: Climber, blocked: (i: number) => boolean): { tree: TreeAt; feet: [number, number][] } | null {
    const options = w.wildSpots(regionId).filter(s => s.kind === 'tree' && s.solid && s.prop && (style.trees ?? CLIMB_TREES).includes(s.prop));
    const start = Math.floor(Math.random() * options.length);
    for (let n = 0; n < options.length; n++) {
      const s = options[(start + n) % options.length], d = Math.hypot(s.gx - tree.x, s.gy - tree.y);
      if (d < 0.9 || d > 2.3 || this.crowded(w, s.gx, s.gy, 0.7) || !lineFree(w.grid, regionId, tree.x, tree.y, s.gx, s.gy, () => false)) continue;
      const next: TreeAt = { x: s.gx, y: s.gy, prop: s.prop! }, feet = this.treeFeet(w, next, regionId, blocked);
      if (feet.length) return { tree: next, feet };
    }
    return null;
  }

  /** Waar een klimmer uit de klimboom op de grond springt: op de tegel van de klimboom zelf, een stukje opzij. */
  private bedFoot(bed: Bed): [number, number] {
    return [bed.x + 0.5 + this.ox, bed.y + 0.5 + this.oy];
  }

  /** Een plank van de klimboom waar nog niemand zit (een zwaar dier op de lage plank), naar de kant van de kijker. */
  private freeSeat(w: AnimalWorld, bed: Bed, at: BedAt, style: Climber): BedSeat {
    const taken = (p: number): boolean => w.animals.some(a => a !== this && a.roost?.bed === bed && a.roost.seat.plank === p);
    let plank = style.low || this.info.height * MODEL_SCALE > 0.75 ? 0 : Math.random() < 0.5 ? 0 : 1;
    if (taken(plank) && !style.low) plank = 1 - plank;
    const v = w.viewer(), shift = taken(plank) ? (Math.random() < 0.5 ? -0.9 : 0.9) : (Math.random() - 0.5) * 0.8;
    return bedSeat(at, plank, shift, Math.atan2(v.gx - bed.x - 0.5, v.gy - bed.y - 0.5));
  }

  /** Bij de klimboom aangekomen om te slapen of te schuilen: een klimmer klimt erin en gaat op een plank liggen. Lukt dat? */
  private napClimb(w: AnimalWorld): boolean {
    const bed = this.napBed!, style = CLIMBERS[this.species];
    if (bed.kind !== 'climb' || !style || this.aquatic) return false;
    const seconds = this.napFor, clip = this.napClip, at: BedAt = { x: bed.x, y: bed.y, rot: bed.rot ?? 0 }, seat = this.freeSeat(w, bed, at, style);
    this.roost = { bed, seat, clip, seconds };
    this.startAloft(bedPlan(at, seat, { body: this.airBody(), style, from: [this.gx, this.gy], view: 0, feet: [this.bedFoot(bed)], rnd: Math.random }, clip, seconds, true));
    return true;
  }

  /** Opgestaan op een plank van de klimboom: 's nachts blijft het boven slapen, anders klimt het weer naar beneden. */
  private roostNext(w: AnimalWorld): boolean {
    const r = this.roost!, style = CLIMBERS[this.species];
    if (!style || !w.beds.includes(r.bed)) {
      this.roost = null;
      return false;
    }
    if (w.deepNight() || (w.isNight() && this.hunger < HUNGRY && Math.random() < 0.7)) {
      this.perched = true;
      this.lift = r.seat.at[2];
      this.rest(w.deepNight() ? 'Sleep' : 'Lie', 5 + Math.random() * 4);
      return true;
    }
    this.roost = null;
    const at: BedAt = { x: r.bed.x, y: r.bed.y, rot: r.bed.rot ?? 0 };
    this.startAloft(bedDown(at, r.seat, { body: this.airBody(), style, from: [this.gx, this.gy], view: 0, feet: [this.bedFoot(r.bed)], rnd: Math.random }));
    return true;
  }

  /** Opvliegen: naar een plek in het eigen verblijf, op het water, in het eigen nest of bovenop een boom. Lukt dat? */
  private goFly(w: AnimalWorld, region: { id: number; tiles: number[] }, style: Flyer): boolean {
    const young = this.young, reach = style.reach * (young ? YOUNG_FLIGHT : 1), rnd = Math.random;
    const sky: Sky = { grid: w.grid, region, solid: i => w.solidAt(i), blocked: i => isTroughTile(w, i), wet: i => wet(w, i) };
    const stayFor = (): number => style.stay[0] + rnd() * (style.stay[1] - style.stay[0]);
    let to: FlyTarget | null = null, down: FlyTarget | null = null, stay = 0;
    const r = rnd();
    if (style.trees && !young && r < 0.45) {
      // bovenop een boom in het verblijf neerstrijken, even rondkijken, en weer naar beneden
      const trees = w.wildSpots(region.id).filter(s => s.kind === 'tree' && s.solid && s.prop);
      const tree = trees[Math.floor(rnd() * trees.length)];
      if (tree && !this.crowded(w, tree.gx, tree.gy, 0.5) && Math.hypot(tree.gx - this.gx, tree.gy - this.gy) <= reach + 1 && lineFree(w.grid, region.id, this.gx, this.gy, tree.gx, tree.gy, sky.solid)) {
        to = { x: tree.gx, y: tree.gy, h: treeSize({ x: tree.gx, y: tree.gy, prop: tree.prop! }).top, on: 'tree' };
        down = groundSpot(sky, tree.gx, tree.gy, reach, rnd, style.water);
        stay = stayFor();
      }
    } else if (r < 0.65) {
      // naar het eigen nest, en daar even zitten
      const nest = w.beds.find(b => b.kind === 'nest' && w.grid.regionOf[tileIndex(b.x, b.y)] === region.id);
      const nx = (nest?.x ?? 0) + 0.5, ny = (nest?.y ?? 0) + 0.5, d = Math.hypot(nx - this.gx, ny - this.gy);
      if (nest && d >= 1.1 && d <= reach && !this.crowded(w, nx, ny, 0.4) && !w.animals.some(a => a !== this && Math.hypot(a.gx - nx, a.gy - ny) < 0.35) && lineFree(w.grid, region.id, this.gx, this.gy, nx, ny, sky.solid)) {
        to = { x: nx, y: ny, h: BED_LIFT.nest, on: 'nest' };
        down = groundSpot(sky, nx, ny, reach, rnd, style.water);
        stay = stayFor();
      }
    }
    if (!to || !down) {
      to = groundSpot(sky, this.gx, this.gy, reach, rnd, style.water);
      down = null;
      stay = 0;
    }
    if (!to) return false;
    const fly = young ? { ...style, top: style.top * YOUNG_FLIGHT } : style;
    const from: P3 = [this.gx, this.gy, 0];
    this.startAloft(flightPlan(to, { body: this.airBody(), style: fly, from, face: this.heading, wet: this.sink > 0, rnd }, down, stay));
    return true;
  }
}

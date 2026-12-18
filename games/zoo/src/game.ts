// Het spel zelf: bouwen, verblijven, dieren, voeren, opruimen, gasten, winkels, munten, verzorgers,
// zieke en ontsnapte dieren, figuren, geluid, levels en opslaan.
import type * as THREE from 'three';
import { saveSet, t } from '@smj/shared';
import { Animal, type AnimalWorld, type BoltFx, type LiveFx, type TrickSound, type Trough, type WildSpot } from './animal';
import { miniOpen, playMini, type MiniKind, type MiniOptions } from './minigame';
import { pickSetup } from './miniask';
import { cardOpen } from './playcard';
import { playVet } from './vetgame';
import { skipFor } from './vetplan';
import { vetBody } from './vetbody';
import { playFix } from './fixgame';
import { playClean } from './shopclean';
import { DIRT_MOST, veryDirty } from './shopcleanplan';
import { stallPicture } from './stallpic';
import { RestaurantCrew } from './restaurantcrew';
import { TIER, TIERS, growPlan, mealDirt, mealProgress, menuKinds, menuSlots, nextTier, tierOf, tierSpan, tierWorth, upgradeState, type GrowPlan, type Tier } from './restaurantplan';
import { MEND, MEND_ICON, MEND_SOUND, WEAR, needsGame, pushable, wearGap, wearStep, wears, type Mend } from './wear';
import { ambience, animalSound, hasVoice, heard, isMuted, layer, listen, music, playTune, playVoice, preload, reshuffle, sfx } from './audio';
import {
  BEDS, coinCap, FEATURE, FOODS, LEVELS, PLUSH, PRODUCTS, SHOP_SIZE, SHOP_DEEP, RESIZED_V5, onEdge, shopSpan, herdOf, productsFor, slotsOf, LEVELS_PER_WORLD, LEVEL_BONUS, MAX_POOPS_CLEAN, PRICE, refund, SHOPS, SHOP_PRICE, SPECIES, START_COINS, TERRAINS,
  TERRAIN_INFO, WORLDS, migrateLevel, unlockedSpecies, worldOf,
  type BedKind, type FenceNeed, type FoodId, type Goal, type Level, type ShopKind, type SpeciesId, type Terrain, type Variant,
  type WishId, type WorldId, TOYS, CARE_TOYS, type ToyKind, HOUR_SECONDS, hourAt, WAGE, wageFor, menuStart, TOY_LIKES, DECOR, DECORS, type DecorKind, PLAY, FENCE_COLORS, FLAG_COLORS, BUNTING_COLORS, colorIndex, TROUGH, TROUGHS, type TroughKind, ALSO, AQUATIC, BONUS, bonusSpecies, TANK_WATER, LAND_PRICE, DAY_SECONDS, NIGHT_SECONDS, DUSK_SECONDS, GUESTS_HOME, STAFF_HOME, STAFF_BACK, VENDORS_BACK, LIGHT, SPACE, spaceNeed, guestsAt, SERVES,
  isPath, PATH_KINDS, PATH_FROM, TOY_FROM, TOY_PRICE, CLIMATE, palsOf, PETTABLE, PETTING_MIN, NATURES, pickRare, RARE_CHANCE, MUD_LOVERS, crowdLoad, CROWD_EASE,
  EDGE_DECOR, POLE_DECOR, LOW_POLES, SMALL_DECOR, PARK_GROUPS, ATTRACTIONS, parkShopGroup, PROP, PROPS, wildProps, PARK_PROPS, WILD_KINDS, wildRange, wildWant, wildFav, type PropKind, type WildKind, DIRT_PER_USE, WC_DIRT_PER_USE, CART_PRICE, SUIT_COLORS, seasonOn, homeWorld, PALS, RAIN_EVERY, RAIN_SECONDS, RAINBOW_SECONDS, STALLS, type Nature, type Rare, type Season, type Sky, } from './data';
import { CLIMB_SECONDS, PUSH, SWING, TETHER, TOY_PIVOT, UNDER, likesToy, rockAt, sinceHit, sway, swingAt, tetherAt } from './data';
import { WAYFIND, canStray, wayfound, type WaySign } from './data';
import { scares } from './data';
import { MURK, murkAfter, murkLoad, murkyWater } from './data';
import { SHOW_FENCES, SHOW_ROUTINE, SHOW_ROWS, SHOW_STARS, SHOW_TIME, newShow, showFinale, showMoves, showReady, showSoon, showTick, type ShowClock } from './data';
import { TOSS_AFTER, TRAINER_AT, TRAINER_HAND, Trainer } from './showtime';
import { CROSSING, FIREWORK, RAILS, SAFARI, TRAIN, TUBE, isRail } from './data';
import { planRails, railLinks } from './rails';
import { TRAIL_HERE, jeepOverDecor, jeepOverToy, trailGates, trailLinks, trailTour } from './trail';
import { ESCAPE_WAY, escapeChance, escapeWay, pickEscaper, type EscapeWay } from './data';
import { Grid, H, SIDES, W, edgeAlong, edgeKey, nearestEdge, nearestSpot, spotEdges, spotPos, spotTiles, tileIndex, tileXY, type Edge, type EdgeKind, type Region, type Side, type Spot } from './grid';
import { bucketSides, glassSides, hangAt, pullInside } from './grid';
import { DIVE, bucketEdge, bucketStop, entriesFor, scrubStops, swimSteps, tankEntries, tankPass, type DiveEntry, type DiveFx, type DivePlan, type DiveStop, type DiveWork } from './diveplan';
import { Hud, type GoalView, type ParkPanel, type StaffView, type ToolDef, type ToolOption } from './hud';
import { realAnimals, realBook, realCard, realSrc, type RealAnimal } from './echt';
import { ICON_IDS, cursor, icon, stacked, type IconId } from './icons';
import { emptyStats, goalProgress, keptAnimals, levelDone, missingAnimals, pairKey, type Stats } from './levels';
import { CHEERS, EVENT_SAYS, NAMED, PRAISE, callText, goalLine, say, textOf, voiceId, wishLine, type EventPart, type Line, type ReachWhy } from './lines';
import { TEACHERS, type TeacherId } from './figures';
import { MODEL_SCALE, hasSpecies, loadSpecies, modelReady, spawnModel, spawnStatic, speciesIcon } from './models';
import { ENTRANCE, GuestManager, Vendor, Worker, edgePose, edgeSides, shopCenter, shopTiles, type Guest, type GuestSave, type GuestWorld, type KeeperPoop, type KeeperTrough, type PetSpot, type ShopSpot, type VetJob, type WorkerRole, type WorkerWorld, type FixJob, type GuardJob } from './people';
import { Jeep, SIGHT, setSink, type GuestCue, type GuestPoke, type GuestWish, type JeepRoute, type Sight } from './people';
import { PEN, POKE_TIME } from './people';
import { WalkFx } from './walkfx';
import { WHY_ICON, act, animalAct, liftOpen, liftWhy, seatAct, showWhy, toolAct, trainWhy, troughAct, type WalkAct, type WalkWhy } from './walkact';
import { CableCar, type TrainSeat } from './people';
import { Clown } from './people';
import { CLUES, FACE_PAINTS, PARADE, WAY, guessChoices, nearestTile, paintId, paintToggle, paradeLoop, paradeWait } from './guestfun';
import { WayLine } from './guestui';
import { LOST, dropHits, landTile, penFront, planLost, walkSpots, wiggle, type LostPen } from './lostplan';
import { STRINGS, glowSpots, stringLinks } from './strings';
import { HISTORY, addSample, funBands, newHistory, tally, topCounts } from './parkstats';
import { drum } from './audio';
import { CABLE, cableChairs, cableCut, cableDrafts, cableFit, cableOpen, cablePairs, cablePath, cableRoute, cableSpot, cableValid, cableWait, type CableDraft, type P2 } from './cable';
import { PARTY, partyClock, partyDone, partyDue, partyLoop } from './party';
import { Road } from './road';
import { ParkPlay, type ParkHost, type SnowSave } from './parkplay';
import { isLamp } from './parkfun';
import { STAR_EVERY, STAR_FACTORS, STAR_GOOD, STAR_TIP_GAP, nextStars, parkScore, scoreOf, smoothScore, starFactors, starGuests, weakest, type StarFactor, type StarInput } from './stars';
import { guestCard } from './traits';
import { CALM, Calm, alertGap, sizeOf, type Weight } from './calm';
import { BOOK_HEART, KID_MOMENT, KID_MOMENTS, SPLAT_MELT, momentReady, type KidMoment } from './kids';
import { DAY_HOUR, EDGE_SHIFT, FENCE_TOP, View, toWorldX, toWorldZ, type FenceWobble, type ParkLight, type TroughMesh } from './view';
import { CARE_ACTIONS, CATCH, DIRTY, DUST, HOSE, TREAT, dirtCover, dirtyMost, dustAfter, dustPace, flightTime, isCare, mudCover, muddyAfter, treatFor, treatReady, type CareAction, dusty } from './care';
import { CareFx } from './carefx';
import { WALK, type Body, type Box, type WalkGround } from './walk';
import { AnimalPlay, type PlayHost } from './animalplay';
import { WalkMode, tagHtml, type WalkTarget } from './walkmode';
import { WalkHand } from './walkhand';
import { WalkTool, type ToolJob } from './walktool';
import { TOOL, litterTool, type ToolKind } from './tooluse';
import { paintOf, walkOffer, walkPrice } from './held';
import { BlobShadows } from './blobs';
import { Dinos, dinoNews, type DinoHost } from './dinos';
import { DINOS } from './data';
import { ELECTRIC, canHangBox, electricOn, electricPens } from './electric';
import { RIDE_GLOW, RIDE_TOP, isRide, newPose, newRide, planVisit, rideLocal, rideStep, rideWorld, visitPose, type Visit } from './rides';
import { FLUME, FLUME_SPLASH_AT, balloonAt, isLap, lapTime, newSpot, shipAngle, swingerGo, trackDist, trackOf, trainCar, type LapKind, type RideState } from './rides';
import { fitsOn } from './beds';

/** Wat je met de actieknop doet: poep vegen, een hek vasttimmeren of afval prikken; een dier een snoepje geven of wassen (care.ts); in de herfst harken, in de winter sneeuw rollen. */
export type ActionId = 'broom' | 'hammer' | 'picker' | CareAction | 'rake' | 'snowball';
export type ToolId = 'hand' | 'action' | 'terrain' | 'fence' | 'trough' | 'bed' | 'toy' | 'care' | 'prop' | 'shop' | 'rides' | 'decor' | 'animal' | 'staff' | 'erase';
/** Wat een dier ergens van vindt: dit wilde ik (groen), prima maar niet nodig (geel), te veel (rood) of het doet me niets (grijs). */
type Verdict = 'good' | 'ok' | 'bad' | 'none';
type Sex = 'male' | 'female';

/** Het snurken 's nachts: om de zoveel tellen (van, tot), hoe hard, en vanaf welke hoogte een dier groot snurkt. */
const SNORE = { gap: [2.5, 5], volume: 0.5, big: 1.3 };

/**
 * De balk in groepjes, van links naar rechts: doen (handje, actie, weghalen), grond (ondergrond en hek),
 * dieren (dier en wat in het verblijf hoort) en dierentuin (winkels, versiering, personeel).
 */
const TOOL_GROUPS: [string, ToolId[]][] = [
  ['do', ['hand', 'action', 'erase']],
  ['land', ['terrain', 'fence']],
  ['animal', ['animal', 'trough', 'bed', 'toy', 'care', 'prop']],
  ['park', ['shop', 'rides', 'decor', 'staff']],
];
/** De tussenpaal van de kabelbaan: een keuze in de rij van de attracties, naast het huisje (zie placePylon). */
const PYLON = 'cablepole';
/** Waarom het personeel ergens niet bij kan, met de plek waar het misgaat en de tegels die even oplichten. */
interface ReachProblem {
  why: ReachWhy;
  gx: number;
  gy: number;
  tiles: number[];
}
/** Het plaatje dat opzweeft bij elk soort probleem: de poort, een kruis (er staat iets voor), de voerbak of de emmer. */
const REACH_ICON: Record<ReachWhy, IconId> = { nogate: 'gate', blocked: 'cross', inner: 'gate', far: 'gate', trough: 'trough', bucket: 'trough_bucket', tank: 'diver' };
/** De rails voor het treintje: die staan bij Attracties naast de treinhalte, en je legt ze zoals grond (met vegen). */
const RAILS_PICK = 'rails';
/**
 * Het safarispoor voor de jeep: dat staat bij Attracties naast het station van de safaritrein, en je veegt het over
 * de grond zoals rails. Het is geen grond maar een laag eroverheen (zie trail.ts).
 */
const TRAIL_PICK = 'trail';
/** Zo lang licht het safarispoor op als je er iets op wilt zetten (dat kan niet): zo zie je waarom. */
const TRAIL_FLASH = 2.5;
/** Een park zonder safarispoor (nooit in geschreven). */
const NO_TRAIL = new Uint8Array(W * H);
/**
 * Een gebouw uit een ouder spel dat een andere maat heeft gekregen, zoekt een nieuwe plek: hooguit `reach` tegels
 * van waar het stond. Een plek die niet aan het pad ligt telt als `loose` tegels verder weg (los van het pad mag
 * het dus hooguit `reach` min `loose` tegels opschuiven), en een plek waar de voorkant niet naar het pad kijkt als
 * `back` tegels verder.
 */
const RESETTLE = { reach: 8, loose: 4, back: 0.75 };
/**
 * De geluidjes van de gasten: [hoe hard, hoeveel tellen het daarna stil blijft]. Wat vaak gebeurt (een hap, een
 * sprong op de trampoline) klinkt zacht en met een lange pauze, zodat een vol park niet één groot lawaai wordt.
 * Wat hier niet staat, klinkt op 0,35 met vijf tellen ertussen.
 */
const GUEST_SOUND: Partial<Record<GuestCue, [number, number]>> = {
  'guest.yum': [0.22, 9], 'guest.slurp': [0.22, 8], 'guest.bite': [0.22, 8], 'guest.aah': [0.3, 6],
  'guest.uhoh': [0.3, 4], 'guest.shh': [0.3, 7], 'guest.yuck': [0.3, 6], 'guest.aww': [0.3, 6], 'guest.yawn': [0.25, 10], 'guest.sigh': [0.22, 8],
  'guest.phew': [0.3, 5], 'guest.dizzy': [0.3, 5], 'guest.five': [0.4, 2], 'guest.sniff': [0.3, 5], 'guest.echo': [0.35, 5], 'guest.chat': [0.3, 6],
  'park.scribble': [0.3, 4], 'park.splash': [0.25, 3], 'park.brolly': [0.25, 3],
  'guest.whee': [0.3, 4], 'ride.boing': [0.2, 1.8], 'ride.creak': [0.18, 4], 'ride.bump': [0.25, 2.5],
};
/** Een zin over het verdwaalde kind die in de rij kan staan: het verhaal en welk dier het zoekt (zie startLost). */
const lostLine = (line: Line): boolean => line.key === 'say.lost' || line.key === 'say.lost.to';
/** De geluiden bij de kunstjes van de dieren: [welk geluid, hoe hard, hoe snel afgespeeld]. Trappelen is stampen, maar lichter en vlugger. */
const TRICK_SOUND: Record<TrickSound, [string, number, number]> = {
  stomp: ['animal.stomp', 0.4, 1], trot: ['animal.stomp', 0.28, 1.35], clap: ['animal.clap', 0.4, 1], slide: ['animal.slide', 0.35, 1], fan: ['animal.fan', 0.4, 1], splash: ['animal.splash', 0.45, 1],
};
/** De kleur van de veertjes die een vogel verliest als hij over het hek fladdert (de rest: wit). */
const FEATHER: Partial<Record<SpeciesId, number>> = {
  duck: 0xd9cbb0, parrot: 0xe2412f, peacock: 0x2a6fb0, toucan: 0x2b2b2b, owl: 0xa07a52, flamingo: 0xf4a3b8,
};
const PAINT_TOOLS = new Set<ToolId>(['terrain', 'fence', 'erase', 'action']);
const TROUGH_ICON: Record<TroughKind, IconId> = { wood: 'trough_empty', big: 'trough_big', silo: 'trough_silo', bucket: 'trough_bucket' };
const ROLE_ICON: Record<WorkerRole, IconId> = { feed: 'feed', clean: 'broom', fix: 'hammer', vet: 'vet', guide: 'guide', photo: 'photo', guard: 'guard' };
/** Vanaf wanneer je welk personeel kunt aannemen, en wie een karretje kan krijgen. */
const STAFF_FROM: Record<WorkerRole, keyof typeof FEATURE> = { feed: 'keeper', clean: 'keeper', fix: 'wear', photo: 'photo', guide: 'guide', vet: 'vet', guard: 'guard' };
const CART_ROLES: WorkerRole[] = ['feed', 'clean', 'fix', 'vet'];
/** Zo lang moet de speler niets doen voor het hulphandje komt, zo lang blijft het, en zo lang duurt het tot het volgende. */
const HAND_AFTER = 25;
/** Zoveel tegel mag de rand van een pad verder weg liggen dan de dichtstbijzijnde rand om toch een bankje of bak te krijgen. */
const PATH_PULL = 0.2;
const HAND_SECONDS = 7;
const HAND_GAP = 80;
/** Verwaarlozing in seconden: eerst waarschuwen, daarna haalt de verzorger het dier op. */
const NEGLECT_WARN = 150;
const NEGLECT_GONE = 360;
/**
 * Rust: de figuren praten niet de hele tijd. Tussen twee meldingen uit zichzelf zit minstens ALERT_GAP
 * seconden, een wens moet al ALERT_AFTER seconden openstaan (iets wat kan wachten, zoals een slaapplek,
 * twee keer zo lang) en dezelfde melding komt pas na REPEAT_AFTER seconden terug.
 */
const ALERT_GAP = 80;
const ALERT_AFTER = 30;
const REPEAT_AFTER = 240;
const PEN_CLOSED_SECONDS = 45;
/**
 * Zo lang moeten een jongen en een meisje samen blij zijn voor er een jong komt, en zo lang blijft het daarna rustig:
 * samen eens in de vijf minuten. Vraagt het level om jongen, dan gaat het zoals vroeger, eens in de anderhalve minuut.
 */
const BIRTH_SECONDS = 200;
const BIRTH_REST = 100;
const BIRTH_FOR_GOAL: [number, number] = [50, 40];
/** Na een kunstje kun je zo lang (tellen) met nog een tik een spelletje met het dier beginnen. */
const PLAY_OFFER = 10;
/** De loopstand: zo hoog zijn je ogen als je op een bankje zit. */
const WALK_SIT_EYE = 0.42;
/** Zo hoog staat het water in de vijver van de fontein: daar plonst het muntje van een wens in. */
const WISH_WATER = 0.36;
/** Een bezoek aan de wc in de loopstand, in tellen vanaf de tik: de deur gaat dicht, plassen, de scheet, doortrekken, de deur gaat open, je staat weer buiten. */
const TOILET = { shut: 0.6, pee: 1.2, toot: 2.6, flush: 4, open: 4.9, out: 5.6 };
/**
 * De scheet op de wc (zie `toiletToot`): zo lang rammelt de deur (`loud`, zo lang als het geluid), na `end` tellen is
 * alles weer weg, en elk wolkje leeft `life` tellen. Per wolkje: waar het onderin begint (naast het midden) en hoe ver
 * het opzij drijft (in honderdsten van de breedte), hoe ver het opstijgt (honderdsten van de hoogte), hoe groot het
 * is, wanneer het komt (tellen) en hoe ver het draait (graden).
 */
const TOOT: { loud: number; end: number; life: number; puffs: [x: number, drift: number, rise: number, size: number, at: number, spin: number][] } = {
  loud: 1.1, end: 2.2, life: 1.35,
  puffs: [[-6, -14, 46, 30, 0, -30], [5, 12, 52, 34, 0.08, 24], [-14, -22, 36, 24, 0.18, 40], [12, 20, 40, 26, 0.27, -36], [-2, -6, 62, 38, 0.37, 18], [8, 16, 30, 22, 0.5, -22], [-9, -12, 44, 28, 0.64, 30]],
};
/** Hoeveel zinnetjes er zijn bij elke reactie van een gast in de loopstand (walk.guest.<soort>.<n>). */
const WALK_GUEST_LINES: Record<GuestPoke, number> = { dance: 2, jump: 2, spin: 2, laugh: 2, five: 2, clap: 2, bow: 2, wave: 2, selfie: 2, thumbs: 2, flex: 2, talk: 3 };
/** Om de zoveel seconden wordt er een dier ziek of ontsnapt er een; vaker als het level erom vraagt. */
const SICK_EVERY: [number, number] = [200, 320];
const SICK_FOR_GOAL: [number, number] = [35, 55];
const ESCAPE_EVERY: [number, number] = [280, 420];
const ESCAPE_FOR_GOAL: [number, number] = [45, 70];
/** Zoveel dieren van eerdere levels die terug moeten, staan er los bij de doelen; de rest samen in één regel. */
const BACK_ROWS = 2;
/** Staat er een dier achter het verkeerde hek, dan ontsnapt er veel vaker een. */
const ESCAPE_WRONG: [number, number] = [80, 130];
/** Is een hek kapot (een gat in het verblijf), dan loopt er nog sneller een dier door het gat naar buiten. */
const ESCAPE_BROKEN: [number, number] = [45, 80];
/** Is er een dier niet blij (bijvoorbeeld in een te klein verblijf), dan ontsnapt er ook wat eerder een. */
const ESCAPE_SAD: [number, number] = [170, 250];
/**
 * Zo lang (tellen) waarschuwt de verzorger voordat een dier echt naar het hek rent: het staat eerst onrustig naar het
 * hek te kijken. Zo kun je op de melding tikken en zien hoe het ontsnapt (zie letEscape en escapeNews).
 */
const ESCAPE_WARN = 3.5;
/** Zo lang (in tellen) laat een schoonmaker een vies dier aan de speler over voor hij het zelf gaat wassen. */
const WASH_AFTER = 90;
/** Zo dicht bij een los ding (een lamp, een bankje, een bak) moet je tikken om het met de gum weg te halen (tegels). */
const ERASE_REACH = 0.33;
/** Zo dik is een paal voor wie rondloopt: je loopt er makkelijk omheen (de helft van de breedte, in tegels). */
const POLE_HALF = 0.05;
const MAX_LITTER = 8;
/** Zoveel stuks afval kun je tegelijk in je handen hebben. */
const MAX_CARRY = 5;
const SEX_COLOR: Record<Sex, number> = { male: 0x4a90e2, female: 0xf06aa6 };
const FENCE_KIND: Record<string, EdgeKind> = { fence: 1, gate: 2, wall: 3, net: 4, glass: 5, window: 6, picket: 7, petgate: 8, safarigate: 9, electric: 10, powerbox: 11 };
const FENCE_SOUND = ['', 'fence', 'fence', 'stone', 'net', 'stone', 'stone', 'fence', 'fence', 'fence', 'electric.build', 'power.on'];
const NEED_ICON: Record<FenceNeed, IconId> = { wall: 'wall', net: 'net', glass: 'glass', electric: 'electric' };
const PATH = TERRAINS.indexOf('path');
const WATER = TERRAINS.indexOf('water');
const MUD = TERRAINS.indexOf('mud');
/** In welke wereld hoort een soort thuis? Dat volgt uit het level waarin je hem krijgt. */
/** Wat er bij de gasten kan gebeuren. Bij alles behalve het verdwaalde kind hoort een kaartje met een puzzeltje. */
type EventKind = 'schoolclass' | 'party' | 'celeb' | 'lost' | 'delivery' | 'photo' | 'build' | 'bedtime' | 'crates' | 'till' | 'mayor' | 'guess';
type CardEvent = Exclude<EventKind, 'lost'>;
const EVENT_KINDS: EventKind[] = ['schoolclass', 'party', 'celeb', 'lost', 'delivery', 'photo', 'build', 'bedtime', 'crates', 'till', 'mayor', 'guess'];
/**
 * Een puzzeltje dat bij een kaartje kan horen, en hoe het eruitziet (zie MiniOptions). `says`: dit puzzeltje heeft een
 * eigen vraag (een sleutel van EVENT_SAYS in lines.ts); zonder past het bij de gewone vraag van het evenement.
 * `label`: een eigen naam op het kaartje (anders die van het evenement).
 */
type MiniSetup = Pick<MiniOptions, 'kind' | 'animals' | 'first' | 'things' | 'guess'> & { says?: string; label?: string };
/** De plaatjes waarmee geteld, gerekend en gelegd wordt: voer voor de dieren, spullen van een feestje en van de bouwer. */
const FEED_THINGS: IconId[] = ['crate', 'hay', 'fruit', 'veg', 'fish'];
const PARTY_THINGS: IconId[] = ['balloon_red', 'cake', 'hat_party', 'balloon_blue', 'gift', 'balloon_yellow'];
const BUILD_THINGS: IconId[] = ['log', 'nail', 'wallbrick', 'hammer', 'trowel'];
/**
 * Elk evenement met een kaartje. `from`: vanaf welk level (een sleutel van FEATURE). `sound`: het geluid waarmee het
 * zich aankondigt. `minis`: de puzzeltjes die erbij passen; elke keer komt er een andere (zie pickMini). `coins`: de
 * munten als het lukt. `boost`: zoveel tellen meer gasten als het lukt. Wie erbij praat en wat die zegt, staat in
 * lines.ts (EVENT_SAYS).
 */
const EVENTS: Record<CardEvent, { from: keyof typeof FEATURE; icon: IconId; sound: string; minis: MiniSetup[]; coins: number; boost?: number }> = {
  // de klas: zie CLASS_TASKS voor wat ze kan vragen
  schoolclass: { from: 'schoolclass', icon: 'schoolclass', sound: 'guest.kid', minis: [{ kind: 'sum' }], coins: 4 },
  // de jarige: cadeautjes op volgorde of tellen, of een spelletje op het feest
  party: {
    from: 'party', icon: 'cake', sound: 'party', coins: 3,
    minis: [
      { kind: 'order', things: PARTY_THINGS }, { kind: 'count', things: PARTY_THINGS, says: 'party.count' }, { kind: 'memory', things: PARTY_THINGS, says: 'party.game' },
      { kind: 'pattern', things: PARTY_THINGS, says: 'party.game' }, { kind: 'scoops', says: 'party.scoops', label: 'event.scoops' },
    ],
  },
  // de beroemde gast: een woord, of hij wil iets weten over de dieren
  celeb: {
    from: 'celeb', icon: 'star', sound: 'fanfare', coins: 2,
    minis: [{ kind: 'spell' }, { kind: 'shadow', says: 'celeb.quiz' }, { kind: 'eat', says: 'celeb.quiz' }, { kind: 'sound', says: 'celeb.quiz' }, { kind: 'climate', says: 'celeb.quiz', label: 'event.climate' }],
  },
  // de vrachtwagen met voer: de kisten tellen, optellen, vergelijken of op volgorde zetten
  delivery: {
    from: 'schoolclass', icon: 'truck', sound: 'train.toot', coins: 6,
    minis: [{ kind: 'count', things: FEED_THINGS }, { kind: 'sum', things: FEED_THINGS }, { kind: 'more', things: FEED_THINGS }, { kind: 'order', first: 'count', things: FEED_THINGS }],
  },
  // de fotograaf van de krant: het woord onder de foto, een veel te donkere foto, of zijn foto's liggen door elkaar
  photo: { from: 'celeb', icon: 'photo', sound: 'camera', coins: 0, boost: 150, minis: [{ kind: 'spell' }, { kind: 'shadow', says: 'photo.shadow' }, { kind: 'memory', animals: true, says: 'photo.pairs' }] },
  // de bouwer is aan het timmeren: zijn spullen van klein naar groot, tellen, of het rijtje van zijn hek
  build: {
    from: 'window', icon: 'hammer', sound: 'fence', coins: 3,
    minis: [{ kind: 'order', first: 'size', things: BUILD_THINGS }, { kind: 'count', things: BUILD_THINGS, says: 'build.count' }, { kind: 'pattern', things: BUILD_THINGS, says: 'build.pattern' }],
  },
  // de verzorger telt de dieren als het donker wordt, of vraagt wie waar slaapt
  bedtime: {
    from: 'night', icon: 'moon', sound: 'animal.owl', coins: 3,
    minis: [{ kind: 'count', animals: true }, { kind: 'sum', animals: true }, { kind: 'bed', says: 'bedtime.bed' }, { kind: 'tank', says: 'crates.tank', label: 'event.tank' }],
  },
  // de verzorger heeft nieuwe kisten met voer: op volgorde zetten, of welk dier eet wat
  crates: {
    from: 'cart', icon: 'crate', sound: 'place', coins: 4,
    minis: [
      { kind: 'order', first: 'count', things: ['crate', 'hay', 'fruit'] }, { kind: 'order', first: 'size', things: FEED_THINGS }, { kind: 'eat', says: 'crates.eat' },
      { kind: 'climate', says: 'crates.climate', label: 'event.climate' }, { kind: 'tank', says: 'crates.tank', label: 'event.tank' },
    ],
  },
  // de kassier telt de munten in de kassa
  till: {
    from: 'upkeep', icon: 'coin', sound: 'coin', coins: 5,
    minis: [{ kind: 'sum', things: ['coin'] }, { kind: 'count', things: ['coin'] }, { kind: 'more', things: ['coin'] }, { kind: 'pay', says: 'till.pay', label: 'event.pay' }, { kind: 'tickets', says: 'till.tickets', label: 'event.tickets' }],
  },
  // de burgemeester wil weten hoe een dier heet, of alles over de dieren; daarna vertelt hij iedereen over het park
  mayor: {
    from: 'tower', icon: 'mayor', sound: 'fanfare', coins: 0, boost: 120,
    minis: [{ kind: 'spell', animals: true }, { kind: 'eat', says: 'mayor.quiz' }, { kind: 'bed', says: 'mayor.quiz' }, { kind: 'sound', says: 'mayor.quiz' }, { kind: 'sort', says: 'mayor.sort', label: 'event.sort' }, { kind: 'climate', says: 'mayor.quiz', label: 'event.climate' }],
  },
  // een gast laat je raden wat zijn lievelingsdier is (de hints komen uit guessMini); goed: hij loopt er meteen heen
  guess: { from: 'guess', icon: 'guess', sound: 'guest.kid', minis: [{ kind: 'guess' }], coins: 1 },
};
/** Wat een klas kan vragen. `guide`: de weg wijzen in het park zelf; de rest is een puzzeltje met een eigen kaartje. */
type ClassTask = 'sum' | 'count' | 'draw' | 'line' | 'quiz' | 'game' | 'guide';
const CLASS_TASKS: Record<Exclude<ClassTask, 'guide'>, { label: string; minis: MiniSetup[] }> = {
  // een som, met dingen of met de dieren uit het park
  sum: { label: 'event.schoolclass', minis: [{ kind: 'sum' }, { kind: 'sum', animals: true }] },
  // zijn alle kinderen er nog?
  count: { label: 'event.class.count', minis: [{ kind: 'count', things: ['guest'] }, { kind: 'sum', things: ['guest'] }] },
  // de naam van het dier bij de tekening, of van welk dier de getekende schaduw is
  draw: { label: 'event.class.draw', minis: [{ kind: 'spell', animals: true }, { kind: 'shadow', says: 'class.shadow' }] },
  // de kinderen in de rij, van klein naar groot, of een rijtje petjes dat verdergaat
  line: {
    label: 'event.class.line',
    minis: [{ kind: 'order', first: 'size', things: ['guest', 'cap_red', 'cap_blue'] }, { kind: 'pattern', things: ['cap_red', 'cap_blue', 'guest'], says: 'class.row' }, { kind: 'tickets', says: 'class.tickets' }],
  },
  // de klas leert over de dieren: wat eet het, wie slaapt waar, van wie is de schaduw, wie maakt dit geluid
  quiz: { label: 'event.class.quiz', minis: [{ kind: 'eat' }, { kind: 'bed' }, { kind: 'shadow' }, { kind: 'sound' }, { kind: 'climate' }] },
  // een spelletje met de klas
  game: { label: 'event.class.game', minis: [{ kind: 'memory', animals: true }, { kind: 'pattern' }, { kind: 'odd' }, { kind: 'more' }, { kind: 'sort', says: 'class.sort' }] },
};
/** De juf heeft een oranje vest aan, de meester een groene trui: zo lopen ze ook door het park. */
const TEACHER_SHIRT: Record<TeacherId, number> = { teacher: 0xf08a24, master: 0x4f9a5a };
const HOME = Object.fromEntries(LEVELS.map((l, i) => [l.reward, worldOf(i)])) as Record<SpeciesId, WorldId>;
// de dino's die erbij komen (zie BONUS) staan ook bij Dinoland, net als de dino's van de levels
for (const sp of DINOS) HOME[sp] ??= 'dino';
const between = ([lo, hi]: [number, number]): number => lo + Math.random() * (hi - lo);
/** De rand bij een sleutel van edgeKey ('h12,7'). */
const edgeOf = (key: string): Edge => {
  const [x, y] = key.slice(1).split(',').map(Number);
  return { o: key[0] as 'h' | 'v', x, y };
};
/** Het midden van het blok tegels waar een winkel op staat (bij iets op een rand: het midden van zijn tegel). */
const blockCenter = (shop: ShopSpot): [number, number] => [shop.x + shopTiles(shop)[0] / 2, shop.y + shopTiles(shop)[1] / 2];
/**
 * Hoeveel tegels een gebouw beslaat, [van west naar oost, van noord naar zuid], zoals shopSpan in data.ts, maar een
 * restaurant op een hoger niveau is groter (zie tierSpan in restaurantplan.ts). Rekent het spel aan een gebouw dat er
 * al staat, dan dit: anders verschuift of draait een groot restaurant alsof het het kleine was.
 */
const spanOf = (kind: ShopKind, rot = 0, tier: Tier = 1): [number, number] => (kind === 'restaurant' ? tierSpan(tier, rot) : shopSpan(kind, rot));
/** De sterren van het restaurant: zoveel goud als zijn niveau, de rest grijs (voor de kop van zijn menu en bij het groeien). */
const tierStars = (tier: Tier): string => TIERS.map(n => icon(n <= tier ? 'star' : 'star_empty')).join('');
/** Het staande balkje op de knop Groter en in het wolkje boven het restaurant: hoe ver het is met maaltijden voor het volgende niveau. */
const mealBar = (part: number): string => `<i class="meals"><b style="height:${Math.round(Math.max(0, Math.min(1, part)) * 100)}%"></b></i>`;
/** Zoveel dieren in nood staan er hooguit in het lijstje links; daaronder komt de knop voor gasten die de weg kwijt zijn. */
const NEEDS_SHOWN = 20;
/** Bij welke winkel hoort een wens van een gast? */
const NEED_KIND: Record<string, ShopKind> = {
  food: 'foodstall', drink: 'drinkstall', toilet: 'toilet', icecream: 'icecream', candy: 'candy', balloon: 'balloon', hat: 'hats', souvenir: 'souvenir', play: 'playground', sit: 'bench', look: 'fountain', ride: 'carousel',
  umbrella: 'umbrellas', shelter: 'shelter', paint: 'facepaint',
};

/** Elke handeling heeft een eigen cursor, zodat je ziet wat een tik gaat doen. */
const CUR: Record<string, string> = {
  grab: 'grab',
  grabbing: 'grabbing',
  fence: cursor('fence'),
  gate: cursor('gate'),
  wall: cursor('wall'),
  net: cursor('net'),
  glass: cursor('glass'),
  trough: cursor('trough_empty'),
  animal: cursor('paw'),
  erase: cursor('erase', 6, 24),
  broom: cursor('broom', 6, 26),
  pet: cursor('pet', 12, 10),
  feed: cursor('feed', 16, 8),
  menu: cursor('hand', 14, 5),
  move: cursor('move'),
  // een dier aan zijn nekvel dragen: de hand knijpt op de plek van de muis (zie scruff.ts)
  grip: cursor('grip', 16, 23),
  catch: cursor('catch', 20, 12),
  hammer: cursor('hammer', 8, 26),
  picker: cursor('picker', 5, 30),
  treat: cursor('treat', 24, 24),
  hose: cursor('hose', 40, 12),
  staff: cursor('keeper'),
};
for (const id of [...TERRAINS, ...BEDS, ...SHOPS, ...TOYS, ...DECORS]) CUR[id] = cursor(id);
for (const id of ['window', 'picket', 'petgate', 'safarigate', 'electric', 'powerbox'] as const) CUR[id] = cursor(id);
CUR[PYLON] = cursor(PYLON);
CUR[TRAIL_PICK] = cursor(TRAIL_PICK);
CUR.rake = cursor('rake', 6, 40);
CUR.snowball = cursor('snowball', 24, 27);

export interface SaveData {
  /**
   * 1 = het spel met veertien levels, 2 = vijftig levels, 3 = gebouwen van 2 bij 2, 4 = marktkramen van 2 bij 1,
   * 5 = attracties in allerlei maten (zie RESIZED_V5 in data.ts).
   */
  v: 1 | 2 | 3 | 4 | 5;
  level: number;
  fed: number;
  cleaned: number;
  terrain: number[];
  h: number[];
  vv: number[];
  /** `rot` (ook bij slaapplek, speelgoed en versiering): hoeveel kwartslagen het gedraaid staat. */
  troughs: { x: number; y: number; food: FoodId | null; amount: number; kind?: TroughKind; rot?: number }[];
  /** `dust` en `pace`: hoe stoffig het dier is en zijn eigen tempo daarin (zie care.ts). `seed`: zijn eigen getal, voor wat het het belangrijkst vindt. */
  animals: { species: SpeciesId; variant: Variant; gx: number; gy: number; hunger: number; name?: string; sick?: boolean; escaped?: boolean; nature?: Nature; rare?: Rare; dust?: number; pace?: number; seed?: number }[];
  poops: { gx: number; gy: number }[];
  /** `keeper`, `feeder` en `cleaner` komen uit oudere spellen, toen een werker bij één verblijf hoorde. */
  pens?: { tile: number; name: string; color?: number; keeper?: boolean; feeder?: boolean; cleaner?: boolean; murk?: number }[];
  /** Het personeel dat door het park loopt. */
  staff?: { role: WorkerRole; gx: number; gy: number; suit?: number; cart?: boolean; worked?: number }[];
  beds?: { x: number; y: number; kind: BedKind; rot?: number }[];
  toys?: { x: number; y: number; kind: ToyKind; rot?: number }[];
  /** `edge`: op een rand ('h', 'v') of op een hoek van een tegel ('c': alleen palen, zie POLE_DECOR). */
  decor?: { x: number; y: number; kind: DecorKind; edge?: 'h' | 'v' | 'c'; rot?: number; q?: number; color?: number }[];
  /** Natuur op een kwart tegel: `x`, `y` in vakjes (twee per tegel), `r` de draaiing in kwartslagen. */
  props?: { k: PropKind; x: number; y: number; r?: number }[];
  /**
   * `link`, `link2`, `via`, `via2`: de kabelbaan (zie CableEnd in cable.ts): de maatjes van een huisje en de tussenpalen op weg daarheen.
   * `tier` en `served`: het restaurant, op welk niveau het is (zonder: 1) en hoeveel maaltijden het heeft opgediend (zie restaurantplan.ts).
   */
  shops?: { x: number; y: number; kind: ShopKind; sells?: string[]; edge?: 'h' | 'v'; turned?: boolean; face?: number; rot?: number; manual?: boolean; dirt?: number; link?: [number, number]; link2?: [number, number]; via?: [number, number][]; via2?: [number, number][]; tier?: number; served?: number }[];
  sold?: Record<string, number>;
  soldAt?: Record<string, number>;
  soldAll?: number;
  rides?: Record<string, number>;
  litter?: { gx: number; gy: number }[];
  /** De gasten die in het park liepen toen het spel werd bewaard. */
  guests?: GuestSave[];
  /** Versleten hekken: per rand de fase (1, 2 of 3). */
  wear?: Record<string, number>;
  coins?: number;
  debt?: number;
  born?: number;
  healed?: number;
  caught?: number;
  tidied?: number;
  /** De naam van de speler, als die is ingevuld. */
  player?: string;
  /** Afmetingen van het park toen dit is opgeslagen; oudere spellen waren 14 bij 14 of 20 bij 20. */
  gw?: number;
  gh?: number;
  /** De stroken grond die erbij gekocht zijn. */
  land?: Side[];
  /** Hoe laat het is in het park (in tellen sinds het begin): daar hangen dag, nacht en het seizoen aan. */
  time?: number;
  /** Het gastenboek: per diersoort hoeveel gasten er een tekening van hebben achtergelaten. */
  book?: Record<string, number>;
  /** De dieren waarvan het weetje al verteld is, en uitleg die al gegeven is. */
  facts?: string[];
  told?: string[];
  /** Hoe graag schoolklassen komen (0 tot 3). */
  fans?: number;
  /** De sterren van het park (1 tot 5), zodat het feestje bij het openen niet opnieuw komt. */
  stars?: number;
  /** De avondfeesten die al geweest zijn (zie PARTY.levels in party.ts), zodat een feest niet terugkomt. */
  parties?: number[];
  /** Sneeuwpoppen die de speler zelf heeft gebouwd (alleen in de winter). */
  snowmen?: SnowSave[];
  /** De overwegen: per tegel welk soort pad eronder ligt (het nummer in TERRAINS). Zonder dit is het het gewone pad. */
  cross?: [number, number][];
  /** Het safarispoor: de tegels waar het ligt (zie trail.ts). */
  trail?: number[];
  /** De safaripoorten die het safarispoor zelf maakte: per rand (de sleutel van edgeKey) welk hek er stond. */
  trailWas?: [string, number][];
}

export const slotKey = (slot: number): string => `zoo-slot-${slot}`;

interface TroughObj extends Trough {
  food: FoodId | null;
  kind: TroughKind;
  mesh: TroughMesh;
  /** Hoeveel kwartslagen het gedraaid staat (ook bij slaapplek, speelgoed en versiering). */
  rot?: number;
}
interface BedObj {
  x: number;
  y: number;
  kind: BedKind;
  mesh: THREE.Object3D;
  rot?: number;
}
interface DecorObj {
  x: number;
  y: number;
  kind: DecorKind;
  /** Een paal of bord staat op een rand van tegel (x, y): 'h' is de noordrand, 'v' de westrand. Een paal kan ook op de noordwesthoek staan: 'c'. */
  edge?: 'h' | 'v' | 'c';
  mesh: THREE.Object3D;
  rot?: number;
  /** Iets kleins staat in een kwart van de tegel: 0 = noordwest, 1 = noordoost, 2 = zuidwest, 3 = zuidoost. */
  q?: number;
  /** De kleur die de speler koos voor een vlag (een plek in FLAG_COLORS) of voor de vlaggetjes aan deze paal (BUNTING_COLORS); 0 of niets is de gewone. */
  color?: number;
}
/** Waar iets op zijn tegel staat: midden in zijn kwart, of (zonder kwart) midden op de tegel. */
const quarterAt = (q?: number): [number, number] => (q === undefined ? [0.5, 0.5] : [0.25 + 0.5 * (q & 1), 0.25 + 0.5 * (q >> 1)]);
/** Het kwart van de tegel onder de vinger. */
const quarterOf = (gx: number, gy: number): number => (gx - Math.floor(gx) >= 0.5 ? 1 : 0) + (gy - Math.floor(gy) >= 0.5 ? 2 : 0);
/** De groepen onder de knop Park, met hun plaatje. Klein, Handig en Speeltuin zet je anders neer dan de rest. */
const PARK_GROUP_ICON: Record<string, IconId> = { green: 'tree', water: 'pond', art: 'flag', light: 'lantern', small: 'parkprops', signs: 'signpost', service: 'toilet', play: 'slide' };
/** Natuur: een graspol, steen of boom. `sx`, `sy`: het vakje linksboven (twee vakjes per tegel). */
interface PropObj {
  kind: PropKind;
  sx: number;
  sy: number;
  rot: number;
}
/** Bij elk natuurding het plaatje van de knop; boom, den, palm en rots lenen dat van het park. */
/** Het staande balkje naast een wens in het menu van het dier: hoe voller, hoe beter het gaat. */
/**
 * Het staande balkje naast een wens in het menu van het dier. Het heeft vier standen, zodat je het in één oogopslag
 * ziet: slecht (rood, een kwart), matig (oranje, half), goed (lichtgroen, driekwart) en vol (groen).
 */
const meter = (level: number): string => {
  const step = level >= 0.9 ? 3 : level >= 0.6 ? 2 : level >= 0.3 ? 1 : 0;
  return `<i class="meter ${['low', 'mid', 'good', 'full'][step]}"><b style="height:${(step + 1) * 25}%"></b></i>`;
};
/** Het plaatje bij bomen, planten en stenen in de wens van een dier. */
const WILD_ICON: Record<WildKind, IconId> = { tree: 'oak', plant: 'tuft', stone: 'stone' };
/**
 * Het plaatje van een natuurwens. Bij de boom en de steen staat er klein het plaatje van de knop Natuur bij, zodat
 * je weet waar je hem vindt: een boom staat ook bij Park, en een rots ook bij Speelgoed en Slaapplek.
 */
/**
 * Het plaatje van een speelgoedwens (ook de warmtelamp en het ijsblok). Er staat klein het plaatje van de knop
 * Speelgoed bij, zodat je weet waar je het vindt: een rots of een vijver staat ook bij Natuur, Park en Slaapplek.
 * Bij de bal zelf hoeft dat niet: dat is hetzelfde plaatje.
 */
/** Klein het plaatje van een hoofdknop bij een wens: daar vind je wat het dier wil (zie `.from` in style.css). */
const fromKnop = (knop: IconId): string => `<i class="from">${icon(knop)}</i>`;
/** De warmtelamp, het ijsblok en het waterfilter staan bij Verzorging (met de lamp op de knop), de rest bij Speelgoed (de bal). */
const toyKnop = (kind: string): IconId => (CARE_TOYS.includes(kind as ToyKind) ? 'lamp' : 'ball');
/** De werelden van het dierenboek, in de volgorde van SPECIES: steeds tien soorten, en dan het aquarium. */
const BOOK_WORLDS = [...WORLDS, 'aqua'] as const;
const toyIcon = (kind: string): string => icon(kind as IconId) + (kind === toyKnop(kind) ? '' : fromKnop(toyKnop(kind)));
const wildIcon = (kind: WildKind): string => icon(WILD_ICON[kind]) + (kind === 'plant' ? '' : `<i class="from">${icon('tuft')}</i>`);
const PROP_ICON: Record<PropKind, IconId> = { tuft: 'tuft', daisies: 'daisies', fern: 'fern', shrub: 'shrub', pebbles: 'pebbles', stone: 'stone', oak: 'oak', fir: 'pine', coco: 'palm', crag: 'boulder',
  // het kleine spul voor het park heeft een plaatje met dezelfde naam
  pot: 'pot', gnome: 'gnome', pinwheel: 'pinwheel', ducky: 'ducky', birdhouse: 'birdhouse', can: 'can', bucket: 'bucket', snail: 'snail', crate: 'crate',
  horsetail: 'horsetail', cycad: 'cycad', lavarock: 'lavarock' };
/** Eén natuurding in een wolkje of in het menu van een dier, met klein het plaatje van de knop Natuur erbij. */
const propAskIcon = (kind: PropKind): string => icon(PROP_ICON[kind]) + (kind === 'tuft' ? '' : `<i class="from">${icon('tuft')}</i>`);
interface ToyObj {
  x: number;
  y: number;
  kind: ToyKind;
  mesh: THREE.Object3D;
  rot?: number;
  /** Tot dit moment speelt er een dier mee: het ding beweegt. */
  playUntil?: number;
  /** Naar welke kant de hoepel gedraaid staat. Bij speelgoed dat zelf beweegt: de kant waar het dier dat ermee speelt naartoe kijkt. */
  facing?: number;
  /** Sinds dit moment wordt ermee gespeeld: speelgoed dat zelf beweegt telt vanaf hier (net als het dier). */
  playFrom?: number;
  /** Hoe het beweegt: 0 = een dier zit of staat erop, 1 = een dier geeft er stootjes tegen, -1 = jij gaf er een tik op. */
  hits?: number;
  /** De slingerbal: aan welke kant hij hing voor dit dier kwam (de `facing` van toen). */
  was?: number;
  /** De losse stukken (de ballen, de liggende stam, de autoband): die rollen echt door het verblijf. */
  loose?: LoosePiece[];
  /** Ligt er een los stuk niet op zijn plek? Alleen dan is er iets te bewegen. */
  live?: boolean;
}
/** Een los stuk van speelgoed: waar het nu ligt en hoe het rolt. Alleen het beeld beweegt; het speelgoed zelf houdt zijn tegel. */
interface LoosePiece {
  obj: THREE.Object3D;
  /** De straal: zo hoog ligt het midden, en zo snel draait het stuk bij het rollen. */
  r: number;
  /** De eigen plek, gemeten in het speelgoed zelf (dat draait mee met `rot`). */
  hx: number;
  hz: number;
  /** Een stam: zo ligt hij gedraaid. Hij rolt alleen dwars op zijn lengte; een bal rolt alle kanten op. */
  turn: number;
  line: boolean;
  /** Een autoband: die rolt rechtop. `yaw`: naar welke kant hij gedraaid staat, `spin`: hoe ver hij om zijn as gerold is. */
  wheel: boolean;
  yaw: number;
  spin: number;
  /** Waar het stuk nu ligt, in tegels vanaf het midden van de eigen tegel, en hoe snel het gaat. */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  /** De bal stuitert: zo hoog is hij nu, en zo snel gaat hij omhoog. */
  h: number;
  vh: number;
  /** De stam: hoe ver hij van zijn plek gerold is, hoe snel, en hoe ver hij naar elke kant kan. */
  s: number;
  vs: number;
  lo: number;
  hi: number;
  /** De weg terug naar de eigen tegel (tegel voor tegel) en hoe ver de bal daarop is; null zolang hij vrij rolt. */
  route: number[] | null;
  step: number;
  /** Zoveel seconden is de bal al op weg naar huis. */
  homing: number;
  /** Ligt het stuk stil op zijn eigen plek? */
  home: boolean;
}
/**
 * Hoe een bal rolt: zo hard valt hij na een stuit, zo snel remt hij af (`brake` altijd, `drag` meer naarmate hij
 * harder gaat), zoveel snelheid houdt hij over tegen het hek (`wall`) en op de grond (`bounce`), en zo snel rolt hij naar huis.
 */
const BALL = { gravity: 9, brake: 0.9, drag: 0.7, wall: 0.65, bounce: 0.5, home: 1.1 };
/**
 * Hoe een stam rolt: hij wil terug naar zijn plek (`pull`) en remt af (`damp`). Zo ver kan hij op de eigen tegel
 * (`near`) en met een vrije tegel ernaast (`far`). Met `kick` keer die ruimte als snelheid rolt hij er net niet tegenaan.
 */
const LOG = { pull: 4, damp: 2.4, near: 0.3, far: 0.8, kick: 3.8 };
/** Zo hoog zitten je ogen boven een bankje of stoel als je in de loopstand ergens in zit (tegels). */
const SIT_EYE = 0.38;
/** In het treintje zit je zoveel hoger: anders kijk je tegen de achterkant van de locomotief aan. */
const TRAIN_VIEW = 0.28;
/** Zoveel tellen is een dier extra blij na een hapje van de trainer in de show. */
const SHOW_GLEE = 20;
interface ShopObj extends ShopSpot {
  mesh: THREE.Object3D;
  /** Hoe vies de kraam is (0 tot DIRT_MOST); vanaf 1 is hij vies en koopt een derde van de gasten er niets meer. */
  dirt?: number;
  dirtShown?: boolean;
  /** Tot dit moment is het hier feest: slingers en taart. */
  partyUntil?: number;
  /** Staat het niet aan een pad dat gasten kunnen bereiken? Dan hangt er een bordje boven. */
  off?: boolean;
  warn?: HTMLElement;
  /** Een treinhalte waar geen trein komt: er ligt geen spoor langs (of te weinig). Dan hangt er een bordje met rails boven. */
  noRails?: boolean;
  railWarn?: HTMLElement;
  /** Het poppetje dat in de kraam werkt, als er een is. */
  vendor: Vendor | null;
  /** Het personeel van het restaurant: de kok, de ober en de muzikant (zie restaurantcrew.ts). */
  crew?: RestaurantCrew;
  /** De trainer op het podium van de tribune (zie showtime.ts). */
  trainer?: Trainer;
  /**
   * De tribune: de klok van de show, het hoeveelste kunstje, wanneer het volgende komt, over hoeveel tellen de
   * trainer de hapjes loslaat (`toss`), en het bordje erboven als de dieren niet kunnen (sip of slapend).
   */
  show?: { clock: ShowClock; n: number; next: number; toss: number | null; badge: HTMLElement | null; mood: string };
  /** Een huisje van de kabelbaan: waar zijn maatje staat, ten opzichte van dit huisje (zie cablePairs). */
  link?: [number, number];
  /** Een tussenstation van de kabelbaan heeft een tweede maatje. */
  link2?: [number, number];
  /**
   * De tussenpalen van de kabel naar `link` en naar `link2`: de tegel van elke paal ten opzichte van dit huisje, op
   * volgorde vanaf dit huisje. Staat er nog geen maatje, dan zijn het de palen van het stuk in aanbouw.
   */
  via?: [number, number][];
  via2?: [number, number][];
}
/** Een tussenpaal van de kabelbaan: de tegel, bij welk huisje hij bewaard staat, in welk lijstje en de hoeveelste daarin. */
interface Pylon {
  x: number;
  y: number;
  house: ShopObj;
  key: 'via' | 'via2';
  i: number;
}
/** Een rijtje tussenpalen uit een bewaard spel: alleen wat echt een rijtje van twee getallen is. */
const viaFrom = (list: unknown): [number, number][] | undefined => {
  const ok = Array.isArray(list) ? list.filter(p => Array.isArray(p) && p.length === 2).map((p): [number, number] => [Number(p[0]), Number(p[1])]) : [];
  return ok.length ? ok : undefined;
};
interface PoopObj {
  gx: number;
  gy: number;
  mesh: THREE.Object3D;
}
/** Een verblijf met een naam. De naam zie je als je op het verblijf tikt. */
interface Pen {
  name: string;
  /** De kleur van het hek: een plek in FENCE_COLORS (0 = de gewone kleur). */
  color: number;
  region: Region;
  cx: number;
  cy: number;
  /** De achterste hoek, waar het bordje 'dicht' boven hangt. */
  ax: number;
  ay: number;
  sign: HTMLElement;
  /** Tot dit moment (speltijd) mogen er geen nieuwe dieren in. */
  closedUntil: number;
  /** Per soort: hoe lang een jongen en een meisje al samen blij zijn. */
  love: Record<string, number>;
  /** Hoe vies het water is, als het een bak van glas is: 0 (helder) tot 1 (zie MURK). */
  murk: number;
}

const sexOf = (a: Animal): Sex => (a.variant === 'male' || a.variant === 'young_m' ? 'male' : 'female');
const penCap = (region: Region): number => Math.max(2, Math.floor(region.tiles.length / 2));
/** Er staat niemand bij dit verblijf te kijken. */
const NOBODY: Guest[] = [];

export class Game implements AnimalWorld, GuestWorld, WorkerWorld {
  readonly grid = Object.assign(new Grid(), { tube: TUBE, walk: isPath });
  troughs: TroughObj[] = [];
  animals: Animal[] = [];
  poops: PoopObj[] = [];
  litter: PoopObj[] = [];
  beds: BedObj[] = [];
  toys: ToyObj[] = [];
  decors: DecorObj[] = [];
  shops: ShopObj[] = [];
  pens: Pen[] = [];
  level = 0;
  fed = 0;
  cleaned = 0;
  born = 0;
  healed = 0;
  caught = 0;
  tidied = 0;
  /** Verkocht in dit level: per ding (alleen als de gast er precies om vroeg), per soort kraam, en alles bij elkaar. */
  sold: Record<string, number> = {};
  soldAt: Record<string, number> = {};
  /** Hoeveel gasten er in dit level een ritje maakten, per soort attractie (voor een doel als 'acht gasten in de zweefmolen'). */
  rides: Record<string, number> = {};
  soldAll = 0;
  coins = START_COINS;
  /** Wat het park net heeft uitgegeven en nog niet heeft terugverdiend. */
  debt = 0;
  stats: Stats = emptyStats();
  tool: ToolId = 'hand';

  private option = { trough: 'wood', action: 'broom', terrain: 'mud', fence: 'fence', fenceMode: 'box', bed: 'straw', toy: 'ball', care: 'lamp', prop: 'tuft', ride: 'slide', rideGroup: 'play', staff: 'feed', decor: 'tree', decorGroup: 'green', terrainGroup: 'pen', shop: 'foodstall', animal: '', sex: 'male', world: 'farm' };
  private puddles: { mesh: THREE.Mesh; life: number }[] = [];
  private bubbles = new Map<Animal, HTMLElement>();
  private guestBubbles = new Map<Guest, HTMLElement>();
  private hud: Hud;
  private guests: GuestManager;
  /** De weg voor de poort, met het verkeer: alleen om naar te kijken. */
  private road: Road;
  /** De zachte schaduwvlekjes onder de dieren en de mensen (zie blobs.ts). Uitzetten om te vergelijken: `__zoo.blobs.on = false`. */
  readonly blobs: BlobShadows;
  private clock = 0;
  private tick = 0;
  private saveIn = 5;
  private zzzIn = 1.5;
  private chatterIn = 6;
  /**
   * Versleten hekken (rand -> fase 1, 2 of 3; zie wear.ts), het soort hek dat daar stond toen het begon te slijten, en
   * de verblijven waar een hek helemaal kapot is (met hoe je dat hek maakt).
   */
  private wear = new Map<string, number>();
  private wornKind = new Map<string, number>();
  private broken = new Map<number, Mend>();
  private wearIn = WEAR.first;
  /** Waar water uit een gebarsten bak druppelt (aan de droge kant van het glas), en over hoeveel tellen de volgende druppels komen. */
  private leaks: [number, number][] = [];
  private leakIn = 0;
  /** Afval dat je hebt opgeraapt en nog naar een afvalbak moet. */
  private carry = 0;
  /** Dingen die even opveren omdat ze gebruikt worden. */
  private pulses: { mesh: THREE.Object3D; from: number; until: number; amp: number }[] = [];
  private babbleIn = 8;
  private calledAt = -999;
  /** Wanneer de speler voor het laatst bij zijn naam is genoemd vóór een melding. */
  private namedAt = 0;
  private shuffleIn = 70;
  private sickIn = between(SICK_FOR_GOAL);
  private escapeIn = between(ESCAPE_FOR_GOAL);
  /** Een sterk dier duwt het hek om: op dat moment (speltijd) valt dat stuk hek om en is het kapot. */
  private pushes: { a: Animal; e: Edge; out: 1 | -1; at: number }[] = [];
  /** Een dier dat de bewaker niet thuis kon brengen: tot dit moment probeert geen bewaker het opnieuw. */
  private guardRest = new Map<Animal, number>();
  private celebrating = false;
  private toolsKey = '';
  /** Tot dit moment knippert de veger, omdat er net op een poepje is getikt. */
  private nudge = 0;
  /** De prijskaartjes boven de stroken grond die te koop zijn. */
  private landSigns = new Map<Side, HTMLElement>();
  /** Wat je dit level hebt vrijgespeeld voor het park en bij de winkels: daar staat een sterretje op. */
  private fresh = new Set<string>();
  private fullAt = 0;
  /** De knop waarvan de keuzerij nog open staat nadat er iets is neergezet (het handje is dan aan). */
  private linger: ToolId | null = null;
  /** Het poepje of afval onder de muis of vinger: dat licht op. */
  private hoverPoop: PoopObj | null = null;
  private hoverWorn: Edge | null = null;
  /** Dieren die hulp nodig hebben, de dringendste eerst; en het dier waar de knop je net heen bracht. */
  private needy: Animal[] = [];
  /** Alle dieren in nood; `needy` is daarvan één per diersoort (wat je links in beeld ziet). */
  private needyAll: Animal[] = [];
  private marked: { a: Animal; until: number } | null = null;
  private savedPens: { tile: number; name: string; color?: number; murk?: number }[] = [];
  /** Het personeel, en de klussen die al iemand doet. */
  workers: Worker[] = [];
  private claimed = new Set<object>();
  private gateHintAt = -99;
  private guideShown = false;
  /** Het uur van de dag (telt door); elk uur krijgen de werkers loon. */
  private hour = 0;
  /** Tot welk level er modellen zijn; daarna is het vrij spelen. */
  private maxLevel: number;
  /** Het level uit het opgeslagen spel; dat kan hoger zijn dan er nu levels zijn. */
  private savedLevel = 0;
  /** Het dier dat je aan het verplaatsen bent. */
  private moving: Animal | null = null;
  /** De tijd in het park loopt door over opslaan heen: `timeBase` is wat er al op de klok stond. */
  private timeBase = 0;
  private season: Season = 'summer';
  private seasonTold = false;
  /** Het weer: over zoveel tellen begint een bui, zo lang regent het nog, zo lang staat de regenboog er nog. */
  private rainIn = RAIN_EVERY[0] * 0.6;
  private rainLeft = 0;
  private rainbow = 0;
  private wet = 0;
  private skyKey = '';
  rainPuddles: { gx: number; gy: number; mesh: THREE.Mesh; life: number }[] = [];
  /** Het gastenboek, de weetjes die al verteld zijn en uitleg die al gegeven is. */
  private book: Record<string, number> = {};
  private facts = new Set<string>();
  /** De echte foto's en filmpjes per diersoort (zie echt.ts); leeg tot de lijst binnen is, of zonder internet. */
  private real: Record<string, RealAnimal> = {};
  private told = new Set<string>();
  /** Bijzondere gasten: over zoveel tellen komt er weer een klas, een feestje, een beroemde gast of een verdwaald kind. */
  private eventIn = 120;
  /** Dit park komt uit een opgeslagen spel: wat er al was, wordt bij het openen niet opnieuw aangekondigd. */
  private resumed = false;
  private lastEvent = '';
  private boostUntil = 0;
  /** De sterren van het park (1 tot 5), de rustige score erachter, en over hoeveel tellen er weer gekeken wordt. */
  stars = 3;
  starScore = scoreOf(3);
  starIn = STAR_EVERY;
  /** Er ging een ster af: de gastvrouw geeft straks een tip. */
  private starTip = false;
  private starShown: number | null = -1;
  /** Het kaartje van een evenement dat nu op het scherm ligt: de speler mag helpen of het wegklikken. */
  private offer: { kind: EventKind; who: Guest | null; until: number; ask: Line } | null = null;
  /** Bij elke klas hoort een juf of een meester: die stelt de vraag, zegt hoe het ging en neemt afscheid. */
  private classTeacher = new WeakMap<Guest, TeacherId>();
  /** Wat de vorige klas vroeg, en welke variant van een zin het laatst klonk: zo is het elke keer anders. */
  private lastTask: ClassTask | '' = '';
  private lastSaid = new Map<string, number>();
  /** De klas zoekt een dier: de speler wijst de weg door op het goede verblijf te tikken. */
  private guideAsk: { species: SpeciesId; teacher: Guest; until: number } | null = null;
  /** De schoolbus is onderweg: zodra hij voor de poort stilstaat, stapt deze klas uit (na `until` komt ze te voet). */
  private classDue: { n: number; teacher: TeacherId; until: number } | null = null;
  /** Hoe graag schoolklassen komen (0 tot 3): had een klas het leuk, dan komt er vaker een klas, met meer kinderen. */
  private classFans = 0;
  private guestBadges = new Map<Guest, HTMLElement>();
  /** De kinderboerderijen: welke verblijven het zijn en waar gasten naar binnen kunnen. */
  private petRegions = new Set<number>();
  private petSpots: PetSpot[] = [];
  /** Padtegels waar iets te zien is (voor de gids en de fotograaf), en wanneer dat lijstje gemaakt is. */
  private spots: number[] = [];
  private spotsAt = -99;
  /** Het hulphandje: wanneer de speler voor het laatst iets deed, wanneer het handje er was en waar het naar wijst. */
  private lastInput = 0;
  private handAt = -HAND_GAP;
  private handOn: { gx: number; gy: number; h: number } | null = null;

  // figuren
  /** Wat de figuren nog te zeggen hebben, met de rust ertussen (zie calm.ts). */
  private lines = new Calm<Line>();
  private said = new Map<string, number>();
  private quietUntil = 0;
  /** Tot dit moment komt er uit zichzelf geen nieuwe melding. */
  private calmUntil = 0;
  /** Vanaf dit moment mag er weer een complimentje tussendoor komen. */
  private cheerAt = 90;
  private goalIdx = -2;
  /** Dieren van eerdere levels die nu ontbreken (zie keptAnimals): die staan bovenaan bij de doelen. */
  private back: Goal[] = [];
  /** Zijn er veel dieren weg, dan staan de eerste twee er los en is dit één regel voor de rest (n: hoeveel soorten nog). */
  private backRest: Goal | null = null;
  private unmet = new Map<Animal, { wish: WishId | null; since: number }>();
  private reacted = new Map<Animal, number>();

  // invoer
  private pointers = new Map<number, { x: number; y: number }>();
  private drag: { id: number; sx: number; sy: number; moved: boolean; pan: boolean; paint: boolean } | null = null;
  private pinch: { dist: number; cx: number; cy: number } | null = null;
  private stroke = new Map<string, { lo: number; hi: number }>();
  /**
   * Het hek dat je nu sleept. Het volgt één lijn van het raster (`axis`, op `fixed`), vanaf `from`.
   * Pas als je een flink stuk opzij gaat, slaat het de hoek om.
   */
  private line: { gx0: number; gy0: number; e0: Edge | null; axis: 'h' | 'v' | null; fixed: number; from: number } | null = null;

  /** Blaadjes harken, een sneeuwpop bouwen en de lampjes uit en aan doen (zie parkplay.ts). */
  private park!: ParkPlay;
  /** De loopstand: zelf als bezoeker door het park lopen (zie walkmode.ts). Staat standaard uit. */
  private walk!: WalkMode;
  /** Wanneer een dier voor het laatst iets deed voor de loper. */
  private walkPoked = new WeakMap<Animal, number>();
  /** Spelen met een dier in de loopstand (animalplay.ts), en wanneer een dier na een kunstje 'Speel met mij!' zei. */
  private animalPlay!: AnimalPlay;
  private playOffer = new WeakMap<Animal, number>();
  /** Wat de loper in zijn hand heeft (zie walkhand.ts), en wanneer hij voor het laatst iets kocht. */
  private hand!: WalkHand;
  private walkBoughtAt = -99;
  /** Het gereedschap in je handen in de loopstand: de bezem, de prikker, de voeremmer en de tuinslang (walktool.ts). */
  private walkTool!: WalkTool;
  /** Wat je in de loopstand ziet gebeuren als je iets aantikt: een muntje, vlinders, iets wat in de bak vliegt (walkfx.ts). */
  private walkFx!: WalkFx;
  /** Dinoland: brullende dino's, gasten die schrikken, paniek als er een dino uitbreekt, en het stroomhek (zie dinos.ts). */
  private dinos!: Dinos;
  /**
   * Het spoor (zie rails.ts). `crossLook`: per overweg welk soort pad eronder ligt. `railsKey`: het spoor en de haltes
   * van de laatste keer dat de routes zijn uitgezocht; `railsIn`: over zoveel tellen wordt er weer gekeken of er iets
   * veranderd is (ook een hek dwars over het spoor, of een pad naar een halte). `crossings`: de overwegen, en welke nu
   * dicht zijn; `bellIn`: over zoveel tellen rinkelt daar de bel weer.
   */
  private crossLook = new Map<number, number>();
  private railsKey = '';
  private railsIn = 0;
  /**
   * Het safarispoor (zie trail.ts). `trailWas`: per safaripoort die het spoor zelf maakte, welk hek er stond (dat
   * komt terug als het spoor weg is). `trailFlash`: zo lang licht het spoor nog op. `trailErasing`: de gum is op het
   * spoor neergezet (op deze tegel, of -1), en een veeg van daaraf haalt alleen spoor weg.
   */
  private trailWas = new Map<string, number>();
  private trailFlash = 0;
  private trailErasing = -1;
  /** De gum is op een pad of het spoor begonnen: een veeg haalt dan alleen pad en spoor weg (geen hek, geen bak). */
  private groundErasing = false;
  private crossings: number[] = [];
  private crossShut = new Set<number>();
  private bellIn = 0;

  constructor(private view: View, private slot: number, data: SaveData | undefined, onHome: () => void, private player = data?.player ?? '') {
    this.park = new ParkPlay(this.parkHost());
    // de lijst met echte foto's en filmpjes (klein); de beelden zelf komen pas als je ze bekijkt
    void realAnimals().then(real => (this.real = real));
    const missing = LEVELS.findIndex(l => !hasSpecies(l.reward));
    this.maxLevel = missing < 0 ? LEVELS.length : missing;
    this.hud = new Hud({
      tool: (id, row, option) => this.selectTool(id as ToolId, row, option),
      home: () => void this.save().then(onHome),
      goal: i => this.explainGoal(i),
      need: i => this.gotoNeed(i),
      turn: dir => this.view.rotate(dir),
      spin: () => this.spinGhost(),
      walk: () => this.walk.toggle(),
    });
    this.hud.onStars = () => this.showStars();
    // wie in de glazen tunnel loopt, loopt lager: het beeld weet waar de tunnels liggen
    setSink((gx, gy) => this.view.sink(gx, gy));
    this.guests = new GuestManager(this.view.scene, this);
    this.dinos = new Dinos(this.dinoHost());
    this.road = new Road(this.view.scene);
    this.blobs = new BlobShadows(this.view.scene);
    this.view.crossLooks = this.crossLook;
    if (data) this.load(data);
    // een ouder spel: daar reed het treintje nog over het pad. De bouwer zegt één keer dat het nu rails nodig heeft
    if (data && !this.told.has('rails') && this.shops.some(s => s.kind === 'station') && !this.grid.terrain.some(isRail)) {
      this.told.add('rails');
      this.lines.push(say.trainOld());
    }
    // een ouder spel met een station van de safaritrein: de bouwer zegt één keer dat je nu zelf een spoor voor de jeep
    // kunt vegen, en er staat een sterretje op de knop Safari tot je het spoor gekozen hebt
    if (data && !this.told.has('trail') && this.shops.some(s => s.kind === 'safari')) {
      this.told.add('trail');
      this.lines.push(say.trailNew());
      this.fresh.add(TRAIL_PICK);
    }
    this.season = this.seasonNow();
    this.view.setSeason(this.season);
    // (een sneeuwpop uit een ouder, kleiner raster schuift mee met het park, net als de rest: zie load)
    const snowX = data ? Math.floor((W - (data.gw ?? 14)) / 2) : 0, snowY = data ? H - (data.gh ?? 14) : 0;
    this.park.restore(data?.snowmen?.map(s => ({ ...s, gx: s.gx + snowX, gy: s.gy + snowY })));
    // een ouder spel dat al verder is: even vertellen dat de dieren nu iets leuks willen
    if (data && this.has('fun') && !this.toys.length) this.lines.push(say.funNew());
    if (data && this.has('climate') && !this.toys.some(toy => toy.kind === 'lamp' || toy.kind === 'icebox')) this.lines.push(say.climateNew());
    this.startPath();
    this.view.paintTerrain(this.grid);
    this.syncPens(false);
    // een ouder spel, van voor de natuur: de tuinman zet in elk verblijf alvast neer wat de dieren willen
    if (data && data.props === undefined && this.has('wild')) {
      this.plantAll();
      this.lines.push(say.wildNew());
    }
    // een ouder spel, van voor elke soort zijn eigen smaak had: de tuinman past het groen en de stenen in elk verblijf
    // één keer gratis aan, en de verzorger vertelt dat de dieren kieskeuriger zijn geworden
    if (data && !this.told.has('keys')) {
      if (this.has('wild')) this.tuneWild();
      if (this.has('fun') && this.animals.length) this.lines.push(say.keysNew());
    }
    this.told.add('keys');
    // een ouder spel, van voor de lievelingsnatuur: wat er staat wordt de lieveling van wie er woont, de tuinman
    // vult één keer gratis aan, en de verzorger vertelt het
    if (data && !this.told.has('favs') && this.has('wild')) {
      this.favorWild();
      this.tuneWild();
      if (this.animals.length) this.lines.push(say.favsNew());
    }
    this.told.add('favs');
    this.syncWear();
    this.syncLand();
    this.refreshGoals();
    this.refreshTools();
    this.attachInput(this.view.renderer.domElement);
    this.walk = new WalkMode(this.walkHost());
    this.animalPlay = new AnimalPlay(this.playHost());
    this.hand = new WalkHand({
      view: this.view,
      float: (html, x, y, cls) => this.hud.float(html, x, y, cls),
      gait: () => this.walk.gait,
      pic: id => this.productIcon(id),
    });
    this.walkTool = new WalkTool({ view: this.view, gait: () => this.walk.gait });
    this.walkFx = new WalkFx(this.view);
    // (het donkere vlak is er ook voor verstoppertje met een dier: dat moet er dus altijd zijn)
    this.walkFade();
    addEventListener('pagehide', () => void this.save());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.save();
    });
    if (!data) this.lines.push(say.welcome());
    // wie zijn naam heeft opgegeven, wordt bij het begin één keer begroet
    const hello = this.named('name.hello');
    if (hello) this.lines.push(hello);
    this.introduceLevel();
    (window as unknown as { __zoo: Game }).__zoo = this;
  }

  /** Wat Dinoland (dinos.ts) van het park moet weten: de dino's die brullen, de gasten die schrikken, het stroomhek. */
  private dinoHost(): DinoHost {
    return {
      clock: () => this.clock,
      level: () => this.level,
      animals: () => this.animals,
      guests: () => this.guests.guests,
      grid: () => this.grid,
      quiet: () => this.deepNight() || this.playing() || this.celebrating,
      sound: (id, gx, gy, volume) => sfx(id, { volume, every: 0.5, at: [gx, gy] }),
      float: (html, gx, gy, h) => this.floatAt(html, gx, gy, h),
      sparks: (gx, gy, h) => this.view.burst(gx, gy, h, 0xffe066, 5),
      inView: (gx, gy) => heard(gx, gy) > 0.05,
      mention: (line, gx, gy) => this.mention(this.lineAbout(line, { gx, gy }), 150),
      once: (id, line, gx, gy) => {
        if (this.told.has(id)) return;
        this.told.add(id);
        this.lines.push(this.lineAbout(line, { gx, gy }));
      },
    };
  }

  /** Wat het spelen met de seizoenen en de nacht (parkplay.ts) van het park moet weten. */
  private parkHost(): ParkHost {
    const grass = TERRAINS.indexOf('grass');
    return {
      view: this.view,
      clock: () => this.clock,
      season: () => this.season,
      seasons: () => this.has('season'),
      nights: () => this.has('night'),
      dark: () => this.night,
      // loofbomen: de boom en de kersenboom van het park, en de eik van de natuur als die buiten een verblijf staat
      trees: () => [
        ...this.decors.filter(d => d.kind === 'tree' || d.kind === 'cherry').map(d => this.decorPos(d)),
        ...this.props.filter(p => p.kind === 'oak').map(p => this.propCenter(p)).filter(([gx, gy]) => !this.grid.enclosureAt(Math.floor(gx), Math.floor(gy))),
      ],
      ground: (gx, gy) => {
        const x = Math.floor(gx), y = Math.floor(gy);
        if (!this.grid.inBounds(x, y) || this.grid.enclosureAt(x, y) || this.shopAt(x, y)) return null;
        const t = this.grid.terrain[tileIndex(x, y)];
        // (op het spoor en op een overweg niet: daar rijdt de trein)
        return isRail(t) ? null : isPath(t) ? 'path' : t === grass ? 'grass' : null;
      },
      tilesNear: (gx, gy) => {
        const i = tileIndex(Math.floor(gx), Math.floor(gy));
        return [i, ...this.grid.neighbors(i)];
      },
      lamps: () => this.decors.filter(d => isLamp(d.kind)).map(d => ({ ref: d, kind: d.kind, mesh: d.mesh, gx: this.decorPos(d)[0], gy: this.decorPos(d)[1] })),
      guests: () => this.guests.guests,
      sightOf: ref => {
        this.sightsAt = -9;
        this.sights();
        return this.sightOf.get(ref) ?? null;
      },
      callKid: sight => this.guests.callKid(sight),
      earn: (n, gx, gy) => this.earn(n, gx, gy),
      float: (html, gx, gy, h) => this.floatAt(html, gx, gy, h),
      once: (id, line) => {
        if (this.told.has(id)) return;
        this.told.add(id);
        this.lines.push(line);
      },
      pointTo: (act, gx, gy) => this.pointTo(act, gx, gy),
      tools: () => this.refreshTools(),
      strings: () => this.syncStrings(),
    };
  }

  // ------------------------------------------------------------ opslaan
  private load(d: SaveData): void {
    // een park uit een kleiner raster komt midden tegen de voorkant van het nieuwe, grotere park te liggen:
    // zo blijft het pad aan de ingang vastzitten
    const ow = d.gw ?? 14, oh = d.gh ?? 14;
    const ox = Math.floor((W - ow) / 2), oy = H - oh;
    if (d.terrain.length === ow * oh)
      for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) this.grid.terrain[tileIndex(x + ox, y + oy)] = d.terrain[x + y * ow];
    if (d.h.length === ow * (oh + 1))
      for (let y = 0; y <= oh; y++) for (let x = 0; x < ow; x++) this.grid.h[x + ox + (y + oy) * W] = d.h[x + y * ow];
    if (d.vv.length === (ow + 1) * oh)
      for (let y = 0; y < oh; y++) for (let x = 0; x <= ow; x++) this.grid.v[x + ox + (y + oy) * (W + 1)] = d.vv[x + y * (ow + 1)];
    for (const side of d.land ?? []) if (SIDES.includes(side)) this.grid.expand(side);
    // onder elke overweg het soort pad dat er lag (zonder dit: het gewone pad)
    for (const [tile, look] of d.cross ?? []) {
      const at = tileIndex((tile % ow) + ox, Math.floor(tile / ow) + oy);
      if (this.grid.terrain[at] === CROSSING && PATH_KINDS.includes(TERRAINS[look])) this.crossLook.set(at, look);
    }
    // het safarispoor, en per safaripoort die het spoor zelf maakte het hek dat er stond
    for (const tile of d.trail ?? []) {
      const tx = (tile % ow) + ox, ty = Math.floor(tile / ow) + oy;
      if (tx >= 0 && ty >= 0 && tx < W && ty < H) this.grid.trail[tileIndex(tx, ty)] = 1;
    }
    for (const [key, kind] of d.trailWas ?? []) {
      const e = edgeOf(key), moved: Edge = { o: e.o, x: e.x + ox, y: e.y + oy };
      if (this.grid.getEdge(moved) === 9) this.trailWas.set(edgeKey(moved), kind);
    }
    this.grid.recompute();
    this.syncLand();
    this.savedLevel = migrateLevel(d.level, d.v ?? 1);
    this.level = Math.min(this.savedLevel, this.maxLevel);
    this.fed = d.fed;
    this.cleaned = d.cleaned;
    this.born = d.born ?? 0;
    this.healed = d.healed ?? 0;
    this.caught = d.caught ?? 0;
    this.tidied = d.tidied ?? 0;
    this.sold = d.sold ?? {};
    this.soldAt = d.soldAt ?? {};
    this.rides = d.rides ?? {};
    this.soldAll = d.soldAll ?? 0;
    this.coins = d.coins ?? START_COINS;
    this.debt = d.debt ?? 0;
    this.timeBase = d.time ?? 0;
    this.book = d.book ?? {};
    this.facts = new Set(d.facts ?? []);
    this.told = new Set(d.told ?? []);
    this.resumed = true;
    // een park dat al verder is, heeft zijn eerste gasten al lang gehad
    if (d.level > FEATURE.paths) this.told.add('guests');
    this.classFans = d.fans ?? 0;
    this.partiesDone = d.parties ?? [];
    this.stars = Math.max(1, Math.min(5, Math.round(d.stars ?? 3)));
    this.starScore = scoreOf(this.stars);
    this.savedPens = (d.pens ?? []).map(p => ({ name: p.name, color: p.color, murk: p.murk, tile: tileIndex((p.tile % ow) + ox, Math.floor(p.tile / ow) + oy) }));
    for (const tr of d.troughs) this.addTrough(tr.x + ox, tr.y + oy, tr.food, tr.amount, tr.kind && TROUGH[tr.kind] ? tr.kind : 'wood', tr.rot);
    for (const b of d.beds ?? []) this.addBed(b.x + ox, b.y + oy, b.kind, b.rot);
    for (const b of d.toys ?? []) this.addToy(b.x + ox, b.y + oy, b.kind, b.rot);
    // iets op een rand ligt langs die rand; een heg of bloemperk uit een ouder spel staat nog midden op zijn tegel
    for (const b of d.decor ?? []) if (DECOR[b.kind]) this.addDecor(b.x + ox, b.y + oy, b.kind, b.edge, b.rot ?? (b.edge === 'v' ? 1 : 0), b.edge ? undefined : b.q, b.color);
    for (const p of d.props ?? []) if (PROP[p.k]) this.props.push({ kind: p.k, sx: p.x + ox * 2, sy: p.y + oy * 2, rot: p.r ?? 0 });
    this.syncProps();
    // eerst de losse dingen (bankje, bloemen, afvalbak) en de gebouwen die hun plek houden: die blijven staan waar
    // ze stonden. Daarna de gebouwen die sinds dit spel bewaard is een andere maat hebben gekregen (zie `moves`):
    // eerst wat in zijn oude blok past, dan de grote, de grootste eerst (die past op de minste plekken).
    // de speeltuin als één gebouw bestaat niet meer: in een ouder park wordt hij een glijbaan
    const version = d.v ?? 1;
    const moves = (kind: ShopKind): boolean => !onEdge(kind) && (version < 3 || (version < 5 && RESIZED_V5.includes(kind)));
    const area = (kind: ShopKind): number => shopSpan(kind)[0] * shopSpan(kind)[1];
    const turn = (kind: ShopKind): number => (onEdge(kind) ? 0 : !moves(kind) ? 1 : area(kind) <= 4 ? 2 : 3 + 1 / area(kind));
    const stored = [...(d.shops ?? [])].filter(sh => SHOP_SIZE[sh.kind]).map(sh => (sh.kind === 'playground' ? { ...sh, kind: 'slide' as ShopKind } : sh)).sort((p, q) => turn(p.kind) - turn(q.kind));
    let refunded = false, moved = false;
    for (const sh of stored) {
      let x = sh.x + ox, y = sh.y + oy;
      if (onEdge(sh.kind)) {
        // een bankje, bloembak of afvalbak staat op een rand; uit een ouder spel stond het nog op een tegel
        const spot = sh.edge ? { o: sh.edge, x, y } : this.edgeNear(x, y);
        if (spot && this.edgeFits(spot)) this.addShop(spot.x, spot.y, sh.kind, sh.sells, spot.o, sh.turned, undefined, undefined, sh.face).dirt = sh.dirt;
        else this.coins = Math.min(this.coinCap, this.coins + SHOP_PRICE[sh.kind]);
        continue;
      }
      let rot = sh.manual ? sh.rot : undefined;
      // het restaurant: op welk niveau het is (een ouder spel kent dat niet: dan niveau 1). Een groter restaurant
      // rekent overal met zijn eigen maat (zie spanOf)
      const tier = sh.kind === 'restaurant' ? tierOf(sh.tier) : 1;
      if (moves(sh.kind)) {
        // het gebouw was eerst kleiner (of juist groter): de dichtstbijzijnde plek waar het nu past, het liefst aan
        // het pad. Is er in de buurt geen plek, dan krijg je de munten terug
        const old = version < 3 ? 1 : 2;
        const spot = this.resettle(sh.kind, x + old / 2, y + old / 2, sh.rot ?? 0, !!sh.manual, tier);
        if (!spot) {
          // de volle prijs terug. Wat niet meer in de kas past, verdient het park snel terug: de gasten kopen dan
          // een poos wat vaker (zie demand)
          const price = SHOP_PRICE[sh.kind], room = Math.max(0, this.coinCap - this.coins);
          this.coins += Math.min(room, price);
          this.debt += Math.max(0, price - room);
          refunded = true;
          continue;
        }
        moved = true;
        [x, y] = spot;
        if (SHOP_DEEP[sh.kind]) rot = sh.manual ? spot[2] : this.autoRot(x, y, sh.kind, spot[2], tier);
      } else if (SHOP_DEEP[sh.kind]) {
        const was = sh.rot ?? 0;
        if (version === 3 && STALLS.includes(sh.kind)) {
          // marktkramen waren eerst 2 bij 2: de kraam komt in de helft waar zijn voorkant was
          if (was === 0) y += 1;
          else if (was === 1) x += 1;
        }
        // een kraam draait uit zichzelf alleen een halve slag: zo blijft hij op zijn eigen tegels staan
        rot = sh.manual ? was : this.autoRot(x, y, sh.kind, was, tier);
      }
      const made = this.addShop(x, y, sh.kind, sh.sells, undefined, undefined, rot, sh.manual, undefined, tier);
      made.dirt = sh.dirt;
      if (sh.kind === 'restaurant' && typeof sh.served === 'number' && sh.served > 0) made.served = Math.floor(sh.served);
      // de kabelbaan: welk huisje bij welk hoort (een ouder spel heeft dit niet: dan staat er nog geen kabelbaan)
      if (sh.kind === 'cablecar' && Array.isArray(sh.link) && sh.link.length === 2) made.link = [Number(sh.link[0]), Number(sh.link[1])];
      if (sh.kind === 'cablecar' && Array.isArray(sh.link2) && sh.link2.length === 2) made.link2 = [Number(sh.link2[0]), Number(sh.link2[1])];
      // en de tussenpalen (een spel van voor de tussenpalen heeft ze niet: dan hangt de kabel recht, zoals hij hing)
      if (sh.kind === 'cablecar') [made.via, made.via2] = [viaFrom(sh.via), viaFrom(sh.via2)];
    }
    // waar nu een groter gebouw staat, gaat het groen eronder weg; paste er een niet meer, dan zegt de bouwer dat één keer
    if (moved) this.sweepProps();
    if (refunded) this.lines.push(say.ridesBigger());
    this.syncLifts();
    for (const a of d.animals) {
      if (!modelReady(`${a.species}_${a.variant}`)) continue;
      const animal = this.addAnimal(a.species, a.variant, a.gx + ox, a.gy + oy, a.name, a.nature ?? 'plain', a.rare);
      animal.hunger = a.hunger;
      // een dier uit een ouder spel begint ergens tussen schoon en een beetje stoffig: zo worden ze niet allemaal tegelijk vies
      animal.dust = a.dust ?? Math.random() * 0.7;
      if (a.pace) animal.dustRate = a.pace;
      // een dier uit een ouder spel krijgt een eigen getal uit zijn naam: zo blijft het na elke keer laden hetzelfde dier
      animal.seed = a.seed ?? [...`${a.name ?? ''}${a.species}${a.variant}`].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7) % 0x7fffffff;
      if (a.sick) animal.fallIll();
      animal.escaped = !!a.escaped;
    }
    for (const p of d.poops) this.dropPoop(p.gx + ox, p.gy + oy);
    for (const p of d.litter ?? []) this.dropLitter(p.gx + ox, p.gy + oy);
    this.guests.restore(d.guests ?? [], ox, oy);
    for (const w of d.staff ?? []) this.addWorker(w.role, w.gx + ox, w.gy + oy, w.suit, w.cart).worked = Math.max(0, Math.min(HOUR_SECONDS * 2, w.worked ?? 0));
    if (!d.staff) {
      // een ouder spel: werkers hoorden toen bij één verblijf. Eén werker per vijf van die verblijven loopt nu rond.
      const [ex, ey] = tileXY(ENTRANCE);
      const old = (role: WorkerRole): number => Math.ceil((d.pens ?? []).filter(p => p.keeper || (role === 'feed' ? p.feeder : p.cleaner)).length / 5);
      for (const role of ['feed', 'clean'] as const) for (let i = 0; i < old(role); i++) this.addWorker(role, ex + 0.5, ey + 0.5 - i * 0.4);
    }
    // slijtage staat per rand opgeslagen; in een ouder, kleiner raster schuift de rand mee met het park
    for (const [key, phase] of Object.entries(d.wear ?? {})) {
      const [x, y] = key.slice(1).split(',').map(Number);
      this.wear.set(`${key[0]}${x + ox},${y + oy}`, phase);
    }
  }

  serialize(): SaveData {
    return {
      v: 5,
      player: this.player || undefined,
      // wie al verder was dan de levels die er nu zijn, houdt dat level voor later
      level: this.level >= this.maxLevel ? Math.max(this.level, this.savedLevel) : this.level,
      fed: this.fed,
      cleaned: this.cleaned,
      born: this.born,
      healed: this.healed,
      caught: this.caught,
      tidied: this.tidied,
      sold: this.sold,
      soldAt: this.soldAt,
      rides: this.rides,
      soldAll: this.soldAll,
      coins: this.coins,
      debt: this.debt,
      terrain: Array.from(this.grid.terrain),
      h: Array.from(this.grid.h),
      vv: Array.from(this.grid.v),
      troughs: this.troughs.map(({ x, y, food, amount, kind, rot }) => ({ x, y, food, amount, kind: kind === 'wood' ? undefined : kind, rot: rot || undefined })),
      animals: this.animals.map(a => ({
        species: a.species, variant: a.variant, gx: a.gx, gy: a.gy, hunger: a.hunger, name: a.name, sick: a.sick || undefined, escaped: a.escaped || undefined,
        nature: a.nature === 'plain' ? undefined : a.nature, rare: a.rare ?? undefined,
        dust: a.dust ? Math.round(a.dust * 1000) / 1000 : undefined, pace: Math.round(a.dustRate * 100) / 100, seed: a.seed,
      })),
      poops: this.poops.map(({ gx, gy }) => ({ gx, gy })),
      litter: this.litter.filter(p => !this.splats.has(p)).map(({ gx, gy }) => ({ gx, gy })),
      guests: this.guests.snapshot(),
      wear: Object.fromEntries(this.wear),
      pens: this.pens.map(p => ({ tile: p.region.tiles[0], name: p.name, color: p.color || undefined, murk: p.murk ? Math.round(p.murk * 1000) / 1000 : undefined })),
      staff: this.workers.map(w => ({ role: w.role, gx: w.gx, gy: w.gy, suit: w.suit || undefined, cart: w.cart || undefined, worked: Math.round(w.worked) || undefined })),
      beds: this.beds.map(({ x, y, kind, rot }) => ({ x, y, kind, rot: rot || undefined })),
      toys: this.toys.map(({ x, y, kind, rot }) => ({ x, y, kind, rot: rot || undefined })),
      decor: this.decors.map(({ x, y, kind, edge, rot, q, color }) => ({ x, y, kind, edge, rot: rot || undefined, q, color: color || undefined })),
      props: this.props.map(p => ({ k: p.kind, x: p.sx, y: p.sy, r: p.rot || undefined })),
      shops: this.shops.map(({ x, y, kind, sells, edge, turned, set, rot, manual, dirt, link, link2, via, via2, tier, served }) => ({
        x, y, kind, sells, edge, turned, face: set, rot, manual, dirt: dirt ? Math.round(dirt * 100) / 100 : undefined, link, link2, via, via2,
        // het restaurant: zijn niveau (alleen boven 1) en hoeveel maaltijden het heeft opgediend
        tier: tier && tier > 1 ? tier : undefined, served: served || undefined,
      })),
      gw: W,
      gh: H,
      land: SIDES.filter(side => this.grid.owns(side)),
      time: Math.round(this.now()),
      book: this.book,
      facts: [...this.facts],
      told: [...this.told],
      fans: this.classFans,
      stars: this.stars,
      parties: this.partiesDone.length ? this.partiesDone : undefined,
      snowmen: this.park.save(),
      cross: this.crossLook.size ? [...this.crossLook].filter(([tile]) => this.grid.terrain[tile] === CROSSING) : undefined,
      trail: this.grid.trail.some(v => v) ? Array.from(this.grid.trail.keys()).filter(tile => this.grid.trail[tile]) : undefined,
      trailWas: this.trailWas.size ? [...this.trailWas] : undefined,
    };
  }

  save(): Promise<void> {
    return saveSet(slotKey(this.slot), this.serialize());
  }

  // ------------------------------------------------------------ wat is vrijgespeeld
  private levelDef(): Level | undefined {
    return this.level < this.maxLevel ? LEVELS[this.level] : undefined;
  }

  /**
   * De doelen zoals ze in beeld staan: eerst de dieren die terug moeten, dan de doelen van het level. Zijn er meer dan
   * drie soorten weg, dan de eerste twee en één regel '+zoveel' voor de rest, zodat de lijst niet het hele scherm vult.
   */
  private shownGoals(): Goal[] {
    const level = this.levelDef();
    if (!level) return [];
    const back = this.backRest ? [...this.back.slice(0, BACK_ROWS), this.backRest] : this.back;
    return [...back, ...level.goals];
  }

  /** De dieren die je in eerdere levels al uitgespeeld hebt (en die je nu ook kunt neerzetten): die moeten blijven. */
  private kept(): Goal[] {
    const can = this.species();
    return keptAnimals(LEVELS, this.level).filter(g => !!g.species && can.includes(g.species));
  }

  /** Wat een figuur zegt bij een doel. Bij een dier dat terug moet: zet er weer bij, anders kun je niet verder. */
  private goalSay(g: Goal): Line {
    if (g === this.backRest) return say.back(t, this.back[BACK_ROWS].species!);
    return this.back.includes(g) && g.species ? say.back(t, g.species) : goalLine(t, g);
  }

  /** De dieren die je kunt neerzetten: de beloningen van de levels en, als hun model er is, de zeedieren. */
  private species(): SpeciesId[] {
    return [...unlockedSpecies(this.level), ...bonusSpecies(this.level).filter(hasSpecies)];
  }

  private has(feature: keyof typeof FEATURE): boolean {
    return this.level >= FEATURE[feature];
  }

  /** De wereld waarin je nu speelt. */
  private world(): WorldId {
    return worldOf(Math.min(this.level, LEVELS.length - 1));
  }

  /** Alles wat de vrijgespeelde dieren nodig hebben, plus een vaste basis. */
  private unlocked<T extends string>(all: T[], base: T[], of: (sp: SpeciesId) => T): T[] {
    const want = new Set<T>([...base, ...this.species().map(of)]);
    return all.filter(k => want.has(k));
  }

  private terrainOptions(): Terrain[] {
    // de grond van elk dier dat je hebt, en de stukjes van de mix die die dieren willen
    const mix = new Set(this.species().flatMap(sp => ALSO[sp] ?? []));
    const list = this.unlocked(TERRAINS.filter(k => !PATH_KINDS.includes(k)), ['grass', 'mud'], sp => SPECIES[sp].terrain);
    for (const k of TERRAINS) if (mix.has(k) && !list.includes(k)) list.push(k);
    list.sort((p, q) => TERRAINS.indexOf(p) - TERRAINS.indexOf(q));
    // de paden komen er een voor een bij: eerst het gewone pad, later kiezels, een brug, planken, klinkers en meer;
    // (de rails voor het treintje staan niet hier maar bij Attracties, naast de treinhalte: zie RAILS_PICK)
    return [...list, ...PATH_KINDS.filter(k => (PATH_FROM[k] ?? 0) <= this.level)];
  }

  /**
   * Grond staat in twee groepen: grond voor in de verblijven (waar de dieren van houden) en paden voor het park
   * (waar de gasten over lopen, en de rails voor het treintje). Zolang er nog geen pad is, is er maar één groep.
   */
  private terrainGroups(): { pen: Terrain[]; park: Terrain[] } {
    const all = this.terrainOptions(), park = (k: Terrain): boolean => PATH_KINDS.includes(k) || k === 'rails';
    return { pen: all.filter(k => !park(k)), park: all.filter(park) };
  }

  private foodList(): FoodId[] {
    return this.unlocked(FOODS, ['veg', 'hay'], sp => SPECIES[sp].food);
  }

  private bedOptions(): BedKind[] {
    return this.unlocked(BEDS, ['straw', 'shed'], sp => SPECIES[sp].bed);
  }

  /** Wat onder de knop Winkel staat: kramen, het restaurant en de attracties. De rest staat onder Park. */
  private shopOptions(): ShopKind[] {
    return SHOPS.filter(k => this.has(k) && !parkShopGroup(k));
  }

  /**
   * Onder de knop Park staan ook dingen die je anders neerzet dan een versiering: het kleine spul op een kwart tegel
   * (zoals natuur) en de bloembak, wc's, bankjes en speeltoestellen (zoals een winkel). Dit zegt hoe je nu aan het
   * neerzetten bent, aan de hand van wat er bij Park gekozen is.
   */
  private mode(): ToolId | 'pylon' {
    // de attracties hebben een eigen knop, maar je zet ze neer zoals een winkel; de tussenpaal van de kabelbaan
    // staat er als keuze tussen, maar is geen gebouw
    // de rails staan ook bij Attracties, naast de treinhalte, maar die leg je zoals grond
    // (en het safarispoor ook: dat veeg je, net als de rails)
    if (this.tool === 'rides') return this.option.ride === PYLON ? 'pylon' : this.option.ride === RAILS_PICK || this.option.ride === TRAIL_PICK ? 'terrain' : 'shop';
    if (this.tool !== 'decor') return this.tool;
    const id = this.option.decor;
    return id in PROP ? 'prop' : (SHOPS as string[]).includes(id) ? 'shop' : 'decor';
  }

  /** De grond die je nu legt: wat er bij Grond gekozen is, of de rails (bij Attracties, naast de treinhalte). */
  private groundKind(): Terrain {
    return this.tool === 'rides' && this.option.ride === RAILS_PICK ? 'rails' : (this.option.terrain as Terrain);
  }

  private propKind(): PropKind {
    return (this.tool === 'decor' ? this.option.decor : this.option.prop) as PropKind;
  }

  private shopKind(): ShopKind {
    return (this.tool === 'decor' ? this.option.decor : this.tool === 'rides' ? this.option.ride : this.option.shop) as ShopKind;
  }

  /** Zet de goede knop klaar voor dit gebouw: bij Winkels, bij Attracties, of bij Park in zijn groep. */
  private pickShop(kind: ShopKind): void {
    const group = parkShopGroup(kind);
    if (group) {
      this.option.decorGroup = group;
      this.option.decor = kind;
    } else if (ATTRACTIONS.includes(kind) || PLAY.includes(kind)) {
      this.option.rideGroup = PLAY.includes(kind) ? 'play' : 'rides';
      this.option.ride = kind;
    } else this.option.shop = kind;
  }

  private fenceOptions(): string[] {
    const needs = new Set(this.species().map(sp => SPECIES[sp].need));
    return ['fence', ...(this.has('keeper') ? ['gate'] : []), ...(needs.has('wall') ? ['wall'] : []), ...(needs.has('net') ? ['net'] : []), ...(needs.has('glass') ? ['glass'] : []),
      ...(this.has('window') ? ['window'] : []), ...(this.has('petting') ? ['picket', 'petgate'] : []),
      // de safaripoort: een dubbele poort tussen twee verblijven, voor de jeep van de safaritrein
      ...(this.has('safari') ? ['safarigate'] : []),
      // Dinoland: het stroomhek en de stroomkast die je eraan hangt (zie electric.ts)
      ...(this.has('electric') || needs.has('electric') ? ['electric', 'powerbox'] : [])];
  }

  /** De werelden waar je al een dier van hebt. */
  private worldOptions(): string[] {
    const worlds: string[] = WORLDS.slice(0, Math.max(1, Math.ceil(unlockedSpecies(this.level).length / LEVELS_PER_WORLD)));
    // het aquarium is een eigen afdeling, zodra er een zeedier is
    return this.species().some(sp => AQUATIC.includes(sp)) ? [...worlds, 'aqua'] : worlds;
  }

  // ------------------------------------------------------------ munten
  /** Zoveel munten passen er nu in de kas: na level 30 meer (zie coinCap). */
  private get coinCap(): number {
    return coinCap(this.level);
  }

  /** Munten erbij, tot de kas vol is. */
  private earn(n: number, gx?: number, gy?: number): void {
    const before = this.coins;
    this.earnedSince += n;
    this.coins = Math.min(this.coinCap, this.coins + n);
    this.debt = Math.max(0, this.debt - n);
    if (gx !== undefined && gy !== undefined && this.coins > before) {
      this.floatAt(icon('coin'), gx, gy, 0.7, 'coin');
      sfx('coin', { volume: 0.7, every: 0.12 });
    }
    if (before < this.coinCap && this.coins >= this.coinCap) this.alert(say.cash('full'), 600);
  }

  /** Betalen. Lukt het niet, dan zegt de kassier waarom. */
  private pay(cost: number, gx: number, gy: number): boolean {
    if (this.coins < cost) {
      this.nope(gx, gy);
      if (this.clock - (this.said.get('cash.short') ?? -999) > 20) this.sayNow(say.cash('short'));
      return false;
    }
    this.coins -= cost;
    this.debt += cost;
    return true;
  }

  /**
   * Hoe snel gasten trek krijgen. Heeft het park net veel uitgegeven, dan kopen tevreden gasten wat
   * vaker, zodat een aankoop binnen een paar minuten is terugverdiend.
   */
  demand(): number {
    return Math.max(0.7, Math.min(2.2, 0.8 + this.debt / 12));
  }

  capacity(): number {
    if (!this.has('paths') || this.goingHome()) return 0;
    const plain = Math.min(guestsAt(this.level, this.view.speed), 2 + Math.floor(this.animals.filter(a => !a.young).length * 1.3));
    // meer sterren, meer gasten (maar nooit meer dan dit apparaat bijhoudt)
    const base = Math.min(guestsAt(1e3, this.view.speed), Math.round(plain * starGuests(this.stars, this.level)));
    // was de beroemde gast tevreden, dan komen er een poos meer gasten
    return this.clock < this.boostUntil ? Math.round(base * 1.25) : base;
  }

  sells(kind: ShopKind): boolean {
    return this.has(kind);
  }

  parkSpecies(): string[] {
    return [...new Set(this.animals.filter(a => !a.escaped && this.grid.enclosureAt(...tileXY(a.tile))).map(a => a.species))];
  }

  /**
   * Een gast is klaar op de wc. Vanaf FEATURE.upkeep wordt de wc daar wat viezer van (WC_DIRT_PER_USE), tot DIRT_MOST:
   * net als een kraam, en ook net zo te poetsen (met de veger een wc-spelletje, of door de schoonmaker). Geeft terug of
   * hij al vies was: dan staat er een vies wolkje boven en is de gast er minder blij mee.
   */
  wcUsed(shop: ShopSpot): boolean {
    if (!this.has('upkeep')) return false;
    const wc = shop as ShopObj, dirty = (wc.dirt ?? 0) >= 1;
    wc.dirt = Math.min(DIRT_MOST, (wc.dirt ?? 0) + WC_DIRT_PER_USE);
    this.gotDirty(wc, dirty ? 1 : 0);
    if (dirty) this.floatAt(icon('dirty'), ...blockCenter(shop), 1.4);
    return dirty;
  }

  /** Een gast koopt alleen iets als hij het naar zijn zin heeft. Elke koop is één munt. */
  buy(shop: ShopSpot, guest: Guest, product: string | undefined, exact: boolean): boolean {
    if (guest.fun < 0.35) return false;
    const [cx, cy] = blockCenter(shop);
    const stall = shop as ShopObj;
    // een vieze kraam verkoopt minder: een derde van de gasten loopt door
    if (this.has('upkeep') && (STALLS.includes(shop.kind) || shop.kind === 'restaurant')) {
      if ((stall.dirt ?? 0) >= 1 && Math.random() < 0.35) {
        this.floatAt(icon('dirty'), cx, cy, 1.4);
        // de gast baalt er maar een klein beetje van (een mislukte koop kost anders veel plezier)
        guest.fun = Math.min(1, guest.fun + 0.07);
        return false;
      }
      // (een vieze kraam wordt nog viezer: heel vies is twee spelletjes poetsen, zie shopclean.ts). Een restaurant
      // wordt vies per maaltijd, niet per ding op het bord: zie meal
      if (shop.kind !== 'restaurant') {
        const was = stall.dirt ?? 0;
        stall.dirt = Math.min(DIRT_MOST, was + DIRT_PER_USE);
        this.gotDirty(stall, was);
      }
    }
    (shop as ShopObj).vendor?.sold();
    this.pulse((shop as ShopObj).mesh, 0.04);
    this.soldAt[shop.kind] = (this.soldAt[shop.kind] ?? 0) + 1;
    if (exact && product) {
      this.sold[product] = (this.sold[product] ?? 0) + 1;
      this.soldAll++;
    }
    if (product) this.floatAt(this.productIcon(product), cx - 0.4, cy, 1.5);
    if (shop.kind === 'foodstall' || shop.kind === 'icecream' || shop.kind === 'candy') sfx('guest.yum', { volume: 0.5, every: 6, at: [cx, cy] });
    this.earn(1, cx, cy);
    return true;
  }

  /**
   * Een gast heeft in het restaurant aan tafel gegeten: een maaltijd erbij (daarmee kan het groeien, zie
   * restaurantplan.ts). Op het hoogste niveau geeft wie betaald heeft ook fooi. Zijn er net genoeg maaltijden en munten
   * om groter te worden, dan zegt de gastvrouw dat één keer per niveau, en zweeft er een pijltje boven het restaurant.
   */
  meal(shop: ShopSpot, _guest: Guest, paid: boolean): void {
    const tier = tierOf(shop.tier), [cx, cy] = blockCenter(shop), stall = shop as ShopObj;
    shop.served = (shop.served ?? 0) + 1;
    if (paid && TIER[tier].tip) this.earn(TIER[tier].tip, cx + 0.5, cy - 0.3);
    // van een maaltijd wordt het restaurant vies: één keer per gast (niet per ding op zijn bord), en een groot
    // restaurant met meer tafels langzamer (zie mealDirt): anders is het sterrenrestaurant na een paar tafels al vies
    if (paid && this.has('upkeep')) {
      const was = stall.dirt ?? 0;
      stall.dirt = Math.min(DIRT_MOST, was + mealDirt(tier, DIRT_PER_USE));
      this.gotDirty(stall, was);
    }
    const next = nextTier(tier), key = `restaurant.ready.${next}`;
    if (!next || this.told.has(key)) return;
    const st = upgradeState(tier, shop.served, this.coins);
    if (st.meals || st.coins) return;
    this.told.add(key);
    this.floatAt(icon('grow'), cx, cy, 2, '', 1800);
    this.mention(this.lineAbout(say.restaurantReady(), { gx: cx, gy: cy }), 0);
  }

  cheer(guest: Guest): void {
    // (wie in de kabelbaan zit, krijgt het hartje boven zijn stoeltje)
    this.floatAt(icon('heart'), guest.gx, guest.gy, guest.height + guest.air + 0.2);
    sfx('cheer', { volume: 0.3, every: 5, at: [guest.gx, guest.gy] });
    this.sellPhoto(guest, 0.8);
  }

  guestSound(kind: GuestCue, guest: Guest): void {
    const [volume, every] = GUEST_SOUND[kind] ?? [0.35, 5];
    sfx(kind, { volume, every, at: [guest.gx, guest.gy] });
  }

  splash(gx: number, gy: number): void {
    this.view.splash(gx, gy);
  }

  guestNear(gx: number, gy: number): [number, number] | null {
    let best: [number, number] | null = null, bestD = 2.6;
    for (const q of this.guests.guests) {
      const d = Math.hypot(q.gx - gx, q.gy - gy);
      if (d < bestD) {
        bestD = d;
        best = [q.gx, q.gy];
      }
    }
    return best;
  }

  // ------------------------------------------------------------ de dieren en hun publiek
  /**
   * Wie er per verblijf staat te kijken en welke kinderen erlangs lopen. Een paar keer per tel opnieuw uitgezocht,
   * voor alle verblijven tegelijk; de lijsten zelf blijven dezelfde.
   */
  private crowdAt = -1;
  private crowds = new Map<number, Guest[]>();
  private strollers = new Map<number, Guest[]>();
  /** Waar een kind de vorige keer stond: zo is te zien of het loopt. */
  private lastSpot = new WeakMap<Guest, number>();
  /** Per verblijf: vanaf wanneer er weer een dier iets voor de gasten mag doen. */
  private showNext = new Map<number, number>();

  private syncCrowds(): void {
    if (this.clock >= this.crowdAt && this.clock - this.crowdAt < 0.3) return;
    this.crowdAt = this.clock;
    for (const list of this.crowds.values()) list.length = 0;
    for (const list of this.strollers.values()) list.length = 0;
    const add = (lists: Map<number, Guest[]>, regionId: number, g: Guest): void => {
      let list = lists.get(regionId);
      if (!list) lists.set(regionId, (list = []));
      if (!list.includes(g)) list.push(g);
    };
    for (const g of this.guests.guests) {
      if (g.gone) continue;
      if (g.watching) {
        // kijkt naar een verblijf (of staat erin, in de kinderboerderij)
        const region = g.face && this.grid.enclosureAt(Math.floor(g.face[0]), Math.floor(g.face[1]));
        if (region) add(this.crowds, region.id, g);
        continue;
      }
      if (!g.child || g.inside || g.riding) continue;
      // een kind dat loopt (het staat niet meer waar het net stond) op een tegel naast een verblijf
      const spot = g.gx + g.gy * 1000, was = this.lastSpot.get(g);
      this.lastSpot.set(g, spot);
      if (was === undefined || Math.abs(spot - was) < 0.05) continue;
      const x = Math.floor(g.gx), y = Math.floor(g.gy);
      for (let k = 0; k < 4; k++) {
        const region = this.grid.enclosureAt(x + (k === 0 ? 1 : k === 1 ? -1 : 0), y + (k === 2 ? 1 : k === 3 ? -1 : 0));
        if (region) add(this.strollers, region.id, g);
      }
    }
  }

  watchers(regionId: number): readonly Guest[] {
    this.syncCrowds();
    return this.crowds.get(regionId) ?? NOBODY;
  }

  passers(regionId: number): readonly Guest[] {
    this.syncCrowds();
    return this.strollers.get(regionId) ?? NOBODY;
  }

  /** Per verblijf doet er om de vijf tot negen tellen één dier iets voor de gasten: niet allemaal tegelijk. */
  showTurn(regionId: number): boolean {
    const next = this.showNext.get(regionId);
    if (next !== undefined && this.clock < next && next - this.clock < 20) return false;
    this.showNext.set(regionId, this.clock + 5 + Math.random() * 4);
    return true;
  }

  /** Een dier laat zijn kunstje zien: wie staat te kijken, krijgt er een beetje plezier bij. */
  showOff(animal: Animal): void {
    for (const g of this.watchers(this.regionAt(animal))) g.fun = Math.min(1, g.fun + 0.02);
  }

  /** Een dier laat zich horen bij zijn kunstje. Van brullen schrikken de gasten bij het hek (zie `penMood`). */
  cry(animal: Animal, loud: boolean): void {
    animalSound(animal.species, animal.young, loud ? 0.9 : 0.5, [animal.gx, animal.gy]);
    if (loud) {
      this.loud = animal;
      this.loudAt = this.clock;
    }
  }

  spray(gx: number, gy: number, height: number): void {
    this.view.burst(gx, gy, height, 0xbfe6ff, 2);
    // dit komt een paar keer per tel langs zolang de olifant spuit: het geluid klinkt één keer per keer spuiten
    sfx('animal.spray', { volume: 0.4, every: 4, at: [gx, gy] });
  }

  /** Het geluid bij een kunstje van een dier (stampen, klappen met de vinnen, op de buik glijden, pronken, de plons na een sprong). */
  trickSound(animal: Animal, kind: TrickSound): void {
    const [id, volume, rate] = TRICK_SOUND[kind];
    sfx(id, { volume, rate: rate * (animal.young ? 1.25 : 1), every: 2.5, at: [animal.gx, animal.gy] });
  }

  heart(gx: number, gy: number, height: number): void {
    this.floatAt(icon('heart'), gx, gy, height);
  }

  /**
   * Een moment tijdens het ontsnappen: stof bij het afzetten en landen, een hek dat trilt of terugzwiept, veertjes.
   * Een stenen muur en glas bewegen niet mee; een groot dier maakt meer stof en schudt harder aan het hek.
   */
  boltFx(animal: Animal, fx: BoltFx, gx: number, gy: number, height: number, ex: number, ey: number, nx: number, ny: number): void {
    const size = Math.max(0.35, Math.min(1, animal.top / 1.3)), at: [number, number] = [gx, gy];
    // het stuk hek: (ex, ey) is het midden ervan en (nx, ny) wijst recht naar buiten
    const across = Math.abs(nx) > Math.abs(ny);
    const e: Edge = across ? { o: 'v', x: Math.round(ex), y: Math.floor(ey) } : { o: 'h', x: Math.floor(ex), y: Math.round(ey) };
    const out: 1 | -1 = (across ? nx : ny) > 0 ? 1 : -1, kind = this.grid.getEdge(e);
    const rigid = kind === 3 || kind === 5 || kind === 6, net = kind === 4;
    const [x, y] = [Math.floor(gx), Math.floor(gy)], ground = this.grid.inBounds(x, y) ? TERRAINS[this.grid.terrain[tileIndex(x, y)]] : 'grass';
    const snowy = ground === 'snow' || ground === 'ice', wet = ground === 'water';
    const dust = (n: number, k = 1): void => {
      if (wet) this.view.splash(gx, gy);
      else this.view.dust(gx, gy, n, size * k, snowy ? 0xf2f6fb : ground === 'mud' || ground === 'swamp' ? 0xa37d58 : undefined);
    };
    const wobble = (how: FenceWobble, k: number): void => {
      if (!rigid) this.view.wobbleFence(e, how, out, Math.min(1, k * (net ? 1.3 : 1)));
    };
    if (fx === 'takeoff') {
      dust(4, 0.8);
      sfx('ride.boing', { volume: 0.3, rate: 1.5 - size * 0.6, every: 0.3, at });
    } else if (fx === 'land') {
      dust(6);
      sfx('animal.stomp', { volume: 0.2 + size * 0.25, rate: 1.4 - size * 0.5, every: 0.3, at });
    } else if (fx === 'rattle') {
      wobble('rattle', 0.5 + size * 0.5);
      sfx(net ? 'net' : rigid ? 'stone' : 'fence', { volume: 0.25, rate: 1.5, every: 0.15, at });
    } else if (fx === 'flap' || fx === 'feathers') {
      this.view.feathers(gx, gy, height, FEATHER[animal.species] ?? 0xf5f1e8, fx === 'feathers' ? 4 : 2);
      if (fx === 'flap') sfx('animal.fan', { volume: 0.35, rate: 1.4, every: 0.3, at });
    } else if (fx === 'paw') {
      dust(3, 0.6);
      this.trickSound(animal, 'stomp');
    } else if (fx === 'ram') {
      wobble('lean', size);
      this.view.dust(ex, ey, 5, size);
      sfx('ride.bump', { volume: 0.5 + size * 0.3, rate: 0.8, every: 0.3, at });
    } else if (fx === 'smash') this.view.dust(ex, ey, 9, size * 1.2);
    else if (fx === 'bend') {
      wobble('bend', 0.4 + size * 0.5);
      sfx('ride.creak', { volume: 0.35, rate: 1.2, every: 0.5, at });
    } else if (fx === 'squeeze') {
      wobble('rattle', 0.5);
      sfx('guest.sniff', { volume: 0.2, rate: 1.4, every: 0.4, at });
    } else if (fx === 'pop') {
      dust(4, 0.7);
      sfx('ride.boing', { volume: 0.25, rate: 1.8, every: 0.3, at });
    }
  }

  /** Vanwaar er gekeken wordt (zie viewer in AnimalWorld): steeds hetzelfde lijstje, niet bewaren. */
  private viewAt = { gx: 0, gy: 0, walk: false };

  viewer(): { gx: number; gy: number; walk: boolean } {
    const v = this.viewAt;
    if (this.walk.on) {
      [v.gx, v.gy] = this.walk.at;
      v.walk = true;
    } else {
      // een punt ver weg in de richting van de camera: daar kijkt een dier naartoe als het 'naar jou' kijkt
      const [cx, cy] = this.view.center(), back = this.view.viewYaw + Math.PI;
      v.gx = cx + Math.sin(back) * 40;
      v.gy = cy + Math.cos(back) * 40;
      v.walk = false;
    }
    return v;
  }

  /** Klimmen en vliegen (zie aloft.ts): ritselende blaadjes in een boom, veertjes en vleugelslagen, wat stof bij het landen, een plons. */
  liveFx(animal: Animal, fx: LiveFx, gx: number, gy: number, height: number): void {
    const at: [number, number] = [gx, gy], size = Math.max(0.35, Math.min(1, animal.top / 1.3));
    if (fx === 'leaves') {
      this.view.burst(gx, gy, height, 0x6fb44c, 4);
      sfx('animal.leaves', { volume: 0.3, every: 0.6, at });
    } else if (fx === 'flap') {
      this.view.feathers(gx, gy, height + animal.top * 0.4, FEATHER[animal.species] ?? 0xf5f1e8, 2);
      sfx('animal.flap', { volume: 0.25 + size * 0.15, rate: animal.young ? 1.3 : 1.15 - size * 0.25, every: 0.5, at });
    } else if (fx === 'land') this.view.dust(gx, gy, 3, size * 0.6);
    else if (fx === 'splash') {
      this.view.splash(gx, gy);
      sfx('animal.splash', { volume: 0.2, rate: 1.4, every: 0.6, at });
    }
  }

  messSound(kind: 'poop' | 'pee'): void {
    // af en toe, niet elke keer: dieren plassen vaak
    if (kind === 'poop' ? Math.random() < 0.5 : Math.random() < 0.25) sfx(kind === 'poop' ? 'poop.plop' : 'pee.trickle', { volume: 0.3, every: kind === 'poop' ? 8 : 15 });
  }

  /** Vraagt een level om voeren, dan krijgen dieren sneller trek: zo hoef je daar niet lang op te wachten. */
  hungerRate(): number {
    // midden in de nacht slaapt alles en is er geen personeel: dan komt er geen honger bij
    if (this.deepNight()) return 0;
    return this.goalOpen('fed') ? 2.5 : 1;
  }

  /**
   * Vraagt het level om iets te verkopen, dan krijgen gasten daar drie keer zo snel zin in: zo wacht je niet eindeloos.
   * Hetzelfde als het level om afval vraagt: afval komt van wie iets gegeten of gedronken heeft, dus dan krijgen de
   * gasten sneller trek.
   */
  craving(kind: ShopKind): number {
    const asked = this.levelDef()?.goals.some(g =>
      g.type === 'sold' && goalProgress(g, this.stats) < g.n && (g.product ? PRODUCTS.find(p => p.id === g.product)?.shop === kind : !g.shop || g.shop === kind));
    const snack = kind === 'foodstall' || kind === 'drinkstall' || kind === 'icecream' || kind === 'candy';
    return asked || (snack && this.messy()) ? 3 : 1;
  }

  /** Hoeveel van dit soort kraam het park nodig heeft voor zoveel gasten als er kunnen komen. */
  shopsNeeded(kind: ShopKind): number {
    const serves = SERVES[kind];
    return serves ? Math.max(1, Math.ceil(crowdLoad(this.capacity()) / serves)) : 1;
  }

  /** Welk deel van de gasten bij dit soort kraam geen plek vindt: te weinig kramen voor zoveel gasten. */
  busy(kind: ShopKind): number {
    const serves = SERVES[kind];
    // alle speeltoestellen tellen samen als plek om te spelen
    const pool = kind === 'playground' ? PLAY : [kind];
    const have = this.shops.filter(s => pool.includes(s.kind)).length;
    const guests = crowdLoad(this.guests.guests.length);
    return serves && have && guests > have * serves ? 1 - (have * serves) / guests : 0;
  }

  messy(): boolean {
    return this.goalOpen('tidy');
  }

  dropLitter(gx: number, gy: number): void {
    if (this.litter.length >= MAX_LITTER) return;
    this.litter.push({ gx, gy, mesh: this.view.makeLitter(gx, gy) });
  }

  litterOn(tile: number): boolean {
    const on = (p: { gx: number; gy: number }): boolean => tileIndex(Math.floor(p.gx), Math.floor(p.gy)) === tile;
    return this.litter.some(on) || this.poops.some(on);
  }

  /**
   * Waar gasten bij dit soort kraam om kunnen vragen. Knuffels zijn er van de dieren die in het park wonen. Het
   * restaurant: wat er op dit niveau (`tier`) op de kaart mag, zie productsFor.
   */
  products(kind: ShopKind, tier: Tier = 1): string[] {
    return kind === 'souvenir' ? this.parkSpecies().map(sp => PLUSH + sp) : productsFor(kind, this.level, tier);
  }

  /** Waar een nieuwe kraam mee begint: de eerste dingen die hij kan verkopen. Het restaurant: wat eten en wat drinken. */
  private startSells(kind: ShopKind): string[] {
    return kind === 'restaurant' ? menuStart(this.level) : this.products(kind).slice(0, slotsOf(kind));
  }

  private productIcon(id: string, cls = ''): string {
    return id.startsWith(PLUSH) ? speciesIcon(id.slice(PLUSH.length), cls) : icon(id as IconId, cls);
  }

  private productName(id: string): string {
    return id.startsWith(PLUSH) ? t(`species.${id.slice(PLUSH.length)}`) : t(`product.${id}`);
  }

  /** Een gast kon het niet meer ophouden. Poep blijft liggen tot je erop tikt; een plas droogt vanzelf op. */
  accident(guest: Guest, mess: 'poop' | 'pee'): void {
    const loose = this.poops.filter(p => !this.grid.enclosureAt(Math.floor(p.gx), Math.floor(p.gy))).length;
    if (mess === 'poop' && loose < 6) this.dropPoop(guest.gx, guest.gy);
    else this.dropPuddle(guest.gx, guest.gy);
    sfx('guest.uhoh', { volume: 0.8, every: 1 });
    this.floatAt(icon('smile_bad'), guest.gx, guest.gy, guest.height + 0.2);
    for (const q of this.guests.guests) if (q !== guest && Math.hypot(q.gx - guest.gx, q.gy - guest.gy) < 2.5) q.fun = Math.max(0, q.fun - 0.08);
    this.alert(say.host('accident'), REPEAT_AFTER);
  }

  /** Wat een gast op deze padtegel te zien krijgt: het leukste verblijf ernaast. */
  viewScore(tile: number): { score: number; x: number; y: number; species: string[] } | null {
    // (op een overweg blijft niemand staan kijken)
    if (isRail(this.grid.terrain[tile])) return null;
    const [x, y] = tileXY(tile);
    let best: { score: number; x: number; y: number; species: string[] } | null = null;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const region = this.grid.enclosureAt(x + dx, y + dy);
      if (!region) continue;
      const here = this.animalsIn(region.id);
      if (!here.length) continue;
      let score = 0.12 + 0.06 * here.filter(a => a.happy).length - (this.poopsIn(region.id) > MAX_POOPS_CLEAN ? 0.1 : 0) - (this.litterOn(tile) ? 0.05 : 0);
      const species = [...new Set(here.map(a => a.species))];
      // door glas of een kijkruit zie je de dieren beter; vriendjes samen en een zeldzame kleur zijn extra leuk
      const fence = this.grid.getEdge(dy === -1 ? { o: 'h', x, y } : dy === 1 ? { o: 'h', x, y: y + 1 } : dx === -1 ? { o: 'v', x, y } : { o: 'v', x: x + 1, y });
      if (fence === 5 || fence === 6) score *= 1.4;
      if (species.some(sp => palsOf(sp).some(pal => species.includes(pal)))) score += 0.05;
      score += 0.05 * Math.min(2, here.filter(a => a.rare).length);
      // een dier dat net zijn kunstje laat zien aan de gasten: dat is extra leuk om te zien
      if (here.some(a => a.showing)) score += 0.04;
      // een dier dat net een snoepje kreeg of gewassen is, is extra vrolijk om naar te kijken
      score += 0.03 * Math.min(2, here.filter(a => a.glee > 0).length);
      if (!best || score > best.score) best = { score, x: x + dx + 0.5, y: y + dy + 0.5, species };
    }
    return best;
  }

  /** Het dier dat zich het laatst liet horen, en wanneer: een gast die ernaar kijkt, schrikt even. */
  private loud: Animal | null = null;
  private loudAt = 0;

  /** Wat de dieren doen in het verblijf waar een gast vanaf deze padtegel naar kijkt: een optelsom van PEN. */
  penMood(tile: number): number {
    const view = this.viewScore(tile);
    const region = view && this.grid.enclosureAt(Math.floor(view.x), Math.floor(view.y));
    if (!region) return 0;
    const [x, y] = tileXY(tile);
    let mood = this.poopsIn(region.id) > MAX_POOPS_CLEAN ? PEN.dirty : 0, awake = 0;
    for (const a of this.animals) {
      if (this.grid.regionOf[a.tile] !== region.id) continue;
      if (a.sick) mood |= PEN.sick;
      else if (!a.sleeping) {
        awake++;
        const doing = a.doing;
        if (doing === 'play' || doing === 'jump' || doing === 'roll' || doing === 'leap' || doing === 'happy' || a.showing) mood |= PEN.playing;
        // vlak bij het hek, of het dier liet zich net horen: daar schrikt een gast van
        if (Math.hypot(a.gx - x - 0.5, a.gy - y - 0.5) < 1.1 || (a === this.loud && this.clock - this.loudAt < 1.5)) mood |= PEN.scare;
        // een bang dier dat wegrent: daar schrikt een gast ook even van
        if (a.scaredOf && doing === 'run') mood |= PEN.scare;
      }
    }
    return awake || mood & PEN.sick ? mood : mood | PEN.asleep;
  }

  /** Loopt er een ontsnapt dier vlak bij dit punt? Zo ja, dan staat in `out` waar het is. */
  looseNear(gx: number, gy: number, out: [number, number]): boolean {
    for (const a of this.animals) {
      if (!a.escaped || Math.abs(a.gx - gx) > 2.6 || Math.abs(a.gy - gy) > 2.6) continue;
      out[0] = a.gx;
      out[1] = a.gy;
      return true;
    }
    return false;
  }

  /** Staat er een regenboog aan de hemel? Dan wijzen de gasten ernaar. */
  rainbowUp(): boolean {
    return this.rainbow > 3;
  }

  /** Ligt er een regenplas op deze tegel? Kinderen stampen erin. */
  puddleOn(tile: number): boolean {
    for (const p of this.rainPuddles) if (tileIndex(Math.floor(p.gx), Math.floor(p.gy)) === tile) return true;
    return false;
  }

  /** De eerste twee tegels pad bij de ingang liggen er al zodra er gasten mogen komen. */
  private startPath(): void {
    if (!this.has('paths')) return;
    const [x, y] = tileXY(ENTRANCE);
    for (const ty of [y, y - 1]) if (!this.grid.enclosureAt(x, ty)) this.grid.setTerrain(x, ty, PATH);
  }

  // ------------------------------------------------------------ knoppen
  private selectTool(id: ToolId, row?: string, option?: string): void {
    if (this.staffGhost) this.staffGhost.worker.mesh.visible = false;
    // wie voor het eerst personeel kiest, krijgt de uitleg
    if (id === 'staff' && !this.workers.length && !this.guideShown) this.showStaffGuide();
    // wie voor het eerst het witte hekje kiest, krijgt de uitleg van de kinderboerderij
    if (id === 'fence' && (option === 'picket' || option === 'petgate') && !this.told.has('petting')) this.showPettingGuide();
    this.lastInput = this.clock;
    this.hideHand();
    this.tool = id;
    this.linger = null;
    this.moving = null;
    if (row && option && row in this.option) this.option[row as keyof typeof this.option] = option;
    if (option) this.fresh.delete(option);
    // een ander ding begint weer recht; kies je hetzelfde nog een keer, dan staat het zoals je het had gedraaid
    if (this.canSpin()) {
      const key = `${id}:${this.spinning()}`;
      if (key !== this.quarterKey) this.quarter = this.spins = 0;
      this.quarterKey = key;
    }
    this.hud.hideMenu();
    this.view.hideGhost();
    this.showFaces(null);
    this.refreshTools(true);
  }

  /** Hoeveel kwartslagen het ding dat je gaat neerzetten gedraaid is (de draaiknop, of de toets R). */
  private quarter = 0;
  private quarterKey = '';
  /** Hoe vaak er op de draaiknop is gedrukt: zo draait het pijltje op de knop steeds dezelfde kant op. */
  private spins = 0;
  /** Waar de vinger of muis het laatst was: daar verschijnt het voorbeeld na het draaien. */
  private lastHover: [number, number] | null = null;

  /** Kun je wat je nu vasthebt draaien? Voerbak, slaapplek, speelgoed, alles van Park en alle winkels. */
  private canSpin(): boolean {
    // (een tussenpaal van de kabelbaan is rond: daar valt niets aan te draaien)
    // (en de rails leg je zoals grond: ook niets te draaien)
    if (this.mode() === 'pylon' || this.mode() === 'terrain') return false;
    return this.tool === 'trough' || this.tool === 'bed' || this.tool === 'toy' || this.tool === 'care' || this.tool === 'prop' || this.tool === 'decor' || this.tool === 'shop' || this.tool === 'rides';
  }

  /** Staat de tussenpaal van de kabelbaan in de rij van de attracties? Zodra er een huisje staat. En stond hij er de vorige keer? */
  private pylonOffered = false;
  private pylonTool(): boolean {
    return this.shops.some(s => s.kind === 'cablecar');
  }

  /** Wat je nu vasthebt om neer te zetten: de keuze onder het gekozen gereedschap (bij Attracties heet dat rijtje `ride`). */
  private spinning(): string {
    return this.tool === 'rides' ? this.option.ride : (this.option as Record<string, string>)[this.tool] ?? '';
  }

  /** De draaiknop: het ding dat je gaat neerzetten draait een kwartslag; het voorbeeld laat meteen zien hoe het komt te staan. */
  private spinGhost(): void {
    if (!this.canSpin()) return;
    this.quarter = (this.quarter + 1) % 4;
    this.spins++;
    this.hud.setSpin(true, this.spins, this.spinning());
    const box = this.view.renderer.domElement.getBoundingClientRect();
    const [cx, cy] = this.lastHover ?? [box.left + box.width / 2, box.top + box.height / 2];
    this.hover(cx, cy, false);
  }

  /** Iets op een rand een halve slag gedraaid? (De draaiknop een of drie keer ingedrukt.) */
  private get flip(): 1 | -1 {
    return this.quarter % 2 ? -1 : 1;
  }

  /**
   * Hoe een bord, heg of bloemperk op deze rand komt te liggen: langs de rand, met de voorkant naar het pad (of
   * naar de kant waar je tikt), en andersom als je de draaiknop hebt gebruikt. In kwartslagen, zoals bij een gebouw.
   */
  private edgeRot(e: Edge, side: 1 | -1): number {
    const face = this.faceFor(e, side) * this.flip;
    return e.o === 'h' ? (face > 0 ? 0 : 2) : face > 0 ? 1 : 3;
  }

  private refreshTools(force = false): void {
    const species = this.species();
    const pickFrom = <T extends string>(key: keyof typeof this.option, list: T[]): void => {
      if (!list.includes(this.option[key] as T)) this.option[key] = list[list.length - 1] ?? '';
    };
    pickFrom('world', this.worldOptions());
    const troughs = TROUGHS.filter(k => TROUGH[k].from <= this.level);
    if (!troughs.includes(this.option.trough as TroughKind)) this.option.trough = 'wood';
    if (!this.actionOptions().includes(this.option.action as ActionId)) this.option.action = 'broom';
    // eerst kies je de wereld (schuur, savanneboom, ...), daarboven staan de dieren van die wereld
    const shown = species.filter(sp => (HOME[sp] ?? 'aqua') === this.option.world);
    pickFrom('animal', shown);
    const grounds = this.terrainGroups();
    if (this.option.terrainGroup === 'park' && !grounds.park.length) this.option.terrainGroup = 'pen';
    // het gekozen stuk grond hoort bij de groep die open staat; wissel je van groep, dan komt het eerste van die groep
    const ground = this.option.terrainGroup === 'park' ? grounds.park : grounds.pen;
    if (!ground.includes(this.option.terrain as Terrain)) this.option.terrain = ground[0] ?? 'grass';
    pickFrom('bed', this.bedOptions());
    // voor het park speel je bijna elk level iets vrij
    const decors = DECORS.filter(k => DECOR[k].from <= this.level);
    // onder Park staat alles in groepen; in een groep staan versieringen, klein spul (op een kwart tegel) en
    // gebouwtjes (de bloembak, wc, bankje, speeltoestellen) door elkaar
    const parkProps = PARK_PROPS.filter(k => (PROP[k].from ?? 0) <= this.level);
    const parkIds = (group: string): string[] =>
      group === 'small' ? parkProps : [...decors.filter(k => DECOR[k].group === group), ...SHOPS.filter(k => this.has(k) && parkShopGroup(k) === group)];
    const decorGroups: string[] = PARK_GROUPS.filter(g => parkIds(g).length);
    if (!decorGroups.includes(this.option.decorGroup)) this.option.decorGroup = decorGroups[0] ?? 'green';
    pickFrom('decor', parkIds(this.option.decorGroup));
    // de kramen staan onder de knop Winkels; de speeltuin en de grote attracties onder de knop Attracties
    const rides = this.shopOptions().filter(k => ATTRACTIONS.includes(k)), plays = this.shopOptions().filter(k => PLAY.includes(k));
    const stalls = this.shopOptions().filter(k => !ATTRACTIONS.includes(k) && !PLAY.includes(k));
    if (this.option.rideGroup === 'rides' ? !rides.length : !plays.length) this.option.rideGroup = plays.length ? 'play' : 'rides';
    const rideRow = this.option.rideGroup === 'rides' ? rides : plays;
    // staat er een huisje van de kabelbaan, dan staat de tussenpaal ernaast in de rij
    this.pylonOffered = this.pylonTool();
    const pylon = this.pylonOffered && rideRow.includes('cablecar');
    // en staat de treinhalte in de rij, dan de rails ernaast
    const rails = rideRow.includes('station');
    // staat de knop Trein aan (de halte of de rails gekozen)?
    const train = this.tool === 'rides' && rails && (this.option.ride === 'station' || this.option.ride === RAILS_PICK);
    // en met het station van de safaritrein in de rij: het safarispoor ernaast, onder de knop Safari
    const trail = rideRow.includes('safari');
    const safari = this.tool === 'rides' && trail && (this.option.ride === 'safari' || this.option.ride === TRAIL_PICK);
    if (!(pylon && this.option.ride === PYLON) && !(rails && this.option.ride === RAILS_PICK) && !(trail && this.option.ride === TRAIL_PICK)) pickFrom('ride', rideRow);
    pickFrom('shop', stalls);
    pickFrom('fence', this.fenceOptions());
    // speelgoed onder Speelgoed; de warmtelamp, het ijsblok en het waterfilter onder Verzorging
    const toys = TOYS.filter(k => TOY_FROM[k] <= this.level && !CARE_TOYS.includes(k));
    const cares = CARE_TOYS.filter(k => TOY_FROM[k] <= this.level);
    pickFrom('toy', toys);
    pickFrom('care', cares);
    // natuur begint met vier dingen; de rest komt er om de paar levels bij (zie PROP in data.ts)
    const propRow = wildProps(this.level);
    if (!propRow.includes(this.option.prop as PropKind)) this.option.prop = propRow[0];
    const roles = (Object.keys(STAFF_FROM) as WorkerRole[]).filter(r => this.has(STAFF_FROM[r]));
    pickFrom('staff', roles);
    if ((this.tool === 'animal' && !species.length) || (this.tool === 'shop' && !this.shopOptions().length)) this.tool = 'hand';

    const hint = this.clock < this.nudge && this.tool !== 'action' ? 'action' : this.hintTool();
    // de balk wordt alleen opnieuw opgebouwd als er echt iets anders in komt; bij een munt meer of minder
    // verandert alleen het prijskaartje, anders flikkeren de plaatjes van de dieren
    this.hud.setAfford(this.coins);
    // met Speelgoed of Natuur open: een hartje op wat een dier in je park nu nog mist
    const wanted = new Set<string>();
    if (this.tool === 'toy' || this.tool === 'care') for (const k of this.tool === 'care' ? cares : toys) if (this.animals.some(a => !a.escaped && this.toyVerdict(a, k) === 'good')) wanted.add(k);
    if (this.tool === 'prop' && this.wantsWild()) for (const a of this.animals) if (a.wildAsk?.more && propRow.includes(a.wildAsk.prop)) wanted.add(a.wildAsk.prop);
    const key = [this.tool, this.linger, hint, this.level, this.season, ...Object.values(this.option), ...this.fresh, '/', ...wanted].join('|');
    if (!force && key === this.toolsKey) return;
    this.toolsKey = key;

    const opt = (id: string, ic: IconId, label: string, price = 0, tone?: ToolOption['tone']): ToolOption => ({
      id, icon: icon(ic), label, tone, price: price || undefined, cant: price > this.coins,
    });
    const acts = this.actionOptions();
    const defs: ToolDef[] = [
      opt('hand', 'hand', t('tool.hand')),
      // de actieknop komt erbij zodra er dieren zijn die kunnen poepen. Eerst is het alleen de veger; komen er
      // afval en versleten hekken bij, dan kies je in de rij erboven: veger, hamer of prikker
      ...(this.level >= 1
        ? [{
            ...opt('action', acts.length > 1 ? 'action' : 'broom', acts.length > 1 ? t('tool.action') : t('action.broom')),
            fresh: acts.some(k => this.fresh.has(k)),
            rows: acts.length > 1 ? [{ key: 'action', active: this.option.action, options: acts.map(k => ({ ...opt(k, k, t(`action.${k}`)), fresh: this.fresh.has(k) })) }] : [],
          }]
        : []),
      {
        ...opt('terrain', 'terrain', t('tool.terrain')),
        fresh: this.terrainOptions().some(k => this.fresh.has(k)),
        rows: [
          // van onder naar boven: de knop Grond, de groep (voor dieren of paden), en daarboven de soorten grond
          { key: 'terrain', active: this.option.terrain, options: ground.map(k => ({ ...opt(k, k, t(`terrain.${k}`)), fresh: this.fresh.has(k) })) },
          ...(grounds.park.length ? [{
            key: 'terrainGroup', active: this.option.terrainGroup,
            options: [
              { ...opt('pen', 'paw', t('terrain.group.pen')), fresh: grounds.pen.some(k => this.fresh.has(k)) },
              { ...opt('park', 'pathway', t('terrain.group.park')), fresh: grounds.park.some(k => this.fresh.has(k)) },
            ],
          }] : []),
        ],
      },
      {
        ...opt('fence', 'fence', t('tool.fence')),
        rows: [{ key: 'fence', active: this.option.fence, options: this.fenceOptions().map(k => opt(k, k as IconId, t(`fence.${k}`))) }],
      },
      // eerst is er alleen de houten bak; komen er grotere bij, dan kies je in de rij erboven
      troughs.length > 1
        ? {
            ...opt('trough', 'trough_empty', t('tool.trough')),
            fresh: troughs.some(k => this.fresh.has(k)),
            rows: [{ key: 'trough', active: this.option.trough, options: troughs.map(k => ({ ...opt(k, TROUGH_ICON[k], t(`trough.${k}`), TROUGH[k].price), fresh: this.fresh.has(k) })) }],
          }
        : opt('trough', 'trough_empty', t('tool.trough'), PRICE.trough),
      {
        ...opt('bed', 'shed', t('tool.bed')),
        rows: [{ key: 'bed', active: this.option.bed, options: this.bedOptions().map(k => opt(k, k, t(`bed.${k}`), PRICE.bed)) }],
      },
    ];
    if (this.has('fun'))
      defs.push({
        ...opt('toy', 'ball', t('tool.toy')),
        fresh: toys.some(k => this.fresh.has(k)),
        rows: [{ key: 'toy', active: this.option.toy, options: toys.map(k => ({ ...opt(k, k, t(`toy.${k}`), TOY_PRICE[k] ?? PRICE.toy), fresh: this.fresh.has(k), wanted: wanted.has(k) })) }],
      });
    // verzorging: wat een dier nodig heeft maar geen speelgoed is (warm, koel, schoon water)
    if (cares.length)
      defs.push({
        ...opt('care', 'lamp', t('tool.care')),
        fresh: cares.some(k => this.fresh.has(k)),
        rows: [{ key: 'care', active: this.option.care, options: cares.map(k => ({ ...opt(k, k, t(`toy.${k}`), TOY_PRICE[k] ?? PRICE.toy), fresh: this.fresh.has(k), wanted: wanted.has(k) })) }],
      });
    // natuur voor in de verblijven: graspollen, bloemetjes, stenen en bomen, per kwart tegel
    if (this.has('wild'))
      defs.push({
        ...opt('prop', 'tuft', t('tool.prop')),
        fresh: propRow.some(k => this.fresh.has(k)),
        rows: [{ key: 'prop', active: this.option.prop, options: propRow.map(k => ({ ...opt(k, PROP_ICON[k], t(`prop.${k}`), PROP[k].price), fresh: this.fresh.has(k), wanted: wanted.has(k) })) }],
      });
    if (this.has('decor')) {
      // een knop voor een versiering, voor klein spul of voor een gebouwtje: elk met zijn eigen plaatje, naam en prijs
      const parkOpt = (k: string) =>
        k in PROP ? opt(k, PROP_ICON[k as PropKind], t(`prop.${k}`), PROP[k as PropKind].price)
          : (SHOPS as string[]).includes(k) ? opt(k, k as IconId, t(`shop.${k}`), SHOP_PRICE[k as ShopKind])
            : opt(k, k as IconId, t(`decor.${k}`), DECOR[k as DecorKind].price);
      defs.push({
        ...opt('decor', 'parkgate', t('tool.decor')),
        fresh: decorGroups.some(g => parkIds(g).some(k => this.fresh.has(k))),
        rows: [
          // van onder naar boven: de knop Park, de groepen, en daarboven wat je uit die groep neerzet
          { key: 'decor', active: this.option.decor, options: parkIds(this.option.decorGroup).map(k => ({ ...parkOpt(k), fresh: this.fresh.has(k) })) },
          { key: 'decorGroup', active: this.option.decorGroup, options: decorGroups.map(g => ({ ...opt(g, PARK_GROUP_ICON[g], t(`decor.group.${g}`)), fresh: parkIds(g).some(k => this.fresh.has(k)) })) },
        ],
      });
    }
    if (stalls.length)
      defs.push({
        ...opt('shop', 'shopmix', t('tool.shop')),
        fresh: stalls.some(k => this.fresh.has(k)),
        rows: [{ key: 'shop', active: this.option.shop, options: stalls.map(k => ({ ...opt(k, k, t(`shop.${k}`), SHOP_PRICE[k]), fresh: this.fresh.has(k) })) }],
      });
    // de knop Attracties: de speeltuin (glijbaan, schommel, ...) en de grote attracties (fontein, uitkijktoren,
    // draaimolen, treintje, botsauto's, reuzenrad), elk in een eigen groep zodra ze er allebei zijn
    if (rides.length || plays.length)
      defs.push({
        ...opt('rides', 'carousel', t('tool.rides')),
        // (het safarispoor is geen gebouw, maar het staat hier wel: bij de knop Safari)
        fresh: [...rides, ...plays].some(k => this.fresh.has(k)) || this.fresh.has(TRAIL_PICK),
        rows: [
          // de knop Trein gekozen: daarboven de treinhalte en de rails
          ...(train ? [{
            key: 'ride', active: this.option.ride,
            options: [
              { ...opt('station', 'station', t('shop.station'), SHOP_PRICE.station), fresh: this.fresh.has('station') },
              { ...opt(RAILS_PICK, 'rails', t('terrain.rails')), fresh: this.fresh.has(RAILS_PICK) },
            ],
          }] : []),
          // de knop Safari gekozen: daarboven het station (met de jeep) en het safarispoor
          ...(safari ? [{
            key: 'ride', active: this.option.ride,
            options: [
              { ...opt('safari', 'safari', t('shop.safari'), SHOP_PRICE.safari), fresh: this.fresh.has('safari') },
              { ...opt(TRAIL_PICK, 'trail', t('shop.trail')), fresh: this.fresh.has(TRAIL_PICK) },
            ],
          }] : []),
          {
            key: 'ride', active: train ? 'station' : safari ? 'safari' : this.option.ride,
            options: rideRow.flatMap(k => [
              // het treintje is één knop: Trein (de halte en de rails staan erboven zodra je hem kiest)
              k === 'station'
                ? { ...opt(k, 'train', t('shop.group.train')), fresh: this.fresh.has(k) || this.fresh.has(RAILS_PICK) }
                // de safaritrein ook: Safari (het station en het spoor staan erboven)
                : k === 'safari'
                  ? { ...opt(k, 'safari', t('shop.group.safari')), fresh: this.fresh.has(k) || this.fresh.has(TRAIL_PICK) }
                  : { ...opt(k, k, t(`shop.${k}`), SHOP_PRICE[k]), fresh: this.fresh.has(k) },
              ...(pylon && k === 'cablecar' ? [{ ...opt(PYLON, PYLON, t('shop.cablepole'), CABLE.pylon), fresh: this.fresh.has(PYLON) }] : []),
            ]),
          },
          ...(rides.length && plays.length ? [{
            key: 'rideGroup', active: this.option.rideGroup,
            options: [
              { ...opt('play', 'slide', t('decor.group.play')), fresh: plays.some(k => this.fresh.has(k)) },
              { ...opt('rides', 'ferris', t('shop.group.rides')), fresh: rides.some(k => this.fresh.has(k)) || this.fresh.has(TRAIL_PICK) },
            ],
          }] : []),
        ],
      });
    if (species.length) {
      const rows: NonNullable<ToolDef['rows']> = [
        { key: 'sex', active: this.option.sex, options: [opt('male', 'boy', t('sex.male'), 0, 'boy'), opt('female', 'girl', t('sex.female'), 0, 'girl')] },
      ];
      rows.push({
        key: 'animal',
        active: this.option.animal,
        options: shown.map(k => ({ id: k, icon: speciesIcon(k), label: t(`species.${k}`), price: SPECIES[k].cost, cant: SPECIES[k].cost > this.coins })),
      });
      // de werelden staan onderaan, vlak boven de knop Dier, elk met een eigen plaatje (geen dierenkop)
      if (this.worldOptions().length > 1)
        rows.push({ key: 'world', active: this.option.world, options: this.worldOptions().map(w => ({ id: w, icon: icon(`world_${w}` as IconId), label: t(`world.${w}`) })) });
      defs.push({ ...opt('animal', 'paw', t('tool.animal')), rows });
    }
    if (this.has('keeper'))
      defs.push({
        ...opt('staff', 'keeper', t('tool.staff')),
        rows: [{ key: 'staff', active: this.option.staff, options: roles.map(r => ({ id: r, icon: icon(ROLE_ICON[r]), label: t(`staff.${r}`), price: WAGE, per: true })) }],
      });
    defs.push(opt('erase', 'erase', t('tool.erase')));
    const grouped = TOOL_GROUPS.flatMap(([group, ids]) => ids.flatMap(id => defs.filter(d => d.id === id).map(d => ({ ...d, group }))));
    this.hud.setTools(grouped, this.tool, hint, this.linger);
    this.hud.setSpin(this.canSpin() && !this.moving, this.spins, this.spinning());
    this.hud.setFans((this.tool === 'toy' || this.tool === 'care') && !this.moving ? this.toyFans(this.toyChoice()) : '', this.toyChoice());
    // boven de gekozen slaapplek: welke dieren erop slapen en hoeveel er op één passen
    if (this.tool === 'bed' && !this.moving) this.hud.setFans(this.bedFans(this.option.bed as BedKind), this.option.bed);
    // boven het gekozen hek hangen twee knoppen met het plaatje van dat hek: een heel hok slepen, of los plaatsen
    // (een poort, kijkruit of poortje zet je altijd los neer: daar valt niets te kiezen)
    const fenceKind = FENCE_KIND[this.option.fence], fenceIcon = icon(this.option.fence as IconId);
    const choice = this.tool === 'fence' && !this.moving && fenceKind !== 2 && fenceKind !== 6 && fenceKind !== 8 && fenceKind !== ELECTRIC.box;
    this.hud.setPick(choice ? [
      { id: 'box', icon: fenceIcon + icon('fencebox', 'mark'), label: t('fence.mode.box'), on: this.option.fenceMode === 'box' },
      { id: 'loose', icon: fenceIcon, label: t('fence.mode.loose'), on: this.option.fenceMode !== 'box' },
    ] : null, this.option.fence, id => {
      this.option.fenceMode = id;
      sfx('tap');
      this.refreshTools(true);
    });
  }

  /** Wat er onder de actieknop zit: de veger altijd, de prikker zodra er afval komt, de hamer zodra hekken slijten. */
  private actionOptions(): ActionId[] {
    return ['broom', ...(this.has('wear') ? (['hammer'] as const) : []), ...(this.has('bin') ? (['picker'] as const) : []), ...CARE_ACTIONS.filter(k => this.has(k)), ...this.park.actions()];
  }

  /** Een tik met het verkeerde gereedschap: het goede wordt alvast gekozen en de actieknop licht op. */
  private pointTo(act: ActionId, gx: number, gy: number): void {
    if (!this.actionOptions().includes(act)) return;
    this.option.action = act;
    this.floatAt(icon(act), gx, gy, 0.5);
    if (this.tool !== 'action') this.nudge = this.clock + 5;
    this.refreshTools(true);
  }

  /** Het versleten hek vlak bij dit punt, als dat er is. */
  private wornAt(gx: number, gy: number): Edge | null {
    const e = nearestEdge(gx, gy, 0.3);
    return e && this.wear.has(edgeKey(e)) ? e : null;
  }

  /** Ligt hier iets waar het gekozen gereedschap van de actieknop iets mee kan? Anders sleep je het veld. */
  private actionTarget(cx: number, cy: number): boolean {
    if (this.option.action === 'rake' || this.option.action === 'snowball') return this.park.target(this.option.action, cx, cy, this.view.groundPoint(cx, cy));
    if (this.option.action === 'broom') return !!this.pickPoop(cx, cy);
    if (this.option.action === 'picker') return !!this.pickLitter(cx, cy);
    const g = this.view.groundPoint(cx, cy);
    return !!g && !!this.wornAt(g.gx, g.gy);
  }

  private firstOpenGoal(): number {
    return this.shownGoals().findIndex(g => goalProgress(g, this.stats) < g.n);
  }

  private goalOpen(type: Goal['type']): boolean {
    return !!this.levelDef()?.goals.some(g => g.type === type && goalProgress(g, this.stats) < g.n);
  }

  /** De knop die hoort bij het eerste doel dat nog niet af is. */
  private hintTool(): string | null {
    const goal = this.shownGoals()[this.firstOpenGoal()];
    switch (goal?.type) {
      case 'enclosure':
      case 'electric': return 'fence';
      case 'trough': return 'trough';
      case 'bed': return 'bed';
      case 'path':
      case 'tunnel': return 'terrain';
      case 'decor': return 'decor';
      case 'wild': return 'prop';
      case 'rode': return 'rides';
      case 'shop': return goal.shop && parkShopGroup(goal.shop) ? 'decor' : goal.shop && (ATTRACTIONS.includes(goal.shop) || PLAY.includes(goal.shop)) ? 'rides' : 'shop';
      case 'animals':
      case 'together': return 'animal';
      case 'toys': return 'toy';
      case 'cleaned':
      case 'tidy': return 'action';
      case 'fed':
      case 'healed':
      case 'caught':
      case 'keeper': return 'staff';
      case 'sold':
      case 'coins': return 'hand';
      default: return null;
    }
  }

  private goalView(g: Goal, levelSpecies: SpeciesId | undefined): GoalView {
    const sp = g.species ?? levelSpecies;
    const line = goalLine(t, g);
    const html: Record<Goal['type'], string> = {
      enclosure: icon('pen'),
      trough: icon('trough'),
      bed: icon('straw'),
      path: icon('path'),
      guests: icon('guest') + icon('smile_good', 'badge'),
      coins: icon('coin'),
      shop: icon(g.shop ?? 'foodstall'),
      rode: icon(g.shop ?? 'ferris') + icon('guest', 'badge'),
      tunnel: icon('seatunnel'),
      decor: icon('flag'),
      wild: icon('tuft') + icon('pen', 'badge'),
      animals: g.species ? speciesIcon(g.species) : icon('paw'),
      happy: (g.species ? speciesIcon(g.species) : icon('paw')) + icon('heart', 'badge'),
      fed: icon(sp ? SPECIES[sp].food : 'veg'),
      cleaned: icon('poop'),
      born: icon('born'),
      kinds: icon('kinds') + icon('heart', 'badge'),
      happyany: icon('paw') + icon('heart', 'badge'),
      healed: icon('vet'),
      caught: icon('catch'),
      keeper: icon('keeper'),
      tidy: icon('litter'),
      sold: (g.product ? this.productIcon(g.product) : icon(g.shop ?? 'coin')) + icon('coin', 'badge'),
      // twee vriendjes samen: de ene kop groot, de andere klein erbij
      together: (g.species ? speciesIcon(g.species) : icon('paw')) + (g.mate ? speciesIcon(g.mate, 'badge') : ''),
      young: (g.species ? speciesIcon(g.species) : icon('paw')) + icon('born', 'badge'),
      toys: icon('ball') + icon('tyre', 'badge'),
      happyworld: icon(`world_${g.world ?? 'farm'}` as IconId) + icon('heart', 'badge'),
      electric: icon('electric') + icon('powerbox', 'badge'),
    };
    return { icon: html[g.type], label: textOf(t, line), n: g.n, who: line.who };
  }

  private refreshGoals(): void {
    const level = this.levelDef();
    const sp = level?.goals.find(x => x.species)?.species;
    // eerst de dieren die terug moeten (met een huisje erbij), dan de doelen van het level
    const views = this.shownGoals().map((g): GoalView => {
      const view = this.goalView(g, sp);
      if (g === this.backRest) return { ...view, icon: icon('paw') + icon('home', 'badge'), label: textOf(t, this.goalSay(g)), back: true, more: g.n };
      if (this.back.includes(g)) return { ...view, icon: speciesIcon(g.species!) + icon('home', 'badge'), label: textOf(t, this.goalSay(g)), back: true };
      return view;
    });
    this.hud.setGoals(level ? this.level + 1 : null, views, t(`world.${this.world()}`));
  }

  // ------------------------------------------------------------ figuren
  /** Een zin met de naam van de speler erin, als die naam is ingesproken. Anders null. */
  private named(key: string): Line | null {
    if (!this.player) return null;
    const line = say.named(key, this.player);
    return hasVoice(voiceId(line.who, textOf(t, line))) ? line : null;
  }

  /** Bij nood roept de verzorger de speler bij zijn naam, maar hooguit eens in de drie minuten. */
  private callForHelp(key: string): void {
    const line = this.named(key);
    if (!line || this.clock - this.calledAt < 300) return;
    this.calledAt = this.clock;
    this.lines.unshift(line);
  }

  /** Een compliment bij een gehaald level: elke keer een ander figuur en een andere stijl, met de naam als die er is. */
  private praise(): Line {
    const personal = Object.keys(NAMED).filter(k => k.startsWith('name.done')).map(k => this.named(k)).filter((l): l is Line => !!l);
    if (personal.length) return personal[this.level % personal.length];
    return say.praise((this.level * 3 + 1) % PRAISE.length);
  }

  /** Een figuur zegt dit nu. `again`: de speler vraagt er zelf om, dus het mag ook als het net nog klonk. */
  private sayNow(line: Line, again = false): void {
    const text = textOf(t, line);
    // precies deze zin klonk net nog: niet nog een keer (zie calm.ts)
    if (!again && this.lines.echo(text, this.clock)) return;
    this.said.set(line.id ?? line.key, this.clock);
    this.quietUntil = this.clock + 9;
    this.lines.spoke(this.clock, sizeOf(text), text);
    const id = voiceId(line.who, text);
    const tap = this.lineTap(line);
    // af en toe noemt het figuur de speler eerst bij zijn naam: "Senna, de gasten hebben honger."
    const call = this.player && !line.key.startsWith('name.') && !line.vars?.name ? voiceId(line.who, callText(t, this.player)) : '';
    if (call && this.clock - this.namedAt > 40 && Math.random() < 0.35 && hasVoice(call) && hasVoice(id)) {
      this.namedAt = this.clock;
      this.hud.say(line.who, line.mood, `${this.player}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`, playVoice([call, id]), tap, () => playVoice([call, id]));
    } else this.hud.say(line.who, line.mood, text, playVoice(id), tap, () => playVoice(id));
  }

  /** Een melding die over dit dier, deze gast of deze plek gaat: tik je erop, dan gaat het beeld erheen. */
  private lineAbout(line: Line, who: Animal | Guest | { gx: number; gy: number }): Line {
    return {
      ...line,
      at: () => {
        // weg uit het park? Dan valt er niets meer aan te wijzen
        if (who instanceof Animal ? !this.animals.includes(who) : 'wish' in who && !this.guests.guests.includes(who)) return null;
        return [who.gx, who.gy];
      },
    };
  }

  /** Wat een tik op een melding doet: het beeld gaat naar waar hij over ging, en wat erbij hoort gaat open (`go`). */
  private lineTap(line: Line): (() => void) | null {
    const at = line.at, spot = at && at() ? () => this.showSpot(at) : null, go = line.go;
    if (!go) return spot;
    return () => {
      spot?.();
      go();
    };
  }

  /**
   * De melding dat een kraam, restaurant of wc vies is. Tik je erop, dan gaat het beeld erheen en begint het
   * poetsspelletje meteen (als hij dan nog vies is).
   */
  private dirtyLine(shop: ShopObj): Line {
    return {
      ...(shop.kind === 'toilet' ? say.dirtyWc() : say.dirty()),
      at: () => (this.shops.includes(shop) ? blockCenter(shop) : null),
      go: () => {
        if (this.shops.includes(shop) && (shop.dirt ?? 0) >= 1) this.cleanGame(shop);
      },
    };
  }

  /**
   * Een kraam, restaurant of wc is net vies geworden: de gastvrouw meldt het, en een tik op de melding opent het
   * poetsspelletje. Is er een schoonmaker, dan niet: die poetst hem zelf.
   */
  private gotDirty(shop: ShopObj, was: number): void {
    if (was >= 1 || (shop.dirt ?? 0) < 1 || this.workers.some(w => w.role === 'clean' && !w.away)) return;
    this.mention(this.dirtyLine(shop), 90);
  }

  /** Het beeld gaat naar waar de melding over ging, en die plek licht een paar tellen op. */
  private showSpot(at: () => [number, number] | null): void {
    const spot = at();
    if (!spot) return;
    this.view.flyTo(spot[0], spot[1]);
    this.pointed = { at, until: this.clock + 6 };
    sfx('tap');
  }

  /** Een melding die mag wachten: alleen als het stil is en hij niet net al gezegd is. */
  private alert(line: Line, cooldown = REPEAT_AFTER): void {
    if (this.hud.speaking || this.lines.length || this.clock < Math.max(this.quietUntil, this.calmUntil) || this.celebrating || this.animalPlay.listening) return;
    // was het net druk, of is het nog maar kort stil? Dan wacht dit, behalve als het dringend is
    const busy = this.lines.busy(this.clock);
    if (line.mood !== 'urgent' && (busy >= CALM.alertBelow || !this.lines.rested('news', this.clock))) return;
    const last = this.said.get(line.id ?? line.key);
    if (last !== undefined && this.clock - last < cooldown) return;
    this.calmUntil = this.clock + alertGap(ALERT_GAP, busy);
    this.sayNow(line);
  }

  /**
   * Leuk nieuws dat in de rij mag: hooguit eens in de zoveel seconden, anders hoor je bij elk jong een stem. Het is
   * een nieuwtje: wacht het te lang omdat het druk is, dan gaat het stil naar het meldingenvenster (zie calm.ts).
   */
  private mention(line: Line, gap = 120, weight: Weight = 'news'): void {
    if (this.clock - (this.said.get(line.id ?? line.key) ?? -999) < gap || this.lines.has(l => l.key === line.key)) return;
    this.lines.push(line, weight);
  }

  /** Een bericht dat niet gezegd is omdat het te druk was: het staat wel in het meldingenvenster, zonder geluid. */
  private noteQuietly(line: Line): void {
    const text = textOf(t, line), id = voiceId(line.who, text);
    this.hud.note(line.who, line.mood, text, this.lineTap(line), () => playVoice(id));
  }

  private introduceLevel(): void {
    this.goalIdx = -2;
    const level = this.levelDef();
    this.lines.push(level ? say.level(this.level + 1) : this.maxLevel < LEVELS.length ? say.soon() : say.free());
    // de uitleg van iets nieuws hoor je één keer: niet opnieuw als je het spel later weer opent in hetzelfde level
    const once = (line: Line): void => {
      if (this.told.has(`new.${line.key}`)) return;
      this.told.add(`new.${line.key}`);
      this.lines.push(line);
    };
    if (this.level === FEATURE.fun) once(say.funNew());
    if (this.level === FEATURE.decor) once(say.decorNew());
    if (this.level === FEATURE.petting) once(say.pettingNew());
    if (this.level === FEATURE.climate) once(say.climateNew());
    if (this.level === FEATURE.wild) once(say.wildNew());
    if (this.level === FEATURE.safe) once(say.safeNew());
    if (this.level === FEATURE.night) once(say.nightNew());
    if (this.level === FEATURE.guard) once(say.guardNew());
    if (this.level === FEATURE.treat) once(say.treatNew());
    if (this.level === FEATURE.hose) once(say.hoseNew());
    if (this.level === FEATURE.parade) once(say.paradeNew());
    if (this.level === FEATURE.facepaint) once(say.paintNew());
    if (this.level === BONUS.dolphin && hasSpecies('dolphin')) once(say.aquaNew());
    // dingen die anders ongemerkt vrijkomen: hier zegt een figuur er één keer iets over
    if (this.level === FEATURE.moods) once(say.moodsNew());
    if (this.level === FEATURE.window) once(say.windowNew());
    if (this.level === FEATURE.cart) once(say.cartNew());
    if (this.level === FEATURE.wear) once(say.wearNew());
    for (const role of ['photo', 'guide', 'vet'] as const) if (this.level === FEATURE[role]) once(say.staffNew(role));
    // Dinoland: welkom, de eerste brul, het stroomhek voor de T-rex, en daar is de T-rex (zie dinos.ts)
    for (const line of dinoNews(this.level)) once(line);
    // vanaf nu kun je hulp aannemen: de verzorger vertelt hoe
    if (this.level === FEATURE.keeper) this.showStaffGuide();
    // de lucht, het gras en het achtergrondgeluid blijven overal hetzelfde: ze wisselen niet meer per wereld
    this.view.setWorld('farm');
    ambience('amb.farm');
    music();
    layer('amb.wind', 0.6);
    // de knop voor het eerste doel staat alvast op de goede keuze
    const first = level?.goals[0];
    if (first?.type === 'path') this.option.terrain = 'path';
    for (const g of level?.goals ?? []) if (g.type === 'shop' && g.shop && !this.stats.shops[g.shop]) this.pickShop(g.shop);
    // het laatste level: het stroomhek staat alvast klaar bij de knop Hek
    if (level?.goals.some(g => g.type === 'electric')) this.option.fence = 'electric';
    // een kraam die er al was, kan vanaf nu iets nieuws verkopen
    if (PRODUCTS.some(p => p.from === this.level && p.from > FEATURE[p.shop]) && !this.told.has(`products.${this.level}`)) {
      this.told.add(`products.${this.level}`);
      this.lines.push(say.host('new', 'happy'));
    }
  }

  private explainGoal(i: number): void {
    const g = this.shownGoals()[i];
    if (g) this.sayNow(this.goalSay(g), true);
  }

  // ------------------------------------------------------------ verblijven
  private pickName(listKey: string, used: string[]): string {
    const all = t(listKey).split(',');
    const free = all.filter(n => !used.includes(n));
    if (free.length) return free[Math.floor(Math.random() * free.length)];
    // alle namen zijn op: dezelfde namen opnieuw, met een volgnummer
    for (let n = 2; ; n++) {
      const again = all.filter(name => !used.includes(`${name} ${n}`));
      if (again.length) return `${again[Math.floor(Math.random() * again.length)]} ${n}`;
    }
  }

  /** Het doorzichtige poppetje onder de muis als je personeel gaat neerzetten. */
  private staffGhost: { worker: Worker; role: WorkerRole; gx: number; gy: number; ok: boolean } | null = null;

  private addWorker(role: WorkerRole, gx: number, gy: number, suit = 0, cart = false): Worker {
    const worker = new Worker(gx, gy, role);
    if (suit) worker.setSuit(suit);
    if (cart) worker.setCart(true);
    this.view.scene.add(worker.mesh);
    this.workers.push(worker);
    return worker;
  }

  private removeWorker(worker: Worker): void {
    worker.drop(this.claimed);
    this.view.scene.remove(worker.mesh);
    this.workers = this.workers.filter(w => w !== worker);
  }

  /** Personeel zet je neer in het park, buiten de verblijven: daar begint de werker te lopen. */
  private placeStaff(x: number, y: number): void {
    if (!this.grid.inBounds(x, y) || this.grid.enclosureAt(x, y) || this.taken(x, y) || isRail(this.grid.terrain[tileIndex(x, y)])) return this.nope(x + 0.5, y + 0.5);
    const role = this.option.staff as WorkerRole;
    this.addWorker(role, x + 0.5, y + 0.5).plop();
    if (this.staffGhost) this.staffGhost.worker.mesh.visible = false;
    sfx('place');
    this.floatAt(icon(ROLE_ICON[role]), x + 0.5, y + 0.5, 0.9);
    this.sayNow(say.hiredAs(role));
    this.backToHand();
  }

  /** Tik op een werker: je ziet wat hij doet en kunt hem naar huis sturen. */
  private workerMenu(worker: Worker): void {
    const s = this.view.toScreen(worker.gx, worker.gy, worker.height);
    const header = icon(ROLE_ICON[worker.role]) + `<i class="price">${WAGE}${t('per.hour')}</i>`;
    const items: ToolOption[] = [{ id: 'suit', icon: icon('suit'), label: t('staff.suit') }];
    // een karretje: daarmee loopt en werkt hij sneller
    if (this.has('cart') && !worker.cart && CART_ROLES.includes(worker.role)) items.push({ id: 'cart', icon: icon('cart'), label: t('staff.cart'), price: CART_PRICE, cant: this.coins < CART_PRICE });
    items.push({ id: 'bye', icon: icon('empty'), label: t('staff.bye') });
    this.hud.showMenu(s.x, s.y, t(`staff.${worker.role}`), items, id => {
      if (id === 'suit') {
        const swatches: ToolOption[] = SUIT_COLORS.map((c, i) => ({ id: String(i), icon: `<span class="swatch" style="background:#${c.toString(16).padStart(6, '0')}"></span>`, label: '', on: i === worker.suit }));
        this.hud.showMenu(s.x, s.y, t('staff.suit.pick'), swatches, pick => {
          worker.setSuit(Number(pick));
          sfx('paint');
          this.floatAt(icon('sparkle'), worker.gx, worker.gy, worker.height);
          void this.save();
        });
      } else if (id === 'cart') {
        if (!this.pay(CART_PRICE, worker.gx, worker.gy)) return;
        worker.setCart(true);
        sfx('place');
        this.floatAt(icon('cart'), worker.gx, worker.gy, worker.height);
      } else {
        this.removeWorker(worker);
        sfx('erase');
      }
    }, header);
  }

  /** De uitleg in stappen, de eerste keer dat het personeel erbij komt of je de knop kiest zonder dat je al iemand hebt. */
  private showStaffGuide(): void {
    this.guideShown = true;
    this.hud.showGuide(t('guide.staff.title'), [
      { icon: icon('keeper'), text: t('guide.staff.1') },
      { icon: icon('feed'), text: t('guide.staff.2') },
      { icon: icon('gate'), text: t('guide.staff.3') },
      { icon: icon('coin'), text: t('guide.staff.4') },
    ], t('guide.ok'));
    this.sayNow(say.staffHow(), true);
  }

  /** De naam van het park op het bord boven de ingang: met de naam van de speler, als die is ingevuld. */
  parkName(): string {
    return this.player ? t('park.sign.named', { name: this.player }) : t('park.sign');
  }

  // --- wat het personeel van het park moet weten
  feedJobs(): { trough: TroughObj; food: FoodId }[] {
    const jobs: { trough: TroughObj; food: FoodId }[] = [];
    for (const pen of this.pens)
      for (const { trough, food } of this.troughsOf(pen.region.id)) if (food && !(trough.food === food && trough.amount > 1)) jobs.push({ trough, food });
    return jobs;
  }

  /** Poep, afval en vieze kramen: bij elke vieze kraam hoort één vast briefje, zodat er maar één schoonmaker op afgaat. */
  private grime = new Map<ShopObj, { gx: number; gy: number; shop: ShopObj }>();
  /** Bakken met troebel water: de schoonmaker duikt erin en poetst het glas (zie divePlan). Eén vast briefje per bak. */
  private murky = new Map<Pen, { gx: number; gy: number; tank: Pen }>();
  cleanJobs(): KeeperPoop[] {
    for (const shop of [...this.grime.keys()]) if (!this.shops.includes(shop) || (shop.dirt ?? 0) < 1) this.grime.delete(shop);
    for (const shop of this.shops) if ((shop.dirt ?? 0) >= 1 && !this.grime.has(shop)) this.grime.set(shop, { gx: blockCenter(shop)[0], gy: blockCenter(shop)[1], shop });
    for (const pen of [...this.murky.keys()]) if (!this.tankPens.includes(pen) || pen.murk < MURK.job) this.murky.delete(pen);
    for (const pen of this.tankPens) if (pen.murk >= MURK.job && !this.murky.has(pen)) this.murky.set(pen, { ...this.tankMid(pen), tank: pen });
    // een dier dat al een poos vies is en dat de speler nog niet gewassen heeft: de schoonmaker neemt de slang mee
    const unwashed = this.animals.filter(a => !a.escaped && !a.sick && dusty(a.dust) && this.clock - (this.dirtySince.get(a) ?? this.clock) >= WASH_AFTER);
    return [...this.poops, ...this.litter, ...this.grime.values(), ...this.murky.values(), ...unwashed];
  }

  /**
   * Een plek buiten de bak, vlak tegen het glas, waar de schoonmaker kan staan: het liefst op het pad. Met `job`: staat
   * die plek er nog? Geeft het punt (een stukje naar het glas toe) of null.
   */
  private glassSpot(pen: Pen, job?: { gx: number; gy: number }): [number, number] | null {
    const inside = new Set(pen.region.tiles);
    let best: [number, number] | null = null;
    for (const e of this.grid.borderEdges(pen.region)) {
      if (this.grid.getEdge(e) !== 5) continue;
      // de tegel aan de buitenkant van dit stuk glas, en de kant waar het glas zit
      const [ox, oy, dx, dy] = e.o === 'h' ? (inside.has(tileIndex(e.x, e.y)) ? [e.x, e.y - 1, 0, 1] : [e.x, e.y, 0, -1]) : inside.has(tileIndex(e.x, e.y)) ? [e.x - 1, e.y, 1, 0] : [e.x, e.y, -1, 0];
      if (!this.grid.inBounds(ox, oy) || this.grid.enclosureAt(ox, oy) || !this.walkable(tileIndex(ox, oy))) continue;
      const at: [number, number] = [ox + 0.5 + dx * 0.3, oy + 0.5 + dy * 0.3];
      if (job) {
        if (Math.floor(job.gx) === ox && Math.floor(job.gy) === oy) return at;
        continue;
      }
      if (isPath(this.grid.terrain[tileIndex(ox, oy)])) return at;
      best ??= at;
    }
    return best;
  }

  /** Voor de klusser: elk versleten hek is een klus. Hetzelfde hek geeft steeds hetzelfde briefje, zodat er maar één klusser op afgaat. */
  private fixTargets = new Map<string, FixJob>();
  fixJobs(): FixJob[] {
    for (const key of [...this.fixTargets.keys()]) if (!this.wear.has(key)) this.fixTargets.delete(key);
    for (const key of this.wear.keys()) {
      if (this.fixTargets.has(key)) continue;
      const e = edgeOf(key);
      this.fixTargets.set(key, { e, gx: e.o === 'h' ? e.x + 0.5 : e.x, gy: e.o === 'h' ? e.y : e.y + 0.5 });
    }
    return [...this.fixTargets.values()];
  }

  workerFix(job: FixJob): void {
    if (this.wear.has(edgeKey(job.e))) this.repair(job.e);
  }

  /**
   * Kan een werker over deze tegel lopen? Om een voerbak, slaapplek, gebouw of versiering loopt hij heen; over speelgoed
   * stapt hij gewoon heen (speelgoed mag nooit de weg versperren, ook niet in de loopstand: zie walkGround).
   */
  walkable(tile: number): boolean {
    const [x, y] = tileXY(tile);
    return !(this.troughAt(x, y) || this.bedAt(x, y) || this.decorAt(x, y) || this.shopAt(x, y) || this.pylonAt(x, y));
  }

  /** Waar de voerder staat om deze bak te vullen: naast de bak, of bij een voeremmer buiten tegen het glas. */
  fillSpots(trough: KeeperTrough): number[] {
    const tr = trough as TroughObj;
    if (tr.kind === 'bucket') {
      const side = this.bucketSides(tr.x, tr.y).find(s => s.rot === tr.rot);
      return side && this.walkable(side.out) ? [side.out] : [];
    }
    return this.grid.neighbors(tileIndex(tr.x, tr.y)).filter(i => this.walkable(i));
  }

  workerFill(trough: KeeperTrough, food: FoodId): void {
    if (this.troughs.includes(trough as TroughObj)) this.keeperFill(trough, food);
  }

  workerClean(mess: KeeperPoop): void {
    if (mess instanceof Animal) {
      // een vies dier: de schoonmaker spuit het schoon vanaf waar hij staat
      if (this.animals.includes(mess) && dusty(mess.dust)) this.washed(mess, { gx: mess.gx, gy: mess.gy + 1.5 });
      return;
    }
    const grimy = (mess as { shop?: ShopObj }).shop;
    if (grimy) return this.cleanShop(grimy, false);
    const tank = (mess as { tank?: Pen }).tank;
    if (tank) {
      this.murky.delete(tank);
      return this.cleanTank(tank, false);
    }
    const p = mess as PoopObj;
    if (this.poops.includes(p)) this.keeperClean(p);
    else if (this.litter.includes(p)) {
      this.view.scene.remove(p.mesh);
      this.litter = this.litter.filter(x => x !== p);
      this.tidied++;
      this.floatAt(icon('sparkle'), p.gx, p.gy, 0.2);
    }
  }

  /**
   * Een werker kan niet bij zijn klus. Het spel zoekt uit waarom (zie reachProblem): de bouwer of de verzorger zegt
   * het, en de plek waar het misgaat licht op. `what`: de klus is een voerbak, een voeremmer, of (de bewaker) een dier
   * dat terug moet in een verblijf zonder poort.
   */
  noGate(gx: number, gy: number, what?: 'trough' | 'bucket' | 'guard'): void {
    const problem = what === 'guard' ? { why: 'nogate' as const, gx, gy, tiles: [] } : this.reachProblem(gx, gy, what);
    if (!problem) return;
    if (this.clock - this.gateHintAt > 12) {
      this.gateHintAt = this.clock;
      this.floatAt(icon(REACH_ICON[problem.why]), problem.gx, problem.gy, 0.9);
      if (problem.tiles.length) this.view.flash(problem.tiles);
    }
    this.alert(this.lineAbout(say.cantReach(problem.why), { gx: problem.gx, gy: problem.gy }));
  }

  /** De tegels waar het personeel kan komen: vanaf de ingang, de paden en waar de werkers staan, door poorten heen. */
  private reachCache: { at: number; tiles: Set<number> } | null = null;
  private staffReach(): Set<number> {
    if (this.reachCache && this.clock - this.reachCache.at < 1) return this.reachCache.tiles;
    const tiles = new Set<number>(), queue: number[] = [];
    const start = (i: number): void => {
      const [x, y] = tileXY(i);
      // (door het water van een aquarium loopt het personeel niet: daar duikt het, zie divePlan)
      if (tiles.has(i) || !this.grid.inBounds(x, y) || !this.walkable(i) || (this.tankTiles.has(i) && this.grid.terrain[i] !== TUBE)) return;
      tiles.add(i);
      queue.push(i);
    };
    start(tileIndex(Math.floor(W / 2), H - 1));
    for (const w of this.workers) start(tileIndex(Math.floor(w.gx), Math.floor(w.gy)));
    for (let i = 0; i < this.grid.terrain.length; i++) {
      const [x, y] = tileXY(i);
      if (isPath(this.grid.terrain[i]) && this.grid.inBounds(x, y) && !this.grid.enclosureAt(x, y)) start(i);
    }
    for (let head = 0; head < queue.length; head++) for (const j of this.grid.neighbors(queue[head], true)) start(j);
    this.reachCache = { at: this.clock, tiles };
    return tiles;
  }

  /**
   * Waarom kan het personeel niet in dit verblijf? Null als het er wel in kan. Geen poort; iets voor of achter de poort
   * (een voerbak, slaapplek, speelgoed, kraam of versiering op de tegel ervoor of erachter); een poort die uitkomt in een
   * ander verblijf waar ook geen weg uit is; of een poort waar het personeel niet bij kan komen. Met de plek erbij.
   */
  private penProblem(region: Region, reach = this.staffReach()): ReachProblem | null {
    if (region.tiles.some(i => reach.has(i))) return null;
    const inside = new Set(region.tiles);
    // (door een safaripoort loopt het personeel ook)
    const gates = this.grid.borderEdges(region).filter(e => [2, 8, 9].includes(this.grid.getEdge(e)));
    if (!gates.length) {
      const pen = this.pens.find(p => p.region.id === region.id);
      return { why: 'nogate', gx: pen?.cx ?? tileXY(region.tiles[0])[0] + 0.5, gy: pen?.cy ?? tileXY(region.tiles[0])[1] + 0.5, tiles: [] };
    }
    const sides = (e: Edge): number[] => (e.o === 'h' ? [[e.x, e.y - 1], [e.x, e.y]] : [[e.x - 1, e.y], [e.x, e.y]]).filter(([x, y]) => this.grid.inBounds(x, y)).map(([x, y]) => tileIndex(x, y));
    const loose = (i: number): boolean => !this.grid.enclosureAt(...tileXY(i));
    let far: ReachProblem | null = null, inner: ReachProblem | null = null;
    for (const e of gates) {
      const pair = sides(e);
      const [gx, gy] = e.o === 'h' ? [e.x + 0.5, e.y] : [e.x, e.y + 0.5];
      const stuck = pair.find(i => !this.walkable(i));
      if (stuck !== undefined) return { why: 'blocked', gx: tileXY(stuck)[0] + 0.5, gy: tileXY(stuck)[1] + 0.5, tiles: [stuck] };
      const out = pair.find(i => !inside.has(i));
      if (out === undefined) continue;
      if (loose(out)) far ??= { why: 'far', gx, gy, tiles: [out] };
      else inner ??= { why: 'inner', gx, gy, tiles: [out] };
    }
    // een poort naar het park, maar daar kan het personeel niet komen
    if (far) return far;
    // alleen poorten naar een ander verblijf: ligt dit verblijf ook tegen het park, dan hoort daar een poort in;
    // ligt het er middenin (helemaal omringd door een ander verblijf), dan moet het andere verblijf een poort hebben
    const touchesPark = this.grid.borderEdges(region).some(e => sides(e).some(i => !inside.has(i) && loose(i)));
    if (inner && !touchesPark) return inner;
    return { why: 'nogate', ...this.regionMid(region), tiles: [] };
  }

  private regionMid(region: Region): { gx: number; gy: number } {
    let sx = 0, sy = 0;
    for (const i of region.tiles) {
      const [x, y] = tileXY(i);
      sx += x + 0.5;
      sy += y + 0.5;
    }
    return { gx: sx / region.tiles.length, gy: sy / region.tiles.length };
  }

  /** Waarom kan het personeel niet bij deze plek? Eerst het verblijf (zie penProblem), dan de voerbak of voeremmer zelf. */
  private reachProblem(gx: number, gy: number, what?: 'trough' | 'bucket'): ReachProblem | null {
    const x = Math.floor(gx), y = Math.floor(gy);
    // in een aquarium duikt het personeel: dan gaat het om een trapje of een vrij stuk glas (zie tankProblem)
    const tank = this.grid.inBounds(x, y) ? this.tankAt(x, y) : undefined;
    if (tank) return this.tankProblem(tank);
    const region = this.grid.inBounds(x, y) ? this.grid.enclosureAt(x, y) : null;
    // (een voeremmer vult de voerder van buiten, tegen het glas: dan maakt een poort in de bak niet uit)
    const pen = region && what !== 'bucket' ? this.penProblem(region) : null;
    if (pen) return pen;
    // het verblijf is goed te bereiken, maar naast de voerbak (of buiten bij de voeremmer) is geen vrije plek
    if (what) return { why: what, gx, gy, tiles: [tileIndex(x, y)] };
    return null;
  }

  /** Wat er in het menu van een verblijf staat over het personeel: kan het erin, en bij elke voerbak? Null zonder personeel. */
  private penAccess(pen: Pen): ReachProblem | 'ok' {
    const reach = this.staffReach();
    // in een aquarium duikt het personeel (zie divePlan): via een trapje, of met een laddertje over het glas
    if (this.tankPens.includes(pen)) return this.tankProblem(pen, reach) ?? 'ok';
    const problem = this.penProblem(pen.region, reach);
    if (problem) return problem;
    for (const tr of this.troughs) {
      if (this.grid.regionOf[tileIndex(tr.x, tr.y)] !== pen.region.id) continue;
      if (!this.fillSpots(tr).some(i => reach.has(i))) return { why: tr.kind === 'bucket' ? 'bucket' : 'trough', gx: tr.x + 0.5, gy: tr.y + 0.5, tiles: [tileIndex(tr.x, tr.y)] };
    }
    return 'ok';
  }

  /** Per verblijf: waarom het personeel er niet in kan (null: het kan erin), uitgerekend met dezelfde `staffReach`. */
  private lockCache: { reach: Set<number>; pens: Map<number, ReachProblem | null> } | null = null;

  /**
   * Waarom het personeel niet in dit verblijf kan, voor de wens 'gate' (zie penProblem): geen poort, iets voor de
   * poort, of een poort die nergens heen leidt. Null als het er wel in kan, voor het level met personeel, en bij een
   * aquarium (dat doet het personeel van buiten, net als in penAccess).
   */
  private gateProblem(regionId: number): ReachProblem | null {
    if (!this.has('keeper')) return null;
    const reach = this.staffReach();
    if (this.lockCache?.reach !== reach) this.lockCache = { reach, pens: new Map() };
    const pens = this.lockCache.pens;
    if (!pens.has(regionId)) {
      const pen = this.pens.find(p => p.region.id === regionId);
      // (een aquarium heeft zijn eigen regels: de duikers gaan via een poort of een laddertje het water in, zie tankProblem)
      pens.set(regionId, !pen ? null : this.tankPens.includes(pen) ? this.tankProblem(pen, reach) : this.penProblem(pen.region, reach));
    }
    return pens.get(regionId) ?? null;
  }

  staffLocked(regionId: number): boolean {
    return !!this.gateProblem(regionId);
  }

  /**
   * Een tik op de wens 'gate' in het menu van een dier: het beeld gaat naar het verblijf, de plek licht op (het hele
   * verblijf als er geen poort is) en de bouwer zegt wat er mis is (zie say.cantReach).
   */
  private explainGate(a: Animal): void {
    this.hud.hideMenu();
    const region = this.grid.regions[this.grid.regionOf[a.tile]], problem = region ? this.gateProblem(region.id) : null;
    if (!region || !problem) return;
    this.view.flyTo(problem.gx, problem.gy);
    this.view.flash(problem.tiles.length ? problem.tiles : region.tiles);
    this.floatAt(icon(REACH_ICON[problem.why]), problem.gx, problem.gy, 0.9);
    this.sayNow(say.cantReach(problem.why), true);
  }

  /**
   * Een nieuw uur: elke werker krijgt loon over de tijd dat hij er was (zie wageFor). Wie een deel van het uur naar
   * huis was, krijgt minder; wie het hele uur weg was, niets. Is het geld op, dan wachten de werkers die niets kregen:
   * wat ze nog te goed hebben blijft staan, maar het loopt niet op zolang ze wachten.
   */
  private payWages(): void {
    let short = false, payed = false;
    for (const worker of this.workers) {
      const { coins, left } = wageFor(worker.worked);
      if (!coins) continue;
      worker.paid = this.coins >= coins;
      if (!worker.paid) {
        short = true;
        continue;
      }
      this.coins -= coins;
      worker.worked = left;
      payed = true;
    }
    if (payed) sfx('coin', { volume: 0.35, every: 1 });
    if (short) this.alert(say.cash('wage'), 300);
  }

  /** Na elke verandering aan de hekken: welke verblijven zijn er, welke zijn nieuw, welke zijn weg? */
  private syncPens(announce: boolean): void {
    const old = this.pens;
    const kept = new Set<Pen>();
    const next: Pen[] = [];
    for (const region of this.grid.enclosures()) {
      const tiles = new Set(region.tiles);
      let pen = old.find(p => !kept.has(p) && p.region.tiles.some(i => tiles.has(i)));
      if (pen) kept.add(pen);
      else {
        const saved = this.savedPens.find(s => tiles.has(s.tile));
        const name = saved?.name ?? this.pickName('names.pens', [...old, ...next].map(p => p.name));
        pen = { name, color: saved?.color ?? 0, region, cx: 0, cy: 0, ax: 0, ay: 0, sign: this.hud.makeSign(t('pen.closed')), closedUntil: 0, love: {}, murk: saved?.murk ?? 0 };
        if (announce) this.celebratePen(pen, !old.length && !next.length && this.level === 0);
      }
      pen.region = region;
      pen.cx = region.tiles.reduce((s, i) => s + tileXY(i)[0] + 0.5, 0) / region.tiles.length;
      pen.cy = region.tiles.reduce((s, i) => s + tileXY(i)[1] + 0.5, 0) / region.tiles.length;
      [pen.ax, pen.ay] = tileXY(region.tiles.reduce((best, i) => (tileXY(i)[0] + tileXY(i)[1] < tileXY(best)[0] + tileXY(best)[1] ? i : best)));
      next.push(pen);
    }
    for (const p of old) {
      if (kept.has(p)) continue;
      p.sign.remove();
      const gone = new Set(p.region.tiles);
      for (const a of this.animals) if (gone.has(a.tile)) this.react(a, 'bad');
    }
    this.pens = next;
  }

  // ------------------------------------------------------------ grond erbij
  /** Het beeld volgt de grond van het park: tegels, bomen en de bordjes Te koop. */
  private syncLand(): void {
    this.view.setLand(this.grid.land, SIDES.filter(side => !this.grid.owns(side)), side => this.grid.plot(side));
    for (const side of SIDES) {
      if (this.grid.owns(side)) {
        this.landSigns.get(side)?.remove();
        this.landSigns.delete(side);
      } else if (!this.landSigns.has(side)) this.landSigns.set(side, this.hud.makeForSale(LAND_PRICE, () => this.landMenu(side)));
    }
  }

  /** De strook die te koop is op dit punt, als die er is. */
  private plotAt(gx: number, gy: number): Side | null {
    for (const side of SIDES) {
      if (this.grid.owns(side)) continue;
      const p = this.grid.plot(side);
      if (gx >= p.x0 && gx < p.x1 && gy >= p.y0 && gy < p.y1) return side;
    }
    return null;
  }

  /**
   * De plek op de grond onder een tik of veeg. Heb je iets in de hand om te bouwen of weg te halen (of draag je een
   * dier), dan telt een punt vlak buiten de rand van het park als de rand zelf (zie pullInside): een hek of een boom
   * aan de rand steekt in het beeld boven de rand uit, en zonder dit kreeg je daar steeds het menu Meer grond in
   * plaats van dat er iets gebeurde. Met de lege hand blijft een tik buiten het park een tik op de grond die te koop is.
   */
  private aim(cx: number, cy: number): { gx: number; gy: number } | null {
    const g = this.view.groundPoint(cx, cy);
    if (!g || (this.tool === 'hand' && !this.moving)) return g;
    return pullInside(g.gx, g.gy, this.grid.land);
  }

  /** Tik op een strook grond die te koop is: kopen voor LAND_PRICE munten. */
  private landMenu(side: Side): void {
    const [cx, cy] = this.view.plotCenter(this.grid.plot(side));
    const s = this.view.toScreen(cx, cy, 1.6);
    this.hud.showMenu(s.x, s.y, t('land.title'), [{ id: 'buy', icon: icon('land'), label: t('land.buy'), price: LAND_PRICE, cant: this.coins < LAND_PRICE }], () => this.buyLand(side));
  }

  private buyLand(side: Side): void {
    const plot = this.grid.plot(side);
    const [cx, cy] = this.view.plotCenter(plot);
    if (this.grid.owns(side) || !this.pay(LAND_PRICE, cx, cy)) return;
    this.grid.expand(side);
    this.syncLand();
    this.view.paintTerrain(this.grid);
    this.gridChanged();
    // feest: de nieuwe grond licht op en het beeld schuift ernaartoe
    const tiles: number[] = [];
    for (let y = plot.y0; y < plot.y1; y++) for (let x = plot.x0; x < plot.x1; x++) tiles.push(tileIndex(x, y));
    this.view.flash(tiles);
    this.view.flyTo(cx, cy);
    sfx('fanfare');
    for (let k = 0; k < 9; k++) setTimeout(() => this.floatAt(icon('sparkle'), plot.x0 + Math.random() * (plot.x1 - plot.x0), plot.y0 + Math.random() * (plot.y1 - plot.y0), 0.4), k * 120);
    this.sayNow(say.bigger());
    void this.save();
  }

  /** Een hek is een verblijf geworden: witte gloed, sterretjes en de bouwer noemt de naam. */
  private celebratePen(pen: Pen, first = false): void {
    this.view.flash(pen.region.tiles);
    sfx('chime');
    const tiles = pen.region.tiles;
    for (let k = 0; k < Math.min(7, tiles.length); k++) {
      const [x, y] = tileXY(tiles[Math.floor(Math.random() * tiles.length)]);
      setTimeout(() => this.floatAt(icon('sparkle'), x + 0.2 + Math.random() * 0.6, y + 0.2 + Math.random() * 0.6, 0.3), k * 110);
    }
    this.sayNow(say.pen(pen.name));
    // bij het allereerste verblijf leert de bouwer je dat je het hek een kleur kunt geven
    if (first) this.lines.push(say.penColor());
  }

  /**
   * De verblijven waar het feest is als dit level gehaald is: die van de dieren waar het level om ging. Ging het
   * level niet over een dier (munten, gasten, een kraam), dan het verblijf met dieren het dichtst bij waar je kijkt.
   */
  private partyPens(level: Level): Pen[] {
    const stars = new Set(level.goals.map(g => g.species).filter((sp): sp is SpeciesId => !!sp));
    const lived = this.pens.filter(pen => this.animalsIn(pen.region.id).length);
    const named = lived.filter(pen => this.animalsIn(pen.region.id).some(a => stars.has(a.species)));
    if (named.length) return named;
    const at = this.view.target, far = (pen: Pen): number => Math.hypot(toWorldX(pen.cx) - at.x, toWorldZ(pen.cy) - at.z);
    return lived.sort((p, q) => far(p) - far(q)).slice(0, 1);
  }

  private penAt(x: number, y: number): Pen | undefined {
    const region = this.grid.enclosureAt(x, y);
    return region ? this.pens.find(p => p.region.id === region.id) : undefined;
  }

  private gridChanged(): void {
    // waar het safarispoor door een hek gaat, staat een safaripoort (en waar het weg is, staat het oude hek weer)
    trailGates(this.grid, this.trailWas);
    // de verblijven krijgen nieuwe nummers: wat per verblijf onthouden was, klopt niet meer
    this.wildSpotCache = null;
    this.syncPens(true);
    this.syncWear();
    this.poseEdgeDecors();
    this.view.paintTrail(this.trailMap());
  }

  /** Tekent de hekken opnieuw met hun slijtage en houdt bij welke verblijven een kapot hek hebben. */
  private syncWear(): void {
    const kinds = new Map<string, number>(this.grid.edges().map(x => [edgeKey(x.e), x.kind]));
    for (const key of [...this.wear.keys()]) {
      const kind = kinds.get(key) ?? 0;
      // het hek is weg, slijt niet (een poort), of er staat nu een ander soort hek: dat is weer heel
      if (!wears(kind) || (this.wornKind.get(key) ?? kind) !== kind) this.wear.delete(key);
      else this.wornKind.set(key, kind);
    }
    for (const key of [...this.wornKind.keys()]) if (!this.wear.has(key)) this.wornKind.delete(key);
    // elk verblijf kleurt zijn eigen hek; een hek tussen twee verblijven krijgt de kleur van het laatste
    const tints = new Map<string, number>();
    for (const pen of this.pens) if (pen.color) for (const e of this.grid.borderEdges(pen.region)) tints.set(edgeKey(e), pen.color);
    this.view.syncFences(this.grid, this.wear, tints);
    this.syncTanks();
    this.broken = new Map();
    for (const region of this.grid.enclosures()) {
      const gone = this.grid.borderEdges(region).find(e => this.wear.get(edgeKey(e)) === WEAR.broken);
      const mend = gone && MEND[this.grid.getEdge(gone)];
      if (mend) this.broken.set(region.id, mend);
    }
    // uit een gebarsten ruit met water erachter druppelt het: de plek aan de droge kant van het glas
    this.leaks = [];
    for (const [key, phase] of this.wear) {
      if (this.wornKind.get(key) !== 5 || !needsGame(phase)) continue;
      const e = edgeOf(key);
      const sides: [number, number][] = e.o === 'h' ? [[e.x, e.y - 1], [e.x, e.y]] : [[e.x - 1, e.y], [e.x, e.y]];
      const wet = sides.map(([x, y]) => this.grid.inBounds(x, y) && this.tankTiles.has(tileIndex(x, y)));
      if (wet[0] === wet[1]) continue;
      const [dx, dy] = sides[wet[0] ? 1 : 0], [mx, my] = e.o === 'h' ? [e.x + 0.5, e.y] : [e.x, e.y + 0.5];
      this.leaks.push([mx + (dx + 0.5 - mx) * 0.4, my + (dy + 0.5 - my) * 0.4]);
    }
  }

  brokenPen(regionId: number): boolean {
    return this.broken.has(regionId);
  }

  /**
   * Een hek slijt een stapje (zie wearStep in wear.ts): meestal een hek dat al versleten is, soms een nieuw. Elk soort
   * hek doet mee (hout, het witte hekje, steen, net en glas), maar alleen om een verblijf waar dieren wonen.
   */
  private wearFence(): void {
    const fresh = this.pens.filter(p => this.animalsIn(p.region.id).length).flatMap(p => this.grid.borderEdges(p.region)).filter(e => wears(this.grid.getEdge(e)) && !this.wear.has(edgeKey(e))).map(edgeKey);
    const step = wearStep(this.wear, fresh);
    if (!step) return;
    this.wear.set(step.key, step.phase);
    this.syncWear();
  }

  /**
   * Een versleten hek is weer heel: na één tik met de hamer, na het spelletje, of door de klusser. Het gereedschap van
   * dat soort hek zweeft op (hamer, troffel, knoop of lijm).
   */
  private repair(e: Edge): void {
    const mend = MEND[this.grid.getEdge(e)] ?? 'wood';
    this.wear.delete(edgeKey(e));
    this.syncWear();
    sfx(MEND_SOUND[mend]);
    const [x, y] = e.o === 'h' ? [e.x + 0.5, e.y] : [e.x, e.y + 0.5];
    this.floatAt(icon(MEND_ICON[mend]), x, y, 0.6);
    this.floatAt(icon('sparkle'), x, y, 0.3);
  }

  /**
   * Een tik met de hamer op een versleten hek. Licht versleten (fase 1): één tik en het zit weer vast, zodat je er
   * met de hamer zo een paar achter elkaar meepakt. Los of kapot: het spelletje van dat soort hek (zie fixgame.ts). Is
   * dat af, dan is het hek weer heel; klik je het weg, dan blijft het zoals het was. Ligt er al een kaart (je sleept
   * met de hamer over nog een hek), dan gebeurt er niets. De bouwer leest de uitleg voor.
   */
  private mend(e: Edge): void {
    const key = edgeKey(e), kind = this.grid.getEdge(e), how = MEND[kind], phase = this.wear.get(key);
    if (!how || !phase || this.playing()) return;
    if (!needsGame(phase)) return this.repair(e);
    this.hud.hush();
    // het hek krijgt in de tekening de kleur die het in het park heeft
    const pen = this.pens.find(p => p.color && this.grid.borderEdges(p.region).some(b => edgeKey(b) === key));
    const tint = pen?.color ? (FENCE_COLORS as Record<number, number[]>)[kind]?.[pen.color] : undefined;
    const sides: [number, number][] = e.o === 'h' ? [[e.x, e.y - 1], [e.x, e.y]] : [[e.x - 1, e.y], [e.x, e.y]];
    playFix({
      mend: how, phase, white: kind === 7,
      color: tint === undefined ? undefined : `#${tint.toString(16).padStart(6, '0')}`,
      tank: sides.some(([x, y]) => this.grid.inBounds(x, y) && this.tankTiles.has(tileIndex(x, y))),
      say: text => void playVoice(voiceId('builder', text)),
      onDone: fixed => {
        if (fixed && this.wear.has(key) && this.grid.getEdge(e) === kind) this.repair(e);
      },
    });
  }

  /** Afval prikken: het gaat mee tot je op een afvalbak tikt. */
  private pickUp(p: PoopObj): void {
    if (this.carry >= MAX_CARRY) {
      // bij slepen over meer afval niet steeds opnieuw melden
      if (this.clock < this.fullAt) return;
      this.fullAt = this.clock + 1.5;
      this.floatAt(icon('bin'), p.gx, p.gy, 0.5);
      this.floatAt(t('carry.full'), p.gx, p.gy, 0.9, 'word');
      return;
    }
    this.view.scene.remove(p.mesh);
    this.litter = this.litter.filter(x => x !== p);
    this.carry++;
    sfx('tap', { every: 0.1 });
    this.floatAt(icon('litter'), p.gx, p.gy, 0.4);
  }

  /** Alles wat je in je handen hebt gaat in de afvalbak: een munt per stuk. */
  private dump(bin: ShopObj): void {
    const [x, y] = edgePose(bin);
    this.tidied += this.carry;
    this.earn(this.carry, x, y);
    this.carry = 0;
    sfx('place');
    this.floatAt(icon('sparkle'), x, y, 0.6);
    this.pulse(bin.mesh, 0.25);
  }

  /** Laat iets even opveren, omdat het gebruikt wordt. */
  private pulse(mesh: THREE.Object3D, amp = 0.08, seconds = 0.4): void {
    if (!this.pulses.some(p => p.mesh === mesh)) this.pulses.push({ mesh, from: this.clock, until: this.clock + seconds, amp });
  }

  /** Alles wat uit zichzelf beweegt: opverende kramen en bakken, wuivende vlaggen en bomen, stromend water. */
  private animateProps(): void {
    for (const p of this.pulses) {
      const k = (this.clock - p.from) / (p.until - p.from);
      const s = k >= 1 ? 1 : 1 + p.amp * Math.sin(k * Math.PI);
      p.mesh.scale.set(s, s, s);
    }
    if (this.pulses.length) this.pulses = this.pulses.filter(p => this.clock < p.until + 0.05);
    const t = this.clock;
    // alles wat in het park staat beweegt een beetje: het beeld weet per ding hoe
    for (const d of this.decors) this.view.animateDecor(d.mesh, d.kind, t, d.x * 2 + d.y);
  }

  /** Het verblijf onder de muis (met het handje) en het verblijf waarvan het menu open staat: die lichten zacht op. */
  private hoverPen: Pen | null = null;
  /** Waar de muis boven hangt en waar een tik een menu opent (dier, gast, werker, voerbak, winkel): daar komt een ring. */
  private hoverAt: { at: () => [number, number]; w: number; h: number } | null = null;
  /** De tegels en randen die nu wit oplichten onder wat je aanwijst, en voor welk blok dat was uitgerekend. */
  private hoverGlow: { key: string; tiles: number[]; edges: Edge[] } = { key: '', tiles: [], edges: [] };

  /** Het witte vlak met rand onder een blok tegels (een kraam, een voerbak, of de tegel waar een dier of gast op staat). */
  private glowBlock(x: number, y: number, w: number, h: number): { tiles: number[]; edges: Edge[] } {
    const glow = this.hoverGlow, key = `${x},${y},${w},${h}`;
    if (glow.key === key) return glow;
    glow.key = key;
    glow.tiles = [];
    glow.edges = [];
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) if (this.grid.inBounds(x + dx, y + dy)) glow.tiles.push(tileIndex(x + dx, y + dy));
    for (let dx = 0; dx < w; dx++) glow.edges.push({ o: 'h', x: x + dx, y }, { o: 'h', x: x + dx, y: y + h });
    for (let dy = 0; dy < h; dy++) glow.edges.push({ o: 'v', x, y: y + dy }, { o: 'v', x: x + w, y: y + dy });
    return glow;
  }
  private menuPen: Pen | null = null;

  private penMenu(pen: Pen): void {
    this.menuPen = pen;
    const s = this.view.toScreen(pen.cx, pen.cy, 0.5);
    const opt = (id: string, ic: IconId, key: string, price = 0): ToolOption => ({ id, icon: icon(ic), label: t(key), price: price || undefined, cant: price > this.coins });
    const items = [opt('color', 'paint', 'pen.color'), opt('rename', 'dice', 'pen.rename')];
    items.push(opt('empty', 'empty', 'pen.empty'));
    // of het personeel erin kan (en bij elke voerbak), en zo niet: waarom niet. Een tik laat de plek zien.
    const access = this.has('keeper') ? this.penAccess(pen) : null;
    const header = access ? `<button class="access ${access === 'ok' ? 'ok' : 'no'}" type="button">${icon(access === 'ok' ? 'check' : REACH_ICON[access.why])}<span>${t(`access.${access === 'ok' ? 'ok' : access.why}`)}</span></button>` : '';
    this.hud.showMenu(s.x, s.y, pen.name, items, id => {
      if (id === 'color') {
        // tien kleuren die bij dit soort hek horen: hout, steen of net
        const colors = FENCE_COLORS[this.grid.penKind(pen.region) as 1 | 3 | 4 | 5 | 7] ?? FENCE_COLORS[1];
        const swatches: ToolOption[] = colors.map((c, i) => ({ id: String(i), icon: `<span class="swatch" style="background:#${c.toString(16).padStart(6, '0')}"></span>`, label: '', on: i === pen.color }));
        this.hud.showMenu(s.x, s.y, t('pen.color.pick'), swatches, pick => {
          pen.color = Number(pick);
          this.syncWear();
          sfx('paint');
          this.view.flash(pen.region.tiles);
          void this.save();
        });
      } else if (id === 'rename') {
        pen.name = this.pickName('names.pens', this.pens.map(p => p.name));
        this.floatAt(pen.name, pen.cx, pen.cy, 0.6, 'word');
      } else if (this.animalsIn(pen.region.id).length) {
        // leegmaken kan je niet terugdraaien, dus eerst nog even vragen
        this.hud.showMenu(s.x, s.y, t('pen.empty.sure'), [opt('yes', 'check', 'yes'), opt('no', 'cross', 'no')], answer => {
          if (answer === 'yes') for (const a of this.animalsIn(pen.region.id)) this.removeAnimal(a);
        });
      }
    }, header);
    if (access && access !== 'ok')
      document.querySelector('#menu .access')?.addEventListener('click', () => {
        this.hud.hideMenu();
        this.view.flyTo(access.gx, access.gy);
        if (access.tiles.length) this.view.flash(access.tiles);
        this.floatAt(icon(REACH_ICON[access.why]), access.gx, access.gy, 0.9);
        this.sayNow(say.cantReach(access.why), true);
      });
  }

  // ------------------------------------------------------------ park
  private troughAt(x: number, y: number): TroughObj | undefined {
    return this.troughs.find(tr => tr.x === x && tr.y === y);
  }

  private bedAt(x: number, y: number): BedObj | undefined {
    return this.beds.find(b => b.x === x && b.y === y);
  }

  private shopAt(x: number, y: number): ShopObj | undefined {
    return this.shops.find(s => !s.edge && x >= s.x && x < s.x + shopTiles(s)[0] && y >= s.y && y < s.y + shopTiles(s)[1]);
  }

  /**
   * Het hoge toestel waar dit punt van het scherm op valt, ook als de grond eronder een andere tegel is: het rad van
   * het reuzenrad en de top van de toren steken ver boven hun eigen tegels uit, en juist daar tik je op. Staan er
   * twee achter elkaar, dan telt het voorste.
   */
  private tallShopUnder(cx: number, cy: number): ShopObj | undefined {
    let best: ShopObj | undefined, least = Infinity;
    for (const s of this.shops) {
      const top = RIDE_TOP[s.kind];
      if (!top || s.edge) continue;
      const far = this.view.boxUnder(cx, cy, s.x, s.y, shopTiles(s)[0], shopTiles(s)[1], top);
      if (far >= 0 && far < least) {
        best = s;
        least = far;
      }
    }
    return best;
  }

  /**
   * De voeremmer van een aquarium waar dit punt van het scherm op valt. Hij hangt hoog aan het glas, dus de grond onder
   * je vinger is een andere tegel: zo tik je gewoon op de emmer zelf. Staan er twee achter elkaar, dan telt de voorste.
   */
  private bucketUnder(cx: number, cy: number): TroughObj | undefined {
    let best: TroughObj | undefined, least = Infinity;
    for (const tr of this.troughs) {
      if (!tr.hang) continue;
      // de emmer met zijn haken en gootje, tegen de kant van het glas: een strook van 0,4 breed en 0,6 diep
      const rot = tr.rot ?? 0, across = rot === 0 || rot === 2;
      const x = tr.x + (across ? 0.3 : rot === 1 ? 0 : 0.4), y = tr.y + (across ? (rot === 0 ? 0 : 0.4) : 0.3);
      const far = this.view.boxUnder(cx, cy, x, y, across ? 0.4 : 0.6, across ? 0.6 : 0.4, 0.85, 0.4);
      if (far >= 0 && far < least) {
        best = tr;
        least = far;
      }
    }
    return best;
  }

  /** Het bankje, de bloembak of de afvalbak op deze rand. */
  private edgeItemAt(e: Edge): ShopObj | undefined {
    return this.shops.find(s => s.edge === e.o && s.x === e.x && s.y === e.y);
  }

  /** Staat er iets op deze rand: een hek, een bankje of bak, of een paal, bord of heg? */
  private edgeUsed(e: Edge): boolean {
    return this.grid.getEdge(e) !== 0 || !!this.edgeItemAt(e) || !!this.edgeDecorAt(e);
  }

  /** Aan welke kant van de rand ligt het pad? 1 = zuid of oost, -1 = noord of west, 0 = aan geen of aan beide kanten. */
  private edgeFace(e: Edge): number {
    const onPath = (x: number, y: number): boolean => this.grid.inBounds(x, y) && isPath(this.grid.terrain[tileIndex(x, y)]);
    const before = e.o === 'h' ? onPath(e.x, e.y - 1) : onPath(e.x - 1, e.y), after = onPath(e.x, e.y);
    return before === after ? 0 : after ? 1 : -1;
  }

  /**
   * Mag hier iets op de rand staan (bankje, afvalbak, bloembak, paraplubak)? Niet dubbel, en niet in of tegen een
   * gebouw. Op een vrije rand niet tegen een verblijf aan. Staat er een hek, dan mag het er net naast, aan de kant
   * buiten het verblijf: met het gezicht naar het hek (zo kijk je vanaf een bankje naar de dieren), of met de draaiknop
   * met de rug ernaartoe (zie edgeAway); niet bij een poort.
   */
  private edgeFits(e: Edge): boolean {
    if (!this.grid.validEdge(e) || this.edgeItemAt(e) || this.edgeDecorAt(e)) return false;
    const sides = edgeSides({ x: e.x, y: e.y, edge: e.o });
    if (!sides.length) return false;
    const free = (i: number): boolean => {
      const [x, y] = tileXY(i);
      return !this.grid.enclosureAt(x, y) && !this.shopAt(x, y) && this.grid.terrain[i] !== WATER && !isRail(this.grid.terrain[i]);
    };
    const fence = this.grid.getEdge(e);
    if (fence !== 0) return fence !== 2 && fence !== 8 && sides.length === 2 && sides.filter(free).length === 1;
    return sides.every(free);
  }

  /**
   * Staat er een hek op deze rand, dan staat een bankje of bak aan de kant buiten het verblijf en kijkt het naar het
   * hek: 1 of -1. Zonder hek 0 (dan kiest het pad of de speler de kant).
   */
  private fencedFace(e: Edge): number {
    if (this.grid.getEdge(e) === 0) return 0;
    // het ding staat een stukje van de rand af, aan de kant waar het vanaf kijkt; tegel (x, y) is de zuid- of oostkant
    return this.grid.inBounds(e.x, e.y) && !this.grid.enclosureAt(e.x, e.y) ? -1 : 1;
  }

  /**
   * Staat dit met zijn rug naar de rand? Een afvalbak tegen een hek wel: anders zit de klep aan de kant van het hek
   * en kan niemand erbij. Een bankje kijkt juist naar het hek, naar de dieren. `turned`: met de draaiknop omgedraaid,
   * dan andersom: zo kan een bankje ook met de rugleuning naar het hok staan (en kijk je naar het pad).
   */
  private edgeAway(kind: ShopKind, e: Edge, turned = false): boolean {
    return this.fencedFace(e) !== 0 && (kind === 'bin') !== turned;
  }

  /** De rand van tegel (x, y) waar een los ding uit een ouder spel het best past: het liefst langs het pad. */
  private edgeNear(x: number, y: number): Edge | null {
    const options: Edge[] = [{ o: 'h', x, y }, { o: 'h', x, y: y + 1 }, { o: 'v', x, y }, { o: 'v', x: x + 1, y }];
    const fits = options.filter(e => this.edgeFits(e));
    return fits.find(e => this.edgeFace(e) !== 0) ?? fits[0] ?? null;
  }

  /**
   * Naar welke kant iets op een rand kijkt. Ligt er aan één kant pad, dan staat het op de rand van dat pad en
   * kijkt het naar het pad (bij iets uit een ouder spel dat toen was omgedraaid: er juist vanaf). Ligt er aan beide
   * kanten pad, of aan geen van beide, dan telt de kant waar de speler bij het neerzetten tikte (`set`).
   */
  private faceOf(s: { x: number; y: number; edge?: 'h' | 'v'; turned?: boolean; set?: number }): number {
    const fenced = this.fencedFace({ o: s.edge!, x: s.x, y: s.y });
    if (fenced) return fenced;
    const auto = this.edgeFace({ o: s.edge!, x: s.x, y: s.y });
    if (auto) return s.turned ? -auto : auto;
    return s.set || (s.turned ? -1 : 1);
  }

  /**
   * Op welke rand komt een bankje, bloembak of afvalbak als je hier tikt? De dichtstbijzijnde, maar de rand van
   * een pad trekt een beetje: tik je op een tegel naast het pad, dan komt het langs het pad te staan en niet
   * er dwars op of midden in het gras.
   */
  private itemEdge(gx: number, gy: number): Edge | null {
    const near = nearestEdge(gx, gy);
    if (!near || this.edgeFace(near) !== 0) return near;
    const tx = Math.max(0, Math.min(W - 1, Math.floor(gx))), ty = Math.max(0, Math.min(H - 1, Math.floor(gy)));
    const fx = gx - tx, fy = gy - ty;
    const options: [number, Edge][] = [
      [Math.abs(fy), { o: 'h', x: tx, y: ty }],
      [Math.abs(1 - fy), { o: 'h', x: tx, y: ty + 1 }],
      [Math.abs(fx), { o: 'v', x: tx, y: ty }],
      [Math.abs(1 - fx), { o: 'v', x: tx + 1, y: ty }],
    ];
    const reach = Math.min(...options.map(o => o[0])) + PATH_PULL;
    let best: Edge | null = null, bestD = reach;
    for (const [d, e] of options) {
      if (d <= bestD && this.edgeFace(e) !== 0 && this.edgeFits(e)) {
        best = e;
        bestD = d;
      }
    }
    return best ?? near;
  }

  /** Hoe iets op deze rand komt te staan als je aan kant `side` tikt: naar het pad als dat er aan één kant ligt, anders naar jou toe. */
  private faceFor(e: Edge, side: 1 | -1): number {
    return this.fencedFace(e) || this.edgeFace(e) || side;
  }

  /**
   * Naar welke kant een gebouw het best kan kijken: de kant waar het meeste pad tegenaan ligt. Bij gelijk
   * spel het liefst naar het zuiden of oosten, want dan zie je de voorkant. 0 = zuid, 1 = oost, 2 = noord, 3 = west.
   * Een marktkraam is niet vierkant: die kijkt alleen over een lange kant, dus hij draait uit zichzelf hooguit
   * een halve slag. `like`: zo staat hij nu (of zo komt hij te staan). `tier`: het niveau van een restaurant (een groter
   * restaurant beslaat meer tegels; ook dat draait hooguit een halve slag, dus het blijft op zijn eigen tegels).
   */
  private autoRot(x: number, y: number, kind: ShopKind, like = 0, tier: Tier = 1): number {
    // de tribune kijkt naar het water: haar rug (waar de bankjes naartoe kijken) tegen de bak van glas
    const pool = kind === 'show' ? this.showPool(x, y, ...shopSpan(kind, like)) : null;
    if (pool) return (pool.side + 2) % 4;
    // de treinhalte kijkt met zijn perron naar het spoor; ligt er nog geen spoor, dan naar het pad
    const rails = kind === 'station' ? this.railSides(x, y, ...shopSpan(kind, like)) : null;
    if (rails?.some(n => n > 0)) return rails.reduce((best, n, r) => (n > rails[best] ? r : best), 0);
    const sides = this.pathSides(x, y, ...spanOf(kind, like, tier));
    const turns = SHOP_DEEP[kind] ? [like % 2, (like % 2) + 2] : [0, 1, 2, 3];
    return turns.reduce((best, r) => (sides[r] > sides[best] ? r : best), turns[0]);
  }

  /** Hoeveel tegels pad er tegen elke kant van een blok aan liggen: [zuid, oost, noord, west]. */
  private pathSides(x: number, y: number, w: number, h: number): number[] {
    // (een overweg telt niet: daar kun je niet blijven staan)
    const onPath = (tx: number, ty: number): number => (this.grid.inBounds(tx, ty) && isPath(this.grid.terrain[tileIndex(tx, ty)]) && !isRail(this.grid.terrain[tileIndex(tx, ty)]) ? 1 : 0);
    const sides = [0, 0, 0, 0];
    for (let i = 0; i < w; i++) {
      sides[0] += onPath(x + i, y + h);
      sides[2] += onPath(x + i, y - 1);
    }
    for (let i = 0; i < h; i++) {
      sides[1] += onPath(x + w, y + i);
      sides[3] += onPath(x - 1, y + i);
    }
    return sides;
  }

  /** Hoeveel tegels spoor er tegen elke kant van een blok aan liggen (zonder hek ertussen): [zuid, oost, noord, west]. */
  private railSides(x: number, y: number, w: number, h: number): number[] {
    const rail = (fx: number, fy: number, dx: number, dy: number): number =>
      this.grid.inBounds(fx + dx, fy + dy) && isRail(this.grid.terrain[tileIndex(fx + dx, fy + dy)]) && this.grid.canStep(fx, fy, dx, dy) ? 1 : 0;
    const sides = [0, 0, 0, 0];
    for (let i = 0; i < w; i++) {
      sides[0] += rail(x + i, y + h - 1, 0, 1);
      sides[2] += rail(x + i, y, 0, -1);
    }
    for (let i = 0; i < h; i++) {
      sides[1] += rail(x + w - 1, y + i, 1, 0);
      sides[3] += rail(x, y + i, -1, 0);
    }
    return sides;
  }

  /** Het pad is veranderd: bankjes, bakken en gebouwen draaien hun gezicht naar het pad. */
  private faceEdgeItems(): void {
    for (const s of this.shops) {
      if (!s.edge) {
        if (!s.manual) s.rot = this.autoRot(s.x, s.y, s.kind, s.rot ?? 0, tierOf(s.tier));
        this.view.poseShop(s.mesh, s.x, s.y, s.kind, undefined, s.rot ?? 0, s.tier);
        continue;
      }
      s.face = this.faceOf(s);
      s.away = this.edgeAway(s.kind, { o: s.edge, x: s.x, y: s.y }, s.turned) || undefined;
      this.view.poseShop(s.mesh, s.x, s.y, s.kind, { o: s.edge, face: s.face, away: s.away });
    }
  }

  /** Aan welke kant van de rand ligt dit punt? 1 = zuid of oost, -1 = noord of west. Daar kijkt een bankje of bak naartoe. */
  private edgeSide(e: Edge, gx: number, gy: number): 1 | -1 {
    return (e.o === 'h' ? gy >= e.y : gx >= e.x) ? 1 : -1;
  }

  /** Staat er iets op deze tegel? `skip`: dit gebouw telt niet mee (het restaurant dat groter wordt, zie blockTile). */
  private taken(x: number, y: number, skip?: ShopObj): boolean {
    const shop = this.shopAt(x, y);
    return !!(this.troughAt(x, y) || this.bedAt(x, y) || this.toyAt(x, y) || this.decorAt(x, y) || (shop && shop !== skip) || this.pylonAt(x, y));
  }

  private addTrough(x: number, y: number, food: FoodId | null, amount: number, kind: TroughKind = 'wood', rot = 0): TroughObj {
    const tr: TroughObj = { x, y, food, amount, kind, rot, mesh: this.view.makeTrough(x, y, kind, rot) };
    if (kind === 'bucket') tr.hang = hangAt(x, y, rot);
    this.view.fillTrough(tr.mesh, food, amount);
    this.troughs.push(tr);
    return tr;
  }

  /**
   * De kanten van tegel (x, y) waar een voeremmer aan het glas kan hangen (zie bucketSides in grid.ts), de beste kant
   * eerst: waar de voerder buiten kan staan, en het liefst op een pad.
   */
  private bucketSides(x: number, y: number): { rot: number; out: number }[] {
    const score = (i: number): number => (this.walkable(i) ? 2 : 0) + (isPath(this.grid.terrain[i]) ? 1 : 0);
    return bucketSides(this.grid, x, y).sort((a, b) => score(b.out) - score(a.out));
  }

  /** De stand van een voeremmer op deze tegel: `want` als die kant glas heeft, anders de beste kant; null zonder glas. */
  private bucketRot(x: number, y: number, want?: number): number | null {
    const sides = this.bucketSides(x, y);
    return sides.find(s => s.rot === want)?.rot ?? sides[0]?.rot ?? null;
  }

  /**
   * Een voerbak in het water van een aquarium hangt als voeremmer aan het glas. Verandert het hek of het water, dan
   * hangt de emmer aan een andere kant, of wordt hij weer een gewone bak als er geen glas meer is. Zo worden ook
   * voerbakken uit een ouder spel, die in het water stonden, een emmer.
   */
  private fitBuckets(): void {
    for (const tr of this.troughs) {
      const wet = this.tankTiles.has(tileIndex(tr.x, tr.y));
      // een bak die midden in het water staat (uit een ouder spel) schuift naar de dichtstbijzijnde vrije plek aan het glas
      if (wet && tr.kind !== 'bucket' && this.bucketRot(tr.x, tr.y) === null) {
        const region = this.grid.regionOf[tileIndex(tr.x, tr.y)];
        const spots = [...this.tankTiles]
          .map(i => tileXY(i))
          .filter(([sx, sy]) => this.grid.regionOf[tileIndex(sx, sy)] === region && !this.taken(sx, sy) && this.bucketRot(sx, sy) !== null)
          .sort((a, b) => Math.hypot(a[0] - tr.x, a[1] - tr.y) - Math.hypot(b[0] - tr.x, b[1] - tr.y));
        if (spots.length) [tr.x, tr.y] = spots[0];
      }
      const rot = this.tankTiles.has(tileIndex(tr.x, tr.y)) ? this.bucketRot(tr.x, tr.y, tr.kind === 'bucket' ? tr.rot : undefined) : null;
      if (rot === null ? tr.kind !== 'bucket' : tr.kind === 'bucket' && tr.rot === rot) continue;
      this.view.scene.remove(tr.mesh.group);
      tr.kind = rot === null ? 'wood' : 'bucket';
      tr.rot = rot ?? 0;
      tr.hang = rot === null ? undefined : hangAt(tr.x, tr.y, rot);
      tr.amount = Math.min(tr.amount, TROUGH[tr.kind].portions);
      tr.mesh = this.view.makeTrough(tr.x, tr.y, tr.kind, tr.rot);
      this.view.fillTrough(tr.mesh, tr.food, tr.amount);
    }
  }

  /** Wat er op deze tegel staat (palen en borden op een rand tellen niet: die nemen geen tegel in). */
  /** Wat er op deze tegel staat. Staan er meer kleine dingen op, dan het ding dat het dichtst bij (gx, gy) staat. */
  private decorAt(x: number, y: number, gx?: number, gy?: number): DecorObj | undefined {
    let best: DecorObj | undefined, bestD = 99;
    for (const b of this.decors) {
      if (b.edge || b.x !== x || b.y !== y) continue;
      if (gx === undefined || gy === undefined) return b;
      const [qx, qy] = quarterAt(b.q), d = Math.hypot(x + qx - gx, y + qy - gy);
      if (d < bestD) [best, bestD] = [b, d];
    }
    return best;
  }

  /** Staat er op dit vakje (een kwart tegel) al iets? Een gebouw, voerbak of grote versiering vult de hele tegel. */
  private cellTaken(cx: number, cy: number): boolean {
    const x = cx >> 1, y = cy >> 1, q = (cx & 1) + (cy & 1) * 2;
    // (ook een tussenpaal van de kabelbaan houdt zijn tegel bezet: daar komt geen graspol of boom tegenaan)
    if (this.troughAt(x, y) || this.bedAt(x, y) || this.toyAt(x, y) || this.shopAt(x, y) || this.pylonAt(x, y)) return true;
    return this.decors.some(d => !d.edge && d.x === x && d.y === y && (d.q === undefined || d.q === q));
  }

  /** De paal of het bord op deze rand. */
  private edgeDecorAt(e: Edge): DecorObj | undefined {
    return this.decors.find(b => b.edge === e.o && b.x === e.x && b.y === e.y);
  }

  /** Waar een versiering staat: midden op de tegel, of op de rand (naast het hek, als daar een hek staat). */
  private decorPos(d: { x: number; y: number; kind?: DecorKind; edge?: 'h' | 'v' | 'c'; q?: number }): [number, number] {
    if (d.edge === 'c') return [d.x, d.y];
    const shift = this.decorShift(d) * EDGE_SHIFT, [qx, qy] = quarterAt(d.edge ? undefined : d.q);
    return [d.x + (d.edge === 'v' ? shift : qx), d.y + (d.edge === 'h' ? shift : qy)];
  }

  /**
   * Staat er een hek op de rand van deze versiering, dan schuift hij een stukje op, zodat hij naast het hek staat
   * en binnen de tegel blijft: naar de kant buiten het verblijf (1 = zuid of oost, -1 = noord of west). Zonder
   * hek staat hij midden op de rand (0). Een paal (lamp, vlag) schuift niet op: die staat precies op het hek.
   */
  private decorShift(d: { x: number; y: number; kind?: DecorKind; edge?: 'h' | 'v' | 'c' }): number {
    if (!d.edge || d.edge === 'c' || (d.kind && POLE_DECOR.includes(d.kind)) || this.grid.getEdge({ o: d.edge, x: d.x, y: d.y }) === 0) return 0;
    const free = (x: number, y: number): boolean => this.grid.inBounds(x, y) && !this.grid.enclosureAt(x, y);
    // de tegel aan de zuid- of oostkant is tegel (x, y) zelf; aan de andere kant ligt zijn buur
    if (free(d.x, d.y)) return 1;
    return (d.edge === 'h' ? free(d.x, d.y - 1) : free(d.x - 1, d.y)) ? -1 : 1;
  }

  /** Er is een hek bij gekomen of weggehaald: wat op een rand staat, schuift naast het hek of weer terug. */
  private poseEdgeDecors(): void {
    for (const d of this.decors) if (d.edge) this.view.poseDecor(d.mesh, d.x, d.y, d.edge, this.decorShift(d), this.decorLift(d));
    this.syncStrings();
  }

  /**
   * Een lage lamp staat bovenop het hek, anders zie je hem niet: zo hoog is het hek op zijn plek (op een hoek de
   * paal, midden op een rand de bovenste lat). Zonder hek, of bij een hoge paal: 0.
   */
  private decorLift(d: { x: number; y: number; kind?: DecorKind; edge?: 'h' | 'v' | 'c' }): number {
    if (!d.edge || !d.kind || !LOW_POLES.includes(d.kind)) return 0;
    let top = 0;
    for (const e of spotEdges({ o: d.edge, x: d.x, y: d.y })) top = Math.max(top, FENCE_TOP[this.grid.getEdge(e)]?.[d.edge === 'c' ? 0 : 1] ?? 0);
    return top;
  }

  /** De paal of het bord op deze plek (een rand of een hoek). */
  private spotDecorAt(spot: Spot): DecorObj | undefined {
    return this.decors.find(b => b.edge === spot.o && b.x === spot.x && b.y === spot.y);
  }

  /**
   * Mag hier een paal (lamp, vlag, slingerpaal)? Op een hoek van een tegel of midden op een rand, en niet dubbel.
   * Staat er een hek, dan staat de paal precies op het hek (niet in een poort: daar moet je doorheen). Zonder hek
   * niet in een verblijf, niet midden in een gebouw, en niet midden op een rand tussen twee padtegels of op het
   * spoor: daar lopen de gasten (en jij, als je rondloopt) en rijdt de trein. Op de hoek van een tegel staat een
   * paal nooit in de weg.
   */
  private poleFits(spot: Spot): boolean {
    if (!this.grid.validSpot(spot) || this.spotDecorAt(spot)) return false;
    if (spot.o !== 'c' && this.edgeItemAt({ o: spot.o, x: spot.x, y: spot.y })) return false;
    const tiles = spotTiles(spot).filter(([x, y]) => this.grid.inBounds(x, y));
    if (!tiles.length) return false;
    // midden in een gebouw: alle tegels eromheen horen bij hetzelfde gebouw
    const shops = tiles.map(([x, y]) => this.shopAt(x, y));
    if (shops[0] && shops.length === spotTiles(spot).length && shops.every(sh => sh === shops[0])) return false;
    const fences = spotEdges(spot).map(e => this.grid.getEdge(e)).filter(k => k !== 0);
    if (fences.length) return spot.o === 'c' || (fences[0] !== 2 && fences[0] !== 8);
    if (tiles.some(([x, y]) => this.grid.enclosureAt(x, y))) return false;
    // (ook niet midden op een rand waar het spoor overheen loopt)
    return spot.o === 'c' || !tiles.every(([x, y]) => isPath(this.grid.terrain[tileIndex(x, y)]) || isRail(this.grid.terrain[tileIndex(x, y)]));
  }

  /** Hoe een paal gedraaid staat: op een rand kijkt hij naar het pad of naar jou toe, op een hoek zoals de draaiknop staat. */
  private poleRot(spot: Spot, gx: number, gy: number): number {
    return spot.o === 'c' ? this.quarter : this.edgeRot({ o: spot.o, x: spot.x, y: spot.y }, this.edgeSide({ o: spot.o, x: spot.x, y: spot.y }, gx, gy));
  }

  /** Een lamp, vlag of slingerpaal neerzetten op de plek het dichtst bij je vinger: een hoek van de tegel of het midden van een rand. */
  private placePole(gx: number, gy: number): void {
    const kind = this.option.decor as DecorKind, spot = nearestSpot(gx, gy);
    if (!spot) return;
    const [cx, cy] = spotPos(spot);
    if (!this.poleFits(spot)) return this.nope(cx, cy);
    if (!this.pay(DECOR[kind].price, cx, cy)) return;
    this.addDecor(spot.x, spot.y, kind, spot.o, this.poleRot(spot, gx, gy));
    sfx('place');
    this.floatAt(icon('sparkle'), cx, cy, 0.6);
    // palen zet je vaak met een paar achter elkaar neer (een rij lantaarns langs het pad): de knop blijft aan
  }

  /**
   * Mag hier een paal, bord, heg of bloemperk op de rand? Niet dubbel en niet in een gebouw. Op een vrije rand niet
   * tegen een verblijf aan. Staat er een hek, dan mag het ernaast, aan de kant buiten het verblijf; niet bij een
   * poort (daar moet je doorheen kunnen) en geen bloemenboog (daar loop je onderdoor).
   */
  private edgeDecorFits(e: Edge, kind: DecorKind = this.option.decor as DecorKind): boolean {
    if (!this.grid.validEdge(e) || this.edgeItemAt(e) || this.edgeDecorAt(e)) return false;
    const fence = this.grid.getEdge(e);
    if (fence !== 0) {
      // (en niet bij de stroomkast: die hangt al aan de buitenkant van het hek)
      if (fence === 2 || fence === 8 || fence === 9 || fence === ELECTRIC.box || kind === 'arch') return false;
      return edgeSides({ x: e.x, y: e.y, edge: e.o }).some(i => !this.grid.enclosureAt(...tileXY(i)) && !this.shopAt(...tileXY(i)) && this.grid.terrain[i] !== WATER && !isRail(this.grid.terrain[i]));
    }
    const sides = edgeSides({ x: e.x, y: e.y, edge: e.o }).map(i => tileXY(i));
    if (!sides.length || sides.some(([x, y]) => !this.grid.inBounds(x, y) || this.grid.enclosureAt(x, y))) return false;
    // langs het spoor mag het; dwars over het spoor (spoor aan beide kanten) of tegen een overweg niet
    const ground = sides.map(([x, y]) => this.grid.terrain[tileIndex(x, y)]);
    if (ground.every(isRail) || ground.includes(CROSSING)) return false;
    const [a, b] = sides.map(([x, y]) => this.shopAt(x, y));
    return !(a && a === b);
  }

  /** Een lantaarn, vlag, wegwijzer, heg of bloemperk zet je op een rand, net als een hek: het ligt langs die rand. */
  private placeDecorOnEdge(e: Edge | null, side: 1 | -1 = 1): void {
    const kind = this.option.decor as DecorKind;
    if (!e) return;
    const [cx, cy] = this.decorPos({ x: e.x, y: e.y, kind, edge: e.o });
    if (!this.edgeDecorFits(e)) return this.nope(cx, cy);
    if (!this.pay(DECOR[kind].price, cx, cy)) return;
    this.addDecor(e.x, e.y, kind, e.o, this.edgeRot(e, side));
    // een wegwijzer of plattegrond: verdwaalde gasten in de buurt weten de weg weer
    if (kind === 'signpost' || kind === 'mapboard') this.signPlaced(cx, cy, WAYFIND[kind]);
    sfx('place');
    this.floatAt(icon('sparkle'), cx, cy, 0.6);
    this.backToHand();
  }

  private addDecor(x: number, y: number, kind: DecorKind, edge?: 'h' | 'v' | 'c', rot = 0, q?: number, color = 0): DecorObj {
    // iets kleins staat in zijn kwart van de tegel: een halve tegel van het midden af
    const [qx, qy] = quarterAt(q);
    const decor: DecorObj = { x, y, kind, edge, rot, q, mesh: this.view.makeDecor(x + qx - 0.5, y + qy - 0.5, kind, edge, rot, this.decorShift({ x, y, kind, edge }), this.decorLift({ x, y, kind, edge })) };
    if (color && (kind === 'flag' || kind === 'bunting')) {
      decor.color = color;
      if (kind === 'flag') this.view.flagColor(decor.mesh, color);
    }
    this.decors.push(decor);
    if (kind === 'bunting' || kind === 'lightstring') this.syncStrings();
    if (kind === 'pond') this.syncPonds();
    return decor;
  }

  /** Vijvers die naast elkaar liggen, laat het beeld in elkaar overlopen: na elke vijver erbij of eraf opnieuw. */
  private syncPonds(): void {
    this.view.syncPonds(this.decors.filter(d => d.kind === 'pond'));
  }

  /**
   * Een versiering mag op een vrije tegel buiten de verblijven, niet op het pad of in het water. Iets kleins (`q`:
   * het kwart van de tegel) heeft alleen zijn eigen kwart nodig: er mogen dus vier kleine dingen op één tegel, ook
   * naast een graspol of een steen, maar niet op een tegel waar al iets groots staat.
   */
  private decorFits(x: number, y: number, q?: number): boolean {
    if (!this.grid.inBounds(x, y) || this.grid.enclosureAt(x, y)) return false;
    const terrain = this.grid.terrain[tileIndex(x, y)];
    if (isPath(terrain) || terrain === WATER || isRail(terrain)) return false;
    // (iets groots niet op het safarispoor: daar rijdt de jeep; over iets kleins in een kwart rijdt hij heen)
    if (q === undefined) return !this.grid.trail[tileIndex(x, y)] && !this.taken(x, y);
    const cx = x * 2 + (q & 1), cy = y * 2 + (q >> 1);
    return !this.cellTaken(cx, cy) && !this.propCells.has(this.cellKey(cx, cy));
  }

  /** Het kwart waar deze versiering komt als je hier tikt; iets groots staat midden op de tegel (geen kwart). */
  private decorQuarter(kind: DecorKind, gx?: number, gy?: number): number | undefined {
    return SMALL_DECOR.includes(kind) && gx !== undefined && gy !== undefined ? quarterOf(gx, gy) : undefined;
  }

  private placeDecor(x: number, y: number, gx?: number, gy?: number): void {
    const kind = this.option.decor as DecorKind;
    const q = this.decorQuarter(kind, gx, gy), [qx, qy] = quarterAt(q);
    if (!this.decorFits(x, y, q)) return this.nope(x + qx, y + qy);
    if (!this.pay(DECOR[kind].price, x + qx, y + qy)) return;
    this.addDecor(x, y, kind, undefined, this.quarter, q);
    this.uncover(x, y);
    sfx('place');
    this.floatAt(icon('sparkle'), x + qx, y + qy, 0.6);
    // iets kleins zet je vaak met een paar tegelijk neer: dan blijft de knop aan
    if (q === undefined) this.backToHand();
  }

  /** Versieringen binnen twee tegels maken een gast een beetje blijer; meer dan drie telt niet extra. */
  charm(tile: number): number {
    const [x, y] = tileXY(tile);
    let near = 0;
    for (const d of this.decors) if (Math.abs(d.x - x) <= 2 && Math.abs(d.y - y) <= 2) near++;
    return Math.min(3, near) * 0.015;
  }

  private toyAt(x: number, y: number): ToyObj | undefined {
    return this.toys.find(b => b.x === x && b.y === y);
  }

  private addToy(x: number, y: number, kind: ToyKind, rot = 0): ToyObj {
    const toy: ToyObj = { x, y, kind, rot, mesh: this.view.makeToy(x, y, kind, rot) };
    // de losse stukken (de ballen, de liggende stam) kunnen rollen: bij elk stuk hoort waar het ligt en hoe snel het gaat
    const parts = toy.mesh.userData.loose as THREE.Object3D[] | undefined;
    if (parts) {
      const c = Math.cos((rot * Math.PI) / 2), s = Math.sin((rot * Math.PI) / 2);
      toy.loose = parts.map(obj => {
        const { x: hx, z: hz, r, turn, wheel } = obj.userData as { x: number; z: number; r: number; turn?: number; wheel?: boolean };
        return {
          obj, r, hx, hz, turn: turn ?? 0, line: turn !== undefined, wheel: !!wheel, yaw: 0, spin: 0,
          ox: hx * c + hz * s, oy: hz * c - hx * s, vx: 0, vy: 0, h: 0, vh: 0, s: 0, vs: 0, lo: 0, hi: 0, route: null, step: 0, homing: 0, home: true,
        };
      });
    }
    this.toys.push(toy);
    return toy;
  }

  playWith(toy: { x: number; y: number }, seconds: number, facing?: number, hits = 0): void {
    const obj = this.toyAt(toy.x, toy.y);
    if (!obj) return;
    obj.playUntil = this.clock + seconds;
    // speelgoed dat zelf beweegt, telt vanaf nu: precies gelijk met het dier
    obj.playFrom = this.clock;
    obj.hits = hits;
    // de hoepel draait naar het dier dat erdoor springt
    if (facing !== undefined) {
      obj.was = obj.facing;
      obj.facing = facing;
    }
  }

  /** Een dier geeft een los stuk speelgoed een duwtje met zijn neus: het rolt van het dier weg. Lukt niet als het ding weg is. */
  nudgeToy(toy: { x: number; y: number }, piece: number, fromX: number, fromY: number): boolean {
    const obj = this.toyAt(toy.x, toy.y), p = obj?.loose?.[piece];
    if (!obj || !p) return false;
    this.shove(obj, p, fromX, fromY, 1);
    return true;
  }

  inTank(tile: number): boolean {
    return this.tankTiles.has(tile);
  }

  // ------------------------------------------------------------ natuur op een kwart tegel
  /**
   * Graspollen, bloemetjes, stenen en bomen. Elke tegel is in vier vakjes verdeeld (twee bij twee): iets kleins neemt
   * één vakje, een boom of rots de hele tegel. Ze staan in de verblijven en in het park; dieren willen er net genoeg van.
   */
  private props: PropObj[] = [];
  /** Per bezet vakje wat er staat. */
  private propCells = new Map<number, PropObj>();
  /** De tegels met een boom of een rots: daar lopen dieren omheen. */
  private solid = new Set<number>();
  /** Per verblijf hoeveel groen en steen er staat; elk beeldje opnieuw uitgerekend zodra iemand ernaar vraagt. */
  private wildCache: Map<number, Record<WildKind, number> & { land: number; by: Partial<Record<PropKind, number>> }> | null = null;
  /** Wat er nu in het wenswolkje van elk dier staat, zodat het alleen opnieuw getekend wordt als het verandert. */
  private bubbleShows = new WeakMap<Animal, string>();
  /** De plek uit de melding waar de speler net op tikte: die licht een paar tellen op. */
  private pointed: { at: () => [number, number] | null; until: number } | null = null;

  private cellKey(sx: number, sy: number): number {
    return sy * W * 2 + sx;
  }

  /** Na elke verandering: welke vakjes bezet zijn, waar een boom of rots staat, en het beeld. */
  private syncProps(): void {
    this.propCells.clear();
    this.solid.clear();
    this.wildCache = null;
    this.wildSpotCache = null;
    for (const p of this.props) {
      const n = PROP[p.kind].size;
      for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) this.propCells.set(this.cellKey(p.sx + dx, p.sy + dy), p);
      if (n === 2) this.solid.add(tileIndex(p.sx >> 1, p.sy >> 1));
    }
    this.view.syncProps(this.props.map(p => ({ kind: p.kind, gx: this.propCenter(p)[0], gy: this.propCenter(p)[1], rot: p.rot })));
  }

  /** Het midden van een natuurding, in tegels. */
  private propCenter(p: { kind: PropKind; sx: number; sy: number }): [number, number] {
    const n = PROP[p.kind].size;
    return [(p.sx + n / 2) / 2, (p.sy + n / 2) / 2];
  }

  /** Het vakje waar dit ding komt als je hier tikt: iets kleins in het kwart onder je vinger, iets groots op de hele tegel. */
  private propSpot(kind: PropKind, gx: number, gy: number): [number, number] {
    return PROP[kind].size === 2 ? [Math.floor(gx) * 2, Math.floor(gy) * 2] : [Math.floor(gx * 2), Math.floor(gy * 2)];
  }

  private propUnder(gx: number, gy: number): PropObj | undefined {
    return this.propCells.get(this.cellKey(Math.floor(gx * 2), Math.floor(gy * 2)));
  }

  /**
   * Past het hier? Op vrije vakjes, niet op het pad of in het water, en niet waar al iets groots staat. Wat voor het
   * park is (een kabouter, een bloempot) mag niet in een verblijf.
   */
  private propFits(kind: PropKind, sx: number, sy: number): boolean {
    const n = PROP[kind].size, park = PROP[kind].group === 'park';
    for (let dy = 0; dy < n; dy++)
      for (let dx = 0; dx < n; dx++) {
        const cx = sx + dx, cy = sy + dy, x = cx >> 1, y = cy >> 1;
        if (cx < 0 || cy < 0 || !this.grid.inBounds(x, y) || this.cellTaken(cx, cy) || this.propCells.has(this.cellKey(cx, cy))) return false;
        if (park && this.grid.enclosureAt(x, y)) return false;
        const terrain = this.grid.terrain[tileIndex(x, y)];
        // klein spul voor het park (een bloempot, een kabouter) mag ook op het pad staan, in een hoekje van de tegel
        if ((isPath(terrain) && !park) || terrain === WATER || isRail(terrain)) return false;
        // een boom of een rots (een hele tegel) staat niet op het safarispoor: daar rijdt de jeep
        if (n === 2 && this.grid.trail[tileIndex(x, y)]) return false;
      }
    return true;
  }

  private placeProp(gx: number, gy: number): void {
    const kind = this.propKind();
    const [sx, sy] = this.propSpot(kind, gx, gy);
    const [cx, cy] = this.propCenter({ kind, sx, sy });
    if (!this.propFits(kind, sx, sy)) return this.nope(cx, cy);
    if (!this.pay(PROP[kind].price, cx, cy)) return;
    const region = this.grid.enclosureAt(sx >> 1, sy >> 1);
    const here = region ? this.animalsIn(region.id) : [];
    this.props.push({ kind, sx, sy, rot: this.quarter });
    this.syncProps();
    sfx('place');
    this.floatAt(icon('sparkle'), cx, cy, 0.4);
    // elk dier laat met een smiley zien wat het ervan vindt: groen als het hier juist om vroeg (zijn lieveling, en
    // daar had het er te weinig van), geel als het prima is maar niet nodig was, rood als er nu te veel van staat
    const wild = PROP[kind].wild;
    const have = region ? this.wildIn(region) : null;
    for (const a of here) {
      a.checkWishes(this);
      const want = wild && have && this.wantsWild() && !this.petRegions.has(region!.id) ? wildRange(a.species, have.land) : null;
      if (!want || !wild || !have) continue;
      const [min, max] = want[wild], n = have[wild], fav = wildFav(a.species, this.level)[wild];
      this.react(a, kind === fav && (have.by[fav] ?? 0) - 1 < min ? 'good' : n > max ? 'bad' : 'ok', true);
    }
    this.hoverFaces(gx, gy);
  }

  private removeProp(p: PropObj): void {
    this.props = this.props.filter(k => k !== p);
    this.syncProps();
    this.earn(refund(PROP[p.kind].price), ...this.propCenter(p));
  }

  /** Komt er een voerbak, gebouw, pad of water op de plek van een graspol of steen, dan gaat die weg; je krijgt de munten terug. */
  private sweepProps(): void {
    const gone = this.props.filter(p => {
      const n = PROP[p.kind].size;
      for (let dy = 0; dy < n; dy++)
        for (let dx = 0; dx < n; dx++) {
          const x = (p.sx + dx) >> 1, y = (p.sy + dy) >> 1, terrain = this.grid.terrain[tileIndex(x, y)];
          if (this.cellTaken(p.sx + dx, p.sy + dy) || (isPath(terrain) && PROP[p.kind].group !== 'park') || terrain === WATER || isRail(terrain)) return true;
        }
      return false;
    });
    if (!gone.length) return;
    this.props = this.props.filter(p => !gone.includes(p));
    for (const p of gone) this.coins = Math.min(this.coinCap, this.coins + PROP[p.kind].price);
    this.syncProps();
  }

  solidAt(tile: number): boolean {
    return this.solid.has(tile);
  }

  /** Hoeveel bomen, planten en stenen er in dit verblijf staan (in stuks), en hoeveel tegels land het heeft (water telt niet mee). */
  wildIn(region: { id: number; tiles: number[] }): Record<WildKind, number> & { land: number; by: Partial<Record<PropKind, number>> } {
    const cache = this.wildCache ?? (this.wildCache = new Map());
    let rec = cache.get(region.id);
    if (!rec) {
      rec = { tree: 0, plant: 0, stone: 0, by: {}, land: region.tiles.filter(i => this.grid.terrain[i] !== WATER).length };
      const inside = new Set(region.tiles);
      // wat voor het park is (zonder `wild`) telt niet mee, ook niet als er later een verblijf omheen is gebouwd
      for (const p of this.props) {
        const wild = PROP[p.kind].wild;
        if (!wild || !inside.has(tileIndex(p.sx >> 1, p.sy >> 1))) continue;
        rec[wild] += 1;
        rec.by[p.kind] = (rec.by[p.kind] ?? 0) + 1;
      }
      cache.set(region.id, rec);
    }
    return rec;
  }

  /**
   * Zet in dit verblijf één boom, plantje of steen neer waar een dier om vraagt, op een vrije plek. Gratis: voor
   * een ouder spel van voor de natuur (en de speelrobot betaalt er zelf voor). Geeft terug of er iets is neergezet.
   */
  plantOne(region: Region): boolean {
    const animals = this.animalsIn(region.id);
    for (const a of animals) a.checkWishes(this);
    const ask = animals.map(a => a.wildAsk).find(q => q?.more);
    if (!ask) return false;
    // precies waar het dier om vraagt: zijn lieveling (een boom of een rots neemt een hele tegel)
    const kinds = [ask.prop];
    const step = PROP[kinds[0]].size === 2 ? 2 : 1;
    const cells: [number, number][] = [];
    for (const i of region.tiles) {
      const [x, y] = tileXY(i);
      for (let dy = 0; dy < 2; dy += step) for (let dx = 0; dx < 2; dx += step) if (this.propFits(kinds[0], x * 2 + dx, y * 2 + dy)) cells.push([x * 2 + dx, y * 2 + dy]);
    }
    if (!cells.length) return false;
    const [sx, sy] = cells[Math.floor(Math.random() * cells.length)];
    this.props.push({ kind: kinds[Math.floor(Math.random() * kinds.length)], sx, sy, rot: Math.floor(Math.random() * 4) });
    this.syncProps();
    return true;
  }

  private plantAll(): void {
    for (const pen of this.pens) for (let i = 0; i < 60 && this.plantOne(pen.region); i++);
  }

  /** Haalt uit dit verblijf één ding weg waar een dier te veel van heeft (een plant of steen eerder dan een boom). Geeft false als niemand iets te veel vindt. */
  private trimOne(region: Region): boolean {
    const animals = this.animalsIn(region.id);
    for (const a of animals) a.checkWishes(this);
    const ask = animals.map(a => a.wildAsk).find(q => q && !q.more);
    if (!ask) return false;
    const inside = new Set(region.tiles);
    const mine = this.props.filter(p => PROP[p.kind].wild === ask.kind && inside.has(tileIndex(p.sx >> 1, p.sy >> 1)));
    if (!mine.length) return false;
    // eerst wat van geen enkel dier hier de lieveling is, en iets kleins eerder dan iets groots
    const favs = new Set(animals.map(a => wildFav(a.species, this.level)[ask.kind]));
    const rest = mine.filter(p => !favs.has(p.kind)), from = rest.length ? rest : mine;
    const small = from.filter(p => PROP[p.kind].size === 1), pool = small.length ? small : from;
    const gone = pool[Math.floor(Math.random() * pool.length)];
    this.props = this.props.filter(p => p !== gone);
    this.syncProps();
    return true;
  }

  /**
   * Een ouder spel, van voor de lievelingsnatuur: wat er al in een verblijf staat, wordt de lieveling van wie er
   * woont (een graspol wordt een struikje, een steen wordt kiezels), zodat een dier dat tevreden was dat blijft. Wat
   * een andere maat heeft (een rots voor een steen) kan niet ruilen: dat zet de tuinman er daarna bij (zie tuneWild).
   */
  private favorWild(): void {
    for (const pen of this.pens) {
      const species = [...new Set(this.animalsIn(pen.region.id).map(a => a.species))];
      if (!species.length || this.petRegions.has(pen.region.id)) continue;
      const inside = new Set(pen.region.tiles), land = this.wildIn(pen.region).land;
      const mine = this.props.filter(p => PROP[p.kind].wild && inside.has(tileIndex(p.sx >> 1, p.sy >> 1)));
      for (const kind of WILD_KINDS) {
        // per lieveling: hoeveel er minstens van moeten staan (de soort die het meest wil)
        const need = new Map<PropKind, number>();
        for (const sp of species) {
          const range = wildRange(sp, land), fav = wildFav(sp, this.level)[kind];
          if (range) need.set(fav, Math.max(need.get(fav) ?? 0, range[kind][0]));
        }
        for (const [fav, n] of need) {
          let short = n - mine.filter(p => p.kind === fav).length;
          for (const p of mine) {
            if (short <= 0) break;
            if (PROP[p.kind].wild !== kind || need.has(p.kind) || PROP[p.kind].size !== PROP[fav].size) continue;
            p.kind = fav;
            short--;
          }
        }
      }
    }
    this.syncProps();
  }

  /** In elk verblijf net zo lang iets erbij zetten of weghalen tot de natuur klopt met wat de dieren daar willen. */
  private tuneWild(): void {
    for (const pen of this.pens) for (let i = 0; i < 80 && (this.plantOne(pen.region) || this.trimOne(pen.region)); i++);
  }

  /** De watertegels in bakken van glas: daar staat het water hoog en zwemmen de dieren erin. */
  private tankTiles = new Set<number>();
  /** De verblijven met een bak van glas vol water: daar kan het water vies worden. */
  private tankPens: Pen[] = [];
  private syncTanks(): void {
    const tiles: number[] = [], murk: number[] = [];
    this.tankPens = [];
    for (const pen of this.pens) {
      if (this.grid.penKind(pen.region) !== 5) continue;
      // een bak van glas is pas een aquarium (met hoog water) als hij helemaal vol water staat; staat er ook andere
      // grond in (een zeehond met water en rotsen), dan is het gewoon een verblijf met glas eromheen en laag water
      // (ook boven de glazen tunnel staat het water: die ligt eronder)
      if (!pen.region.tiles.every(i => this.grid.terrain[i] === WATER || this.grid.terrain[i] === TUBE)) continue;
      for (const i of pen.region.tiles) {
        tiles.push(i);
        murk.push(pen.murk);
      }
      this.tankPens.push(pen);
    }
    this.tankTiles = new Set(tiles);
    this.view.syncTanks(tiles.map(i => tileXY(i)), TANK_WATER, murk);
    this.fitBuckets();
  }

  /** Hoe vies het water in dit verblijf is; 0 als het geen bak van glas is. */
  murkIn(regionId: number): number {
    return this.tankPens.find(p => p.region.id === regionId)?.murk ?? 0;
  }

  /** De bak van glas waar deze tegel in ligt, als dat er een is. */
  private tankAt(x: number, y: number): Pen | undefined {
    const pen = this.penAt(x, y);
    return pen && this.tankPens.includes(pen) ? pen : undefined;
  }

  /**
   * Het water in de bakken wordt langzaam vies (vanaf FEATURE.murk, niet midden in de nacht): sneller met meer en
   * grotere zeedieren, veel langzamer met een waterfilter in de bak.
   */
  private updateMurk(dt: number): void {
    if (!this.has('murk')) return;
    // het eerste aquarium met water erin: de verzorger vertelt één keer over het waterfilter
    if (this.tankPens.length && !this.told.has('new.say.filter.new')) {
      this.told.add('new.say.filter.new');
      const pen = this.tankPens[0];
      this.lines.push(this.lineAbout(say.filterNew(), { gx: pen.cx, gy: pen.cy }));
    }
    if (this.deepNight()) return;
    for (const pen of this.tankPens) {
      let load = 0;
      for (const a of this.animals) if (!a.escaped && this.grid.regionOf[a.tile] === pen.region.id) load += murkLoad(a.species, a.young);
      if (!load) continue;
      const filter = this.toys.some(toy => toy.kind === 'filter' && this.grid.regionOf[tileIndex(toy.x, toy.y)] === pen.region.id);
      pen.murk = murkAfter(pen.murk, load, filter, dt);
    }
  }

  /**
   * De bak schoonmaken (met de veger, of de schoonmaker doet het): bellen en sterretjes, en het water is weer helder.
   * `mine`: de speler deed het zelf; was het water echt vies, dan is er een munt.
   */
  cleanTank(pen: Pen, mine: boolean): void {
    if (pen.murk <= 0.02) return;
    const was = pen.murk;
    pen.murk = 0;
    const tiles = pen.region.tiles.filter(i => this.tankTiles.has(i));
    this.view.flash(tiles);
    sfx('animal.splash', { volume: 0.5, every: 0.3, at: [pen.cx, pen.cy] });
    sfx('chime', { volume: 0.5, every: 0.3 });
    for (let k = 0; k < Math.min(8, tiles.length * 2); k++) {
      const [tx, ty] = tileXY(tiles[Math.floor(Math.random() * tiles.length)]);
      const gx = tx + 0.2 + Math.random() * 0.6, gy = ty + 0.2 + Math.random() * 0.6;
      setTimeout(() => {
        this.view.burst(gx, gy, TANK_WATER, 0xffffff, 4);
        this.floatAt(icon('sparkle'), gx, gy, TANK_WATER + 0.2);
      }, k * 90);
    }
    this.syncTanks();
    if (mine && was >= MURK.job) this.earn(1, pen.cx, pen.cy);
    for (const a of this.animalsIn(pen.region.id)) if (AQUATIC.includes(a.species)) this.react(a, 'good');
  }

  // ------------------------------------------------------------ duikers in het aquarium (zie diver.ts)
  /**
   * Ligt deze klus in een bak van glas met water? Dan duikt de werker erin (zie diver.ts en diveplan.ts): het plan zegt
   * waar hij erin kan (de trapjes eerst), door welke tegels hij zwemt en waar hij aan het werk gaat. Null: de klus ligt
   * niet in een aquarium. False: wel, maar het personeel kan er niet in.
   */
  divePlan(job: { trough?: KeeperTrough; food?: FoodId; mess?: KeeperPoop; heal?: VetJob }): DivePlan | false | null {
    const tr = job.trough as TroughObj | undefined, murk = (job.mess as { tank?: Pen } | undefined)?.tank;
    const animal = (job.heal?.animal ?? (job.mess instanceof Animal ? job.mess : undefined)) as Animal | undefined;
    const spot = tr ? { gx: tr.x + 0.5, gy: tr.y + 0.5 } : animal ? { gx: animal.gx, gy: animal.gy } : job.mess;
    const pen = murk ?? (spot ? this.tankAt(Math.floor(spot.gx), Math.floor(spot.gy)) : undefined);
    if (!pen || !this.tankPens.includes(pen)) return null;
    const { entries, pass, wet } = this.diveDoors(pen);
    let work: DiveWork, stops: DiveStop[];
    if (tr?.kind === 'bucket') [work, stops] = ['toss', [bucketStop(tr.x, tr.y, tr.rot ?? 0)]];
    else if (tr) {
      // een gewone voerbak op een droge tegel in de bak: ernaast gaan staan, het liefst op het droge
      const near = this.grid.neighbors(tileIndex(tr.x, tr.y)).filter(i => pass.has(i)), beside = near.find(i => !wet.has(i)) ?? near[0];
      if (beside === undefined) return false;
      const [bx, by] = tileXY(beside);
      [work, stops] = ['fill', [{ gx: bx + 0.5, gy: by + 0.5, lx: tr.x + 0.5, ly: tr.y + 0.5, lh: 0.15 }]];
    } else if (murk) {
      const door = entries.find(e => e.stair) ?? entries[0];
      [work, stops] = ['scrub', scrubStops(this.grid, pen.region.tiles, i => wet.has(i), door ? [door.ex, door.ey] : [pen.cx, pen.cy])];
    } else if (animal) {
      const reach = job.heal ? DIVE.reach.heal : DIVE.reach.wash;
      [work, stops] = [job.heal ? 'heal' : 'wash', [{ gx: animal.gx, gy: animal.gy, lx: animal.gx, ly: animal.gy, lh: animal.top * 0.5, reach }]];
    } else [work, stops] = ['scoop', [{ gx: spot!.gx, gy: spot!.gy, lx: spot!.gx, ly: spot!.gy, lh: 0.03, reach: DIVE.reach.scoop }]];
    if (!stops.length) return false;
    const doors = entriesFor(this.grid, entries, pass, tileIndex(Math.floor(stops[0].gx), Math.floor(stops[0].gy)));
    if (!doors[0].length && !doors[1].length) return false;
    return {
      entries: doors, pass, wet, work, stops, food: job.food ?? null,
      target: animal ? () => (this.animals.includes(animal) && !animal.escaped ? [animal.gx, animal.gy] : null) : undefined,
      crowd: () => this.animals.filter(a => pass.has(a.tile)),
    };
  }

  /** Het midden van het water in deze bak: de watertegel het dichtst bij het midden van het verblijf (voor het briefje van de schoonmaker). */
  private tankMid(pen: Pen): { gx: number; gy: number } {
    let best = pen.region.tiles[0], far = Infinity;
    for (const i of pen.region.tiles) {
      const [x, y] = tileXY(i), d = Math.hypot(x + 0.5 - pen.cx, y + 0.5 - pen.cy);
      if (this.tankTiles.has(i) && d < far) [best, far] = [i, d];
    }
    const [x, y] = tileXY(best);
    return { gx: x + 0.5, gy: y + 0.5 };
  }

  /** Waar het personeel in deze bak kan (zie tankEntries), de tegels waar het kan komen en welke daarvan water zijn. */
  private diveDoors(pen: Pen):{ entries: DiveEntry[]; pass: Set<number>; wet: Set<number> } {
    const tiles = pen.region.tiles, wet = new Set(tiles.filter(i => this.tankTiles.has(i)));
    const free = (i: number): boolean => this.walkable(i);
    // (waar een voeremmer hangt, past geen laddertje)
    const hung = new Set(this.troughs.filter(tr => tr.kind === 'bucket' && wet.has(tileIndex(tr.x, tr.y))).map(tr => edgeKey(bucketEdge(tr.x, tr.y, tr.rot ?? 0))));
    return { entries: tankEntries(this.grid, tiles, i => this.tankTiles.has(i), free, hung), pass: tankPass(tiles, i => wet.has(i), free), wet };
  }

  /**
   * Kan het personeel in deze bak duiken? Null als het kan: er is een trapje of een vrij stuk glas waar het bij kan, en
   * van daaruit kan het bij elke voerbak en emmer in de bak zwemmen. Anders waar het misgaat: een plekje tegen het glas
   * (het liefst aan het pad), of de voerbak waar het niet bij kan.
   */
  private tankProblem(pen: Pen, reach = this.staffReach()): ReachProblem | null {
    const { entries, pass } = this.diveDoors(pen);
    const open = entries.filter(e => reach.has(e.out));
    if (!open.length) {
      const spot = this.glassSpot(pen);
      return { why: 'tank', gx: spot ? spot[0] : pen.cx, gy: spot ? spot[1] : pen.cy, tiles: [] };
    }
    const seen = new Set<number>();
    for (const e of open) for (const i of swimSteps(this.grid, pass, e.inner).keys()) seen.add(i);
    const inside = new Set(pen.region.tiles);
    for (const tr of this.troughs) {
      const i = tileIndex(tr.x, tr.y);
      if (!inside.has(i)) continue;
      if (tr.kind === 'bucket' ? !seen.has(i) : !this.grid.neighbors(i).some(j => seen.has(j))) return { why: 'tank', gx: tr.x + 0.5, gy: tr.y + 0.5, tiles: [i] };
    }
    return null;
  }

  /** Wat je ziet en hoort bij een duik (zie DiveFx in diveplan.ts). Bij de eerste plons ooit vertelt de verzorger wat er gebeurt. */
  diveFx(kind: DiveFx, gx: number, gy: number, h: number): void {
    const at: [number, number] = [gx, gy];
    if (kind === 'suit' || kind === 'unsuit') {
      this.view.poof(gx, gy, h, 0.75, 0x8fd3ff);
      sfx('erase', { volume: 0.4, every: 0.2, at });
      if (kind === 'suit') sfx('diver.zip', { volume: 0.5, every: 0.2, at });
    } else if (kind === 'ladder') {
      this.view.poof(gx, gy, h, 0.45);
      sfx('place', { volume: 0.4, every: 0.2, at });
    } else if (kind === 'splash' || kind === 'cannon') {
      const big = kind === 'cannon';
      this.view.burst(gx, gy, h + 0.02, 0xd6f1ff, big ? 14 : 8);
      if (big) this.view.burst(gx, gy, h + 0.05, 0xffffff, 8);
      sfx(big ? 'ride.bigsplash' : 'animal.splash', { volume: big ? 0.5 : 0.45, every: 0.3, at });
      if (!this.told.has('dive')) {
        this.told.add('dive');
        this.lines.push(this.lineAbout(say.diveFirst(), { gx, gy }));
      }
    } else if (kind === 'out') {
      this.view.burst(gx, gy, h + 0.02, 0xd6f1ff, 5);
      sfx('park.splash', { volume: 0.4, every: 0.3, at });
    } else if (kind === 'scrub') {
      this.view.burst(gx, gy, h, 0xffffff, 2);
      if (Math.random() < 0.45) this.floatAt(icon('sparkle'), gx, gy, h + 0.1);
      sfx('diver.scrub', { volume: 0.35, every: 0.4, at });
    } else if (kind === 'toss') {
      this.view.burst(gx, gy, h, 0xd6f1ff, 3);
      sfx('park.coinplop', { volume: 0.4, every: 0.15, at });
    } else {
      this.view.burst(gx, gy, h, 0xd6f1ff, 10);
      sfx('park.brolly', { volume: 0.5, every: 0.5, at });
    }
  }

  /**
   * Een tik op speelgoed: het veert op (een bal of een stam rolt weg) en een dier uit het verblijf komt ermee
   * spelen (het liefst een dier dat er dol op is). `STIR_TOYS` (onderaan dit bestand): wat vast staat en bij een tik
   * toch zelf even beweegt.
   */
  private pokeToy(toy: ToyObj): void {
    const region = this.grid.enclosureAt(toy.x, toy.y);
    if (toy.loose) {
      // elk los stuk krijgt een duw, een eigen kant op
      for (const p of toy.loose) {
        const a = Math.random() * Math.PI * 2;
        this.shove(toy, p, toy.x + 0.5 + p.ox - Math.cos(a), toy.y + 0.5 + p.oy - Math.sin(a), 0.85);
      }
    } else {
      this.pulse(toy.mesh, 0.18);
      // wat hangt of wipt, krijgt een zetje (als er niet net een dier mee speelt), en wat vast staat doet ook even mee:
      // de planken van de tunnel rammelen, het water krijgt kringen, de kei wiebelt (zie animateToy in view.ts)
      if ((TOY_PIVOT[toy.kind] || STIR_TOYS.includes(toy.kind)) && toy.playUntil === undefined) {
        toy.playFrom = this.clock;
        toy.playUntil = this.clock + 3;
        toy.hits = -1;
      }
    }
    sfx('tap');
    if (!region) return;
    const here = this.animalsIn(region.id).sort((p, q) => Number(likesToy(q.species, toy.kind)) - Number(likesToy(p.species, toy.kind)) ||Math.hypot(p.gx - toy.x, p.gy - toy.y) - Math.hypot(q.gx - toy.x, q.gy - toy.y));
    const comer = here.find(a => a.comePlay(this, toy));
    if (comer) this.floatAt(icon('heart'), toy.x + 0.5, toy.y + 0.5, 0.9);
  }

  /**
   * Speelgoed waar een dier mee speelt, beweegt. Wat los ligt, rolt echt: de ballen door het verblijf, de stam een
   * stukje opzij en terug. Wat geplant is, ritselt of wuift. Wat vast staat (de tunnel, de vijver, de waterval, de
   * heuvel, de rotsen, de warmtelamp en het ijsblok) doet op zijn eigen manier mee (zie animateToy in view.ts).
   */
  private animateToys(dt: number): void {
    for (const toy of this.toys) {
      const m = toy.mesh;
      if (toy.loose) {
        // het ding zelf blijft staan; alleen de losse stukken bewegen, en alleen als er een niet op zijn plek ligt
        if (toy.live) this.rollToy(toy, dt);
        continue;
      }
      if (toy.kind === 'filter') {
        // het waterfilter borrelt altijd: de bellen gaan omhoog en beginnen dan weer onderaan
        const bubbles = m.children[m.children.length - 1];
        const u = (this.clock * 0.5 + toy.x * 0.37) % 1;
        if (bubbles) bubbles.position.y = u * 0.22;
        continue;
      }
      // de waterval stroomt altijd, en spat harder als er een dier onder staat
      if (toy.kind === 'fall') this.view.flowToy(m, this.clock + toy.x * 0.37, toy.playUntil === undefined ? 0 : 1);
      if (toy.playUntil === undefined) continue;
      // zo staat het ding gedraaid; het bewegen komt daar bovenop
      const base = ((toy.rot ?? 0) * Math.PI) / 2;
      if (this.clock > toy.playUntil) {
        toy.playUntil = undefined;
        m.position.y = 0;
        m.rotation.set(0, toy.kind === 'hoop' ? toy.facing ?? base : base, 0);
        m.scale.set(1, 1, 1);
        this.swayToy(toy, 0, true);
        this.view.animateToy(m, toy.kind, -1, 0, false);
        continue;
      }
      const t = this.clock, u = t - (toy.playFrom ?? t);
      // speelgoed met een los onderdeel beweegt op zijn eigen manier
      if (this.swayToy(toy, u, false)) continue;
      // wat vast staat, doet op zijn eigen manier mee: de tunnel rammelt, het water klotst, het gras op de heuvel wuift
      if (this.view.animateToy(m, toy.kind, u, toy.playUntil - (toy.playFrom ?? t), (toy.hits ?? 0) > 0)) continue;
      if (toy.kind === 'hoop') {
        // de hoepel staat dwars op de sprong en trilt even na
        m.rotation.y = toy.facing ?? base;
        m.rotation.z = Math.sin(t * 22) * 0.03;
      } else if (toy.kind === 'bush') {
        m.rotation.z = Math.sin(t * 16) * 0.07;
        m.scale.y = 1 + Math.sin(t * 9) * 0.05;
      } else if (toy.kind === 'flowerbed') {
        // de bloemen wuiven; het perk zelf draait niet mee
        m.rotation.z = Math.sin(t * 5) * 0.03;
        m.scale.y = 1 + Math.sin(t * 8) * 0.07;
      }
    }
  }

  /**
   * Speelgoed met een los onderdeel dat zelf beweegt (altijd het laatste onderdeel, zie TOY_PARTS in view.ts): de band
   * van de schommel, de bal aan de paal, de wipplank, de slierten van de kruipboog en het touw van de klimpaal en het klimrek.
   * `u`: zoveel seconden beweegt het al, met dezelfde tel als het dier dat ermee speelt. `still`: het is uitgespeeld
   * en hangt of ligt weer stil. Geeft terug of dit zulk speelgoed is.
   */
  private swayToy(toy: ToyObj, u: number, still: boolean): boolean {
    const pivot = TOY_PIVOT[toy.kind];
    if (!pivot) return false;
    const m = toy.mesh, part = m.children[m.children.length - 1], base = ((toy.rot ?? 0) * Math.PI) / 2;
    // een tik van jou (`poke`): het ding zwaait of wipt vanzelf even uit
    const poke = toy.hits === -1, facing = toy.facing ?? base;
    // kijkt het dier met de as van het ding mee (1) of ertegenin (-1)? `turn`: hoe die as in het ding ligt
    const dir = (turn: number): number => (Math.cos(facing - base - turn) >= 0 ? 1 : -1);
    if (toy.kind === 'tyreswing') {
      // de band schommelt langs z: rustig heen en weer met een dier erop, en na een duw steeds minder ver
      const speed = (Math.PI * 2) / SWING.period;
      const a = poke ? 0.3 * sway(u, speed, 0.9) : toy.hits ? -PUSH.angle * sway(sinceHit(u, PUSH), speed, 0.45) * dir(0) : -swingAt(u) * dir(0);
      this.view.swingPart(part, pivot, 1, 0, still ? 0 : a);
    } else if (toy.kind === 'rocker') {
      // de plank wipt langs x, gelijk met het dier dat erop staat
      const a = poke ? 0.2 * sway(u, 9, 1.5) : -rockAt(u) * dir(Math.PI / 2);
      this.view.swingPart(part, pivot, 0, 1, still ? 0 : a);
    } else if (toy.kind === 'tetherball') {
      // de bal draait om de paal en zwaait daarbij naar buiten; stil hangt hij aan de kant van het dier dat hem het laatst sloeg
      const sideOf = (heading: number | undefined): number => (heading === undefined ? 0 : heading + Math.PI / 2 - base);
      const side = sideOf(toy.facing);
      let yaw = side, out = 0;
      if (!still && !poke && u < TETHER.first) {
        // eerst draait hij rustig naar de kant van het dier
        const from = sideOf(toy.was), d = Math.atan2(Math.sin(side - from), Math.cos(side - from)), k = u / TETHER.first;
        yaw = from + d * k * k * (3 - 2 * k);
      } else if (!still) {
        const [turn, far] = tetherAt(poke ? u : sinceHit(u, TETHER));
        yaw += turn;
        out = far;
      }
      this.view.swingPart(part, pivot, 0, 1, out * TETHER.tilt, yaw);
    } else if (toy.kind === 'logarch') {
      // de slierten zwaaien mee met het dier dat eronderdoor loopt, en hangen daarna langzaam weer stil
      const a = poke ? 0.5 * sway(u, 7, 1.3) : -0.7 * sway(u - UNDER.touch, 7, 1.3) * dir(0);
      this.view.swingPart(part, pivot, 1, 0, still ? 0 : a);
    } else if (toy.kind === 'frame') {
      // het klimrek: het touw met de ring slingert zolang het dier de ladder op klimt en bungelt daarna uit; het rek
      // zelf schudt een beetje mee
      const climbing = !still && !poke && u < CLIMB_SECONDS;
      const a = poke ? 0.45 * sway(u, 5.5, 1.1) : climbing ? Math.sin((u / CLIMB_SECONDS) * Math.PI * 6) * 0.22 * Math.min(1, u * 4) : 0.34 * sway(u - CLIMB_SECONDS, 5.5, 1);
      this.view.swingPart(part, pivot, 1, 0, still ? 0 : a);
      m.rotation.z = climbing ? Math.sin(u * 23) * 0.01 : 0;
    } else {
      // de klimpaal: het touw schudt zolang het dier klimt en bungelt daarna uit; de paal zelf trilt een beetje mee
      const climbing = !still && !poke && u < CLIMB_SECONDS;
      const a = poke ? 0.4 * sway(u, 6, 1.2) : climbing ? Math.sin((u / CLIMB_SECONDS) * Math.PI * 7) * 0.14 * Math.min(1, u * 4) : -0.29 * sway(u - CLIMB_SECONDS, 6, 1.2);
      this.view.swingPart(part, pivot, 0.6, 0.8, still ? 0 : a);
      m.rotation.z = climbing ? Math.sin(u * 23) * 0.012 : 0;
    }
    return true;
  }

  /**
   * Een autoband rolt rechtop: hij draait mee met de kant waar hij heen gaat (`dx`, `dz`: in het speelgoed zelf
   * gemeten) en rolt precies zo ver om zijn as als hij over de grond gaat (`moved`).
   */
  private rollWheel(p: LoosePiece, dx: number, dz: number, moved: number, dt: number): void {
    let d = Math.atan2(dx, dz) - p.yaw, dir = 1;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    // een band is van voren en van achteren gelijk: liever achteruit rollen dan een halve draai maken
    if (Math.abs(d) > Math.PI / 2) {
      d -= Math.sign(d) * Math.PI;
      dir = -1;
    }
    p.yaw += d * Math.min(1, dt * 10);
    p.spin += (dir * moved) / p.r;
    p.obj.rotation.set(p.spin, p.yaw, 0);
  }

  /** Mag los speelgoed over deze tegel rollen? Alleen in het eigen verblijf, niet waar iets staat, en een bal op het land niet het water in (een bal in het water blijft daar drijven). */
  private rollFree(toy: ToyObj, x: number, y: number): boolean {
    if (x === toy.x && y === toy.y) return true;
    if (!this.grid.inBounds(x, y)) return false;
    const i = tileIndex(x, y), home = tileIndex(toy.x, toy.y);
    if (this.grid.regionOf[i] !== this.grid.regionOf[home] || this.solid.has(i)) return false;
    if ((this.grid.terrain[i] === WATER) !== (this.grid.terrain[home] === WATER)) return false;
    // gewone lussen: dit loopt elk beeldje, en dan maken we liever niets nieuws aan
    for (const tr of this.troughs) if (tr.x === x && tr.y === y && !tr.hang) return false;
    for (const b of this.beds) if (b.x === x && b.y === y) return false;
    for (const k of this.toys) if (k.x === x && k.y === y) return false;
    return true;
  }

  /** Kan los speelgoed van tegel (x, y) een stap (dx, dy) verder rollen? Niet door een hek, en alleen naar een vrije tegel. */
  private rollPass(toy: ToyObj, x: number, y: number, dx: number, dy: number): boolean {
    return this.grid.canStep(x, y, dx, dy) && this.rollFree(toy, x + dx, y + dy);
  }

  /**
   * Kan een bal van tegel (x, y) een stap (dx, dy) verder? Een bal is breed: hij raakt soms twee rijen of twee
   * kolommen tegelijk (`a` en `b`). Dan moeten beide vrij zijn, en mag er daar geen hek tussen die twee staan.
   */
  private rollOn(toy: ToyObj, x: number, y: number, dx: number, dy: number, a: number, b: number): boolean {
    if (dx) return this.rollPass(toy, x, a, dx, 0) && (a === b || (this.rollPass(toy, x, b, dx, 0) && this.grid.canStep(x + dx, a, 0, 1)));
    return this.rollPass(toy, a, y, 0, dy) && (a === b || (this.rollPass(toy, b, y, 0, dy) && this.grid.canStep(a, y + dy, 1, 0)));
  }

  /**
   * Een duw tegen een los stuk, weg van het punt (fromX, fromY). Een bal rolt die kant op en maakt een sprongetje.
   * Een stam rolt dwars op zijn lengte, weg van de duw. Buiten een dicht verblijf blijft het bij een sprongetje.
   */
  private shove(toy: ToyObj, p: LoosePiece, fromX: number, fromY: number, power: number): void {
    const penned = !!this.grid.enclosureAt(toy.x, toy.y);
    const cx = toy.x + 0.5 + p.ox, cy = toy.y + 0.5 + p.oy, dx = cx - fromX, dy = cy - fromY;
    toy.live = true;
    // na de laatste duw blijft het nog even liggen, en dan gaat het terug naar zijn plek
    toy.playUntil = Math.max(toy.playUntil ?? 0, this.clock + 2.2);
    p.home = false;
    p.route = null;
    if (p.line) {
      // dwars op de stam, in tegels: die kant en de andere kant kan hij op
      const base = ((toy.rot ?? 0) * Math.PI) / 2, c = Math.cos(base), s = Math.sin(base);
      const lx = Math.sin(p.turn), lz = Math.cos(p.turn), nx = lx * c + lz * s, ny = lz * c - lx * s;
      const sx = Math.round(nx), sy = Math.round(ny);
      p.hi = penned && this.rollPass(toy, toy.x, toy.y, sx, sy) ? LOG.far : LOG.near;
      p.lo = penned && this.rollPass(toy, toy.x, toy.y, -sx, -sy) ? -LOG.far : -LOG.near;
      // een duw tegen het uiteinde: dan rolt hij naar de kant met de meeste ruimte
      const push = dx * nx + dy * ny;
      const side = Math.abs(push) > 0.15 ? Math.sign(push) : p.hi > -p.lo ? 1 : p.hi < -p.lo ? -1 : Math.random() < 0.5 ? 1 : -1;
      // net hard genoeg om bijna tot het eind te rollen
      p.vs = side * power * LOG.kick * (side > 0 ? p.hi : -p.lo);
      return;
    }
    const wet = this.grid.terrain[tileIndex(toy.x, toy.y)] === WATER;
    // weg van de duw, met een beetje toeval erin; een kleine bal schiet harder weg dan een grote
    const a = (dx || dy ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2) + (Math.random() - 0.5) * 0.7;
    const speed = penned ? power * (2.3 + Math.random() * 0.8) * (p.r < 0.15 ? 1.15 : 1) * (wet ? 0.6 : 1) : 0;
    p.vx = Math.cos(a) * speed;
    p.vy = Math.sin(a) * speed;
    p.vh = wet ? 0.8 : 1.5 + Math.random() * 0.7;
    if (wet) this.splash(cx, cy);
  }

  /** De losse stukken van één ding een stapje verder. Is alles weer thuis, dan hoeft er niets meer te bewegen. */
  private rollToy(toy: ToyObj, dt: number): void {
    const pieces = toy.loose!, base = ((toy.rot ?? 0) * Math.PI) / 2, c = Math.cos(base), s = Math.sin(base);
    // uitgespeeld: dan rollen de ballen terug naar hun eigen tegel
    const over = toy.playUntil === undefined || this.clock > toy.playUntil;
    const step = Math.min(dt, 0.05);
    let busy = false;
    for (const p of pieces) {
      if (p.home) continue;
      if (p.line) this.rollLog(p, step, c, s);
      else this.rollBall(toy, p, step, c, s, over);
      if (!p.home) busy = true;
    }
    if (pieces.length > 1 && !pieces[0].line && !pieces[1].line && this.clack(pieces[0], pieces[1])) busy = true;
    if (!busy) {
      toy.live = false;
      toy.playUntil = undefined;
    }
  }

  /** Eén bal een stapje verder: vrij rollen (afremmen, stuiteren, terugkaatsen van het hek), of over zijn weg naar huis. */
  private rollBall(toy: ToyObj, p: LoosePiece, dt: number, c: number, s: number, over: boolean): void {
    const wet = this.grid.terrain[tileIndex(toy.x, toy.y)] === WATER;
    // de eigen plek, in tegels vanaf het midden van de tegel
    const hx = p.hx * c + p.hz * s, hy = p.hz * c - p.hx * s;
    let mx = 0, my = 0;
    if (!p.route) {
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 0) {
        // in het water remt de bal veel sneller af
        const k = Math.max(0, speed - (BALL.brake + BALL.drag * (wet ? 3 : 1) * speed) * dt) / speed;
        p.vx *= k;
        p.vy *= k;
      }
      mx = p.vx * dt;
      my = p.vy * dt;
      const cx = toy.x + 0.5 + p.ox, cy = toy.y + 0.5 + p.oy, tx = Math.floor(cx), ty = Math.floor(cy), e = p.r * 0.85;
      // tegen een hek, een bak, een boom of de rand van het water: terugkaatsen. Eerst van links naar rechts, dan van boven naar beneden.
      if (mx) {
        const dir = mx > 0 ? 1 : -1;
        if (Math.floor(cx + mx + dir * p.r) !== tx && !this.rollOn(toy, tx, ty, dir, 0, Math.floor(cy - e), Math.floor(cy + e))) {
          p.vx *= -BALL.wall;
          mx = 0;
        }
      }
      if (my) {
        const dir = my > 0 ? 1 : -1;
        if (Math.floor(cy + my + dir * p.r) !== ty && !this.rollOn(toy, tx, ty, 0, dir, Math.floor(cx + mx - e), Math.floor(cx + mx + e))) {
          p.vy *= -BALL.wall;
          my = 0;
        }
      }
      if (p.h > 0 || p.vh > 0) {
        // het sprongetje: neerkomen en nog een paar keer stuiteren, steeds lager (in het water plonst hij meteen)
        p.vh -= BALL.gravity * dt;
        p.h += p.vh * dt;
        if (p.h <= 0) {
          p.h = 0;
          p.vh = p.vh < -0.5 && !wet ? -p.vh * BALL.bounce : 0;
        }
      }
      // uitgespeeld en bijna uitgerold, of er is iets neergezet waar hij ligt: naar huis
      if ((over && speed < 0.3 && p.h === 0) || !this.rollFree(toy, tx, ty)) this.sendHome(toy, p);
    } else {
      // naar huis: van tegel naar tegel, en het laatste stukje naar de eigen plek
      p.homing += dt;
      const last = p.step >= p.route.length - 1, at = last ? 0 : p.route[p.step];
      const dx = (last ? hx : (at % W) - toy.x) - p.ox, dy = (last ? hy : Math.floor(at / W) - toy.y) - p.oy, d = Math.hypot(dx, dy);
      if ((last && d < 0.015) || p.homing > 3 + p.route.length * 1.5) {
        // thuis (of het duurde te lang: dan ligt hij er meteen)
        p.ox = hx;
        p.oy = hy;
        p.vx = p.vy = p.h = p.vh = 0;
        p.route = null;
        p.home = true;
      } else if (!last && d < 0.3) p.step++;
      else {
        // rustig aan, en het laatste stukje steeds langzamer
        const want = last ? Math.min(BALL.home, 0.25 + d * 2.5) : BALL.home, k = Math.min(1, dt * 6);
        p.vx += ((dx / d) * want - p.vx) * k;
        p.vy += ((dy / d) * want - p.vy) * k;
        mx = p.vx * dt;
        my = p.vy * dt;
        p.h = Math.max(0, p.h - dt);
      }
    }
    p.ox += mx;
    p.oy += my;
    const moved = Math.hypot(mx, my);
    if (moved > 1e-5) {
      // rollen: draaien om de as dwars op de richting, precies zo ver als de bal over de grond gaat (hoek = afstand / straal)
      const wx = my / moved, wz = -mx / moved;
      if (p.wheel) this.rollWheel(p, mx * c - my * s, mx * s + my * c, moved, dt);
      else this.view.rollLoose(p.obj, wx * c - wz * s, wx * s + wz * c, (moved / p.r) * (wet ? 0.5 : 1));
    }
    // in het water dobbert de bal een beetje
    const bob = wet && !p.home ? Math.sin(this.clock * 3 + p.r * 40) * 0.015 : 0;
    p.obj.position.set(p.ox * c - p.oy * s, p.r + p.h + bob, p.ox * s + p.oy * c);
  }

  /** De bal gaat terug naar zijn eigen tegel: over vrije tegels, om alles heen. Is er geen weg (meer), dan ligt hij er meteen. */
  private sendHome(toy: ToyObj, p: LoosePiece): void {
    const x = Math.floor(toy.x + 0.5 + p.ox), y = Math.floor(toy.y + 0.5 + p.oy);
    const route = this.grid.enclosureAt(toy.x, toy.y) && this.grid.inBounds(x, y)
      ? this.grid.path(tileIndex(x, y), tileIndex(toy.x, toy.y), i => !this.rollFree(toy, i % W, Math.floor(i / W)))
      : null;
    // eerst naar het midden van de tegel waar hij ligt: zo snijdt hij geen hoek af langs een hek
    p.route = route ?? [];
    p.step = 0;
    p.homing = route ? 0 : 99;
  }

  /** Twee ballen die tegen elkaar rollen, ketsen van elkaar af: de kleine schiet harder weg dan de grote. Geeft terug of het raak was. */
  private clack(a: LoosePiece, b: LoosePiece): boolean {
    // op weg naar huis rollen ze gewoon langs elkaar
    if (a.route || b.route || (a.home && b.home)) return false;
    const dx = b.ox - a.ox, dy = b.oy - a.oy, d = Math.hypot(dx, dy);
    if (d >= a.r + b.r || d < 1e-4) return false;
    const nx = dx / d, ny = dy / d, closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (closing <= 0) return false;
    const ma = a.r ** 3, mb = b.r ** 3, j = (1.8 * closing) / (ma + mb);
    a.vx -= j * mb * nx;
    a.vy -= j * mb * ny;
    b.vx += j * ma * nx;
    b.vy += j * ma * ny;
    a.home = b.home = false;
    return true;
  }

  /** De stam een stapje verder: hij rolt dwars op zijn lengte, draait daarbij om zijn lengte, en wil terug naar zijn plek. */
  private rollLog(p: LoosePiece, dt: number, c: number, s: number): void {
    p.vs += (-LOG.pull * p.s - LOG.damp * p.vs) * dt;
    p.s += p.vs * dt;
    // tegen het hek of de rand van zijn ruimte: een klein stootje terug
    if (p.s > p.hi || p.s < p.lo) {
      p.s = p.s > p.hi ? p.hi : p.lo;
      p.vs *= -0.3;
    }
    if (Math.abs(p.s) < 0.004 && Math.abs(p.vs) < 0.03) {
      p.s = p.vs = 0;
      p.home = true;
    }
    const x = p.hx + Math.sin(p.turn) * p.s, z = p.hz + Math.cos(p.turn) * p.s;
    p.obj.position.set(x, p.r, z);
    // rollen zonder schuiven: hoek = afstand / straal
    p.obj.rotation.x = p.s / p.r;
    p.ox = x * c + z * s;
    p.oy = z * c - x * s;
  }

  /** Vanaf level 10 willen dieren iets leuks in hun verblijf. */
  wantsFun(): boolean {
    return this.has('fun');
  }

  /** Hoeveel levels er gehaald zijn: daar hangt aan welk speelgoed er al te koop is. */
  levelsDone(): number {
    return this.level;
  }

  /**
   * De dag van vandaag, voor wat elk dier het belangrijkst vindt (zie wishOrder in data.ts): vanaf FEATURE.moods kiest
   * elk dier dat elke dag opnieuw. Daarvoor (op de boerderij) is de volgorde vast: null.
   */
  wishDay(): number | null {
    return this.has('moods') ? this.dayNumber() : null;
  }

  /** De bomen, planten en stenen per verblijf (zie wildSpots); leeg na elke verandering aan de natuur of de hekken. */
  private wildSpotCache: Map<number, WildSpot[]> | null = null;

  /** De bomen, planten en stenen in dit verblijf: daar lopen de dieren af en toe naartoe. */
  wildSpots(regionId: number): readonly WildSpot[] {
    const cache = this.wildSpotCache ?? (this.wildSpotCache = new Map());
    let list = cache.get(regionId);
    if (!list) {
      list = [];
      for (const p of this.props) {
        const wild = PROP[p.kind].wild;
        if (!wild || this.grid.regionOf[tileIndex(p.sx >> 1, p.sy >> 1)] !== regionId) continue;
        const [gx, gy] = this.propCenter(p);
        list.push({ gx, gy, kind: wild, solid: PROP[p.kind].size === 2, prop: p.kind });
      }
      cache.set(regionId, list);
    }
    return list;
  }

  /** Een dier schuurt tegen een boom, snoept van een plant of snuffelt aan een steen: een paar blaadjes of stofjes. */
  nibbled(gx: number, gy: number, kind: WildKind): void {
    this.view.burst(gx, gy, kind === 'tree' ? 0.7 : 0.15, kind === 'stone' ? 0xb9b2a4 : 0x6fb44c, kind === 'tree' ? 4 : 3);
  }

  // ------------------------------------------------------------ dag en nacht
  /** Hoe donker het is: 0 overdag, 1 in de nacht, met een schemering ertussen. Voor FEATURE.night is het altijd dag. */
  private night = 0;
  private wasNight = false;
  /** 's Nachts snurken de slapende dieren die je kunt horen: om de paar tellen eentje, een groot of een klein snurkje. */
  private snoreIn = 3;

  private updateSnore(dt: number): void {
    if (!this.wasNight) return;
    this.snoreIn -= dt;
    if (this.snoreIn > 0) return;
    this.snoreIn = SNORE.gap[0] + Math.random() * (SNORE.gap[1] - SNORE.gap[0]);
    const near = this.animals.filter(a => a.sleeping && !a.escaped && heard(a.gx, a.gy) > 0.3);
    if (!near.length) return;
    const a = near[Math.floor(Math.random() * near.length)];
    sfx(a.top >= SNORE.big ? 'snore.big' : 'snore.small', { volume: SNORE.volume, rate: a.young ? 1.25 : 0.9 + Math.random() * 0.2, every: 0.5, at: [a.gx, a.gy] });
  }
  private nightTold = false;
  private lightList: ParkLight[] = [];

  private darkness(): number {
    if (!this.has('night')) return 0;
    const cycle = DAY_SECONDS + NIGHT_SECONDS, phase = this.now() % cycle;
    if (phase < DAY_SECONDS - DUSK_SECONDS) return 0;
    if (phase < DAY_SECONDS) return (phase - (DAY_SECONDS - DUSK_SECONDS)) / DUSK_SECONDS;
    return phase < cycle - DUSK_SECONDS ? 1 : (cycle - phase) / DUSK_SECONDS;
  }

  /** De tijd op de klok rechtsboven, digitaal (12:05). De minuten springen per vijf, zodat de klok rustig blijft. */
  /** Het uur van de dag als getal: 7 is zeven uur 's ochtends, 21,5 half tien 's avonds, 0 tot 7 de nacht. */
  private hourNow(): number {
    if (!this.has('night')) return 8 + ((this.clock / HOUR_SECONDS) % 12);
    return hourAt(this.now() % (DAY_SECONDS + NIGHT_SECONDS)) % 24;
  }

  /**
   * Het park is dicht van middernacht tot zeven uur 's ochtends: er komen geen gasten en wie er nog is, gaat naar
   * huis. Voor het nacht wordt in het spel (FEATURE.night) is het park altijd open.
   */
  closed(): boolean {
    return this.has('night') && this.hourNow() < 7;
  }

  /** Vanaf tien uur 's avonds gaan de gasten naar huis, zodat het park om middernacht leeg is. */
  goingHome(): boolean {
    // tijdens het avondfeest blijft iedereen tot het eind
    if (this.party) return false;
    return this.has('night') && (this.hourNow() >= GUESTS_HOME || this.hourNow() < 7);
  }

  /**
   * Vanaf half twaalf 's avonds gaat ook het personeel naar huis: elke werker loopt naar de poort en is dan weg. Om
   * vijf uur komen ze een voor een weer binnen.
   */
  staffHome(): boolean {
    return this.has('night') && (this.hourNow() >= STAFF_HOME || this.hourNow() < STAFF_BACK);
  }

  /** De verkopers in de kramen gaan tegelijk met het personeel weg en staan er weer vlak voor de gasten komen. */
  private vendorsHome(): boolean {
    return this.has('night') && (this.hourNow() >= STAFF_HOME || this.hourNow() < VENDORS_BACK);
  }

  /** Van middernacht tot vijf uur slaapt elk dier en is het park leeg. Vanaf vijf uur komt het personeel weer binnen. */
  deepNight(): boolean {
    return this.has('night') && this.hourNow() < 5;
  }

  private clockText(): string {
    const hours = this.hourNow();
    const h = Math.floor(hours), m = Math.floor(((hours - h) * 60) / 5) * 5;
    return `${h}:${String(m).padStart(2, '0')}`;
  }

  /** Alles wat licht geeft: lantaarns, kampvuren, winkels en speeltoestellen, en de ingang. */
  private lights(): ParkLight[] {
    const [ex, ey] = tileXY(ENTRANCE);
    const list: ParkLight[] = [{ gx: ex + 0.5, gy: ey + 0.5, r: LIGHT.entrance }];
    for (const d of this.decors) {
      const [gx, gy] = this.decorPos(d);
      const r = (LIGHT as Record<string, number>)[d.kind];
      // een lamp die je hebt uitgetikt, geeft geen licht (behalve op het avondfeest: dan doen alle lampen mee)
      if (r && (this.party || this.park.lit(d))) list.push({ gx, gy, r });
    }
    // langs een snoer met lampjes valt ook licht (niet als de paal waar het snoer begint is uitgetikt)
    const poles = this.decors.filter(d => d.kind === 'lightstring').map(d => ({ d, x: this.decorPos(d)[0], y: this.decorPos(d)[1], kind: d.kind }));
    for (const [i, j] of stringLinks(poles)) {
      if (!this.party && !this.park.lit(poles[i].d)) continue;
      for (const [gx, gy] of glowSpots(poles[i].x, poles[i].y, poles[j].x, poles[j].y)) list.push({ gx, gy, r: STRINGS.glowR });
    }
    for (const s of this.shops) if (!s.edge) this.shopLights(s, list);
    // de koplamp van elk treintje, en de rode lampen van een overweg die dicht is
    for (const train of this.guests.trains) if (train.running && !train.asleep) list.push({ gx: train.headX, gy: train.headY, r: TRAIN.light });
    for (const tile of this.crossShut) list.push({ gx: tileXY(tile)[0] + 0.5, gy: tileXY(tile)[1] + 0.5, r: TRAIN.gateLight });
    this.road.lights(list);
    return this.party ? this.partyLights(list) : list;
  }

  /**
   * Het licht van een gebouw: een cirkel om zijn midden, groter naarmate het gebouw breder is. Een lang gebouw (het
   * reuzenrad) krijgt een rij cirkels naast elkaar, zodat het over zijn hele lengte verlicht is.
   */
  private shopLights(s: ShopObj, list: ParkLight[]): void {
    const [w, h] = shopTiles(s), [cx, cy] = blockCenter(s);
    const short = Math.min(w, h), long = Math.max(w, h), n = Math.max(1, Math.round(long / short));
    const r = LIGHT.shop + (short - 2) * 0.5, reach = (long - short) / 2;
    for (let i = 0; i < n; i++) {
      const off = n > 1 ? -reach + (2 * reach * i) / (n - 1) : 0;
      list.push({ gx: cx + (w > h ? off : 0), gy: cy + (w > h ? 0 : off), r });
    }
    // wat hoog boven de grond uitsteekt (het rad, de top van de toren) heeft daar zijn eigen gloed
    for (const [x, high, z, far] of (s.ride && RIDE_GLOW[s.kind]) || []) {
      const [gx, gy] = rideWorld(x, z, cx, cy, s.rot ?? 0);
      list.push({ gx, gy, r: far, h: high });
    }
  }

  isNight(): boolean {
    // tijdens het avondfeest is het park overal verlicht: niemand gaat slapen en de gasten zien alles
    return this.night > 0.6 && !this.party;
  }

  dark(tile: number): boolean {
    if (!this.isNight()) return false;
    const [x, y] = tileXY(tile);
    // (een licht hoog in de lucht, zoals de lampjes van het reuzenrad, verlicht de grond niet)
    return !this.lightList.some(l => !l.h && Math.hypot(l.gx - x - 0.5, l.gy - y - 0.5) <= l.r);
  }

  /** Elk beeldje: de schemering, het geluid van de nacht en het donkere vlak met gaten bij elk licht. */
  /** Was het park net nog dicht? Zo zegt de directeur het één keer als het dichtgaat en als het weer opengaat. */
  private wasShut = false;

  private updateNight(): void {
    const shut = this.closed();
    if (shut !== this.wasShut) {
      this.wasShut = shut;
      // (niet meteen bij het openen van het spel)
      if (this.clock > 3) this.mention({ who: 'director', mood: 'happy', key: shut ? 'say.park.closed' : 'say.park.open' }, 30, 'extra');
    }
    // het licht en de lucht kleuren mee met de klok; voor de nacht in het spel is het altijd middag
    this.view.setDayTime(this.has('night') ? this.hourNow() : DAY_HOUR);
    const night = this.darkness();
    if (night !== this.night) {
      this.night = night;
      this.view.setNight(night);
    }
    this.lightList = night > 0 ? this.lights() : [];
    if (night > 0.6 && !this.wasNight) {
      this.wasNight = true;
      ambience('amb.night');
      // de eerste nacht legt de directeur uit wat je moet doen
      if (!this.nightTold) {
        this.nightTold = true;
        this.lines.push(say.night());
      }
    } else if (night < 0.4 && this.wasNight) {
      this.wasNight = false;
      ambience('amb.farm');
      // de zon komt op: de haan kraait en de dieren worden een voor een wakker
      sfx('rooster', { volume: 0.5 });
      for (const a of this.animals) if (a.sleeping) a.dawn(Math.random() * 12);
    }
    this.view.drawNight(night, this.lightList);
  }

  private addBed(x: number, y: number, kind: BedKind, rot = 0): BedObj {
    const bed: BedObj = { x, y, kind, rot, mesh: this.view.makeBed(x, y, kind, rot) };
    this.beds.push(bed);
    return bed;
  }

  /**
   * `set`: de kant waar een bankje of bak naartoe kijkt, zoals de speler die bij het neerzetten koos. `tier`: het
   * niveau van een restaurant (zie restaurantplan.ts): een groter restaurant beslaat meer tegels.
   */
  private addShop(x: number, y: number, kind: ShopKind, sells?: string[], edge?: 'h' | 'v', turned?: boolean, rot?: number, manual?: boolean, set?: number, tier: Tier = 1): ShopObj {
    const face = edge ? this.faceOf({ x, y, edge, turned, set }) : undefined;
    const away = (edge && this.edgeAway(kind, { o: edge, x, y }, turned)) || undefined;
    // een gebouw kijkt vanzelf naar het pad, tenzij de speler het zelf heeft gedraaid
    const big = kind === 'restaurant' ? tier : 1;
    const turn = edge ? undefined : rot ?? this.autoRot(x, y, kind, 0, big);
    const [w, h] = edge ? [1, 1] : spanOf(kind, turn ?? 0, big);
    const shop: ShopObj = {
      x, y, kind, size: SHOP_SIZE[kind], w, h, sells: sells?.length ? [...sells] : this.startSells(kind), ride: isRide(kind) ? newRide(kind, big) : undefined,
      mesh: this.view.makeShop(x, y, kind, edge && { o: edge, face: face!, away }, turn, big), vendor: Vendor.of(kind), edge, face, away, turned: turned || undefined, set: edge ? set : undefined, rot: turn, manual: manual || undefined,
      tier: big > 1 ? big : undefined,
    };
    if (shop.vendor) shop.mesh.add(shop.vendor.mesh);
    if (kind === 'restaurant') {
      shop.crew = new RestaurantCrew(big);
      shop.mesh.add(shop.crew.mesh);
    }
    if (kind === 'show') {
      shop.trainer = new Trainer();
      shop.mesh.add(shop.trainer.mesh);
    }
    this.shops.push(shop);
    return shop;
  }

  /** `nature`: het karakter; een nieuw dier krijgt er zelf een (de helft is gewoon). `rare`: een zeldzame kleur. */
  private addAnimal(species: SpeciesId, variant: Variant, gx: number, gy: number, name?: string, nature?: Nature, rare?: Rare | null): Animal {
    const a = new Animal(species, variant, gx, gy);
    a.name = name || this.animalName(a);
    a.nature = nature ?? (Math.random() < 0.5 ? 'plain' : NATURES[1 + Math.floor(Math.random() * (NATURES.length - 1))]);
    if (rare) a.setRare(rare);
    // elk dier wordt in zijn eigen tempo vies, en een nieuw dier begint niet helemaal schoon
    a.dustRate = dustPace(Math.random());
    a.dust = Math.random() * 0.25;
    this.view.scene.add(a.model.root);
    this.animals.push(a);
    this.bubbles.set(a, this.hud.makeBubble());
    return a;
  }

  private animalName(a: Animal): string {
    return this.pickName(sexOf(a) === 'male' ? 'names.boys' : 'names.girls', this.animals.map(x => x.name));
  }

  private removeAnimal(a: Animal): void {
    this.view.scene.remove(a.model.root);
    this.bubbles.get(a)?.remove();
    this.bubbles.delete(a);
    this.unmet.delete(a);
    this.frightAt.delete(a);
    this.reacted.delete(a);
    if (this.moving === a) this.moving = null;
    this.animals = this.animals.filter(x => x !== a);
  }

  private animalsIn(regionId: number): Animal[] {
    return this.animals.filter(a => this.grid.regionOf[a.tile] === regionId);
  }

  private regionAt(p: { gx: number; gy: number }): number {
    return this.grid.regionOf[tileIndex(Math.floor(p.gx), Math.floor(p.gy))];
  }

  poopsOf(regionId: number): PoopObj[] {
    return this.poops.filter(p => this.regionAt(p) === regionId);
  }

  poopsIn(regionId: number): number {
    return this.poopsOf(regionId).length;
  }

  /** De voerbakken van een verblijf, met het voer dat de dieren daar lusten (voor de verzorger). */
  troughsOf(regionId: number): { trough: TroughObj; food: FoodId | null }[] {
    const foods = [...new Set(this.animalsIn(regionId).map(a => SPECIES[a.species].food))];
    return this.troughs
      .filter(tr => this.grid.regionOf[tileIndex(tr.x, tr.y)] === regionId)
      .map((trough, i) => ({ trough, food: foods.length ? foods[i % foods.length] : null }));
  }

  keeperClean(poop: KeeperPoop): void {
    const p = poop as PoopObj;
    this.view.scene.remove(p.mesh);
    this.poops = this.poops.filter(x => x !== p);
    this.floatAt(icon('sparkle'), p.gx, p.gy, 0.2);
  }

  keeperFill(trough: KeeperTrough, food: FoodId): void {
    const tr = trough as TroughObj;
    tr.food = food;
    tr.amount = TROUGH[tr.kind].portions;
    this.view.fillTrough(tr.mesh, food, tr.amount);
    this.floatAt(icon(food), tr.x + 0.5, tr.y + 0.5, 0.6);
  }

  /**
   * Een plek naast een slaapplek of voerbak: daaronder zou je een poepje niet zien. Geeft het punt zelf
   * terug als de tegel vrij is, anders het dichtstbijzijnde punt op een vrije tegel ernaast.
   */
  private clearSpot(gx: number, gy: number): [number, number] {
    const x = Math.floor(gx), y = Math.floor(gy);
    if (!this.grid.inBounds(x, y) || !this.taken(x, y)) return [gx, gy];
    let best: [number, number] | null = null, bestD = Infinity;
    for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const tx = x + dx, ty = y + dy;
      if (!this.grid.inBounds(tx, ty) || this.taken(tx, ty) || this.grid.regionOf[tileIndex(tx, ty)] !== this.grid.regionOf[tileIndex(x, y)]) continue;
      const px = Math.max(tx + 0.25, Math.min(tx + 0.75, gx)), py = Math.max(ty + 0.25, Math.min(ty + 0.75, gy));
      const d = Math.hypot(px - gx, py - gy);
      if (d < bestD) {
        bestD = d;
        best = [px, py];
      }
    }
    return best ?? [gx, gy];
  }

  /** Er is iets neergezet op deze tegel: poepjes die daar lagen schuiven ernaast. */
  private uncover(x: number, y: number): void {
    for (const p of this.poops) {
      if (Math.floor(p.gx) !== x || Math.floor(p.gy) !== y) continue;
      [p.gx, p.gy] = this.clearSpot(p.gx, p.gy);
      p.mesh.position.set(toWorldX(p.gx), 0, toWorldZ(p.gy));
    }
    this.sweepProps();
  }

  dropPoop(gx: number, gy: number): void {
    [gx, gy] = this.clearSpot(gx, gy);
    const mesh = spawnStatic('poop');
    mesh.scale.setScalar(MODEL_SCALE * 0.9);
    mesh.position.set(toWorldX(gx), 0, toWorldZ(gy));
    this.view.scene.add(mesh);
    this.poops.push({ gx, gy, mesh });
  }

  poopRate(): number {
    if (this.deepNight()) return 0;
    return this.goalOpen('cleaned') ? 4 : 1;
  }

  dropPuddle(gx: number, gy: number): void {
    this.puddles.push({ mesh: this.view.makePuddle(gx, gy), life: 14 });
  }

  ate(trough: Trough): void {
    const tr = trough as TroughObj;
    tr.amount = Math.max(0, tr.amount - 1);
    this.view.fillTrough(tr.mesh, tr.food, tr.amount);
    this.pulse(tr.mesh.group, 0.12, 0.5);
  }

  private floatAt(html: string, gx: number, gy: number, height = 0.4, cls = '', ms?: number): void {
    const s = this.view.toScreen(gx, gy, height);
    // de roep van het ritmespel moet je altijd zien: ook bij een groot dier vlak voor je blijft hij in beeld
    if (cls.split(' ').includes('call')) s.y = Math.max(90, Math.min(innerHeight * 0.55, s.y));
    this.hud.float(html, s.x, s.y, cls, ms);
  }

  /** Dat kan hier niet: een kruisje en een geluidje. */
  private nope(gx: number, gy: number, height = 0.4): void {
    this.floatAt(icon('cross'), gx, gy, height);
    sfx('nope', { every: 0.3 });
    // ligt hier safarispoor (daar zet je niets op), dan licht het even op: het is anders bijna niet te zien
    const x = Math.floor(gx), y = Math.floor(gy);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) if (this.grid.inBounds(x + dx, y + dy) && this.grid.trail[tileIndex(x + dx, y + dy)]) this.trailFlash = TRAIL_FLASH;
  }

  /** Het dier laat met een smiley zien wat het ervan vindt: groen, oranje of rood. */
  private react(a: Animal, verdict: Verdict, force = false): void {
    if (!force && this.clock - (this.reacted.get(a) ?? -9) < 1) return;
    this.reacted.set(a, this.clock);
    this.floatAt(icon(`smile_${verdict}`), a.gx, a.gy, a.top + 0.25);
  }

  /** Mag er op deze tegel een dier staan? */
  private canHost(x: number, y: number, mover?: Animal): boolean {
    const region = this.grid.enclosureAt(x, y);
    if (!region || (this.troughAt(x, y) && !this.troughAt(x, y)!.hang)) return false;
    if ((this.penAt(x, y)?.closedUntil ?? 0) > this.clock) return false;
    return this.animalsIn(region.id).filter(a => a !== mover && !a.young).length < penCap(region);
  }

  private placeTrough(x: number, y: number): void {
    const region = this.grid.enclosureAt(x, y);
    // (niet buiten een verblijf; op het safarispoor mag wel: over een voerbak rijdt de jeep heen)
    if (!region) return this.nope(x + 0.5, y + 0.5);
    // in het water van een aquarium wordt het een voeremmer aan het glas: een bak zou zinken, en de voerder kan er
    // dan niet bij. Midden in het water, waar geen glas is, kan dat niet.
    const wet = this.tankTiles.has(tileIndex(x, y));
    const kind: TroughKind = wet ? 'bucket' : (this.option.trough as TroughKind);
    const rot = wet ? this.bucketRot(x, y, this.quarter) : this.quarter;
    if (rot === null) {
      this.nope(x + 0.5, y + 0.5);
      return this.mention(say.bucketGlass(), 20);
    }
    if (this.taken(x, y) || !this.pay(TROUGH[kind].price, x + 0.5, y + 0.5)) return;
    // de eerste voerbak in een verblijf is precies wat de dieren nodig hebben (groen); een bak extra is prima (geel)
    const first = !this.troughs.some(tr => this.grid.regionOf[tileIndex(tr.x, tr.y)] === region.id);
    this.addTrough(x, y, null, 0, kind, rot);
    if (wet && !this.told.has('bucket')) {
      this.told.add('bucket');
      this.lines.push(say.bucketNew());
    }
    this.uncover(x, y);
    sfx('place');
    this.floatAt(icon('sparkle'), x + 0.5, y + 0.5);
    for (const a of this.animalsIn(region.id)) this.react(a, first ? 'good' : 'ok', true);
    this.backToHand();
  }

  /**
   * Na het neerzetten van een voerbak, slaapplek, winkel of dier staat het handje weer aan, zodat een
   * volgende tik niet per ongeluk nog iets koopt. Hek, ondergrond en de gum blijven aan: daar veeg je mee.
   */
  private backToHand(): void {
    const from = this.tool;
    this.selectTool('hand');
    // de rij met dieren of winkels blijft open staan, zodat je er zo nog een kiest
    this.linger = from;
    this.refreshTools(true);
  }

  private placeBed(x: number, y: number): void {
    const region = this.grid.enclosureAt(x, y);
    if (!region || this.grid.trail[tileIndex(x, y)]) return this.nope(x + 0.5, y + 0.5);
    if (this.taken(x, y) || !this.pay(PRICE.bed, x + 0.5, y + 0.5)) return;
    const kind = this.option.bed as BedKind;
    // (wat elk dier ervan vindt, voordat de slaapplek er staat: groen als het een plekje tekortkwam)
    const here = this.animalsIn(region.id), verdicts = here.map(a => this.bedVerdict(a, kind));
    this.addBed(x, y, kind, this.quarter);
    this.uncover(x, y);
    sfx('place');
    this.floatAt(icon('sparkle'), x + 0.5, y + 0.5);
    // de slaapplek waar het dier een plekje bij wilde: groen; een die het al had: geel; een andere: grijs
    here.forEach((a, i) => this.react(a, verdicts[i], true));
    this.showFaces(null);
    this.backToHand();
  }

  /** Speelgoed of een plant in een verblijf: daar worden alle dieren in dat verblijf blij van. */
  /** Wat je met Speelgoed of Verzorging in de hand hebt. */
  private toyChoice(): ToyKind {
    return (this.tool === 'care' ? this.option.care : this.option.toy) as ToyKind;
  }

  /** Mag dit speelgoed hier staan, als er safarispoor ligt? Klein spul wel, groot speelgoed niet. */
  private toyOnTrailOk(x: number, y: number, kind: ToyKind): boolean {
    return !this.grid.trail[tileIndex(x, y)] || jeepOverToy(kind);
  }

  private placeToy(x: number, y: number): void {
    const region = this.grid.enclosureAt(x, y);
    const kind = this.toyChoice();
    // (op het safarispoor alleen klein spul: over een bal rijdt de jeep heen, over een klimrek niet)
    if (!region || !this.toyOnTrailOk(x, y, kind)) return this.nope(x + 0.5, y + 0.5);
    // het waterfilter hoort in een bak van glas, in het water
    if (kind === 'filter' && !this.tankTiles.has(tileIndex(x, y))) return this.nope(x + 0.5, y + 0.5);
    if (this.taken(x, y) || !this.pay(TOY_PRICE[kind] ?? PRICE.toy, x + 0.5, y + 0.5)) return;
    // elk dier laat zien wat het ervan vindt: groen als het hier nog om vroeg (dan speelt het meteen), geel als het
    // het leuk vindt maar al genoeg had, grijs als het er niets mee doet
    const here = this.animalsIn(region.id), verdicts = here.map(a => this.toyVerdict(a, kind));
    this.addToy(x, y, kind, this.quarter);
    this.uncover(x, y);
    sfx('place');
    this.floatAt(icon('sparkle'), x + 0.5, y + 0.5);
    here.forEach((a, i) => {
      a.checkWishes(this);
      if (verdicts[i] === 'good') a.emote(kind === 'filter' ? 'Happy' : 'Play', 2);
      this.react(a, verdicts[i], true);
    });
    this.showFaces(null);
    this.backToHand();
  }

  /**
   * Het strookje boven het gekozen speelgoed in de balk: de soorten uit je park die dit ding leuk vinden, met een
   * hartje bij de soort die het het liefst heeft (zijn lievelingsding). Leeg als geen van je dieren er iets mee doet.
   */
  private toyFans(kind: ToyKind): string {
    const here = [...new Set(this.animals.map(a => a.species))];
    const fans = here.filter(sp => likesToy(sp, kind) || CLIMATE[sp] === kind || (kind === 'filter' && AQUATIC.includes(sp)));
    // de soort met dit ding als lievelingsding eerst
    fans.sort((p, q) => Number(TOY_LIKES[q][0] === kind) - Number(TOY_LIKES[p][0] === kind));
    if (!fans.length) return here.length ? icon('smile_none') : '';
    return icon('smile_good') + fans.slice(0, 7).map(sp => `<span class="fan">${speciesIcon(sp)}${TOY_LIKES[sp][0] === kind ? icon('heart', 'fav') : ''}</span>`).join('');
  }

  /**
   * Het strookje boven de gekozen slaapplek in de balk: de soorten uit je park die erop slapen, elk met hoeveel er op
   * één slaapplek passen (in een stal twee koeien, in een nest drie kippen: zie beds.ts). Slaapt er nog niemand uit je
   * park op, dan de soorten die je al hebt vrijgespeeld.
   */
  private bedFans(kind: BedKind): string {
    const mine = [...new Set(this.animals.map(a => a.species))].filter(sp => SPECIES[sp].bed === kind);
    const list = mine.length ? mine : this.species().filter(sp => SPECIES[sp].bed === kind);
    if (!list.length) return '';
    return icon('sleep') + list.slice(0, 6).map(sp => `<span class="fan">${speciesIcon(sp)}<i class="count">${fitsOn(kind, sp)}</i></span>`).join('');
  }

  /**
   * Wat een dier ervan zou vinden als deze slaapplek erbij komt: groen als het nog een plekje tekortkomt, geel als het
   * al genoeg plek heeft, grijs als het er niet op slaapt (in de kinderboerderij is elke slaapplek goed).
   */
  private bedVerdict(a: Animal, kind: BedKind): Verdict {
    const tame = PETTABLE.includes(a.species) && this.petRegions.has(this.grid.regionOf[a.tile]);
    if (!tame && SPECIES[a.species].bed !== kind) return 'none';
    return a.bedShort > 0 ? 'good' : 'ok';
  }

  /** Met een slaapplek in de hand boven een verblijf: boven elk dier daar een smiley (zie bedVerdict). */
  private bedFaces(gx: number, gy: number): void {
    const region = this.grid.enclosureAt(Math.floor(gx), Math.floor(gy));
    if (!region) return this.showFaces(null);
    const kind = this.option.bed as BedKind;
    this.showFaces(this.animalsIn(region.id).filter(a => !a.escaped).map(a => ({ a, verdict: this.bedVerdict(a, kind) })));
  }

  /**
   * Wat een dier ervan zou vinden als dit speelgoed in zijn verblijf komt. Groen: het staat in zijn lijstje en het
   * wil er nog iets bij (of het is de warmte, de kou of het waterfilter dat nog ontbreekt). Geel: het vindt het leuk,
   * maar het staat er al of het heeft genoeg. Grijs: dit dier doet er niets mee.
   */
  private toyVerdict(a: Animal, kind: ToyKind): Verdict {
    const regionId = this.grid.regionOf[a.tile];
    const here = this.toys.some(toy => toy.kind === kind && this.grid.regionOf[tileIndex(toy.x, toy.y)] === regionId);
    if (CLIMATE[a.species] === kind) return here || !this.has('climate') ? 'ok' : 'good';
    if (kind === 'filter') return !AQUATIC.includes(a.species) ? 'none' : here ? 'ok' : 'good';
    if (!likesToy(a.species, kind)) return 'none';
    return !here && this.has('fun') && a.funShort > 0 ? 'good' : 'ok';
  }

  /**
   * Wat een dier ervan zou vinden als er hier nog een boom, plant of steen bij komt. Groen: het is zijn lieveling en
   * daar had het te weinig van. Geel: het mag, maar het helpt dit dier niet. Rood: dan staat er te veel. Grijs: het
   * maakt dit dier niet uit.
   */
  private propVerdict(a: Animal, kind: PropKind): Verdict {
    const wild = PROP[kind].wild, region = this.grid.regions[this.grid.regionOf[a.tile]];
    if (!wild || !region || !this.wantsWild() || this.petRegions.has(region.id)) return 'none';
    const have = this.wildIn(region), want = wildRange(a.species, have.land);
    if (!want || !have.land) return 'none';
    const [min, max] = want[wild], n = have[wild], fav = wildFav(a.species, this.level)[wild];
    return kind === fav && (have.by[fav] ?? 0) < min ? 'good' : n + 1 > max ? 'bad' : 'ok';
  }

  /**
   * De smileys boven de dieren terwijl je met speelgoed of natuur boven hun verblijf hangt: zo zie je vóór het
   * neerzetten welk dier het wil. `list` leeg of null: weg ermee.
   */
  private faces = new Map<Animal, { el: HTMLElement; verdict: Verdict }>();
  private showFaces(list: { a: Animal; verdict: Verdict }[] | null): void {
    const keep = new Set((list ?? []).map(f => f.a));
    for (const [a, f] of this.faces) {
      if (keep.has(a)) continue;
      f.el.remove();
      this.faces.delete(a);
    }
    for (const { a, verdict } of list ?? []) {
      let f = this.faces.get(a);
      if (!f) {
        f = { el: this.hud.makeBadge('', 'face'), verdict: 'ok' };
        f.el.hidden = false;
        f.el.dataset.verdict = '';
        this.faces.set(a, f);
      }
      if (f.el.dataset.verdict !== verdict) {
        f.el.dataset.verdict = f.verdict = verdict;
        f.el.innerHTML = icon(`smile_${verdict}`);
      }
    }
    this.placeFaces();
  }

  /** Elk beeldje: de smileys blijven boven hun dier hangen. */
  private placeFaces(): void {
    for (const [a, f] of this.faces) {
      if (!this.animals.includes(a)) {
        f.el.remove();
        this.faces.delete(a);
        continue;
      }
      const p = this.view.toScreen(a.px, a.py, a.top + 0.35 + a.rise);
      f.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
    }
  }

  /**
   * Een winkel mag overal buiten de verblijven staan, behalve op het pad of in het water. Hoeveel tegels een gebouw
   * nodig heeft, hangt af van het soort en van hoe het gedraaid staat (`rot`, zie shopSpan): een marktkraam 2 bij 1,
   * het reuzenrad 8 bij 2. Er mag ook niets op een rand binnen het blok staan: geen los hek, bankje, paal of heg.
   */
  private shopFits(x: number, y: number, kind: ShopKind, rot = 0, tier: Tier = 1): boolean {
    const [w, h] = spanOf(kind, rot, tier);
    for (let ty = y; ty < y + h; ty++) for (let tx = x; tx < x + w; tx++) if (!this.blockTile(tx, ty, x, y)) return false;
    // de tribune moet met haar rug tegen de glazen bak van de dolfijnen of orka's staan
    if (kind === 'show' && !this.showPool(x, y, w, h)) return false;
    // het station van de safaritrein moet tegen een verblijf aan staan: daar rijdt de jeep doorheen
    if (kind === 'safari' && !this.safariPen(x, y, w, h)) return false;
    // het huisje van de kabelbaan dat erbij komt, moet passen achter het stuk waar het bij hoort (het huisje dat
    // wacht, of de laatste tussenpaal): niet te dichtbij, niet te ver weg en niet met een te scherpe bocht
    const open = kind === 'cablecar' ? this.cableOpen({ x, y }) : null;
    // (en er hoort minstens één tussenpaal tussen twee huisjes: zonder paal past het tweede huisje nergens)
    if (open && (open.pts.length < 2 || cableFit(open.pts, cableSpot({ x, y }), true, open.before) !== 'ok')) return false;
    return true;
  }

  /**
   * Mag tegel (tx, ty) bij een gebouw horen dat met zijn linkerbovenhoek op (x, y) staat? Eigen grond, geen verblijf,
   * pad, water of spoor, en er staat niets op (`skip`: behalve dit gebouw zelf, zie growRestaurant). Er mag ook niets
   * op de randen binnen het blok staan (de westrand van elke tegel behalve de eerste kolom, en de noordrand behalve de
   * eerste rij): geen los hek, bankje, paal of heg; en op de hoekpunten binnen het blok geen lamp of vlag.
   */
  private blockTile(tx: number, ty: number, x: number, y: number, skip?: ShopObj): boolean {
    if (!this.grid.inBounds(tx, ty) || this.grid.enclosureAt(tx, ty) || this.taken(tx, ty, skip)) return false;
    const terrain = this.grid.terrain[tileIndex(tx, ty)];
    // (ook niet op het safarispoor: daar rijdt de jeep)
    if (isPath(terrain) || terrain === WATER || isRail(terrain) || this.grid.trail[tileIndex(tx, ty)]) return false;
    if (tx > x && this.edgeUsed({ o: 'v', x: tx, y: ty })) return false;
    if (ty > y && this.edgeUsed({ o: 'h', x: tx, y: ty })) return false;
    return !(tx > x && ty > y && this.spotDecorAt({ o: 'c', x: tx, y: ty }));
  }

  /**
   * Een gebouw uit een ouder spel heeft een andere maat gekregen. Geeft de plek het dichtst bij waar het stond (het
   * midden van zijn oude blok: `cx`, `cy`) waar het nu past: [linkerbovenhoek x, y, draaiing]. Een plek aan het pad
   * wint het van een plek die iets dichterbij is maar los staat, en het liefst kijkt de voorkant naar het pad. Wat
   * niet vierkant is, mag daarvoor ook een kwartslag draaien, tenzij de speler het zelf gedraaid had (`fixed`).
   * Is er binnen RESETTLE.reach tegels niets vrij, dan null. `tier`: het niveau van een restaurant (zie spanOf).
   */
  private resettle(kind: ShopKind, cx: number, cy: number, rot: number, fixed: boolean, tier: Tier = 1): [number, number, number] | null {
    const turns = fixed || !SHOP_DEEP[kind] ? [rot] : [rot, (rot + 2) % 4, (rot + 1) % 4, (rot + 3) % 4];
    const reach = RESETTLE.reach;
    let best: [number, number, number] | null = null, least = Infinity;
    for (const turn of turns) {
      const [w, h] = spanOf(kind, turn, tier);
      const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
      for (let dy = -reach; dy <= reach; dy++)
        for (let dx = -reach; dx <= reach; dx++) {
          const x = x0 + dx, y = y0 + dy, far = Math.hypot(x + w / 2 - cx, y + h / 2 - cy);
          if (far > reach || far >= least || !this.shopFits(x, y, kind, turn, tier)) continue;
          const sides = this.pathSides(x, y, w, h);
          const cost = far + (sides.some(n => n > 0) ? 0 : RESETTLE.loose) + (sides[turn] > 0 ? 0 : RESETTLE.back);
          // (een plek los van het pad mag alleen als hij vlakbij is: anders staat het gebouw straks ergens achteraf)
          if (cost < least && cost <= reach + RESETTLE.back) [best, least] = [[x, y, turn], cost];
        }
    }
    return best;
  }

  // ------------------------------------------------------------ de kabelbaan
  /** De huisjes van de kabelbaan. */
  private cableHouses(): ShopObj[] {
    return this.shops.filter(s => s.kind === 'cablecar');
  }

  /**
   * Het stuk kabelbaan waar een nieuw huisje (of, met `pylon`, een nieuwe tussenpaal) op tegel `at` bij hoort: het
   * huisje dat nog op zijn maatje wacht met de palen die er al staan, of een eindhuisje waar het achter past (zie
   * cableOpen in cable.ts). Of null: dan begint een huisje een nieuwe kabelbaan.
   *
   * Tussen twee huisjes staat altijd minstens één tussenpaal (er komen geen palen meer vanzelf). Een nieuw huisje
   * haakt daarom niet meer zomaar aan een eindhuisje vast: dat begint met een paal. Zonder paal begint het een eigen
   * kabelbaan. (Het huisje dat nog wacht en nog geen paal heeft, komt wel terug: shopFits zegt dan nee, zie poleFirst.)
   */
  private cableOpen(at?: { x: number; y: number }, pylon = false): CableDraft<ShopObj> | null {
    const houses = this.cableHouses(), open = cableOpen(houses, at, pylon);
    if (open && !pylon && open.pts.length < 2 && cablePairs(houses).some(p => p.includes(open.from))) return null;
    return open;
  }

  /** Wacht er een huisje op zijn maatje zonder dat er al een tussenpaal staat? Dan moet er eerst een paal komen. */
  private poleFirst(): boolean {
    const open = this.cableOpen();
    return !!open && open.pts.length < 2;
  }

  private liftKey = '';
  private liftCheck = 0;
  /** De tussenpalen van alle kabelbanen (ook van wat nog in aanbouw is), en per tegel welke paal er staat. */
  private pylons: Pylon[] = [];
  private pylonTiles = new Map<number, Pylon>();
  /** Het beeld van wat nog in aanbouw is: de tussenpalen zonder kabel en het stippellijntje erlangs. */
  private cableDraft: THREE.Object3D | null = null;

  /** De tussenpaal op deze tegel. */
  private pylonAt(x: number, y: number): Pylon | undefined {
    return this.pylonTiles.size && this.grid.inBounds(x, y) ? this.pylonTiles.get(tileIndex(x, y)) : undefined;
  }

  /**
   * De tussenpaal onder de vinger: zijn voet, of ergens langs de paal zelf (hij is hoog en dun: je tikt er vaak
   * halverwege op, en dan ligt het punt op de grond daaronder een paar tegels verder).
   */
  private pylonUnder(cx: number, cy: number): Pylon | undefined {
    let best: Pylon | undefined, bestD = Math.max(16, 0.26 * this.pxPerTile());
    for (const p of this.pylons) {
      const a = this.view.toScreen(p.x + 0.5, p.y + 0.5, 0), b = this.view.toScreen(p.x + 0.5, p.y + 0.5, CABLE.high + 0.3);
      const ux = b.x - a.x, uy = b.y - a.y, t = Math.max(0, Math.min(1, ((cx - a.x) * ux + (cy - a.y) * uy) / (ux * ux + uy * uy || 1)));
      const d = Math.hypot(cx - a.x - ux * t, cy - a.y - uy * t);
      if (d < bestD) [best, bestD] = [p, d];
    }
    return best;
  }

  /**
   * Mag er op deze tegel een tussenpaal staan? Net als een lantaarn staat hij langs het pad: op een tegel naast een
   * pad (ook schuin ernaast), niet op het pad zelf en nooit in een verblijf. Ook niet waar al iets staat, niet in het
   * water, niet onder een boom of op een rots en niet midden in de ingang.
   */
  private pylonFits(x: number, y: number): boolean {
    if (!this.grid.inBounds(x, y) || this.taken(x, y)) return false;
    const tile = tileIndex(x, y);
    return this.grid.terrain[tile] !== WATER && !this.tankTiles.has(tile) && !this.solid.has(tile) && !this.grid.trail[tile] && tile !== ENTRANCE && this.pylonByPath(x, y);
  }

  /** Ligt deze tegel langs een pad (ernaast of schuin ernaast), zonder zelf pad, spoor of verblijf te zijn? */
  private pylonByPath(x: number, y: number): boolean {
    const terrain = this.grid.terrain[tileIndex(x, y)];
    if (isPath(terrain) || isRail(terrain) || this.grid.enclosureAt(x, y)) return false;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dy) || !this.grid.inBounds(x + dx, y + dy)) continue;
        const near = this.grid.terrain[tileIndex(x + dx, y + dy)];
        if (isPath(near) && !isRail(near)) return true;
      }
    return false;
  }

  /**
   * Een tussenpaal neerzetten: hij komt achter het stuk dat in aanbouw is, of begint een nieuw stuk bij een
   * eindhuisje. De knop blijft aan, want je zet er vaak een paar achter elkaar.
   */
  private placePylon(x: number, y: number): void {
    const open = this.cableOpen({ x, y }, true), free = this.pylonFits(x, y);
    if (!open || !free || cableFit(open.pts, cableSpot({ x, y }, true), false, open.before) !== 'ok') {
      // de tegel is vrij, maar de paal staat te dichtbij, te ver weg of de bocht is te scherp: de bouwer zegt hoe het moet.
      // Staat hij in een verblijf of niet langs een pad, dan zegt de bouwer dat
      if (free) this.alert(say.cableWhere(), 25);
      else if (this.grid.inBounds(x, y) && !this.taken(x, y) && !this.pylonByPath(x, y)) this.alert(say.cablePath(), 25);
      return this.nope(x + 0.5, y + 0.5);
    }
    if (!this.pay(CABLE.pylon, x + 0.5, y + 0.5)) return;
    const key = open.slot === 'link' ? 'via' : 'via2';
    (open.from[key] ??= []).push([x - open.from.x, y - open.from.y]);
    this.syncLifts();
    this.uncover(x, y);
    sfx('place');
    this.floatAt(icon('sparkle'), x + 0.5, y + 0.5, 0.8);
  }

  /** Het punt naast huisje `e` op zijn andere kabel (niet die naar `skip`): daar mag een kabel niet over terug (zie cableFit). */
  private cableBefore(e: ShopObj, skip: ShopObj | undefined, pairs: [ShopObj, ShopObj][]): P2 | undefined {
    for (const [p, q] of pairs) {
      if ((p !== e && q !== e) || p === skip || q === skip) continue;
      const route = cableRoute(p, q);
      return p === e ? route[1] : route[route.length - 2];
    }
    return undefined;
  }

  /**
   * De gum op een tussenpaal: alleen die paal gaat weg, als de kabel daarna nog klopt (het stuk tussen de twee punten
   * ernaast niet te lang, de bochten niet te scherp). Anders kan het niet. Wie in een stoeltje zat, stapt uit.
   */
  private erasePylon(pylon: Pylon): void {
    const { house, key, i } = pylon, pairs = cablePairs(this.cableHouses()), to = house[key === 'via' ? 'link' : 'link2'];
    // het maatje aan het eind van deze kabel, als de kabel al af is
    const mate = to ? pairs.map(([p, q]) => (p === house ? q : q === house ? p : undefined)).find(o => o && o.x === house.x + to[0] && o.y === house.y + to[1]) : undefined;
    const left = (house[key] ?? []).filter((_, k) => k !== i);
    // de laatste paal van een kabel die af is: die blijft, want tussen twee huisjes hoort minstens één tussenpaal
    if (mate && !left.length) {
      this.alert(say.cableNeedPole(), 25);
      return this.nope(pylon.x + 0.5, pylon.y + 0.5, 1.2);
    }
    const pts: P2[] = [cableSpot(house), ...left.map(([dx, dy]) => cableSpot({ x: house.x + dx, y: house.y + dy }, true)), ...(mate ? [cableSpot(mate)] : [])];
    if (!cableValid(pts, !mate, this.cableBefore(house, mate, pairs), mate && this.cableBefore(mate, house, pairs))) {
      // zonder deze paal wordt het stuk te lang of de bocht te scherp: de bouwer zegt het
      this.alert(say.cableWhere(), 25);
      return this.nope(pylon.x + 0.5, pylon.y + 0.5, 1.2);
    }
    house[key] = left.length ? left : undefined;
    sfx('erase');
    this.earn(refund(CABLE.pylon), pylon.x + 0.5, pylon.y + 0.5);
    this.syncLifts();
  }

  /**
   * Een huisje van de kabelbaan is weggehaald: zijn kabels gaan ook weg, met hun tussenpalen (daar krijg je de helft
   * van terug, zoals van alles), en wie erin zat, stapt uit.
   */
  private cableGone(house: ShopObj): void {
    const pylons = cableCut([...this.cableHouses(), house], house);
    if (pylons) this.earn(refund(CABLE.pylon) * pylons, ...shopCenter(house));
    this.syncLifts();
  }

  /**
   * Zorgt dat er bij elk paar huisjes een kabelbaan hangt langs zijn tussenpalen, dat de palen van een stuk in
   * aanbouw er staan en dat elk huisje weet waar zijn kabels heen gaan. Is er een huisje of een paal weg, dan gaat
   * die kabel weg (of hangt hij opnieuw, zonder die paal). Verandert er niets, dan gebeurt er niets.
   */
  private syncLifts(): void {
    const houses = this.cableHouses(), pairs = cablePairs(houses);
    const routes = pairs.map(([p, q]) => cableRoute(p, q)), drafts = cableDrafts(houses);
    const key = `${routes.map(r => r.join(' ')).join(';')}|${drafts.map(r => r.join(' ')).join(';')}|${houses.map(h => `${h.x},${h.y}`).join(';')}`;
    if (key === this.liftKey) return;
    this.liftKey = key;
    this.pylons = [];
    this.pylonTiles.clear();
    for (const house of houses)
      for (const list of ['via', 'via2'] as const)
        (house[list] ?? []).forEach(([dx, dy], i) => {
          const pylon: Pylon = { x: house.x + dx, y: house.y + dy, house, key: list, i };
          this.pylons.push(pylon);
          this.pylonTiles.set(tileIndex(pylon.x, pylon.y), pylon);
        });
    // dezelfde huisjes langs dezelfde punten: die kabel blijft hangen
    const same = (lift: CableCar, i: number): boolean => lift.a === pairs[i][0] && lift.b === pairs[i][1] && lift.path.pts.join(' ') === routes[i].join(' ');
    const keep: CableCar[] = [];
    for (const lift of this.guests.lifts) {
      if (pairs.some((_, i) => same(lift, i))) keep.push(lift);
      else {
        lift.drop();
        this.view.scene.remove(lift.model.group);
        lift.model.group.traverse(o => (o as THREE.Mesh).geometry?.dispose());
      }
    }
    pairs.forEach(([p, q], i) => {
      if (keep.some(l => same(l, i))) return;
      // er komen geen palen vanzelf onder de kabel: alleen de tussenpalen die de speler zelf neerzet staan er
      // (zie placePylon). Zonder tussenpaal hangt de kabel vrij tussen de twee huisjes
      const path = cablePath(routes[i]);
      const model = this.view.makeCable(path, [], cableChairs(path.len));
      keep.push(new CableCar(p, q, model, path));
    });
    this.guests.lifts = keep;
    if (this.cableDraft) {
      this.view.scene.remove(this.cableDraft);
      this.cableDraft.traverse(o => (o as THREE.Mesh).geometry?.dispose());
    }
    this.cableDraft = drafts.length ? this.view.makeCableDraft(drafts) : null;
    // elk huisje: waar zijn kabels heen gaan. Daar staat geen hoekpaal, en daar wacht niemand op het perron
    for (const house of houses) {
      const dirs: P2[] = [];
      routes.forEach((r, i) => {
        const [from, to] = pairs[i][0] === house ? [r[0], r[1]] : [r[r.length - 1], r[r.length - 2]];
        if (pairs[i].includes(house)) dirs.push([(to[0] - from[0]) / Math.hypot(to[0] - from[0], to[1] - from[1]), (to[1] - from[1]) / Math.hypot(to[0] - from[0], to[1] - from[1])]);
      });
      house.spots = dirs.length ? cableWait(dirs) : undefined;
      this.view.cableHouse(house.mesh, dirs);
    }
  }

  /** Rijdt de kabelbaan bij dit huisje, en mag je nu instappen? */
  liftRuns(shop: ShopSpot): boolean {
    return this.guests.lifts.some(l => l.serves(shop));
  }

  /** De soorten die onder dit punt wonen (een stukje eromheen): dat zie je vanuit een stoeltje. */
  liftView(gx: number, gy: number): string[] {
    const near = this.animals.filter(a => !a.escaped && Math.hypot(a.gx - gx, a.gy - gy) < 1.6).map(a => a.species);
    return [...new Set(near)];
  }

  /** Een gast is met de kabelbaan geweest: hij betaalt voor zijn ritje. */
  liftPaid(shop: ShopSpot, _guest: Guest): void {
    this.soldAt.cablecar = (this.soldAt.cablecar ?? 0) + 1;
    const [cx, cy] = shopCenter(shop);
    this.earn(CABLE.price, cx, cy);
  }

  /**
   * Elk beeldje: de kabelbanen bijhouden. De eerste keer dat de tussenpaal naast het huisje in de rij staat, zegt de
   * bouwer waar hij voor is; en de eerste keer dat er een kabelbaan opengaat, zegt de gastvrouw het.
   */
  private updateLifts(dt: number): void {
    this.liftCheck -= dt;
    if (this.liftCheck <= 0) {
      this.liftCheck = 1;
      this.syncLifts();
      // de knop van de tussenpaal komt en gaat met het eerste huisje (ook na het weghalen met de gum)
      if (this.pylonOffered !== this.pylonTool()) this.refreshTools(true);
    }
    if (this.pylonOffered && !this.told.has('cable.pole')) {
      this.told.add('cable.pole');
      this.lines.push(say.cablePole());
      // en er staat een sterretje op de knop tot je hem gekozen hebt (na het eerste huisje staat hij meestal al aan)
      if (this.mode() !== 'pylon') this.fresh.add(PYLON);
      this.refreshTools(true);
    }
    if (this.told.has('cable.first')) return;
    const open = this.guests.lifts.find(l => l.boarding);
    if (!open) return;
    this.told.add('cable.first');
    const [cx, cy] = shopCenter(open.a);
    this.lines.push(this.lineAbout(say.cableFirst(), { gx: cx, gy: cy }));
  }

  // ------------------------------------------------------------ het spoor en de treintjes
  /**
   * Wat er op tegel (x, y) komt te liggen als je er deze grond op legt: [het nummer in TERRAINS, het soort pad onder
   * een overweg (anders -1)]. Rails op een pad, of een pad op rails, wordt een overweg. Null: dat kan hier niet, ook
   * niet gras of ander land over een pad of over het spoor (dat haal je weg met de gum). Rails
   * mogen niet in een verblijf, in het water, op een brug of waar iets staat (ook niet langs een bankje op de rand).
   */
  private groundFor(x: number, y: number, terrain: Terrain): [number, number] | null {
    const kind = TERRAINS.indexOf(terrain);
    if (!this.grid.inBounds(x, y)) return [kind, -1];
    const i = tileIndex(x, y), now = this.grid.terrain[i];
    // over het safarispoor komt geen water en geen tunnel: daar rijdt de jeep
    if (this.grid.trail[i] && (terrain === 'water' || terrain === 'seatunnel')) return null;
    if (terrain === 'seatunnel') {
      // de glazen tunnel ligt alleen in een bak van glas (onder het water), niet waar een voerbak, koraal of speelgoed staat
      const pen = this.grid.enclosureAt(x, y);
      return pen && this.grid.penKind(pen) === 5 && !this.taken(x, y) ? [kind, -1] : null;
    }
    if (terrain === 'rails') {
      if (isRail(now)) return [now, this.crossLook.get(i) ?? -1];
      if (this.grid.enclosureAt(x, y) || this.taken(x, y) || now === WATER || TERRAINS[now] === 'bridge' || this.edgeInWay(x, y, isPath(now))) return null;
      return isPath(now) ? [CROSSING, now] : [RAILS, -1];
    }
    if (isRail(now)) return PATH_KINDS.includes(terrain) && terrain !== 'bridge' ? (now === RAILS && this.edgeInWay(x, y, true) ? null : [CROSSING, kind]) : null;
    // spoor en pad liggen óp de grond: ander land (gras, zand ...) of water kleurt er niet overheen. Die haal je weg met
    // de gum (zie eraseGround); een ander soort pad mag er wel overheen
    if (isPath(now) && !PATH_KINDS.includes(terrain)) return null;
    return [kind, -1];
  }

  /**
   * Staat er op een rand van deze tegel iets wat het spoor in de weg staat? Een bankje of bak altijd; een paal, bord
   * of heg als aan de andere kant van die rand ook spoor ligt, of als hier een overweg komt (`crossing`).
   */
  private edgeInWay(x: number, y: number, crossing: boolean): boolean {
    const edges: [Edge, number, number][] = [[{ o: 'h', x, y }, x, y - 1], [{ o: 'h', x, y: y + 1 }, x, y + 1], [{ o: 'v', x, y }, x - 1, y], [{ o: 'v', x: x + 1, y }, x + 1, y]];
    return edges.some(([e, nx, ny]) => !!this.edgeItemAt(e) || (!!this.edgeDecorAt(e) && (crossing || (this.grid.inBounds(nx, ny) && isRail(this.grid.terrain[tileIndex(nx, ny)])))));
  }

  /**
   * Legt grond neer op tegel (x, y) (zie groundFor): het nummer in TERRAINS, en bij een overweg het soort pad eronder.
   * Geeft terug of er iets veranderd is; dan gaan het beeld, de gebouwen, de natuur en het spoor mee.
   */
  private layGround(x: number, y: number, kind: number, look = -1): boolean {
    if (!this.grid.inBounds(x, y)) return false;
    const i = tileIndex(x, y), was = this.grid.terrain[i], under = kind === CROSSING ? look : -1;
    if (was === kind && (this.crossLook.get(i) ?? -1) === under) return false;
    this.grid.setTerrain(x, y, kind);
    if (under >= 0) this.crossLook.set(i, under);
    else this.crossLook.delete(i);
    this.view.paintTerrain(this.grid);
    this.faceEdgeItems();
    this.sweepProps();
    // een tunnel erbij of weg, of een pad tegen een tunnel aan: het glas bij de ingang en het water in de bak gaan mee
    if (kind === TUBE || was === TUBE || this.besideTube(x, y)) this.syncWear();
    if (!isRail(was) && !isRail(kind)) return true;
    this.syncRails(true);
    // de eerste overweg: de bouwer vertelt wat de spoorbomen doen
    if (kind === CROSSING && was !== CROSSING && !this.told.has('crossing')) {
      this.told.add('crossing');
      this.lines.push(say.trainCrossing());
    }
    return true;
  }

  /** Ligt er naast deze tegel een stuk glazen tunnel? */
  private besideTube(x: number, y: number): boolean {
    return [[0, -1], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) => this.grid.inBounds(x + dx, y + dy) && this.grid.terrain[tileIndex(x + dx, y + dy)] === TUBE);
  }

  /**
   * Zoekt de routes van de treintjes opnieuw uit als het spoor, een hek erover of een halte veranderd is; anders
   * gebeurt er niets. Elk spoor met een halte ernaast krijgt een trein (zie planRails); een halte waar geen trein
   * komt, krijgt een bordje. `now`: meteen kijken, er is net iets gebouwd. Anders kijkt updateRails om de halve tel.
   */
  private syncRails(now = false): void {
    if (!now && this.railsIn > 0) return;
    this.railsIn = TRAIN.check;
    // een hek dwars over het spoor, of tussen een overweg en het pad, laat het anders aansluiten: het beeld kijkt mee
    this.view.paintRails(this.grid);
    const links = railLinks(this.grid), stations = this.shops.filter(s => s.kind === 'station');
    const crossings: number[] = [];
    let key = stations.map(s => `${s.x},${s.y}`).join(';') + '|';
    for (let i = 0; i < links.length; i++) {
      if (!links[i]) continue;
      key += `${i}.${links[i]},`;
      if (this.grid.terrain[i] === CROSSING) crossings.push(i);
    }
    if (key === this.railsKey) return;
    this.railsKey = key;
    this.crossings = crossings;
    for (const tile of this.crossShut) if (!crossings.includes(tile)) this.crossShut.delete(tile);
    const plan = planRails(this.grid, links, stations.map(s => ({ x: s.x, y: s.y, w: shopTiles(s)[0], h: shopTiles(s)[1] })));
    this.guests.layRails(plan.routes, stations, n => this.view.makeTrain(n));
    stations.forEach((s, k) => {
      s.noRails = plan.served[k] < 0;
    });
    // de eerste trein die rijdt: tjoeke tjoek!
    if (plan.routes.length && !this.told.has('train.go')) {
      this.told.add('train.go');
      this.lines.push(say.trainGo());
    }
  }

  /** Elk beeldje: de routes bijhouden, de spoorbomen, de bel bij een overweg die dichtgaat, en de fluit en het geratel van de treinen. */
  private updateRails(dt: number): void {
    this.railsIn -= dt;
    this.syncRails();
    const shut = this.guests.shut;
    this.view.stepCrossings(shut, dt);
    for (const tile of this.crossings) {
      if (!!shut[tile] === this.crossShut.has(tile)) continue;
      if (shut[tile]) this.crossShut.add(tile);
      else this.crossShut.delete(tile);
    }
    // ting-ting: zolang er een overweg dicht is, rinkelt daar de bel (om de zoveel tellen, niet elk beeldje)
    this.bellIn -= dt;
    if (this.bellIn <= 0 && this.crossShut.size) {
      this.bellIn = TRAIN.bell;
      for (const tile of this.crossShut) sfx('road.bell', { volume: 0.22, rate: 0.85, every: TRAIN.bell / 2, at: [tileXY(tile)[0] + 0.5, tileXY(tile)[1] + 0.5] });
    }
    for (const train of this.guests.trains) {
      if (train.arrived) sfx('train.toot', { volume: 0.3, every: 4, at: [train.headX, train.headY] });
      if (train.departed) sfx('road.car', { volume: 0.18, rate: 0.7, every: 6, at: [train.gx, train.gy] });
    }
  }

  /** Komt er op deze tegel een trein aan, of staat er een? Dan steekt niemand het spoor over. */
  railShut(tile: number): boolean {
    return this.guests.shut[tile] === 1;
  }

  /**
   * Het verblijf met dieren die een show kunnen geven (zie SHOW_STARS) dat tegen dit blok aan ligt, en aan welke
   * kant (0 = zuid, 1 = oost, 2 = noord, 3 = west). Daar kijkt de tribune naartoe.
   */
  private showPool(x: number, y: number, w: number, h: number): { side: number; region: Region } | null {
    // dolfijnen en orka's wonen in een bak van glas; de andere sterren achter een gewoon hek. Glas gaat voor
    return glassSides(this.grid, x, y, w, h).find(g => this.showAnimals(g.region.id).length)
      ?? glassSides(this.grid, x, y, w, h, SHOW_FENCES).find(g => this.showAnimals(g.region.id).some(a => !AQUATIC.includes(a.species))) ?? null;
  }

  /** De dieren in dit verblijf die een show kunnen geven. */
  private showAnimals(regionId: number): Animal[] {
    return this.animalsIn(regionId).filter(a => SHOW_STARS.includes(a.species) && !a.escaped);
  }

  /** De tegels rondom een blok van `w` bij `h` tegels. */
  private around(x: number, y: number, w: number, h: number): number[] {
    const spots: [number, number][] = [];
    for (let i = 0; i < w; i++) spots.push([x + i, y - 1], [x + i, y + h]);
    for (let i = 0; i < h; i++) spots.push([x - 1, y + i], [x + w, y + i]);
    return spots.filter(([tx, ty]) => this.grid.inBounds(tx, ty)).map(([tx, ty]) => tileIndex(tx, ty));
  }

  /** Ligt er pad tegen dit blok van `w` bij `h` tegels aan? Dan kunnen gasten erbij. */
  private touchesPath(x: number, y: number, w: number, h: number): boolean {
    for (let ty = y; ty < y + h; ty++)
      for (let tx = x; tx < x + w; tx++) if (this.grid.neighbors(tileIndex(tx, ty)).some(i => isPath(this.grid.terrain[i]))) return true;
    return false;
  }

  /**
   * Waar een gebouw komt dat je onder de vinger neerzet: [linkerbovenhoek x, y, draaiing]. Het komt met zijn midden
   * onder de vinger en kijkt naar het pad. Een marktkraam is niet vierkant: die gaat zo staan dat er het meeste
   * pad voor zijn lange kant ligt. De draaiknop draait daar nog kwartslagen bovenop.
   */
  private shopPose(g: { gx: number; gy: number }, kind: ShopKind): [number, number, number] {
    const at = (rot: number): [number, number, number] => {
      const [w, h] = shopSpan(kind, rot);
      return [Math.round(g.gx - w / 2), Math.round(g.gy - h / 2), rot];
    };
    let best = 0;
    if (SHOP_DEEP[kind]) {
      const front = [0, 1, 2, 3].map(rot => this.pathSides(at(rot)[0], at(rot)[1], ...shopSpan(kind, rot))[rot]);
      best = front.indexOf(Math.max(...front));
    } else best = this.autoRot(at(0)[0], at(0)[1], kind);
    return at((best + this.quarter) % 4);
  }

  /**
   * Een bankje, bloembak of afvalbak zet je op een rand, net als een hek. Langs een pad kijkt het vanzelf naar
   * het pad; anders naar de kant van de rand waar je tikt (`side`). Wil je het anders, dan haal je het weg en zet
   * je het opnieuw neer.
   */
  private placeOnEdge(e: Edge | null, side: 1 | -1 = 1): void {
    const kind = this.shopKind();
    if (!e) return;
    const [cx, cy] = shopCenter({ x: e.x, y: e.y, kind, size: 1, sells: [], edge: e.o });
    if (!this.edgeFits(e)) return this.nope(cx, cy);
    if (!this.pay(SHOP_PRICE[kind], cx, cy)) return;
    // met de draaiknop staat het andersom: langs een pad met de rug naar het pad, anders van je af; tegen een hek
    // met de rug naar het hek (een bankje met de rugleuning naar het hok, kijkend naar het pad)
    const auto = this.edgeFace(e), flipped = this.flip < 0, fenced = this.fencedFace(e) !== 0;
    this.addShop(e.x, e.y, kind, undefined, e.o, fenced ? flipped : auto !== 0 && flipped, undefined, undefined, auto ? side : side * this.flip);
    sfx('place');
    this.floatAt(icon('sparkle'), cx, cy, 0.5);
    this.backToHand();
  }

  private placeShop(x: number, y: number, rot?: number): void {
    const kind = this.shopKind();
    const turn = rot ?? this.autoRot(x, y, kind);
    const [w, h] = shopSpan(kind, turn);
    const cx = x + w / 2, cy = y + h / 2;
    if (!this.shopFits(x, y, kind, turn)) {
      // de tribune past wel, maar staat niet bij de dolfijnen: de bouwer zegt waar hij moet
      if (kind === 'show' && this.shopFits(x, y, 'tower', turn)) this.alert(say.showWhere(), 25);
      // het station van de safaritrein past wel, maar staat niet tegen een verblijf aan
      if (kind === 'safari' && this.shopFits(x, y, 'tower', turn)) this.alert(say.safariWhere(), 25);
      // het huisje van de kabelbaan past wel, maar staat te dichtbij of te ver van het stuk waar het bij hoort (of de bocht is te scherp)
      // (of er staat nog geen tussenpaal: die moet er eerst komen, en de knop staat alvast klaar)
      if (kind === 'cablecar' && this.shopFits(x, y, 'tower', turn)) {
        if (this.poleFirst()) {
          // (de bouwer zegt het meteen, ook als er net iets anders gezegd is: anders snap je niet waarom het niet past)
          if (this.clock - (this.said.get('say.cable.needpole') ?? -999) > 10) this.sayNow(say.cableNeedPole());
          this.option.ride = PYLON;
          this.refreshTools(true);
        } else this.alert(say.cableWhere(), 25);
      }
      return this.nope(cx, cy);
    }
    if (!this.pay(SHOP_PRICE[kind], cx, cy)) return;
    const open = kind === 'cablecar' ? this.cableOpen({ x, y }) : null;
    // zelf gedraaid met de draaiknop? Dan blijft het zo staan; anders kijkt het vanzelf naar het pad
    // (een marktkraam houdt de stand waarin je hem neerzet, en draait uit zichzelf hooguit een halve slag)
    const made = this.quarter ? this.addShop(x, y, kind, undefined, undefined, undefined, turn, true)
      : this.addShop(x, y, kind, undefined, undefined, undefined, SHOP_DEEP[kind] ? turn : undefined);
    if (kind === 'cablecar') {
      // het tweede huisje: de twee horen nu bij elkaar en de kabel komt ertussen, langs de tussenpalen die er al
      // stonden (die blijven bewaard bij het huisje dat wachtte). Het eerste: de bouwer legt uit
      if (open) {
        made.link = [open.from.x - x, open.from.y - y];
        open.from[open.slot] = [x - open.from.x, y - open.from.y];
      } else if (this.cableHouses().length === 1) this.sayNow(say.cableOne());
      this.syncLifts();
    }
    this.sweepProps();
    sfx('place');
    this.floatAt(icon('sparkle'), cx, cy, 0.8);
    // een huisje dat op zijn maatje wacht: nu komt er eerst een tussenpaal, dus die knop staat meteen aan
    if (kind === 'cablecar' && !open) {
      this.option.ride = PYLON;
      this.fresh.delete(PYLON);
      return this.refreshTools(true);
    }
    // een halte zonder spoor: de bouwer legt één keer uit dat het treintje rails nodig heeft
    if (kind === 'station') {
      this.syncRails(true);
      if (made.noRails && !this.told.has('rails')) {
        this.told.add('rails');
        this.sayNow(say.trainOne());
      }
      // nog geen spoor: de rails staan meteen klaar in de hand (naast de treinhalte bij Attracties)
      if (made.noRails) {
        this.option.ride = RAILS_PICK;
        return this.refreshTools(true);
      }
    }
    // het eerste station van de safaritrein: de bouwer legt uit dat je een spoor voor de jeep kunt vegen, en het
    // spoor staat meteen klaar in de hand (naast het station bij Attracties)
    if (kind === 'safari' && !this.told.has('trail')) {
      this.told.add('trail');
      this.sayNow(say.trailHow());
      this.option.ride = TRAIL_PICK;
      this.fresh.delete(TRAIL_PICK);
      return this.refreshTools(true);
    }
    this.backToHand();
  }

  /**
   * Tik op een kraam: kies wat hij verkoopt. Er passen maar een paar dingen tegelijk in; een keuze te veel vervangt de
   * oudste. Het restaurant heeft zo een kaart, die groeit met zijn niveau (zie restaurantplan.ts): eerst vier dingen uit
   * al het eten en drinken, later meer en ook ijsjes en suikerspinnen, en op het hoogste niveau alles (met een knop die
   * alles in één keer aanzet). In de kop staan zijn sterren, en de knop Groter breidt het uit (zie growRestaurant).
   */
  private shopMenu(shop: ShopObj): void {
    if (shop.kind === 'facepaint') return this.paintMenu(shop);
    const eat = shop.kind === 'restaurant', tier = tierOf(shop.tier);
    const options = [...new Set([...this.products(shop.kind, tier), ...shop.sells])];
    const slots = eat ? menuSlots(tier) : slotsOf(shop.kind), all = eat && TIER[tier].everything && options.length > 1;
    const s = this.view.toScreen(...blockCenter(shop), 1.5);
    const items: ToolOption[] = [
      { id: '__turn', icon: icon('turn'), label: t('shop.turn') },
      // het restaurant: groter worden, met de prijs en een balkje voor de maaltijden die er nog bij moeten
      ...(eat ? this.growOption(shop) : []),
      // de tribune: tik voor een show, en hoe lang het nog duurt tot de volgende
      ...(shop.kind === 'show' ? [{ id: '__show', icon: icon('show'), label: t('show.now') }] : []),
      // het sterrenrestaurant: alles in één keer op de kaart
      ...(all ? [{ id: '__all', icon: icon('check'), label: t('shop.everything'), on: options.every(id => shop.sells.includes(id)) }] : []),
      ...options.map(id => ({ id, icon: this.productIcon(id), label: this.productName(id), on: shop.sells.includes(id) })),
    ];
    const ask = eat ? t(TIER[tier].everything ? 'shop.menu.all' : 'shop.menu', { n: slots }) : t('shop.sells');
    const head = (eat ? `<span class="tier">${tierStars(tier)}</span>` : '') + (options.length ? `<b class="ask">${ask}</b>` : shop.kind === 'show' ? this.showCountdown(shop) : '');
    this.hud.showMenu(s.x, s.y, t(`shop.${shop.kind}`), items, id => {
      if (id === '__turn') {
        // een kwartslag draaien; daarna draait het gebouw niet meer vanzelf. Een marktkraam draait een halve slag:
        // hij is niet vierkant en moet op zijn eigen tegels blijven staan.
        shop.rot = ((shop.rot ?? 0) + (SHOP_DEEP[shop.kind] ? 2 : 1)) % 4;
        shop.manual = true;
        this.view.poseShop(shop.mesh, shop.x, shop.y, shop.kind, undefined, shop.rot, shop.tier);
        sfx('place');
        return this.shopMenu(shop);
      }
      if (id === '__show') return this.showNow(shop);
      if (id === '__grow') return this.growRestaurant(shop);
      if (id === '__all') shop.sells = [...options];
      else if (!shop.sells.includes(id)) shop.sells = [...shop.sells, id].slice(-slots);
      else if (shop.sells.length > 1) shop.sells = shop.sells.filter(k => k !== id);
      shop.vendor?.sold();
      sfx('place');
      this.shopMenu(shop);
    }, head);
  }

  /**
   * De knop Groter in het menu van het restaurant: de prijs van het volgende niveau (grijs zolang het nog niet kan), een
   * staand balkje dat volloopt met de maaltijden die er nog bij moeten, en een sterretje als het nu kan. Op het hoogste
   * niveau is er geen knop meer.
   */
  private growOption(shop: ShopObj): ToolOption[] {
    const tier = tierOf(shop.tier), next = nextTier(tier);
    if (!next) return [];
    const served = shop.served ?? 0, st = upgradeState(tier, served, this.coins);
    return [{
      id: '__grow', icon: icon('grow') + mealBar(mealProgress(tier, served)), label: t('shop.grow'), price: TIER[next].price,
      cant: st.meals > 0 || st.coins > 0, fresh: (!st.meals && !st.coins) || undefined,
    }];
  }

  /**
   * Het restaurant een niveau groter maken (de knop Groter). Zijn er nog niet genoeg gasten geholpen, dan zegt de
   * gastvrouw dat en zweeft er een balkje boven het restaurant. Is er geen plek om te groeien, dan lichten de tegels op
   * die in de weg zitten en zegt de bouwer het. Zijn er te weinig munten, dan zegt de kassier het (zie pay). Anders:
   * betalen, en het restaurant wordt opnieuw opgebouwd op zijn nieuwe plek, met feest.
   */
  private growRestaurant(shop: ShopObj): void {
    const tier = tierOf(shop.tier), next = nextTier(tier);
    if (!next || !this.shops.includes(shop)) return;
    const [cx, cy] = blockCenter(shop), served = shop.served ?? 0;
    if (upgradeState(tier, served, this.coins).meals > 0) {
      this.floatAt(icon('restaurant') + mealBar(mealProgress(tier, served)), cx, cy, 1.9, 'talk meals', 2600);
      sfx('nope', { every: 0.3 });
      this.sayNow(say.restaurantMeals());
      return;
    }
    const plan = this.growPlanFor(shop, next);
    if (!plan.spot) {
      // de tegels die in de weg staan, lichten even op, met een kruisje erboven (wat buiten het raster valt, niet)
      const tiles = plan.blocked.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
      this.view.flash(tiles.map(([x, y]) => tileIndex(x, y)));
      for (const [x, y] of tiles) this.floatAt(icon('cross'), x + 0.5, y + 0.5, 0.4);
      sfx('nope', { every: 0.3 });
      this.sayNow(say.restaurantRoom());
      return;
    }
    if (!this.pay(TIER[next].price, cx, cy)) return;
    this.rebuildRestaurant(shop, next, plan.spot);
  }

  /**
   * Waar het restaurant op niveau `to` kan staan (zie growPlan in restaurantplan.ts). Een tegel is vrij als je er nu ook
   * een gebouw zou mogen neerzetten (zie blockTile), waarbij het restaurant zelf niet meetelt. Grond die nog niet van
   * het park is, telt zwaar: wat je kunt weghalen (een boom, een bankje, een kraam) laat het spel liever zien.
   */
  private growPlanFor(shop: ShopObj, to: Tier): GrowPlan {
    return growPlan(shop.x, shop.y, shop.rot ?? 0, tierOf(shop.tier), to, (tx, ty, [sx, sy]) =>
      this.blockTile(tx, ty, sx, sy, shop) ? 0 : this.grid.inBounds(tx, ty) ? 1 : 20);
  }

  /**
   * Het restaurant is gegroeid: het oude gaat weg en het nieuwe komt op zijn plek, met dezelfde kaart, maaltijden,
   * vuil en stand. Wie erheen liep, in de rij stond of aan tafel zat, gaat door in het nieuwe. Het groen onder de nieuwe
   * tegels gaat weg (net als bij het neerzetten), en er is feest: een wolk met sterretjes, confetti, juichende gasten,
   * en de directeur vertelt wat er nieuw is.
   */
  private rebuildRestaurant(old: ShopObj, tier: Tier, [x, y]: [number, number]): void {
    this.view.scene.remove(old.mesh);
    old.warn?.remove();
    this.shops = this.shops.filter(k => k !== old);
    const was = tierOf(old.tier), made = this.addShop(x, y, 'restaurant', this.grownMenu(old.sells, was, tier), undefined, undefined, old.rot ?? 0, old.manual, undefined, tier);
    made.served = old.served;
    made.dirt = old.dirt;
    this.guests.moveShop(old, made);
    this.sweepProps();
    const [cx, cy] = blockCenter(made), [w, h] = shopTiles(made);
    this.view.poof(cx, cy, 0.9, 1.9);
    for (let k = 0; k < 6; k++)
      setTimeout(() => this.view.burst(cx + (Math.random() - 0.5) * w, cy + (Math.random() - 0.5) * h, 1.3 + Math.random() * 0.5, PARTY.colors[k % PARTY.colors.length], 7), k * 220);
    this.floatAt(tierStars(tier), cx, cy, 2.4, 'stars', 2200);
    sfx('fanfare', { volume: 0.6 });
    sfx('cheer', { volume: 0.4 });
    this.guests.cheerNear(cx, cy, 4.5);
    this.sayNow(say.restaurantGrown(tier));
  }

  /**
   * De kaart van een restaurant dat net gegroeid is: alles wat erop stond blijft staan, en komt er een nieuw soort
   * lekkers bij (vanaf niveau 3 ijsjes, vanaf niveau 4 suikerspinnen), dan staat het eerste daarvan er meteen op als er
   * plek is. Zo zie je meteen wat er nieuw is.
   */
  private grownMenu(sells: string[], from: Tier, to: Tier): string[] {
    const menu = [...sells];
    for (const kind of menuKinds(to)) {
      if (menuKinds(from).includes(kind) || menu.length >= menuSlots(to)) continue;
      const first = productsFor(kind, this.level)[0];
      if (first && !menu.includes(first)) menu.push(first);
    }
    return menu;
  }

  private placeAnimal(x: number, y: number): void {
    const species = this.option.animal as SpeciesId;
    if (!species) return;
    if (!this.canHost(x, y)) return this.nope(x + 0.5, y + 0.5);
    if (!this.pay(SPECIES[species].cost, x + 0.5, y + 0.5)) return;
    const region = this.grid.enclosureAt(x, y)!;
    for (const a of this.animalsIn(region.id)) if (a.species === species) this.react(a, 'good');
    const pal = !this.told.has('pals') && this.animalsIn(region.id).some(other => palsOf(species).includes(other.species));
    const a = this.addAnimal(species, this.option.sex as Sex, x + 0.5, y + 0.5);
    animalSound(a.species, a.young, 1, [a.gx, a.gy]);
    // twee soorten die vriendjes zijn in één verblijf: de verzorger vertelt het één keer
    if (pal) {
      this.told.add('pals');
      this.lines.push(say.pals());
    }
    // bij het eerste dier van een soort: een weetje
    this.tellFact(species, false);
    this.floatAt(a.name, a.gx, a.gy, a.top + 0.2, `word ${sexOf(a) === 'male' ? 'boy' : 'girl'}`);
    // een roofdier en een dier dat bang voor hem is in één verblijf: dat zie en hoor je meteen
    const others = this.animalsIn(region.id).filter(o => o !== a);
    const prey = others.find(o => scares(species, o.species)), hunter = others.find(o => scares(o.species, species));
    if (this.has('safe') && (prey || hunter)) {
      for (const p of prey ? others.filter(o => scares(species, o.species)) : [a]) this.fright(p);
      this.sayNow(say.scared(t, prey ? prey.species : species, prey ? species : hunter!.species));
    } else if (SPACE[species] && spaceNeed([...others, a]) > region.tiles.length) {
      this.floatAt(icon('grow'), a.gx, a.gy, a.top + 0.8);
      this.sayNow(wishLine(t, 'space', species, null, false));
    }
    this.backToHand();
  }

  /** Voer in de bak doen. Lust geen enkel dier in het verblijf het, dan gaat het er niet in. */
  feed(tr: TroughObj, food: FoodId): void {
    const here = this.animalsIn(this.grid.regionOf[tileIndex(tr.x, tr.y)]);
    // in de kinderboerderij lusten de boerderijdieren alles
    const petting = this.petRegions.has(this.grid.regionOf[tileIndex(tr.x, tr.y)]);
    const fans = here.filter(a => SPECIES[a.species].food === food || (petting && PETTABLE.includes(a.species)));
    if (here.length && !fans.length) {
      for (const a of here) {
        a.emote('Sad', 1.8);
        this.react(a, 'bad', true);
      }
      this.sayNow(say.wrongFood(t, here[0].species));
      return this.nope(tr.x + 0.5, tr.y + 0.5, 0.6);
    }
    // bijvullen van een bak die al vol zit met dit voer telt niet mee voor het doel
    const wasFull = tr.food === food && tr.amount >= TROUGH[tr.kind].portions;
    tr.food = food;
    tr.amount = TROUGH[tr.kind].portions;
    this.view.fillTrough(tr.mesh, food, tr.amount);
    sfx('pour');
    this.floatAt(icon(food), tr.x + 0.5, tr.y + 0.5, 0.6);
    if (!fans.length) return;
    if (!wasFull) this.fed++;
    for (const a of fans) {
      a.emote('Happy', 1.2);
      this.react(a, 'good', true);
    }
  }

  /** Opruimen levert een munt op: zo is er altijd een manier om iets te verdienen. */
  private cleanPoop(p: PoopObj): void {
    const region = this.regionAt(p);
    this.view.scene.remove(p.mesh);
    this.poops = this.poops.filter(x => x !== p);
    this.cleaned++;
    sfx('sweep', { every: 0.1 });
    this.floatAt(icon('sparkle'), p.gx, p.gy, 0.2);
    this.earn(1, p.gx, p.gy);
    for (const a of this.animalsIn(region)) this.react(a, 'good');
  }

  cleanLitter(p: PoopObj): void {
    this.view.scene.remove(p.mesh);
    this.litter = this.litter.filter(x => x !== p);
    this.tidied++;
    sfx('sweep', { every: 0.1 });
    this.floatAt(icon('sparkle'), p.gx, p.gy, 0.2);
    this.earn(1, p.gx, p.gy);
  }

  /** Te lang verwaarloosd: de verzorger haalt het dier op en het verblijf gaat even dicht. */
  private takeAway(a: Animal): void {
    const [x, y] = tileXY(a.tile);
    const pen = this.penAt(x, y);
    this.floatAt(icon('smile_bad'), a.gx, a.gy, a.top + 0.25);
    const species = a.species;
    this.removeAnimal(a);
    if (pen) pen.closedUntil = this.clock + PEN_CLOSED_SECONDS;
    this.lines.clear();
    sfx('sad');
    this.sayNow(say.taken(t, species));
    // wie het niet meer bijhoudt, krijgt de tip om hulp aan te nemen
    if (this.has('keeper') && !this.workers.length) this.lines.push(say.tipKeeper());
  }

  /**
   * Een blije jongen en een blij meisje van dezelfde soort krijgen na een poosje een jong.
   * Zijn er al twee jongen, dan is de oudste groot genoeg en verhuist naar een andere dierentuin.
   */
  /** Hoe lang een blij paar van deze soort moet wachten op een jong, en hoe lang het daarna rustig blijft. */
  birthPace(sp: string): [number, number] {
    const level = this.levelDef();
    const asks = !!level?.goals.some(g => goalProgress(g, this.stats) < g.n && (g.type === 'born' || (g.type === 'young' && g.species === sp)));
    return asks ? BIRTH_FOR_GOAL : [BIRTH_SECONDS, BIRTH_REST];
  }

  private checkBirths(): void {
    for (const pen of this.pens) {
      if (pen.closedUntil) continue;
      const here = this.animalsIn(pen.region.id);
      for (const sp of new Set(here.map(a => a.species))) {
        const same = here.filter(a => a.species === sp);
        const mother = same.find(a => a.variant === 'female' && a.happy);
        if (!mother || !same.some(a => a.variant === 'male' && a.happy)) {
          pen.love[sp] = Math.min(pen.love[sp] ?? 0, 0);
          if (pen.love[sp] < 0) pen.love[sp] += 0.4;
          continue;
        }
        pen.love[sp] = (pen.love[sp] ?? 0) + 0.4;
        const [need, rest] = this.birthPace(sp);
        if (pen.love[sp] < need) continue;
        pen.love[sp] = -rest; // even rust voor het volgende jong
        const young = same.filter(a => a.young);
        if (young.length >= 2) {
          // een jong met een zeldzame kleur blijft het langst
          const grown = young.find(y => !y.rare) ?? young[0];
          this.mention(say.grown(grown.name));
          this.earn(2, grown.gx, grown.gy);
          this.removeAnimal(grown);
        }
        // af en toe heeft een jong een heel bijzondere kleur
        const rare = this.level >= 7 && Math.random() < RARE_CHANCE ? pickRare() : null;
        const baby = this.addAnimal(sp, Math.random() < 0.5 ? 'young_m' : 'young_f', mother.gx, mother.gy, undefined, undefined, rare);
        baby.hunger = 0.2;
        if (rare) {
          this.floatAt(icon('rare'), baby.gx, baby.gy, baby.top + 0.8);
          this.mention(this.lineAbout(say.rare(), baby), 60);
        }
        this.born++;
        this.earn(1);
        sfx('born');
        this.floatAt(icon('born'), baby.gx, baby.gy, baby.top + 0.4);
        this.floatAt(baby.name, baby.gx, baby.gy, baby.top + 0.1, `word ${sexOf(baby) === 'male' ? 'boy' : 'girl'}`);
        this.mention(say.born(baby.name));
      }
    }
  }

  // ------------------------------------------------------------ ziek en ontsnapt
  /** Een dier wordt ziek. Een dier dat het al niet naar zijn zin heeft, is eerder aan de beurt. */
  private makeSick(): void {
    const inPens = this.animals.filter(a => !a.sick && !a.escaped && this.grid.enclosureAt(...tileXY(a.tile)));
    if (!inPens.length) return;
    const sad = inPens.filter(a => !a.happy);
    const from = sad.length && Math.random() < 0.6 ? sad : inPens;
    const a = from[Math.floor(Math.random() * from.length)];
    a.fallIll();
    sfx('alarm');
    this.floatAt(icon('sick'), a.gx, a.gy, a.top + 0.25);
    if (!this.celebrating) this.sayNow(this.lineAbout(say.sick(t, a.species), a));
  }

  private heal(a: Animal): void {
    a.heal();
    this.healed++;
    sfx('heal');
    this.floatAt(icon('heart'), a.gx, a.gy, a.top + 0.2);
    this.sayNow(say.healed());
  }

  /**
   * Een dier ontsnapt uit zijn verblijf en loopt buiten rond tot je het terugzet. Elke soort op zijn eigen manier
   * (`ESCAPE_WAY`): springen, klimmen, vliegen, het hek omduwen of erdoor glippen. Achter het verkeerde hek
   * gebeurt het veel vaker; een blij dier achter het goede hek ontsnapt bijna nooit (`escapeChance`).
   * `forGoal`: het level vraagt om een ontsnapt dier, dan ontsnapt er altijd een. Om te proberen (in de console):
   * `only` laat juist dit dier ontsnappen, `how` op deze manier.
   */
  private letEscape(forGoal: boolean, only?: Animal, how?: EscapeWay): void {
    // een zeedier springt nooit uit zijn bak
    const options = (only ? [only] : this.animals).filter(a => !a.sick && !a.escaped && !a.led && ESCAPE_WAY[a.species] && this.grid.enclosureAt(...tileXY(a.tile)))
      // (uit een verblijf met een stroomhek waar stroom op staat komt niemand: zie electric.ts)
      .filter(a => !electricOn(this.grid, this.grid.enclosureAt(...tileXY(a.tile))!));
    const a = pickEscaper(options.map(item => ({ item, chance: escapeChance(item.species, !!item.needsFence, item.happy, item.fenceBroken) })), forGoal);
    if (!a) return;
    const region = this.grid.enclosureAt(...tileXY(a.tile))!;
    // is er een hek kapot, dan loopt het dier gewoon door dat gat naar buiten
    const hole = (e: Edge): boolean => this.wear.get(edgeKey(e)) === WEAR.broken;
    const inside = new Set(region.tiles);
    // wie duwt, duwt het hek altijd echt kapot: dus alleen tegen een hek dat kapot kan (hout, net, glas, het witte
    // hekje). Zit het dier alleen achter steen, poorten of ruiten, dan wringt het zich ergens door in plaats van te duwen
    const breakable = region.tiles.some(i => {
      const [x, y] = tileXY(i);
      return [[0, -1], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        if (!this.grid.inBounds(nx, ny) || inside.has(tileIndex(nx, ny)) || this.grid.enclosureAt(nx, ny) || this.taken(nx, ny)) return false;
        return pushable(this.grid.getEdge(dx ? { o: 'v', x: x + Math.max(0, dx), y } : { o: 'h', x, y: y + Math.max(0, dy) }));
      });
    });
    const wanted = how ?? escapeWay(a.species, !!a.needsFence) ?? 'slip';
    const way: EscapeWay = a.fenceBroken && !how ? 'slip' : wanted === 'push' && !breakable ? 'slip' : wanted;
    let best: { x: number; y: number; d: number; e: Edge; score: number } | null = null;
    for (const i of region.tiles) {
      const [x, y] = tileXY(i);
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        const nx = x + dx, ny = y + dy;
        if (!this.grid.inBounds(nx, ny) || inside.has(tileIndex(nx, ny)) || this.grid.enclosureAt(nx, ny) || this.taken(nx, ny)) continue;
        const e: Edge = dx ? { o: 'v', x: x + Math.max(0, dx), y } : { o: 'h', x, y: y + Math.max(0, dy) };
        const kind = this.grid.getEdge(e);
        if (way === 'push' && !pushable(kind)) continue;
        // het hek dicht bij het dier; wie glipt, kiest liefst een poort
        const likes = (way === 'push' && pushable(kind)) || (way === 'slip' && (kind === 2 || kind === 8));
        const score = Math.hypot(x + 0.5 - a.gx, y + 0.5 - a.gy) + Math.random() * 0.8 - (likes ? 1.5 : 0) - (hole(e) ? 40 : 0);
        if (!best || score < best.score) best = { x: nx, y: ny, d: dx + dy, e, score };
      }
    }
    if (!best) return;
    const { e } = best, mid: [number, number] = e.o === 'h' ? [e.x + 0.5, e.y] : [e.x, e.y + 0.5];
    a.homeTile = a.tile;
    a.fledFence = a.needsFence;
    const hit = a.escape(best.x + 0.5, best.y + 0.5, way, mid, ESCAPE_WARN);
    if (way === 'push' && pushable(this.grid.getEdge(e))) this.pushes.push({ a, e, out: best.d > 0 ? 1 : -1, at: this.clock + hit });
    sfx('alarm');
    animalSound(a.species, a.young, 1, [a.gx, a.gy]);
    // eerst de waarschuwing, terwijl het dier nog onrustig naar het hek kijkt: tik op de melding en je ziet het
    // gebeuren. Is het eruit, dan zegt de verzorger dat het ontsnapt is (zie escapeNews)
    this.floatAt(icon('scared'), a.gx, a.gy, a.top + 0.25);
    this.fleeing.push(a);
    if (!this.celebrating) this.sayNow(this.lineAbout(say.escaping(t, a.species), a));
  }

  /** De dieren die nu aan het ontsnappen zijn: is er een buiten, dan zegt de verzorger het (zie escapeNews). */
  private fleeing: Animal[] = [];

  /**
   * Een dier is over of door het hek: nu pas zegt de verzorger dat het ontsnapt is en wat je moet doen (de waarschuwing
   * kwam al voordat het ontsnapte, zie letEscape). Heb je het intussen opgepakt of teruggezet, dan hoeft dat niet.
   */
  private escapeNews(): void {
    const out = this.fleeing.filter(a => !a.bolting || !this.animals.includes(a));
    if (!out.length) return;
    this.fleeing = this.fleeing.filter(a => !out.includes(a));
    for (const a of out) {
      if (!this.animals.includes(a) || !a.escaped || this.moving === a) continue;
      this.floatAt(icon('catch'), a.gx, a.gy, a.top + 0.25);
      if (this.celebrating) continue;
      this.sayNow(this.lineAbout(say.escaped(t, a.species, a.fledFence), a));
      this.callForHelp('name.help.2');
    }
  }

  /**
   * Het sterke dier duwt tegen het hek: dat stuk is kapot, tot de klusser of jij het weer maakt. Een houten hek valt om
   * (de planken kantelen naar buiten); een net scheurt en glas breekt, daar spatten alleen de stukjes weg.
   */
  private knockDown(e: Edge, out: 1 | -1): void {
    const kind = this.grid.getEdge(e), mend = MEND[kind] ?? 'wood';
    this.wear.set(edgeKey(e), WEAR.broken);
    this.syncWear();
    const [x, y] = e.o === 'h' ? [e.x + 0.5, e.y] : [e.x, e.y + 0.5];
    if (mend === 'wood') {
      this.view.topple(e, out, kind === 7);
      this.view.burst(x, y, 0.15, 0xc9b28a, 8);
    } else this.view.burst(x, y, 0.5, mend === 'net' ? 0x3f7f6b : 0xd9f2ff, 10);
    sfx(mend === 'net' ? 'net' : mend === 'glass' ? 'stone' : 'fence', { volume: 1.2, rate: 0.7 });
    this.floatAt(icon('hammer'), x, y, 0.7);
  }

  // ------------------------------------------------------------ de bewaker
  /** Ontsnapte dieren, voor de bewaker. Niet het dier dat de speler vasthoudt of dat nog over het hek gaat. */
  guardJobs(): GuardJob[] {
    return this.animals
      .filter(a => a.escaped && a !== this.moving && !a.bolting && (this.guardRest.get(a) ?? 0) <= this.clock)
      .map(a => ({ animal: a, gx: a.gx, gy: a.gy }));
  }

  /**
   * De bewaker fluit: het dier loopt achter hem aan. Hij brengt het naar zijn eigen verblijf, anders naar het
   * dichtstbijzijnde verblijf met dezelfde soort, anders naar een leeg verblijf.
   */
  guardMeet(job: GuardJob, guard: Worker): Set<number> | null {
    const a = job.animal as Animal;
    if (!this.animals.includes(a) || !a.escaped) return null;
    const room = (region: Region): Set<number> =>
      new Set(region.tiles.filter(i => {
        const [x, y] = tileXY(i);
        return this.canHost(x, y, a) && this.walkable(i);
      }));
    const far = (pen: Pen): number => Math.hypot(pen.cx - a.gx, pen.cy - a.gy);
    const others = (pen: Pen): Animal[] => this.animalsIn(pen.region.id).filter(b => b !== a);
    const own = (pen: Pen): boolean => others(pen).some(b => b.species === a.species);
    const home = a.homeTile >= 0 ? this.penAt(...tileXY(a.homeTile)) : undefined;
    const same = this.pens.filter(own).sort((p, q) => far(p) - far(q));
    const empty = this.pens.filter(pen => !others(pen).length).sort((p, q) => far(p) - far(q));
    // het eigen verblijf, zolang daar intussen geen andere soort is komen wonen
    const homes = home && (own(home) || !others(home).length) ? [home] : [];
    for (const pen of [...homes, ...same, ...empty]) {
      const tiles = room(pen.region);
      if (!tiles.size) continue;
      const back = 0.35 + a.info.length * MODEL_SCALE * 0.5;
      a.heel(() => (guard.leads(a) ? guard.leadPoint(back) : null));
      sfx('chime', { volume: 0.4, rate: 1.4 });
      this.floatAt(icon('guard'), guard.gx, guard.gy, guard.height + 0.3);
      return tiles;
    }
    return null;
  }

  guardDone(job: GuardJob, guard: Worker, force: boolean): boolean {
    const a = job.animal as Animal;
    if (!this.animals.includes(a) || !a.escaped) return true;
    const [x, y] = tileXY(a.tile);
    const home = !!this.grid.enclosureAt(x, y) && this.canHost(x, y, a);
    if (!home && !force) return false;
    if (!home) {
      // het dier bleef hangen: dan zet de bewaker het bij zich neer, als het daar mag
      const [gx, gy] = tileXY(guard.tile);
      if (!this.canHost(gx, gy, a)) return true;
      a.moveTo(guard.gx, guard.gy);
    }
    a.settle();
    this.caught++;
    sfx('place');
    this.floatAt(icon('heart'), a.gx, a.gy, a.top + 0.2);
    this.mention(say.guardBack(), 60);
    return true;
  }

  guardLet(job: GuardJob, noGate: boolean): void {
    const a = job.animal as Animal;
    this.guardRest.set(a, this.clock + 20);
    if (noGate) this.noGate(a.gx, a.gy, 'guard');
  }

  private events(dt: number): void {
    if (this.has('sick')) {
      // vraagt het level erom, dan hoef je er niet lang op te wachten
      if (this.goalOpen('healed')) this.sickIn = Math.min(this.sickIn, SICK_FOR_GOAL[1]);
      this.sickIn -= dt;
      if (this.sickIn <= 0) {
        this.sickIn = between(this.goalOpen('healed') ? SICK_FOR_GOAL : SICK_EVERY);
        if (!this.animals.some(a => a.sick)) this.makeSick();
      }
    }
    if (this.has('escape')) {
      // vraagt het level erom, of staat er een dier achter het verkeerde hek, dan hoef je er niet lang op te wachten
      // een kapot hek of een dier dat niet blij is (bijvoorbeeld in een te klein verblijf) maakt het ook eerder
      const goal = this.goalOpen('caught');
      const can = this.animals.filter(a => !a.escaped && !a.sick && ESCAPE_WAY[a.species]);
      const broken = can.some(a => a.fenceBroken);
      const wrong = can.some(a => a.needsFence);
      const sad = can.some(a => !a.happy);
      const pace = goal ? ESCAPE_FOR_GOAL : broken ? ESCAPE_BROKEN : wrong ? ESCAPE_WRONG : sad ? ESCAPE_SAD : ESCAPE_EVERY;
      this.escapeIn = Math.min(this.escapeIn, pace[1]);
      this.escapeIn -= dt;
      if (this.escapeIn <= 0) {
        this.escapeIn = between(pace);
        if (!this.animals.some(a => a.escaped)) this.letEscape(goal);
      }
    }
    // een sterk dier dat het hek omduwt: het hek valt pas om als het dier ertegenaan duwt
    if (this.pushes.length) {
      for (const p of this.pushes) if (this.clock >= p.at && p.a.escaped && p.a.bolting && pushable(this.grid.getEdge(p.e))) this.knockDown(p.e, p.out);
      this.pushes = this.pushes.filter(p => this.clock < p.at);
    }
    if (this.fleeing.length) this.escapeNews();
    // Dinoland: brullen, schrikken, paniek en het stroomhek
    this.dinos.update(dt);
    // het oor van de speler: het midden van het beeld. Ingezoomd hoor je alleen wat daar vlakbij is, maar wel goed;
    // uitgezoomd hoor je meer tegelijk, maar doffer en verder weg
    const [earX, earY, zoom, rx, ry] = this.view.hearing();
    const far = Math.max(0, Math.min(1, (zoom - 9) / 26));
    listen(earX, earY, zoom * 0.7, far, rx, ry);
    // een dier met een glimmende vacht fonkelt af en toe
    for (const a of this.animals) if (a.rare === 'shiny' && !a.sleeping && Math.random() < dt * 0.3) this.floatAt(icon('sparkle'), a.gx + (Math.random() - 0.5) * 0.5, a.gy, a.top * (0.5 + Math.random() * 0.5));
    // af en toe laat een dier zich horen: een dier dat in beeld is. Kijk je van dichtbij, dan hoor je ze vaker
    this.chatterIn -= dt;
    if (this.chatterIn <= 0) {
      const awake = this.animals.filter(a => !a.sleeping && heard(a.gx, a.gy) > 0.1);
      const a = awake[Math.floor(Math.random() * awake.length)];
      this.chatterIn = (a ? 3.5 + 5 * far : 6) + Math.random() * (4 + 6 * far);
      if (a) animalSound(a.species, a.young, 0.65 - 0.2 * far, [a.gx, a.gy]);
      if (a) {
        this.loud = a;
        this.loudAt = this.clock;
      }
    }
    // gasten: geroezemoes van de gasten die in beeld zijn (hoe meer, hoe drukker het klinkt), en af en toe een lachje
    const crowd = this.guests.guests.length;
    let near = 0;
    for (const guest of this.guests.guests) near += heard(guest.gx, guest.gy);
    layer('crowd.small', near > 0.3 ? Math.min(1, near / 6) * (near > 12 ? 0.3 : 0.6) : 0);
    layer('crowd.big', near > 8 ? Math.min(1, (near - 8) / 12) * 0.55 : 0);
    if (this.has('wear')) {
      this.wearIn -= dt;
      if (this.wearIn <= 0) {
        this.wearIn = wearGap();
        this.wearFence();
      }
    }
    // uit een gebarsten bak druppelt water, tot het glas gelijmd is
    if (this.leaks.length && (this.leakIn -= dt) <= 0) {
      this.leakIn = WEAR.leak;
      for (const [gx, gy] of this.leaks) this.view.splash(gx, gy);
    }
    this.shuffleIn -= dt;
    if (this.shuffleIn <= 0) {
      this.shuffleIn = 60 + Math.random() * 40;
      reshuffle(Math.random() < 0.5 ? 'crowd.small' : 'crowd.big');
    }
    this.specialGuests(dt, crowd);
    this.babbleIn -= dt;
    if (this.babbleIn <= 0) {
      this.babbleIn = 5 + Math.random() * 9;
      // kinderen hoor je het vaakst
      // een kinderstem of een praatje van een gast die in beeld is
      const talker = this.guests.guests[Math.floor(Math.random() * crowd)];
      if (talker && Math.random() < Math.min(1, crowd / 10)) sfx(talker.child ? 'guest.kid' : 'guest.chat', { volume: 0.4, every: 2, at: [talker.gx, talker.gy] });
    }
  }

  /**
   * Het plaatje van een wens, met klein het plaatje van de hoofdknop waar je vindt wat het dier wil: Hand (tik op het
   * dier, voor de dokter), Actie (vegen, timmeren, de slang), Grond, Hek, Dier, Voerbak, Slaapplek, Speelgoed,
   * Verzorging of Natuur. Is het plaatje van de wens zelf al dat van de knop (het hek, de bal), dan staat het er niet
   * nog een keer bij.
   */
  private wishIcon(a: Animal, wish: WishId): string {
    const info = SPECIES[a.species];
    // de knop Actie heeft de veger als plaatje zolang hij alleen kan vegen, en daarna het plaatje van alle acties
    const act: IconId = this.actionOptions().length > 1 ? 'action' : 'broom';
    switch (wish) {
      // ziek: tik met de hand op het dier en kies de dokter
      case 'health': return icon('sick') + fromKnop('hand');
      // een muur, net of glas staat bij Hek; een kapot hek maak je met de hamer van Actie
      case 'enclosure': return a.needsFence ? icon(NEED_ICON[a.needsFence]) + fromKnop('fence') : a.fenceBroken ? icon('hammer') + fromKnop(act) : icon('fence');
      // bij het voer staat klein het plaatje van de knop Voerbak: daar zet je het neer
      case 'food': return icon(info.food) + `<i class="from">${icon('trough_empty')}</i>`;
      // bij de slaapplek staat klein het plaatje van de knop Slaapplek: een slaapboom lijkt anders op een boom van Natuur
      // te weinig plekjes om te slapen: erbij staat hoeveel slaapplekken er nog bij moeten (zie beds.ts)
      case 'bed': return icon(info.bed) + (info.bed === 'shed' ? '' : `<i class="from">${icon('shed')}</i>`) + (a.bedFull || a.bedShort > 1 ? `<i class="count">+${a.bedShort}</i>` : '');
      // het liefste ding uit zijn lijstje dat er nog niet staat; moeten er meer bij, dan staat erbij hoeveel
      case 'fun': return toyIcon(a.funAsk ?? TOY_LIKES[a.species][0] ?? 'ball') + (a.funShort > 1 ? `<i class="count">+${a.funShort}</i>` : '');
      case 'climate': return toyIcon(CLIMATE[a.species] ?? 'lamp');
      // een waterfilter: die staat bij Verzorging, net als de lamp en het ijsblok
      case 'water': return toyIcon('filter');
      // te weinig bomen, planten of stenen: erbij staat hoeveel er nog bij moeten; te veel: hoeveel eraf
      case 'wild': {
        const ask = a.wildAsk;
        return (ask ? propAskIcon(ask.prop) : wildIcon('plant')) + (ask ? `<i class="count">${ask.more ? '+' : '−'}${ask.by}</i>` : '');
      }
      // meer ruimte: het verblijf groter maken met Hek
      case 'space': return icon('grow') + fromKnop('fence');
      case 'terrain': return icon(a.missing ?? info.terrain) + fromKnop('terrain');
      // bij een groepsdier staat erbij hoeveel er nog bij moeten
      case 'friend': return speciesIcon(a.species) + fromKnop('paw') + (a.lonely > 1 ? `<i class="count">+${a.lonely}</i>` : icon('plus', 'badge'));
      // een zeedier in vies water: een vieze druppel; anders de poep
      // een vies dier: zijn kop vol moddervlekken, met stanklijntjes en vliegjes; klein erbij de slang, want daar was je het mee
      // alles schoonmaken (vegen, het water helder maken, de slang) doe je met Actie
      case 'clean': return (this.murkyFor(a) ? icon('murky') : this.justDusty(a) ? stacked(speciesIcon(a.species), 'dirt') : icon('poop')) + fromKnop(act);
      // bang: de kop van het roofdier, met een uitroepteken
      // bang: geef ze elk een eigen verblijf, met Hek
      case 'safe': return speciesIcon(a.scaredOf ?? 'lion') + icon('scared', 'badge') + fromKnop('fence');
      // het personeel kan er niet in: een poort, die bouw je bij Hek; staat er iets voor de poort, dan een rood kruisje
      case 'gate': return this.gateProblem(this.grid.regionOf[a.tile])?.why === 'blocked' ? icon('gate') + icon('cross', 'badge') : icon('gate') + fromKnop('fence');
    }
  }

  /**
   * Is het dier alleen stoffig (het hok is schoon)? Dan wil het gewassen worden met de slang. Dat maakt het
   * ongelukkig, maar het wordt er nooit voor opgehaald.
   */
  private dustOnly(a: Animal): boolean {
    return a.unmet === 'clean' && this.justDusty(a);
  }

  /** Het hok is schoon, maar het dier zelf is vies. */
  private justDusty(a: Animal): boolean {
    return dusty(a.dust) && !this.murkyFor(a) && this.poopsIn(this.grid.regionOf[a.tile]) <= MAX_POOPS_CLEAN;
  }

  /** Zwemt dit zeedier in vies water? */
  private murkyFor(a: Animal): boolean {
    return AQUATIC.includes(a.species) && murkyWater(this.murkIn(this.grid.regionOf[a.tile]));
  }

  // ------------------------------------------------------------ menu's
  /** Het voer dat de dieren in dit verblijf lusten staat vooraan. */
  private foodOptions(wanted: FoodId[] = []): ToolOption[] {
    const list = this.foodList();
    // altijd dezelfde volgorde, zodat je weet waar elk voer staat; het voer dat de dieren hier lusten is omlijnd
    return list.map(f => ({ id: f, icon: icon(f), label: t(`food.${f}`), on: wanted.includes(f) }));
  }

  private troughMenu(tr: TroughObj): void {
    const s = this.view.toScreen(tr.x + 0.5, tr.y + 0.5, 0.3);
    // in een grote bak of silo passen te veel porties om allemaal te tekenen: dan staat er een getal bij
    const inside = tr.food && tr.amount ? (tr.amount > 4 ? `${icon(tr.food)}<b>${tr.amount}</b>` : icon(tr.food).repeat(tr.amount)) : icon(TROUGH_ICON[tr.kind]);
    const wanted = this.animalsIn(this.grid.regionOf[tileIndex(tr.x, tr.y)]).map(a => SPECIES[a.species].food);
    this.hud.showMenu(s.x, s.y, t('tool.trough'), this.foodOptions(wanted), id => this.feed(tr, id as FoodId), inside);
  }

  /**
   * Speelgoed in het menu van het dier: een vakje voor elk ding dat het in dit verblijf wil. Wat er al staat uit zijn
   * lijstje is groen; daarna, rood, de liefste dingen die er nog niet staan. Zo zie je precies wat er nog bij moet.
   */
  private funChips(a: Animal): string {
    const got = a.funGot.slice(0, a.funNeed);
    const missing = TOY_LIKES[a.species].filter(kind => TOY_FROM[kind] <= this.level && !a.funGot.includes(kind)).slice(0, a.funShort);
    return [...got.map(kind => `<span class="wish ok">${toyIcon(kind)}${meter(1)}</span>`), ...missing.map(kind => `<span class="wish no">${toyIcon(kind)}${meter(0.12)}</span>`)].join('');
  }

  /**
   * Onder de wensen: het hele lijstje met speelgoed dat deze soort leuk vindt (wat je al hebt vrijgespeeld), met een
   * hartje bij het lievelingsding en een vinkje bij wat er al in het verblijf staat. Zo weet je welk dier wat wil.
   */
  private likesRow(a: Animal): string {
    if (!this.has('fun')) return '';
    const liked = TOY_LIKES[a.species].filter(kind => TOY_FROM[kind] <= this.level);
    if (!liked.length) return '';
    return `<span class="likes" title="${t('animal.likes')}">${icon('heart', 'lead')}` +
      liked.map(kind => `<span class="like${a.funGot.includes(kind) ? ' got' : ''}">${icon(kind as IconId)}${a.funGot.includes(kind) ? icon('check', 'tick') : ''}</span>`).join('') + '</span>';
  }

  /**
   * Natuur in het menu van het dier: een vakje voor zijn lievelingsboom, -plant en -steen, elk met een balkje dat
   * laat zien of het er genoeg zijn (geen getallen: hoeveel er nog bij of af moeten, staat in het wolkje boven het dier).
   */
  private wildChips(a: Animal): string {
    const region = this.grid.regions[this.grid.regionOf[a.tile]];
    if (!region) return '';
    const have = this.wildIn(region), want = wildRange(a.species, have.land);
    if (!want || !have.land) return '';
    const favs = wildFav(a.species, this.level);
    return WILD_KINDS.filter(kind => want[kind][0] > 0 || have[kind] > 0 || a.wildAsk?.kind === kind).map(kind => {
      // genoeg: alleen de lieveling telt. Te veel: alles van die soort samen
      const [min, max] = want[kind], mine = have.by[favs[kind]] ?? 0, ok = mine >= min && have[kind] <= max;
      // het balkje: vol als het ruim klopt, goed als het net klopt (op het randje), matig als het bijna klopt
      // (er staat al iets, of er staat er één te veel) en slecht als er niets staat of veel te veel
      const n = have[kind];
      const level = ok ? (mine > min && n < max ? 1 : 0.75) : mine < min ? (mine > 0 ? 0.5 : 0.1) : n - max <= 1 ? 0.5 : 0.1;
      return `<span class="wish wild ${ok ? 'ok' : 'no'}">${propAskIcon(favs[kind])}${meter(level)}</span>`;
    }).join('');
  }

  /**
   * Hoe goed het met deze wens gaat, van 0 tot 1, voor het balkje in het menu van het dier. Honger, een vies
   * verblijf en eenzaamheid lopen geleidelijk op; de rest is in orde of niet.
   */
  private wishLevel(a: Animal, wish: WishId, ok: boolean): number {
    if (wish === 'food') return Math.max(0.05, 1 - a.hunger);
    if (wish === 'friend') return ok ? 1 : Math.max(0.12, 1 - a.lonely / Math.max(1, herdOf(a.species) - 1));
    if (wish === 'clean') {
      const region = this.grid.regionOf[a.tile];
      const poops = this.poops.filter(p => this.grid.regionOf[tileIndex(Math.floor(p.gx), Math.floor(p.gy))] === region).length;
      const water = AQUATIC.includes(a.species) ? 1 - this.murkIn(region) : 1;
      // de vacht: het balkje zakt naarmate het dier stoffiger wordt, zodat je het ziet aankomen
      const fur = 1 - Math.max(0, (a.dust - DUST.shows) / (1 - DUST.shows));
      return Math.max(0.08, Math.min(water, fur, 1 - poops / (MAX_POOPS_CLEAN + 2)));
    }
    return ok ? 1 : 0.12;
  }

  private animalMenu(a: Animal): void {
    // de speler weet nu dat je op een dier kunt tikken: de uitleg hoeft niet meer
    this.told.add('tapAnimal');
    const s = this.view.toScreen(a.gx, a.gy, a.top);
    const wishes = a.checkWishes(this);
    // bovenaan het dier zelf, zoals het nu beweegt, met eronder wat het aan het doen is
    const header =
      // naast het plaatje, klein onder elkaar: jongen of meisje, zeldzaam, en het karakter
      // links ervan een kleine echte foto van deze soort (zie echt.ts): een tik en je ziet het echte dier groot
      '<span class="live">' + (this.real[a.species] ? `<button class="realpeek" type="button" title="${t('animal.real')}"><img alt="" src="${realSrc(this.real[a.species].thumb)}">${icon('photo')}</button>` : '') +
      '<canvas class="portrait3d" width="144" height="144"></canvas><b class="doing"></b><span class="tags">' +
      icon(sexOf(a) === 'male' ? 'boy' : 'girl') +
      (a.rare ? icon('rare') : '') + (a.nature !== 'plain' ? `<span class="wish ok" title="${t(`nature.${a.nature}`)}">${icon(`nature_${a.nature}` as IconId)}</span>` : '') +
      '</span></span>' +
      // de wensen staan in de volgorde van dit dier: wat het vandaag het belangrijkst vindt, staat vooraan
      '<span class="needs">' + a.wishes.filter(k => (k !== 'health' || a.sick) && (k !== 'safe' || !wishes.safe) && (k !== 'fun' || (this.has('fun') && a.funNeed > 0)) && (k !== 'space' || !!SPACE[a.species]) && (k !== 'climate' || (this.has('climate') && !!CLIMATE[a.species])) && (k !== 'water' || (this.wantsWater() && AQUATIC.includes(a.species))) && (k !== 'wild' || (this.has('wild') && !!wildWant(a.species))) && (k !== 'gate' || !wishes.gate)).map(k =>
        // bij de grond staat elk stukje van de mix apart: zo zie je wat er nog bij moet
        k === 'terrain'
          ? [SPECIES[a.species].terrain, ...(ALSO[a.species] ?? [])].map((kind, i) => {
            const ok = i ? !a.lacking.includes(kind) : a.mainOk;
            return `<span class="wish ${ok ? 'ok' : 'no'}">${icon(kind)}${meter(ok ? 1 : 0.12)}</span>`;
          }).join('')
          : k === 'wild' ? this.wildChips(a)
          : k === 'fun' ? this.funChips(a)
          // de poort: een tik en de bouwer zegt wat er mis is (zie explainGate)
          : k === 'gate' ? `<button class="wish no tap gatewish" type="button">${this.wishIcon(a, k)}${meter(0.12)}</button>`
          : `<span class="wish ${wishes[k] ? 'ok' : 'no'}">${this.wishIcon(a, k)}${meter(this.wishLevel(a, k, wishes[k]))}</span>`).join('') + '</span>' +
      this.likesRow(a);
    const opt = (id: string, ic: IconId, key: string): ToolOption => ({ id, icon: icon(ic), label: t(key) });
    const items = [opt('pet', 'pet', 'animal.pet'), opt('fact', 'fact', 'animal.fact'), ...(this.real[a.species] ? [opt('real', 'photo', 'animal.real')] : []), opt('rename', 'nametag', 'animal.rename'), opt('sedate', 'sleep', 'animal.sedate'), opt('move', 'move', 'animal.move'), opt('away', 'empty', 'animal.away')];
    if (a.sick) items.unshift(opt('vet', 'vet', 'animal.vet'));
    animalSound(a.species, a.young, 0.8, [a.gx, a.gy]);
    // het karakter staat achter de naam: 'Bobo (speels)'
    const title = a.nature === 'plain' ? a.name : `${a.name} (${t(`nature.${a.nature}`)})`;
    this.hud.showMenu(s.x, s.y, title, items, id => {
      if (id === 'vet') {
        this.vetGame(a);
      } else if (id === 'fact') {
        this.tellFact(a.species, true);
      } else if (id === 'real') {
        this.showReal(a.species);
      } else if (id === 'pet') {
        a.emote('Happy', 1.4);
        animalSound(a.species, a.young, 1, [a.gx, a.gy]);
        this.floatAt(icon('heart'), a.gx, a.gy, a.top + 0.2);
      } else if (id === 'rename') {
        a.name = this.animalName(a);
        this.floatAt(a.name, a.gx, a.gy, a.top + 0.2, 'word');
      } else if (id === 'sedate') {
        a.sedate(20);
        this.floatAt(icon('sleep'), a.gx, a.gy, a.top + 0.2);
      } else if (id === 'away') {
        this.askAway(a);
      } else {
        this.moving = a;
      }
    }, header, 'animal');
    document.querySelector('#menu .realpeek')?.addEventListener('click', () => {
      this.hud.hideMenu();
      this.showReal(a.species);
    });
    document.querySelector('#menu .gatewish')?.addEventListener('click', () => this.explainGate(a));
    const canvas = document.querySelector<HTMLCanvasElement>('#menu canvas.portrait3d');
    this.live = canvas ? { a, canvas, label: document.querySelector<HTMLElement>('#menu .doing'), was: '', skip: false } : null;
    this.updateLive();
  }

  /** Het dier in het menu: een levend plaatje en wat het nu doet. */
  private live: { a: Animal; canvas: HTMLCanvasElement; label: HTMLElement | null; was: string; skip: boolean } | null = null;

  private updateLive(): void {
    const L = this.live;
    if (!L) return;
    if (!L.canvas.isConnected || !this.hud.menuOpen || !this.animals.includes(L.a)) {
      this.live = null;
      return;
    }
    // om het andere beeldje is vaak genoeg
    L.skip = !L.skip;
    if (L.skip) this.view.portrait(L.a.model.root, L.canvas, Math.max(1.2, L.a.top * 1.45, L.a.info.length * MODEL_SCALE * 1.2));
    const doing = L.a.doing;
    if (doing !== L.was) {
      L.was = doing;
      if (L.label) L.label.textContent = t(`doing.${doing}`);
    }
  }

  /**
   * Een dier laten verhuizen naar een andere dierentuin. Dat kun je niet terugdraaien, dus eerst even
   * vragen. Je krijgt de helft van de prijs terug; voor een jong dat hier geboren is, één munt.
   */
  private askAway(a: Animal): void {
    const s = this.view.toScreen(a.gx, a.gy, a.top);
    const back = a.young ? 1 : refund(SPECIES[a.species].cost);
    const yes: ToolOption = { id: 'yes', icon: icon('check'), label: t('yes'), gain: back || undefined };
    this.hud.showMenu(s.x, s.y, t('animal.away.sure', { name: a.name }), [yes, { id: 'no', icon: icon('cross'), label: t('no') }], answer => {
      if (answer !== 'yes' || !this.animals.includes(a)) return;
      animalSound(a.species, a.young, 1, [a.gx, a.gy]);
      sfx('erase');
      this.floatAt(icon('empty'), a.gx, a.gy, a.top + 0.2);
      if (back) this.earn(back, a.gx, a.gy);
      const name = a.name;
      this.removeAnimal(a);
      this.sayNow(say.moved(name));
    });
  }

  /** De knop 'dier in nood': het beeld schuift naar het dier dat het hardst hulp nodig heeft en dat licht op. */
  private gotoNeed(index: number): void {
    const a = index < NEEDS_SHOWN ? this.needy[index] : undefined;
    if (!a) {
      // de knop onderaan het lijstje: naar een gast die de weg kwijt is
      const guest = this.guests.guests.find(q => q.astray > 0);
      if (!guest) return;
      this.view.flyTo(guest.gx, guest.gy);
      this.pointed = { at: () => (this.guests.guests.includes(guest) ? [guest.gx, guest.gy] : null), until: this.clock + 6 };
      return;
    }
    this.marked = { a, until: this.clock + 8 };
    this.view.flyTo(a.gx, a.gy);
    animalSound(a.species, a.young, 0.8, [a.gx, a.gy]);
  }

  /** Bij een gast zie je hoe het gaat, wat zijn lievelingsdier is en wat hij nu wil. */
  private guestMenu(guest: Guest): void {
    const s = this.view.toScreen(guest.gx, guest.gy, guest.height);
    // een wens met een staand balkje: hoe voller, hoe beter het gaat (honger 0 is een vol balkje)
    const need = (value: number, ic: IconId): string => `<span class="wish ${value > 0.6 ? 'no' : 'ok'}">${icon(ic)}${meter(1 - value)}</span>`;
    // extra zin in iets (een ijsje, een ballon, een ritje): alleen als de gast er nu echt zin in heeft
    const want = (value: number, ic: IconId): string => (value > 0.7 ? need(value, ic) : '');
    // wie is het: een naam en een paar weetjes, bij dezelfde gast steeds dezelfde (zie traits.ts)
    const teacher = this.classTeacher.get(guest), lead = guest.leader as { badge?: string | null } | null;
    const trip = lead?.badge === 'schoolclass', party = guest.badge === 'cake' || lead?.badge === 'cake';
    // een bijzondere gast heeft één vast weetje: de juf of meester, de beroemde gast, een kind op schoolreis, het feestje
    const fixed: [IconId, string] | null = teacher ? ['schoolclass', teacher] : guest.star ? ['star', 'star'] : trip ? ['schoolclass', 'trip'] : party ? ['cake', 'party'] : guest.wheels === 'pram' ? ['pram', 'pram'] : null;
    const card = guestCard(guest.seed, guest.child, document.documentElement.lang, {
      sex: teacher ? (teacher === 'master' ? 'm' : 'f') : guest.sex,
      count: fixed ? 2 : 3,
      skip: teacher || trip ? ['job', 'school', 'today', 'travel'] : guest.star ? ['job'] : party ? ['today'] : [],
      calm: guest.wheels === 'chair',
    });
    const line = (text: string, ic?: IconId): string => `<span class="fact${ic ? ' now' : ''}">${ic ? icon(ic) : ''}${text}</span>`;
    // wat er nu speelt, hooguit twee regels: het lievelingsdier en de hoogste nood
    const urgent = ([[guest.bladder, 'toilet', 'toilet'], [guest.hunger, 'foodstall', 'hungry'], [guest.thirst, 'drinkstall', 'thirsty'], [guest.tired, 'bench', 'tired']] as [number, IconId, string][])
      .filter(n => n[0] > 0.6).sort((a, b) => b[0] - a[0]);
    const now = [
      ...(guest.fav ? [line(t(`guest.fact.${guest.favSeen ? 'favSeen' : 'fav'}`, { animal: t(`species.${guest.fav}.the`) }), 'heart')] : []),
      ...urgent.map(n => line(t(`guest.fact.${n[2]}`), n[1])),
    ].slice(0, 2);
    const facts = `<span class="facts">${now.join('')}${fixed ? line(t(`guest.fact.${fixed[1]}`), fixed[0]) : ''}${card.facts.map(f => line(f)).join('')}</span>`;
    // bovenaan de gast zelf, uitvergroot en bewegend, met eronder wat hij doet; daaronder zijn wensen en zijn weetjes
    const header =
      '<span class="live"><canvas class="portrait3d" width="144" height="144"></canvas><b class="doing"></b></span>' +
      '<span class="needs">' +
      `<span class="wish ${guest.fun >= 0.3 ? 'ok' : 'no'}">${icon(guest.fun >= 0.55 ? 'smile_good' : guest.fun >= 0.3 ? 'smile_ok' : 'smile_bad')}${meter(guest.fun)}</span>` +
      (guest.fav ? `<span class="wish ${guest.favSeen ? 'ok' : 'no'}">${speciesIcon(guest.fav)}${icon('heart', 'badge')}</span>` : '') +
      need(guest.hunger, 'foodstall') + need(guest.thirst, 'drinkstall') + need(guest.bladder, 'toilet') + need(guest.tired, 'bench') +
      want(guest.treat, 'icecream') + want(guest.sweet, 'candy') + want(guest.balloon, 'balloon') + want(guest.gift, 'souvenir') + want(guest.playful, 'slide') + want(guest.hat, 'hats') +
      want(guest.curious, 'fountain') + want(guest.rideWish, 'carousel') + (guest.child && !guest.painted ? want(guest.paintWish, 'facepaint') : '') +
      '</span>' + facts;
    this.hud.showMenu(s.x, s.y, card.name || t('guest.title'), [{ id: 'wave', icon: icon('hand'), label: t('guest.wave') }], () => this.waveTo(guest), header, 'guest');
    const canvas = document.querySelector<HTMLCanvasElement>('#menu canvas.portrait3d');
    this.liveGuest = canvas ? { g: guest, canvas, label: document.querySelector<HTMLElement>('#menu .doing'), was: '', skip: false } : null;
    this.updateLiveGuest();
  }

  /** De gast in het menu: een levend plaatje en wat hij nu doet. */
  private liveGuest: { g: Guest; canvas: HTMLCanvasElement; label: HTMLElement | null; was: string; skip: boolean } | null = null;

  private updateLiveGuest(): void {
    const L = this.liveGuest;
    if (!L) return;
    if (!L.canvas.isConnected || !this.hud.menuOpen || !this.guests.guests.includes(L.g)) {
      this.liveGuest = null;
      return;
    }
    // om het andere beeldje is vaak genoeg
    L.skip = !L.skip;
    if (L.skip) this.view.portrait(L.g.mesh, L.canvas, L.g.child ? 0.95 : 1.15);
    const doing = L.g.doing;
    if (doing !== L.was) {
      L.was = doing;
      if (L.label) L.label.textContent = t(`guest.doing.${doing}`);
    }
  }

  // ------------------------------------------------------------ invoer
  private pxPerTile(): number {
    return innerHeight / this.view.zoom;
  }

  private pick<T extends { gx: number; gy: number }>(items: T[], cx: number, cy: number, height: (i: T) => number, radius: number): T | undefined {
    let best: T | undefined;
    let bestD = Math.max(34, radius * this.pxPerTile());
    for (const item of items) {
      const s = this.view.toScreen(item.gx, item.gy, height(item));
      const d = Math.hypot(s.x - cx, s.y - cy);
      if (d < bestD) [best, bestD] = [item, d];
    }
    return best;
  }

  private pickAnimal(cx: number, cy: number, radius = 0.6): Animal | undefined {
    // (in een boom of in de lucht zit het dier hoger: daar tik je het ook aan)
    return this.pick(this.animals, cx, cy, a => a.top * 0.45 + a.rise, radius);
  }

  /** De vorige tik op een dier (echte tijd), om met nog een tik op dezelfde plek het volgende dier van een stapeltje te kiezen. */
  private lastTap: { x: number; y: number; at: number; a: Animal } | null = null;
  private pileHintAt = -1e9;

  /**
   * Het dier dat je aantikt. Liggen er dieren op of vlak naast elkaar (samen op één bedje), dan eerst het dier dat iets
   * heeft: ziek, ontsnapt of met een wens die niet vervuld is. Tik je nog eens op dezelfde plek, dan het volgende dier
   * van het stapeltje; af en toe zegt een woordje boven de dieren dat dat kan.
   */
  private tapAnimal(cx: number, cy: number): Animal | undefined {
    const px = this.pxPerTile(), reach = Math.max(34, 0.6 * px);
    const near = this.animals
      .map(a => {
        const s = this.view.toScreen(a.gx, a.gy, a.top * 0.45 + a.rise);
        return { a, d: Math.hypot(s.x - cx, s.y - cy) };
      })
      .filter(n => n.d < reach)
      .sort((p, q) => p.d - q.d);
    if (!near.length) return undefined;
    // het stapeltje: de dieren die bijna even dichtbij zijn als het dichtstbijzijnde
    const pile = near.filter(n => n.d - near[0].d < Math.max(18, 0.45 * px)).map(n => n.a);
    const needs = (a: Animal): number => (a.sick ? 2 : a.escaped || !a.happy ? 1 : 0);
    pile.sort((p, q) => needs(q) - needs(p));
    const now = performance.now() / 1000, last = this.lastTap;
    let chosen = pile[0];
    if (pile.length > 1 && last && now - last.at < 8 && Math.hypot(last.x - cx, last.y - cy) < 48 && pile.includes(last.a))
      chosen = pile[(pile.indexOf(last.a) + 1) % pile.length];
    this.lastTap = { x: cx, y: cy, at: now, a: chosen };
    if (pile.length > 1 && now - this.pileHintAt > 90) {
      this.pileHintAt = now;
      this.floatAt(t('animal.pile'), chosen.gx, chosen.gy, chosen.top + 0.7, 'word');
    }
    return chosen;
  }

  private pickLoose(cx: number, cy: number): Animal | undefined {
    return this.pick(this.animals.filter(a => a.escaped), cx, cy, a => a.top * 0.45 + a.rise, 0.8);
  }

  /** Het dier dat je nu aan zijn nekvel vasthoudt (zie scruff.ts en `moving`). */
  private holding: Animal | null = null;

  /**
   * Elk beeldje: het dier dat je terugbrengt of verzet (`moving`) hangt aan zijn nekvel onder je vinger of muis. Zet
   * je het neer, dan doet moveTo de rest. Klik je het weg (of kies je een andere knop), dan valt het terug waar het
   * stond; een ontsnapt dier dat je al oppakte voordat het over het hek was, is dan gewoon weer thuis.
   */
  private carryStep(): void {
    const a = this.moving && this.animals.includes(this.moving) && !this.walk.on ? this.moving : null;
    if (this.holding !== a) {
      const was = this.holding;
      if (was?.carried) {
        was.letGo();
        if (was.escaped && this.grid.enclosureAt(...tileXY(was.tile))) was.settle();
      }
      this.holding = a;
      if (a) {
        a.grab(this.view.viewYaw);
        const bubble = this.bubbles.get(a);
        if (bubble) bubble.hidden = true;
      }
    }
    if (!a || !this.lastHover) return;
    const h = a.hangHeight, at = this.holdAt(this.lastHover[0], this.lastHover[1], h);
    if (at) a.hold(at.gx, at.gy, h);
  }

  /** Kwam het laatste tikje of de laatste beweging van een muis (en niet van een vinger)? Zie holdAt. */
  private pointerMouse = false;

  /**
   * Boven welk punt (in tegels) de hand een dier aan zijn nekvel vasthoudt, op hoogte `h`. Met een muis zit het nekvel
   * precies onder de muis en hangt het dier eronder (zie underCursor). Met een vinger hangt het dier boven de plek onder
   * je vinger, zodat je vinger het niet bedekt en het neerkomt waar je tikt.
   */
  private holdAt(cx: number, cy: number, h: number): { gx: number; gy: number } | null {
    return this.pointerMouse ? this.underCursor(cx, cy, h) : this.aim(cx, cy);
  }

  /**
   * Het punt op hoogte `h` (tegels) dat op het scherm precies onder de vinger of muis (cx, cy) ligt, in tegels: daar
   * houdt de hand het nekvel vast. Het beeld van boven is plat (zonder perspectief), dus een stap over de grond schuift
   * het punt op het scherm overal even ver: twee stapjes zeggen genoeg.
   */
  private underCursor(cx: number, cy: number, h: number): { gx: number; gy: number } | null {
    const g = this.view.groundPoint(cx, cy);
    if (!g) return null;
    const o = this.view.toScreen(g.gx, g.gy, h), ex = this.view.toScreen(g.gx + 1, g.gy, h), ey = this.view.toScreen(g.gx, g.gy + 1, h);
    const ax = ex.x - o.x, ay = ex.y - o.y, bx = ey.x - o.x, by = ey.y - o.y, det = ax * by - ay * bx;
    if (Math.abs(det) < 1e-6) return g;
    const dx = cx - o.x, dy = cy - o.y;
    return { gx: g.gx + (dx * by - dy * bx) / det, gy: g.gy + (ax * dy - ay * dx) / det };
  }

  /**
   * Waar het dier dat je vasthoudt neerkomt als je nu tikt: recht onder het hangende dier (zie holdAt). Mag het daar
   * niet staan maar wel op de tegel onder de muis zelf (je wijst bijvoorbeeld vlak achter een hek), dan daar.
   * Null: allebei buiten het park (dan laat je het dier los en valt het terug waar het stond).
   */
  private dropSpot(cx: number, cy: number, a: Animal): { x: number; y: number } | null {
    const tile = (p: { gx: number; gy: number } | null): { x: number; y: number } | null => {
      const x = p ? Math.floor(p.gx) : -1, y = p ? Math.floor(p.gy) : -1;
      return this.grid.inBounds(x, y) ? { x, y } : null;
    };
    const below = tile(this.holdAt(cx, cy, a.hangHeight)), aimed = tile(this.aim(cx, cy));
    if (below && this.canHost(below.x, below.y, a)) return below;
    if (aimed && this.canHost(aimed.x, aimed.y, a)) return aimed;
    return below ?? aimed;
  }

  private pickPoop(cx: number, cy: number): PoopObj | undefined {
    return this.pick(this.poops, cx, cy, () => 0.08, 0.5);
  }

  private pickLitter(cx: number, cy: number): PoopObj | undefined {
    return this.pick(this.litter, cx, cy, () => 0.05, 0.5);
  }

  /** Onder de muis: het voorbeeld van wat je gaat plaatsen en de cursor die bij de handeling hoort. */
  /**
   * Met speelgoed of natuur in de hand boven een verblijf: boven elk dier daar hangt een smiley die laat zien wat het
   * ervan zou vinden. Ergens anders, of met iets anders in de hand: geen smileys.
   */
  private hoverFaces(gx: number, gy: number): void {
    const mode = this.moving ? '' : this.mode();
    if (mode === 'bed') return this.bedFaces(gx, gy);
    const region = mode === 'toy' || mode === 'care' || mode === 'prop' ? this.grid.enclosureAt(Math.floor(gx), Math.floor(gy)) : null;
    if (!region) return this.showFaces(null);
    const toy = this.toyChoice(), prop = mode === 'prop' ? this.propKind() : null;
    this.showFaces(this.animalsIn(region.id).map(a => ({ a, verdict: prop ? this.propVerdict(a, prop) : this.toyVerdict(a, toy) })).filter(f => !f.a.escaped));
  }

  private hover(cx: number, cy: number, dragging: boolean): void {
    this.view.hideGhost();
    this.lastHover = [cx, cy];
    if (this.staffGhost) this.staffGhost.worker.mesh.visible = false;
    this.hoverPoop = null;
    this.hoverWorn = null;
    this.hoverPen = null;
    this.hoverAt = null;
    const g = this.aim(cx, cy);
    if (!g) return this.showFaces(null);
    this.hoverFaces(g.gx, g.gy);
    const x = Math.floor(g.gx), y = Math.floor(g.gy);
    const inside = this.grid.inBounds(x, y);
    const free = inside && !this.taken(x, y);
    const animalGhost = (key: string, sex: Sex, ok: boolean) =>
      this.view.ghostAnimal(key, () => spawnModel(key).root, x, y, ok, SEX_COLOR[sex]);

    if (this.moving) {
      // het dier zelf hangt aan zijn nekvel onder je vinger of muis (zie carryStep); de tegel waar het neerkomt is
      // groen als het daar mag
      const spot = this.dropSpot(cx, cy, this.moving);
      if (spot) this.view.ghostTile(spot.x, spot.y, this.canHost(spot.x, spot.y, this.moving) ? 0x8fd16a : 0xe0584f);
      return this.hud.setCursor(CUR.grip);
    }
    if (this.lostDrag) {
      // het verdwaalde kind hangt aan je hand (zie lostCarry): het verblijf eronder licht zacht op, zodat je ziet waar
      // je het brengt (of het het goede is, zie je pas als je het loslaat)
      const at = this.holdAt(cx, cy, this.lostDrag.kid.hangHeight);
      this.hoverPen = at ? this.penAt(Math.floor(at.gx), Math.floor(at.gy)) ?? null : null;
      return this.hud.setCursor(CUR.grip);
    }
    switch (this.mode()) {
      case 'terrain': {
        if (this.option.ride === TRAIL_PICK && this.tool === 'rides') {
          // (rood waar het niet kan: in het water, in een bak van glas of waar iets staat)
          if (inside) this.view.ghostTile(x, y, this.grid.trail[tileIndex(x, y)] || this.trailFits(x, y) ? 0xc9793f : 0xe0584f);
          return this.hud.setCursor(CUR[TRAIL_PICK]);
        }
        const terrain = this.groundKind();
        // (rood waar het niet kan: rails in een verblijf, in het water of onder een gebouw)
        if (inside) this.view.ghostTile(x, y, this.groundFor(x, y, terrain) ? TERRAIN_INFO[terrain].colors[0] : 0xe0584f);
        return this.hud.setCursor(CUR[terrain]);
      }
      case 'fence': {
        const kind = FENCE_KIND[this.option.fence];
        // tijdens het slepen van een hok zie je het hele hok als voorbeeld
        if (dragging && this.rect) return this.hud.setCursor(CUR[this.option.fence]);
        const L = dragging ? this.line : null;
        const e = L?.axis
          ? L.axis === 'h' ? { o: 'h' as const, x: Math.floor(g.gx), y: L.fixed } : { o: 'v' as const, x: L.fixed, y: Math.floor(g.gy) }
          : nearestEdge(g.gx, g.gy);
        // (de stroomkast past alleen aan een stuk stroomhek)
        if (e && this.grid.validEdge(e)) this.view.ghostFence(e, kind, kind === ELECTRIC.box ? canHangBox(this.grid, e) : kind === 1 ? this.grid.getEdge(e) === 0 : this.grid.getEdge(e) !== kind && !(kind === 6 && this.windowInTank(e)));
        return this.hud.setCursor(CUR[this.option.fence]);
      }
      case 'trough':
        // boven een voeremmer in een aquarium: een tik opent zijn menu (zie bucketUnder)
        if (this.bucketUnder(cx, cy)) return this.hud.setCursor(CUR.feed);
        if (free && this.tankTiles.has(tileIndex(x, y))) {
          // in het water van een aquarium: het voorbeeld is de voeremmer, aan het glas waar hij komt te hangen
          const rot = this.bucketRot(x, y, this.quarter);
          this.view.ghostTrough(x, y, rot !== null, rot ?? this.quarter, true);
        } else if (free) this.view.ghostTrough(x, y, !!this.grid.enclosureAt(x, y), this.quarter);
        return this.hud.setCursor(inside && this.troughAt(x, y) ? CUR.feed : CUR.trough);
      case 'bed':
        if (free) this.view.ghostBed(x, y, this.option.bed as BedKind, !!this.grid.enclosureAt(x, y) && !this.grid.trail[tileIndex(x, y)], this.quarter);
        return this.hud.setCursor(CUR[this.option.bed]);
      case 'toy':
      case 'care':
        if (free) this.view.ghostToy(x, y, this.toyChoice(), !!this.grid.enclosureAt(x, y) && this.toyOnTrailOk(x, y, this.toyChoice()), this.quarter);
        return this.hud.setCursor(CUR[this.toyChoice()]);
      case 'decor':
        if (POLE_DECOR.includes(this.option.decor as DecorKind)) {
          // een paal hangt boven de dichtstbijzijnde hoek of het midden van de dichtstbijzijnde rand
          const kind = this.option.decor as DecorKind, spot = nearestSpot(g.gx, g.gy);
          if (spot && this.grid.validSpot(spot)) this.view.ghostDecor(spot.x, spot.y, kind, this.poleFits(spot), spot.o, this.poleRot(spot, g.gx, g.gy), 0, this.decorLift({ x: spot.x, y: spot.y, kind, edge: spot.o }));
        } else if (EDGE_DECOR.includes(this.option.decor as DecorKind)) {
          const e = nearestEdge(g.gx, g.gy);
          if (e && this.grid.validEdge(e)) this.view.ghostDecor(e.x, e.y, this.option.decor as DecorKind, this.edgeDecorFits(e), e.o, this.edgeRot(e, this.edgeSide(e, g.gx, g.gy)), this.decorShift({ x: e.x, y: e.y, kind: this.option.decor as DecorKind, edge: e.o }));
        } else if (inside) {
          // iets kleins hangt boven het kwart onder je vinger
          const q = this.decorQuarter(this.option.decor as DecorKind, g.gx, g.gy), [qx, qy] = quarterAt(q);
          this.view.ghostDecor(x + qx - 0.5, y + qy - 0.5, this.option.decor as DecorKind, this.decorFits(x, y, q), undefined, this.quarter);
        }
        return this.hud.setCursor(CUR[this.option.decor]);
      case 'prop': {
        const kind = this.propKind();
        const [sx, sy] = this.propSpot(kind, g.gx, g.gy), n = PROP[kind].size;
        this.view.ghostProp(kind, (sx + n / 2) / 2, (sy + n / 2) / 2, this.quarter, this.propFits(kind, sx, sy));
        return this.hud.setCursor((CUR[`prop.${kind}`] ??= cursor(PROP_ICON[kind])));
      }
      case 'staff': {
        const role = this.option.staff as WorkerRole;
        const ok = inside && !this.grid.enclosureAt(x, y) && !this.taken(x, y) && !isRail(this.grid.terrain[tileIndex(x, y)]);
        if (inside) this.view.ghostTile(x, y, ok ? 0x8fd16a : 0xe0584f);
        // een doorzichtige werker hangt spartelend boven de plek tot je hem neerzet
        if (this.staffGhost && this.staffGhost.role !== role) {
          this.view.scene.remove(this.staffGhost.worker.mesh);
          this.staffGhost = null;
        }
        if (!this.staffGhost) {
          const worker = new Worker(0, 0, role).ghost();
          this.view.scene.add(worker.mesh);
          this.staffGhost = { worker, role, gx: 0, gy: 0, ok };
        }
        this.staffGhost.worker.mesh.visible = inside;
        this.staffGhost.gx = x + 0.5;
        this.staffGhost.gy = y + 0.5;
        this.staffGhost.ok = ok;
        return this.hud.setCursor(CUR.staff);
      }
      case 'shop': {
        const kind = this.shopKind();
        if (onEdge(kind)) {
          const e = this.itemEdge(g.gx, g.gy);
          // het voorbeeld staat al zoals het komt: naar het pad, of anders naar de kant waar je bent; tegen een hek
          // blijft het aan de buitenkant en draait de draaiknop het om (met de rug naar het hek)
          const fenced = e ? this.fencedFace(e) : 0;
          if (e) this.view.ghostShop(e.x, e.y, kind, this.edgeFits(e), { o: e.o, face: fenced || this.faceFor(e, this.edgeSide(e, g.gx, g.gy)) * this.flip, away: this.edgeAway(kind, e, fenced !== 0 && this.flip < 0) });
          return this.hud.setCursor(CUR[this.shopKind()]);
        }
        const [ax, ay, rot] = this.shopPose(g, kind);
        const fits = this.shopFits(ax, ay, kind, rot);
        this.view.ghostShop(ax, ay, kind, fits, undefined, rot);
        // het volgende huisje van de kabelbaan: de kabel als lijn vanaf het laatste punt (het huisje dat wacht of de
        // laatste tussenpaal), groen als hij past en rood als niet
        const open = kind === 'cablecar' ? this.cableOpen({ x: ax, y: ay }) : null;
        if (open) this.view.ghostCable(...open.pts[open.pts.length - 1], ax + 1, ay + 1, fits);
        return this.hud.setCursor(CUR[this.shopKind()]);
      }
      case 'pylon': {
        // een tussenpaal van de kabelbaan: de paal op de tegel onder je vinger, en de kabel als lijn vanaf het laatste punt
        const open = inside ? this.cableOpen({ x, y }, true) : null;
        const fits = !!open && this.pylonFits(x, y) && cableFit(open.pts, cableSpot({ x, y }, true), false, open.before) === 'ok';
        if (inside) this.view.ghostPylon(x, y, fits);
        if (open) this.view.ghostCable(...open.pts[open.pts.length - 1], x + 0.5, y + 0.5, fits);
        return this.hud.setCursor(CUR[PYLON]);
      }
      case 'animal': {
        const sex = this.option.sex as Sex;
        if (inside && this.option.animal) animalGhost(`${this.option.animal}_${sex}`, sex, this.canHost(x, y));
        return this.hud.setCursor(CUR.animal);
      }
      case 'erase': {
        // een tussenpaal van de kabelbaan onder de gum: die licht rood op (zie erasePylon)
        const pylon = this.pylonUnder(cx, cy);
        if (pylon) {
          this.view.ghostPylon(pylon.x, pylon.y, false);
          return this.hud.setCursor(CUR.erase);
        }
        // eerst wat er los op of voor een hek staat (een lamp, een bankje, een bak), dan pas het hek zelf
        const loose = this.eraseLoose(g.gx, g.gy);
        const e = nearestEdge(g.gx, g.gy, 0.3);
        const item = loose?.item, post = loose?.decor;
        if (item) this.view.ghostShop(item.x, item.y, item.kind, false, { o: item.edge!, face: item.face ?? 1, away: item.away });
        else if (post?.edge) this.view.ghostDecor(post.x, post.y, post.kind, false, post.edge, post.rot ?? 0, this.decorShift(post), this.decorLift(post));
        else if (post) {
          const [qx, qy] = quarterAt(post.q);
          this.view.ghostDecor(post.x + qx - 0.5, post.y + qy - 0.5, post.kind, false, undefined, post.rot ?? 0);
        }
        else if (e && this.grid.getEdge(e) !== 0) this.view.ghostFence(e, this.grid.getEdge(e), false);
        else if (inside && this.troughAt(x, y)) this.view.ghostTrough(x, y, false, this.troughAt(x, y)!.rot ?? 0, this.troughAt(x, y)!.kind === 'bucket');
        else if (inside && this.bedAt(x, y)) this.view.ghostBed(x, y, this.bedAt(x, y)!.kind, false, this.bedAt(x, y)!.rot ?? 0);
        else if (inside && this.toyAt(x, y)) this.view.ghostToy(x, y, this.toyAt(x, y)!.kind, false, this.toyAt(x, y)!.rot ?? 0);
        else if (inside && this.decorAt(x, y)) {
          const d = this.decorAt(x, y, g.gx, g.gy)!, [qx, qy] = quarterAt(d.q);
          this.view.ghostDecor(x + qx - 0.5, y + qy - 0.5, d.kind, false, undefined, d.rot ?? 0);
        }
        else if (inside && this.shopAt(x, y)) this.view.ghostShop(this.shopAt(x, y)!.x, this.shopAt(x, y)!.y, this.shopAt(x, y)!.kind, false, undefined, this.shopAt(x, y)!.rot ?? 0);
        else {
          const p = this.propUnder(g.gx, g.gy);
          if (p) this.view.ghostProp(p.kind, ...this.propCenter(p), p.rot, false);
          // anders het spoor (van het treintje of van de jeep) of het pad op deze tegel
          else if (inside && (isRail(this.grid.terrain[tileIndex(x, y)]) || isPath(this.grid.terrain[tileIndex(x, y)]) || this.grid.trail[tileIndex(x, y)])) this.view.ghostTile(x, y, 0xe0584f);
        }
        return this.hud.setCursor(CUR.erase);
      }
      case 'action':
        this.hoverPoop = (this.option.action === 'broom' ? this.pickPoop(cx, cy) : this.option.action === 'picker' ? this.pickLitter(cx, cy) : null) ?? null;
        this.hoverWorn = this.option.action === 'hammer' ? this.wornAt(g.gx, g.gy) : null;
        return this.hud.setCursor(CUR[this.option.action]);
      default:
        if (dragging) return this.hud.setCursor(CUR.grabbing);
        if (this.pickLoose(cx, cy)) return this.hud.setCursor(CUR.catch);
        // alles waar een tik een menu opent, krijgt een ring zolang je erboven hangt: zo zie je dat je erop kunt tikken
        // de poort: een rand om de poort heen (iets breder dan de palen), over de tegels ervoor en erachter (het overzicht van je park)
        if (this.gateTapped(cx, cy)) {
          this.hoverAt = { at: () => [Math.floor(W / 2) - 1, H - 1], w: 3, h: 2 };
          return this.hud.setCursor(CUR.menu);
        }
        const bucket = this.bucketUnder(cx, cy);
        if (bucket) {
          this.hoverAt = { at: () => [bucket.x, bucket.y], w: 1, h: 1 };
          return this.hud.setCursor(CUR.feed);
        }
        const pet = this.pickAnimal(cx, cy);
        if (pet) {
          this.hoverAt = { at: () => [Math.floor(pet.gx), Math.floor(pet.gy)], w: 1, h: 1 };
          return this.hud.setCursor(CUR.pet);
        }
        const person = this.pick(this.workers.filter(w => !w.away), cx, cy, w => w.height * 0.6, 0.4) ?? this.pick(this.guests.guests, cx, cy, q => q.height * 0.6, 0.4);
        if (person) {
          this.hoverAt = { at: () => [Math.floor(person.gx), Math.floor(person.gy)], w: 1, h: 1 };
          return this.hud.setCursor(CUR.menu);
        }
        if (inside && (this.troughAt(x, y) || this.shopAt(x, y))) {
          const stall = this.troughAt(x, y) ? undefined : this.shopAt(x, y);
          const spot: [number, number] = stall ? [stall.x, stall.y] : [x, y];
          const [sw, sh] = stall ? shopTiles(stall) : [1, 1];
          this.hoverAt = { at: () => spot, w: sw, h: sh };
          return this.hud.setCursor(stall ? CUR.menu : CUR.feed);
        }
        if (inside && this.penAt(x, y)) {
          // een tik hier opent het menu van het verblijf: het licht alvast zacht op (niet op speelgoed, daar tik je op)
          if (!this.toyAt(x, y) && !this.bedAt(x, y)) this.hoverPen = this.penAt(x, y) ?? null;
          return this.hud.setCursor(CUR.menu);
        }
        // boven het stuk van een hoog toestel dat boven zijn tegels uitsteekt (het rad, de toren): ook daar kun je tikken
        const tall = inside && (this.toyAt(x, y) || this.decorAt(x, y, g.gx, g.gy)) ? undefined : this.tallShopUnder(cx, cy);
        if (tall) {
          this.hoverAt = { at: () => [tall.x, tall.y], w: shopTiles(tall)[0], h: shopTiles(tall)[1] };
          return this.hud.setCursor(CUR.menu);
        }
        return this.hud.setCursor(CUR.grab);
    }
  }

  /** Eén punt van een tik of sleepbeweging. `along` is de sleeprichting; bij een tik is die er niet. */
  private paint(cx: number, cy: number, along?: 'h' | 'v'): void {
    const g = this.aim(cx, cy);
    if (!g) return;
    const first = !along;
    const x = Math.floor(g.gx), y = Math.floor(g.gy);
    // ook met het hek of de grond in de hand: een tik op grond die te koop is, opent het koopmenu. Een tik vlak
    // buiten de rand is hier al naar de rand geschoven (zie aim): die bouwt gewoon in je eigen park
    if (first && !this.grid.inBounds(x, y)) {
      const side = this.plotAt(g.gx, g.gy);
      if (side) return this.landMenu(side);
    }
    if (this.tool === 'action') {
      // harken en sneeuw rollen
      if (this.park.paint(this.option.action, cx, cy, g, first)) return;
      if (this.option.action === 'broom') {
        // vegen: alles waar je overheen gaat is weg
        const poop = this.pickPoop(cx, cy);
        if (poop) this.cleanPoop(poop);
      } else if (this.option.action === 'picker') {
        // prikken: het afval gaat mee tot je op een afvalbak tikt
        const litter = this.pickLitter(cx, cy);
        if (litter) this.pickUp(litter);
      } else {
        const worn = this.wornAt(g.gx, g.gy);
        if (worn) this.mend(worn);
      }
      return;
    }
    if (this.mode() === 'terrain') {
      // het safarispoor is geen grond maar een laag eroverheen
      if (this.option.ride === TRAIL_PICK && this.tool === 'rides') return this.layTrail(x, y, first);
      const terrain = this.groundKind();
      // geen pad door een kraam heen
      if (PATH_KINDS.includes(terrain) && this.grid.inBounds(x, y) && this.shopAt(x, y)) return;
      // rails over een pad (of een pad over rails) wordt een overweg; rails mogen niet overal liggen
      const lay = this.groundFor(x, y, terrain);
      if (!lay) {
        if (first) this.nope(x + 0.5, y + 0.5);
        // de tunnel hoort in een bak van glas: de bouwer zegt het
        if (first && terrain === 'seatunnel') this.alert(say.tunnelWhere(), 25);
        return;
      }
      if (!this.layGround(x, y, lay[0], lay[1])) return;
      sfx(terrain === 'rails' ? 'fence' : 'paint', { volume: 0.5, every: 0.09 });
      const region = this.grid.enclosureAt(x, y);
      if (region)
        for (const a of this.animalsIn(region.id)) {
          // wat miste het dier, en wat mist het nu? Veel dieren willen een mix: naast hun eigen grond ook een stukje
          // van iets anders (een giraf wil zand met wat droog gras). Groen: dit miste het dier, of zijn grond klopt nu.
          // Rood: nu klopt er iets niet meer wat eerst goed was. Geel: prima, maar het maakt geen verschil.
          const was = a.missing;
          a.checkWishes(this);
          const now = a.missing;
          const wanted = SPECIES[a.species].terrain === terrain || (ALSO[a.species] ?? []).includes(terrain);
          const better = (wanted && was === terrain) || (was !== null && now === null);
          const worse = now !== null && (was === null || (now !== was && !wanted));
          this.react(a, better ? 'good' : worse ? 'bad' : wanted && SPECIES[a.species].terrain === terrain ? 'good' : 'ok');
        }
    } else if (this.tool === 'fence') {
      const e = along ? edgeAlong(g.gx, g.gy, along) : nearestEdge(g.gx, g.gy);
      if (!e || (along && !this.covered(e, g.gx, g.gy))) return;
      const kind = FENCE_KIND[this.option.fence];
      if (kind === 1 && this.grid.getEdge(e) !== 0) return;
      // de stroomkast hangt alleen aan een stroomhek, en een stroomhek eroverheen haalt de kast niet weg
      if (kind === ELECTRIC.box && !canHangBox(this.grid, e)) {
        if (first && this.grid.getEdge(e) !== ELECTRIC.box) {
          this.nope(e.o === 'h' ? e.x + 0.5 : e.x, e.o === 'h' ? e.y : e.y + 0.5);
          this.sayNow(say.boxWhere());
        }
        return;
      }
      if (kind === ELECTRIC.fence && this.grid.getEdge(e) === ELECTRIC.box) return;
      // een aquarium is al helemaal van glas: daar hoeft geen kijkraam in
      if (kind === 6 && this.windowInTank(e)) {
        if (first) this.nope(e.o === 'h' ? e.x + 0.5 : e.x, e.o === 'h' ? e.y : e.y + 0.5);
        return;
      }
      if (this.grid.setEdge(e, kind)) {
        sfx(FENCE_SOUND[kind], { every: 0.08 });
        this.gridChanged();
      }
    } else if (this.tool === 'erase') {
      // een veeg die op het safarispoor begon, haalt alleen spoor weg (geen hek waar je toevallig langs komt); een
      // vinger die alleen wat trilt, is nog geen veeg
      if (!first && this.trailErasing >= 0) {
        if (!this.drag?.moved) return;
        const here = this.grid.inBounds(x, y) ? tileIndex(x, y) : -1;
        let gone = false;
        for (const tile of [this.trailErasing, here]) {
          if (tile < 0 || !this.grid.trail[tile] || this.jeepTaken(...tileXY(tile))) continue;
          this.grid.trail[tile] = 0;
          gone = true;
        }
        if (gone) {
          sfx('erase', { every: 0.08 });
          this.trailChanged();
        }
        return;
      }
      // een veeg die op een pad of het spoor begon, haalt alleen pad en spoor weg (zie groundErasing)
      if (!first && this.groundErasing) {
        if (this.drag?.moved && this.grid.inBounds(x, y) && !this.taken(x, y) && this.eraseGround(x, y)) sfx('erase', { every: 0.08 });
        return;
      }
      // een tik op een tussenpaal van de kabelbaan: alleen die paal gaat weg (als de kabel dan nog klopt)
      const pylon = first ? this.pylonUnder(cx, cy) : undefined;
      if (pylon) return this.erasePylon(pylon);
      // een tik: eerst wat er los op of voor een hek staat (een lamp, een vlag, een bankje, een bak), dan pas het hek
      const loose = first ? this.eraseLoose(g.gx, g.gy) : null;
      if (loose) {
        sfx('erase');
        if (loose.decor) this.removeDecor(loose.decor);
        else if (loose.item) this.removeShop(loose.item);
        return;
      }
      const e = along ? edgeAlong(g.gx, g.gy, along, 0.3) : nearestEdge(g.gx, g.gy, 0.3);
      if (e && this.grid.getEdge(e) !== 0 && (!along || this.covered(e, g.gx, g.gy))) {
        // (de gum op een safaripoort die het spoor zelf maakte: het spoor erdoorheen gaat weg en het hek staat er weer)
        if (this.grid.getEdge(e) === 9 && this.trailWas.has(edgeKey(e))) {
          sfx('erase', { every: 0.08 });
          return this.eraseTrailGate(e);
        }
        // (de gum op een stroomkast haalt alleen de kast weg: het stroomhek blijft staan)
        this.grid.setEdge(e, this.grid.getEdge(e) === ELECTRIC.box ? ELECTRIC.fence : 0);
        sfx('erase', { every: 0.08 });
        return this.gridChanged();
      }
      if (first) {
        const animal = this.pickAnimal(cx, cy, 0.45);
        if (animal) return this.askAway(animal);
      }
      if (!first || !this.grid.inBounds(x, y)) return;
      const tr = this.troughAt(x, y), bed = this.bedAt(x, y), shop = this.shopAt(x, y), toy = this.toyAt(x, y);
      const decor = !shop ? this.decorAt(x, y, g.gx, g.gy) : undefined;
      if (tr || bed || shop || toy || decor) sfx('erase');
      else {
        // niets groots op deze tegel: dan het graspolletje, de steen of de boom onder de gum
        const p = this.propUnder(g.gx, g.gy);
        if (p) {
          sfx('erase');
          this.removeProp(p);
        } else if (this.grid.trail[tileIndex(x, y)]) {
          // het safarispoor (met een veeg haal je er een heel stuk van weg: zie hierboven)
          sfx('erase');
          this.grid.trail[tileIndex(x, y)] = 0;
          this.trailChanged();
        } else if (this.eraseGround(x, y)) sfx('erase');
        return;
      }
      if (decor) return this.removeDecor(decor);
      if (tr) {
        this.view.scene.remove(tr.mesh.group);
        this.troughs = this.troughs.filter(k => k !== tr);
        this.earn(refund(TROUGH[tr.kind].price), x + 0.5, y + 0.5);
        const region = this.grid.enclosureAt(x, y);
        if (region) for (const a of this.animalsIn(region.id)) this.react(a, 'bad');
      } else if (bed) {
        this.view.scene.remove(bed.mesh);
        this.beds = this.beds.filter(k => k !== bed);
      } else if (toy) {
        this.view.scene.remove(toy.mesh);
        this.toys = this.toys.filter(k => k !== toy);
        this.earn(refund(TOY_PRICE[toy.kind] ?? PRICE.toy), x + 0.5, y + 0.5);
      } else if (shop) this.removeShop(shop);
    }
  }

  /**
   * Wat de gum als eerste weghaalt bij een tik: het losse ding dat het dichtst bij je vinger staat. Dat is een paal of
   * bord op een rand of hoek, iets kleins in een kwart van een tegel, of een bankje, bloembak of afvalbak. Staat er
   * zoiets binnen bereik, dan gaat dat eerst weg en het hek erachter pas bij de volgende tik.
   */
  private eraseLoose(gx: number, gy: number): { decor?: DecorObj; item?: ShopObj } | null {
    let decor: DecorObj | undefined, item: ShopObj | undefined, best = ERASE_REACH;
    for (const d of this.decors) {
      // iets groots midden op een tegel komt pas daarna (met de tegel zelf)
      if (!d.edge && d.q === undefined) continue;
      const [x, y] = this.decorPos(d), dist = Math.hypot(x - gx, y - gy);
      if (dist < best) [decor, item, best] = [d, undefined, dist];
    }
    for (const sh of this.shops) {
      if (!sh.edge) continue;
      const [x, y] = edgePose(sh), dist = Math.hypot(x - gx, y - gy);
      if (dist < best) [decor, item, best] = [undefined, sh, dist];
    }
    return decor ? { decor } : item ? { item } : null;
  }

  /** Een versiering weghalen: je krijgt de helft van de prijs terug. */
  private removeDecor(decor: DecorObj): void {
    this.view.scene.remove(decor.mesh);
    this.decors = this.decors.filter(k => k !== decor);
    this.syncStrings();
    // de vijvers ernaast krijgen hun ronde rand terug
    if (decor.kind === 'pond') this.syncPonds();
    this.earn(refund(DECOR[decor.kind].price), ...this.decorPos(decor));
  }

  /**
   * Een winkel, attractie, bankje of bak weghalen: je krijgt de helft van de prijs terug. Bij een groter restaurant
   * ook de helft van wat het uitbreiden kostte (zie tierWorth).
   */
  private removeShop(shop: ShopObj): void {
    this.view.scene.remove(shop.mesh);
    shop.warn?.remove();
    shop.railWarn?.remove();
    shop.show?.badge?.remove();
    this.shops = this.shops.filter(k => k !== shop);
    this.earn(refund(SHOP_PRICE[shop.kind] + (shop.kind === 'restaurant' ? tierWorth(tierOf(shop.tier)) : 0)), ...shopCenter(shop));
    // een huisje van de kabelbaan weg: de kabel gaat ook weg met zijn tussenpalen, en wie erin zat, stapt uit
    if (shop.kind === 'cablecar') this.cableGone(shop);
    // een treinhalte weg: de trein zoekt een nieuwe route, of rijdt niet meer
    if (shop.kind === 'station') this.syncRails(true);
  }

  /** Het hok dat je aan het slepen bent (in tegels, van hoek tot en met hoek) en de tegels daarvan. */
  private rect: { x0: number; y0: number; x1: number; y1: number } | null = null;
  private rectTiles: number[] = [];

  /** De randen rondom het blok tegels van (x0, y0) tot en met (x1, y1). */
  private boxEdges(b: { x0: number; y0: number; x1: number; y1: number }): Edge[] {
    const edges: Edge[] = [];
    for (let x = b.x0; x <= b.x1; x++) edges.push({ o: 'h', x, y: b.y0 }, { o: 'h', x, y: b.y1 + 1 });
    for (let y = b.y0; y <= b.y1; y++) edges.push({ o: 'v', x: b.x0, y }, { o: 'v', x: b.x1 + 1, y });
    return edges;
  }

  /**
   * Een hok slepen: van de tegel waar je begint tot de tegel onder je vinger. Je ziet het hok als voorbeeld; de
   * hekken komen er pas te staan als je loslaat. Een poort, kijkruit of poortje zet je los neer, met een tik.
   */
  private fenceDrag(cx: number, cy: number): void {
    const g = this.aim(cx, cy), L = this.line;
    if (!g || !L) return;
    const kind = FENCE_KIND[this.option.fence];
    if (kind === 2 || kind === 6 || kind === 8 || kind === 9 || kind === ELECTRIC.box) return;
    // met losse hekken sleep je geen hok
    if (this.option.fenceMode !== 'box') return;
    const land = this.grid.land;
    const tx = (v: number): number => Math.max(land.x0, Math.min(land.x1 - 1, Math.floor(v)));
    const ty = (v: number): number => Math.max(land.y0, Math.min(land.y1 - 1, Math.floor(v)));
    const ax = tx(L.gx0), ay = ty(L.gy0), bx = tx(g.gx), by = ty(g.gy);
    // nog op dezelfde tegel: dat is geen hok maar een tik
    if (ax === bx && ay === by) return this.clearRect();
    const box = { x0: Math.min(ax, bx), y0: Math.min(ay, by), x1: Math.max(ax, bx), y1: Math.max(ay, by) };
    const was = this.rect;
    if (was && was.x0 === box.x0 && was.y0 === box.y0 && was.x1 === box.x1 && was.y1 === box.y1) return;
    this.rect = box;
    this.rectTiles = [];
    for (let y = box.y0; y <= box.y1; y++) for (let x = box.x0; x <= box.x1; x++) this.rectTiles.push(tileIndex(x, y));
    this.view.ghostRun(this.boxEdges(box), kind, true);
    sfx('tap', { volume: 0.3, every: 0.07 });
  }

  /** Hoort deze rand bij een aquarium (een bak van glas, of het staat er al glas)? Daar hoeft geen kijkraam in. */
  private windowInTank(e: Edge): boolean {
    if (this.grid.getEdge(e) === 5) return true;
    for (const [x, y] of e.o === 'h' ? [[e.x, e.y - 1], [e.x, e.y]] : [[e.x - 1, e.y], [e.x, e.y]]) {
      const region = this.grid.inBounds(x, y) ? this.grid.enclosureAt(x, y) : null;
      if (region && this.grid.penKind(region) === 5) return true;
    }
    return false;
  }

  /** Staat de knop Hek op losse hekken, en is het een gewoon hek (geen poort of kijkruit, die zet je met een tik)? */
  private looseFence(): boolean {
    const kind = FENCE_KIND[this.option.fence];
    return this.option.fenceMode === 'loose' && kind !== 2 && kind !== 6 && kind !== 8 && kind !== ELECTRIC.box;
  }

  private clearRect(): void {
    this.rect = null;
    this.rectTiles = [];
    this.view.ghostRun([], FENCE_KIND[this.option.fence], true);
  }

  /** Losgelaten: nu komen de hekken rondom het gesleepte hok te staan. Een houten hek laat staan wat er al stond. */
  private buildRect(box: { x0: number; y0: number; x1: number; y1: number }): void {
    const kind = FENCE_KIND[this.option.fence];
    let changed = false;
    for (const e of this.boxEdges(box)) {
      if (kind === 1 && this.grid.getEdge(e) !== 0) continue;
      // (een stroomhek over het oude hek heen laat de stroomkast hangen)
      if (kind === ELECTRIC.fence && this.grid.getEdge(e) === ELECTRIC.box) continue;
      if (this.grid.setEdge(e, kind)) changed = true;
    }
    if (!changed) return;
    sfx(FENCE_SOUND[kind]);
    this.gridChanged();
  }

  /**
   * Heeft deze sleepbeweging al een flink stuk van de rand afgelegd? Zo komt er geen los stukje hek bij
   * als je net iets te ver doorsleept over een hoek.
   */
  private covered(e: Edge, gx: number, gy: number): boolean {
    const at = e.o === 'h' ? gx - e.x : gy - e.y;
    const key = edgeKey(e);
    const span = this.stroke.get(key) ?? { lo: at, hi: at };
    span.lo = Math.min(span.lo, at);
    span.hi = Math.max(span.hi, at);
    this.stroke.set(key, span);
    return span.hi - span.lo >= 0.3;
  }

  /** Een stukje sleepbeweging, in kleine stapjes zodat een snelle veeg geen tegels overslaat. */
  private paintStroke(x0: number, y0: number, x1: number, y1: number): void {
    const a = this.view.groundPoint(x0, y0), b = this.view.groundPoint(x1, y1);
    if (!a || !b) return;
    const along = Math.abs(b.gx - a.gx) >= Math.abs(b.gy - a.gy) ? 'h' : 'v';
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (this.pxPerTile() * 0.2)));
    for (let i = 1; i <= steps; i++) this.paint(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, along);
  }

  private tap(cx: number, cy: number): void {
    if (this.gongTapped(cx, cy)) return;
    // een tik op de poort: het overzicht van je park
    if (this.tool === 'hand' && !this.moving && this.gateTapped(cx, cy)) return this.openPark();
    const g = this.aim(cx, cy);
    const x = g ? Math.floor(g.gx) : -1, y = g ? Math.floor(g.gy) : -1;
    const inside = this.grid.inBounds(x, y);

    // een tik op het stuk van een hoog toestel dat tot boven de rand van het park uitsteekt (het rad achteraan)
    const over = !inside && this.tool === 'hand' && !this.moving ? this.tallShopUnder(cx, cy) : undefined;
    if (over) return this.shopMenu(over);
    // een tik op grond die te koop is: het koopmenu
    if (!inside && g && !this.moving) {
      const side = this.plotAt(g.gx, g.gy);
      if (side) return this.landMenu(side);
    }
    if (this.moving) {
      const a = this.moving;
      // het dier hangt aan zijn nekvel onder je vinger: het komt recht onder zich neer (zie dropSpot)
      const spot = this.dropSpot(cx, cy, a);
      if (!spot) {
        this.moving = null;
        return;
      }
      if (!this.canHost(spot.x, spot.y, a)) return this.nope(spot.x + 0.5, spot.y + 0.5);
      const wasLoose = a.escaped;
      a.moveTo(spot.x + 0.5, spot.y + 0.5);
      this.moving = null;
      sfx('place');
      this.floatAt(icon('sparkle'), a.gx, a.gy, 0.5);
      if (wasLoose) {
        this.caught++;
        a.emote('Happy', 1.4);
        this.floatAt(icon('heart'), a.gx, a.gy, a.top + 0.2);
        this.sayNow(say.caught());
      }
      return;
    }

    // een ontsnapt dier pak je met één tik op, welke knop er ook aan staat
    const loose = this.pickLoose(cx, cy);
    if (loose) {
      this.moving = loose;
      animalSound(loose.species, loose.young, 1, [loose.gx, loose.gy]);
      return this.floatAt(icon('catch'), loose.gx, loose.gy, loose.top + 0.2);
    }
    // vegen, afval prikken en hekken timmeren kan alleen met de actieknop. Een tik met iets anders (of met het
    // verkeerde gereedschap) kiest alvast het goede en wijst de knop aan
    const litter = this.pickLitter(cx, cy);
    const mess = this.pickPoop(cx, cy);
    const worn = g ? this.wornAt(g.gx, g.gy) : null;
    const item = g ? this.shops.find(sh => sh.edge && Math.hypot(edgePose(sh)[0] - g.gx, edgePose(sh)[1] - g.gy) < 0.38) : undefined;
    const grimy = inside ? this.shopAt(x, y) : undefined;
    const tank = inside ? this.tankAt(x, y) : undefined;
    // de klas zoekt een dier: een tik op een verblijf met dieren is het antwoord
    if (this.guideAsk && g && this.guideTap(g.gx, g.gy)) return;
    // de grote lamp bij de ingang, een hoop blaadjes of een sneeuwbal
    if ((this.tool === 'hand' || this.tool === 'action') && this.park.tap(cx, cy, g, this.tool === 'hand')) return;
    if (this.tool === 'action') {
      // wat je geprikt hebt gaat met een tik in de afvalbak
      if (item?.kind === 'bin' && this.carry) return this.dump(item);
      // een vieze kraam poets je met de veger: een spelletje (zie cleanGame)
      if (grimy && (grimy.dirt ?? 0) >= 1) return this.option.action === 'broom' ? this.cleanGame(grimy) : this.pointTo('broom', x + 0.5, y + 0.5);
      // een bak met troebel water ook: een tik met de veger en het water is weer helder
      if (tank && g && !mess && tank.murk > 0.05) {
        if (this.option.action === 'broom') return this.cleanTank(tank, true);
        if (murkyWater(tank.murk)) return this.pointTo('broom', g.gx, g.gy);
      }
      if (mess) this.pointTo('broom', mess.gx, mess.gy);
      else if (litter) this.pointTo('picker', litter.gx, litter.gy);
      else if (worn && g) this.pointTo('hammer', g.gx, g.gy);
      return;
    }
    // de voeremmer hangt hoog aan het glas van een aquarium: een tik op de emmer zelf opent zijn menu
    const bucket = this.tool === 'hand' || this.tool === 'trough' ? this.bucketUnder(cx, cy) : undefined;
    if (bucket) return this.troughMenu(bucket);
    if (!this.pickAnimal(cx, cy, 0.35)) {
      if (litter && this.tool === 'hand') return this.pointTo('picker', litter.gx, litter.gy);
      if (mess) return this.pointTo('broom', mess.gx, mess.gy);
      if (tank && this.tool === 'hand' && murkyWater(tank.murk) && g) return this.pointTo('broom', g.gx, g.gy);
    }
    if (this.tool === 'hand' && g) {
      // een tik op een bankje, bloembak of afvalbak draait het om (ook als er iemand op zit)
      // een tik op een bankje, bloembak of afvalbak draait het niet meer om: het veert alleen even op
      if (item && !this.pickAnimal(cx, cy, 0.3)) {
        if (item.kind === 'bin' && this.carry) return this.dump(item);
        sfx('tap');
        return this.pulse(item.mesh, 0.1);
      }
      // een paal of bord op een rand: aantikken laat het bewegen
      const post = this.decors.find(d => d.edge && Math.hypot(this.decorPos(d)[0] - g.gx, this.decorPos(d)[1] - g.gy) < 0.38);
      if (post && !this.pickAnimal(cx, cy, 0.3)) return this.pokeDecor(post);
      if (worn) return this.pointTo('hammer', g.gx, g.gy);
    }
    if (this.tool === 'hand') {
      // een verdwaald kind: een tik lost het niet op (sleep het naar het verblijf van zijn dier, zie lostStart), maar
      // het wolkje wiebelt en je hoort nog eens welk dier het zoekt
      const kid = this.pick(this.guests.guests.filter(q => q.seeking), cx, cy, q => q.height * 0.6, 0.7);
      if (kid) return this.lostHint(kid);
      const animal = this.tapAnimal(cx, cy);
      // een ziek dier: meteen naar de dokter
      if (animal?.sick) return this.vetGame(animal);
      if (animal) return this.animalMenu(animal);
      const worker = this.pick(this.workers.filter(w => !w.away), cx, cy, w => w.height * 0.6, 0.4);
      if (worker) return this.workerMenu(worker);
      const guest = this.pick(this.guests.guests, cx, cy, q => q.height * 0.6, 0.4);
      if (guest) return this.guestMenu(guest);
    }
    if (this.mode() === 'decor' && g && POLE_DECOR.includes(this.option.decor as DecorKind)) return this.placePole(g.gx, g.gy);
    if (this.mode() === 'decor' && g && EDGE_DECOR.includes(this.option.decor as DecorKind)) {
      const e = nearestEdge(g.gx, g.gy);
      return this.placeDecorOnEdge(e, e ? this.edgeSide(e, g.gx, g.gy) : 1);
    }
    if (this.mode() === 'shop' && g) {
      const kind = this.shopKind();
      const e = onEdge(kind) ? this.itemEdge(g.gx, g.gy) : null;
      return onEdge(kind) ? this.placeOnEdge(e, e ? this.edgeSide(e, g.gx, g.gy) : 1) : this.placeShop(...this.shopPose(g, kind));
    }
    if (this.mode() === 'prop' && g) return this.placeProp(g.gx, g.gy);
    if (this.mode() === 'pylon' && g) return this.placePylon(x, y);
    if (!inside) return;
    const tr = this.troughAt(x, y);
    if (tr) return this.troughMenu(tr);
    const stall = this.shopAt(x, y);
    if (stall && this.tool === 'hand') return (stall.dirt ?? 0) >= 1 ? this.pointTo('broom', x + 0.5, y + 0.5) : this.shopMenu(stall);
    if (this.tool === 'trough') return this.placeTrough(x, y);
    if (this.tool === 'bed') return this.placeBed(x, y);
    if (this.tool === 'toy' || this.tool === 'care') return this.placeToy(x, y);
    if (this.mode() === 'decor') return this.placeDecor(x, y, g?.gx, g?.gy);
    if (this.tool === 'staff') return this.placeStaff(x, y);
    if (this.tool === 'animal') return this.placeAnimal(x, y);
    // een tik op speelgoed: een dier komt ermee spelen
    const toy = this.toyAt(x, y);
    if (toy && this.tool === 'hand') return this.pokeToy(toy);
    // een tik op iets in het park: het beweegt, en het gastenboek gaat open
    const decor = this.decorAt(x, y, g?.gx, g?.gy);
    if (decor && this.tool === 'hand') return this.pokeDecor(decor);
    const pen = this.penAt(x, y);
    if (pen) return this.penMenu(pen);
    // niets op deze tegel zelf: dan misschien het stuk van een hoog toestel dat boven zijn tegels uitsteekt
    const tall = this.tool === 'hand' ? this.tallShopUnder(cx, cy) : undefined;
    if (tall) this.shopMenu(tall);
  }

  private attachInput(canvas: HTMLCanvasElement): void {
    canvas.style.touchAction = 'none';
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    // de toets R draait wat je gaat neerzetten, net als de draaiknop
    window.addEventListener('keydown', e => {
      if (!canvas.isConnected || e.repeat || (e.key !== 'r' && e.key !== 'R') || this.walk?.on) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      this.spinGhost();
    });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      if (this.walk.on) return;
      this.view.zoomBy(e.deltaY > 0 ? 1.1 : 0.9);
    }, { passive: false });
    canvas.addEventListener('pointerleave', () => {
      this.hoverPen = null;
      this.hoverAt = null;
      this.showFaces(null);
      this.view.hideGhost();
      if (this.staffGhost) this.staffGhost.worker.mesh.visible = false;
    });

    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      this.pointerMouse = e.pointerType === 'mouse';
      // in de loopstand kijk je rond en tik je dingen aan (zie walkmode.ts); bouwen gaat dan niet
      if (this.walk.on) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.hud.hideMenu();
      this.menuPen = null;
      this.lastInput = this.clock;
      this.hideHand();
      if (this.pointers.size === 2) {
        this.drag = null;
        this.wayEnd(false, false, 0, 0);
        // een tweede vinger: het verdwaalde kind dat je vasthad, gaat terug op zijn plek
        this.lostEnd(false, false, 0, 0);
        this.pinch = this.pinchState();
        return;
      }
      if (this.pointers.size > 2 || this.celebrating) return;
      this.park.release();
      const pan = e.button !== 0;
      // het snoepje en de tuinslang: je mikt met je vinger, het veld schuift dan niet mee
      if (!pan && !this.moving && this.tool === 'action' && isCare(this.option.action)) {
        this.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, pan: false, paint: false };
        this.careDown(e.clientX, e.clientY);
        return this.hover(e.clientX, e.clientY, true);
      }
      // met de actieknop sleep je het veld net als met het handje; alleen als je op een poepje, afval of een
      // versleten hek begint (wat bij het gekozen gereedschap hoort), ga je aan het werk
      const sweeping = this.tool !== 'action' || this.actionTarget(e.clientX, e.clientY);
      const paint = !pan && !this.moving && (PAINT_TOOLS.has(this.tool) || this.mode() === 'terrain') && sweeping;
      this.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false, pan, paint };
      // begin je op een verdwaald kind, dan pak je het op (zie lostStart); op een gast die de weg kwijt is, dan wijs
      // je met deze veeg de weg (zie wayStart)
      if (!pan && !this.lostStart(e.clientX, e.clientY)) this.wayStart(e.clientX, e.clientY);
      this.stroke.clear();
      this.trailErasing = paint && this.tool === 'erase' ? this.trailUnder(e.clientX, e.clientY) : -1;
      this.groundErasing = paint && this.tool === 'erase' && this.trailErasing < 0 && this.groundUnder(e.clientX, e.clientY);
      const start = paint && this.tool === 'fence' ? this.aim(e.clientX, e.clientY) : null;
      this.line = start ? { gx0: start.gx, gy0: start.gy, e0: nearestEdge(start.gx, start.gy), axis: null, fixed: 0, from: 0 } : null;
      // grond kleurt meteen; hek en weghalen wachten tot duidelijk is of het een tik of een veeg wordt
      if (paint && this.mode() === 'terrain') this.paint(e.clientX, e.clientY);
      this.hover(e.clientX, e.clientY, true);
    });

    canvas.addEventListener('pointermove', e => {
      this.pointerMouse = e.pointerType === 'mouse';
      if (this.walk.on) return;
      const prev = this.pointers.get(e.pointerId);
      if (!prev) return this.hover(e.clientX, e.clientY, false);
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pinch && this.pointers.size >= 2) {
        const now = this.pinchState();
        this.view.zoomBy(this.pinch.dist / Math.max(1, now.dist));
        this.view.pan(now.cx - this.pinch.cx, now.cy - this.pinch.cy);
        this.pinch = now;
        return;
      }
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 8) d.moved = true;
      if (this.careAim) {
        this.careAim.cx = e.clientX;
        this.careAim.cy = e.clientY;
        return this.hover(e.clientX, e.clientY, true);
      }
      // een hek: een heel hok slepen, of (stand Los hek) hekken langs de rand waar je overheen veegt; een poort of
      // kijkruit zet je altijd los neer met een tik
      if (d.paint && this.tool === 'fence' && !this.looseFence()) this.fenceDrag(e.clientX, e.clientY);
      else if (d.paint) this.paintStroke(prev.x, prev.y, e.clientX, e.clientY);
      else if (this.lostDrag && !d.pan) {
        // het verdwaalde kind hangt aan je hand en gaat mee (zie lostCarry): het beeld schuift niet
      } else if (this.wayDrag && !d.pan) {
        if (d.moved) this.wayMove(e.clientX, e.clientY);
      } else if (d.pan || d.moved) this.view.pan(dx, dy);
      this.hover(e.clientX, e.clientY, d.moved);
    });

    const end = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId);
      if (this.walk.on) return;
      if (this.pointers.size < 2) this.pinch = null;
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      // een verdwaald kind losgelaten, of de weg gewezen: dan was het geen gewone tik
      if (this.lostEnd(d.moved, e.type === 'pointerup', e.clientX, e.clientY)) return;
      if (this.wayEnd(d.moved, e.type === 'pointerup', e.clientX, e.clientY)) return;
      // een heel kort veegje met het hek telt als een tik op die rand
      // een hok gesleept: nu pas komen de hekken. Een heel kort veegje met het hek telt als een tik op die rand
      const box = d.paint && this.tool === 'fence' && e.type === 'pointerup' ? this.rect : null;
      const flick = d.paint && this.tool === 'fence' && d.moved && !!this.line && !box && !this.looseFence();
      this.line = null;
      this.clearRect();
      if (this.careAim) this.careUp(e.clientX, e.clientY, e.type === 'pointerup', d.moved);
      else if (box) this.buildRect(box);
      else if (e.type === 'pointerup' && (!d.moved || flick) && !d.pan) {
        if (!d.paint) this.tap(e.clientX, e.clientY);
        else if (this.mode() !== 'terrain') this.paint(flick ? d.sx : e.clientX, flick ? d.sy : e.clientY);
      }
      if (e.pointerType === 'mouse') this.hover(e.clientX, e.clientY, false);
      else {
        this.view.hideGhost();
        if (this.staffGhost) this.staffGhost.worker.mesh.visible = false;
      }
      // een gerolde sneeuwbal blijft liggen
      this.park.release();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  private pinchState(): { dist: number; cx: number; cy: number } {
    const [a, b] = [...this.pointers.values()];
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  }

  // ------------------------------------------------------------ het avondfeest (zie party.ts)
  /** De feesten die al geweest zijn (getallen uit PARTY.levels); wordt bewaard, zodat een feest niet terugkomt. */
  private partiesDone: number[] = [];
  /**
   * Het feest dat nu bezig is: voor welk level, wanneer het begon en ophoudt (speltijd), het rondje van de gasten,
   * per verblijf de plek op het pad ervoor, wanneer de dieren weer naar het hek komen en wanneer de volgende plop komt.
   */
  private party: { due: number; from: number; until: number; loop: number[]; fronts: Map<Pen, { tile: number; x: number; y: number }>; animalsAt: number; popAt: number; test: boolean; fired?: boolean } | null = null;
  /** Op welke dag de directeur vertelde dat er feest is, en wanneer hij op de gong wees. */
  private partyToldDay = -1;
  private gongToldDay = -1;
  /** Het kloppende bordje boven de gong: tik erop en het feest begint. */
  private gongBadge: HTMLElement | null = null;
  /** Om te testen (partyTest): vanavond is er hoe dan ook feest. */
  private partyForce = 0;

  /** Is het nu feest? Dan blijven de gasten, slaapt er niemand en branden alle lampen in kleuren. */
  partyOn(): boolean {
    return !!this.party;
  }

  /** Het feest dat vanavond komt (een getal uit PARTY.levels), of 0. Alleen als het in het spel ook nacht wordt. */
  private partyDueNow(): number {
    if (!this.has('night')) return 0;
    return this.partyForce || partyDue(this.level, this.partiesDone);
  }

  /** De hoeveelste dag het is in het park (een dag begint om zeven uur 's ochtends). */
  private dayNumber(): number {
    return Math.floor(this.now() / (DAY_SECONDS + NIGHT_SECONDS));
  }

  /** Het feestmutsje naast de klok: vanaf de ochtend van een feestavond tot het feest voorbij is. */
  private partyIcon(): boolean {
    return !!this.party || (!!this.partyDueNow() && this.partyToldDay === this.dayNumber() && partyClock(this.hourNow()) !== 'late');
  }

  /** Elk beeldje: vertellen dat er feest is, de gong neerzetten, het feest laten beginnen en verder laten gaan. */
  private updateParty(dt: number): void {
    if (this.party) return this.runParty(dt);
    const due = this.partyDueNow(), phase = due ? partyClock(this.hourNow()) : 'late', day = this.dayNumber();
    // overdag (of zodra het level gehaald is): de directeur vertelt dat er vanavond feest is. Wie het level pas na
    // negen uur 's avonds haalt, krijgt het feest de volgende avond; alleen bij het openen van het spel mag het dan nog.
    const early = phase === 'wait' || phase === 'gong' || (phase === 'start' && this.clock < 3);
    if (due && early && this.partyToldDay !== day) {
      this.partyToldDay = day;
      this.lines.push(say.partyToday(), 'news');
    }
    const gong = (phase === 'gong' || phase === 'start') && this.partyToldDay === day;
    this.placeGong(gong, gong);
    if (!gong) return;
    if (this.gongToldDay !== day) {
      this.gongToldDay = day;
      this.lines.push(say.partyGong());
    }
    // om negen uur begint het vanzelf: zo mis je het feest nooit
    if (phase === 'start') this.startParty(due);
  }

  /** De gong bij de ingang, met het kloppende bordje erboven (`hint`) zolang je er nog op kunt tikken. */
  private placeGong(on: boolean, hint: boolean): void {
    this.view.showGong(on);
    if (!on || !hint) {
      if (this.gongBadge) this.gongBadge.hidden = true;
      return;
    }
    if (!this.gongBadge) {
      this.gongBadge = this.hud.makeBadge(icon('gong'), 'tap gong');
      this.gongBadge.addEventListener('click', () => this.tapGong());
    }
    this.gongBadge.hidden = false;
    const [gx, gy] = this.view.gongSpot(), s = this.view.toScreen(gx, gy, 1.45);
    this.gongBadge.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
  }

  /**
   * Een tik op de poort bij de ingang: op het bord bovenin altijd, op de palen alleen als je daar geen gast of dier
   * aantikt (er lopen veel gasten door de poort).
   */
  private gateTapped(cx: number, cy: number): boolean {
    const gx = Math.floor(W / 2) + 0.5, gy = H + 0.12, px = this.pxPerTile();
    const sign = this.view.toScreen(gx, gy, 1.6);
    if (Math.abs(sign.x - cx) < px * 0.95 && Math.abs(sign.y - cy) < px * 0.45) return true;
    const low = this.view.toScreen(gx, gy, 0.75);
    if (Math.abs(low.x - cx) > px * 0.8 || Math.abs(low.y - cy) > px * 0.75) return false;
    return !this.pickAnimal(cx, cy, 0.3) && !this.pick(this.guests.guests, cx, cy, q => q.height * 0.6, 0.4);
  }

  /** De metingen voor het overzicht van je park: gasten en verdiende munten, om de HISTORY.every tellen. */
  private history = newHistory();
  private historyIn = 0;
  private earnedSince = 0;

  private updateHistory(dt: number): void {
    this.historyIn -= dt;
    if (this.historyIn > 0) return;
    this.historyIn = HISTORY.every;
    addSample(this.history.guests, this.guests.guests.length);
    addSample(this.history.earned, this.earnedSince);
    this.earnedSince = 0;
  }

  /** De vakjes in het overzicht: gasten en munten over de tijd, wat er verkocht is, lievelingsdieren en blije gasten. */
  private parkPanels(): ParkPanel[] {
    const out: ParkPanel[] = [];
    const guests = this.guests.guests;
    if (this.has('paths')) out.push({ icon: icon('guest'), title: t('park.guests'), now: String(guests.length), empty: t('park.wait'), chart: [...this.history.guests], slots: HISTORY.keep, color: '#4a90e2' });
    const earned = this.history.earned.reduce((s, n) => s + n, 0);
    out.push({ icon: icon('coin'), title: t('park.earned'), now: `+${earned}`, empty: t('park.wait'), chart: [...this.history.earned], slots: HISTORY.keep, color: '#f0b429' });
    // alles wat verkocht wordt kost 1 munt (zie sell): dat staat achter elk balkje
    const sold = topCounts(this.soldAt, 6).map(([kind, n]) => ({ icon: ICON_IDS.includes(kind as IconId) ? icon(kind as IconId) : icon('cart'), n, tail: `<span class="price">1${icon('coin')}</span>` }));
    if (this.has('paths')) out.push({ icon: icon('cart'), title: t('park.sold'), empty: t('park.none'), rows: sold });
    // wat de gasten nu missen: welke kraam er nog bij moet, wat er niet te koop is en waar het te druk is
    if (this.has('paths') && guests.length) out.push({ icon: icon('question'), title: t('park.missed'), empty: t('park.missed.none'), rows: this.missedRows() });
    const favs = topCounts(tally(guests.map(q => q.fav)), 5).map(([sp, n]) => ({ icon: speciesIcon(sp), n }));
    if (guests.length) out.push({ icon: icon('heart'), title: t('park.favs'), empty: t('park.none'), rows: favs });
    if (guests.length) {
      const b = funBands(guests.map(q => q.fun));
      out.push({ icon: icon('smile_good'), title: t('park.mood'), empty: t('park.none'), rows: [{ icon: icon('smile_good'), n: b.good, color: '#6cc04a' }, { icon: icon('smile_ok'), n: b.ok, color: '#f0b429' }, { icon: icon('smile_bad'), n: b.bad, color: '#e0584f' }] });
    }
    return out;
  }

  /** Het overzicht van je park: hoe het gaat, de optocht en het gastenboek, en de vakjes met cijfers. */
  private openPark(): void {
    sfx('tap');
    const happy = this.animals.filter(a => a.happy && !a.escaped).length;
    const stats: { icon: string; text: string; tip: string }[] = [];
    if (this.starShown !== null) stats.push({ icon: icon('star'), text: `${this.stars}`, tip: t('park.stars') });
    if (this.has('paths')) stats.push({ icon: icon('guest'), text: `${this.guests.guests.length}`, tip: t('wallet.guests') });
    if (this.animals.length) stats.push({ icon: icon('heart'), text: `${happy}/${this.animals.length}`, tip: t('park.happy') });
    stats.push({ icon: icon('coin'), text: `${this.coins}`, tip: t('wallet.coins') });
    const acts: { icon: string; label: string; rest: number; on: boolean; tap: () => void }[] = [];
    if (this.has('parade') && this.guests.open) {
      const rest = this.parade ? 0 : paradeWait(this.clock, this.paradeEnded) / PARADE.rest;
      acts.push({ icon: icon('drum'), label: t('parade.drum'), rest, on: !!this.parade && !this.parade.over, tap: () => void this.startParade() });
    }
    if (this.decors.some(d => d.kind === 'guestbook')) acts.push({ icon: icon('guestbook'), label: t('book.title'), rest: 0, on: false, tap: () => this.openBook() });
    if (Object.keys(this.real).length) acts.push({ icon: icon('album'), label: t('real.book'), rest: 0, on: false, tap: () => this.openRealBook() });
    this.hud.showPark(t('park.title'), stats, acts, this.parkPanels(), t('guide.ok'), this.has('keeper') ? this.staffView() : undefined);
  }

  /**
   * Het personeel in het overzicht van je park: hoeveel mensen er in dienst zijn en het loon per uur, en per werker
   * wat hij doet (aan het werk, 's nachts thuis, of wachten op loon). Met een tik geef je hem een karretje of stuur je
   * hem naar huis; daarna wordt het overzicht meteen opnieuw getekend. Een tik op het plaatje laat zien waar hij is.
   */
  private staffView(): StaffView {
    const order = Object.keys(ROLE_ICON) as WorkerRole[];
    const crew = [...this.workers].sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
    const redraw = (): void => {
      this.openPark();
      void this.save();
    };
    return {
      title: t('staff.title'),
      summary: crew.length ? `${icon('guest')}${crew.length}<span class="wage">${crew.length * WAGE}${icon('coin')}${t('per.hour')}</span>` : '',
      empty: t('staff.none'),
      rows: crew.map(w => ({
        icon: icon(ROLE_ICON[w.role]) + `<span class="suitdot" style="background:#${SUIT_COLORS[w.suit % SUIT_COLORS.length].toString(16).padStart(6, '0')}"></span>`,
        label: t(`staff.${w.role}`),
        note: w.away ? t('staff.state.home') : !w.paid ? t('staff.state.wait') : t('staff.state.work'),
        where: t('staff.where'),
        tap: () => this.view.flyTo(w.gx, w.gy),
        buttons: [
          // de upgrade: een karretje, daarmee loopt en werkt hij sneller (heeft hij er al een, dan staat de knop aan)
          ...(this.has('cart') && CART_ROLES.includes(w.role)
            ? [w.cart
                ? { id: 'cart', icon: icon('cart'), label: t('staff.cart'), on: true, tap: () => undefined }
                : { id: 'cart', icon: icon('cart'), label: t('staff.cart'), price: CART_PRICE, cant: this.coins < CART_PRICE, tap: () => {
                    if (!this.pay(CART_PRICE, w.gx, w.gy)) return;
                    w.setCart(true);
                    sfx('place');
                    redraw();
                  } }]
            : []),
          { id: 'bye', icon: icon('empty'), label: t('staff.bye'), tap: () => {
            this.removeWorker(w);
            sfx('erase');
            redraw();
          } },
        ],
      })),
    };
  }

  /** Een tik op de gong zelf (niet op het bordje): vlak bij de schijf op het scherm. */
  private gongTapped(cx: number, cy: number): boolean {
    if (!this.gongBadge || this.gongBadge.hidden) return false;
    const [gx, gy] = this.view.gongSpot(), s = this.view.toScreen(gx, gy, 0.6);
    if (Math.hypot(s.x - cx, s.y - cy) > this.pxPerTile() * 0.7) return false;
    this.tapGong();
    return true;
  }

  /** Bong! Het feest begint. */
  private tapGong(): void {
    const due = this.partyDueNow();
    if (this.party || !due) return;
    const phase = partyClock(this.hourNow());
    if (phase === 'gong' || phase === 'start') this.startParty(due);
  }

  /** Voor elk verblijf met dieren: de padtegel waar je het best kijkt (het dichtst bij het midden van het verblijf). */
  private partyFronts(): Map<Pen, { tile: number; x: number; y: number }> {
    // (niet op een overweg: daar vier je geen feest)
    const out = new Map<Pen, { tile: number; x: number; y: number }>(), paths = [...this.pathTiles()].filter(tile => !isRail(this.grid.terrain[tile]));
    if (!paths.length) return out;
    for (const pen of this.pens) {
      if (!this.animalsIn(pen.region.id).length) continue;
      let best = paths[0], far = Infinity;
      for (const tile of paths) {
        const [x, y] = tileXY(tile), d = Math.hypot(x + 0.5 - pen.cx, y + 0.5 - pen.cy);
        if (d < far) {
          far = d;
          best = tile;
        }
      }
      const [x, y] = tileXY(best);
      out.set(pen, { tile: best, x: x + 0.5, y: y + 0.5 });
    }
    return out;
  }

  private startParty(due: number): void {
    // wat nog over de gong gezegd zou worden, hoeft niet meer
    this.lines.drop(l => l.key === 'say.party.today' || l.key === 'say.party.gong');
    const fronts = this.partyFronts(), [ex, ey] = tileXY(ENTRANCE);
    // het rondje: langs alle verblijven en langs de poort, met de klok mee
    const loop = partyLoop([{ tile: ENTRANCE, x: ex + 0.5, y: ey + 0.5 }, ...fronts.values()]);
    this.party = { due, from: this.clock, until: this.clock + PARTY.seconds, loop, fronts, animalsAt: this.clock + 1.5, popAt: 0, test: this.partyForce > 0 };
    this.placeGong(true, false);
    this.view.hitGong();
    // uitgetikte lampen gaan voor het feest weer aan
    this.park.allOn();
    // een diepe bong, de feesttoeter en vrolijke muziek
    sfx('chime', { volume: 0.9, rate: 0.5 });
    sfx('party', { volume: 0.6 });
    playTune(PARTY.track);
    this.guests.startParty(loop);
    this.guests.cheer();
    this.lines.unshift(say.partyStart());
  }

  /**
   * Vuurwerk boven het park, `seconds` tellen lang: de gasten juichen en de directeur zegt er iets bij. De pijlen en
   * de knallen komen uit het beeld (View.fireworks); hier komt het geluid erbij.
   */
  private startFireworks(seconds: number): void {
    this.view.onFirework = (what, gx, gy, big) => {
      if (what === 'launch') sfx('firework.launch', { volume: 0.35, every: 0.12, at: [gx, gy] });
      else sfx(big ? 'firework.big' : 'firework.bang', { volume: big ? 0.8 : 0.6, every: 0.08, at: [gx, gy] });
    };
    this.view.fireworks(seconds);
    for (const g of this.guests.guests) this.cheer(g);
    // de grote show na het allerlaatste level: de directeur zegt het meteen, terwijl de pijlen de lucht in gaan
    if (seconds >= FIREWORK.finale) this.lines.unshift(say.fireworkFinale());
    else this.lines.push(say.fireworkWorld(), 'news');
  }

  /** Tijdens het feest: de klok loopt langzamer, de lampen kleuren, de dieren komen naar het hek en aan het eind confetti. */
  private runParty(dt: number): void {
    const p = this.party!;
    // de klok loopt half zo snel: zo schuift de sluitingstijd vanavond wat op
    this.timeBase -= dt * (1 - PARTY.pace);
    this.view.setParty(this.clock - p.from);
    this.placeGong(true, false);
    if (this.clock >= p.animalsAt) {
      p.animalsAt = this.clock + PARTY.animalEvery;
      // wie net binnenkwam, doet ook mee; de dieren staan op en doen aan het hek hun kunstje
      this.guests.startParty(p.loop);
      for (const [pen, at] of p.fronts) {
        if (!this.pens.includes(pen)) continue;
        for (const a of this.animalsIn(pen.region.id)) if (Math.random() < 0.7) a.partyShow(this, at.x, at.y);
      }
    }
    // de laatste tellen: vuurwerk (vanaf het level waarin het vrijkomt), en zachte plopjes confetti boven de poort
    if (p.until - this.clock < PARTY.fireworks && !p.fired && this.level >= FIREWORK.from) {
      p.fired = true;
      this.startFireworks(FIREWORK.party);
    }
    if (p.until - this.clock < PARTY.fireworks && this.clock >= p.popAt) {
      p.popAt = this.clock + 0.4 + Math.random() * 0.4;
      const [gx, gy] = this.view.gongSpot();
      this.view.burst(gx - 1.3 + (Math.random() - 0.5) * 3, gy - 0.4 + (Math.random() - 0.5), 2.3 + Math.random() * 0.8, PARTY.colors[Math.floor(Math.random() * PARTY.colors.length)], 9);
      sfx('tap', { volume: 0.3, rate: 0.55 + Math.random() * 0.3, every: 0.1 });
    }
    if (this.clock >= p.until) this.endParty();
  }

  /** Het feest is voorbij: iedereen juicht nog één keer, er zijn munten, en daarna gaat iedereen gewoon naar huis. */
  private endParty(): void {
    const p = this.party!;
    this.party = null;
    if (p.test) this.partyForce = 0;
    else this.partiesDone = partyDone(p.due, this.partiesDone);
    this.view.setParty(null);
    this.placeGong(false, false);
    this.guests.endParty();
    this.guests.cheer();
    let hearts = 0;
    for (const a of this.animals) {
      if (a.sleeping || a.sick || a.escaped) continue;
      a.cheer();
      if (hearts++ < 12) this.heart(a.gx, a.gy, a.top);
    }
    const [ex, ey] = tileXY(ENTRANCE);
    this.earn(PARTY.coins, ex + 0.5, ey + 0.5);
    sfx('fanfare', { volume: 0.6 });
    this.lines.unshift(say.partyEnd());
    void this.save();
  }

  /** Tijdens het feest geven ook de slingers met vlaggetjes licht, en schijnt elk licht wat verder. */
  private partyLights(list: ParkLight[]): ParkLight[] {
    const out = list.map((l): ParkLight => ({ gx: l.gx, gy: l.gy, r: l.r * 1.3, h: l.h }));
    for (const d of this.decors) {
      if (d.kind !== 'bunting') continue;
      const [gx, gy] = this.decorPos(d);
      out.push({ gx, gy, r: LIGHT.lightstring * 1.3 });
    }
    return out;
  }

  /**
   * Om te testen in de browser (`__zoo.partyTest()`): vanavond is er feest en de klok springt naar vlak voor acht
   * uur, zodat de gong zo komt. Met `now` begint het feest meteen. Werkt vanaf het level waarin het nacht wordt.
   */
  partyTest(now = false): boolean {
    if (!this.has('night') || this.party) return false;
    if (!partyDue(this.level, this.partiesDone)) this.partyForce = PARTY.levels[0];
    const cycle = DAY_SECONDS + NIGHT_SECONDS, want = ((PARTY.gongFrom - 0.1 - 7) / 14) * DAY_SECONDS;
    this.timeBase += (want - (this.now() % cycle) + cycle) % cycle;
    if (now) {
      this.timeBase += (0.2 / 14) * DAY_SECONDS;
      this.startParty(this.partyDueNow());
    }
    return true;
  }

  // ------------------------------------------------------------ zorgen met de hand: snoepjes en de tuinslang (care.ts)
  /** Het snoepje dat vliegt en de straal van de slang. Pas gemaakt als het nodig is. */
  private careFx: CareFx | null = null;
  /** Waar je vinger is terwijl je mikt (met het snoepje) of spuit (met de slang); `start` is waar je begon. */
  private careAim: { cx: number; cy: number; start: { gx: number; gy: number } | null } | null = null;
  /** Het dier waar je nu op mikt: dat krijgt een ring. */
  private careHot: Animal | null = null;
  /** Wanneer elk dier zijn laatste snoepje kreeg (op de klok van het spel). */
  private treatAt = new Map<Animal, number>();
  /** Hoe lang elk dier al onder de straal stond, en wanneer voor het laatst. */
  private soaked = new Map<Animal, { s: number; at: number }>();
  /** Net gewassen: tot wanneer het dier spat bij het droogschudden. */
  private shaking = new Map<Animal, number>();
  /** Een modderliefhebber die net gewassen is: wanneer hij weer in de modder gaat rollen. */
  private mudBack = new Map<Animal, number>();
  private careTidy = 0;
  /** Wanneer er voor het laatst een dier vies werd, en sinds wanneer elk vies dier vies is (voor de schoonmaker). */
  private dirtyAt = -DIRTY.gap;
  private dirtySince = new Map<Animal, number>();
  /** Met een muis (niet op een tablet) licht het dier onder de muis al op. */
  private careMouse = typeof matchMedia === 'function' && matchMedia('(hover: hover)').matches;

  private get fx(): CareFx {
    return (this.careFx ??= new CareFx(this.view.scene));
  }

  /** Het dier op dit punt van het scherm waar je een snoepje naar kunt gooien of dat je kunt wassen. */
  private careTarget(cx: number, cy: number): Animal | undefined {
    const a = this.pickAnimal(cx, cy, 0.8);
    return a && !a.escaped ? a : undefined;
  }

  /** Met het snoepje mik je ook als je net naast een dier loslaat: dan het dier dat het dichtst bij is (hooguit anderhalve tegel). */
  private treatTarget(cx: number, cy: number): Animal | undefined {
    const hit = this.careTarget(cx, cy);
    const g = hit ? null : this.view.groundPoint(cx, cy);
    if (!g) return hit;
    let best: Animal | undefined, bestD = 1.5;
    for (const a of this.animals) {
      const d = Math.hypot(a.px - g.gx, a.py - g.gy);
      if (!a.escaped && d < bestD) [best, bestD] = [a, d];
    }
    return best;
  }

  private careDown(cx: number, cy: number): void {
    this.careAim = { cx, cy, start: this.view.groundPoint(cx, cy) };
  }

  /** Je laat los: met het snoepje gooi je het naar het dier waar je nu bent; een tik ergens anders werkt zoals altijd. */
  private careUp(cx: number, cy: number, up: boolean, moved: boolean): void {
    const aim = this.careAim;
    this.careAim = null;
    this.careHot = null;
    this.fx.hold(null);
    this.fx.stopSpray();
    if (!up || !aim) return;
    const a = this.option.action === 'treat' && moved ? this.treatTarget(cx, cy) : this.careTarget(cx, cy);
    if (this.option.action === 'treat' && a) return this.throwTreat(a, moved ? aim.start : null);
    // een tik op een ontsnapt dier, op poep of op grond die te koop is: net als met de andere gereedschappen
    if (!moved && !a) this.tap(cx, cy);
  }

  /** Een plek een eindje voor het dier, naar je toe (onder op het scherm): daar komt het snoepje vandaan als je tikt. */
  private tossFrom(a: Animal): { gx: number; gy: number } {
    const s = this.view.toScreen(a.px, a.py, 0);
    const g = this.view.groundPoint(s.x, s.y + 160);
    return g && Math.hypot(g.gx - a.px, g.gy - a.py) < 5 ? g : { gx: a.px, gy: a.py + 2.5 };
  }

  /** Een snoepje gooien naar dit dier, vanaf `start` (waar je begon te slepen) of anders van voor het dier. */
  private throwTreat(a: Animal, start: { gx: number; gy: number } | null): void {
    if (!a.careable && !a.sick) return this.nope(a.px, a.py, a.top);
    if (!a.sick && !treatReady(this.treatAt.get(a), this.clock)) {
      // net al een snoepje gehad: even wachten
      this.floatAt(icon('clock'), a.px, a.py, a.top + 0.2);
      sfx('nope', { every: 0.3 });
      if (!this.told.has('treat.full')) {
        this.told.add('treat.full');
        this.lines.push(say.treatFull());
      }
      return;
    }
    const from = start ?? this.tossFrom(a);
    const seconds = flightTime(Math.hypot(a.px - from.gx, a.py - from.gy));
    const food = treatFor(a.species);
    sfx('tap', { rate: 1.3 });
    if (a.sick) {
      // een ziek dier eet het niet: het snoepje valt naast hem op de grond
      const gx = a.px + 0.4, gy = a.py + 0.3;
      this.fx.throwTreat(food, [from.gx, from.gy, 0.5], () => [gx, gy, 0.05], seconds, () => {
        this.react(a, 'bad', true);
        if (!this.told.has('treat.sick')) {
          this.told.add('treat.sick');
          this.lines.push(say.treatSick());
        }
      }, true);
      return;
    }
    this.treatAt.set(a, this.clock);
    const height = a.awaitTreat(from.gx, from.gy, seconds - CATCH.up / 2);
    this.fx.throwTreat(food, [from.gx, from.gy, 0.5], () => [a.px, a.py, height], seconds, () => this.treated(a));
  }

  /** Gevangen! Minder honger, extra blij, en een hartje (dat komt van het dier zelf). */
  private treated(a: Animal): void {
    if (!this.animals.includes(a)) return;
    a.hunger = Math.max(0, a.hunger - TREAT.hunger);
    a.glee = TREAT.glee;
    a.neglect = Math.max(0, a.neglect - TREAT.neglect);
    sfx('guest.bite', { volume: 0.5, every: 0.3, at: [a.gx, a.gy] });
    sfx('heart', { volume: 0.5, every: 0.5 });
    animalSound(a.species, a.young, 0.6, [a.gx, a.gy]);
  }

  /** De straal van de tuinslang raakt dit dier: het staat stil, en na een poosje is het schoon. */
  private soak(a: Animal, dt: number, from: { gx: number; gy: number }): void {
    if (this.shaking.has(a) || !a.holdStill(0.5)) return;
    const s = this.soaked.get(a) ?? { s: 0, at: 0 };
    s.s += dt;
    s.at = this.clock;
    this.soaked.set(a, s);
    if (s.s < HOSE.soak) return;
    this.soaked.delete(a);
    this.washed(a, from);
  }

  /** Schoon! Het dier schudt zich droog, met spetters en sterretjes, en is een poosje extra blij. */
  private washed(a: Animal, from: { gx: number; gy: number }): void {
    const dirty = a.dust >= DUST.shows || a.muddy >= DUST.shows;
    a.shakeDry(this, from.gx, from.gy);
    a.glee = HOSE.glee;
    if (dirty) a.neglect = Math.max(0, a.neglect - HOSE.neglect);
    this.shaking.set(a, this.clock + 1.3);
    this.view.burst(a.px, a.py, a.top * 0.6, 0xd6f1ff, 8);
    for (let k = 0; k < 3; k++) this.floatAt(icon('sparkle'), a.px + (Math.random() - 0.5) * 0.6, a.py, a.top * (0.5 + Math.random() * 0.5));
    this.floatAt(icon('heart'), a.px, a.py, a.top + 0.2);
    sfx('animal.splash', { volume: 0.45, every: 0.3, at: [a.gx, a.gy] });
    sfx('heart', { volume: 0.5, every: 0.5 });
    if (MUD_LOVERS.includes(a.species)) {
      // een modderliefhebber vindt schoon niet erg, maar gaat straks wel weer lekker rollen
      this.mudBack.set(a, this.clock + between(HOSE.mudBack));
      if (dirty && !this.told.has('hose.mud')) {
        this.told.add('hose.mud');
        this.lines.push(say.hoseMud());
      }
    }
  }

  /** Het dier waar je op mikt licht op met een ring. */
  private careSpots(spots: { gx: number; gy: number; r?: number; hot?: boolean }[]): void {
    if (this.careHot && this.animals.includes(this.careHot)) spots.push({ gx: this.careHot.px, gy: this.careHot.py, hot: true, r: 1.8 });
  }

  private updateCare(dt: number): void {
    // twee vingers (inzoomen) of een ander gereedschap: dan mik je niet meer
    if (this.careAim && (!this.drag || this.tool !== 'action' || !isCare(this.option.action))) this.careUp(0, 0, false, false);
    const aim = this.careAim;
    // met de muis licht het dier onder de muis al op voor je klikt
    const over = aim ?? (this.tool === 'action' && isCare(this.option.action) && this.careMouse && this.lastHover ? { cx: this.lastHover[0], cy: this.lastHover[1] } : null);
    const aiming = aim && this.option.action === 'treat' && this.drag?.moved;
    this.careHot = over ? (aiming ? this.treatTarget(over.cx, over.cy) : this.careTarget(over.cx, over.cy)) ?? null : null;
    if (aim && this.option.action === 'treat') {
      // het snoepje in je hand, waar je begon te slepen, zodra je op een dier mikt
      const a = this.careHot, d = this.drag;
      if (a && aim.start && d?.moved) this.fx.hold(treatFor(a.species), [aim.start.gx, aim.start.gy, 0.5]);
      else this.fx.hold(null);
    }
    if (aim && this.option.action === 'hose') {
      // de straal: van de slang (onder je vinger, naar je toe) naar het dier of de grond waar je vinger is
      const g = this.view.groundPoint(aim.cx, aim.cy);
      if (g) {
        const a = this.careHot;
        const to: [number, number, number] = a ? [a.px, a.py, a.top * 0.55] : [g.gx, g.gy, 0.02];
        const below = this.view.groundPoint(aim.cx, aim.cy + 130);
        const from = below && Math.hypot(below.gx - to[0], below.gy - to[1]) < 5 ? below : { gx: to[0], gy: to[1] + 2 };
        this.fx.spray([from.gx, from.gy, 0.9], to, dt);
        sfx('pour', { volume: 0.3, every: 0.7, at: [to[0], to[1]] });
        if (Math.random() < dt * 8) {
          if (a) this.view.burst(to[0], to[1], to[2], 0xd6f1ff, 2);
          else this.view.splash(to[0], to[1]);
        }
        if (a) this.soak(a, dt, from);
      }
    }
    for (const [a, s] of this.soaked) if (this.clock - s.at > HOSE.keep) this.soaked.delete(a);
    // droogschudden: de druppels vliegen van het lijf af
    for (const [a, until] of this.shaking) {
      if (this.clock > until) this.shaking.delete(a);
      else if (Math.random() < dt * 12) this.view.burst(a.px, a.py, a.top * 0.6, 0xd6f1ff, 2);
    }
    // weer de modder in: naar een stuk modder in het eigen verblijf, en daar rollen
    for (const [a, when] of this.mudBack) {
      if (this.clock < when) continue;
      const region = this.grid.enclosureAt(...tileXY(a.tile));
      const mud = region?.tiles.filter(i => this.grid.terrain[i] === MUD && !this.taken(...tileXY(i))) ?? [];
      const spot = mud[Math.floor(Math.random() * mud.length)];
      if (!this.animals.includes(a) || spot === undefined || this.clock - when > 60) this.mudBack.delete(a);
      else if (a.rollAt(this, tileXY(spot)[0] + 0.5, tileXY(spot)[1] + 0.5)) this.mudBack.delete(a);
      else this.mudBack.set(a, this.clock + 5);
    }
    // stof (vanaf FEATURE.hose): elk dier wordt in zijn eigen tempo vies; een modderliefhebber iets sneller
    if (this.has('hose')) {
      let dirty = 0;
      const waiting: Animal[] = [];
      for (const a of this.animals) {
        // tot een dier aan de beurt is, blijft het net niet vies genoeg om gewassen te moeten worden
        a.dust = dustAfter(a.dust, dt, { aquatic: a.aquatic, swimming: a.swimming, pace: a.dustRate, room: false });
        // wie in de modder rolt, krijgt modder op zijn vacht: dat zie je, maar gewassen hoeft het er niet voor
        a.muddy = muddyAfter(a.muddy, dt, { species: a.species, swimming: a.swimming, rolling: a.rolling });
        // een bui spoelt er wat stof en modder af (een dier onder een dak niet, maar dat maakt voor een kind niets uit)
        if (this.raining()) {
          a.dust = Math.max(0, a.dust - dt / DUST.rain);
          if (!a.rolling) a.muddy = Math.max(0, a.muddy - dt / 30);
        }
        if (dusty(a.dust)) {
          dirty++;
          if (!this.dirtySince.has(a)) this.dirtySince.set(a, this.clock);
        } else {
          this.dirtySince.delete(a);
          if (a.dust >= DUST.held - 1e-6 && !a.escaped) waiting.push(a);
        }
        // het vuil zie je als vlekken in de vacht (dirt.ts); een dier dat gewassen wil worden stuift af en toe
        a.soil(dirtCover(a.dust), mudCover(a.muddy), dt);
        if (a.dust >= DUST.puffs && !a.sleeping && Math.random() < dt * 0.2) this.view.dust(a.px, a.py, 3, 0.55, 0xc4b494);
      }
      // er mag er een bij: een gok uit de dieren die al zo ver zijn, zodat het niet steeds dezelfde is
      if (waiting.length && dirty < dirtyMost(this.animals.length) && this.clock - this.dirtyAt >= DIRTY.gap) {
        const a = waiting[Math.floor(Math.random() * waiting.length)];
        a.dust = DUST.dirty;
        this.dirtyAt = this.clock;
        this.dirtySince.set(a, this.clock);
      }
    }
    this.careFx?.update(dt);
    // dieren die weg zijn: niets meer van bewaren
    this.careTidy -= dt;
    if (this.careTidy <= 0) {
      this.careTidy = 5;
      for (const a of this.treatAt.keys()) if (!this.animals.includes(a)) this.treatAt.delete(a);
      for (const a of this.mudBack.keys()) if (!this.animals.includes(a)) this.mudBack.delete(a);
      for (const a of this.dirtySince.keys()) if (!this.animals.includes(a)) this.dirtySince.delete(a);
    }
  }

  // ------------------------------------------------------------ het verdwaalde kind (zie lostplan.ts)
  /** Het verdwaalde kind dat je aan zijn handje vasthebt (zie lostStart): het hangt onder je vinger of muis. */
  private lostDrag: { kid: Guest } | null = null;
  /** Wanneer het wolkje boven een verdwaald kind voor het laatst wiebelde (na een tik), en wanneer de hint het laatst klonk. */
  private lostWiggle = new WeakMap<Guest, number>();
  private lostHintAt = -1e9;
  /** Hoe vaak je een verdwaald kind al op een verkeerde plek losliet: zo klinkt 'probeer het nog eens' om en om anders. */
  private lostMiss = 0;

  /**
   * Om te testen in de browser (`__zoo.lostTest()`): het verdwaalde kind komt meteen, ook in een level waar het nog
   * niet bij hoort. Geeft false als het niet kan (geen verblijf met dieren aan het pad, of niemand om papa of mama te zijn).
   */
  lostTest(): boolean {
    return this.startLost();
  }

  /**
   * Een kind is zijn papa of mama kwijt en zoekt een dier dat het niet kan vinden; papa of mama wacht bij dat verblijf
   * (zie planLost). De gastvrouw vertelt het, en zegt welk dier: de spelers kunnen nog niet lezen, dus het dier moet je
   * horen. Het beeld schuift zo dat het kind en het verblijf samen in beeld zijn. Geeft false als het niet kan; dan
   * gaat het verdwaalde kind niet door.
   */
  private startLost(): boolean {
    const spots = walkSpots(this.grid, this.guests.paths);
    const plan = planLost(this.lostPens(new Set(spots)), spots);
    const pair = plan ? this.guests.spawnLost(plan) : null;
    if (!plan || !pair) return false;
    this.mention(this.lineAbout(say.lost(), pair.child), 60, 'soon');
    this.lines.push(this.lineAbout(say.lostTo(t, plan.species as SpeciesId), pair.child), 'soon');
    this.marked = null;
    this.showBoth(pair.child, this.pens.find(p => p.region.id === plan.pen)?.region.tiles ?? []);
    return true;
  }

  /** De verblijven voor het verdwaalde kind: met de soorten die er echt wonen (geen ontsnapt dier) en de padtegels ervoor. */
  private lostPens(spots: ReadonlySet<number>): LostPen[] {
    return this.pens.map(p => ({
      id: p.region.id,
      tiles: p.region.tiles,
      species: [...new Set(this.animalsIn(p.region.id).filter(a => !a.escaped && !a.carried).map(a => a.species as string))],
      front: penFront(this.grid, p.region.tiles, spots),
    }));
  }

  /** Bij het loslaten: de tegels van elk verblijf waar dit dier woont, en die van de andere verblijven met dieren. */
  private lostGoal(sp: string): { goal: number[][]; others: number[][] } {
    const goal: number[][] = [], others: number[][] = [];
    for (const p of this.pens) {
      const here = this.animalsIn(p.region.id).filter(a => !a.escaped);
      if (here.length) (here.some(a => a.species === sp) ? goal : others).push(p.region.tiles);
    }
    return { goal, others };
  }

  /**
   * Het verdwaalde kind (met zijn wolkje erboven) en het verblijf samen in beeld, in het stuk dat vrij is: onder de
   * spraakwolk, naast de doelen en boven de knoppen onderin (die nemen een flink stuk van het scherm). Het beeld zoomt
   * zo nodig wat uit (hooguit tot LOST.zoom tegels hoog) en schuift er rustig heen. Het beeld van boven is plat: hoe
   * groot iets op het scherm is, hangt alleen af van de zoom, niet van waar je kijkt.
   */
  private showBoth(kid: Guest, tiles: readonly number[]): void {
    if (this.walk.on) return this.view.flyTo(kid.gx, kid.gy);
    // wat er in beeld moet: de voeten van het kind, de bovenkant van zijn wolkje, en elke hoek van het verblijf
    const pts: [number, number, number][] = [[kid.gx, kid.gy, 0], [kid.gx, kid.gy, kid.height + 1.3]];
    for (const tile of tiles) {
      const [x, y] = tileXY(tile);
      pts.push([x, y, 0], [x + 1, y, 0], [x, y + 1, 0], [x + 1, y + 1, 0]);
    }
    const box = (): { x0: number; y0: number; x1: number; y1: number } => {
      const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      for (const [gx, gy, h] of pts) {
        const s = this.view.toScreen(gx, gy, h);
        [b.x0, b.y0, b.x1, b.y1] = [Math.min(b.x0, s.x), Math.min(b.y0, s.y), Math.max(b.x1, s.x), Math.max(b.y1, s.y)];
      }
      return b;
    };
    const goals = document.getElementById('goals')?.getBoundingClientRect(), bottom = document.getElementById('bottom')?.getBoundingClientRect();
    const left = goals && goals.width > 0 && goals.right < innerWidth * 0.4 ? goals.right + 12 : 12, right = innerWidth - 12;
    const top = 130, low = Math.min(innerHeight, bottom && bottom.height > 0 ? bottom.top : innerHeight) - 12;
    let b = box();
    const room = Math.min((right - left) / Math.max(1, b.x1 - b.x0), (low - top) / Math.max(1, b.y1 - b.y0));
    if (room < 1) {
      this.view.zoomBy(Math.min(this.view.zoom / room, Math.max(this.view.zoom, LOST.zoom)) / this.view.zoom);
      b = box();
    }
    // het midden van wat in beeld moet, komt in het midden van wat vrij is: het beeld kijkt straks naar het punt op de
    // grond dat nu zoveel naast het midden van het scherm ligt
    const at = this.view.groundPoint(innerWidth / 2 - ((left + right) / 2 - (b.x0 + b.x1) / 2), innerHeight / 2 - ((top + low) / 2 - (b.y0 + b.y1) / 2));
    this.view.flyTo(at?.gx ?? kid.gx, at?.gy ?? kid.gy);
  }

  /**
   * Begint een veeg op een verdwaald kind dat een dier zoekt (met het handje)? Dan pak je het op aan zijn handje: het
   * hangt onder je vinger of muis tot je het loslaat, en het beeld schuift niet mee. Geeft true als je een kind pakte.
   */
  private lostStart(cx: number, cy: number): boolean {
    this.lostDrag = null;
    if (this.tool !== 'hand' || this.moving || this.celebrating) return false;
    const kid = this.pick(this.guests.guests.filter(q => q.seeking), cx, cy, q => q.height * 0.6, 0.7);
    if (!kid) return false;
    kid.grab(this.view.viewYaw);
    this.lostDrag = { kid };
    this.wayDrag = null;
    this.guestSound('guest.whee', kid);
    return true;
  }

  /** Elk beeldje: het verdwaalde kind dat je vasthebt, hangt aan zijn handje onder je vinger of muis (zie holdAt). */
  private lostCarry(): void {
    const held = this.lostDrag;
    if (!held) return;
    if (!this.guests.guests.includes(held.kid) || !held.kid.carried) {
      this.lostDrag = null;
      return;
    }
    if (!this.lastHover) return;
    const h = held.kid.hangHeight, at = this.holdAt(this.lastHover[0], this.lastHover[1], h);
    if (at) held.kid.hold(at.gx, at.gy, h);
  }

  /**
   * Je laat het verdwaalde kind los. `moved`: je hebt het echt verplaatst; anders was het een tik: het gaat terug op zijn
   * plek, het wolkje wiebelt en je hoort de hint nog eens. `drop`: echt losgelaten (niet afgebroken, dan gaat het ook
   * terug). Bij het goede verblijf (of vlak ernaast) juicht het kind en rent het naar papa of mama; ergens anders komt
   * het veilig neer, schudt het nee en mag je het nog eens proberen. Het komt altijd neer op de dichtstbijzijnde plek
   * waar gasten lopen (zie landTile). Geeft true als je een kind vasthad.
   */
  private lostEnd(moved: boolean, drop: boolean, cx: number, cy: number): boolean {
    const held = this.lostDrag;
    this.lostDrag = null;
    if (!held) return false;
    const kid = held.kid;
    this.hoverPen = null;
    if (!this.guests.guests.includes(kid) || !kid.carried) return true;
    if (!moved || !drop) {
      kid.putDown(kid.tile, 'back');
      if (drop) this.lostHint(kid);
      return true;
    }
    const sp = kid.seeks ?? '';
    // waar je het losliet: recht onder het hangende kind, en onder je vinger of muis zelf (één van de twee is genoeg).
    // (de hand eerst naar waar je losliet: bij een heel snelle veeg hing het kind nog waar het het vorige beeldje was)
    const hold = this.holdAt(cx, cy, kid.hangHeight);
    if (hold) kid.hold(hold.gx, hold.gy, kid.hangHeight);
    const under = kid.heldAt, aimed = this.aim(cx, cy);
    const points: [number, number][] = [];
    if (under) points.push(under);
    if (aimed) points.push([aimed.gx, aimed.gy]);
    const { goal, others } = this.lostGoal(sp);
    const right = dropHits(points, goal, others);
    const [gx, gy] = points[0] ?? [kid.gx, kid.gy];
    const tile = landTile(gx, gy, walkSpots(this.grid, this.guests.paths)) ?? kid.tile;
    const [tx, ty] = tileXY(tile);
    kid.putDown(tile, right ? 'glad' : 'sad');
    if (right) {
      sfx('heart', { volume: 0.6 });
      this.floatAt(icon('heart'), tx + 0.5, ty + 0.5, kid.height + 0.5);
      // (wat er nog over dit kind in de rij stond, hoeft niet meer: het is al gelukt)
      this.lines.drop(lostLine);
      this.sayNow(this.lineAbout(say.lostGood(), kid));
      return true;
    }
    // niet erg: het kind blijft het dier zoeken, en de gastvrouw zegt nog eens welk dier (de spelers kunnen nog niet lezen)
    this.nope(tx + 0.5, ty + 0.5, kid.height + 0.5);
    this.sayNow(this.lineAbout(say.lostBad(this.lostMiss++), kid));
    if (!this.lines.has(l => l.key === 'say.lost.to')) this.lines.push(this.lineAbout(say.lostTo(t, sp as SpeciesId), kid), 'soon');
    return true;
  }

  /** Een tik op het verdwaalde kind lost het niet op: het wolkje wiebelt, en de gastvrouw zegt nog eens welk dier het zoekt. */
  private lostHint(kid: Guest): void {
    this.lostWiggle.set(kid, this.clock);
    sfx('tap');
    // (bij elke tik opnieuw beginnen hoeft niet: wie vlak achter elkaar tikt, hoort de zin één keer)
    if (!kid.seeks || this.clock - this.lostHintAt < 2.5) return;
    this.lostHintAt = this.clock;
    this.lines.drop(l => l.key === 'say.lost.to');
    this.sayNow(this.lineAbout(say.lostTo(t, kid.seeks as SpeciesId), kid), true);
  }

  // ------------------------------------------------------------ de weg wijzen, schmink, raden en de optocht
  /** De weg wijzen: de gast die je met je vinger vastpakte. De stippellijn loopt van hem naar je vinger. */
  private wayDrag: { guest: Guest } | null = null;
  private wayLine: WayLine | null = null;
  /** De optocht van nu: de clown, de kinderen die meelopen, tot wanneer hij duurt, de maat van de trommel. */
  private parade: { clown: Clown; kids: Guest[]; until: number; beat: number; beatIn: number; callIn: number; over: boolean } | null = null;
  private paradeEnded = -1e9;
  private paradeSaid = -1e9;
  private wayTipIn = 1;

  /** Elk beeldje: de optocht, de stippellijn en de tip over de weg wijzen. */
  private updateGuestFun(dt: number): void {
    this.updateParade(dt);
    const way = this.wayDrag;
    if (way && this.wayLine?.active) {
      const s = this.view.toScreen(way.guest.gx, way.guest.gy, way.guest.height * 0.6);
      this.wayLine.from(s.x, s.y);
    }
    // de eerste keer dat er een gast de weg kwijt is, vertelt de gastvrouw dat je de weg kunt wijzen
    this.wayTipIn -= dt;
    if (this.wayTipIn <= 0) {
      this.wayTipIn = 1;
      if (!this.told.has('way') && this.guests.guests.some(g => g.astray > 0)) {
        this.told.add('way');
        this.lines.push(say.wayTip());
      }
    }
  }

  /** Begint een veeg op een gast die de weg kwijt is (met het handje)? Dan wijst deze veeg de weg en schuift het beeld niet. */
  private wayStart(cx: number, cy: number): void {
    this.wayDrag = null;
    if (this.tool !== 'hand' || this.moving || this.celebrating) return;
    const guest = this.pick(this.guests.guests.filter(g => g.astray > 0), cx, cy, g => g.height * 0.6, WAY.grab);
    if (guest) this.wayDrag = { guest };
  }

  /** De vinger beweegt: de stippellijn gaat mee, en het ringetje laat zien of de gast daar kan komen. */
  private wayMove(cx: number, cy: number): void {
    const way = this.wayDrag;
    if (!way) return;
    const line = (this.wayLine ??= new WayLine());
    if (!line.active) {
      const s = this.view.toScreen(way.guest.gx, way.guest.gy, way.guest.height * 0.6);
      line.start(s.x, s.y);
    }
    const goal = this.wayGoal(way.guest, cx, cy);
    line.to(cx, cy, !goal ? 'no' : goal.fav ? 'fav' : 'ok');
  }

  /**
   * De vinger gaat los. `moved`: het was een veeg (anders was het een tik en opent gewoon het menu van de gast);
   * `drop`: echt losgelaten (niet afgebroken). Geeft true als het een veeg was die de weg wees.
   */
  private wayEnd(moved: boolean, drop: boolean, cx: number, cy: number): boolean {
    const way = this.wayDrag;
    this.wayDrag = null;
    if (!way) return false;
    if (!moved || !this.wayLine?.active) {
      this.wayLine?.hide();
      return false;
    }
    const goal = drop ? this.wayGoal(way.guest, cx, cy) : null;
    const guest = way.guest;
    if (!goal || !this.guests.guests.includes(guest) || !guest.showWay(this, this.guests.paths, goal.tile, goal.view)) {
      this.wayLine.hide();
      if (drop) sfx('nope', { volume: 0.6 });
      return true;
    }
    this.wayLine.hide(WAY.line);
    sfx('chime');
    this.floatAt(icon('heart'), guest.gx, guest.gy, guest.height + 0.3);
    if (goal.fav && guest.fav) this.floatAt(speciesIcon(guest.fav), guest.gx, guest.gy, guest.height + 0.7);
    return true;
  }

  /**
   * Waar een gast heen loopt als je hier loslaat: bij een verblijf naar het pad ervoor (het dichtst bij je vinger),
   * anders naar het pad onder of vlak bij je vinger. `fav`: daar woont zijn lievelingsdier. Null: daar kan hij niet komen.
   */
  private wayGoal(guest: Guest, cx: number, cy: number): { tile: number; view: ReturnType<Game['viewScore']>; fav: boolean } | null {
    const g = this.view.groundPoint(cx, cy);
    if (!g) return null;
    const paths = this.guests.paths;
    const region = this.grid.enclosureAt(Math.floor(g.gx), Math.floor(g.gy));
    let tile: number | null;
    if (region) {
      // de padtegels langs het verblijf (door het hek heen kijken mag)
      const front = new Set<number>();
      for (const at of region.tiles) {
        const [x, y] = tileXY(at);
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
          const n = tileIndex(x + dx, y + dy);
          if (x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < H && paths.has(n)) front.add(n);
        }
      }
      tile = nearestTile(front, g.gx, g.gy, Infinity, tileXY);
    } else tile = nearestTile(paths, g.gx, g.gy, WAY.near, tileXY);
    // (niet naar een overweg: daar blijft niemand staan)
    if (tile === null || isRail(this.grid.terrain[tile])) return null;
    const view = this.viewScore(tile);
    const here = region ? this.animalsIn(region.id).map(a => a.species as string) : view?.species ?? [];
    return { tile, view, fav: !!guest.fav && here.includes(guest.fav) };
  }

  /**
   * De schminktent: kies hooguit drie dierengezichten. De kinderen krijgen er een van, en de keuze blijft staan (ook
   * na het opslaan). Staat er niets aan, dan is elk gezicht een verrassing.
   */
  private paintMenu(shop: ShopObj): void {
    const s = this.view.toScreen(...blockCenter(shop), 1.5);
    const items: ToolOption[] = [
      { id: '__turn', icon: icon('turn'), label: t('shop.turn') },
      ...FACE_PAINTS.map(f => ({ id: paintId(f), icon: icon(paintId(f)), label: t(`paint.${f}`), on: shop.sells.includes(paintId(f)) })),
    ];
    this.hud.showMenu(s.x, s.y, t('shop.facepaint'), items, id => {
      if (id === '__turn') {
        // een marktkraam draait een halve slag (zie shopMenu)
        shop.rot = ((shop.rot ?? 0) + 2) % 4;
        shop.manual = true;
        this.view.poseShop(shop.mesh, shop.x, shop.y, shop.kind, undefined, shop.rot);
        sfx('place');
        return this.paintMenu(shop);
      }
      shop.sells = paintToggle(shop.sells, id);
      shop.vendor?.sold();
      sfx('place');
      this.paintMenu(shop);
    }, `<b class="ask">${t('paint.ask')}</b>`, 'paint');
  }

  /**
   * Wie je zijn lievelingsdier laat raden: een gast die niets bijzonders aan het doen is, het dichtst bij het midden
   * van je beeld, en wiens lievelingsdier vanaf het pad te zien is. Er moeten minstens drie soorten in het park wonen.
   */
  private guessGuest(): Guest | null {
    const park = this.parkSpecies();
    if (park.length < 3) return null;
    const seen = new Set(this.tourSpots().flatMap(tile => this.viewScore(tile)?.species ?? []));
    let best: Guest | null = null, bestD = Infinity;
    for (const g of this.guests.guests) {
      if (!g.free || !g.fav || !seen.has(g.fav) || !guessChoices(g.fav, park)) continue;
      const s = this.view.toScreen(g.gx, g.gy, g.height);
      const d = Math.hypot(s.x - innerWidth / 2, s.y - innerHeight / 2);
      if (d < bestD) [best, bestD] = [g, d];
    }
    return best;
  }

  /** Het puzzeltje bij raden: de hints over het lievelingsdier van deze gast en drie dieren om uit te kiezen. */
  private guessMini(who: Guest): MiniSetup | null {
    const fav = who.fav as SpeciesId | null;
    const options = fav ? guessChoices(fav, this.parkSpecies()) : null;
    if (!fav || !options) return null;
    who.greet();
    return { kind: 'guess', guess: { answer: fav, options, colors: CLUES[fav].colors, legs: CLUES[fav].legs, sound: () => animalSound(fav, false, 1) } };
  }

  /** Goed geraden: de gast juicht en loopt meteen naar zijn lievelingsdier (de munt geeft endEvent). */
  private guessWon(guest: Guest): void {
    guest.joy = 2;
    const fav = guest.fav;
    if (!fav) return;
    const spots = this.tourSpots().filter(tile => this.viewScore(tile)?.species.includes(fav));
    const tile = nearestTile(spots, guest.gx, guest.gy, Infinity, tileXY);
    if (tile !== null) guest.headTo(this, this.guests.paths, tile, this.viewScore(tile));
  }

  /**
   * De trommel: de clown komt op het pad midden in je beeld en loopt een rondje, en de kinderen in de buurt lopen
   * achter hem aan. Daarna moet de clown even uitrusten (PARADE.rest). Geeft true als de optocht begint.
   */
  private startParade(): boolean {
    if (!this.has('parade') || this.parade || !this.guests.open || this.celebrating) return false;
    if (paradeWait(this.clock, this.paradeEnded) > 0) {
      sfx('nope', { volume: 0.6 });
      if (this.clock - this.paradeSaid > 12) {
        this.paradeSaid = this.clock;
        this.sayNow(say.paradeRest());
      }
      return false;
    }
    const paths = this.guests.paths;
    const mid = this.view.groundPoint(innerWidth / 2, innerHeight / 2);
    const start = (mid ? nearestTile(paths, mid.gx, mid.gy, Infinity, tileXY) : null) ?? ENTRANCE;
    const out = paradeLoop(start, tile => this.grid.neighbors(tile).filter(n => paths.has(n)), PARADE.steps);
    const back = this.grid.path(out[out.length - 1], start, i => !paths.has(i)) ?? [];
    const clown = new Clown([...out, ...back.slice(1)]);
    this.view.scene.add(clown.mesh);
    this.parade = { clown, kids: [], until: this.clock + PARADE.seconds, beat: 0, beatIn: 0.9, callIn: 0.5, over: false };
    sfx('fanfare', { volume: 0.5 });
    const { gx, gy } = clown;
    for (let k = 0; k < 4; k++) setTimeout(() => this.view.burst(gx + (Math.random() - 0.5) * 1.4, gy + (Math.random() - 0.5) * 1.4, 1.2, [0xe0584f, 0xffd23f, 0x4a90e2, 0xf06aa6][k], 6), k * 220);
    if (!this.told.has('parade')) {
      this.told.add('parade');
      this.sayNow(say.paradeGo());
    }
    return true;
  }

  /** De optocht: de clown loopt en trommelt, kinderen in de buurt sluiten aan, springen en zwaaien, en grote mensen klappen. */
  private updateParade(dt: number): void {
    const p = this.parade;
    if (!p) return;
    p.clown.update(dt, this.guests.shut);
    if (p.clown.gone) {
      this.view.scene.remove(p.clown.mesh);
      this.parade = null;
      return;
    }
    if (p.over) return;
    if (p.clown.done || this.clock > p.until || !this.guests.open) return this.endParade();
    const { gx, gy } = p.clown;
    // de trommel: bom, tik, bom, tik, en af en toe een feestgeluid
    p.beatIn -= dt;
    if (p.beatIn <= 0) {
      p.beatIn += PARADE.beat;
      p.beat++;
      drum(p.beat % 2 === 1, heard(gx, gy));
      if (p.beat % 8 === 0) sfx('party', { volume: 0.3, every: 3, at: [gx, gy] });
      else if (p.beat % 8 === 5 && p.kids.length) sfx('guest.whee', { volume: 0.3, every: 3, at: [gx, gy] });
    }
    p.callIn -= dt;
    if (p.callIn <= 0) {
      p.callIn = 0.6;
      p.kids = p.kids.filter(k => !k.gone && k.leader === p.clown);
      const far = (g: Guest): number => Math.hypot(g.gx - gx, g.gy - gy);
      const join = this.guests.guests.filter(g => g.paradeReady && far(g) <= PARADE.reach).sort((a, b) => far(a) - far(b));
      for (const kid of join.slice(0, Math.max(0, PARADE.kids - p.kids.length))) {
        kid.join(p.clown, p.kids.length + 1);
        kid.joy = 1;
        p.kids.push(kid);
      }
      // papa's en mama's kijken en klappen
      for (const g of this.guests.guests) if (!g.child && far(g) <= PARADE.clap) g.clapFor(gx, gy);
    }
    // de kinderen in de rij springen en zwaaien om de beurt
    for (const kid of p.kids) {
      if (kid.joy > 0 || kid.hello > 0 || Math.random() > dt * 0.9) continue;
      if (Math.random() < 0.5) kid.joy = 0.7;
      else kid.hello = 1.2;
    }
  }

  /** De optocht is klaar: de kinderen gaan weer hun eigen gang (blij), de clown zwaait en verdwijnt. */
  private endParade(): void {
    const p = this.parade;
    if (!p || p.over) return;
    p.over = true;
    for (const kid of p.kids)
      if (kid.leader === p.clown) {
        kid.release();
        kid.fun = Math.min(1, kid.fun + 0.2);
        kid.joy = 1.4;
      }
    p.kids = [];
    p.clown.leave();
    this.paradeEnded = this.clock;
    sfx('cheer', { volume: 0.4, at: [p.clown.gx, p.clown.gy] });
  }

  // ------------------------------------------------------------ tijd, seizoenen en weer
  /** Hoe laat het is in het park: de tijd loopt door over opslaan heen. */
  private now(): number {
    return this.timeBase + this.clock;
  }

  /** Elk seizoen duurt een paar dagen in het spel (SEASON_DAYS: ruim een half uur). Voor FEATURE.season is het altijd zomer. */
  private seasonNow(): Season {
    return this.has('season') ? seasonOn(this.dayNumber()) : 'summer';
  }

  /** Regent het (en is het geen sneeuw)? Dan worden gasten nat en schuilen de dieren. */
  raining(): boolean {
    return this.rainLeft > 0 && this.season !== 'winter';
  }

  wantsClimate(): boolean {
    return this.has('climate');
  }

  wantsWater(): boolean {
    return this.has('murk');
  }

  wantsWild(): boolean {
    return this.has('wild');
  }

  wildDone(): number {
    return this.level;
  }

  wantsSafe(): boolean {
    return this.has('safe');
  }

  /** Wanneer elk bang dier voor het laatst schrok: het uitroepteken komt niet vaker dan eens in de paar tellen. */
  private frightAt = new Map<Animal, number>();

  /** Een bang dier schrikt van het roofdier en rent weg: een uitroepteken boven zijn kop. */
  fright(animal: Animal): void {
    if (this.clock - (this.frightAt.get(animal) ?? -99) < 4) return;
    this.frightAt.set(animal, this.clock);
    this.floatAt(icon('scared'), animal.px, animal.py, animal.top + 0.2);
  }

  /** Een bui begint: de eerste keer vertelt de gastvrouw wat je kunt doen, en er komen plassen. */
  private startRain(): void {
    this.rainLeft = between(RAIN_SECONDS);
    if (this.season === 'winter') return;
    if (!this.told.has('rain')) {
      this.told.add('rain');
      this.lines.push(say.rain());
    }
    // plassen: een paar in de verblijven van de modderliefhebbers, de rest op gras en pad
    const spots: [number, number][] = [];
    for (const pen of this.pens) {
      if (!this.animalsIn(pen.region.id).some(a => MUD_LOVERS.includes(a.species))) continue;
      const free = pen.region.tiles.filter(i => !this.taken(...tileXY(i)) && this.grid.terrain[i] !== WATER);
      for (let k = 0; k < 2 && free.length; k++) spots.push(tileXY(free.splice(Math.floor(Math.random() * free.length), 1)[0]));
    }
    const { x0, y0, x1, y1 } = this.grid.land;
    for (let tries = 0; tries < 40 && spots.length < 12; tries++) {
      const x = x0 + Math.floor(Math.random() * (x1 - x0)), y = y0 + Math.floor(Math.random() * (y1 - y0));
      if (!this.taken(x, y) && this.grid.terrain[tileIndex(x, y)] !== WATER && !isRail(this.grid.terrain[tileIndex(x, y)])) spots.push([x, y]);
    }
    for (const [x, y] of spots) {
      const gx = x + 0.3 + Math.random() * 0.4, gy = y + 0.3 + Math.random() * 0.4;
      this.rainPuddles.push({ gx, gy, mesh: this.view.makeWetPuddle(gx, gy, 0.22 + Math.random() * 0.14), life: this.rainLeft + 50 + Math.random() * 25 });
    }
  }

  /** Elk beeldje: het seizoen, de regen, de plassen en de regenboog. */
  private updateSky(dt: number): void {
    const season = this.seasonNow();
    if (season !== this.season) {
      this.season = season;
      this.view.setSeason(season);
      // een nieuw seizoen: de directeur zegt het (niet bij het laden van een spel)
      if (this.seasonTold) this.lines.push(say.season(season), 'news');
      this.view.paintTerrain(this.grid);
    }
    this.seasonTold = true;
    if (this.has('weather')) {
      if (this.rainLeft > 0) {
        this.rainLeft -= dt;
        // niet na elke bui: dan blijft het iets bijzonders
        if (this.rainLeft <= 0 && this.season !== 'winter' && this.night < 0.3 && Math.random() < 0.55) {
          // de bui is voorbij en de zon schijnt: een regenboog, en de gasten kijken ernaar
          this.rainbow = RAINBOW_SECONDS;
          this.mention(say.rainbow(), 300, 'extra');
          for (const g of this.guests.guests) {
            g.fun = Math.min(1, g.fun + 0.08);
            if (Math.random() < 0.5) g.greet();
          }
        }
      } else if (!this.celebrating) {
        this.rainIn -= dt;
        if (this.rainIn <= 0) {
          this.rainIn = between(RAIN_EVERY);
          this.startRain();
        }
      }
    }
    this.wet += ((this.rainLeft > 0 ? 1 : 0) - this.wet) * Math.min(1, dt * 0.7);
    if (this.rainbow > 0) {
      this.rainbow -= dt;
      this.view.showRainbow(Math.max(0, Math.min(1, this.rainbow / 6, (RAINBOW_SECONDS - this.rainbow) / 5)));
    }
    // wat er uit de lucht valt: regen (in de winter sneeuw), en anders blaadjes in de herfst en bloesem in de lente
    const snowy = season === 'winter';
    const sky: Sky = this.wet > 0.03 ? (snowy ? 'snow' : 'rain') : season === 'autumn' ? 'leaves' : season === 'spring' ? 'petals' : snowy ? 'snow' : 'clear';
    const amount = this.wet > 0.03 ? this.wet : sky === 'clear' ? 0 : 0.18;
    const key = `${sky}:${amount.toFixed(1)}`;
    if (key !== this.skyKey) {
      this.skyKey = key;
      this.view.setWeather(sky, amount);
    }
    layer('amb.rain', snowy ? 0 : this.wet * 0.5);
    for (const p of this.rainPuddles) {
      p.life -= dt;
      (p.mesh.material as THREE.MeshStandardMaterial).opacity = Math.max(0, Math.min(0.55, p.life / 8, 0.55));
      if (p.life <= 0) this.view.scene.remove(p.mesh);
    }
    if (this.rainPuddles.some(p => p.life <= 0)) this.rainPuddles = this.rainPuddles.filter(p => p.life > 0);
  }

  // ------------------------------------------------------------ wat gasten van het park moeten weten
  feature(name: string): boolean {
    return name in FEATURE && this.has(name as keyof typeof FEATURE);
  }

  /** Bij een heel vol park krijgt elke gast wat minder snel trek: zo kunnen de kramen het aan. */
  ease(): number {
    const n = this.guests.guests.length;
    return n <= CROWD_EASE ? 1 : crowdLoad(n) / n;
  }

  /** Is het pad hier twee tegels breed (een blok van twee bij twee)? */
  wide(tile: number): boolean {
    const [x, y] = tileXY(tile);
    const path = (tx: number, ty: number): boolean => this.grid.inBounds(tx, ty) && isPath(this.grid.terrain[tileIndex(tx, ty)]);
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) if (path(x + dx, y) && path(x, y + dy) && path(x + dx, y + dy)) return true;
    return false;
  }

  mapNear(gx: number, gy: number): boolean {
    return this.decors.some(d => d.kind === 'mapboard' && Math.abs(this.decorPos(d)[0] - gx) < 2.5 && Math.abs(this.decorPos(d)[1] - gy) < 2.5);
  }

  /** De borden die de weg wijzen (wegwijzers, plattegronden en de poort), elk met zijn bereik. Eén keer per tel opnieuw uitgezocht. */
  private signList: WaySign[] = [];
  private signsAt = -9;

  private signs(): WaySign[] {
    if (Math.abs(this.clock - this.signsAt) < 1) return this.signList;
    this.signsAt = this.clock;
    const [ex, ey] = tileXY(ENTRANCE);
    this.signList = [{ gx: ex + 0.5, gy: ey + 0.5, r: WAYFIND.entrance }];
    for (const d of this.decors) {
      const r = (WAYFIND as Record<string, number>)[d.kind];
      if (!r) continue;
      const [gx, gy] = this.decorPos(d);
      this.signList.push({ gx, gy, r });
    }
    return this.signList;
  }

  /** Weet een gast hier de weg? In een klein park altijd; in een groot park alleen binnen het bereik van een bord. */
  signed(tile: number): boolean {
    if (!canStray(this.level, this.guests.paths.size)) return true;
    const [x, y] = tileXY(tile);
    return wayfound(this.signs(), x + 0.5, y + 0.5);
  }

  /** Er staat een nieuw bord: wie binnen het bereik de weg kwijt was, weet het meteen weer en is er blij om. */
  private signPlaced(gx: number, gy: number, r: number): void {
    this.signsAt = -9;
    for (const g of this.guests.guests) {
      if (g.astray <= 0 || Math.hypot(g.gx - gx, g.gy - gy) > r) continue;
      g.findWay(true);
      g.joy = Math.max(g.joy, 0.8);
      this.floatAt(icon('heart'), g.gx, g.gy, g.height + 0.2);
    }
  }

  // ------------------------------------------------------------ momentjes met kinderen (zie kids.ts)
  /** Wanneer elk soort moment het laatst gebeurde: daartussen zit een flinke pauze (de eerste komt na de halve pauze). */
  private kidLast = Object.fromEntries(KID_MOMENTS.map(k => [k, -KID_MOMENT[k].gap / 2])) as Record<KidMoment, number>;
  /** Het bordje boven een kind dat om hulp vraagt, en de ring om een losse ballon: daar tik je op. */
  private kidTaps = new Map<Guest, HTMLElement>();
  private balloonTaps = new Map<Guest, HTMLElement>();
  /** De vlekken van gevallen ijsjes, en wanneer ze vanzelf weggesmolten zijn. */
  private splats = new Map<PoopObj, number>();

  /** Mag er nu zo'n moment met een kind gebeuren? Alleen als het vrij is in dit level, niet te vaak, en als je het kind ziet. */
  kidMoment(kind: KidMoment, guest: Guest): boolean {
    if (!momentReady(kind, this.level, this.clock, this.kidLast[kind])) return false;
    if (kind === 'icecream' && !this.shops.some(sh => sh.kind === 'icecream')) return false;
    if (kind === 'coin' && this.coins < 1) return false;
    // buiten beeld kun je niet helpen
    const s = this.view.toScreen(guest.gx, guest.gy, guest.height);
    if (s.x < 70 || s.y < 140 || s.x > innerWidth - 70 || s.y > innerHeight - 120) return false;
    this.kidLast[kind] = this.clock;
    // de eerste keer vertelt de gastvrouw hoe je helpt
    if (!this.told.has(`kid.${kind}`)) {
      this.told.add(`kid.${kind}`);
      this.lines.push(this.lineAbout(say.kid(kind), guest));
    }
    return true;
  }

  /** Een gevallen ijsje: een roze vlek op het pad. Die smelt na een poosje vanzelf weg; prikken of vegen mag ook. */
  splat(gx: number, gy: number): void {
    if (this.litter.length >= MAX_LITTER) return;
    const p: PoopObj = { gx, gy, mesh: this.view.makeLitter(gx, gy, true) };
    this.litter.push(p);
    this.splats.set(p, this.clock + SPLAT_MELT);
  }

  // ------------------------------------------------------------ de loopstand
  /** Wat de loopstand (walkmode.ts) van het park moet weten. */
  private walkHost() {
    return {
      view: this.view,
      canvas: this.view.renderer.domElement,
      start: () => this.walkStart(),
      ground: () => this.walkGround(),
      targets: () => this.walkTargets(),
      changed: (on: boolean) => this.walkChanged(on),
      use: () => void this.hand.use(),
      act: (target: WalkTarget) => this.walkAct(target),
      key: (code: string) => this.hand.key(code),
      outIcon: () => icon('stepout'),
      bodies: () => this.walkBodies(),
    };
  }

  /**
   * Waar je begint met rondlopen: op het pad in het midden van het beeld, en dan dezelfde kant op kijkend als van
   * boven. Ligt daar geen pad, dan bij de ingang, met je neus naar het park.
   */
  private walkStart(): [number, number, number] {
    const ground = this.walkGround();
    const free = (i: number): boolean => {
      const [x, y] = tileXY(i);
      return !ground.boxes(x, y).length;
    };
    const paths: number[] = [];
    // (niet op een overweg: daar rijdt het treintje; en niet in de glazen tunnel of op de trap ernaartoe: je begint boven de grond)
    const sunk = (i: number): boolean => this.view.sink(tileXY(i)[0] + 0.5, tileXY(i)[1] + 0.5) > 0;
    for (let i = 0; i < this.grid.terrain.length; i++) if (isPath(this.grid.terrain[i]) && !isRail(this.grid.terrain[i]) && this.grid.inBounds(...tileXY(i)) && free(i) && !sunk(i)) paths.push(i);
    const [cx, cy] = this.view.center();
    const mid = nearestTile(paths, cx, cy, 6, tileXY);
    if (mid !== null) return [tileXY(mid)[0] + 0.5, tileXY(mid)[1] + 0.5, this.view.viewYaw];
    const [ex, ey] = tileXY(ENTRANCE);
    const door = free(ENTRANCE) ? ENTRANCE : nearestTile(paths, ex + 0.5, ey + 0.5, Infinity, tileXY);
    if (door !== null) return [tileXY(door)[0] + 0.5, tileXY(door)[1] + 0.5, Math.PI];
    // nergens pad: dan de vrije tegel die het dichtst bij het midden van het beeld ligt
    const open: number[] = [];
    for (let i = 0; i < this.grid.terrain.length; i++) if (this.grid.inBounds(...tileXY(i)) && free(i) && !sunk(i)) open.push(i);
    const any = nearestTile(open, cx, cy, Infinity, tileXY) ?? ENTRANCE;
    return [tileXY(any)[0] + 0.5, tileXY(any)[1] + 0.5, this.view.viewYaw];
  }

  /** De vier randen van de tegel waar je staat (steeds dezelfde vier dingen, zodat er per beeldje niets bij komt). */
  private gateEdges: Edge[] = [{ o: 'h', x: 0, y: 0 }, { o: 'h', x: 0, y: 0 }, { o: 'v', x: 0, y: 0 }, { o: 'v', x: 0, y: 0 }];
  /** Zit je in de loopstand op een bankje? Dan zie je je eigen benen (zie WalkFx.sit). */
  private onBench = false;

  /** In de loopstand: sta je vlak voor een poort, dan zwaait hij voor je open (van je af) en valt hij achter je weer dicht. */
  private walkGates(): void {
    const [gx, gy] = this.walk.at, x = Math.floor(gx), y = Math.floor(gy), es = this.gateEdges;
    es[0].x = es[1].x = es[2].x = x;
    es[0].y = es[2].y = es[3].y = y;
    es[1].y = y + 1;
    es[3].x = x + 1;
    for (const e of es) {
      if (!this.grid.inBounds(x, y) || this.grid.getEdge(e) !== 2) continue;
      const across = e.o === 'h' ? gy - e.y : gx - e.x, along = e.o === 'h' ? gx - e.x - 0.5 : gy - e.y - 0.5;
      if (Math.abs(across) > 0.62 || Math.abs(along) > 0.5) continue;
      if (this.view.swingGate(e, across < 0 ? 1 : -1)) sfx('place', { volume: 0.3, rate: 1.5, every: 0.3 });
    }
  }

  /**
   * De dieren waar je in de loopstand omheen loopt: elk een rondje, zo dik als het dier ongeveer is. Het dier waar je
   * mee speelt telt niet mee: dat komt juist naar je toe.
   */
  private walkBodies(): Body[] {
    const [wx, wy] = this.walk.at, out: Body[] = [];
    // (in de glazen tunnel loop je onder de dieren door: die zwemmen boven je)
    if (this.view.sink(wx, wy) > 0.3) return out;
    for (const a of this.animals) {
      if (a.playing || Math.abs(a.px - wx) > 2 || Math.abs(a.py - wy) > 2) continue;
      out.push([a.px, a.py, Math.max(0.16, Math.min(0.6, a.info.length * MODEL_SCALE * 0.32))]);
    }
    return out;
  }

  /**
   * Waar de loper niet doorheen kan: buiten het park, in het water, door een gebouw of kraam, een versiering of een
   * boom of rots van de natuur, een voerbak of slaapplek, en niet door een hek, bankje, paal of bord op de rand van een
   * tegel. Een verblijf in kan wel: door de poort (of het hekje van de kinderboerderij), en dan loop je tussen de dieren.
   * De glazen tunnel in kan ook: de trap af, onder het glas van de bak door, en dan tussen de wanden van de tunnel
   * (zie Grid.tubeWall) onder het water door.
   */
  private walkGround(): WalkGround {
    const g = this.grid, blocks = new Map<number, Box[]>();
    const add = (x: number, y: number, b: Box): void => {
      const i = tileIndex(x, y), list = blocks.get(i);
      // (wat er boven de glazen tunnel staat of hangt, staat op het dak: daar loop je onderdoor)
      if (g.tube >= 0 && g.terrain[i] === g.tube) return;
      if (list) list.push(b);
      else blocks.set(i, [b]);
    };
    const { x0, y0, x1, y1 } = g.land;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) if (g.terrain[tileIndex(x, y)] === WATER) add(x, y, [x, y, x + 1, y + 1]);
    // in een verblijf: om de voerbakken en slaapplekken heen (een voeremmer hangt aan het glas)
    for (const tr of this.troughs) if (!tr.hang) add(tr.x, tr.y, [tr.x + 0.18, tr.y + 0.18, tr.x + 0.82, tr.y + 0.82]);
    for (const b of this.beds) add(b.x, b.y, [b.x + 0.15, b.y + 0.15, b.x + 0.85, b.y + 0.85]);
    for (const shop of this.shops) {
      if (shop.edge) continue;
      const [w, h] = shopTiles(shop);
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) add(shop.x + dx, shop.y + dy, [shop.x + dx, shop.y + dy, shop.x + dx + 1, shop.y + dy + 1]);
    }
    // een versiering is iets kleiner dan de tegel; iets kleins staat in een kwart
    for (const d of this.decors) {
      if (d.edge) continue;
      if (d.q === undefined) add(d.x, d.y, [d.x + 0.12, d.y + 0.12, d.x + 0.88, d.y + 0.88]);
      else {
        // een lamp uit een ouder spel staat nog in een kwart van de tegel: dat is maar een dunne paal
        const [qx, qy] = quarterAt(d.q), half = POLE_DECOR.includes(d.kind) ? POLE_HALF : 0.16;
        add(d.x, d.y, [d.x + qx - half, d.y + qy - half, d.x + qx + half, d.y + qy + half]);
      }
    }
    for (const i of this.solid) {
      const [x, y] = tileXY(i);
      add(x, y, [x + 0.15, y + 0.15, x + 0.85, y + 0.85]);
    }
    // op de rand: borden, heggen en bankjes. Onder de bloemenboog loop je door, en een paal (lamp, vlag) is zo dun
    // dat je er gewoon langs loopt: die staat op de hoek of de rand van een tegel, nooit midden op het pad
    const walls = new Set<string>();
    for (const d of this.decors) {
      if (!d.edge || d.kind === 'arch') continue;
      if (d.edge !== 'c' && !POLE_DECOR.includes(d.kind)) {
        walls.add(`${d.edge}${d.x},${d.y}`);
        continue;
      }
      const [px, py] = this.decorPos(d), box: Box = [px - POLE_HALF, py - POLE_HALF, px + POLE_HALF, py + POLE_HALF];
      for (const [tx, ty] of spotTiles({ o: d.edge, x: d.x, y: d.y })) if (g.inBounds(tx, ty)) add(tx, ty, box);
    }
    for (const shop of this.shops) if (shop.edge) walls.add(`${shop.edge}${shop.x},${shop.y}`);
    const none: Box[] = [];
    return {
      boxes: (x, y) => (g.inBounds(x, y) ? blocks.get(tileIndex(x, y)) ?? none : [[x, y, x + 1, y + 1]]),
      // een poort (en het hekje van de kinderboerderij) kun je door: zo kom je een verblijf in. De glazen tunnel
      // heeft zijn eigen wanden: daar kom je alleen in en uit door de ingang
      wall: (o, x, y) => {
        const tube = g.tubeWall({ o, x, y });
        if (tube !== null) return tube;
        const kind = g.getEdge({ o, x, y });
        return (kind !== 0 && kind !== 2 && kind !== 8) || walls.has(`${o}${x},${y}`);
      },
    };
  }

  /** Alles waar je in de loopstand naar kunt kijken: de dieren, de gasten en de kramen in de buurt. */
  private walkTargets(): WalkTarget[] {
    const out: WalkTarget[] = [];
    const [wx, wy] = this.walk.at, reach = WALK.lookRange + 3;
    const near = (gx: number, gy: number): boolean => Math.abs(gx - wx) < reach && Math.abs(gy - wy) < reach;
    for (const a of this.animals) {
      if (!near(a.px, a.py)) continue;
      const kind = t(`species.${a.species}`);
      // een vies dier wil eerst gewassen worden: dan pak je de tuinslang
      const dirty = (): boolean => this.walkDirty(a);
      out.push({
        gx: a.px, gy: a.py, h: a.top * 0.5 + a.rise, r: Math.max(0.25, Math.min(1, a.info.length * MODEL_SCALE * 0.5)), top: a.top + 0.1 + a.rise, id: a,
        tag: () => {
          if (dirty()) return tagHtml(a.name || kind, icon('hose', 'tiny'), t('walk.wash'));
          // na een kunstje: 'Speel met mij!' met een balletje, zolang je met nog een tik een spelletje kunt beginnen
          const offer = this.playOffer.get(a), play = offer !== undefined && this.clock - offer < PLAY_OFFER && !this.animalPlay.on;
          return play ? tagHtml(a.name || kind, icon('ball', 'tiny'), t('play.offer')) : tagHtml(a.name || kind, speciesIcon(a.species, 'tiny'), a.name ? kind : '');
        },
        poke: () => (dirty() ? this.walkWash(a) : this.walkPoke(a)),
      });
    }
    for (const g of this.guests.guests) {
      if (g.gone || g.riding || !g.mesh.visible || !near(g.gx, g.gy)) continue;
      // (in de glazen tunnel en op de trap ernaartoe staat een gast lager)
      const low = this.view.sink(g.gx, g.gy);
      out.push({
        gx: g.gx, gy: g.gy, h: g.height * 0.7 - low, r: 0.2, top: g.height + 0.25 - low, id: g,
        tag: () => tagHtml(this.guestName(g), icon('guest', 'tiny'), ''),
        poke: () => this.walkGuest(g),
      });
    }
    // op de rand: een bankje (zitten), bloemen (ruiken) en een prullenbak (als je iets vasthoudt)
    for (const shop of this.shops) {
      if (!shop.edge || (shop.kind !== 'bench' && shop.kind !== 'flowers' && !(shop.kind === 'bin' && this.hand.held))) continue;
      const [bx, by] = edgePose(shop);
      if (!near(bx, by)) continue;
      out.push({
        gx: bx, gy: by, h: 0.3, r: 0.4, top: 0.9, id: shop,
        tag: () => tagHtml(t(`shop.${shop.kind}`), icon(shop.kind as IconId, 'tiny'), ''),
        poke: () => (shop.kind === 'bench' ? this.walkBench(shop) : shop.kind === 'flowers' ? this.walkSmell(shop) : this.walkToss(shop)),
      });
    }
    // in een verblijf: de voerbakken (bijvullen) en de poepjes en het afval (opruimen)
    for (const tr of this.troughs) {
      const [tx, ty] = tr.hang ?? [tr.x + 0.5, tr.y + 0.5];
      if (!near(tx, ty)) continue;
      out.push({
        gx: tx, gy: ty, h: 0.15, r: 0.35, top: 0.7, id: tr,
        tag: () => tagHtml(t(`trough.${tr.kind}`), icon(tr.food ?? 'feed', 'tiny'), tr.food ? `${tr.amount}/${TROUGH[tr.kind].portions}` : ''),
        poke: () => this.walkFeed(tr),
      });
    }
    for (const p of [...this.poops, ...this.litter]) {
      if (!near(p.gx, p.gy)) continue;
      const poop = this.poops.includes(p);
      out.push({
        gx: p.gx, gy: p.gy, h: 0.05, r: 0.22, top: 0.45, id: p,
        tag: () => tagHtml(t(poop ? 'walk.poop' : 'walk.litter'), icon(poop ? 'poop' : 'litter', 'tiny'), ''),
        poke: () => this.walkTidy(p),
      });
    }
    // een kraam: je ziet wat hij verkoopt, en een tik koopt het (de wc: even plassen)
    for (const shop of this.shops) {
      if (shop.edge) continue;
      const offer = walkOffer(shop.kind, shop.sells, this.level), ride = this.walkRide(shop);
      if (!shop.sells.length && !offer.length && shop.kind !== 'toilet' && shop.kind !== 'fountain' && !ride) continue;
      const [cx, cy] = blockCenter(shop);
      if (!near(cx, cy)) continue;
      const pics = (offer.length ? offer : shop.sells).slice(0, 5);
      out.push({
        gx: cx, gy: cy, h: 0.7, r: Math.max(shop.w ?? shop.size, shop.h ?? shop.size) * 0.45, top: 1.7, id: shop,
        // iets waar je in kunt: het plaatje van het ding zelf; een kraam: wat hij verkoopt
        tag: () => tagHtml(t(`shop.${shop.kind}`), ride ? icon(shop.kind as IconId, 'tiny') : pics.map(id => this.productIcon(id, 'tiny')).join(''), ''),
        poke: () => this.walkShop(shop),
      });
    }
    return out;
  }

  /**
   * Wat een tik in de loopstand nu zou doen op dit ding, voor het plaatje naast het mikpunt (zie walkaim.ts; de
   * regels staan in walkact.ts). Het volgt wat de tik zelf doet (walkPoke, walkGuest, walkShop, walkFeed, walkTidy en
   * walkWork); kan het niet, dan staat de reden erbij. Null: een tik doet hier niets, of de tikken zijn nu voor iets
   * anders (een spelletje met een dier) of je ziet niets (op de wc).
   */
  private walkAct(target: WalkTarget): WalkAct | null {
    const id = target.id;
    if (this.animalPlay.on || document.getElementById('walkdoor')?.hidden === false) return null;
    // aan het werk of vanzelf onderweg naar iets; of je zit in een attractie (van een bankje sta je vanzelf op)
    const busy = this.walkTool.busy || this.walk.busy, firm = this.walk.seated && !this.onBench;
    if (id instanceof Animal) {
      // (net als in walkPoke: een halve tel na 'Speel met mij!' begint een tik een spelletje)
      const offer = this.playOffer.get(id), age = offer === undefined ? -1 : this.clock - offer;
      return animalAct({ dirty: this.walkDirty(id), play: age > 0.5 && age < PLAY_OFFER, asleep: id.sleeping, since: this.clock - (this.walkPoked.get(id) ?? -99), busy, firm });
    }
    if (this.shops.includes(id as ShopObj)) return this.walkShopAct(id as ShopObj);
    if (this.troughs.includes(id as TroughObj)) {
      const tr = id as TroughObj;
      return troughAct(this.animalsIn(this.grid.regionOf[tileIndex(tr.x, tr.y)]).length, busy, firm);
    }
    if (this.poops.includes(id as PoopObj)) return toolAct('broom', busy, firm);
    if (this.litter.includes(id as PoopObj)) return toolAct(litterTool(this.splats.has(id as PoopObj)), busy, firm);
    // een gast doet iets voor je, of zwaait terug (zie walkGuest)
    return this.guests.guests.includes(id as Guest) ? act('talk') : null;
  }

  /** Wat een tik op een kraam, bankje, attractie, halte of huisje van de kabelbaan nu doet (zie walkShop en walkRide). */
  private walkShopAct(shop: ShopObj): WalkAct | null {
    const seated = this.walk.seated, kind = shop.kind;
    // (zit je al op een bankje, dan zegt een bankje niets: je zit er al, en de knop om op te staan staat onderin)
    if (shop.edge) return kind === 'bench' ? (this.onBench ? null : seatAct('bench', seated)) : kind === 'flowers' || kind === 'bin' ? act(kind) : null;
    if (kind === 'show') {
      if (seated) return seatAct('show', true);
      // zitten kan altijd; het plaatje zegt ook of er een show komt (zie showNow)
      const live = this.showState(shop).clock.phase !== 'wait', open = this.showOpen(shop);
      return act('show', showWhy({ live, night: this.closed() || this.goingHome(), open, ready: live || !open ? 'ok' : this.showCast(shop).ready }));
    }
    if (kind === 'station') return seated ? seatAct('train', true) : act('train', trainWhy(this.guests.trains.find(k => k.running && k.serves(shop))));
    if (kind === 'cablecar') return seated ? seatAct('cablecar', true) : act('cablecar', liftWhy(this.guests.lifts.filter(l => l.a === shop || l.b === shop)));
    if (this.walkRide(shop) || kind === 'toilet') return seatAct(kind as IconId, seated);
    // een muntje in de fontein gooien en een wens doen
    if (kind === 'fountain') return act('coin');
    // een kraam: het plaatje van de kraam, je koopt er iets (een munt; heb je er geen, dan krijg je het toch)
    return walkOffer(kind, shop.sells, this.level).length ? act(kind as IconId) : null;
  }

  /** De naam van een gast, net als in zijn menu. */
  private guestName(guest: Guest): string {
    const teacher = this.classTeacher.get(guest);
    const card = guestCard(guest.seed, guest.child, document.documentElement.lang, { sex: teacher ? (teacher === 'master' ? 'm' : 'f') : guest.sex ?? undefined, count: 1 });
    return card.name || t('guest.title');
  }

  /**
   * Je tikt in de loopstand een dier aan (van buiten het hek, of in het verblijf zelf): het laat zich horen, komt naar
   * je toe en doet elke keer iets anders (dansen, een salto, rondjes rennen, dood spelen; zie `Animal.poked`), met een
   * hartje en sterretjes. Een slapend dier slaapt gewoon door. Hooguit eens per WALK.again tellen.
   */
  private walkPoke(a: Animal): void {
    // tijdens een spelletje doet aantikken niets (het spelletje vangt de tikken zelf op)
    if (this.animalPlay.on) return;
    // het dier zei net 'Speel met mij!': nu begint een spelletje, elke keer een ander
    const offer = this.playOffer.get(a);
    if (offer !== undefined && this.clock - offer > 0.5 && this.clock - offer < PLAY_OFFER) {
      this.playOffer.delete(a);
      if (this.animalPlay.start(a)) {
        this.view.poof(a.px, a.py, a.top * 0.6, Math.max(0.7, Math.min(1.6, a.top * 1.6)));
        sfx('chime', { volume: 0.4 });
        return;
      }
    }
    if (this.clock - (this.walkPoked.get(a) ?? -99) < WALK.again) return;
    this.walkPoked.set(a, this.clock);
    if (a.sleeping) return this.floatAt(icon('sleep', 'tiny'), a.px, a.py, a.top);
    const [gx, gy] = this.walk.at;
    const move = a.poked(this, gx, gy);
    animalSound(a.species, a.young, 0.8, [a.gx, a.gy]);
    // een licht pof-wolkje met sterretjes: je ziet meteen dat je het dier hebt aangetikt
    this.view.poof(a.px, a.py, a.top * 0.6, Math.max(0.7, Math.min(1.6, a.top * 1.6)));
    if (!move) return;
    this.floatAt(icon('heart'), a.px, a.py, a.top + 0.15);
    if (move !== 'come') this.floatAt(icon('sparkle'), a.px + 0.2, a.py, a.top + 0.35);
    // daarna wil het spelen: in het wolkje staat 'Speel met mij!', en nog een tik begint een spelletje
    if (this.animalPlay.next(a)) this.playOffer.set(a, this.clock);
  }

  /** Wat een spelletje met een dier (animalplay.ts) van het park nodig heeft. */
  private playHost(): PlayHost {
    return {
      scene: this.view.scene,
      world: this,
      eye: this.view.eyeCam,
      walker: () => [...this.walk.at, this.walk.facing] as [number, number, number],
      turn: (dx, dy) => this.walk.look(dx, dy),
      toScreen: (gx, gy, h) => this.view.toScreen(gx, gy, h),
      groundPoint: (x, y) => this.view.groundPoint(x, y),
      poof: (gx, gy, h, size, color) => this.view.poof(gx, gy, h, size, color),
      dust: (gx, gy, n, size, color) => this.view.dust(gx, gy, n, size, color),
      puff: (gx, gy, n, size) => {
        // stof in de kleur van de grond: wit op sneeuw en ijs, bruin in de modder; in het water spat het
        const x = Math.floor(gx), y = Math.floor(gy), ground = this.grid.inBounds(x, y) ? TERRAINS[this.grid.terrain[tileIndex(x, y)]] : 'grass';
        if (ground === 'water' || ground === 'seatunnel') this.view.splash(gx, gy);
        else this.view.dust(gx, gy, n, size, ground === 'snow' || ground === 'ice' ? 0xf2f6fb : ground === 'mud' || ground === 'swamp' ? 0xa37d58 : undefined);
      },
      water: (gx, gy) => {
        const x = Math.floor(gx), y = Math.floor(gy);
        if (!this.grid.inBounds(x, y)) return null;
        const tile = tileIndex(x, y), ground = TERRAINS[this.grid.terrain[tile]];
        return ground === 'water' || ground === 'seatunnel' ? (this.inTank(tile) ? TANK_WATER : 0) : null;
      },
      shadow: (gx, gy, up, size) => this.blobs.spot(toWorldX(gx), toWorldZ(gy), up, size),
      bump: (gx, gy) => {
        const x = Math.floor(gx), y = Math.floor(gy);
        const thing = this.beds.find(b => b.x === x && b.y === y) ?? this.troughs.find(tr => !tr.hang && tr.x === x && tr.y === y) ?? this.toys.find(toy => toy.x === x && toy.y === y);
        if (thing) this.pulse('group' in thing.mesh ? thing.mesh.group : thing.mesh, 0.14, 0.5);
      },
      tufts: (gx, gy, h, color, n) => this.view.feathers(gx, gy, h, color, n),
      float: (text, gx, gy, h, cls, ms) => this.floatAt(text, gx, gy, h, cls, ms),
      toss: (a, from, low) => {
        const seconds = flightTime(Math.hypot(a.px - from[0], a.py - from[1]));
        const height = a.awaitTreat(from[0], from[1], seconds - CATCH.up / 2);
        sfx('tap', { rate: 1.3 });
        this.fx.throwTreat(treatFor(a.species), from, () => [a.px, a.py, height], seconds, () => {
          sfx('guest.bite', { volume: 0.5, every: 0.3, at: [a.gx, a.gy] });
          this.floatAt(icon('heart'), a.px, a.py, a.top + 0.15);
        }, false, low ? 0.12 + Math.hypot(a.px - from[0], a.py - from[1]) * 0.05 : undefined);
      },
      // met `cut` (het ritmespel): alleen het begin van het geluid, en hard, ook als het dier niet midden in beeld staat
      sound: (a, cut) => (cut ? animalSound(a.species, a.young, 1, undefined, cut) : animalSound(a.species, a.young, 0.9, [a.gx, a.gy])),
      pen: a => this.grid.enclosureAt(...tileXY(a.tile))?.tiles ?? [],
      hideSpots: a => {
        const region = this.grid.enclosureAt(...tileXY(a.tile));
        if (!region) return [];
        const inside = new Set(region.tiles), out: [number, number][] = [];
        const add = (x: number, y: number): void => {
          if (inside.has(tileIndex(x, y)) && !out.some(([ox, oy]) => Math.floor(ox) === x && Math.floor(oy) === y)) out.push([x + 0.5, y + 0.5]);
        };
        for (const b of this.beds) add(b.x, b.y);
        for (const tr of this.troughs) if (!tr.hang) add(tr.x, tr.y);
        for (const toy of this.toys) add(toy.x, toy.y);
        for (const i of this.solid) add(...tileXY(i));
        return out;
      },
      won: a => {
        a.glee = Math.max(a.glee, TREAT.glee);
        a.neglect = Math.max(0, a.neglect - TREAT.neglect);
        this.react(a, 'good', true);
        for (let i = 0; i < 3; i++) this.floatAt(icon('heart'), a.px + (i - 1) * 0.25, a.py, a.top + 0.2 + i * 0.1);
      },
      say: text => playVoice(voiceId('keeper', text)),
    };
  }

  /**
   * Je tikt in de loopstand een gast aan: hij blijft staan, kijkt je aan en doet elke keer iets anders (dansen,
   * springen, een pirouette, een high five, een selfie; zie `Guest.poked`), met een zinnetje dat erbij past en een
   * licht pof-wolkje. Kan hij nu niet (in een attractie, op de wc), dan zwaait hij alleen terug.
   */
  private walkGuest(guest: Guest): void {
    const [px, py] = this.walk.at;
    const kind = guest.poked(px, py);
    if (!kind) return this.waveTo(guest);
    this.view.poof(guest.gx, guest.gy, guest.height * 0.7, 0.8);
    const n = WALK_GUEST_LINES[kind], nr = 1 + Math.floor(Math.random() * n), line = t(`walk.guest.${kind}.${nr}`);
    if (kind === 'talk') {
      // kletsen: een praatwolkje met een plaatje van waar hij het over heeft (zijn lievelingsdier, een ijsje, de zon)
      // en het zinnetje eronder; het blijft staan zolang hij praat
      const pic = nr === 1 ? (guest.fav ? speciesIcon(guest.fav) : icon('paw')) : icon(nr === 2 ? 'icecream' : 'sun');
      return this.floatAt(`${pic}<span>${line}</span>`, guest.gx, guest.gy, guest.height + 0.03, 'talk', POKE_TIME.talk * 1000);
    }
    this.floatAt(line, guest.gx, guest.gy, guest.height + 0.45, 'word');
    this.floatAt(icon('heart'), guest.gx, guest.gy, guest.height + 0.15);
  }

  /**
   * Op een bankje gaan zitten: je ogen zakken naar zithoogte en kijken dezelfde kant op als het bankje. Je zit aan de
   * kant die het dichtst bij je is. Opstaan met de knop onderin (of even duwen), net als uit een attractie.
   */
  private walkBench(shop: ShopObj): void {
    if (this.walk.seated) return;
    const [bx, by, rot] = edgePose(shop), [wx, wy] = this.walk.at;
    const sides = [-0.2, 0.2].map(lx => [bx + lx * Math.cos(rot) - 0.02 * Math.sin(rot), by - lx * Math.sin(rot) - 0.02 * Math.cos(rot)] as const);
    const [sx, sy] = sides.sort((a, b) => Math.hypot(a[0] - wx, a[1] - wy) - Math.hypot(b[0] - wx, b[1] - wy))[0];
    const sat = this.walk.sit({
      // je leunt een beetje achterover (je kijkt wat omhoog), en je hoofd deint rustig mee
      pose: () => (this.shops.includes(shop) ? [sx, sy, WALK_SIT_EYE, rot, 0.05 + Math.sin(this.clock * 0.9) * 0.012] : null),
      // opstaan: weer op de plek waar je stond voor je ging zitten
      exit: () => [wx, wy, rot],
      // (tik je een poepje of een voerbak aan, dan sta je vanzelf op)
      loose: true,
      left: () => {
        this.onBench = false;
      },
    });
    this.onBench = sat;
    if (sat) sfx('guest.aah', { volume: 0.6 });
  }

  /** Aan de bloemen ruiken: een snuifje, een hartje en "mmm". */
  private walkSmell(shop: ShopObj): void {
    const [bx, by] = edgePose(shop);
    if (this.clock - this.walkBoughtAt < 1.5) return;
    this.walkBoughtAt = this.clock;
    sfx('guest.sniff', { volume: 0.7 });
    // je buigt voorover naar de bloemen, en er dwarrelen vlinders en bloemblaadjes op
    this.walkFx.bow(1.5, 0.3, 0.2);
    this.walkFx.flutter(bx, by, 0.3);
    this.floatAt(t('walk.smell'), bx, by, 0.9, 'word');
    this.floatAt(icon('heart'), bx, by, 0.6);
  }

  /** In de prullenbak gooien wat je vasthoudt: het vliegt met een boog in de bak, en de bak veert ervan. */
  private walkToss(shop: ShopObj): void {
    const [bx, by] = edgePose(shop), thing = this.hand.toss();
    if (!thing) return;
    sfx('tap', { volume: 0.5, rate: 1.3 });
    this.walkFx.fling(thing, [bx, by, 0.52], () => {
      sfx('place', { volume: 0.6, rate: 0.8 });
      if (this.shops.includes(shop)) this.pulse(shop.mesh, 0.14, 0.45);
      this.floatAt(icon('sparkle'), bx, by, 0.7);
      this.floatAt(t('walk.toss'), bx, by, 1, 'word');
    });
  }

  /** Een muntje in de fontein gooien en een wens doen: een plons, een glinster en sterretjes. */
  private walkWish(shop: ShopObj): void {
    const [cx, cy] = blockCenter(shop);
    if (this.clock - this.walkBoughtAt < 2) return;
    this.walkBoughtAt = this.clock;
    sfx('coin', { volume: 0.5 });
    // het muntje valt tussen jou en het midden in het water: daar zie je het het best
    const [wx, wy] = this.walk.at, d = Math.hypot(wx - cx, wy - cy) || 1, sx = cx + ((wx - cx) / d) * 0.72, sy = cy + ((wy - cy) / d) * 0.72;
    this.walkFx.tossCoin([sx, sy, WISH_WATER], () => {
      sfx('park.splash', { volume: 0.6 });
      this.view.burst(sx, sy, WISH_WATER, 0xd6f1ff, 6);
      this.walkFx.ripple(sx, sy, WISH_WATER, 0.42);
      this.view.poof(cx, cy, 1.3, 1);
      this.floatAt(t('walk.wish'), cx, cy, 1.4, 'word');
    });
  }

  /**
   * Een voerbak bijvullen vanuit de loopstand: met het voer dat de dieren in dat verblijf lusten (in de kinderboerderij
   * wat er al in zat, of hooi). Zonder dieren valt er niets te voeren.
   */
  private walkFeed(tr: TroughObj): void {
    const here = this.animalsIn(this.grid.regionOf[tileIndex(tr.x, tr.y)]);
    if (!here.length) return this.floatAt(t('walk.empty'), tr.x + 0.5, tr.y + 0.5, 0.8, 'word');
    const counts = new Map<FoodId, number>();
    for (const a of here) counts.set(SPECIES[a.species].food, (counts.get(SPECIES[a.species].food) ?? 0) + 1);
    const food = [...counts].sort((p, q) => q[1] - p[1])[0][0];
    // je ziet de voeremmer in je handen: het voer valt eruit, in de bak (of in de emmer aan het glas)
    const [tx, ty] = tr.hang ?? [tr.x + 0.5, tr.y + 0.5];
    this.walkWork('bucket', {
      food,
      at: () => [tx, ty, tr.hang ? 0.45 : 0.18],
      hit: () => {
        if (this.troughs.includes(tr)) this.feed(tr, food);
      },
    });
  }

  /**
   * Werken met gereedschap in de loopstand: je loopt er vanzelf naartoe (tot TOOL[kind].reach tegels, of tot een hek
   * je tegenhoudt), pakt het gereedschap en doet het werk. Je ziet het in je handen (walktool.ts). Tijdens een
   * spelletje met een dier, of als je al bezig bent, gebeurt er niets.
   */
  private walkWork(kind: ToolKind, job: ToolJob): void {
    if (this.animalPlay.on || this.walkTool.busy || this.walk.busy) return;
    const [gx, gy, h] = job.at(), done = job.done;
    this.walk.approach(gx, gy, h, TOOL[kind].reach, TOOL[kind].near, () => {
      const mine: ToolJob = {
        ...job,
        done: () => {
          done?.();
          this.walk.settle();
        },
      };
      if (!this.walkTool.use(kind, mine)) this.walk.settle();
    });
  }

  /**
   * Een poepje, afval of een vlek opruimen in de loopstand. Een poepje en een vlek (een gevallen ijsje) veeg je weg
   * met de bezem: twee halen, stof, en bij de tweede haal is het weg. Ander afval prik je op met de prikker: het
   * hangt aan de punt, je tilt het op en stopt het in je zak.
   */
  private walkTidy(p: PoopObj): void {
    const poop = this.poops.includes(p);
    const there = (): boolean => (poop ? this.poops : this.litter).includes(p);
    if (!poop && litterTool(this.splats.has(p)) === 'picker') {
      this.walkWork('picker', {
        at: () => [p.gx, p.gy, 0.03],
        hit: () => {
          // (misschien was de schoonmaker je net voor)
          if (!there()) return;
          const mine = p.mesh.clone();
          this.cleanLitter(p);
          return mine;
        },
      });
      return;
    }
    this.walkWork('broom', {
      at: () => [p.gx, p.gy, 0.02],
      touch: (dx, dy) => {
        if (!there()) return;
        // de eerste haal: stof, en het schuift een stukje mee met de borstel
        sfx('sweep', { volume: 0.5, rate: 1.15, every: 0.1 });
        this.view.dust(p.gx, p.gy, 3, 0.45);
        p.mesh.position.x += dx * 0.07;
        p.mesh.position.z += dy * 0.07;
      },
      hit: () => {
        if (!there()) return;
        this.view.dust(p.gx, p.gy, 5, 0.65);
        if (poop) this.cleanPoop(p);
        else this.cleanLitter(p);
      },
    });
  }

  /** Wil dit dier nu gewassen worden (en kan dat)? Dan pak je in de loopstand de tuinslang als je het aantikt. */
  private walkDirty(a: Animal): boolean {
    return this.has('hose') && dusty(a.dust) && a.careable && !a.sleeping && !this.animalPlay.on;
  }

  /**
   * Een vies dier wassen met de tuinslang, in de loopstand: je gaat er een eindje vandaan staan, het water maakt een
   * boog uit de spuitkop in je hand, het dier staat stil onder de straal en schudt zich daarna droog (zie `soak`).
   */
  private walkWash(a: Animal): void {
    this.walkWork('hose', {
      at: () => [a.px, a.py, a.top * 0.55],
      spray: (from, dt) => {
        if (!this.animals.includes(a)) return;
        const to: [number, number, number] = [a.px, a.py, a.top * 0.55], was = dusty(a.dust);
        this.fx.spray(from, to, dt, true);
        sfx('pour', { volume: 0.3, every: 0.7, at: [to[0], to[1]] });
        if (Math.random() < dt * 8) this.view.burst(to[0], to[1], to[2], 0xd6f1ff, 2);
        this.soak(a, dt, { gx: from[0], gy: from[1] });
        if (was && !dusty(a.dust)) this.floatAt(t('walk.washed'), a.px, a.py, a.top + 0.5, 'word');
      },
      done: () => this.careFx?.stopSpray(),
    });
  }

  /**
   * Naar de wc: je loopt naar de deur, die zwaait voor je dicht (je bent binnen), je hoort plassen, dan een harde
   * scheet waar de deur van rammelt, en doortrekken. Daarna stap je opgelucht weer naar buiten, met je rug naar de
   * deur. Met de knop onderin ben je eerder klaar.
   */
  private walkToilet(shop: ShopObj): void {
    if (this.walk.seated) return;
    const [w, h] = shopTiles(shop), [wx, wy] = this.walk.at;
    // de deur: het punt op de rand van de wc dat het dichtst bij je is
    const dx = Math.max(shop.x, Math.min(shop.x + w, wx)), dy = Math.max(shop.y, Math.min(shop.y + h, wy));
    let ox = wx - dx, oy = wy - dy;
    // sta je er al bijna tegenaan, dan is het de kant van de wc waar je staat
    if (Math.hypot(ox, oy) < 0.05) [ox, oy] = [wx - (shop.x + w / 2), wy - (shop.y + h / 2)];
    const len = Math.hypot(ox, oy) || 1;
    ox /= len;
    oy /= len;
    const inYaw = Math.atan2(-ox, -oy), outYaw = Math.atan2(ox, oy), start = performance.now() / 1000;
    const door = this.toiletDoor(), ease = (k: number): number => k * k * (3 - 2 * k), T = TOILET;
    let peed = false, tooted = false, flushed = false, shut = false, opened = false;
    door.hidden = false;
    preload('toilet.fart');
    const sat = this.walk.sit({
      pose: () => {
        if (!this.shops.includes(shop)) return null;
        const t = performance.now() / 1000 - start;
        // naar de deur lopen, de deur zwaait achter je dicht (je staat binnen, bij een lampje), en hij gaat weer open;
        // van de scheet rammelt hij even in zijn scharnieren
        const swing = t < T.shut ? 0 : t < T.shut + 0.4 ? ease((t - T.shut) / 0.4) : t < T.open ? 1 : t < T.open + 0.4 ? 1 - ease((t - T.open) / 0.4) : 0;
        door.style.setProperty('--shut', (swing - this.toiletToot(door, t - T.toot)).toFixed(3));
        if (t > T.shut + 0.35 && !shut) {
          shut = true;
          sfx('place', { volume: 0.5, rate: 0.7 });
        }
        if (t > T.open && !opened) {
          opened = true;
          sfx('tap', { volume: 0.6, rate: 0.8 });
        }
        if (t > T.pee && !peed) {
          peed = true;
          sfx('toilet.pee', { volume: 0.6 });
        }
        if (t > T.toot && !tooted) {
          tooted = true;
          sfx('toilet.fart', { volume: 1.4 });
        }
        if (t > T.flush && !flushed) {
          flushed = true;
          sfx('flush', { volume: 0.6 });
        }
        if (t > T.out) return null;
        if (t < 1) {
          const k = Math.min(1, t / 0.9), e = k * k * (3 - 2 * k);
          return [wx + (dx + ox * 0.12 - wx) * e, wy + (dy + oy * 0.12 - wy) * e, WALK.eye, inYaw];
        }
        return [dx + ox * 0.35, dy + oy * 0.35, WALK.eye, t < T.open ? inYaw : outYaw];
      },
      exit: () => [dx + ox * 0.45, dy + oy * 0.45, outYaw],
      left: () => {
        door.hidden = true;
        this.toiletToot(door, -1);
        sfx('guest.phew', { volume: 0.7 });
        this.floatAt(t('walk.phew'), dx + ox * 0.6, dy + oy * 0.6, 1, 'word');
      },
    });
    if (!sat) door.hidden = true;
  }

  /**
   * De deur van de wc, van binnen gezien: een houten deur met een hartje erin die voor je dichtzwaait (hoe ver, zegt
   * `--shut`, van 0 tot 1) en daarna weer open. Binnen is het schemerig, met een lampje boven je. Maakt hem één keer aan.
   */
  private toiletDoor(): HTMLElement {
    let el = document.getElementById('walkdoor');
    if (!el) {
      el = document.createElement('div');
      el.id = 'walkdoor';
      el.hidden = true;
      el.innerHTML = `<div class="wd-leaf"><i class="wd-heart"></i><i class="wd-knob"></i></div><div class="wd-glow"></div><div class="wd-toot" hidden>${'<i></i>'.repeat(TOOT.puffs.length)}<b></b></div>`;
      document.body.append(el);
    }
    return el;
  }

  /**
   * De scheet op de wc, van binnen gezien, `s` tellen nadat hij begon: je veert ervan op, de deur rammelt in zijn
   * scharnieren, het lampje zwaait en flakkert, er walmen groene wolkjes omhoog en er staat een woord bij. Na een
   * paar tellen is alles weer weg. Het antwoord is hoe ver de deur nu naar je toe bolt (om van `--shut` af te halen).
   */
  private toiletToot(door: HTMLElement, s: number): number {
    const box = door.querySelector<HTMLElement>('.wd-toot'), leaf = door.querySelector<HTMLElement>('.wd-leaf');
    if (!box || !leaf) return 0;
    if (s < 0 || s >= TOOT.end) {
      if (!box.hidden) {
        box.hidden = true;
        leaf.style.translate = '';
        door.style.removeProperty('--sway');
      }
      return 0;
    }
    const word = box.querySelector<HTMLElement>('b')!;
    if (box.hidden) {
      box.hidden = false;
      word.textContent = t('walk.toot');
    }
    const smooth = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
    // het rammelen: meteen hard, en het dooft uit met het geluid. Wie liever weinig beweging ziet, krijgt alleen de wolkjes.
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const shake = calm || s >= TOOT.loud ? 0 : Math.min(1, s / 0.04) * (1 - s / TOOT.loud) ** 1.3;
    // je veert op van de klap: het beeld zakt even en stuitert na (de deur schuift alleen naar de scharnieren toe, zo komt er geen kier)
    const hop = calm ? 0 : 1.5 * Math.exp(-s * 5) * Math.abs(Math.cos(s * 11));
    leaf.style.translate = `${(-shake * (0.5 + 0.5 * Math.sin(s * 83)) * 0.9).toFixed(2)}vh ${(hop + shake * Math.cos(s * 67) * 0.5).toFixed(2)}vh`;
    door.style.setProperty('--sway', (calm ? 0 : Math.sin(s * 8) * 8 * Math.exp(-s * 1.5)).toFixed(2));
    box.style.background = `rgba(14, 8, 2, ${(shake * 0.3 * (0.5 + 0.5 * Math.sin(s * 61))).toFixed(3)})`;
    // de wolkjes: ze komen na elkaar van onderen, dijen uit en lossen op
    box.querySelectorAll<HTMLElement>('i').forEach((puff, i) => {
      const [x, drift, rise, size, at, spin] = TOOT.puffs[i], k = (s - at) / TOOT.life;
      if (k <= 0 || k >= 1) {
        puff.style.opacity = '0';
        return;
      }
      const e = 1 - (1 - k) ** 2.2;
      puff.style.width = `${size}vmin`;
      puff.style.opacity = (Math.min(1, k * 7) * (1 - smooth((k - 0.5) / 0.5))).toFixed(2);
      puff.style.transform = `translate(calc(-50% + ${(x + drift * e + Math.sin(k * 7 + i) * 1.2).toFixed(2)}vw), ${(-rise * e).toFixed(2)}vh) scale(${(0.3 + 0.9 * e).toFixed(3)}) rotate(${(spin * k).toFixed(1)}deg)`;
    });
    // het woord: het plopt erin, trilt mee en vervaagt
    const pop = Math.min(1, s / 0.16);
    word.style.opacity = (Math.min(1, s / 0.05) * (1 - smooth((s - TOOT.loud) / 0.4))).toFixed(2);
    word.style.transform = `translate(-50%, -50%) translate(${(shake * Math.sin(s * 90) * 0.7).toFixed(2)}vh, ${(-s * 2.5).toFixed(2)}vh) rotate(${(-8 + shake * Math.sin(s * 53) * 3).toFixed(1)}deg) scale(${(pop * (1 + 0.3 * Math.sin(pop * Math.PI))).toFixed(3)})`;
    return shake * 0.08 * (0.5 + 0.5 * Math.sin(s * 47));
  }

  /** Een zwart vlak over het beeld, om even 'binnen' te zijn (de wc). Maakt het één keer aan. */
  private walkFade(): HTMLElement {
    let el = document.getElementById('walkfade');
    if (!el) {
      el = document.createElement('div');
      el.id = 'walkfade';
      Object.assign(el.style, { position: 'fixed', inset: '0', background: '#1a1410', opacity: '0', pointerEvents: 'none', zIndex: '5', transition: 'opacity 0.08s linear' });
      document.body.append(el);
    }
    return el;
  }

  /**
   * Je tikt in de loopstand een kraam aan. Verkoopt hij één ding, dan krijg je dat meteen; meer dingen, dan kies je
   * uit een rijtje grote plaatjes. De wc: even plassen. Een bankje of prullenbak doet niets.
   */
  private walkShop(shop: ShopObj): void {
    const [cx, cy] = blockCenter(shop);
    const ride = this.walkRide(shop);
    if (ride) return ride();
    if (shop.kind === 'toilet') return this.walkToilet(shop);
    if (shop.kind === 'fountain') return this.walkWish(shop);
    const offer = walkOffer(shop.kind, shop.sells, this.level);
    if (!offer.length) return;
    if (offer.length === 1) return this.walkBuy(shop, offer[0]);
    const label = (id: string): string => {
      const face = paintOf(id);
      return face ? t(`paint.${face}`) : this.productName(id);
    };
    this.hand.ask(offer.map(id => ({ id, label: label(id) })), [cx, cy], id => this.walkBuy(shop, id));
  }

  /**
   * Kun je hier in de loopstand in of op gaan zitten? Dan geeft dit terug wat een tik doet (instappen); anders null.
   * De tribune: je gaat op het bovenste bankje zitten en kijkt naar de show. Een treinhalte: je wacht op het perron
   * en rijdt mee. Een huisje van de kabelbaan: je stapt in het eerste vrije stoeltje.
   */
  private walkRide(shop: ShopObj): (() => void) | null {
    if (shop.kind === 'show') return () => this.walkWatch(shop);
    if (shop.kind === 'station') return () => this.walkTrain(shop);
    if (shop.kind === 'cablecar') return () => this.walkLift(shop);
    // een attractie of speeltoestel (bij de fontein valt niets in te stappen: daar kijk je gewoon naar)
    if (shop.ride && isRide(shop.kind) && shop.kind !== 'fountain') return () => this.walkVisit(shop);
    return null;
  }

  /**
   * Zelf op een attractie of speeltoestel: precies hetzelfde bezoek als een gast (zie planVisit en visitPose in
   * rides.ts), maar door je eigen ogen. Je loopt naar je zitje, wacht op het bakje of tot het ritje begint, rijdt
   * mee en loopt terug naar waar je stond. Draait de draaimolen al of zit alles vol, dan wacht je op je beurt. In
   * het restaurant ga je aan een tafel zitten en krijg je daar iets te eten of te drinken.
   */
  private walkVisit(shop: ShopObj): void {
    const ride = shop.ride, kind = shop.kind;
    if (this.walk.seated || !ride || !isRide(kind)) return;
    const from = this.walk.at, [cx, cy] = blockCenter(shop), rot = shop.rot ?? 0, turn = (rot * Math.PI) / 2;
    const [fx, fz] = rideLocal(from[0], from[1], cx, cy, rot), pose = newPose();
    const me = { shop: shop as ShopSpot, seat: -1, on: false };
    let visit: Visit | null = null, served = false;
    const sat = this.walk.sit({
      pose: () => {
        if (!this.shops.includes(shop)) return null;
        if (!visit) {
          visit = planVisit(kind, ride, shop.used ?? 0, fx, fz);
          // nog niet aan de beurt: wachten waar je staat, met je neus naar het toestel
          if (!visit) return [from[0], from[1], WALK.eye, Math.atan2(cx - from[0], cy - from[1])];
          me.seat = visit.seat;
          shop.used = (shop.used ?? 0) | (1 << visit.seat);
        }
        const p = visitPose(pose, visit, ride);
        if (p.done) return null;
        me.on = p.on;
        // in het restaurant krijg je aan tafel iets van de kaart (één munt, net als bij een kraam): ook van een lange kaart
        if (kind === 'restaurant' && p.on && !served) {
          served = true;
          const menu = walkOffer(kind, shop.sells, this.level, Infinity);
          if (menu.length) this.walkBuy(shop, menu[Math.floor(Math.random() * menu.length)]);
        }
        const [gx, gy] = rideWorld(p.x, p.z, cx, cy, rot);
        // staand zijn je ogen zo hoog als bij het lopen, zittend een stuk lager; helt het zitje, dan kijk je mee
        return [gx, gy, p.h + WALK.eye + (SIT_EYE - WALK.eye) * p.sit, p.face + turn, -p.pitch];
      },
      exit: () => [from[0], from[1]],
      left: () => {
        if (this.guests.walker === me) this.guests.walker = null;
      },
    });
    if (!sat) return;
    this.guests.walker = me;
    if (!visit) this.floatAt(icon('clock'), cx, cy, 1.8);
  }

  /**
   * Waar je in de loopstand weer op de grond staat bij dit gebouw: de vrije tegel pad ertegenaan die het dichtst bij
   * (nx, ny) ligt, of anders een andere vrije tegel ernaast. Null: er is nergens plek (dan sta je waar je vandaan kwam).
   */
  private walkDoor(shop: ShopSpot, nx: number, ny: number): [number, number] | null {
    const ground = this.walkGround(), [w, h] = shopTiles(shop);
    let best: [number, number] | null = null, score = Infinity;
    for (const i of this.around(shop.x, shop.y, w, h)) {
      const [x, y] = tileXY(i);
      if (ground.boxes(x, y).length) continue;
      // niet op de rails of een overweg; en liever op het pad dan in het gras
      if (isRail(this.grid.terrain[i])) continue;
      const d = Math.hypot(x + 0.5 - nx, y + 0.5 - ny) + (isPath(this.grid.terrain[i]) ? 0 : 50);
      if (d < score) [best, score] = [[x + 0.5, y + 0.5], d];
    }
    return best;
  }

  /** Het lukt nu niet (de trein rijdt niet, de kabelbaan is dicht, alles zit vol): een klokje of kruisje boven het ding. */
  private walkNope(shop: ShopSpot, pic: IconId = 'cross'): void {
    const [cx, cy] = blockCenter(shop);
    this.floatAt(icon(pic), cx, cy, 1.8);
    sfx('nope', { every: 0.3 });
  }

  /**
   * Instappen in de kabelbaan of het treintje kan niet: het plaatje van de reden boven het huisje of de halte (net als
   * naast het mikpunt, zie walkAct). Is hij dicht voor de nacht en staat hij stil, dan zegt de gastvrouw het erbij.
   */
  private walkShut(shop: ShopSpot, why: WalkWhy, what: 'cable' | 'train'): void {
    this.walkNope(shop, WHY_ICON[why]);
    const line = say.walkShut(what);
    if (why === 'shut' && this.clock - (this.said.get(line.key) ?? -999) > 15) this.sayNow(line);
  }

  /**
   * Meerijden met het treintje: je wacht op het perron tot de trein bij deze halte stilstaat, stapt in en rijdt mee,
   * net zo lang als je wilt. Stap je uit, dan sta je bij de halte waar de trein het dichtst bij is.
   */
  private walkTrain(shop: ShopObj): void {
    if (this.walk.seated) return;
    const train = this.guests.trains.find(k => k.running && k.serves(shop)), why = trainWhy(train);
    // 's nachts slaapt de trein bij een halte: dan is hij dicht tot de ochtend, net als de kabelbaan (ook als hij hier
    // staat). Zolang hij nog rijdt, mag je op het perron wachten
    if (!train || why) return this.walkShut(shop, why ?? 'cross', 'train');
    const from = this.walk.at, [cx, cy] = blockCenter(shop), seat: TrainSeat = { gx: 0, gy: 0, h: 0, heading: 0 };
    // waar je op de trein wacht: op het pad bij de halte
    const [wx, wy] = this.walkDoor(shop, from[0], from[1]) ?? from;
    let aboard = false;
    const sat = this.walk.sit({
      pose: () => {
        if (train.running && train.asleep) {
          // de trein gaat slapen: wie op het perron wacht, stapt af, en wie erin zit, stapt uit bij de halte waar hij
          // staat. Het maantje en de gastvrouw zeggen waarom
          this.walkShut((aboard && train.nearestStation()) || shop, 'shut', 'train');
          return null;
        }
        if (!train.running || (!aboard && !this.shops.includes(shop))) return null;
        if (!aboard && train.stoppedAt(shop) && train.walkerOn()) {
          aboard = true;
          sfx('train.toot', { volume: 0.3, every: 2 });
        }
        // nog aan het wachten: kijken naar waar de trein vandaan komt
        if (!aboard) return [wx, wy, WALK.eye, Math.atan2(train.headX - wx, train.headY - wy)];
        // je zit wat hoger dan een gast: zo kijk je net over het dak van de locomotief heen
        train.seatPos(train.walkerSeat, seat);
        return [seat.gx, seat.gy, seat.h + SIT_EYE + TRAIN_VIEW, seat.heading];
      },
      exit: () => {
        const stop = aboard ? train.nearestStation() ?? shop : shop;
        return this.walkDoor(stop, ...(aboard ? blockCenter(stop) : from)) ?? [from[0], from[1]];
      },
      left: () => void (train.walkerSeat = -1),
    });
    if (sat && !train.stoppedAt(shop)) this.floatAt(icon('clock'), cx, cy, 1.8);
  }

  /**
   * Meerijden met de kabelbaan: je wacht op het perron op het eerste vrije stoeltje, zweeft naar het andere huisje en
   * stapt daar uit. Stap je onderweg uit, dan sta je bij het huisje waar je heen ging.
   */
  private walkLift(shop: ShopObj): void {
    if (this.walk.seated) return;
    // instappen kan zolang de stoeltjes draaien, ook 's avonds; pas als de kabelbaan dicht is en stilstaat niet meer
    const mine = this.guests.lifts.filter(l => l.a === shop || l.b === shop);
    const lift = mine.find(l => liftOpen(l) && l.walker.seat < 0 && !l.walker.wait);
    if (!lift) return this.walkShut(shop, liftWhy(mine) ?? 'cross', 'cable');
    const from = this.walk.at, me = lift.walker, [cx, cy] = blockCenter(shop), other = lift.a === shop ? lift.b : lift.a, [ox, oy] = blockCenter(other);
    Object.assign(me, { wait: shop, seat: -1, to: null, off: null });
    let rode = false;
    this.walk.sit({
      pose: () => {
        if (!this.guests.lifts.includes(lift) || me.off) return null;
        if (me.seat < 0) {
          // een huisje ligt niet meer aan het pad terwijl je nog wacht: dan stap je gewoon weer af. Gaat de kabelbaan
          // dicht terwijl je wacht, dan draaien de stoeltjes voor jou nog door (zie CableCar.update)
          if (!lift.linked) return null;
          // op het perron: kijken langs de kabel, naar het andere huisje
          return [cx, cy, CABLE.low - CABLE.hang + SIT_EYE, Math.atan2(ox - cx, oy - cy)];
        }
        rode = true;
        const c = lift.seatSpot(me.seat), side = me.seat % 2 ? 0.12 : -0.12, len = Math.hypot(c.mx, c.my) || 1;
        // twee plekken naast elkaar: een stukje links of rechts van de kabel, dwars op de rijrichting
        return [c.gx + (c.my / len) * side, c.gy - (c.mx / len) * side, c.h - CABLE.hang + SIT_EYE, Math.atan2(c.mx, c.my)];
      },
      exit: () => {
        const house = me.off ?? (rode ? me.to ?? shop : shop);
        return this.walkDoor(house, ...(house === shop ? from : blockCenter(house))) ?? [from[0], from[1]];
      },
      left: () => void Object.assign(me, { wait: null, seat: -1, to: null, off: null }),
    });
  }

  /**
   * Op de tribune gaan zitten, met je gezicht naar het verblijf. Is er geen show bezig, dan begint er zo een (als de
   * dieren kunnen). Uitstappen: je staat weer waar je vandaan kwam.
   */
  private walkWatch(shop: ShopObj): void {
    if (this.walk.seated) return;
    const from = this.walk.at, row = SHOW_ROWS[SHOW_ROWS.length - 1], [cx, cy] = blockCenter(shop);
    const sat = this.walk.sit({
      pose: () => {
        if (!this.shops.includes(shop)) return null;
        const turn = ((shop.rot ?? 0) * Math.PI) / 2, cos = Math.cos(turn), sin = Math.sin(turn), x = 0.26, z = row.z;
        return [cx + x * cos + z * sin, cy - x * sin + z * cos, row.h + SIT_EYE, turn + Math.PI];
      },
      exit: () => [from[0], from[1]],
    });
    if (sat && this.showState(shop).clock.phase === 'wait') this.showNow(shop);
  }

  /**
   * De loper koopt iets: de verkoper zwaait en lacht, er klinkt een muntje en het kost één munt uit de kas. Zijn er
   * geen munten, dan krijg je het toch (een kind mag niet vastzitten). De eerste keer zegt de gastvrouw wat je ermee doet.
   */
  private walkBuy(shop: ShopObj, product: string): void {
    // niet per ongeluk twee keer achter elkaar
    if (this.clock - this.walkBoughtAt < 0.8) return;
    this.walkBoughtAt = this.clock;
    const [cx, cy] = blockCenter(shop);
    const price = walkPrice(this.coins);
    this.coins -= price;
    if (price) this.floatAt(icon('coin'), cx, cy, 1.3, 'coin');
    sfx('coin', { volume: 0.7, every: 0.12 });
    shop.vendor?.sold();
    this.pulse(shop.mesh, 0.04);
    this.floatAt(this.productIcon(product), cx - 0.4, cy, 1.5);
    this.hand.give(product);
    if (!paintOf(product) && !this.told.has('walkbuy')) {
      this.told.add('walkbuy');
      this.lines.push(say.walkBuy());
    }
  }

  /** De loopstand gaat aan (menu's en wat je aan het slepen was gaan weg) of uit. De eerste keer legt de gastvrouw het uit. */
  private walkChanged(on: boolean): void {
    // weer omhoog: wat je vasthield of droeg, wordt opgeruimd, en een spelletje met een dier stopt
    if (!on) {
      this.animalPlay?.stop();
      this.walkTool?.clear();
      this.walkFx?.clear();
      return this.hand.clear();
    }
    this.hud.hideMenu();
    this.menuPen = null;
    this.hoverPen = null;
    this.hoverAt = null;
    this.drag = null;
    this.pinch = null;
    this.pointers.clear();
    this.wayEnd(false, false, 0, 0);
    this.line = null;
    this.clearRect();
    this.view.hideGhost();
    if (this.staffGhost) this.staffGhost.worker.mesh.visible = false;
    this.hideHand();
    if (!this.told.has('walk')) {
      this.told.add('walk');
      this.lines.push(say.walkNew());
    } else if (!this.told.has('walkride') && this.shops.some(shop => !shop.edge && this.walkRide(shop))) {
      // de eerste keer dat er iets staat waar je in kunt (en je het lopen al kent): je mag zelf instappen
      this.told.add('walkride');
      this.lines.push(say.walkRide());
    }
  }

  /** De speler zwaait naar een gast: hij zwaait terug en zegt hoi; een kind springt. Een hartje als hij er blijer van werd. */
  private waveTo(guest: Guest): void {
    const glad = guest.waveBack();
    this.floatAt(t('guest.hi'), guest.gx, guest.gy, guest.height + 0.45, 'word');
    if (glad) this.floatAt(icon('heart'), guest.gx, guest.gy, guest.height + 0.15);
    if (guest.child) this.guestSound('guest.laugh', guest);
  }

  /** Elk beeldje: de bordjes boven kinderen die hulp vragen, de ring om een losse ballon, en smeltende ijsvlekken. */
  private kidsUpdate(): void {
    for (const [p, until] of this.splats) {
      if (!this.litter.includes(p)) this.splats.delete(p);
      else if (this.clock >= until) {
        this.view.scene.remove(p.mesh);
        this.litter = this.litter.filter(x => x !== p);
        this.splats.delete(p);
      }
    }
    for (const [g, tap] of this.kidTaps)
      if (g.gone || tap.dataset.ask !== (g.ask ?? '')) {
        tap.remove();
        this.kidTaps.delete(g);
      }
    for (const [g, ring] of this.balloonTaps)
      if (g.gone || !g.looseBalloon()) {
        ring.remove();
        this.balloonTaps.delete(g);
      }
    for (const g of this.guests.guests) {
      if (g.ask) {
        let tap = this.kidTaps.get(g);
        if (!tap) this.kidTaps.set(g, (tap = this.makeKidTap(g)));
        const at = this.view.toScreen(g.gx, g.gy, g.height + 0.25);
        tap.hidden = false;
        tap.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -100%)`;
      }
      const b = g.looseBalloon();
      if (b) {
        let ring = this.balloonTaps.get(g);
        if (!ring) this.balloonTaps.set(g, (ring = this.hud.makeCatch(() => this.catchBalloon(g))));
        const at = this.view.toScreen(b.x + W / 2, b.z + H / 2, b.y);
        ring.hidden = false;
        ring.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`;
      }
    }
  }

  /** Het bordje boven een kind dat hulp vraagt: een ijsje met een plusje, of een lege portemonnee met wat het wil kopen. */
  private makeKidTap(g: Guest): HTMLElement {
    const html = g.ask === 'icecream' ? icon('icecream') + icon('plus', 'badge')
      : icon('wallet') + (g.askFor ? `<i class="from">${icon((NEED_KIND[g.askFor] ?? 'coin') as IconId)}</i>` : '');
    const tap = this.hud.makeBadge(html, g.ask === 'icecream' ? 'tap ask sad' : 'tap ask');
    tap.dataset.ask = g.ask ?? '';
    tap.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      this.helpKid(g);
    });
    return tap;
  }

  /** Een tik op het bordje: een nieuw ijsje van de dichtstbijzijnde ijskraam (gratis), of een muntje uit de kas. */
  private helpKid(g: Guest): void {
    if (g.ask === 'icecream') {
      const stalls = this.shops.filter(sh => sh.kind === 'icecream');
      if (!stalls.length) return this.nope(g.gx, g.gy, g.height + 0.3);
      const far = (sh: ShopObj): number => Math.hypot(shopCenter(sh)[0] - g.gx, shopCenter(sh)[1] - g.gy);
      const stall = stalls.reduce((a, b) => (far(b) < far(a) ? b : a));
      // de verkoper zwaait, en daar komt het ijsje
      stall.vendor?.sold();
      const [sx, sy] = shopCenter(stall);
      this.floatAt(icon('icecream'), sx, sy, 1.2);
      g.freshIceCream(stall.sells.find(p => p !== 'lolly') ?? stall.sells[0]);
    } else if (g.ask === 'coin') {
      if (!this.pay(1, g.gx, g.gy)) return;
      this.floatAt(icon('coin'), g.gx, g.gy, g.height + 0.3, 'coin');
      sfx('coin', { volume: 0.7 });
      g.takeCoin();
    } else return;
    sfx('chime');
    this.floatAt(icon('heart'), g.gx, g.gy, g.height + 0.55);
    this.thankFirst(g);
  }

  /** Een tik op de ring om de losse ballon: hij zweeft terug naar het kind. */
  private catchBalloon(g: Guest): void {
    if (!g.catchBalloon()) return;
    sfx('chime');
    this.floatAt(icon('heart'), g.gx, g.gy, g.height + 0.55);
    this.thankFirst(g);
  }

  /** De eerste keer dat je een kind helpt, zegt de gastvrouw dank je wel. */
  private thankFirst(g: Guest): void {
    if (this.told.has('kid.thanks')) return;
    this.told.add('kid.thanks');
    this.lines.push(this.lineAbout(say.kid('thanks'), g));
  }

  /** Een blije gast laat bij het weggaan een tekening van zijn lievelingsdier achter in het gastenboek. */
  signBook(guest: Guest): void {
    if (!this.decors.some(d => d.kind === 'guestbook')) return;
    // een kind dat een muntje van je kreeg, tekent een hartje
    if (guest.owesHeart) {
      guest.owesHeart = false;
      this.book[BOOK_HEART] = Math.min(999, (this.book[BOOK_HEART] ?? 0) + 1);
      return;
    }
    if (!guest.fav || !guest.favSeen) return;
    this.book[guest.fav] = Math.min(999, (this.book[guest.fav] ?? 0) + 1);
  }

  /**
   * Het echte dier: echte foto's en soms een filmpje van deze soort (zie echt.ts). `text`: het weetje erbij, als je
   * via het weetje kwam.
   */
  private showReal(species: SpeciesId, text = ''): void {
    const real = this.real[species];
    if (!real) return;
    sfx('tap');
    this.hud.hush();
    // de precieze soort, als die in de teksten staat (zie real.kind.*)
    const key = `real.kind.${species}`, kind = t(key) === key ? '' : t('real.kind', { kind: t(key) });
    this.hud.showCustom(realCard(t(`species.${species}`), real, text, kind), t('guide.ok'));
  }

  /** Welke diersoorten je al in je park gehad hebt: die staan in het dierenboek met een foto. */
  private seenSpecies(): Set<SpeciesId> {
    const all = Object.keys(SPECIES) as SpeciesId[];
    return new Set(all.filter(sp => this.facts.has(sp) || this.animals.some(a => a.species === sp)));
  }

  /** Het dierenboek: alle diersoorten per wereld; wie je al gehad hebt, staat er met een echte foto in. */
  private openRealBook(): void {
    sfx('tap');
    const all = Object.keys(SPECIES) as SpeciesId[], seen = this.seenSpecies();
    const groups = BOOK_WORLDS.map(w => ({
      title: t(`world.${w}`),
      // (per wereld de soorten die daar thuishoren: de zeedieren bij het aquarium, alle dino's bij Dinoland)
      entries: all.filter(sp => (HOME[sp] ?? 'aqua') === w).map(sp => ({ id: sp, name: t(`species.${sp}`), seen: seen.has(sp), pic: speciesIcon(sp) })),
    }));
    const card = realBook(t('real.book'), t('real.count', { n: seen.size, all: all.length }), groups, this.real, id => this.showReal(id as SpeciesId));
    this.hud.showCustom(card, t('guide.ok'));
  }

  /** Het gastenboek: de dieren waar de meeste tekeningen van zijn, bovenaan. */
  private openBook(): void {
    const entries = Object.entries(this.book).sort((p, q) => q[1] - p[1]).slice(0, 12).map(([sp, n]) => ({ icon: sp === BOOK_HEART ? icon('heart') : speciesIcon(sp), n }));
    this.hud.showBook(t('book.title'), entries, t('book.empty'), t('guide.ok'));
  }

  watched(guest: Guest): void {
    this.sellPhoto(guest, 0.25);
  }

  /** Staat de fotograaf in de buurt, dan koopt een tevreden gast soms een foto: een munt. */
  private sellPhoto(guest: Guest, chance: number): void {
    if (guest.fun < 0.4 || Math.random() > chance) return;
    const snapper = this.workers.find(w => w.role === 'photo' && w.paid && !w.away && Math.hypot(w.gx - guest.gx, w.gy - guest.gy) < 3.5);
    if (!snapper) return;
    snapper.snap();
    this.view.burst(snapper.gx, snapper.gy, 0.6, 0xffffff, 5);
    this.floatAt(icon('photo'), guest.gx, guest.gy, guest.height + 0.4);
    sfx('camera', { volume: 0.4, every: 1 });
    this.earn(1, guest.gx, guest.gy);
  }

  /** Vanaf de uitkijktoren zie je alle dieren in de buurt: hoe meer soorten, hoe leuker. */
  towerView(shop: ShopSpot): number {
    const [cx, cy] = shopCenter(shop);
    const seen = new Set(this.animals.filter(a => !a.escaped && Math.hypot(a.gx - cx, a.gy - cy) < 9).map(a => a.species));
    return Math.min(0.3, seen.size * 0.05);
  }

  rode(shop: ShopSpot): void {
    this.rides[shop.kind] = (this.rides[shop.kind] ?? 0) + 1;
  }

  /** De attractie waar dit level nog ritjes in vraagt: dan krijgen gasten sneller zin in een ritje en gaan ze het liefst daarheen. */
  askedRide(): ShopKind | null {
    const goal = this.levelDef()?.goals.find(g => g.type === 'rode' && goalProgress(g, this.stats) < g.n);
    return goal?.shop && this.shops.some(s => s.kind === goal.shop) ? goal.shop : null;
  }

  trainRuns(shop: ShopSpot): boolean {
    return this.guests.trains.some(train => train.serves(shop));
  }

  // ------------------------------------------------------------ het geluid van de grote attracties
  /** Wat er bij elke attractie net te horen was: of het ritje bezig was, de vorige stand van het schip, en of de plons al klonk. */
  private heard = new WeakMap<object, { on: boolean; was: number; wet: boolean }>();
  private trackSpot = newSpot();

  /**
   * Het geluid bij een ritje: een bel bij het vertrek, en dan per attractie wat erbij hoort. De zweefmolen heeft een
   * draaiorgeltje, het schip zoeft elke keer dat het onderlangs komt, de brander van de ballon blaast, de ketting
   * van de achtbaan en de band van de wildwaterbaan tikken omhoog, de achtbaan raast in de afdaling en de boomstam
   * plonst in het water. Je hoort het alleen als de attractie in beeld is.
   */
  private rideSound(shop: ShopObj, kind: LapKind, s: RideState): void {
    const at = shopCenter(shop) as [number, number], t = lapTime(kind, s);
    let memo = this.heard.get(shop);
    if (!memo) this.heard.set(shop, (memo = { on: false, was: 0, wet: false }));
    if (t > 0 && !memo.on) sfx('ride.bell', { volume: 0.5, at });
    memo.on = t > 0;
    if (t <= 0) {
      memo.wet = false;
      memo.was = 0;
      return;
    }
    if (kind === 'swinger') {
      if (swingerGo(s) > 0.4) sfx('ride.organ', { volume: 0.35, every: 5.2, at });
    } else if (kind === 'ship') {
      // onderlangs: hoe harder het schip gaat, hoe harder het zoeft
      const a = shipAngle(s), fast = Math.min(1, Math.abs(a - memo.was) / 0.05);
      if (a * memo.was < 0 && fast > 0.3) sfx('ride.swoosh', { volume: 0.25 + 0.45 * fast, every: 0.6, at });
      memo.was = a;
    } else if (kind === 'airballoon') {
      if (balloonAt(s)[4] > 0.5) sfx('ride.burner', { volume: 0.4, every: 1.3, at });
    } else {
      const p = trainCar(this.trackSpot, kind, 0, s);
      // omhoog aan de ketting (of de band): tik, tik, tik
      if (p.dh > 0.25 && p.speed < 1.6) sfx('ride.chain', { volume: 0.3, every: 0.42, at });
      if (kind === 'coaster' && p.speed > 3.2) sfx('ride.rush', { volume: 0.4, every: 1.5, at });
      if (kind === 'flume' && !memo.wet && trackDist(trackOf('flume'), t) >= FLUME_SPLASH_AT - FLUME.gap * 0.2) {
        memo.wet = true;
        sfx('ride.bigsplash', { volume: 0.8, at });
      }
    }
  }

  /** In de glazen tunnel hoor je af en toe zacht bubbelend water, als er iemand doorheen loopt. */
  private bubbleIn = 2;
  private tunnelSound(dt: number): void {
    this.bubbleIn -= dt;
    if (this.bubbleIn > 0) return;
    this.bubbleIn = 2.2 + Math.random() * 1.6;
    const guest = this.guests.guests.find(g => this.grid.terrain[g.tile] === TUBE);
    if (guest) sfx('tunnel.bubbles', { volume: 0.35, at: [guest.gx, guest.gy] });
  }

  // ------------------------------------------------------------ de safaritrein
  /** Het verblijf naast dit station waar de jeep doorheen rijdt, en de tegel in dat verblijf waar hij staat te wachten. */
  private safariPen(x: number, y: number, w: number, h: number): { region: Region; start: number } | null {
    let best: { region: Region; start: number } | null = null, onTrail = false;
    const look = (tx: number, ty: number): void => {
      const region = this.grid.enclosureAt(tx, ty);
      // (niet in een bak van glas: daar zwemmen de dieren)
      if (!region || this.grid.penKind(region) === 5 || this.jeepBlocked(tileIndex(tx, ty))) return;
      // ligt er safarispoor tot aan het station, dan staat de jeep daar klaar; anders in het grootste verblijf
      const trail = !!this.grid.trail[tileIndex(tx, ty)];
      if (best && (onTrail || !trail) && (onTrail !== trail || region.tiles.length <= best.region.tiles.length)) return;
      best = { region, start: tileIndex(tx, ty) };
      onTrail = trail;
    };
    for (let tx = x; tx < x + w; tx++) {
      look(tx, y - 1);
      look(tx, y + h);
    }
    for (let ty = y; ty < y + h; ty++) {
      look(x - 1, ty);
      look(x + w, ty);
    }
    return best;
  }

  /**
   * Staat er op deze tegel iets waar de jeep niet overheen rijdt? Een gebouw, een slaapplek (hok, hol, grot), groot
   * speelgoed, een grote versiering of een paal van de kabelbaan. Klein spul (een voerbak, een bal, een bot, een
   * paddenstoel) telt niet: daar rijdt hij overheen.
   */
  private jeepTaken(x: number, y: number): boolean {
    const toy = this.toyAt(x, y);
    if (this.bedAt(x, y) || this.shopAt(x, y) || this.pylonAt(x, y) || (toy && !jeepOverToy(toy.kind))) return true;
    return this.decors.some(d => !d.edge && d.x === x && d.y === y && !jeepOverDecor(d.kind));
  }

  /** Kan de jeep niet over deze tegel: er staat iets groots, er ligt water of er staat een boom of rots? */
  private jeepBlocked(tile: number): boolean {
    const [x, y] = tileXY(tile);
    return this.jeepTaken(x, y) || this.solid.has(tile) || this.grid.terrain[tile] === WATER || this.grid.terrain[tile] === TUBE;
  }

  // ------------------------------------------------------------ het safarispoor
  /** Het safarispoor zoals de jeep het ziet (zie trailLinks): per tegel waar het ligt en aan welke kanten het doorloopt. */
  private trailMap(): Uint8Array {
    if (!this.grid.trail.some(v => v)) return NO_TRAIL;
    const glass = new Map<number, boolean>();
    return trailLinks(this.grid, tile => {
      if (this.jeepBlocked(tile)) return false;
      // (niet door een bak van glas: daar staat water in)
      const region = this.grid.enclosureAt(...tileXY(tile));
      if (!region) return true;
      if (!glass.has(region.id)) glass.set(region.id, this.grid.penKind(region) === 5);
      return !glass.get(region.id);
    });
  }

  /**
   * Kan hier safarispoor liggen? Niet in het water, in een bak van glas of in de glazen tunnel, en niet waar iets
   * groots staat (ook geen boom of rots). Over klein spul (een voerbak, een bal, een steen) gaat het gewoon heen.
   */
  private trailFits(x: number, y: number): boolean {
    if (!this.grid.inBounds(x, y)) return false;
    const i = tileIndex(x, y), terrain = this.grid.terrain[i];
    if (terrain === WATER || terrain === TUBE || this.tankTiles.has(i) || this.jeepTaken(x, y) || this.solid.has(i)) return false;
    const region = this.grid.enclosureAt(x, y);
    return !region || this.grid.penKind(region) !== 5;
  }

  /** Eén tegel safarispoor erbij (met een tik of een veeg). Waar het door een hek gaat, komt vanzelf een safaripoort. */
  private layTrail(x: number, y: number, first: boolean): void {
    if (!this.grid.inBounds(x, y) || this.grid.trail[tileIndex(x, y)]) return;
    if (!this.trailFits(x, y)) {
      if (first) this.nope(x + 0.5, y + 0.5);
      return;
    }
    this.grid.trail[tileIndex(x, y)] = 1;
    sfx('paint', { volume: 0.5, every: 0.09 });
    this.trailChanged();
  }

  /** Het safarispoor is veranderd: de safaripoorten, het beeld, en de jeep kijkt meteen waar hij nu langs rijdt. */
  private trailChanged(): void {
    if (trailGates(this.grid, this.trailWas)) {
      sfx('fence', { every: 0.08 });
      this.gridChanged();
    } else this.view.paintTrail(this.trailMap());
    this.jeepCheck = 0;
    for (const jeep of this.guests.jeeps) jeep.recheck();
  }

  /**
   * De tegel safarispoor onder de gum op dit punt van het scherm, of -1: er ligt geen spoor, er staat iets op, of je
   * zit vlak bij een hek (dan gaat het om het hek).
   */
  /** Ligt hier, onder de gum, een pad of spoor waar verder niets op staat (en geen hek vlakbij)? Dan wordt een veeg een veeg over pad en spoor. */
  private groundUnder(cx: number, cy: number): boolean {
    const g = this.aim(cx, cy);
    if (!g) return false;
    const x = Math.floor(g.gx), y = Math.floor(g.gy);
    if (!this.grid.inBounds(x, y) || this.taken(x, y) || this.propUnder(g.gx, g.gy)) return false;
    const t = this.grid.terrain[tileIndex(x, y)], e = nearestEdge(g.gx, g.gy, 0.3);
    return (isPath(t) || isRail(t)) && !(e && this.grid.getEdge(e) !== 0);
  }

  /**
   * De gum op pad of spoor. Spoor gaat weg en er blijft gras liggen, of op een overweg het pad dat eronder lag; een
   * pad gaat weg en er komt weer gras (of water, onder een brug of de glazen tunnel). Geeft terug of er iets weg is.
   */
  private eraseGround(x: number, y: number): boolean {
    const i = tileIndex(x, y), now = this.grid.terrain[i];
    if (isRail(now)) return this.layGround(x, y, now === CROSSING ? this.crossLook.get(i) ?? PATH : TERRAINS.indexOf('grass'));
    if (!isPath(now)) return false;
    return this.layGround(x, y, now === TERRAINS.indexOf('bridge') || now === TUBE ? WATER : TERRAINS.indexOf('grass'));
  }

  private trailUnder(cx: number, cy: number): number {
    const g = this.aim(cx, cy);
    if (!g) return -1;
    const x = Math.floor(g.gx), y = Math.floor(g.gy);
    if (!this.grid.inBounds(x, y) || !this.grid.trail[tileIndex(x, y)] || this.taken(x, y)) return -1;
    const e = nearestEdge(g.gx, g.gy, 0.3);
    return e && this.grid.getEdge(e) !== 0 ? -1 : tileIndex(x, y);
  }

  /**
   * Een safaripoort die het spoor zelf gemaakt heeft, onder de gum: het spoor aan weerskanten gaat weg en het oude
   * hek staat er weer. (Zo haalt de gum nooit per ongeluk een gat in het hek van een verblijf.)
   */
  private eraseTrailGate(e: Edge): void {
    for (const [x, y] of e.o === 'h' ? [[e.x, e.y - 1], [e.x, e.y]] : [[e.x - 1, e.y], [e.x, e.y]]) if (this.grid.inBounds(x, y)) this.grid.trail[tileIndex(x, y)] = 0;
    this.trailChanged();
  }

  /**
   * Het rondje van de jeep bij dit station. Ligt er safarispoor waar hij bij kan, dan rijdt hij dat helemaal af (zie
   * trailTour): door alle verblijven waar het doorheen loopt, door de safaripoorten en dwars over het pad, en weer
   * terug. Ligt er geen spoor: van de tegel naast het station naar de verste hoek, dan naar een tweede hoek ver van
   * allebei, en terug. Zit er een safaripoort in het hek, dan rijdt hij daar doorheen het volgende verblijf in
   * (bijvoorbeeld van de zebra's naar de leeuwen): alle verblijven die zo aan elkaar zitten doen mee. Hij rijdt om
   * voerbakken, slaapplekken, speelgoed, bomen en water heen. De hoeken zijn afgerond. Null: er ligt geen verblijf
   * naast, of het is te klein.
   */
  jeepRoute(shop: ShopSpot): JeepRoute | null {
    const pen = this.safariPen(shop.x, shop.y, shop.w ?? shop.size, shop.h ?? shop.size);
    if (!pen) return null;
    const { start } = pen, DIRS: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    // waar de jeep kan komen: de vrije tegels van dit verblijf en van elk verblijf achter een safaripoort (geen bak van glas)
    const glass = new Map<number, boolean>();
    const free = (tile: number): boolean => {
      const [x, y] = tileXY(tile), region = this.grid.enclosureAt(x, y);
      if (!region) return false;
      if (!glass.has(region.id)) glass.set(region.id, this.grid.penKind(region) === 5);
      return !glass.get(region.id) && !this.jeepBlocked(tile);
    };
    const next = (tile: number): number[] => {
      const [x, y] = tileXY(tile), out: number[] = [];
      for (const [dx, dy] of DIRS) if (this.grid.jeepStep(x, y, dx, dy) && free(tileIndex(x + dx, y + dy))) out.push(tileIndex(x + dx, y + dy));
      return out;
    };
    // hoe ver elke tegel van `from` ligt (en via welke tegel je er komt)
    const spread = (from: number): { dist: Map<number, number>; via: Map<number, number> } => {
      const dist = new Map<number, number>([[from, 0]]), via = new Map<number, number>(), queue = [from];
      for (let head = 0; head < queue.length; head++)
        for (const n of next(queue[head]))
          if (!dist.has(n)) {
            dist.set(n, dist.get(queue[head])! + 1);
            via.set(n, queue[head]);
            queue.push(n);
          }
      return { dist, via };
    };
    /** De route van `from` (het begin van `map`) naar `to`. */
    const walk = (map: { via: Map<number, number> }, from: number, to: number): number[] => {
      const out = [to];
      for (let k = to; k !== from; ) {
        k = map.via.get(k)!;
        out.push(k);
      }
      return out.reverse();
    };
    const fromStart = spread(start);
    // het safarispoor: van zijn plek naar het dichtstbijzijnde stuk spoor, het hele spoor af, en dezelfde weg terug
    let tiles: number[] = [];
    const links = this.trailMap();
    if (links !== NO_TRAIL) {
      // (de tegels staan op volgorde van afstand: het eerste stuk spoor dat lang genoeg is, is het dichtstbijzijnde;
      // een los eindje spoor van een paar tegels slaat hij over)
      const short = new Set<number>();
      for (const first of fromStart.dist.keys()) {
        if (!(links[first] & TRAIL_HERE) || short.has(first)) continue;
        const tour = trailTour(links, first);
        if (new Set(tour).size < SAFARI.trail) {
          for (const tile of tour) short.add(tile);
          continue;
        }
        const there = walk(fromStart, start, first);
        tiles = [...there, ...tour.slice(1), ...there.reverse().slice(1)];
        break;
      }
    }
    if (!tiles.length) {
      if (fromStart.dist.size < SAFARI.least) return null;
      let a = start;
      for (const [tile, d] of fromStart.dist) if (d > fromStart.dist.get(a)!) a = tile;
      const fromA = spread(a);
      let b = a, far = -1;
      for (const [tile, d] of fromA.dist) {
        const least = Math.min(d, fromStart.dist.get(tile) ?? 0);
        if (least > far) [b, far] = [tile, least];
      }
      tiles = [...walk(fromStart, start, a), ...walk(fromA, a, b).slice(1), ...walk(fromStart, start, b).reverse().slice(1)];
    }
    if (tiles.length < 5) return null;
    // de middens van de tegels, met elke hoek twee keer afgesneden: zo rijdt de jeep in ronde bochten
    let pts: [number, number][] = tiles.map(i => [tileXY(i)[0] + 0.5, tileXY(i)[1] + 0.5]);
    for (let pass = 0; pass < 2; pass++) {
      const round: [number, number][] = [pts[0]];
      for (let i = 0; i + 1 < pts.length; i++) {
        const [px, py] = pts[i], [qx, qy] = pts[i + 1];
        round.push([px + (qx - px) * 0.25, py + (qy - py) * 0.25], [px + (qx - px) * 0.75, py + (qy - py) * 0.75]);
      }
      round.push(pts[pts.length - 1]);
      pts = round;
    }
    // hoeveel dieren de gasten onderweg zien: in alle verblijven waar de jeep doorheen komt (het spoor loopt ook
    // buiten de verblijven: dat stuk telt niet mee)
    const regions = new Set(tiles.filter(i => this.grid.enclosureAt(...tileXY(i))).map(i => this.grid.regionOf[i]));
    return { key: tiles.join(','), pts: pts.flat(), animals: [...regions].reduce((n, id) => n + this.animalsIn(id).length, 0) };
  }

  jeepRuns(shop: ShopSpot): boolean {
    return !this.closed() && !this.goingHome() && this.guests.jeeps.some(jeep => jeep.shop === shop && jeep.runs);
  }

  jeepLap(shop: ShopSpot): number {
    return this.guests.jeeps.find(jeep => jeep.shop === shop)?.lap ?? 0;
  }

  /** De jeep rijdt hier langs: de dieren in de buurt kijken op. */
  jeepPass(gx: number, gy: number): void {
    for (const a of this.animals) if (Math.hypot(a.gx - gx, a.gy - gy) < SAFARI.near) a.lookAt(gx, gy);
  }

  /** Bij elk station van de safaritrein hoort een jeep; is het station weg, dan verdwijnt hij (wie erin zat, stapt uit). */
  private jeepCheck = 0;
  private updateJeeps(dt: number): void {
    this.jeepCheck -= dt;
    if (this.jeepCheck <= 0) {
      this.jeepCheck = 1;
      const stations = this.shops.filter(s => s.kind === 'safari');
      // (het safarispoor in beeld: ook als er iets veranderd is waar het spoor zelf niet van weet)
      this.view.paintTrail(this.trailMap());
      for (const jeep of this.guests.jeeps)
        if (!stations.includes(jeep.shop as ShopObj)) {
          jeep.empty(this, this.guests.reached);
          this.view.scene.remove(jeep.model);
        }
      this.guests.jeeps = this.guests.jeeps.filter(jeep => stations.includes(jeep.shop as ShopObj));
      for (const shop of stations) if (!this.guests.jeeps.some(jeep => jeep.shop === shop)) this.guests.jeeps.push(new Jeep(shop, this.view.makeJeep()));
      // een station zonder verblijf ernaast (of met een te klein verblijf): een bordje erboven, en de bouwer legt het één keer uit
      const idle = stations.find(shop => !this.jeepRoute(shop));
      if (idle && !this.told.has('safari')) {
        this.told.add('safari');
        this.lines.push(say.safariWhere());
      }
    }
    // het safarispoor is bijna niet te zien; het licht op zolang je ermee bezig bent (het station of het spoor in de
    // hand, het hek of de gum) en even als je er iets op wilt zetten
    this.trailFlash = Math.max(0, this.trailFlash - dt);
    const ride = this.tool === 'rides' && (this.option.ride === 'safari' || this.option.ride === TRAIL_PICK);
    this.view.stepTrail(ride || this.tool === 'erase' || this.tool === 'fence' || this.trailFlash > 0, dt);
    // de safaripoort zwaait open als de jeep eraan komt, met zwaailichten en een piepje
    for (const at of this.view.liftSafariGates(this.guests.jeeps.filter(jeep => jeep.driving).flatMap(jeep => [jeep.gx, jeep.gy]), dt)) sfx('gate.open', { volume: 0.6, at });
    for (const jeep of this.guests.jeeps) {
      if (jeep.departed) {
        jeep.departed = false;
        sfx('ride.horn', { volume: 0.6, at: [jeep.gx, jeep.gy] });
      }
      // het brommen van de motor, zolang hij rijdt
      if (jeep.driving) sfx('ride.jeep', { volume: 0.25 + 0.2 * jeep.pace, every: 1.9, at: [jeep.gx, jeep.gy] });
    }
  }

  // ------------------------------------------------------------ de dierenshow
  /** Hoe ver de show bij deze tribune is: 0 = er is geen show, 1 = de gasten komen zitten, 2 = de kunstjes. */
  showLive(shop: ShopSpot): number {
    const phase = (shop as ShopObj).show?.clock.phase;
    return phase === 'tricks' ? 2 : phase === 'call' ? 1 : 0;
  }

  /** Een gast heeft de hele show gezien: een munt in de kas. */
  showPaid(shop: ShopSpot, guest: Guest): void {
    this.soldAt.show = (this.soldAt.show ?? 0) + 1;
    this.earn(1, guest.gx, guest.gy);
    sfx('cheer', { volume: 0.35, every: 4, at: shopCenter(shop) });
  }

  private showState(shop: ShopObj): NonNullable<ShopObj['show']> {
    return (shop.show ??= { clock: newShow(), n: 0, next: 0, toss: null, badge: null, mood: '' });
  }

  /** Kan er nu een show zijn? Het park is open en de gasten gaan nog niet naar huis. */
  private showOpen(shop: ShopObj): boolean {
    return this.has('paths') && !shop.off && !this.closed() && !this.goingHome();
  }

  /** Het verblijf bij de tribune en hoe het met de dieren van de show daarin gaat. */
  private showCast(shop: ShopObj): { pool: { side: number; region: Region } | null; stars: Animal[]; ready: ReturnType<typeof showReady> } {
    const pool = this.showPool(shop.x, shop.y, ...shopTiles(shop));
    const stars = pool ? this.showAnimals(pool.region.id) : [];
    // overdag liggen de dieren vaak even te rusten: bij de bel worden ze wakker. Alleen 's nachts slapen ze echt
    return { pool, stars, ready: showReady(stars.map(a => ({ happy: a.happy, sick: a.sick, sleeping: a.sleeping && this.isNight() }))) };
  }

  /** Een tik op 'Nu een show!': de show begint over een paar tellen. Kunnen de dieren niet, dan zie je waarom. */
  private showNow(shop: ShopObj): void {
    const [cx, cy] = blockCenter(shop), { ready } = this.showCast(shop);
    if (ready !== 'ok' || !this.showOpen(shop)) {
      this.floatAt(icon(ready === 'sleep' ? 'sleep' : ready === 'ok' ? 'cross' : 'smile_bad'), cx, cy, 1.9);
      sfx('nope', { every: 0.3 });
      return;
    }
    if (showSoon(this.showState(shop).clock)) {
      this.floatAt(icon('show'), cx, cy, 1.9);
      sfx('tap');
    }
  }

  /** Onder de naam in het menu van de tribune: een klokje met hoe lang het nog duurt tot de volgende show. */
  private showCountdown(shop: ShopObj): string {
    const c = this.showState(shop).clock;
    if (c.phase !== 'wait') return `<b class="ask">${icon('show')}</b>`;
    const left = Math.max(0, Math.ceil(c.left));
    return `<b class="ask">${icon('clock')} ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</b>`;
  }

  /** Het speelgoed voor het kunstje met speelgoed: de hoepel of de bal als die er is, anders iets wat dit dier leuk vindt. */
  private showToy(a: Animal, regionId: number): ToyObj | null {
    const here = this.toys.filter(toy => this.grid.regionOf[tileIndex(toy.x, toy.y)] === regionId);
    return here.find(toy => (toy.kind === 'hoop' || toy.kind === 'ball') && likesToy(a.species, toy.kind)) ?? here.find(toy => likesToy(a.species, toy.kind)) ?? null;
  }

  /** Waar de trainer van deze tribune staat: op het podium aan de kant van het verblijf (`side`: 0 = zuid, 1 = oost, 2 = noord, 3 = west). */
  private trainerSpot(shop: ShopObj, side: number): [number, number, number] {
    const [cx, cy] = blockCenter(shop), [dx, dy] = [[0, 1], [1, 0], [0, -1], [-1, 0]][side], reach = -TRAINER_AT.z;
    return [cx + dx * reach, cy + dy * reach, TRAINER_HAND];
  }

  /** De trainer gooit elk dier van de show een hapje toe: ze springen op en vangen het in de lucht. */
  private showTreats(shop: ShopObj, side: number, stars: Animal[]): void {
    const from = this.trainerSpot(shop, side);
    for (const a of stars) {
      if (!a.careable || a.sleeping) continue;
      const seconds = flightTime(Math.hypot(a.px - from[0], a.py - from[1]));
      const height = a.awaitTreat(from[0], from[1], seconds - CATCH.up / 2);
      this.fx.throwTreat(treatFor(a.species), from, () => [a.px, a.py, height], seconds, () => {
        if (!this.animals.includes(a)) return;
        // gevangen: het dier is er een poosje extra blij van
        a.glee = Math.max(a.glee, SHOW_GLEE);
        sfx('guest.bite', { volume: 0.4, every: 0.3, at: [a.gx, a.gy] });
      });
    }
    sfx('tap', { rate: 1.3, volume: 0.5, at: [from[0], from[1]] });
  }

  /** De finale: confetti boven het podium en het verblijf, en de gasten op de tribune juichen. */
  private showBang(shop: ShopObj, side: number, stars: Animal[]): void {
    const [cx, cy] = blockCenter(shop), [tx, ty] = this.trainerSpot(shop, side);
    for (let k = 0; k < 5; k++) this.view.burst(tx + (Math.random() - 0.5) * 2, ty + (Math.random() - 0.5) * 0.6, 1.3 + Math.random() * 0.8, PARTY.colors[k % PARTY.colors.length], 8);
    for (const a of stars) this.view.burst(a.px, a.py, a.top + 0.3, PARTY.colors[Math.floor(Math.random() * PARTY.colors.length)], 6);
    sfx('cheer', { volume: 0.45, every: 2, at: [cx, cy] });
    this.guests.cheerNear(cx, cy, 2.5);
  }

  /**
   * Elk beeldje: de klok van de show bij elke tribune. Als het tijd is, klinkt de bel, zwaait de trainer en komen de
   * gasten in de buurt zitten. Daarna loopt het programma (zie SHOW_ROUTINE): de trainer geeft een sein en de dieren
   * doen hun kunstje, samen of om de beurt, vangen een hapje en sluiten af met een finale. Kunnen ze niet
   * (verdrietig, ziek of in slaap), dan gaat de show niet door en staat er een sip gezichtje of zzz boven de tribune.
   */
  private updateShows(dt: number): void {
    for (const shop of this.shops) {
      if (shop.kind !== 'show') continue;
      const s = this.showState(shop), open = this.showOpen(shop), { pool, stars, ready } = this.showCast(shop);
      const [cx, cy] = blockCenter(shop), trainer = shop.trainer;
      // de bankjes kijken naar het water (ook in een geladen spel, waar de dieren pas na de tribune terugkomen)
      const facing = pool ? (pool.side + 2) % 4 : null;
      if (facing !== null && !shop.manual && shop.rot !== facing) {
        shop.rot = facing;
        this.view.poseShop(shop.mesh, shop.x, shop.y, shop.kind, undefined, facing);
      }
      const what = showTick(s.clock, dt, open, ready === 'ok');
      if (what === 'call') {
        // de bel: kom kijken! De gasten in de buurt lopen naar de tribune
        sfx('alarm', { volume: 0.6, at: [cx, cy] });
        this.floatAt(icon('show'), cx, cy, 1.9);
        this.guests.callToShow(shop, SHOW_TIME.reach);
        trainer?.cue('call');
        // wie lag te rusten, staat op voor de show
        stars.forEach((a, i) => a.dawn(0.3 + i * 0.4));
        // de eerste keer roept de gastvrouw het ook nog
        if (!this.told.has('show.first')) {
          this.told.add('show.first');
          this.lines.push(this.lineAbout(say.showFirst(), { gx: cx, gy: cy }));
        }
      } else if (what === 'tricks') {
        s.n = 0;
        s.next = 0;
        s.toss = null;
      } else if (what === 'end') {
        // klaar: applaus, en de trainer buigt
        sfx('cheer', { volume: 0.5, every: 2, at: [cx, cy] });
        this.guests.cheerNear(cx, cy, 2.5);
        trainer?.cue('bow');
      } else if (what === 'skip') {
        sfx('sad', { volume: 0.4, at: [cx, cy] });
        trainer?.cue('idle');
      }
      if (s.clock.phase === 'tricks' && pool) {
        s.next -= dt;
        if (s.next <= 0) {
          // het volgende kunstje van het programma: de trainer geeft het sein
          const act = SHOW_ROUTINE[s.n % SHOW_ROUTINE.length], moves = showMoves(s.n, stars.length);
          s.next = act.secs;
          trainer?.cue(act.cue);
          // een hapje gooit de trainer zelf (even later, als hij heeft uitgehaald); de rest doen de dieren
          if (act.move === 'fish') s.toss = TOSS_AFTER;
          else stars.forEach((a, i) => a.showTrick(this, moves[i], moves[i] === 'toy' ? this.showToy(a, pool.region.id) : null, cx, cy));
          if (showFinale(s.n)) this.showBang(shop, pool.side, stars);
          s.n++;
        }
        if (s.toss !== null && (s.toss -= dt) <= 0) {
          s.toss = null;
          this.showTreats(shop, pool.side, stars);
        }
      }
      // de trainer staat op het podium zolang het park open is en er dieren voor een show zijn
      trainer?.update(dt, open && !!pool && ready !== 'none');
      // het bordje boven de tribune: sip (of zzz) als de dieren nu niet kunnen
      const mood = ready === 'ok' || !open ? '' : ready === 'sleep' ? 'sleep' : 'smile_bad';
      if (mood !== s.mood) {
        s.mood = mood;
        s.badge ??= this.hud.makeBadge('');
        if (mood) s.badge.innerHTML = icon(mood as IconId);
      }
      if (s.badge) {
        s.badge.hidden = !mood;
        if (mood) {
          const p = this.view.toScreen(cx, cy, 2.1);
          s.badge.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
        }
      }
    }
  }

  binned(bin: ShopSpot): void {
    this.view.flapLid((bin as ShopObj).mesh);
    // het propje ritselt en ploft in de bak
    sfx('park.bin', { volume: 0.25, every: 4, at: shopCenter(bin) });
  }

  // ------------------------------------------------------------ dingen in het park waar gasten iets mee doen
  private sightList: Sight[] = [];
  private sightOf = new Map<object, Sight>();
  private sightsAt = -9;

  /**
   * De versieringen, bloembakken en afvalbakken waar gasten naartoe lopen (zie SIGHT bij de gasten), elk met de
   * tegels ernaast. Om de anderhalve tel opnieuw uitgezocht; een ding houdt hetzelfde object zolang het er staat.
   */
  sights(): Sight[] {
    if (Math.abs(this.clock - this.sightsAt) < 1.5) return this.sightList;
    this.sightsAt = this.clock;
    for (const s of this.sightList) s.gone = true;
    const list: Sight[] = [];
    const add = (ref: object, kind: string, x: number, y: number, around: number[], rot: number): void => {
      // (niet vanaf een overweg: daar blijft niemand staan)
      const tiles = around.filter(i => !isRail(this.grid.terrain[i]));
      let s = this.sightOf.get(ref);
      if (!s) this.sightOf.set(ref, (s = { ref, kind, x, y, tiles, rot, n: 0, used: 0, gone: false }));
      s.x = x;
      s.y = y;
      s.tiles = tiles;
      s.rot = rot;
      s.gone = false;
      list.push(s);
    };
    for (const d of this.decors) {
      if (!SIGHT[d.kind]) continue;
      const [x, y] = this.decorPos(d);
      add(d, d.kind, x, y, d.edge ? spotTiles({ o: d.edge, x: d.x, y: d.y }).filter(([tx, ty]) => this.grid.inBounds(tx, ty)).map(([tx, ty]) => tileIndex(tx, ty)) : this.grid.neighbors(tileIndex(d.x, d.y)), d.rot ?? 0);
    }
    for (const sh of this.shops) {
      if (!sh.edge || (sh.kind !== 'flowers' && sh.kind !== 'bin')) continue;
      const [x, y] = edgePose(sh);
      add(sh, sh.kind, x, y, edgeSides(sh), 0);
    }
    // een grote hoop blaadjes en de sneeuwpoppen die de speler zelf bouwde
    this.park.sights(add);
    // wat weg is, blijft `gone`: een gast die ernaartoe liep, loopt dan gewoon door
    for (const s of this.sightList) if (s.gone) this.sightOf.delete(s.ref);
    this.sightList = list;
    return list;
  }

  /** Een gast doet iets met een ding in het park: het beweegt even mee, net als wanneer de speler erop tikt (zonder het tikje, wel met het geluid van het ding zelf). */
  sightUsed(sight: Sight): void {
    if (this.park.used(sight)) return;
    if (sight.kind === 'bin') {
      if (this.shops.includes(sight.ref as ShopObj)) this.binned(sight.ref as ShopObj);
      return;
    }
    const decor = sight.ref as DecorObj, kind = decor.kind;
    if (!this.decors.includes(decor)) return;
    const moves = kind === 'pond' || kind === 'well' || kind === 'pump' || kind === 'birdbath' || kind === 'campfire' || kind === 'snowman' || kind === 'scarecrow' || kind === 'windmill' || kind === 'guestbook';
    if (!moves) return;
    this.view.pokeDecor(decor.mesh, kind, this.clock);
    if (kind === 'pond' || kind === 'pump') this.view.splash(sight.x, sight.y);
    else if (kind === 'birdbath') this.view.burst(sight.x, sight.y, 0.7, 0xcfeaff, 3);
    // een sneeuwballetje tegen de sneeuwpop
    else if (kind === 'snowman') this.view.burst(sight.x, sight.y, 0.7, 0xffffff, 4);
    // de pomp piept en geeft water, de kikker plonst in de vijver, het vuur knettert even op
    if (kind === 'pump') sfx('park.pump', { volume: 0.3, every: 2.2, at: [sight.x, sight.y] });
    else if (kind === 'pond') sfx('park.splash', { volume: 0.22, every: 3, at: [sight.x, sight.y] });
    else if (kind === 'campfire') sfx('park.fire', { volume: 0.3, every: 5, at: [sight.x, sight.y] });
    // een nieuwe tekening in het gastenboek
    if (kind === 'guestbook') this.floatAt(icon('heart'), sight.x, sight.y, 1.1);
  }

  /** Een plons in de vijver of de fontein. Met een muntje erbij glinstert het even, en heel af en toe verdient het park er een munt aan. */
  plons(gx: number, gy: number, height: number, coin: boolean): void {
    if (height > 0) this.view.burst(gx, gy, height, 0xcfeaff, 4);
    else this.view.splash(gx, gy);
    // een muntje maakt een klein plopje, een hand of een stukje brood een plons
    sfx(coin ? 'park.coinplop' : 'park.splash', { volume: coin ? 0.3 : 0.22, every: coin ? 2 : 3, at: [gx, gy] });
    if (!coin) return;
    this.view.burst(gx, gy, height, 0xffd23f, 1);
    if (Math.random() < 0.2) this.earn(1, gx, gy);
  }

  /** In de avond, de nacht en de winter is het fris: dan is het kampvuur extra fijn. */
  chilly(): boolean {
    return this.night > 0.4 || this.season === 'winter';
  }

  // ------------------------------------------------------------ de kinderboerderij
  pettingPen(regionId: number): boolean {
    return this.petRegions.has(regionId);
  }

  pettingSpots(): PetSpot[] {
    return this.petSpots;
  }

  /**
   * Welke verblijven zijn een kinderboerderij (wit hekje rondom), en waar kunnen gasten naar binnen? Dat kan als
   * er alleen boerderijdieren wonen, het verblijf groot genoeg is en er een poortje aan het pad zit.
   */
  private syncPets(): void {
    const regions = new Set<number>();
    const spots: PetSpot[] = [];
    let small = false, gateless = false;
    for (const pen of this.pens) {
      if (this.grid.penKind(pen.region) !== 7) continue;
      regions.add(pen.region.id);
      const here = this.animalsIn(pen.region.id);
      if (!here.length || here.some(a => !PETTABLE.includes(a.species))) continue;
      if (pen.region.tiles.length < PETTING_MIN) {
        small = true;
        continue;
      }
      const inside = new Set(pen.region.tiles);
      const free = pen.region.tiles.filter(i => !this.taken(...tileXY(i)));
      let gates = 0;
      for (const e of this.grid.borderEdges(pen.region)) {
        if (this.grid.getEdge(e) !== 8) continue;
        gates++;
        const sides: [number, number][] = e.o === 'h' ? [[e.x, e.y - 1], [e.x, e.y]] : [[e.x - 1, e.y], [e.x, e.y]];
        const [a, b] = sides.map(([x, y]) => (this.grid.inBounds(x, y) ? tileIndex(x, y) : -1));
        const inn = inside.has(a) ? a : b, out = inn === a ? b : a;
        // (een poortje dat op een overweg uitkomt telt niet: daar kun je niet staan wachten)
        if (out < 0 || !isPath(this.grid.terrain[out]) || isRail(this.grid.terrain[out]) || !free.length) continue;
        const old = this.petSpots.find(sp => sp.inn === inn && sp.out === out);
        if (old) {
          old.region = pen.region.id;
          old.tiles = free;
          spots.push(old);
        } else spots.push({ out, inn, region: pen.region.id, tiles: free, count: 0 });
      }
      if (!gates) gateless = true;
    }
    this.petRegions = regions;
    // een kinderboerderij die er al stond toen je het spel opende, is niet nieuw: dan zegt niemand dat hij open is
    if (spots.length && !this.petSpots.length && this.guests.open && !(this.resumed && this.clock < 8)) this.mention(say.pettingOpen(), 600);
    this.petSpots = spots;
    if (small) this.alert(say.pettingSmall(), 400);
    else if (gateless) this.alert(say.pettingGate(), 400);
  }

  /** Een gast staat in de kinderboerderij: het dichtstbijzijnde dier komt naar hem toe en laat zich aaien en voeren. */
  petAt(spot: PetSpot, guest: Guest): [number, number] | null {
    const here = this.animalsIn(spot.region).filter(a => !a.sick && !a.sleeping).sort((p, q) => Math.hypot(p.gx - guest.gx, p.gy - guest.gy) - Math.hypot(q.gx - guest.gx, q.gy - guest.gy));
    const a = here.find(x => x.comeTo(this, guest.gx, guest.gy)) ?? here[0];
    if (!a) return null;
    this.floatAt(icon('petting'), guest.gx, guest.gy, guest.height + 0.3);
    setTimeout(() => {
      if (this.animals.includes(a)) this.floatAt(icon('heart'), a.gx, a.gy, a.top + 0.2);
    }, 2200);
    // de gast koopt een zakje voer: het dier heeft minder honger en er komt een munt in de kas
    a.hunger = Math.max(0, a.hunger - 0.12);
    if (Math.random() < 0.4) this.earn(1, guest.gx, guest.gy);
    return [a.gx, a.gy];
  }

  /** De uitleg van de kinderboerderij in vier stappen. */
  private showPettingGuide(): void {
    this.told.add('petting');
    this.hud.showGuide(t('guide.petting.title'), [
      { icon: icon('picket'), text: t('guide.petting.1') },
      { icon: icon('petgate'), text: t('guide.petting.2') },
      { icon: speciesIcon('goat') + speciesIcon('rabbit'), text: t('guide.petting.3') },
      { icon: icon('petting'), text: t('guide.petting.4') },
    ], t('guide.ok'));
  }

  // ------------------------------------------------------------ bijzondere gasten
  /**
   * Af en toe gebeurt er iets in het park: een schoolklas, een verjaardag, een beroemde gast, een verdwaald kind,
   * een vrachtwagen met voer, een fotograaf van de krant, of iemand van het park zelf die hulp vraagt (zie EVENTS).
   * Bij de meeste hoort een kaartje: tik je erop, dan help je met een puzzeltje (een som, een woord, iets op
   * volgorde, of de klas de weg wijzen). Gaat het goed, dan is er een beloning; gaat het mis of klik je het weg,
   * dan gebeurt er verder niets ergs.
   */
  private specialGuests(dt: number, crowd: number): void {
    // een kaartje blijft niet eeuwig liggen, en de klas wacht niet eeuwig tot je de weg wijst
    if (this.offer && this.clock > this.offer.until) this.closeOffer();
    if (this.guideAsk && (this.clock > this.guideAsk.until || !this.guests.guests.includes(this.guideAsk.teacher))) {
      this.guideAsk = null;
      this.hud.hideOffer();
    }
    // na tien uur 's avonds komt er geen klas meer binnen en gebeurt er niets nieuws: iedereen gaat naar huis
    // (en tijdens het avondfeest komt er ook niets tussendoor)
    if (this.goingHome() || this.party) {
      this.classDue = null;
      return;
    }
    // de bus staat voor de poort (of blijft te lang weg): de klas stapt uit, en de juf of meester vraagt om hulp
    if (this.classDue && (this.road.busStopped() || this.clock > this.classDue.until)) {
      const due = this.classDue, [ex, ey] = tileXY(ENTRANCE);
      this.classDue = null;
      const group = this.guests.spawnClass(due.n, TEACHER_SHIRT[due.teacher], this.road.busStopped());
      if (group) {
        this.classTeacher.set(group, due.teacher);
        // een hele klas betaalt samen entree
        this.earn(3 + this.classFans, ex + 0.5, ey + 0.5);
        this.offerEvent('schoolclass', group);
      }
      return;
    }
    if (!this.guests.open || crowd < 4 || this.celebrating || this.offer || this.guideAsk || this.classDue) return;
    this.eventIn -= dt;
    if (this.eventIn > 0) return;
    // er wordt nog gepraat of het was net druk: de gebeurtenis komt zo, als het weer rustig is
    if (this.hud.speaking || this.lines.length || this.lines.busy(this.clock) >= CALM.eventBelow) {
      this.eventIn = CALM.eventRetry;
      return;
    }
    this.eventIn = 210 + Math.random() * 150;
    const busyPens = this.pens.filter(p => this.animalsIn(p.region.id).length).length;
    // de verzorger telt de dieren alleen als het donker wordt
    const kinds = EVENT_KINDS.filter(k =>
      this.has(k === 'lost' ? k : EVENTS[k].from) && k !== this.lastEvent
      && (k !== 'party' || this.shops.some(sh => PLAY.includes(sh.kind))) && (k !== 'schoolclass' || busyPens >= 2)
      && (k !== 'bedtime' || this.night > 0.3) && (k !== 'guess' || !!this.guessGuest()));
    // een klas die het leuk had, vertelt het door op school: dan komt er vaker een klas
    if (kinds.includes('schoolclass')) for (let i = 0; i < this.classFans; i++) kinds.push('schoolclass');
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    if (!kind) return;
    this.lastEvent = kind;
    if (kind === 'lost') {
      // een kind zoekt een dier en papa of mama wacht daar (zie startLost); kan dat niet, dan gaat het niet door
      this.startLost();
      return;
    }
    // hoe liever de klassen komen, hoe groter de klas; er komt een juf of een meester mee
    const teacher = TEACHERS[Math.floor(Math.random() * TEACHERS.length)];
    if (kind === 'schoolclass') {
      // de schoolbus komt eraan: de klas stapt pas uit als hij voor de poort stilstaat (zie hierboven)
      this.road.callBus();
      this.classDue = { n: 5 + this.classFans + Math.floor(Math.random() * 3), teacher, until: this.clock + 45 };
      return;
    }
    const group = kind === 'party' ? this.guests.spawnParty() : kind === 'celeb' ? this.guests.spawnStar() : kind === 'guess' ? this.guessGuest() : null;
    // een feestje of een beroemde gast komt niet als het park dicht is
    if (!group && (kind === 'party' || kind === 'celeb' || kind === 'guess')) return;
    // de vrachtwagen met voer staat een poosje voor de poort
    if (kind === 'delivery') this.road.callTruck();
    this.offerEvent(kind, group);
  }

  /**
   * Een zin bij een evenement: nooit dezelfde variant als de vorige keer. `teacher`: wie er praat bij een klas.
   * `says`: het puzzeltje heeft eigen zinnen; heeft het er geen voor dit moment, dan klinkt die van het evenement.
   */
  private eventLine(event: string, part: EventPart, teacher?: TeacherId, says?: string): Line {
    const id = says && EVENT_SAYS[says]?.[part] ? says : event;
    const n = EVENT_SAYS[id][part], key = `${id}.${part}`;
    let i = Math.floor(Math.random() * n);
    // dezelfde als de vorige keer? Dan een van de andere
    if (n > 1 && i === this.lastSaid.get(key)) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
    this.lastSaid.set(key, i);
    return say.event(id, part, i, teacher);
  }

  /** Wat deze klas vraagt: iets anders dan de vorige klas. De weg wijzen kan alleen als er een dier te kiezen is. */
  private classTask(): { task: ClassTask; species: SpeciesId | null } {
    const species = this.guideSpecies();
    // de allereerste klassen vragen iets eenvoudigs: een som, of de weg
    const tasks: ClassTask[] = this.level > FEATURE.schoolclass ? ['sum', 'count', 'draw', 'line', 'quiz', 'game'] : ['sum'];
    // de weg wijzen telt dubbel: dat spel is in het park zelf en mag vaak komen
    if (species) tasks.push('guide', 'guide');
    const fresh = tasks.filter(k => k !== this.lastTask);
    const list = fresh.length ? fresh : tasks;
    const task = list[Math.floor(Math.random() * list.length)];
    this.lastTask = task;
    return { task, species: task === 'guide' ? species : null };
  }

  /**
   * Het kaartje komt in beeld, met het geluid van het evenement, en wie erbij hoort vraagt om hulp (bij een klas de
   * juf of de meester). Tik op het kaartje om te helpen, of klik het weg.
   */
  private offerEvent(kind: CardEvent, who: Guest | null): void {
    const def = EVENTS[kind];
    // een klas komt elke keer met iets anders
    const { task, species } = kind === 'schoolclass' ? this.classTask() : { task: null, species: null };
    const plan = task && task !== 'guide' ? CLASS_TASKS[task] : null;
    // de weg wijzen is in het park zelf: daar hoort geen puzzeltje bij
    const { says, label, ...mini } = task === 'guide' ? def.minis[0] : (kind === 'guess' && who ? this.guessMini(who) : null) ?? this.pickMini(plan ? `class.${task}` : kind, plan?.minis ?? def.minis);
    const picture = icon(def.icon);
    const line = this.eventLine(task ? `class.${task}` : kind, 'ask', who ? this.classTeacher.get(who) : undefined, says);
    // gaat het over gasten in het park, dan brengt een tik op de vraag je naar ze toe
    const ask = who ? this.lineAbout(line, who) : line;
    sfx(def.sound, { volume: 0.5 });
    // de vraag hoort bij het kaartje dat nu in beeld komt
    this.lines.push(ask, 'soon');
    if (!this.told.has('event')) {
      this.told.add('event');
      this.lines.push(say.eventNew());
    }
    this.offer = { kind, who, until: this.clock + 50, ask };
    this.hud.showOffer(picture, t(plan?.label ?? label ?? `event.${kind}`), () => {
      // er ligt al een kaart met een spelletje: het kaartje wacht tot die klaar is
      if (this.playing()) return;
      this.closeOffer();
      // zolang je de kisten telt, blijft de vrachtwagen bij de poort staan
      if (kind === 'delivery') this.road.callTruck();
      if (species && who) return this.startGuide(species, who);
      this.hud.hush();
      // wie om hulp vroeg, leest ook de uitleg van het puzzeltje voor; de vragen gaan het liefst over je eigen dieren
      playMini({
        ...mini, picture, park: this.parkSpecies(), sound: sp => animalSound(sp, false, 1), say: text => void playVoice(voiceId(line.who, text)),
        onDone: r => this.endEvent(kind, who, r.skipped ? 'skip' : r.won ? 'won' : 'lost', false, says),
      });
    }, () => this.closeOffer());
  }

  /** Bij elk kaartje de puzzeltjes die al geweest zijn, en de soort van het laatste puzzeltje: zo is het steeds iets anders. */
  private usedMinis = new Map<string, MiniSetup[]>();
  private lastMiniKind: MiniKind | '' = '';

  /** Kiest het puzzeltje voor dit kaartje (`key`: het evenement of wat de klas vraagt). Zonder geluid komt er geen geluidspuzzel. */
  private pickMini(key: string, minis: MiniSetup[]): MiniSetup {
    const used = this.usedMinis.get(key) ?? [];
    const mini = pickSetup(minis, used, this.lastMiniKind, m => this.miniFits(m.kind));
    // allemaal geweest: dan begint het rondje opnieuw, met dit puzzeltje als laatste
    this.usedMinis.set(key, minis.every(m => m === mini || used.includes(m)) ? [mini] : [...used, mini]);
    this.lastMiniKind = mini.kind;
    return mini;
  }

  /**
   * Kan dit puzzeltje nu? Zonder geluid geen 'welk dier maakt dit geluid'; warm of koud pas als je de warmtelamp en het
   * ijsblok kent; het aquarium poetsen alleen als er een aquarium met dieren is.
   */
  private miniFits(kind: MiniKind): boolean {
    if (kind === 'sound') return !isMuted();
    if (kind === 'climate') return this.has('climate');
    if (kind === 'tank') return this.animals.some(a => AQUATIC.includes(a.species));
    return true;
  }

  /** Het kaartje is aangetikt, weggeklikt of te lang blijven liggen. Wegklikken: het evenement gaat gewoon door, zonder beloning. */
  private closeOffer(): void {
    // stond de vraag nog in de rij, dan hoeft hij niet meer te klinken
    const ask = this.offer?.ask;
    // de vrachtwagen met voer hoeft niet langer te wachten (wie het kaartje aantikt, houdt hem weer vast: zie offerEvent)
    if (this.offer?.kind === 'delivery') this.road.releaseTruck();
    this.lines.drop(l => l === ask);
    this.offer = null;
    this.hud.hideOffer();
  }

  /** Een padtegel waar je deze diersoort kunt zien. */
  private guideSpot(sp: SpeciesId): number | null {
    return this.tourSpots().find(tile => this.viewScore(tile)?.species.includes(sp)) ?? null;
  }

  /** Een dier waar de klas naar kan vragen: het moet vanaf het pad te zien zijn, en er moet iets te kiezen zijn. */
  private guideSpecies(): SpeciesId | null {
    const seen = [...new Set(this.animals.filter(a => !a.escaped).map(a => a.species))].filter(sp => this.guideSpot(sp) !== null);
    return seen.length >= 2 ? seen[Math.floor(Math.random() * seen.length)] : null;
  }

  /** De klas zoekt een dier: het plaatje van het dier blijft in beeld tot je op het goede verblijf tikt. */
  private startGuide(species: SpeciesId, teacher: Guest): void {
    this.guideAsk = { species, teacher, until: this.clock + 45 };
    this.hud.showOffer(speciesIcon(species), t('event.guide'), null, () => {
      this.guideAsk = null;
      this.hud.hideOffer();
    });
    this.sayNow(this.lineAbout(this.eventLine('class.go', 'ask', this.classTeacher.get(teacher)), teacher));
  }

  /** Een tik terwijl de klas een dier zoekt. Geeft terug of de tik daarmee af is (op een verblijf met dieren). */
  private guideTap(gx: number, gy: number): boolean {
    const ask = this.guideAsk;
    const region = this.grid.enclosureAt(Math.floor(gx), Math.floor(gy));
    const here = region ? this.animalsIn(region.id) : [];
    if (!ask || !here.length) return false;
    // het verkeerde verblijf: gewoon nog een keer proberen
    if (!here.some(a => a.species === ask.species)) {
      this.nope(gx, gy);
      return true;
    }
    this.guideAsk = null;
    this.hud.hideOffer();
    const tile = this.guideSpot(ask.species);
    if (tile !== null) ask.teacher.sendTo = tile;
    this.endEvent('schoolclass', ask.teacher, 'won', true);
    return true;
  }

  /**
   * Het puzzeltje is af. Goed gedaan: de gasten juichen, er is confetti en een beloning die bij het evenement past
   * (munten, een blije klas die vaker terugkomt, of een tijdje meer gasten). Niet gelukt: een sip geluidje en geen
   * beloning. Weggeklikt: er gebeurt niets.
   */
  private endEvent(kind: CardEvent, who: Guest | null, how: 'won' | 'lost' | 'skip', guided = false, says?: string): void {
    if (kind === 'delivery') this.road.releaseTruck();
    if (how === 'skip') return;
    const def = EVENTS[kind];
    const here = who && this.guests.guests.includes(who) ? who : null;
    const [ex, ey] = tileXY(ENTRANCE);
    const gx = here ? here.gx : ex + 0.5, gy = here ? here.gy : ey + 0.5;
    const won = how === 'won';
    // bij een klas zegt de juf of de meester van die klas hoe het ging
    const event = kind === 'schoolclass' ? (guided ? 'class.guide' : 'class') : kind;
    const line = this.eventLine(event, won ? 'good' : 'bad', who ? this.classTeacher.get(who) : undefined, says);
    this.sayNow(here ? this.lineAbout(line, here) : line);
    if (!won) {
      sfx('sad', { volume: 0.4 });
      if (kind === 'schoolclass') this.classFans = Math.max(0, this.classFans - 1);
      if (kind === 'celeb' && here) here.fun = Math.max(0, here.fun - 0.2);
      return;
    }
    sfx('cheer', { volume: 0.4 });
    this.guests.cheerNear(gx, gy, 3.5);
    for (let k = 0; k < 5; k++) setTimeout(() => this.view.burst(gx + (Math.random() - 0.5) * 1.6, gy + (Math.random() - 0.5) * 1.6, 1.2, [0xe0584f, 0xffd23f, 0x4a90e2, 0x6cc04a, 0xf06aa6][k], 6), k * 250);
    if (kind === 'schoolclass') {
      this.classFans = Math.min(3, this.classFans + 1);
      // de kinderen zijn blij: een hartje boven elk kind
      for (const kid of this.guests.guests)
        if (kid.leader === here) {
          kid.fun = Math.min(1, kid.fun + 0.3);
          this.floatAt(icon('heart'), kid.gx, kid.gy, kid.height + 0.3);
        }
    }
    // de beroemde gast gaat straks blij naar huis: dan komen er meer gasten
    if (kind === 'celeb' && here) here.fun = 1;
    if (kind === 'guess' && here) this.guessWon(here);
    if (kind === 'photo') sfx('camera');
    // de beloning: munten, of een tijdje meer gasten (een foto in de krant, een trotse burgemeester)
    if (def.coins) this.earn(def.coins, gx, gy);
    if (def.boost) this.boostUntil = Math.max(this.boostUntil, this.clock + def.boost);
  }

  /** De schoolklas gaat naar huis: de juf of meester zegt hoe het was. Was het leuk, dan komt er vaker een klas. */
  classLeft(teacher: Guest, happy: boolean): void {
    this.mention(this.eventLine('class.bye', happy ? 'good' : 'bad', this.classTeacher.get(teacher)), 60);
    if (happy && this.classFans < 2) this.classFans++;
  }

  /** Het verjaardagsgroepje is er: slingers en taart bij het speeltoestel, en iedereen in de buurt juicht mee. */
  partyAt(shop: ShopSpot, guest: Guest): void {
    const obj = shop as ShopObj;
    const [cx, cy] = shopCenter(shop);
    obj.partyUntil = this.clock + 22;
    this.view.setShopParty(obj.mesh, true);
    this.guests.cheerNear(cx, cy, 3.5);
    this.floatAt(icon('cake'), cx, cy, 1.8);
    for (let k = 0; k < 6; k++) setTimeout(() => this.view.burst(cx + (Math.random() - 0.5) * 1.6, cy + (Math.random() - 0.5) * 1.6, 1.2, [0xe0584f, 0xffd23f, 0x4a90e2, 0x6cc04a, 0xf06aa6][k % 5], 6), k * 350);
    sfx('party', { volume: 0.5 });
    this.earn(3, guest.gx, guest.gy);
  }

  /** Het verdwaalde kind is terug bij papa of mama. Heeft de speler geholpen, dan is er een beloning. */
  reunited(child: Guest, parent: Guest, helped: boolean): void {
    this.floatAt(icon('heart'), (child.gx + parent.gx) / 2, (child.gy + parent.gy) / 2, parent.height + 0.3);
    this.guests.cheerNear(parent.gx, parent.gy, 2.5);
    // wat er nog over het verdwaalde kind in de rij stond (welk dier het zoekt), hoeft niet meer
    if (!this.guests.guests.some(q => q.lost && q !== child)) this.lines.drop(lostLine);
    if (!helped) return;
    sfx('chime');
    this.earn(3, parent.gx, parent.gy);
    // (zegt de gastvrouw nog dat je het kind goed losliet, dan komt dit vlak daarna)
    if (this.hud.speaking) this.lines.unshift(say.found());
    else this.sayNow(say.found());
  }

  /** De beroemde gast gaat naar huis. Had hij het naar zijn zin, dan komen er een paar minuten meer gasten. */
  starLeft(_guest: Guest, happy: boolean): void {
    if (!happy) return;
    this.boostUntil = this.clock + 180;
    this.mention(say.celebHappy(), 60);
  }

  // ------------------------------------------------------------ meer personeel
  /** Zieke dieren, voor de dierenarts: steeds hetzelfde briefje per dier, zodat er maar één dokter op afgaat. */
  vetJobs(): VetJob[] {
    return this.animals.filter(a => a.sick && !a.escaped).map(a => ({ animal: a, gx: a.gx, gy: a.gy }));
  }

  workerHeal(job: VetJob): void {
    const a = job.animal as Animal;
    if (this.animals.includes(a) && a.sick) this.heal(a);
  }

  pathTiles(): Set<number> {
    return this.guests.paths;
  }

  /** Padtegels waar iets te zien is. Het lijstje wordt om de paar tellen opnieuw gemaakt. */
  tourSpots(): number[] {
    if (this.clock - this.spotsAt > 3) {
      this.spotsAt = this.clock;
      this.spots = [...this.guests.paths].filter(tile => !!this.viewScore(tile));
    }
    return this.spots;
  }

  viewOf(tile: number): [number, number] | null {
    const view = this.viewScore(tile);
    return view ? [view.x, view.y] : null;
  }

  tourGuests(gx: number, gy: number, n: number): Guest[] {
    return this.guests.guests.filter(g => g.free && Math.hypot(g.gx - gx, g.gy - gy) < 4).slice(0, n);
  }

  /** De gids vertelt bij de dieren: het groepje vindt het extra leuk, en soms hoor je een weetje. */
  tourStop(group: Guest[], tile: number): void {
    const view = this.viewScore(tile);
    if (!view) return;
    for (const g of group) {
      g.fun = Math.min(1, g.fun + view.score * 1.5);
      if (g.fav && view.species.includes(g.fav)) g.favSeen = true;
    }
    const [first] = group;
    if (first) this.floatAt(icon('heart'), first.gx, first.gy, first.height + 0.3);
    const sp = view.species[Math.floor(Math.random() * view.species.length)] as SpeciesId | undefined;
    // een weetje, maar alleen als het rustig is
    if (sp && !this.hud.speaking && !this.lines.length && this.lines.busy(this.clock) < 1 && Math.random() < 0.5) this.sayNow(say.fact(sp));
  }

  // ------------------------------------------------------------ dokter, weetjes, vieze kramen en dingen aantikken
  /** Ligt er een kaart met een spelletje over het park (een puzzeltje, de dokter of een hek maken)? Dan staat het park stil en komt er geen kaart bij. */
  private playing(): boolean {
    return miniOpen() || cardOpen();
  }

  /**
   * De dokter: een paar kleine spelletjes met het zieke dier (zie vetgame.ts), elke keer andere. Zijn ze gedaan, dan is
   * het dier beter; klik je de kaart weg, dan blijft het ziek. De verzorger leest de uitleg van elk spelletje voor.
   */
  private vetGame(a: Animal): void {
    if (this.playing()) return;
    this.hud.hush();
    animalSound(a.species, a.young, 0.6, [a.gx, a.gy]);
    playVet({
      picture: speciesIcon(a.species),
      // alleen spelletjes die bij dit dier passen (geen tandenpoetsen bij een papegaai, geen gips bij een dolfijn),
      // en het pilletje gaat in zijn eigen eten
      skip: skipFor(a.species),
      food: icon(SPECIES[a.species].food),
      // het hart zoeken en de röntgenfoto gaan op het hele dier, niet op het kopplaatje (zie vetbody.ts en vetbones.ts)
      body: () => vetBody(`${a.species}_${a.variant}`),
      say: text => void playVoice(voiceId('keeper', text)),
      voice: () => animalSound(a.species, a.young, 0.8),
      onDone: cured => {
        if (cured && this.animals.includes(a) && a.sick) this.heal(a);
      },
    });
  }

  /** Het weetje van een diersoort: vanzelf bij het eerste dier van die soort, of als je erom vraagt. */
  private tellFact(species: SpeciesId, asked: boolean): void {
    if (!asked && this.facts.has(species)) return;
    this.facts.add(species);
    const line = say.fact(species);
    const text = textOf(t, line);
    this.hud.hush();
    // met een echte foto erbij: een tik en je ziet het echte dier groot
    const real = this.real[species];
    this.hud.showFact(speciesIcon(species), t(`species.${species}`), text, t('guide.ok'), undefined, real ? { src: realSrc(real.photos[0].src), tap: () => this.showReal(species, text) } : undefined);
    playVoice(voiceId(line.who, text));
  }

  /** Een vieze kraam schoonvegen. `mine`: de speler deed het zelf (dan is er een munt). */
  private cleanShop(shop: ShopObj, mine: boolean): void {
    if ((shop.dirt ?? 0) < 1) return;
    shop.dirt = 0;
    const [cx, cy] = blockCenter(shop);
    sfx('sweep', { every: 0.1 });
    for (let k = 0; k < 4; k++) this.floatAt(icon('sparkle'), cx - 0.6 + Math.random() * 1.2, cy - 0.6 + Math.random() * 1.2, 0.3 + Math.random());
    this.pulse(shop.mesh, 0.06);
    if (mine) this.earn(1, cx, cy);
  }

  /**
   * Een vieze kraam zelf poetsen (zie shopclean.ts): een spelletje, en bij een heel vieze kraam twee. Is het af, dan
   * is de kraam schoon en krijg je een munt (zoals vroeger met één veeg); klik je de kaart weg, dan blijft hij vies.
   * Bovenaan de kaart staat de kraam zelf (zie stallpic.ts). De gastvrouw leest de uitleg voor. De schoonmaker poetst
   * gewoon zonder spelletje (zie workerClean).
   */
  private cleanGame(shop: ShopObj): void {
    if (this.playing()) return;
    this.hud.hush();
    playClean({
      kind: shop.kind,
      picture: icon(shop.kind as IconId),
      look: () => stallPicture(shop.kind, shop.tier),
      goods: shop.sells.map(id => this.productIcon(id)),
      very: veryDirty(shop.dirt ?? 0),
      say: text => void playVoice(voiceId('host', text)),
      onDone: clean => {
        if (clean && this.shops.includes(shop)) this.cleanShop(shop, true);
      },
    });
  }

  /** De palen met vlaggetjes en lichtjes: het beeld hangt er slingers tussen. */
  private syncStrings(): void {
    // het beeld rekent met het midden van een tegel; een paal op een rand staat een halve tegel verder
    const poles = this.decors.filter(d => d.kind === 'bunting' || d.kind === 'lightstring').map(d => ({ x: this.decorPos(d)[0] - 0.5, y: this.decorPos(d)[1] - 0.5, kind: d.kind as 'bunting' | 'lightstring', off: !this.park.lit(d), color: d.color }));
    this.view.syncStrings(poles);
  }

  /** Een tik op iets in het park: het beweegt en er springt iets uit. Het gastenboek gaat open. */
  private pokeDecor(decor: DecorObj): void {
    if (decor.kind === 'guestbook') return this.openBook();
    const [cx, cy] = this.decorPos(decor);
    // 's nachts gaat een lamp met een tik uit of aan
    if (this.park.tapLamp({ ref: decor, kind: decor.kind, mesh: decor.mesh, gx: cx, gy: cy })) return;
    this.view.pokeDecor(decor.mesh, decor.kind, this.clock);
    sfx('tap');
    const water = decor.kind === 'pond' || decor.kind === 'well' || decor.kind === 'birdbath' || decor.kind === 'waterfall' || decor.kind === 'pump';
    const fire = decor.kind in LIGHT;
    const flower = decor.kind === 'roses' || decor.kind === 'tulips' || decor.kind === 'sunflowers' || decor.kind === 'cherry';
    if (water) this.view.splash(cx, cy);
    else this.view.burst(cx, cy, DECOR[decor.kind].group === 'green' ? 0.9 : 0.6, fire ? 0xffc21f : flower ? 0xf48fb1 : DECOR[decor.kind].group === 'green' ? 0x5fa544 : 0xfff1a8, 6);
    // een vlag of een paal met vlaggetjes: kies zelf de kleur
    if (decor.kind === 'flag' || decor.kind === 'bunting') this.flagMenu(decor);
  }

  /**
   * Tik op een vlag of op een paal met vlaggetjes: kies de kleur uit een rij rondjes. Bij een vlag het doek met zijn
   * streep (FLAG_COLORS); bij de vlaggetjes de slinger die bij deze paal begint (BUNTING_COLORS: bont, rood-wit-blauw,
   * of één kleur). De keuze wordt met het spel bewaard.
   */
  private flagMenu(decor: DecorObj): void {
    const [cx, cy] = this.decorPos(decor);
    const s = this.view.toScreen(cx, cy, 1.6);
    const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;
    const looks = decor.kind === 'flag'
      ? FLAG_COLORS.map(([cloth, stripe]) => `linear-gradient(${css(cloth)} 0 36%, ${css(stripe)} 36% 64%, ${css(cloth)} 64%)`)
      : BUNTING_COLORS.map(list => (list.length === 1 ? css(list[0]) : `linear-gradient(90deg, ${list.map((c, i) => `${css(c)} ${(i * 100) / list.length}% ${((i + 1) * 100) / list.length}%`).join(', ')})`));
    const now = colorIndex(looks, decor.color);
    const swatches: ToolOption[] = looks.map((look, i) => ({ id: String(i), icon: `<span class="swatch" style="background:${look}"></span>`, label: '', on: i === now }));
    this.hud.showMenu(s.x, s.y, t('pen.color.pick'), swatches, pick => {
      if (!this.decors.includes(decor)) return;
      decor.color = Number(pick) || undefined;
      if (decor.kind === 'flag') this.view.flagColor(decor.mesh, decor.color ?? 0);
      else this.syncStrings();
      this.view.pokeDecor(decor.mesh, decor.kind, this.clock);
      sfx('paint');
      void this.save();
    });
  }

  // ------------------------------------------------------------ het hulphandje
  private hideHand(): void {
    this.handOn = null;
    this.hud.hidePointer();
  }

  /**
   * Doet de speler een poos niets terwijl er nog een doel openstaat, dan wijst een handje aan waar je kunt
   * tikken: een lege voerbak, een poepje, een ziek of ontsnapt dier, of anders de knop die bij het doel hoort.
   * Rustig aan: pas na HAND_AFTER tellen, hooguit HAND_SECONDS lang, en daarna een hele poos niet.
   */
  private updateHand(): void {
    if (this.hud.pointing) {
      if (this.clock - this.handAt > HAND_SECONDS || this.celebrating || this.hud.menuOpen) return this.hideHand();
      // het handje volgt de plek in het park als het beeld schuift
      if (this.handOn) {
        const s = this.view.toScreen(this.handOn.gx, this.handOn.gy, this.handOn.h);
        this.hud.pointAt(s.x, s.y);
      }
      return;
    }
    // de hand wacht ook tot de rij met berichten leeg is: hij praat er niet doorheen
    if (this.celebrating || this.hud.menuOpen || this.hud.speaking || this.lines.length || this.moving || this.clock - this.lastInput < HAND_AFTER || this.clock - this.handAt < HAND_GAP) return;
    // nog nooit op een dier getikt? Dan wijst het handje een dier aan dat iets mist, en de verzorger legt het uit
    if (!this.told.has('tapAnimal') && this.tool === 'hand') {
      const sad = this.animals.find(x => !x.happy && !x.escaped && !x.sick && x.unmet && this.grid.enclosureAt(...tileXY(x.tile)));
      if (sad) {
        this.handAt = this.clock;
        this.handOn = { gx: sad.gx, gy: sad.gy, h: sad.top * 0.5 + sad.rise };
        const s = this.view.toScreen(sad.gx, sad.gy, sad.top * 0.5 + sad.rise);
        this.hud.pointAt(s.x, s.y);
        if (!this.said.has('say.tap.animal')) this.sayNow(this.lineAbout(say.tapAnimal(), sad));
        return;
      }
    }
    const goal = this.shownGoals()[this.firstOpenGoal()];
    if (!goal) return;
    let at: { gx: number; gy: number; h: number } | null = null;
    if (goal.type === 'fed') {
      const tr = this.troughs.find(k => k.amount <= 0 && this.animalsIn(this.grid.regionOf[tileIndex(k.x, k.y)]).length);
      if (tr) at = { gx: tr.x + 0.5, gy: tr.y + 0.5, h: 0.3 };
    } else if (goal.type === 'healed') {
      const a = this.animals.find(x => x.sick);
      if (a) at = { gx: a.gx, gy: a.gy, h: a.top * 0.5 };
    } else if (goal.type === 'caught') {
      const a = this.animals.find(x => x.escaped);
      if (a) at = { gx: a.gx, gy: a.gy, h: a.top * 0.5 };
    } else if (goal.type === 'cleaned' && this.tool === 'action') {
      const p = this.poops[0];
      if (p) at = { gx: p.gx, gy: p.gy, h: 0.1 };
    }
    const tool = at ? null : this.hintTool();
    if (!at && (!tool || tool === this.tool || tool === 'hand')) return;
    this.handAt = this.clock;
    this.handOn = at;
    if (at) {
      const s = this.view.toScreen(at.gx, at.gy, at.h);
      this.hud.pointAt(s.x, s.y);
    } else this.hud.pointAtTool(tool!);
  }

  // ------------------------------------------------------------ elk beeldje
  // ------------------------------------------------------------ sterren
  /** Wat de sterren nu zien in het park. */
  private starInput(crowd: { total: number; happy: number }): StarInput {
    return {
      animals: this.animals.length,
      happyAnimals: this.animals.filter(a => a.happy).length,
      guests: crowd.total,
      happyGuests: crowd.happy,
      litter: this.litter.length,
      poops: this.poops.length,
      dirty: this.shops.filter(sh => (sh.dirt ?? 0) >= 1).length,
      leaves: this.park.leavesOnPath(),
      kinds: this.parkSpecies().length,
      decor: this.decors.length,
      shopKinds: new Set(this.shops.filter(sh => !sh.off).map(sh => sh.kind)).size,
      decorOpen: this.has('decor'),
    };
  }

  /**
   * De sterren van het park. De score volgt rustig wat er gebeurt; om de twintig tellen gaat er hooguit één ster bij
   * of af. Een ster erbij is een klein feestje; gaat er een af, dan geeft de gastvrouw later een tip, zonder te mopperen.
   * 's Nachts, als de gasten naar huis gaan, staan de sterren stil.
   */
  private rateStars(dt: number, crowd: { total: number; happy: number }): void {
    const on = this.has('paths');
    if (on && !this.goingHome() && !this.celebrating) {
      const input = this.starInput(crowd);
      this.starScore = smoothScore(this.starScore, parkScore(input), dt);
      this.starIn -= dt;
      if (this.starIn <= 0) {
        this.starIn = STAR_EVERY;
        const next = nextStars(this.starScore, this.stars);
        if (next > this.stars) {
          this.stars = next;
          this.starTip = false;
          this.hud.setStars(next);
          this.hud.starsUp();
          sfx('chime');
          const [ex, ey] = tileXY(ENTRANCE);
          this.floatAt(icon('star'), ex + 0.5, ey + 1, 2.3);
          this.mention(say.stars(next), 60);
        } else if (next < this.stars) {
          this.stars = next;
          this.starTip = true;
        }
      }
      // de eerste keer: de directeur vertelt wat de sterren zijn (pas als de eerste gasten er zijn)
      if (!this.told.has('stars') && this.told.has('guests') && crowd.total >= 3) {
        this.alert(say.starsNew(), 1e9);
        if (this.said.has('say.stars.new')) this.told.add('stars');
      }
      if (this.starTip && this.stars < 5) {
        this.alert(say.starsTip(weakest(input)), STAR_TIP_GAP);
        if (this.said.get('say.stars.tip') === this.clock) this.starTip = false;
      }
    }
    const shown = on ? this.stars : null;
    if (shown !== this.starShown) {
      this.starShown = shown;
      this.hud.setStars(shown);
      this.view.setEntranceStars(shown);
    }
    // het naambord boven de ingang (doet niets als de naam al klopt)
    this.view.setParkName(this.parkName());
  }

  /** Tik op de sterren: met plaatjes zien wat goed gaat (groen) en wat beter kan (oranje). */
  private showStars(): void {
    const f = starFactors(this.starInput(this.guests.stats()));
    const pic: Record<StarFactor, IconId> = { animals: 'paw', guests: 'guest', clean: 'broom', kinds: 'kinds', pretty: 'flowers' };
    this.hud.showStars(this.stars, STAR_FACTORS.map(k => ({ icon: icon(pic[k]), label: t(`stars.${k}`), good: f[k] >= STAR_GOOD })), t('guide.ok'));
  }

  private evaluate(): void {
    this.syncTanks();
    this.syncPets();
    const stats = emptyStats();
    const crowd = this.guests.stats();
    stats.enclosures = this.grid.enclosures().length;
    stats.troughs = this.troughs.filter(tr => this.grid.enclosureAt(tr.x, tr.y)).length;
    stats.beds = this.beds.filter(b => this.grid.enclosureAt(b.x, b.y)).length;
    stats.paths = this.grid.terrain.reduce((n, v) => n + (isPath(v) ? 1 : 0), 0);
    stats.guests = crowd.happy;
    stats.coins = this.coins;
    stats.fed = this.fed;
    stats.cleaned = this.cleaned;
    stats.born = this.born;
    stats.healed = this.healed;
    stats.caught = this.caught;
    stats.tidied = this.tidied;
    stats.sold = this.sold;
    stats.soldAt = this.soldAt;
    stats.soldAll = this.soldAll;
    stats.rode = { ...this.rides };
    stats.tunnels = this.grid.terrain.reduce((n, kind) => n + (kind === TUBE ? 1 : 0), 0);
    stats.decor = this.decors.length;
    stats.wild = this.props.filter(p => PROP[p.kind].wild && this.grid.enclosureAt(p.sx >> 1, p.sy >> 1)).length;
    stats.electric = electricPens(this.grid);
    stats.keepers = this.workers.length;
    // een kraam telt pas als hij aan het pad staat, anders kan er niemand bij
    for (const s of this.shops) {
      const atPath = s.edge ? edgeSides(s).some(i => isPath(this.grid.terrain[i])) : this.touchesPath(s.x, s.y, ...shopTiles(s));
      // werkt het ook echt? Alleen als gasten erbij kunnen: het pad ernaast moet aan de ingang vastzitten
      const around = s.edge ? edgeSides(s) : this.around(s.x, s.y, ...shopTiles(s));
      // (een overweg telt niet: daar kun je niet blijven staan)
      s.off = this.has('paths') && this.guests.open && !around.some(i => this.guests.reaches(i) && !isRail(this.grid.terrain[i]));
      if (atPath) stats.shops[s.kind] = (stats.shops[s.kind] ?? 0) + 1;
      // een kraam verkoopt altijd iets: staat er niets aan, dan het eerste wat kan
      if (!s.sells.length) s.sells = this.startSells(s.kind);
    }

    let worst: { a: Animal; wish: WishId; age: number } | null = null;
    const taken: Animal[] = [];
    for (const a of this.animals) {
      const was = a.happy;
      a.checkWishes(this);
      const [x, y] = tileXY(a.tile);
      if (this.grid.enclosureAt(x, y)) stats.animals[a.species] = (stats.animals[a.species] ?? 0) + 1;
      if (a.happy) {
        stats.happy[a.species] = (stats.happy[a.species] ?? 0) + 1;
        stats.happyAll++;
        const world = homeWorld(a.species);
        stats.happyWorld[world] = (stats.happyWorld[world] ?? 0) + 1;
      }
      if (a.young && !a.escaped && this.grid.enclosureAt(x, y)) stats.young[a.species] = (stats.young[a.species] ?? 0) + 1;
      if (a.happy && !was) {
        this.floatAt(icon('heart'), a.gx, a.gy, a.top);
        sfx('heart', { volume: 0.5, every: 1.5 });
      }
      // zorgwensen (ziek, verblijf, bang, voer, schoon) tellen zwaarder dan het soort hek, ondergrond, slaapplek en een vriendje
      const care = a.unmet === 'health' || (a.unmet === 'enclosure' && !a.needsFence) || a.unmet === 'safe' || a.unmet === 'food' || (a.unmet === 'clean' && !this.dustOnly(a));
      // verveling, te weinig ruimte, stof en een kapot hek maken een dier ongelukkig, maar het wordt er nooit voor opgehaald
      const calm = this.dustOnly(a) || a.unmet === 'fun' || a.unmet === 'climate' || a.unmet === 'water' || a.unmet === 'gate' || a.unmet === 'wild' || a.unmet === 'space' || (a.unmet === 'terrain' && a.mixOnly) || (a.unmet === 'enclosure' && a.fenceBroken && !a.escaped);
      // (een slaapplek die te vol is ook niet: er staat er wel een, maar er moet er nog een bij)
      const rate = a.unmet === null ? -2 : calm || (a.unmet === 'bed' && a.bedFull) ? 0 : care ? 1 : 0.4;
      a.neglect = Math.max(0, a.neglect + rate * 0.4);
      if (a.neglect > NEGLECT_GONE) taken.push(a);
      const bubble = this.bubbles.get(a)!;
      bubble.hidden = a.happy || a.carried;
      bubble.classList.toggle('warn', a.neglect > NEGLECT_WARN);
      bubble.classList.toggle('danger', a.neglect > NEGLECT_WARN * 1.8);
      // het wolkje laat altijd zien wat er nu nog mist: ook als de wens dezelfde blijft maar het plaatje verandert
      // (eerst zand, dan droog gras; eerst een boom, dan twee stenen)
      // (een dier dat nog bezig is met ontsnappen heeft een uitroepteken; is het eruit, dan het netje: vang het)
      const shown = a.escaped ? icon(a.bolting ? 'scared' : 'catch') : a.unmet ? this.wishIcon(a, a.unmet) : '';
      if (shown && this.bubbleShows.get(a) !== shown) {
        this.bubbleShows.set(a, shown);
        bubble.innerHTML = shown;
      }
      const rec = this.unmet.get(a);
      if (!rec || rec.wish !== a.unmet) this.unmet.set(a, { wish: a.unmet, since: this.clock });
      else if (rec.wish && (!worst || this.clock - rec.since > worst.age)) worst = { a, wish: rec.wish, age: this.clock - rec.since };
    }
    // dieren in nood: ontsnapt, ziek, of al een poosje honger, een vies hok of een open hek
    const rank = (a: Animal): number => (a.escaped ? 3 : a.sick ? 2 : 1);
    this.needyAll = this.animals
      .filter(a => {
        if (a.escaped || a.sick) return true;
        const care = a.unmet === 'health' || (a.unmet === 'enclosure' && !a.needsFence) || a.unmet === 'safe' || a.unmet === 'food' || a.unmet === 'clean';
        return care && this.clock - (this.unmet.get(a)?.since ?? this.clock) > 20;
      })
      .sort((p, q) => rank(q) - rank(p) || q.neglect - p.neglect);
    // in het lijstje links staat elke diersoort maar één keer: het dier van die soort dat het hardst hulp nodig heeft
    const seen = new Set<SpeciesId>();
    this.needy = this.needyAll.filter(a => !seen.has(a.species) && !!seen.add(a.species));
    const needs = this.needy.slice(0, NEEDS_SHOWN).map(a => ({
      icon: speciesIcon(a.species),
      badge: a.escaped ? icon('catch') : a.unmet ? this.wishIcon(a, a.unmet) : icon('sick'),
    }));
    // onderaan het lijstje: er zijn gasten de weg kwijt (tik: het beeld gaat naar zo'n gast)
    if (crowd.lacking.astray) needs.push({ icon: icon('signpost'), badge: icon('question') });
    this.hud.setNeeds(needs);
    stats.kinds = Object.values(stats.happy).filter(n => n >= 2).length;
    // vriendjes die samen in één verblijf wonen, van elk minstens één blij dier
    const blije = new Map<number, Set<SpeciesId>>();
    for (const a of this.animals) {
      if (!a.happy) continue;
      const id = this.grid.regionOf[a.tile];
      if (!blije.has(id)) blije.set(id, new Set());
      blije.get(id)!.add(a.species);
    }
    for (const kinds of blije.values())
      for (const [p, q] of PALS) if (kinds.has(p) && kinds.has(q)) stats.together[pairKey(p, q)] = (stats.together[pairKey(p, q)] ?? 0) + 1;
    // hoeveel soorten speelgoed er in de verblijven staan (de warmtelamp, het ijsblok en het filter zijn geen speelgoed)
    stats.toyKinds = new Set(this.toys.filter(toy => toy.kind !== 'lamp' && toy.kind !== 'icebox' && toy.kind !== 'filter' && this.grid.enclosureAt(toy.x, toy.y)).map(toy => toy.kind)).size;
    this.stats = stats;
    if (taken.length) {
      const first = taken[0];
      const region = this.grid.regionOf[first.tile];
      this.takeAway(first);
      for (const a of this.animalsIn(region)) a.neglect = Math.min(a.neglect, NEGLECT_WARN);
    }
    this.checkBirths();
    this.rateStars(0.4, crowd);
    // naast het uur: een plaatje van het seizoen, of een wolkje als het regent
    // (op een feestavond staat er ook een feestmutsje naast)
    const skyIcon = (this.rainLeft > 0 ? icon(this.season === 'winter' ? 'winter' : 'rain') : this.has('season') ? icon(this.season) : '') + (this.partyIcon() ? icon('hat_party') : '');
    this.hud.setWallet(this.coins, this.coinCap, this.has('paths') ? crowd.total : null, this.has('night') || this.has('keeper') ? this.clockText() : null, this.has('night') ? (this.night > 0.5 ? 'moon' : 'sun') : null, skyIcon, this.walk.on ? this.hand.worn() : '');

    // een dier wacht al een poos op iets: de verzorger of de bouwer zegt wat er aan de hand is
    const light = worst && (worst.wish === 'bed' || worst.wish === 'terrain' || worst.wish === 'friend' || worst.wish === 'fun' || worst.wish === 'climate' || worst.wish === 'water' || worst.wish === 'gate' || worst.wish === 'wild' || worst.wish === 'space' || (worst.wish === 'enclosure' && !!worst.a.needsFence));
    if (worst && worst.age > (light ? ALERT_AFTER * 2 : ALERT_AFTER)) {
      const { a, wish } = worst;
      const murky = wish === 'clean' && !a.escaped && this.murkyFor(a);
      const dust = wish === 'clean' && !a.escaped && this.dustOnly(a);
      // vies water: na de melding vertelt de verzorger dat een waterfilter helpt (als die er nog niet in staat)
      if (murky && this.said.has('alert.murky') && !this.toys.some(toy => toy.kind === 'filter' && this.grid.regionOf[tileIndex(toy.x, toy.y)] === this.grid.regionOf[a.tile])) this.mention(say.filterTip(), 600);
      this.alert(this.lineAbout(a.escaped ? say.escaped(t, a.species, a.fledFence) : murky ? say.murky() : dust ? say.dusty() : wish === 'enclosure' && a.fenceBroken ? say.broken(this.broken.get(this.grid.regionOf[a.tile])) : wish === 'safe' && a.scaredOf ? say.scared(t, a.species, a.scaredOf) : wish === 'bed' && a.bedFull ? say.bedMore() : wish === 'gate' ? say.cantReach(this.gateProblem(this.grid.regionOf[a.tile])?.why ?? 'nogate') : wishLine(t, wish, a.species, a.needsFence, a.neglect > NEGLECT_WARN, a.wildAsk ? (a.wildAsk.more ? `more.${a.wildAsk.prop}` : `${a.wildAsk.group}.less`) : undefined, a.funAsk ?? TOY_LIKES[a.species][0]), a));
      if (a.neglect > NEGLECT_WARN * 1.5 && !this.hud.speaking) this.callForHelp('name.help.1');
    }
    // de gastvrouw let op de gasten
    const lack: Record<string, number> = {};
    const full: Record<string, number> = {};
    let picky = 0;
    // de melding wijst een gast aan die dit mist
    // staat er wel zo'n winkel in het park, maar vinden de gasten hem niet? Dan helpt een wegwijzer of een plattegrond
    const hidden = (kind: 'toilet' | 'food' | 'drink'): 'astray' | 'toilet' | 'food' | 'drink' => (this.shops.some(sh => sh.kind === NEED_KIND[kind] && !sh.off) ? 'astray' : kind);
    const lacks = (kind: string, line: Line): Line => {
      const guest = this.guests.guests.find(q => q.wish?.lacking && !q.wish.busy && q.wish.kind === kind);
      return guest ? this.lineAbout(line, guest) : line;
    };
    for (const q of this.guests.guests) {
      if (!q.wish?.lacking) continue;
      if (q.wish.busy) {
        full[q.wish.kind] = (full[q.wish.kind] ?? 0) + 1;
        continue;
      }
      const kind = NEED_KIND[q.wish.kind];
      if (q.wish.product && kind && this.shops.some(sh => sh.kind === kind)) picky++;
      else lack[q.wish.kind] = (lack[q.wish.kind] ?? 0) + 1;
    }
    if (crowd.total && !this.told.has('guests')) {
      // "Daar zijn de eerste gasten!" hoor je één keer per park, niet elke keer dat je het spel opent
      this.alert(say.host('first', 'happy'), 1e9);
      if (this.said.has('host.first')) this.told.add('guests');
    } else if (lack.toilet) this.alert(lacks('toilet', say.host(hidden('toilet'))));
    else if (lack.food) this.alert(lacks('food', say.host(hidden('food'))));
    else if (lack.drink) this.alert(lacks('drink', say.host(hidden('drink'))));
    else if (Object.values(full).some(n => n >= 2)) {
      // het is ergens te druk: de gastvrouw zegt waar er een bij moet
      const need = Object.keys(full).sort((p, q) => full[q] - full[p])[0];
      this.alert(say.busy(NEED_KIND[need]), 240);
    } else if (this.isNight() && this.guests.guests.filter(q => q.wish?.kind === 'dark').length >= 2) this.alert(say.host('dark'), 240);
    else if ((lack.astray ?? 0) >= 2) this.alert(lacks('astray', say.host('astray')), 240);
    else if ((lack.umbrella ?? 0) + (lack.shelter ?? 0) >= 2) this.alert(say.host('rain'), 300);
    else if (this.shops.some(sh => (sh.dirt ?? 0) >= 1)) {
      // (een kraam eerst, dan pas de wc; een tik op de melding opent het poetsspelletje)
      const dirty = this.shops.filter(sh => (sh.dirt ?? 0) >= 1);
      this.alert(this.dirtyLine(dirty.find(sh => sh.kind !== 'toilet') ?? dirty[0]), 300);
    }
    else if (this.shops.some(sh => sh.off)) {
      const [gx, gy] = shopCenter(this.shops.find(sh => sh.off)!);
      this.alert(this.lineAbout(say.host('nopath'), { gx, gy }), 300);
    }
    else if (picky) this.alert(say.host('product'), 300);
    else if (this.litter.length >= 6) this.alert(this.lineAbout(say.host('litter'), this.litter[0]), 240);
    else if (crowd.total >= 3 && crowd.happy * 3 < crowd.total) this.alert(say.host('sad'), 300);
    // gaat het goed, dan komt er af en toe een complimentje: over de dieren, de gasten, het park of de kas
    // alleen als er niets ernstigs speelt: geen dier dat al lang op hulp wacht
    if (this.clock > this.cheerAt && !this.needyAll.some(a => a.neglect > NEGLECT_WARN) && this.animals.length >= 2) {
      const fits = CHEERS.map((c, i) => ({ c, i })).filter(({ c }) =>
        c.about === 'animals' ? stats.happyAll * 5 >= this.animals.length * 4
        : c.about === 'guests' ? crowd.total >= 3 && crowd.happy * 3 >= crowd.total * 2
        : c.about === 'coins' ? this.coins >= 20
        : this.pens.length >= 2);
      const pick = fits[Math.floor(Math.random() * fits.length)];
      if (pick) {
        const line = say.cheer(pick.i);
        this.alert(line, 600);
        // gezegd? Dan duurt het weer een paar minuten tot het volgende
        if (this.said.get(line.key) === this.clock) this.cheerAt = this.clock + 150 + Math.random() * 90;
      }
    }

    this.refreshTools();
    const level = this.levelDef();
    if (!level) return;
    // dieren van eerdere levels die weg zijn (weggedaan, naar de opvang, ontsnapt): die komen bovenaan bij de doelen,
    // en zolang er een ontbreekt kun je niet verder
    const back = missingAnimals(this.kept(), stats);
    if (back.map(g => g.species).join() !== this.back.map(g => g.species).join()) {
      const lost = back.find(g => !this.back.some(b => b.species === g.species));
      this.back = back;
      this.backRest = back.length > BACK_ROWS + 1 ? { type: 'animals', n: back.length - BACK_ROWS } : null;
      this.refreshGoals();
      if (lost?.species) this.lines.push(say.back(t, lost.species));
      // de lijst is verschoven: het figuur hoeft het doel dat al aan de beurt was niet opnieuw te zeggen
      this.goalIdx = this.firstOpenGoal();
    }
    this.hud.updateGoals(this.shownGoals().map(g => goalProgress(g, stats)));
    if (this.celebrating) return;
    if (levelDone(level, stats, this.kept())) {
      this.celebrating = true;
      this.lines.clear();
      // feest: de dieren van het verblijf waar het om ging dansen, en de gasten er vlak omheen juichen mee
      for (const pen of this.partyPens(level)) {
        for (const a of this.animalsIn(pen.region.id)) a.cheer();
        const far = Math.max(...pen.region.tiles.map(i => Math.hypot(tileXY(i)[0] + 0.5 - pen.cx, tileXY(i)[1] + 0.5 - pen.cy)));
        this.guests.cheerNear(pen.cx, pen.cy, far + 2.2);
      }
      // ook de zeedieren die er nu bij komen, worden alvast geladen
      const extra = (Object.keys(BONUS) as SpeciesId[]).filter(sp => BONUS[sp] === this.level + 1 && hasSpecies(sp));
      const ready = Promise.all([loadSpecies(level.reward), ...extra.map(loadSpecies)]);
      const done = this.praise();
      // wat er naast het dier nog vrijkomt: iets voor het park of een nieuw speeltoestel
      const soon: string[] = [...TROUGHS.filter(k => TROUGH[k].from === this.level + 1), ...DECORS.filter(k => DECOR[k].from === this.level + 1), ...SHOPS.filter(k => FEATURE[k] === this.level + 1),
        ...TOYS.filter(k => TOY_FROM[k] === this.level + 1 && TOY_FROM[k] > FEATURE.fun), ...PATH_KINDS.filter(k => k !== 'path' && PATH_FROM[k] === this.level + 1), ...(FEATURE.station === this.level + 1 ? ['rails'] : []), ...(FEATURE.safari === this.level + 1 ? [TRAIL_PICK] : []),
        ...PROPS.filter(k => PROP[k].from === this.level + 1), ...CARE_ACTIONS.filter(k => FEATURE[k] === this.level + 1)];
      sfx('fanfare');
      this.hud.showLevelDone(this.level + 1, speciesIcon(level.reward), t(`species.${level.reward}`), textOf(t, done), () => {
        void ready.then(() => {
          this.level++;
          this.fresh = new Set(soon);
          // een hele wereld af: vuurwerk boven het park. Na het allerlaatste level een grote show
          // (zolang er nog geen modellen zijn voor de dino's is level 50 het laatste: dan daar de grote show)
          if (this.level % LEVELS_PER_WORLD === 0) this.startFireworks(this.level >= this.maxLevel ? FIREWORK.finale : FIREWORK.world);
          // de glazen tunnel komt vrij: de bouwer legt uit waar hij hoort
          if (this.level === PATH_FROM.seatunnel) this.lines.push(say.tunnelNew());
          this.fed = 0;
          this.cleaned = 0;
          this.born = 0;
          this.healed = 0;
          this.caught = 0;
          this.tidied = 0;
          this.sold = {};
          this.soldAt = {};
          this.rides = {};
          this.soldAll = 0;
          this.celebrating = false;
          this.back = [];
          this.backRest = null;
          this.option.animal = level.reward;
          this.option.world = HOME[level.reward];
          this.earn(LEVEL_BONUS);
          this.startPath();
          this.view.paintTerrain(this.grid);
          this.refreshGoals();
          this.introduceLevel();
          this.refreshTools(true);
          animalSound(level.reward, false);
          void this.save();
        });
      }, done.who, [...extra.map(sp => speciesIcon(sp)), ...soon.map(k => icon(k in TROUGH ? TROUGH_ICON[k as TroughKind] : k in PROP ? PROP_ICON[k as PropKind] : (k as IconId)))]);
      playVoice(voiceId(done.who, textOf(t, done)));
      return;
    }
    // het volgende doel is aan de beurt: het figuur dat erbij hoort geeft de opdracht
    const open = this.firstOpenGoal();
    if (open !== this.goalIdx) {
      this.goalIdx = open;
      const g = this.shownGoals()[open];
      if (g) this.lines.push(this.goalSay(g));
    }
  }

  /** Wolkjes boven gasten: wat ze willen. Oranje als het er niet is in het park. */
  private guestBubblesUpdate(): void {
    for (const [g, bubble] of this.guestBubbles)
      if (g.gone) {
        bubble.remove();
        this.guestBubbles.delete(g);
      }
    for (const [g, badge] of this.guestBadges)
      if (g.gone || !g.badge) {
        badge.remove();
        this.guestBadges.delete(g);
      }
    for (const g of this.guests.guests) {
      // een vast plaatje boven een bijzondere gast: de juf, de jarige, de beroemde gast, het verdwaalde kind
      if (g.badge) {
        let badge = this.guestBadges.get(g);
        // het verdwaalde kind: een groter wolkje met het plaatje van het dier dat het zoekt
        const seek = g.badge === 'lost' && g.seeks;
        if (!badge) this.guestBadges.set(g, (badge = this.hud.makeBadge(seek ? speciesIcon(g.seeks!) : icon(g.badge as IconId), seek ? 'sad seek' : g.badge === 'lost' || g.badge === 'seek' ? 'sad' : 'star')));
        // (een kind aan je hand: het wolkje gaat mee, boven zijn handje)
        const [bx, by, bh] = g.bubbleAt, at = this.view.toScreen(bx, by, bh);
        // twijfelt de juf over de weg, dan staat er even een vraagteken in plaats van haar bordje
        badge.hidden = g.astray > 0;
        // na een tik op het verdwaalde kind wiebelt het wolkje even
        const turn = seek ? wiggle(this.clock - (this.lostWiggle.get(g) ?? -1e9)) : 0;
        badge.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -100%) rotate(${turn.toFixed(1)}deg) scale(0.85)`;
      }
      let bubble = this.guestBubbles.get(g);
      // een wolkje staat er alleen als de gast iets echt niet kan vinden (of de weg kwijt is): wie gewoon onderweg is
      // naar een kraam of een bankje, loopt zonder wolkje
      if (!g.wish || !g.wish.lacking || (g.badge && g.astray <= 0) || g.ask) {
        if (bubble) bubble.hidden = true;
        continue;
      }
      // buiten beeld hoeft er geen wolkje te zijn: dat scheelt veel werk bij een vol park
      const s = this.view.toScreen(g.gx, g.gy, g.height + 0.1);
      if (s.x < -40 || s.y < -40 || s.x > innerWidth + 40 || s.y > innerHeight + 40) {
        if (bubble) bubble.hidden = true;
        continue;
      }
      if (!bubble) this.guestBubbles.set(g, (bubble = this.hud.makeBubble()));
      const key = g.wish.kind + (g.wish.product ?? '');
      if (bubble.dataset.wish !== key) {
        bubble.dataset.wish = key;
        bubble.innerHTML = this.guestWishIcon(g.wish, g.fav);
      }
      bubble.classList.toggle('lacking', g.wish.lacking);
      bubble.hidden = false;
      bubble.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%) scale(0.8)`;
    }
  }

  /** Het plaatje van een wens van een gast: in het wolkje boven zijn hoofd en in het overzicht bij de poort. */
  private guestWishIcon(wish: GuestWish, fav: string | null = null): string {
    return wish.kind === 'fav' && fav ? speciesIcon(fav) + icon('heart', 'badge')
      : wish.kind === 'dark' ? icon('lantern')
      : wish.kind === 'astray' ? icon('question') + icon('signpost', 'badge')
      : wish.kind === 'wide' ? icon('wide')
      : wish.kind === 'pet' ? icon('petting')
      : wish.product ? this.productIcon(wish.product)
      : icon(NEED_KIND[wish.kind] ?? 'smile_bad');
  }

  /**
   * Wat de gasten die nu in het park zijn missen, voor het overzicht bij de poort: per ding hoeveel gasten het willen,
   * met erachter wat er aan de hand is. Er is nog geen kraam voor (erbij bouwen), de kraam verkoopt het niet, of het
   * is er te druk (een kraam erbij). Het meest gemiste staat bovenaan.
   */
  private missedRows(): { icon: string; n: number; tail?: string; color?: string }[] {
    const seen = new Map<string, { icon: string; n: number; why: 'build' | 'sell' | 'busy' | 'other' }>();
    for (const q of this.guests.guests) {
      const w = q.wish;
      if (!w?.lacking || w.kind === 'fav' || w.kind === 'pet') continue;
      const kind = NEED_KIND[w.kind];
      const why = w.busy ? 'busy' : w.product && kind && this.shops.some(sh => sh.kind === kind) ? 'sell' : kind ? 'build' : 'other';
      const key = `${why}:${w.product ?? w.kind}`;
      const row = seen.get(key) ?? { icon: this.guestWishIcon(w, q.fav), n: 0, why };
      row.n++;
      seen.set(key, row);
    }
    const color = { build: '#f08a24', sell: '#4a90e2', busy: '#e0584f', other: '#9a8f80' };
    return [...seen.values()]
      .sort((p, q) => q.n - p.n)
      .slice(0, 6)
      .map(r => ({ icon: r.icon, n: r.n, color: color[r.why], tail: r.why === 'other' ? undefined : `<span class="tag ${r.why}">${t(`park.missed.${r.why}`)}</span>` }));
  }

  update(dt: number): void {
    // tijdens een puzzeltje, bij de dokter en bij het maken van een hek staat het park even stil: een kind mag er rustig over doen
    if (this.playing()) return;
    this.wildCache = null;
    this.clock += dt;
    // de loopstand: lopen en kijken, voor de camera beweegt; zolang je loopt komt het hulphandje niet
    this.walk.update(dt);
    if (this.walk.on) this.animalPlay.update(dt);
    else if (this.animalPlay.on) this.animalPlay.stop();
    this.hud.setWalk(this.has('paths'), this.walk.on);
    if (this.walk.on) this.lastInput = this.clock;
    this.view.update(dt);
    // het gereedschap in je handen: na de camera, zodat de punt precies op het ding in de wereld staat. Wat je van een
    // kraam vasthoudt, zakt zolang uit beeld.
    this.walkTool.update(dt, this.walk.on && this.view.walkDown);
    this.walkFx.update(dt);
    if (this.walk.on && this.view.walkDown) this.walkGates();
    this.walkFx.sit(this.walk.on && this.view.walkDown && this.walk.seated && this.onBench, dt);
    this.hand.away = this.walkTool.shown;
    this.hand.update(dt, this.walk.on && this.view.walkDown, this.walk.at);
    this.updateNight();
    this.updateParty(dt);
    this.updateSky(dt);
    this.updateHistory(dt);
    this.park.update(dt);
    this.updateHand();
    // wat er oplicht: met de veger alle poepjes en afval, anders alleen wat onder de muis ligt; en het dier in nood
    const spots: { gx: number; gy: number; r?: number; hot?: boolean; brown?: boolean; soft?: boolean }[] = [];
    const hot = this.hoverPoop && (this.poops.includes(this.hoverPoop) || this.litter.includes(this.hoverPoop)) ? this.hoverPoop : null;
    // de wegwijzer of plattegrond in de hand: een zachte ring laat zien hoe ver elk bord de weg wijst, ook het bord onder je vinger
    if (this.tool === 'decor' && (this.option.decor === 'signpost' || this.option.decor === 'mapboard')) {
      for (const s of this.signs()) spots.push({ gx: s.gx, gy: s.gy, r: s.r, soft: true });
      const g = this.lastHover ? this.view.groundPoint(...this.lastHover) : null, e = g ? nearestEdge(g.gx, g.gy) : null;
      if (e && this.grid.validEdge(e)) {
        const [gx, gy] = this.decorPos({ x: e.x, y: e.y, edge: e.o });
        spots.push({ gx, gy, r: WAYFIND[this.option.decor], soft: true, hot: true });
      }
    }
    if (this.tool === 'action' && this.option.action === 'hammer') {
      // de hamer: alle versleten hekken lichten op
      const at = this.hoverWorn ? edgeKey(this.hoverWorn) : '';
      for (const e of this.grid.edges()) {
        const key = edgeKey(e.e);
        if (this.wear.has(key)) spots.push({ gx: e.e.x + (e.e.o === 'h' ? 0.5 : 0), gy: e.e.y + (e.e.o === 'h' ? 0 : 0.5), hot: key === at, r: key === at ? 1.8 : 1.3 });
      }
    } else if (this.tool === 'action' && !isCare(this.option.action)) {
      // de veger: alle poepjes; de prikker: al het afval, en de afvalbakken zodra je iets bij je hebt
      for (const p of this.option.action === 'broom' ? this.poops : this.option.action === 'picker' ? this.litter : []) spots.push({ gx: p.gx, gy: p.gy, hot: p === hot, r: p === hot ? 1.5 : 1 });
      if (this.option.action === 'broom') for (const sh of this.shops) if ((sh.dirt ?? 0) >= 1) spots.push({ gx: blockCenter(sh)[0], gy: blockCenter(sh)[1], hot: true, r: 3 });
      // en elke bak met vies water
      if (this.option.action === 'broom') for (const pen of this.tankPens) if (murkyWater(pen.murk)) spots.push({ gx: pen.cx, gy: pen.cy, hot: true, r: 3 });
      if (this.option.action === 'picker' && this.carry)
        for (const bin of this.shops) if (bin.kind === 'bin') spots.push({ gx: edgePose(bin)[0], gy: edgePose(bin)[1], hot: true, r: 1.6 });
    } else if (hot) spots.push({ gx: hot.gx, gy: hot.gy, hot: true, r: 1.4 });
    // de hark: de blaadjes en de grote hopen; de sneeuw: de sneeuwballen die nog geen sneeuwpop zijn
    if (this.tool === 'action') this.park.marks(spots, this.option.action);
    // elk poepje heeft een bruine ring, zodat je het goed ziet liggen (met de veger in de hand zijn ze al geel)
    if (!(this.tool === 'action' && this.option.action === 'broom')) for (const p of this.poops) if (p !== hot) spots.push({ gx: p.gx, gy: p.gy, r: 0.9, brown: true });
    if (this.marked && (this.clock > this.marked.until || !this.animals.includes(this.marked.a))) this.marked = null;
    if (this.marked) spots.push({ gx: this.marked.a.gx, gy: this.marked.a.gy, hot: true, r: 2.6 });
    // waar je boven hangt en op kunt tikken voor een menu: dat licht straks wit op, net als een verblijf
    if (!(this.hoverAt && this.tool === 'hand' && !this.moving && !this.hud.menuOpen)) this.hoverAt = null;
    // waar de melding over ging waar je net op tikte
    const pointed = this.pointed && this.clock < this.pointed.until ? this.pointed.at() : null;
    if (pointed) spots.push({ gx: pointed[0], gy: pointed[1], hot: true, r: 2.6 });
    else this.pointed = null;
    this.careSpots(spots);
    this.walk.marks(spots);
    this.view.showMarks(spots, this.clock * 5);
    // het gekozen verblijf (menu open) licht iets duidelijker op dan het verblijf dat je alleen aanwijst
    if (this.menuPen && (!this.hud.menuOpen || !this.pens.includes(this.menuPen))) this.menuPen = null;
    if (this.hoverPen && (this.tool !== 'hand' || this.moving || !this.pens.includes(this.hoverPen))) this.hoverPen = null;
    const lit = this.menuPen ?? this.hoverPen;
    // het hok dat je sleept licht op; anders het verblijf dat je aanwijst of gekozen hebt
    if (this.rect) this.view.highlight(this.rectTiles, [], 1.6, this.clock);
    else if (!lit && this.hoverAt) {
      // een kraam, voerbak, dier, gast of werker waar je boven hangt: hetzelfde witte vlak met rand als bij een verblijf
      const [hx, hy] = this.hoverAt.at(), glow = this.glowBlock(hx, hy, this.hoverAt.w, this.hoverAt.h);
      this.view.highlight(glow.tiles, glow.edges, 0.9, this.clock);
    } else this.view.highlight(lit ? lit.region.tiles : null, lit ? this.grid.borderEdges(lit.region) : [], this.menuPen ? 1 : 0.6, this.clock);
    this.carryStep();
    this.lostCarry();
    for (const a of this.animals) a.update(dt, this);
    this.updateCare(dt);
    // eerst de attracties een stukje verder, dan de gasten: wie erop zit, zit zo precies op zijn zitje
    // als het park dicht is en iedereen slaapt, vallen de attracties stil (zie rideStep); om zeven uur gaan ze weer
    const rest = this.closed();
    for (const shop of this.shops) {
      if (!shop.ride) continue;
      rideStep(shop.kind, shop.ride, dt, shop.aboard ?? 0, rest, shop.used ?? 0);
      if (isLap(shop.kind)) this.rideSound(shop, shop.kind, shop.ride);
    }
    this.tunnelSound(dt);
    this.guests.update(dt);
    this.road.update(dt, this.night);
    this.animateToys(dt);
    this.updateMurk(dt);
    if (this.staffGhost?.worker.mesh.visible) this.staffGhost.worker.dangle(this.staffGhost.gx, this.staffGhost.gy, this.clock, this.staffGhost.ok);
    this.animateProps();
    for (const worker of this.workers) {
      worker.update(dt, this, this.claimed);
      // loon bouwt alleen op zolang de werker er is en niet zonder loon staat te wachten
      if (!worker.away && worker.paid) worker.worked += dt;
    }
    // de schaduwvlekjes: nu staat iedereen op zijn plek voor dit beeldje
    this.blobs.update(this.animals, this.guests.guests, this.workers, this.night);
    const hour = Math.floor(this.clock / HOUR_SECONDS);
    if (hour !== this.hour) {
      this.hour = hour;
      this.payWages();
    }
    this.updateRails(dt);
    const vendorsHome = this.vendorsHome();
    for (const shop of this.shops) {
      shop.vendor?.update(dt, (shop.busyNow ?? 0) > 0, vendorsHome);
      shop.crew?.update(dt, shop.aboard ?? 0, vendorsHome);
      if (!shop.edge || shop.kind !== 'bench') this.view.animateShop(shop.mesh, shop.kind, this.clock, shop.busyNow ?? 0, shop.x * 3 + shop.y);
      // feest voorbij: de slingers gaan weer weg; een vieze kraam krijgt vlekken en vliegjes
      if (shop.partyUntil && this.clock > shop.partyUntil) {
        shop.partyUntil = 0;
        this.view.setShopParty(shop.mesh, false);
      }
      const dirty = (shop.dirt ?? 0) >= 1;
      if (dirty !== !!shop.dirtShown) {
        shop.dirtShown = dirty;
        this.view.setShopDirt(shop.mesh, dirty);
      }
      // een attractie of speeltoestel: het beeld volgt de stand die het spel hierboven al een stukje verder zette (zie rides.ts)
      if (shop.ride) this.view.animateRide(shop.mesh, shop.kind, shop.ride);
    }
    this.events(dt);
    this.updateShows(dt);
    this.updateLifts(dt);
    this.updateJeeps(dt);
    this.updateGuestFun(dt);

    for (const p of this.puddles) {
      p.life -= dt;
      (p.mesh.material as THREE.MeshStandardMaterial).opacity = Math.min(1, p.life / 3);
      if (p.life <= 0) this.view.scene.remove(p.mesh);
    }
    this.puddles = this.puddles.filter(p => p.life > 0);

    this.tick -= dt;
    if (this.tick <= 0) {
      this.tick = 0.4;
      this.evaluate();
    }

    // de rij: na elk bericht een adempauze, die langer is naarmate er net meer gezegd is (zie calm.ts)
    // tijdens het trommelspel wacht de rij: anders praat iemand door de tellen heen
    const turn = this.lines.next(this.clock, this.hud.speaking, this.celebrating || this.animalPlay.listening);
    for (const line of turn.missed) this.noteQuietly(line);
    if (turn.say) this.sayNow(turn.say);

    this.zzzIn -= dt;
    if (this.zzzIn <= 0) {
      this.zzzIn = 1.8;
      for (const a of this.animals) if (a.sleeping) this.floatAt(icon('sleep', 'tiny'), a.gx, a.gy, a.top + a.rise);
    }
    this.updateSnore(dt);

    for (const [a, bubble] of this.bubbles) {
      if (bubble.hidden) continue;
      // het wolkje gaat mee omhoog als het dier in een boom of in de lucht is
      const s = this.view.toScreen(a.px, a.py, a.top + a.rise);
      bubble.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
    }
    this.placeFaces();
    this.guestBubblesUpdate();
    this.kidsUpdate();
    this.updateLive();
    this.updateLiveGuest();
    // het prijskaartje boven elke strook grond die te koop is
    for (const [side, sign] of this.landSigns) {
      const [cx, cy] = this.view.plotCenter(this.grid.plot(side));
      const s = this.view.toScreen(cx, cy, 2.4);
      sign.hidden = false;
      sign.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
    }
    // een bordje boven alles wat niet aan het pad staat
    for (const shop of this.shops) {
      if (!shop.off) {
        if (shop.warn) shop.warn.hidden = true;
        continue;
      }
      shop.warn ??= this.hud.makeNoPath();
      shop.warn.hidden = false;
      const [cx, cy] = shopCenter(shop);
      // vlak boven het ding zelf: een bankje of bak is laag, een gebouw hoog
      const s = this.view.toScreen(cx, cy, shop.edge ? 0.62 : 1.9);
      shop.warn.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
    }
    // en boven een treinhalte waar geen trein komt (terwijl het pad er wel ligt): een bordje met rails en een kruisje
    for (const shop of this.shops) {
      if (shop.kind !== 'station') continue;
      const lone = !!shop.noRails && !shop.off;
      if (!lone) {
        if (shop.railWarn) shop.railWarn.hidden = true;
        continue;
      }
      if (!shop.railWarn) {
        shop.railWarn = this.hud.makeBubble();
        shop.railWarn.classList.add('nopath');
        shop.railWarn.innerHTML = icon('rails') + icon('cross', 'badge');
      }
      shop.railWarn.hidden = false;
      const [cx, cy] = shopCenter(shop);
      const s = this.view.toScreen(cx, cy, 1.9);
      shop.railWarn.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
    }
    for (const pen of this.pens) {
      if (pen.closedUntil && pen.closedUntil <= this.clock) {
        pen.closedUntil = 0;
        this.lines.push(say.reopen(pen.name), 'news');
      }
      pen.sign.hidden = !pen.closedUntil;
      if (!pen.closedUntil) continue;
      const s = this.view.toScreen(pen.ax, pen.ay, 0.6);
      pen.sign.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%, -100%)`;
    }

    this.saveIn -= dt;
    if (this.saveIn <= 0) {
      this.saveIn = 5;
      void this.save();
    }
  }
}

/** Speelgoed dat vast staat en bij een tik van de speler toch zelf even beweegt (zie pokeToy en animateToy in view.ts). */
const STIR_TOYS: string[] = ['tunnel', 'drink', 'fall', 'hill', 'rocks', 'lamp', 'icebox'];

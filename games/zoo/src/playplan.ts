// Spelen met een dier in de loopstand (zie animalplay.ts): welke spelletjes elk dier kent, wat het daarbij doet en hoe
// lang een spelletje duurt. Alles speelt zich af in het echte verblijf, met het echte dier: een bal, een stok, een
// touw, snoepjes, borstelen, nadoen, een ritme of verstoppertje. Wat niet in een verblijf kan (vissen uit een beek),
// zit er niet bij. Hier staan alleen de regels en de getallen, zonder scherm, zodat het te testen is.
import type { SpeciesId } from './data';

export type Rnd = () => number;

/**
 * De soorten spelletjes:
 *   treats  snoepjes vangen: jij gooit, het dier vangt ze in de lucht.
 *   fetch   gooien en halen: jij gooit een bal of stok in het verblijf, het dier rent erheen en brengt hem terug
 *           (of duwt hem terug met zijn kop of neus).
 *   tug     touwtrekken: het dier pakt het touw, en jij trekt door snel te tikken.
 *   simon   nadoen: het dier doet een paar bewegingen voor, en jij tikt ze in dezelfde volgorde na.
 *   brush   borstelen of kriebelen: veeg over het dier tot het helemaal blij is.
 *   rhythm  ritme: het dier stampt, klapt of roept een paar keer, en jij tikt net zo vaak op de trommel.
 *   hide    verstoppertje: het dier verstopt zich achter iets in het verblijf, en jij zoekt het.
 */
export type PlayKind = 'treats' | 'fetch' | 'tug' | 'simon' | 'brush' | 'rhythm' | 'hide';
export const PLAY_KINDS: PlayKind[] = ['treats', 'fetch', 'tug', 'simon', 'brush', 'rhythm', 'hide'];

/** Een beweging van een dier bij nadoen (de kunstjes uit animal.ts). */
export type PlayMove = 'hop' | 'spin' | 'bow' | 'roll' | 'wave' | 'stretch' | 'jumpturn' | 'shake' | 'bob' | 'fan' | 'clap' | 'breach' | 'prance' | 'flip';
/** Wat een dier doet bij elke tel van het ritme: zijn geluid, en een kunstje erbij. */
export type Beat = 'stomp' | 'clap' | 'bob' | 'hop' | 'roar' | 'howl' | 'snap';

/**
 * Wat een dier kan spelen. `games`: de spelletjes (minstens twee, zodat het afwisselt). `toss`: wat je gooit bij
 * gooien en halen ('push': het dier duwt een grote bal terug in plaats van hem te dragen). `moves`: zijn drie
 * bewegingen bij nadoen. `beat`: wat het doet bij het ritme. `rub`: borstelen of kriebelen.
 */
export interface PlayStyle {
  games: PlayKind[];
  toss?: 'ball' | 'stick' | 'push';
  moves?: [PlayMove, PlayMove, PlayMove];
  beat?: Beat;
  rub?: 'brush' | 'tickle';
}

const LAND: [PlayMove, PlayMove, PlayMove] = ['hop', 'spin', 'bow'];
const BIRD: [PlayMove, PlayMove, PlayMove] = ['hop', 'spin', 'bob'];
const SEA: [PlayMove, PlayMove, PlayMove] = ['breach', 'spin', 'clap'];

export const PLAY_OF: Record<SpeciesId, PlayStyle> = {
  // boerderij
  pig: { games: ['hide', 'treats', 'brush', 'fetch'], toss: 'ball', rub: 'tickle' },
  cow: { games: ['brush', 'rhythm', 'treats'], beat: 'stomp', rub: 'brush' },
  sheep: { games: ['brush', 'simon', 'treats'], moves: ['hop', 'spin', 'shake'], rub: 'brush' },
  horse: { games: ['simon', 'treats', 'brush'], moves: ['prance', 'bow', 'spin'], rub: 'brush' },
  donkey: { games: ['tug', 'simon', 'rhythm'], moves: ['hop', 'bow', 'shake'], beat: 'stomp' },
  goat: { games: ['tug', 'treats', 'simon'], moves: ['hop', 'jumpturn', 'spin'] },
  alpaca: { games: ['brush', 'treats', 'simon'], moves: LAND, rub: 'brush' },
  chicken: { games: ['treats', 'hide', 'rhythm'], beat: 'bob' },
  duck: { games: ['treats', 'rhythm', 'simon'], moves: BIRD, beat: 'bob' },
  rabbit: { games: ['hide', 'treats', 'simon'], moves: ['hop', 'jumpturn', 'spin'] },
  // savanne
  zebra: { games: ['simon', 'treats', 'brush'], moves: ['prance', 'hop', 'spin'], rub: 'brush' },
  giraffe: { games: ['treats', 'brush', 'simon'], moves: ['bow', 'spin', 'stretch'], rub: 'brush' },
  lion: { games: ['tug', 'rhythm', 'fetch', 'brush'], toss: 'ball', beat: 'roar', rub: 'tickle' },
  camel: { games: ['treats', 'brush', 'rhythm'], beat: 'stomp', rub: 'brush' },
  rhino: { games: ['fetch', 'brush', 'treats'], toss: 'push', rub: 'brush' },
  hippo: { games: ['treats', 'fetch', 'rhythm'], toss: 'push', beat: 'roar' },
  elephant: { games: ['fetch', 'tug', 'rhythm', 'brush'], toss: 'ball', beat: 'stomp', rub: 'brush' },
  ostrich: { games: ['hide', 'simon', 'treats'], moves: ['hop', 'spin', 'bob'] },
  cheetah: { games: ['fetch', 'tug', 'simon'], toss: 'ball', moves: ['hop', 'jumpturn', 'roll'] },
  gazelle: { games: ['simon', 'treats', 'hide'], moves: ['hop', 'jumpturn', 'prance'] },
  // jungle
  monkey: { games: ['simon', 'treats', 'tug', 'fetch'], toss: 'ball', moves: ['hop', 'wave', 'flip'] },
  parrot: { games: ['rhythm', 'simon', 'treats'], moves: BIRD, beat: 'bob' },
  tiger: { games: ['tug', 'fetch', 'rhythm'], toss: 'ball', beat: 'roar' },
  gorilla: { games: ['rhythm', 'simon', 'tug'], moves: ['wave', 'hop', 'spin'], beat: 'stomp' },
  crocodile: { games: ['treats', 'rhythm', 'hide'], beat: 'snap' },
  panda: { games: ['treats', 'brush', 'simon'], moves: ['roll', 'wave', 'spin'], rub: 'tickle' },
  peacock: { games: ['simon', 'treats'], moves: ['fan', 'spin', 'bob'] },
  toucan: { games: ['treats', 'rhythm', 'simon'], moves: BIRD, beat: 'bob' },
  sloth: { games: ['brush', 'treats'], rub: 'tickle' },
  panther: { games: ['hide', 'tug', 'fetch'], toss: 'ball' },
  // ijs en bergen
  penguin: { games: ['simon', 'treats', 'hide'], moves: ['hop', 'spin', 'clap'] },
  seal: { games: ['fetch', 'rhythm', 'simon'], toss: 'ball', moves: ['clap', 'roll', 'spin'], beat: 'clap' },
  polarbear: { games: ['fetch', 'tug', 'brush'], toss: 'ball', rub: 'brush' },
  reindeer: { games: ['rhythm', 'treats', 'brush'], beat: 'stomp', rub: 'brush' },
  wolf: { games: ['fetch', 'tug', 'rhythm', 'hide'], toss: 'stick', beat: 'howl' },
  arcticfox: { games: ['hide', 'fetch', 'treats'], toss: 'stick' },
  bear: { games: ['tug', 'treats', 'brush', 'fetch'], toss: 'ball', rub: 'tickle' },
  yak: { games: ['brush', 'treats', 'rhythm'], beat: 'stomp', rub: 'brush' },
  owl: { games: ['hide', 'rhythm', 'treats'], beat: 'bob' },
  walrus: { games: ['treats', 'rhythm', 'fetch'], toss: 'push', beat: 'clap' },
  // verre landen
  flamingo: { games: ['simon', 'treats'], moves: ['bob', 'spin', 'stretch'] },
  turtle: { games: ['treats', 'brush'], rub: 'brush' },
  otter: { games: ['fetch', 'simon', 'treats', 'hide'], toss: 'ball', moves: ['roll', 'spin', 'clap'] },
  beaver: { games: ['fetch', 'treats', 'rhythm'], toss: 'stick', beat: 'clap' },
  pelican: { games: ['treats', 'simon'], moves: BIRD },
  koala: { games: ['brush', 'treats'], rub: 'tickle' },
  redpanda: { games: ['hide', 'treats', 'simon'], moves: ['wave', 'roll', 'spin'] },
  lemur: { games: ['simon', 'rhythm', 'treats'], moves: ['hop', 'wave', 'flip'], beat: 'hop' },
  bison: { games: ['fetch', 'brush', 'rhythm'], toss: 'push', beat: 'stomp', rub: 'brush' },
  kangaroo: { games: ['simon', 'treats', 'tug'], moves: ['hop', 'jumpturn', 'flip'] },
  // aquarium
  dolphin: { games: ['fetch', 'simon', 'rhythm', 'treats'], toss: 'push', moves: SEA, beat: 'clap' },
  orca: { games: ['fetch', 'simon', 'rhythm'], toss: 'push', moves: SEA, beat: 'clap' },
  ray: { games: ['treats', 'simon'], moves: ['spin', 'breach', 'flip'] },
  shark: { games: ['treats', 'simon'], moves: ['spin', 'breach', 'flip'] },
  // Dinoland: de grote duwen een keienbal terug, de eenden-dino toetert het ritme, de T-rex brult het
  tricera: { games: ['fetch', 'rhythm', 'treats'], toss: 'push', beat: 'stomp' },
  stego: { games: ['treats', 'rhythm', 'brush'], beat: 'stomp', rub: 'tickle' },
  parasaur: { games: ['rhythm', 'simon', 'treats'], moves: ['hop', 'bow', 'stretch'], beat: 'howl' },
  brachio: { games: ['treats', 'brush', 'simon'], moves: ['bow', 'spin', 'stretch'], rub: 'brush' },
  ankylo: { games: ['fetch', 'treats', 'rhythm'], toss: 'push', beat: 'stomp' },
  ptero: { games: ['treats', 'simon', 'hide'], moves: ['hop', 'spin', 'fan'] },
  spino: { games: ['treats', 'rhythm', 'tug'], beat: 'snap' },
  dilo: { games: ['tug', 'hide', 'treats'] },
  raptor: { games: ['fetch', 'tug', 'simon', 'hide'], toss: 'stick', moves: ['hop', 'jumpturn', 'spin'] },
  trex: { games: ['tug', 'rhythm', 'treats'], beat: 'roar' },
  iguanodon: { games: ['simon', 'treats', 'brush'], moves: ['wave', 'bow', 'spin'], rub: 'tickle' },
  diplo: { games: ['treats', 'brush', 'simon'], moves: ['bow', 'stretch', 'spin'], rub: 'brush' },
  mosa: { games: ['fetch', 'simon', 'treats'], toss: 'push', moves: SEA },
  pachy: { games: ['fetch', 'rhythm', 'simon'], toss: 'push', moves: ['hop', 'bow', 'jumpturn'], beat: 'stomp' },
  plesio: { games: ['simon', 'treats', 'rhythm'], moves: SEA, beat: 'clap' },
};

/** Bewegingen bij nadoen voor een dier zonder eigen lijstje. */
export const movesOf = (sp: SpeciesId): [PlayMove, PlayMove, PlayMove] => PLAY_OF[sp].moves ?? LAND;

/**
 * Welk spelletje er nu komt: een dat dit dier kent en dat nu kan (`can`: verstoppertje alleen als er iets is om
 * achter te verstoppen), en niet hetzelfde als de vorige keer bij dit dier (`last`). Null: er kan nu niets.
 */
export function pickPlay(sp: SpeciesId, last: PlayKind | null, can: (k: PlayKind) => boolean = () => true, rnd: Rnd = Math.random): PlayKind | null {
  const able = PLAY_OF[sp].games.filter(can);
  if (!able.length) return null;
  const other = able.filter(k => k !== last);
  const from = other.length ? other : able;
  return from[Math.floor(rnd() * from.length)];
}

/** Hoeveel keer je iets doet in een spelletje: drie snoepjes, drie keer gooien, drie rondjes nadoen of ritme. */
export const PLAY_ROUNDS: Record<PlayKind, number> = { treats: 3, fetch: 3, tug: 1, simon: 3, brush: 1, rhythm: 3, hide: 3 };

/**
 * Nadoen: zo lang doet het dier elke beweging voor (tellen), en zo lang zit er tussen het begin van twee bewegingen.
 * Het verschil is een korte rust, zodat je ziet waar de ene beweging ophoudt en de volgende begint.
 */
export const SIMON = { move: 1.5, gap: 2.1 };

/** Nadoen: een rijtje van 2, 3 en dan 4 bewegingen (nummers 0 tot 2 in het lijstje van het dier), nooit drie keer dezelfde achter elkaar. */
export function simonRow(round: number, rnd: Rnd = Math.random): number[] {
  const n = 2 + Math.max(0, Math.min(2, round));
  const row: number[] = [];
  while (row.length < n) {
    const k = Math.floor(rnd() * 3);
    if (row.length >= 2 && row[row.length - 1] === k && row[row.length - 2] === k) continue;
    row.push(k);
  }
  return row;
}

/**
 * Ritme: het dier stampt, klapt of roept een paar keer, elke ronde wat vaker en wat vlotter, en jij tikt net zo vaak
 * op de trommel. Hoe vaak, moet je zelf tellen: de trommel verklapt het niet. `gap`: zoveel tellen zit er per ronde
 * tussen twee tellen van het dier. `wait`: zo lang wacht het spel na je laatste tik of je nog een keer tikt.
 */
export const BEAT = { gap: [1.05, 0.95, 0.85], wait: 1.3 };
export const beatGap = (round: number): number => BEAT.gap[Math.max(0, Math.min(BEAT.gap.length - 1, round))];

/**
 * Ritme: zo vaak doet het dier het deze ronde voor. Eerst 2 tot 4 keer, dan 3 tot 5, dan 4 tot 6; nooit even vaak
 * als de ronde ervoor (`last`), zodat je het niet kunt raden.
 */
export function beatCount(round: number, last: number | null, rnd: Rnd = Math.random): number {
  const lo = 2 + Math.max(0, Math.min(2, round));
  const from = [lo, lo + 1, lo + 2].filter(n => n !== last);
  return from[Math.floor(rnd() * from.length)];
}

/** Ritme: heb je net zo vaak getikt als het dier? 'more': te vaak (dat weet je meteen); 'less': te weinig (dat blijkt als je stopt). */
export const beatJudge = (taps: number, n: number): 'ok' | 'more' | 'less' => (taps === n ? 'ok' : taps > n ? 'more' : 'less');

/**
 * Touwtrekken: hoe ver het touw al naar jou toe is (0 in het midden, 1 gewonnen). Elke tik trekt `pull`, en het dier
 * trekt elke tel `back` terug (maar nooit verder dan het midden). Een kind wint het altijd, als het maar tikt: met
 * twee tikken per tel in ongeveer acht tellen.
 */
export const TUG = { pull: 0.1, back: 0.07 };
export const tugAfter = (at: number, taps: number, dt: number): number => Math.max(0, Math.min(1, at + taps * TUG.pull - dt * TUG.back));

/** Borstelen: zo lang (in tellen vegen over het dier) tot het helemaal blij is. */
export const BRUSH = { seconds: 2.4, reach: 120 };
/** Hoeveel er al geborsteld is (0 tot 1) na nog `dt` tellen vegen. */
export const brushAfter = (done: number, dt: number): number => Math.min(1, done + dt / BRUSH.seconds);

/**
 * Verstoppertje: de plek waar het dier zich deze keer verstopt (een nummer in `spots`), niet dezelfde als de vorige
 * keer, en liefst niet de plek vlak bij de speler (`near`: hoe ver elke plek van de speler is).
 */
export function hideSpot(spots: number, last: number, near: number[], rnd: Rnd = Math.random): number {
  const all = Array.from({ length: spots }, (_, i) => i).filter(i => i !== last);
  const far = all.filter(i => (near[i] ?? 9) > 1.2);
  const from = far.length ? far : all.length ? all : [0];
  return from[Math.floor(rnd() * from.length)];
}

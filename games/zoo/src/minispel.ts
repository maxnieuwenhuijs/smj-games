// Ontwikkelpagina (minispel.html): de puzzeltjes uit minigame.ts, de spelletjes van de dokter (vetgame.ts), het
// maken van een hek (fixgame.ts) en het poetsen van een kraam (shopclean.ts) los van het spel uitproberen. Alleen te
// zien met `npm run dev`; de pagina zit niet in het gepubliceerde spel.
//
// In de adresbalk: ?taal=en voor de Engelse teksten en woorden.
import { setStrings } from '@smj/shared';
import { animalSound, loadAudio, unlockAudio } from './audio';
import { SPECIES, type SpeciesId } from './data';
import en from './en.json';
import { playFix } from './fixgame';
import { CLUES, guessChoices } from './guestfun';
import { icon, type IconId } from './icons';
import { MINI_KINDS, closeMini, miniOpen, playMini, type MiniKind, type MiniOptions, type MiniResult } from './minigame';
import { probeIcons, speciesIcon } from './models';
import { loadManifest } from './models';
import { vetBody } from './vetbody';
import nl from './nl.json';
import { cardOpen } from './playcard';
import './style.css';
import { playVet } from './vetgame';
import { VET_GAMES, VITAMIN_KINDS, skipFor, type VetGame, type VitaminKind } from './vetplan';
import { MENDS, type Mend } from './wear';
import { PRODUCTS, STALLS, type ShopKind } from './data';
import { playClean } from './shopclean';
import { CLEAN_GAMES, WC_GAMES, type CleanGame } from './shopcleanplan';
import { stallPicture } from './stallpic';

const lang = new URLSearchParams(location.search).get('taal') === 'en' ? 'en' : 'nl';
setStrings(lang === 'en' ? { ...nl, ...en } : nl);
document.documentElement.lang = lang;

const $ = (id: string): HTMLElement => document.getElementById(id)!;
const LABELS: Record<MiniKind, string> = {
  sum: 'Som', count: 'Tellen', more: 'De meeste', spell: 'Woord', order: 'Volgorde', memory: 'Memory', odd: 'Hoort er niet bij', pattern: 'Rijtje',
  shadow: 'Schaduw', eat: 'Wat eet het', bed: 'Wie slaapt hier', sound: 'Geluid', guess: 'Raden',
  pay: 'Kassa', scoops: 'IJsjes', tickets: 'Kaartjes', sort: 'Afval', climate: 'Warm of koud', tank: 'Aquarium',
};
/** De plaatjes van een evenement, om te zien hoe een puzzel er dan uitziet ('' is: de gewone dingen). */
const THEMES: Record<string, IconId[]> = {
  '': [],
  voer: ['crate', 'hay', 'fruit', 'veg', 'fish'],
  kassa: ['coin'],
  feest: ['balloon_red', 'cake', 'hat_party', 'balloon_blue', 'gift'],
  bouwen: ['log', 'nail', 'wallbrick', 'hammer', 'trowel'],
  klas: ['guest'],
};
/** Een park met deze dieren erin: daar gaan de vragen over dieren het liefst over. */
const PARK = ['pig', 'cow', 'chicken', 'lion', 'giraffe', 'penguin', 'dolphin', 'parrot'] as const;
const lines: string[] = [];

function note(text: string): void {
  lines.unshift(text);
  $('uitslag').textContent = lines.slice(0, 8).join('\n');
}

function report(kind: MiniKind, r: MiniResult): void {
  note(`${kind}: ${JSON.stringify(r)}  (open: ${miniOpen()})`);
}

function start(kind: MiniKind): void {
  const theme = THEMES[($('plaatjes') as HTMLSelectElement).value] ?? [];
  playMini({
    kind,
    rounds: Number(($('rondes') as HTMLSelectElement).value) || undefined,
    picture: ($('plaatje') as HTMLInputElement).checked ? icon(kind === 'guess' ? 'guess' : 'schoolclass') : undefined,
    things: theme.length ? theme : undefined,
    animals: ($('dieren') as HTMLInputElement).checked,
    park: ($('park') as HTMLInputElement).checked ? [...PARK] : undefined,
    sound: ($('geluid') as HTMLInputElement).checked ? sp => animalSound(sp, false) : undefined,
    guess: kind === 'guess' ? guessFor(PARK[Math.floor(Math.random() * PARK.length)]) : undefined,
    onDone: r => report(kind, r),
  });
}

function guessFor(answer: (typeof PARK)[number]): MiniOptions['guess'] {
  return { answer, options: guessChoices(answer, [...PARK]) ?? [answer], ...CLUES[answer], sound: () => animalSound(answer, false) };
}

for (const kind of MINI_KINDS) {
  const b = document.createElement('button');
  b.textContent = LABELS[kind];
  b.dataset.kind = kind;
  b.addEventListener('click', () => start(kind));
  $('knoppen').append(b);
}
for (const name of Object.keys(THEMES)) {
  const o = document.createElement('option');
  o.value = name;
  o.textContent = name || 'gewoon';
  $('plaatjes').append(o);
}
// om te zien dat een open puzzeltje netjes dichtgaat: na vier tellen komt er vanzelf een ander, na acht gaat alles dicht
const swap = document.createElement('button');
swap.textContent = 'Som, dan vanzelf Woord, dan dicht';
swap.addEventListener('click', () => {
  start('sum');
  setTimeout(() => start('spell'), 4000);
  setTimeout(closeMini, 8000);
});
$('knoppen').append(swap);

// de dokter: een heel bezoek (twee of drie spelletjes, zoals in het spel), of één spelletje apart; de vitamientjes
// hebben een knop voor elke soort (tellen, een kleur of allebei)
const VET_LABELS: Record<VetGame, string> = { thermo: 'Koorts', plaster: 'Pleisters', stetho: 'Hart', thorn: 'Doorn', syrup: 'Drankje', cotton: 'Watje', teeth: 'Tanden', shot: 'Prik', cast: 'Gips',
  drops: 'Oogdruppels', ice: 'IJszakje', xray: 'Röntgen', pill: 'Pilletje', brush: 'Borstelen', nails: 'Nagels', breathe: 'Ademhalen', vitamins: 'Vitamientjes', fleas: 'Vlooien', measure: 'Meten' };
const VITAMIN_LABELS: Record<VitaminKind, string> = { count: 'Vitamientjes tellen', color: 'Vitamientjes kleur', both: 'Vitamientjes allebei' };
function vet(games?: VetGame[], vitamins?: VitaminKind): void {
  const sp = ($('patient') as HTMLSelectElement).value || PARK[Math.floor(Math.random() * PARK.length)];
  const what = (games?.join('+') ?? 'bezoek') + (vitamins ? ` ${vitamins}` : '');
  playVet({ picture: speciesIcon(sp), games, skip: skipFor(sp), food: icon(SPECIES[sp as SpeciesId].food), vitamins, voice: () => animalSound(sp, false), onDone: cured => note(`dokter ${what} (${sp}): ${cured ? 'beter' : 'weggeklikt'}  (open: ${cardOpen()})`),
    // het hele dier voor het hart zoeken en de röntgenfoto, net als in het spel (zie vetbody.ts)
    body: () => vetBody(`${sp}_male`) });
}
const vetButtons: [string, VetGame[] | undefined, VitaminKind | undefined][] = [
  ['Bezoek', undefined, undefined],
  ...VET_GAMES.flatMap((g): [string, VetGame[], VitaminKind | undefined][] => (g === 'vitamins' ? VITAMIN_KINDS.map(k => [VITAMIN_LABELS[k], [g], k]) : [[VET_LABELS[g], [g], undefined]])),
];
for (const [label, games, vitamins] of vetButtons) {
  const b = document.createElement('button');
  b.textContent = label;
  b.dataset.vet = (games?.[0] ?? 'visit') + (vitamins ? `.${vitamins}` : '');
  b.addEventListener('click', () => vet(games, vitamins));
  $('dokter').append(b);
}
for (const sp of ['', ...Object.keys(SPECIES)]) {
  const o = document.createElement('option');
  o.value = sp;
  o.textContent = sp || 'een dier uit het park';
  $('patient').append(o);
}

// een hek maken: elk soort hek, los (fase 2) en kapot (fase 3); en licht versleten om te zien dat het spelletje dat ook kan
const FIX_LABELS: Record<Mend, string> = { wood: 'Hout', stone: 'Steen', net: 'Net', glass: 'Glas' };
for (const mend of MENDS)
  for (const phase of [1, 2, 3]) {
    const b = document.createElement('button');
    b.textContent = `${FIX_LABELS[mend]} ${phase}`;
    b.dataset.fix = `${mend}${phase}`;
    b.addEventListener('click', () => {
      const color = ($('kleur') as HTMLInputElement).checked ? { wood: '#4a90e2', stone: '#c9553f', net: '#2b2f36', glass: '#e0584f' }[mend] : undefined;
      playFix({
        mend, phase, color, white: ($('wit') as HTMLInputElement).checked, tank: ($('bak') as HTMLInputElement).checked,
        onDone: fixed => note(`hek ${mend} ${phase}: ${fixed ? 'gemaakt' : 'weggeklikt'}  (open: ${cardOpen()})`),
      });
    });
    $('hek').append(b);
  }

// een kraam poetsen: een beurt (één spelletje, of twee bij een heel vieze kraam), of één spelletje apart
const CLEAN_LABELS: Record<CleanGame, string> = {
  counter: 'Toonbank', window: 'Ruit', toss: 'Propjes', flies: 'Vliegen', mop: 'Dweilen', bag: 'Vuilniszak', hose: 'Spuiten', gum: 'Kauwgom', sign: 'Bord', crumbs: 'Kruimels',
  bowl: 'Wc-pot', mirror: 'Spiegel', roll: 'Wc-rollen', plunger: 'Ontstoppen', stink: 'Stinkwolkjes', soap: 'Zeeppompje',
};
const KRAMEN: ShopKind[] = [...STALLS, 'restaurant', 'toilet'];
/** Wat een kraam verkoopt, als plaatjes (net als in het spel: knuffels zijn dierenkopjes, schminken zijn gezichtjes). */
function goodsFor(kind: ShopKind): string[] {
  if (kind === 'souvenir') return ['pig', 'lion', 'panda'].map(sp => speciesIcon(sp));
  if (kind === 'facepaint') return (['paint_tiger', 'paint_cat', 'paint_butterfly'] as IconId[]).map(id => icon(id));
  const ids = kind === 'restaurant' ? ['fries', 'hotdog', 'lemonade'] : PRODUCTS.filter(p => p.shop === kind).map(p => p.id);
  return ids.slice(0, 3).map(id => icon(id as IconId));
}
function clean(games?: CleanGame[], very = false): void {
  // een wc-spelletje hoort bij de wc; een kraamspelletje bij een kraam (nooit de wc)
  const wc = !!games?.length && WC_GAMES.includes(games[0] as never), chosen = ($('kraam') as HTMLSelectElement).value;
  const stalls = KRAMEN.filter(k => k !== 'toilet');
  const kind = (wc ? 'toilet' : games?.length && chosen === 'toilet' ? stalls[0] : chosen || KRAMEN[Math.floor(Math.random() * KRAMEN.length)]) as ShopKind;
  playClean({
    kind, picture: icon(kind as IconId), look: () => stallPicture(kind), goods: goodsFor(kind), games, very,
    onDone: done => note(`kraam ${games?.join('+') ?? (very ? 'heel vies' : 'beurt')} (${kind}): ${done ? 'schoon' : 'weggeklikt'}  (open: ${cardOpen()})`),
  });
}
for (const [label, games, very] of [['Beurt', undefined, false], ['Heel vies', undefined, true], ...[...CLEAN_GAMES, ...WC_GAMES].map(g => [CLEAN_LABELS[g], [g], false])] as [string, CleanGame[] | undefined, boolean][]) {
  const b = document.createElement('button');
  b.textContent = label;
  b.dataset.clean = games?.[0] ?? (very ? 'very' : 'turn');
  b.addEventListener('click', () => clean(games, very));
  $('kraampoets').append(b);
}
for (const kind of ['', ...KRAMEN]) {
  const o = document.createElement('option');
  o.value = kind;
  o.textContent = kind || 'een kraam uit het park';
  $('kraam').append(o);
}

// geluid mag pas na een tik
addEventListener('pointerdown', unlockAudio, { capture: true });
// de kopplaatjes van de dieren, net als in het spel; daarna pas kloppen de woorden met een dier
await Promise.all([loadAudio(lang), probeIcons(Object.keys(SPECIES)), loadManifest()]);
$('uitslag').textContent = 'Klaar om te proberen.';

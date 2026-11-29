// Plaatjes voor de balk bij het spelen met een dier (zie animalplay.ts): een klein diertje dat elke beweging van het
// nadoen voordoet, en een eigen plaatje per spelletje. Dezelfde stijl als icons.ts: platte vormen op 48 bij 48.
import { icon } from './icons';
import type { PlayKind, PlayMove, PlayStyle } from './playplan';

const FUR = '#f2a03d', FUR_D = '#d07c1f', BELLY = '#ffe3b3', INK = '#3a2a1a', PINK = '#f3a6b8', BLUE = '#4a90e2', WATER = '#6ec3e8';
const RED = '#e0584f', SUN = '#ffd23f', SUN_D = '#e5b520', GRASS = '#86c95c', GRASS_D = '#5fa544', WOOD = '#c58a4b', WOOD_D = '#a8743f';

/** Hoe het diertje staat. Hoeken in graden, met de klok mee; het diertje kijkt naar rechts. */
interface Pose {
  /** Het midden van het lijf, en hoe ver het hele dier gedraaid is (plus is de kop omlaag, min is steigeren). */
  x: number;
  y: number;
  turn?: number;
  /** De voorpoten en de achterpoten: min zwaait naar voren, plus naar achteren. `fl2` en `hl2`: de poten aan de andere kant, als die anders staan. */
  fl?: number;
  hl?: number;
  fl2?: number;
  hl2?: number;
  /** De kop (plus is knikken) en de staart (plus is omhoog). */
  head?: number;
  tail?: number;
  /** Op zijn rug (ondersteboven), hoe groot, hoe lang uitgerekt, en hoe doorzichtig (een schim bij schudden). */
  flip?: boolean;
  size?: number;
  long?: number;
  ghost?: number;
}

const leg = (x: number, a: number, c: string): string => `<rect x="${x - 2.4}" y="2.5" width="4.8" height="10" rx="2.4" fill="${c}" transform="rotate(${a} ${x} 4)"/>`;

/** Het diertje zelf: een oranje hondje met een lichte buik, spitse oren en een krulstaart. */
function pet(p: Pose): string {
  const s = p.size ?? 0.8, fl = p.fl ?? 0, hl = p.hl ?? 0;
  const out =
    `<g transform="translate(${p.x} ${p.y}) rotate(${p.turn ?? 0}) scale(${s * (p.long ?? 1)} ${p.flip ? -s : s})"${p.ghost ? ` opacity="${p.ghost}"` : ''}>` +
    leg(-5.5, p.hl2 ?? hl, FUR_D) +
    leg(5, p.fl2 ?? fl, FUR_D) +
    `<path d="M-10 -2 Q-17 -4 -15.5 -12" fill="none" stroke="${FUR_D}" stroke-width="4.2" stroke-linecap="round" transform="rotate(${p.tail ?? 0} -10 -2)"/>` +
    `<ellipse rx="11.5" ry="8" fill="${FUR}"/><ellipse cx="0.5" cy="3.7" rx="7.5" ry="3.5" fill="${BELLY}"/>` +
    leg(-8, hl, FUR) +
    leg(7.5, fl, FUR) +
    `<g transform="rotate(${p.head ?? 0} 8 -4)"><path d="M14 -15 L17.5 -22.5 L19.8 -13.5Z" fill="${FUR_D}"/><circle cx="12.5" cy="-9.5" r="7.6" fill="${FUR}"/>` +
    `<ellipse cx="18.2" cy="-6.8" rx="4.4" ry="3.3" fill="${BELLY}"/><circle cx="21.7" cy="-8" r="1.6" fill="${INK}"/><circle cx="13.9" cy="-11.3" r="1.6" fill="${INK}"/>` +
    `<path d="M6.5 -12.5 L7 -21.8 L13.6 -16Z" fill="${FUR}"/><path d="M8.2 -14.4 L8.4 -19 L11.6 -16.1Z" fill="${PINK}"/></g></g>`;
  // een schim is een egaal silhouet: zonder tweede neus en oog
  return p.ghost ? out.replace(/(fill|stroke)="#[0-9a-f]+"/g, `$1="${FUR}"`) : out;
}

const line = (d: string, w = 3, c = BLUE): string => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** De punt van een pijl op (x, y), wijzend naar `a` graden (0 is naar rechts). */
const tip = (x: number, y: number, a: number, c = BLUE): string =>
  `<path d="M-3.4 -3.6 L3.6 0 L-3.4 3.6Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" transform="translate(${x} ${y}) rotate(${a})"/>`;
const shadow = (x: number, rx: number, y = 43.6): string => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="2.1" fill="${INK}" opacity=".15"/>`;
const drop = (x: number, y: number, a = 0, k = 1): string =>
  `<path d="M0 -4.4 C3.6 0 3 3.4 0 3.4 C-3 3.4 -3.6 0 0 -4.4Z" fill="${WATER}" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"/>`;
const spark = (x: number, y: number, r: number, c = SUN): string =>
  `<path d="M0 ${-r} L${r * 0.28} ${-r * 0.28} L${r} 0 L${r * 0.28} ${r * 0.28} L0 ${r} L${-r * 0.28} ${r * 0.28} L${-r} 0 L${-r * 0.28} ${-r * 0.28}Z" fill="${c}" transform="translate(${x} ${y})"/>`;

/** De veren van het pronken: een waaier achter het dier, elk met een oog aan het eind. */
const fan = (): string => {
  let out = '';
  for (let i = 0; i < 7; i++) {
    const a = -63 + i * 21;
    out +=
      `<g transform="translate(21 37) rotate(${a})"><path d="M0 0 L-4 -17.5 Q0 -23.5 4 -17.5Z" fill="${i % 2 ? '#2f9d8f' : '#3fb87a'}"/>` +
      `<circle cy="-17" r="3.2" fill="${SUN}"/><circle cy="-17" r="1.8" fill="${BLUE}"/></g>`;
  }
  return out;
};

const MOVES: Record<PlayMove, string> = {
  // springen: hoog in de lucht met de poten ingetrokken, streepjes eronder
  hop: shadow(21, 6.5) + line('M13.5 35 v5 M21 37 v5 M28.5 35 v5') + pet({ x: 21, y: 22, turn: -6, fl: -42, hl: 42, tail: 25 }),
  // draaisprong: in de lucht, met een ronde pijl op de grond eronder
  jumpturn: line('M41 40 A17 4.6 0 1 1 30.5 35.8') + tip(31.5, 35.9, 8) + pet({ x: 23, y: 20.5, turn: -14, fl: -38, hl: 40, tail: 20 }),
  // draaien: op de grond, met een hoepel van een pijl om het lijf (de achterkant achter het dier, de voorkant ervoor)
  spin: shadow(22, 10) + line('M4 31 A18.5 6.5 0 0 1 41 31') + pet({ x: 22, y: 32 }) + line('M41 31 A18.5 6.5 0 0 1 13 36.7') + tip(12, 36.3, 200),
  // buigen: de voorpoten plat naar voren, de kont en de staart omhoog
  bow: shadow(24, 12) + pet({ x: 22, y: 31.5, turn: 21, fl: -72, hl: -21, head: -22, tail: 42 }) + line('M5.5 14 q-2.6 3 -1.4 6.6 M10 10.6 q-2 2.4 -1 5', 2.6),
  // rollen: op de rug met de poten in de lucht, een boog eroverheen
  roll: shadow(24, 12) + pet({ x: 22, y: 32, flip: true, fl: -24, hl: 24, head: 55, tail: -20 }) + line('M8 15 Q24 1 40 15') + tip(40.4, 15.4, 52),
  // zwaaien: zittend, met één voorpoot in de lucht
  wave: shadow(20, 10) + pet({ x: 20, y: 31, turn: -50, hl: 6, fl2: 34, fl: -96, head: 34, tail: -30 }) + line('M37.5 6 q3.4 3.4 0.4 7.4 M42 3.4 q5 5.6 0.6 12.4', 2.6),
  // rekken: lang uitgestrekt, de voorpoten ver naar voren en de achterpoten naar achteren
  stretch: shadow(24, 15) + pet({ x: 23, y: 33, long: 1.22, turn: 7, fl: -62, hl: 58, head: -14, tail: 10 }) + line('M9 12.5 H39', 2.8) + tip(40, 12.5, 0) + tip(8, 12.5, 180),
  // schudden: schimmen aan weerskanten en druppels die wegvliegen
  shake:
    shadow(22, 11) + pet({ x: 18.5, y: 32, ghost: 0.28 }) + pet({ x: 25.5, y: 32, ghost: 0.28 }) + pet({ x: 22, y: 32, tail: 15 }) +
    drop(5, 15, -40) + drop(13, 7, -15, 0.85) + drop(27, 5.5, 12, 0.85) + drop(43, 20, 55) + drop(4, 27, -70, 0.75),
  // knikken: de kop omlaag, met een pijl op en neer ernaast
  bob: shadow(18, 10) + pet({ x: 17, y: 32, head: 30 }) + line('M43 11 Q47 20.5 43 30', 2.8) + tip(42.5, 10, -112) + tip(42.5, 31, 112),
  // pronken: een waaier van veren achter het dier
  fan: shadow(25, 13) + fan() + pet({ x: 27, y: 34.5, turn: -6, head: -4, size: 0.68 }),
  // klappen: rechtop, de voorpoten tegen elkaar, met een vonk
  clap: shadow(19, 10) + pet({ x: 19, y: 31, turn: -50, hl: 6, fl: -44, fl2: -36, head: 36, tail: -30 }) + spark(39.5, 22, 5.2) + line('M39 12 l1.6 -3 M44.6 15.4 l2.6 -1.6 M45 28.6 l2.6 1.4', 2.2, SUN_D),
  // hoog springen: uit het water omhoog, met druppels
  breach:
    `<path d="M0 41 Q6 37 12 41 T24 41 T36 41 T48 41 V48 H0Z" fill="${WATER}"/>` +
    drop(9, 31, -25, 0.9) + drop(16, 36, 0, 0.8) + drop(38, 33, 30, 0.9) + pet({ x: 23, y: 21.5, turn: -38, fl: -34, hl: 44, tail: 12, size: 0.72 }) +
    `<path d="M0 44 Q6 40.5 12 44 T24 44 T36 44 T48 44 V48 H0Z" fill="#9bd9f2"/>`,
  // steigeren: hoog op de achterpoten, de voorpoten trappelen in de lucht
  prance:
    shadow(17, 9) + `<circle cx="7" cy="41" r="2.6" fill="#e8dcc4"/><circle cx="27" cy="42" r="2.1" fill="#e8dcc4"/>` +
    pet({ x: 19, y: 28.5, turn: -44, hl: 44, hl2: 30, fl: -84, fl2: -30, head: 22, tail: -34 }) + line('M40 8.6 l3.6 -2 M42.6 15 h4.2 M39 27.4 l3.6 1.6', 2.4),
  // salto: ondersteboven in de lucht, met een lus eromheen
  flip: line('M33 8.6 A17.5 17.5 0 1 1 15 8.6') + tip(15.8, 8.2, -27) + pet({ x: 24.5, y: 25, turn: 158, fl: -40, hl: 40, tail: 25, size: 0.64 }),
};

/** Het plaatje op de knop van een beweging bij het nadoen: het diertje doet hem voor. */
export const moveIcon = (m: PlayMove): string => `<svg viewBox="0 0 48 48" aria-hidden="true">${MOVES[m]}</svg>`;

const svg = (body: string): string => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;

/** De bal van het gooien: rood met witte stippen, net als de bal in de wereld. */
const BALL =
  `<circle cx="24" cy="25" r="18" fill="${RED}"/><g fill="#fff"><circle cx="17" cy="17" r="4"/><circle cx="31" cy="15.5" r="3.4"/><circle cx="35.5" cy="27" r="3.6"/><circle cx="25" cy="28" r="4.2"/>` +
  `<circle cx="13" cy="30" r="3.4"/><circle cx="22" cy="39.5" r="2.8"/><circle cx="33" cy="37.6" r="2.6"/></g><path d="M9 19 Q13 10 22 8.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`;
/** De strandbal: zes banen in drie kleuren, met een witte dop. */
const BEACH =
  `<circle cx="24" cy="25" r="18" fill="#fff"/><path d="M24 7 A18 18 0 0 1 39.6 16 Q31 17 24 25Z" fill="${RED}"/><path d="M39.6 34 A18 18 0 0 1 24 43 Q26 33 24 25Z" fill="${BLUE}"/>` +
  `<path d="M8.4 34 A18 18 0 0 1 8.4 16 Q17 19 24 25Z" fill="${SUN}"/><circle cx="24" cy="25" r="18" fill="none" stroke="#d9dfe6" stroke-width="1.6"/><circle cx="24" cy="25" r="3.6" fill="#fff" stroke="#d9dfe6" stroke-width="1.4"/>`;
/** Het takje: krom, met een zijtakje en een blaadje. */
const TWIG =
  `<path d="M6 38 Q20 34 28 22 T43 9" fill="none" stroke="${WOOD_D}" stroke-width="7" stroke-linecap="round"/><path d="M6 38 Q20 34 28 22 T43 9" fill="none" stroke="${WOOD}" stroke-width="3.4" stroke-linecap="round"/>` +
  `<path d="M22 30 L15 19" fill="none" stroke="${WOOD_D}" stroke-width="4.6" stroke-linecap="round"/><path d="M15 19 Q8 17 6 9 Q15 9 17 16Z" fill="${GRASS_D}"/><circle cx="6.4" cy="38" r="3" fill="#e9c99a"/>`;
/** Het touw: gedraaide strengen in een lus, met een knoop en het rode lintje. */
const ROPE =
  `<path d="M5 33 Q14 12 24 24 T43 15" fill="none" stroke="#cf9a55" stroke-width="8" stroke-linecap="round"/><path d="M5 33 Q14 12 24 24 T43 15" fill="none" stroke="#f3d9a4" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="4.5 4"/>` +
  `<circle cx="42.6" cy="15.2" r="5" fill="#cf9a55"/><path d="M20 19 h8 v9 l-4 -3 l-4 3Z" fill="${RED}"/><rect x="19" y="17" width="10" height="5" rx="2" fill="#c0423a"/>`;
/** De borstel: een houten ovaal met haren en een rode band. */
const BRUSH =
  `<g transform="rotate(-24 24 24)"><rect x="9" y="26" width="30" height="11" rx="2.5" fill="#f4e3a6"/><path d="M12 27 v9 M16 27 v9 M20 27 v9 M24 27 v9 M28 27 v9 M32 27 v9 M36 27 v9" stroke="#d9bf6a" stroke-width="1.6"/>` +
  `<rect x="6" y="14" width="36" height="14" rx="7" fill="${WOOD}"/><rect x="6" y="14" width="36" height="6" rx="3" fill="#d9a468"/><rect x="19" y="10" width="10" height="20" rx="3" fill="${RED}"/></g>` +
  spark(40, 9, 4.6) + spark(8, 40, 3.2);
/** De kriebelveer: roze, met een witte schacht en een krul. */
const FEATHER =
  `<path d="M40 5 Q15 8 10 34 Q23 34 34 22 Q40 14 40 5Z" fill="#f48fb5"/><path d="M40 5 Q26 14 21 34 Q14 35 10 34 Q15 8 40 5Z" fill="#f9b3cf"/>` +
  `<path d="M38 8 Q22 20 7 43" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M18 17 l5 4 M14 25 l5 3 M28 12 l4 5" fill="none" stroke="#e06a99" stroke-width="1.8" stroke-linecap="round"/>`;
/** Verstoppertje: twee oren en twee ogen boven een struik uit. */
const PEEK =
  `<path d="M14 22 L15 9 L23 17Z M34 22 L33 9 L25 17Z" fill="${FUR}"/><path d="M16 19 L16.5 13 L20.4 17Z M32 19 L31.5 13 L27.6 17Z" fill="${PINK}"/><path d="M11 30 Q11 15 24 15 Q37 15 37 30Z" fill="${FUR}"/>` +
  `<circle cx="19" cy="24" r="2.3" fill="${INK}"/><circle cx="29" cy="24" r="2.3" fill="${INK}"/><circle cx="19.8" cy="23.2" r="0.8" fill="#fff"/><circle cx="29.8" cy="23.2" r="0.8" fill="#fff"/>` +
  `<path d="M2 44 Q1 33 9 32 Q11 25 19 28 Q24 23 30 28 Q38 25 40 32 Q47 33 46 44Z" fill="${GRASS_D}"/><path d="M6 44 Q6 37 12 36.5 Q15 31.5 21 34 Q25 31 29 34.5 Q35 32 37 37 Q42 37.5 42 44Z" fill="${GRASS}"/>`;
/** Nadoen: het diertje springt, met eronder het rijtje dat je moet onthouden. */
const COPY =
  pet({ x: 22, y: 19, turn: -6, fl: -42, hl: 42, tail: 25, size: 0.74 }) + `<circle cx="11" cy="41" r="4.6" fill="${SUN}"/><circle cx="24" cy="41" r="4.6" fill="${BLUE}"/><circle cx="37" cy="41" r="4.6" fill="#f06aa6"/>`;

/** Het plaatje van een spelletje, voor het rondje linksboven op de balk. */
export function gameIcon(kind: PlayKind, style: PlayStyle): string {
  switch (kind) {
    case 'treats':
      return icon('treat');
    case 'fetch':
      return svg(style.toss === 'stick' ? TWIG : style.toss === 'push' ? BEACH : BALL);
    case 'tug':
      return svg(ROPE);
    case 'simon':
      return svg(COPY);
    case 'brush':
      return svg(style.rub === 'tickle' ? FEATHER : BRUSH);
    case 'rhythm':
      return icon('drum');
    case 'hide':
      return svg(PEEK);
  }
}

/** De borstel of de veer, klein: schuift mee op de meter bij het borstelen. */
export const rubIcon = (tickle: boolean): string => svg(tickle ? FEATHER : BRUSH);

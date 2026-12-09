// Plaatjes voor het kraampoetsen en de wc (zie shopclean.ts): een plaatje per spelletje voor de bolletjes bovenaan de kaart, en
// het gereedschap dat je vinger volgt. Eigen tekeningen (geen emoji), in dezelfde stijl als icons.ts: platte vormen op
// 48 bij 48. Dit bestand staat los van icons.ts, dus de plaatjes komen als HTML terug, net als icon() dat doet.
import { icon } from './icons';
import type { CleanGame } from './shopcleanplan';

const INK = '#3a2a1a', SUN = '#ffd23f', SUN_D = '#e5b520', GREY = '#8a8f98', RED = '#e0584f', RED_D = '#b83a32';
const WOOD = '#c58a4b', WOOD_D = '#a8743f', WATER = '#9fd0ee', WATER_D = '#4f9fcc';
const STAR_PATH = 'M24 4 L30 17 L44 19 L34 29 L36.5 43 L24 36.5 L11.5 43 L14 29 L4 19 L18 17Z';

const svg = (inner: string, cls = ''): string => `<svg class="ic ${cls}" viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;

const PICS = {
  // de trekker voor de ruit: een rubberen lat op een geel houdertje, met een blauwe steel en twee druppels
  squeegee:
    `<path d="M24 21 L31 45" stroke="#4a90e2" stroke-width="5.5" stroke-linecap="round"/>` +
    `<rect x="9" y="13" width="30" height="9" rx="3" fill="${SUN}" stroke="${SUN_D}" stroke-width="2"/><rect x="5" y="8" width="38" height="6.5" rx="3.2" fill="#3d4f5a"/>` +
    `<path d="M11 28 c3 4 3 7 0 7 c-3 0 -3 -3 0 -7Z M38 31 c2.5 3.4 2.5 6 0 6 c-2.5 0 -2.5 -2.6 0 -6Z" fill="${WATER}"/>`,
  // een propje papier dat wegvliegt
  paperball:
    `<path d="M3 15 h8 M2 23 h7 M4 31 h6" stroke="${GREY}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="28" cy="24" r="16" fill="#fff" stroke="${GREY}" stroke-width="2.2"/>` +
    '<path d="M15 21 L23 25 L21 33 M23 25 L32 19 L40 24 M32 19 L30 10 M25 39 L29 31 L37 33" fill="none" stroke="#b4bac2" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
  // een vliegje: een donker lijfje, twee doorzichtige vleugels en grote ogen
  fly:
    `<ellipse cx="15" cy="15" rx="8.5" ry="12" transform="rotate(-28 15 15)" fill="#e6f5ff" stroke="#9fb8c9" stroke-width="2"/>` +
    `<ellipse cx="33" cy="15" rx="8.5" ry="12" transform="rotate(28 33 15)" fill="#e6f5ff" stroke="#9fb8c9" stroke-width="2"/>` +
    `<path d="M15 34 l-6 5 M33 34 l6 5 M18 38 l-3 6 M30 38 l3 6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
    '<ellipse cx="24" cy="30" rx="11" ry="12" fill="#3d4450"/>' +
    `<circle cx="19" cy="24" r="5.2" fill="#fff"/><circle cx="29" cy="24" r="5.2" fill="#fff"/><circle cx="20" cy="25" r="2.5" fill="${INK}"/><circle cx="30" cy="25" r="2.5" fill="${INK}"/>` +
    '<path d="M20 33 Q24 36 28 33" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>',
  // de dweil: een houten steel met een kop van dikke blauwe draden
  mop:
    `<path d="M41 4 L23 29" stroke="${WOOD}" stroke-width="4.5" stroke-linecap="round"/><rect x="11" y="27" width="22" height="6" rx="2.5" fill="${GREY}" transform="rotate(14 22 30)"/>` +
    `<path d="M13 32 Q10 39 12 45 M17 33 Q15 40 17 46 M21 34 Q20 41 22 46 M25 35 Q25 41 27 45 M29 35 Q30 40 33 43" fill="none" stroke="${WATER_D}" stroke-width="6.5" stroke-linecap="round"/>` +
    `<path d="M13 32 Q10 39 12 45 M17 33 Q15 40 17 46 M21 34 Q20 41 22 46 M25 35 Q25 41 27 45 M29 35 Q30 40 33 43" fill="none" stroke="#dff1fb" stroke-width="3.6" stroke-linecap="round"/>`,
  // de volle vuilniszak met een geel bandje om de knoop
  trashbag:
    '<path d="M19 15 Q13 6 17 3.5 Q21.5 5 22 13 M29 15 Q35 6 31 3.5 Q26.5 5 26 13" fill="#5f7a8c" stroke="#3d5363" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M10 39 Q6 26 17 18 L19 14 L29 14 L31 18 Q42 26 38 39 Q36 45 24 45 Q12 45 10 39Z" fill="#5f7a8c" stroke="#3d5363" stroke-width="2" stroke-linejoin="round"/>' +
    `<rect x="19.5" y="12" width="9" height="4.5" rx="2" fill="${SUN}"/><path d="M15 25 Q12.5 31 14.5 37" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>`,
  // de krabber: een plat metalen blad met een rood handvat, en een stukje kauwgom
  scraper:
    `<path d="M27 22 L41 8" stroke="${RED}" stroke-width="7.5" stroke-linecap="round"/><path d="M27 22 L41 8" stroke="#f08a80" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M7 33 L21 19 L31 29 L17 43Z" fill="#c8cdd4" stroke="${GREY}" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 34.5 L17 43" stroke="#f4f6f8" stroke-width="2.4" stroke-linecap="round"/>` +
    '<path d="M3 43 Q3 38 8 39 Q12 38 11 43 Q10 47 6 46 Q3 46 3 43Z" fill="#f48fb1" stroke="#d9668f" stroke-width="1.4"/>',
  // het bord van de kraam met een ster erop, dat glimt
  sign:
    `<path d="M14 36 V46 M34 36 V46" stroke="${WOOD_D}" stroke-width="3.6" stroke-linecap="round"/>` +
    `<rect x="5" y="8" width="38" height="29" rx="8" fill="#fff7e0" stroke="${SUN_D}" stroke-width="3.6"/>` +
    `<path d="${STAR_PATH}" transform="translate(13.5 11.5) scale(.44)" fill="${SUN}" stroke="${SUN_D}" stroke-width="3"/>` +
    '<path d="M40 2 L41.4 5.6 L45 7 L41.4 8.4 L40 12 L38.6 8.4 L35 7 L38.6 5.6Z" fill="#fff" stroke="#ffb428" stroke-width="1.4"/>',
  // het blik met kruimels erop
  dustpan:
    `<path d="M32 30 L43 16" stroke="${RED_D}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M4 31 H33 L38 43 Q38 45 36 45 H9 Q7 45 6.5 43Z" fill="${RED}" stroke="${RED_D}" stroke-width="2" stroke-linejoin="round"/><path d="M4 31 H33" stroke="${RED_D}" stroke-width="3.4" stroke-linecap="round"/>` +
    `<g fill="${WOOD_D}"><circle cx="15" cy="37" r="2.4"/><circle cx="22" cy="39.5" r="2"/><circle cx="27" cy="36.5" r="2.2"/></g><rect x="17" y="34" width="7" height="2.6" rx="1.2" fill="${SUN}" transform="rotate(-20 20 35)"/>`,
  // de wc-borstel: een witte steel met een blauwe borstel onderaan (de borstel zit linksonder, onder je vinger)
  toiletbrush:
    `<path d="M40 4 L22 30" stroke="#f4f6f8" stroke-width="6" stroke-linecap="round"/><path d="M40 4 L22 30" stroke="#c9d6dc" stroke-width="1.6" stroke-linecap="round"/>` +
    '<ellipse cx="16" cy="36" rx="12" ry="9" transform="rotate(-34 16 36)" fill="#4a90e2" stroke="#2f6fb8" stroke-width="2"/>' +
    '<path d="M6 34 l-3 2 M8 40 l-3 3 M13 44 l-2 3 M19 45 l0 3 M25 42 l3 2 M9 29 l-3 0" stroke="#2f6fb8" stroke-width="2" stroke-linecap="round"/>',
  // de spiegel: een ronde spiegel met een zilveren rand en twee glinsters
  mirror:
    '<ellipse cx="24" cy="24" rx="17" ry="20" fill="#dff3fb" stroke="#9aa7b0" stroke-width="4"/>' +
    '<path d="M15 20 L24 11 M15 29 L31 13" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M38 36 L39.2 39 L42 40 L39.2 41 L38 44 L36.8 41 L34 40 L36.8 39Z" fill="#fff" stroke="#ffb428" stroke-width="1.2"/>',
  // een wc-rol: een witte rol met een flapje dat naar beneden hangt
  roll:
    '<rect x="8" y="8" width="32" height="22" rx="8" fill="#fff" stroke="#b9c4cc" stroke-width="2.2"/><ellipse cx="13" cy="19" rx="3.4" ry="7" fill="#c8a06a"/>' +
    '<path d="M14 28 H36 V44 L32.5 41.5 L29 44 L25.5 41.5 L22 44 L18.5 41.5 L14 44Z" fill="#fff" stroke="#b9c4cc" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<g fill="#dfe6ea"><circle cx="20" cy="34" r="1.4"/><circle cx="26" cy="36" r="1.4"/><circle cx="31" cy="33" r="1.4"/></g>',
  // de ontstopper: een rode rubberen kop aan een houten steel
  plunger:
    `<path d="M24 3 V26" stroke="${WOOD}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M9 40 Q9 25 24 25 Q39 25 39 40Z" fill="${RED}" stroke="${RED_D}" stroke-width="2.2" stroke-linejoin="round"/><rect x="6" y="38" width="36" height="6" rx="3" fill="${RED_D}"/>` +
    '<path d="M15 33 Q17 29 21 28" fill="none" stroke="#f08a80" stroke-width="2.4" stroke-linecap="round"/>',
  // de luchtverfrisser: een roze busje met een wolkje bloemengeur
  freshener:
    '<rect x="8" y="18" width="16" height="27" rx="4" fill="#f48fb1" stroke="#d9668f" stroke-width="2"/><rect x="10" y="11" width="12" height="8" rx="2" fill="#fff" stroke="#c9d6dc" stroke-width="1.8"/>' +
    '<path d="M12 30 h8 M12 35 h8" stroke="#fbd0e0" stroke-width="2.4" stroke-linecap="round"/>' +
    '<g fill="#fff" stroke="#f3a6c4" stroke-width="1.6"><circle cx="31" cy="11" r="4"/><circle cx="38" cy="8" r="3.4"/><circle cx="40" cy="16" r="3.6"/></g>' +
    `<path d="M35 26 l1.6 3.4 3.6.4 -2.7 2.4.8 3.6 -3.3 -1.9 -3.3 1.9.8 -3.6 -2.7 -2.4 3.6 -.4Z" fill="${SUN}" stroke="${SUN_D}" stroke-width="1.2"/>`,
  // het zeeppompje: een doorzichtig potje met roze zeep en een pompje erop
  soap:
    '<path d="M20 9 H32 M26 9 V15" stroke="#8a8f98" stroke-width="3.4" stroke-linecap="round"/><rect x="21" y="14" width="10" height="6" rx="2" fill="#c9d6dc"/>' +
    '<rect x="11" y="19" width="26" height="26" rx="7" fill="#e8f6fb" stroke="#9fb8c9" stroke-width="2.2"/><path d="M13 31 Q24 28 35 31 V38 Q35 43 30 43 H18 Q13 43 13 38Z" fill="#f48fb1"/>' +
    '<g fill="#fff" stroke="#f3a6c4" stroke-width="1.2"><circle cx="40" cy="12" r="3"/><circle cx="44" cy="20" r="2.2"/></g>',
} satisfies Record<string, string>;

export type CleanPic = keyof typeof PICS;

/** Een plaatje van het kraampoetsen als HTML. */
export const cleanIcon = (id: CleanPic, cls = ''): string => svg(PICS[id], cls);

/** Het plaatje van elk spelletje, voor de bolletjes bovenaan de kaart. */
export function gamePic(game: CleanGame): string {
  switch (game) {
    case 'counter': return icon('cloth');
    case 'window': return cleanIcon('squeegee');
    case 'toss': return cleanIcon('paperball');
    case 'flies': return cleanIcon('fly');
    case 'mop': return cleanIcon('mop');
    case 'bag': return cleanIcon('trashbag');
    case 'hose': return icon('hose');
    case 'gum': return cleanIcon('scraper');
    case 'sign': return cleanIcon('sign');
    case 'crumbs': return cleanIcon('dustpan');
    case 'bowl': return cleanIcon('toiletbrush');
    case 'mirror': return cleanIcon('mirror');
    case 'roll': return cleanIcon('roll');
    case 'plunger': return cleanIcon('plunger');
    case 'stink': return cleanIcon('freshener');
    case 'soap': return cleanIcon('soap');
  }
}

// De plaatjes van Dinoland: de wereld, het stroomhek en de stroomkast, de vulkaangrond, het varenbed, het nieuwe
// speelgoed en de oerplanten. Eigen tekeningen (geen emoji), in dezelfde stijl als icons.ts. Dit bestand staat los
// (icons.ts zet ze er met één regel bij), dus het heeft zijn eigen kleine hulpjes.
const INK = '#3a2a1a', SUN = '#ffd23f', SUN_D = '#e5b520', GREY = '#8a8f98';
const FERN = '#5fa544', FERN_D = '#3f7f3a', FERN_L = '#86c95c';
const LAVA = '#ff8c2a', LAVA_L = '#ffd23f';

/** Een tegel van bovenaf (een ruit), net als bij de andere soorten grond. */
const tile = (a: string, b = a): string =>
  `<path d="M24 9 L45 24 L24 39 L3 24Z" fill="${a}"/>` + (b !== a ? `<path d="M24 9 L45 24 L24 39Z" fill="${b}"/>` : '');
/** Een varenblad: een gebogen steel met blaadjes aan twee kanten, van (x, y) in de richting `deg` (graden), `len` lang. */
const frond = (x: number, y: number, deg: number, len: number, color: string): string => {
  let leaves = '';
  for (let i = 1; i <= 4; i++) {
    const d = (len * i) / 5, w = (len / 5) * (1.15 - i * 0.12);
    leaves += `<ellipse cx="${d}" cy="${-w * 0.8}" rx="${w * 0.75}" ry="${w * 0.45}" transform="rotate(-35 ${d} ${-w * 0.8})"/>` +
      `<ellipse cx="${d}" cy="${w * 0.8}" rx="${w * 0.75}" ry="${w * 0.45}" transform="rotate(35 ${d} ${w * 0.8})"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${deg})" fill="${color}"><path d="M0 0 Q${len * 0.5} ${-len * 0.08} ${len} 0" stroke="${color}" stroke-width="2" fill="none" stroke-linecap="round"/>${leaves}</g>`;
};
/** Een gele bliksemschicht met een donkere rand, om (x, y) en zo groot als `s` (1 = 20 hoog). */
const bolt = (x: number, y: number, s = 1, fill = SUN): string =>
  `<path d="M${x + 2 * s} ${y - 10 * s} L${x - 5 * s} ${y + 1 * s} L${x} ${y + 1 * s} L${x - 2 * s} ${y + 10 * s} L${x + 5 * s} ${y - 2 * s} L${x} ${y - 2 * s}Z" fill="${fill}" stroke="${INK}" stroke-width="${1.4 * s}" stroke-linejoin="round"/>`;
/** Een waarschuwingsbord: een geel driehoekje met een zwarte bliksem. */
const warn = (x: number, y: number, s = 1): string =>
  `<path d="M${x} ${y - 8 * s} L${x + 8.5 * s} ${y + 6 * s} H${x - 8.5 * s}Z" fill="${SUN}" stroke="${INK}" stroke-width="${1.6 * s}" stroke-linejoin="round"/>` +
  `<path d="M${x + 1 * s} ${y - 4 * s} L${x - 2.4 * s} ${y + 1 * s} H${x} L${x - 1 * s} ${y + 4.6 * s} L${x + 2.6 * s} ${y - 0.6 * s} H${x}Z" fill="${INK}"/>`;
/** Een ei met spikkels. */
const egg = (x: number, y: number, r: number, color: string, spot: string, tilt = 0): string =>
  `<g transform="rotate(${tilt} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${r * 0.78}" ry="${r}" fill="${color}" stroke="${INK}" stroke-width="1.4"/>` +
  `<circle cx="${x - r * 0.25}" cy="${y - r * 0.3}" r="${r * 0.14}" fill="${spot}"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.1}" r="${r * 0.12}" fill="${spot}"/><circle cx="${x - r * 0.1}" cy="${y + r * 0.45}" r="${r * 0.1}" fill="${spot}"/>` +
  `<ellipse cx="${x - r * 0.3}" cy="${y - r * 0.45}" rx="${r * 0.16}" ry="${r * 0.26}" fill="#fff" opacity=".6"/></g>`;

export const DINO_ICONS = {
  // de wereld: een vulkaan met gloeiende lava en rookwolkjes, en een varen ervoor
  world_dino:
    '<circle cx="31" cy="9" r="5" fill="#d9dde3"/><circle cx="37" cy="6.5" r="4" fill="#e8ebef"/><circle cx="26" cy="7" r="3.4" fill="#e8ebef"/>' +
    '<path d="M4 42 L19 15 H29 L44 42Z" fill="#8a6a52"/><path d="M19 15 H29 L32 21 Q27 18 24 23 Q21 18 16 21Z" fill="#6f523e"/>' +
    `<path d="M19.5 15 H28.5 L27 19 Q25.5 26 24 22 Q22.5 27 21.5 19Z" fill="${LAVA}"/><path d="M21 15 H27 L26 17 Q24.5 20 24 17.5 Q23 20 22 17Z" fill="${LAVA_L}"/>` +
    '<path d="M4 42 H44 V45 H4Z" fill="#6fb44c"/>' + frond(6, 43, -62, 17, FERN_D) + frond(9, 44, -38, 15, FERN),
  // het stroomhek: twee hoge palen met gele kapjes, vier draden en een geel waarschuwingsbord
  electric:
    '<path d="M3 41 H45" stroke="#86c95c" stroke-width="5" stroke-linecap="round"/>' +
    `<rect x="6" y="6" width="5" height="36" rx="1.5" fill="#5f6b73"/><rect x="37" y="6" width="5" height="36" rx="1.5" fill="#5f6b73"/>` +
    `<circle cx="8.5" cy="6" r="3.2" fill="${SUN}" stroke="${INK}" stroke-width="1.2"/><circle cx="39.5" cy="6" r="3.2" fill="${SUN}" stroke="${INK}" stroke-width="1.2"/>` +
    `<path d="M11 12 H37 M11 19 H37 M11 26 H37 M11 33 H37" stroke="${INK}" stroke-width="1.8"/>` +
    '<path d="M11 12 H37 M11 19 H37 M11 26 H37 M11 33 H37" stroke="#bfe6ff" stroke-width=".8" stroke-dasharray="3 3"/>' +
    warn(24, 25, 1.05),
  // de stroomkast: een grijze kast met een bliksem op de deur, een groen lampje en een dikke kabel naar de grond
  powerbox:
    `<path d="M24 38 Q24 44 33 44 H44" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>` +
    '<rect x="9" y="9" width="30" height="30" rx="3" fill="#9aa3ab" stroke="#5f6b73" stroke-width="2"/>' +
    '<rect x="12.5" y="12.5" width="23" height="23" rx="1.5" fill="#b7c0c8"/><rect x="31" y="21" width="2.6" height="7" rx="1.2" fill="#5f6b73"/>' +
    `<circle cx="24" cy="6.5" r="4" fill="#4fd662" stroke="${INK}" stroke-width="1.3"/><circle cx="23" cy="5.4" r="1.2" fill="#fff" opacity=".8"/>` +
    bolt(22.5, 24, 0.95),
  // vulkaangrond: donker, met gloeiende scheurtjes en een paar vonkjes
  lava:
    tile('#5a4640', '#4a3832') +
    `<path d="M12 23 L18 25 L22 22 L28 26 L33 24" fill="none" stroke="${LAVA}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M20 31 L24 29 L27 32" fill="none" stroke="${LAVA}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M14 23.5 L18 25 L21 23" fill="none" stroke="${LAVA_L}" stroke-width="1" stroke-linecap="round"/>` +
    `<circle cx="31" cy="18" r="1.3" fill="${LAVA_L}"/><circle cx="16" cy="29" r="1.1" fill="${LAVA}"/><circle cx="35" cy="28" r="1.4" fill="#2f2420"/>`,
  // het varenbed: een rond bed van grote varenbladeren met een zachte kuil in het midden
  fernbed:
    '<ellipse cx="24" cy="31" rx="19" ry="10" fill="#7a5a34"/>' +
    frond(24, 31, 180, 18, FERN_D) + frond(24, 31, 0, 18, FERN_D) + frond(24, 31, 205, 17, FERN) + frond(24, 31, -25, 17, FERN) + frond(24, 31, 160, 16, FERN_L) + frond(24, 31, 20, 16, FERN_L) +
    '<ellipse cx="24" cy="32" rx="9" ry="4.5" fill="#c9a26a"/><ellipse cx="22" cy="31" rx="4" ry="1.6" fill="#e3c08a"/>',
  // de keienbal: een grote ronde kei met vlekken en een plukje mos, en streepjes omdat hij rolt
  stoneball:
    `<path d="M3 20 H10 M2 27 H8 M4 34 H10" stroke="${GREY}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="27" cy="26" r="16" fill="#9aa0a8" stroke="${INK}" stroke-width="2"/>` +
    '<path d="M14 30 Q27 44 40 30 Q37 40 27 41.5 Q17 40 14 30Z" fill="#7d838b"/>' +
    '<circle cx="22" cy="22" r="2.6" fill="#7d838b"/><circle cx="33" cy="30" r="3.2" fill="#7d838b"/><circle cx="30" cy="18" r="1.8" fill="#7d838b"/>' +
    `<path d="M15 19 Q18 12 25 12 Q21 16 22 20Q18 18 15 19Z" fill="${FERN}"/><ellipse cx="21" cy="17" rx="3" ry="4.5" fill="#fff" opacity=".35" transform="rotate(35 21 17)"/>`,
  // een nest met drie grote dino-eieren
  eggs:
    '<ellipse cx="24" cy="35" rx="20" ry="8.5" fill="#8a6a3a"/><ellipse cx="24" cy="33.5" rx="16" ry="6" fill="#c9a26a"/>' +
    egg(15, 24, 9, '#f7f0dc', '#c9a26a', -14) + egg(33, 24, 9, '#bfe6d0', '#5fa57a', 14) + egg(24, 21, 10.5, '#f6e2b0', '#e08a4a') +
    '<path d="M4 34 Q8 41 18 43 M44 34 Q40 41 30 43" fill="none" stroke="#6b4a2a" stroke-width="2.2" stroke-linecap="round"/>',
  // het reuzenbot
  bone:
    '<g transform="rotate(-30 24 24)">' +
    `<path d="M14 21 H34 Q36 17 39.5 17.5 Q44 18.5 43 23 Q46 25 43 27.5 Q44 31.5 39.5 31 Q36 31.5 34 27 H14 Q12 31.5 8.5 31 Q4 30.5 5 26.5 Q2 24 5 21.5 Q4 17.5 8.5 17.5 Q12 17 14 21Z" fill="#f7f0dc" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    '<path d="M15 23 H33" stroke="#e3d3ac" stroke-width="2.6" stroke-linecap="round"/></g>',
  // paardenstaart: een bosje groene stengels met ringetjes van naaldjes
  horsetail:
    '<ellipse cx="24" cy="42" rx="12" ry="3" fill="#7a5a34" opacity=".55"/>' +
    [[16, 40, 14, -8], [24, 41, 8, 0], [32, 40, 13, 9], [20, 41, 20, -3], [28, 41, 19, 4]].map(([x, y, top, lean]) =>
      `<path d="M${x} ${y} L${x + lean * 0.4} ${top}" stroke="${FERN_D}" stroke-width="2.6" stroke-linecap="round"/>` +
      [0.25, 0.45, 0.65, 0.85].map(k => {
        const px = x + lean * 0.4 * k, py = y + (top - y) * k;
        return `<path d="M${px - 4} ${py + 1.5} L${px} ${py} L${px + 4} ${py + 1.5}" fill="none" stroke="${FERN}" stroke-width="1.6" stroke-linecap="round"/>`;
      }).join('') + `<ellipse cx="${x + lean * 0.4}" cy="${top}" rx="1.8" ry="3" fill="#a8743f"/>`,
    ).join(''),
  // een palmvaren: een korte dikke stam met ruitjes en een kroon van varenbladeren
  cycad:
    '<ellipse cx="24" cy="43" rx="11" ry="3" fill="#7a5a34" opacity=".5"/>' +
    '<path d="M19 43 Q18 30 20 22 H28 Q30 30 29 43Z" fill="#a8743f" stroke="#7a5230" stroke-width="1.5"/>' +
    '<path d="M19.5 39 L28.5 33 M19 33 L28.5 27 M20 27 L28 23 M19.5 33 L28.5 39 M19 27 L28.5 33" stroke="#7a5230" stroke-width="1.1"/>' +
    frond(24, 21, -168, 19, FERN_D) + frond(24, 21, -12, 19, FERN_D) + frond(24, 21, -140, 18, FERN) + frond(24, 21, -40, 18, FERN) + frond(24, 21, -90, 15, FERN_L) +
    '<ellipse cx="24" cy="21" rx="4" ry="2.5" fill="#6b8f3a"/>',
  // lavasteen: een donkere steen met gaatjes en een oranje gloed in de scheur
  lavarock:
    '<ellipse cx="24" cy="40" rx="17" ry="4" fill="#3a2a1a" opacity=".25"/>' +
    '<path d="M8 38 Q6 27 14 21 Q20 13 30 15 Q40 17 42 28 Q43 37 35 40 H13Q9 40 8 38Z" fill="#4a3f3c" stroke="#2a2220" stroke-width="2"/>' +
    '<path d="M14 25 Q19 18 27 19" fill="none" stroke="#6b5f5a" stroke-width="2.4" stroke-linecap="round"/>' +
    `<path d="M20 39 L23 31 L28 29 L31 22" fill="none" stroke="${LAVA}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M22 34 L23.5 31 L27 29.5" fill="none" stroke="${LAVA_L}" stroke-width="1.1" stroke-linecap="round"/>` +
    '<circle cx="15" cy="31" r="1.6" fill="#2a2220"/><circle cx="35" cy="31" r="1.9" fill="#2a2220"/><circle cx="33" cy="22" r="1.3" fill="#2a2220"/><circle cx="19" cy="25" r="1.2" fill="#2a2220"/>',
  // een brul: drie bogen geluid naast een open bek (voor de melding als een dino brult)
  roar:
    `<path d="M5 30 Q4 16 16 13 Q26 11 30 18 L22 21 L28 24 L20 27 Q24 31 18 35 Q8 38 5 30Z" fill="#6c9a4a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    `<circle cx="14" cy="19" r="2" fill="${INK}"/><path d="M18 26 L20 23.5 L21.5 26.5 L23.5 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M33 16 Q37 22 33 28 M37 12 Q43 22 37 32 M41 9 Q48 22 41 35" fill="none" stroke="${SUN_D}" stroke-width="2.6" stroke-linecap="round"/>`,
} satisfies Record<string, string>;

// Schoolletters: kleine letters zoals een kind ze op school leert schrijven, met een ronde a en g (een rondje met een
// stokje), een rechte y en geen schreefjes. Getekend als lijnen met ronde uiteinden, alsof ze met een dikke stift
// geschreven zijn. Zo ziet een kind dat net leert lezen precies de letters die het kent, op elk apparaat hetzelfde.
//
// Elke letter staat in een vak van 60 breed en 100 hoog: de grondlijn op 80, de bovenkant van een kleine letter op 45,
// lange letters (b, d, h, k, l) beginnen op 15 en staarten (g, j, p, q, y) gaan tot 100.

/** Rondje van een kleine letter: middelpunt (cx, 62.5), straal 17.5. */
const ring = (cx: number): string => `M${cx + 17.5} 62.5 A17.5 17.5 0 1 1 ${cx - 17.5} 62.5 A17.5 17.5 0 1 1 ${cx + 17.5} 62.5`;
/** Een punt boven de i en de j. */
const dot = (x: number): string => `M${x} 27 l0 0.1`;

/** Per letter de lijnen (SVG-paden). */
export const SCHOOL: Record<string, string> = {
  a: `${ring(27.5)} M45 45 V80`,
  b: `M15 15 V80 ${ring(32.5)}`,
  c: 'M44 50 A17.5 17.5 0 1 0 44 75',
  d: `${ring(27.5)} M45 15 V80`,
  e: 'M14 62.5 H48 A17.5 17.5 0 1 0 43 75',
  f: 'M30 80 V30 Q30 15 45 17 M17 45 H42',
  g: `${ring(27.5)} M45 45 V87 Q45 99 30 99 Q20 99 15 94`,
  h: 'M15 15 V80 M15 61 A15 15 0 0 1 45 61 V80',
  i: `M30 45 V80 ${dot(30)}`,
  j: `M35 45 V88 Q35 99 22 98 ${dot(35)}`,
  k: 'M17 15 V80 M45 45 L17 66 M27 59 L46 80',
  l: 'M30 15 V80',
  m: 'M9 45 V80 M9 58 A10.5 10.5 0 0 1 30 58 V80 M30 58 A10.5 10.5 0 0 1 51 58 V80',
  n: 'M15 45 V80 M15 61 A15 15 0 0 1 45 61 V80',
  o: ring(30),
  p: `M15 45 V100 ${ring(32.5)}`,
  q: `${ring(27.5)} M45 45 V100`,
  r: 'M17 45 V80 M17 60 Q20 46 42 47',
  s: 'M43 50 Q38 44 29 45 Q16 46 17 55 Q18 62 30 63 Q44 64 44 72 Q43 81 29 80 Q19 80 15 74',
  t: 'M28 22 V71 Q28 80 41 80 M15 45 H42',
  u: 'M15 45 V64 A15 15 0 0 0 45 64 M45 45 V80',
  v: 'M13 45 L30 80 L47 45',
  w: 'M7 45 L18 80 L30 52 L42 80 L53 45',
  x: 'M15 45 L45 80 M45 45 L15 80',
  y: 'M13 45 L30 80 M47 45 L23 100',
  z: 'M15 45 H45 L15 80 H45',
};

/** Een letter als plaatje (valt terug op gewone tekst voor iets wat er niet in staat). */
export function letterSvg(ch: string): string {
  const d = SCHOOL[ch];
  if (!d) return `<b class="hl-text">${ch}</b>`;
  return `<svg class="hl" viewBox="0 0 60 100" aria-label="${ch}" role="img"><path d="${d}"/></svg>`;
}

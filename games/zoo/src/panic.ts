// Dinoland: gasten die schrikken van een brullende dino, en grappige paniek als er een dino uitbreekt. Max: "dan
// brullen de DINOs en zijn de gasten bang en rennen ze weg ... en als ze uitbreken moet er ook soort van paniek zijn
// maar wel op een grappige manier." Hier staan de regels en de houdingen als getallen, zonder beeld, zodat het te
// testen is; de gast zelf (people.ts) zet ze om in bewegen.
//
// - Een brul (`roar`): de gast schrikt (een sprongetje achteruit, de handen omhoog), rent een paar tegels weg over het
//   pad en kalmeert dan weer. Een op de drie moet er daarna om lachen.
// - Paniek (`panic`): zolang er een dino los vlakbij loopt, rennen gasten met hun armen zwaaiend rond, springen ze op
//   en neer, duiken ze weg met hun handen op hun hoofd of rennen ze rondjes. Hoedjes vliegen van hun hoofd. Is de dino
//   gevangen (of ver weg), dan zijn ze na een paar tellen opgelucht en lachen ze erom.

export type FrightKind = 'roar' | 'panic';
/**
 * Hoe een gast in paniek raakt: wegrennen met de armen in de lucht (`run`), springen en gillen op de plek (`jump`),
 * wegduiken met de handen op het hoofd (`hide`), rondjes rennen (`circle`), of alleen met de armen zwaaien (`arms`: in
 * een rolstoel of achter de kinderwagen).
 */
export type PanicStyle = 'run' | 'jump' | 'hide' | 'circle' | 'arms';

export interface Fright {
  kind: FrightKind;
  style: PanicStyle;
  /** Waar de dino is (of was), in rastercoördinaten: daar rent de gast van weg. */
  x: number;
  y: number;
  /** Zoveel tellen duurt het al, en tot wanneer het duurt (dat schuift op zolang de dino in de buurt blijft). */
  t: number;
  until: number;
  /** Zo lang staat de gast eerst stil van schrik, voor hij wegrent. */
  wait: number;
  /** Moet de gast er na afloop om lachen? */
  laugh: boolean;
  /** Een eigen getal: zo zwaait niet iedereen precies tegelijk met zijn armen. */
  beat: number;
}

/**
 * De getallen. `roar`: zo lang duurt de schrik (van, tot), zo lang staat de gast eerst stil, zoveel tegels rent hij
 * weg en zo vaak lacht hij erna. `panic`: hetzelfde, en `linger`: zo lang blijft de paniek nog na als de dino niet meer
 * in de buurt is. `reach`: binnen zoveel tegels van de brul of de losse dino reageert een gast.
 */
export const FRIGHT = {
  roar: { seconds: [2.6, 4] as [number, number], wait: 0.45, steps: 3, laugh: 0.35, reach: 4.5 },
  panic: { seconds: [4, 6] as [number, number], wait: 0.3, steps: 4, laugh: 0.55, linger: 3.5, reach: 5 },
};
/** Hoe snel een geschrokken gast rent (tegels per tel): sneller dan gewoon lopen (0,8) en dan iemand met haast (1,35). */
export const FLEE_SPEED: Record<FrightKind, number> = { roar: 1.55, panic: 1.75 };

type Rnd = () => number;
const between = ([lo, hi]: [number, number], rnd: Rnd): number => lo + rnd() * (hi - lo);

/**
 * Welke paniek bij deze gast past. Kinderen springen en gillen vaker (en rennen rondjes), grote mensen rennen vaker
 * weg of duiken weg. Bij een brul rent bijna iedereen een stukje weg. In een rolstoel of met een kinderwagen alleen
 * de armen.
 */
export function panicStyle(kind: FrightKind, child: boolean, wheels: boolean, rnd: Rnd = Math.random): PanicStyle {
  if (wheels) return 'arms';
  const r = rnd();
  if (kind === 'roar') return r < 0.8 ? 'run' : child ? 'jump' : 'hide';
  if (child) return r < 0.35 ? 'run' : r < 0.6 ? 'jump' : r < 0.85 ? 'circle' : 'hide';
  return r < 0.55 ? 'run' : r < 0.75 ? 'hide' : r < 0.9 ? 'jump' : 'circle';
}

/** Een nieuwe schrik van deze soort, met de dino op (x, y). */
export function newFright(kind: FrightKind, x: number, y: number, child: boolean, wheels: boolean, rnd: Rnd = Math.random): Fright {
  const rule = FRIGHT[kind];
  return {
    kind, style: panicStyle(kind, child, wheels, rnd), x, y, t: 0, until: between(rule.seconds, rnd), wait: rule.wait,
    laugh: rnd() < rule.laugh, beat: rnd() * Math.PI * 2,
  };
}

/**
 * Er gebeurt nog iets engs terwijl de gast al geschrokken is: een losse dino die nog steeds vlakbij loopt houdt de
 * paniek gaande (en de gast rent van de nieuwe plek weg), een brul tijdens paniek maakt het niet korter. Een brul na
 * een brul begint niet opnieuw.
 */
export function refreshFright(f: Fright, kind: FrightKind, x: number, y: number): void {
  if (kind === 'panic') {
    // van een brul naar paniek: nu is het echt paniek
    if (f.kind === 'roar') f.kind = 'panic';
    f.x = x;
    f.y = y;
    f.until = Math.max(f.until, f.t + FRIGHT.panic.linger);
  }
}

/** De houding van een geschrokken gast, als getallen: armen, hoofd, hoe hoog hij springt, voorover leunen, benen en het hoedje. */
export interface PanicPose {
  /** De rechter- en linkerarm: naar voren en omhoog (`x`, negatief is omhoog) en opzij (`z`). */
  rx: number;
  rz: number;
  lx: number;
  lz: number;
  /** Het hoofd: knikken en draaien. */
  hx: number;
  hy: number;
  /** Zo hoog springt de gast van de grond, zo ver leunt hij voorover (negatief: achterover), zo ver helt hij opzij. */
  hop: number;
  lean: number;
  tilt: number;
  /** Een stapje achteruit van schrik (in tegels). */
  back: number;
  /** De benen bij wegduiken (gebogen); null: de benen lopen of staan gewoon. */
  legs: number | null;
  /** Het hoedje: zo hoog vliegt het boven het hoofd, en zo draait en helt het. */
  hat: number;
  hatSpin: number;
  hatTilt: number;
}

const smooth = (a: number, b: number, v: number): number => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/**
 * De houding op dit moment. Eerst even schrikken (een sprongetje achteruit met de handen omhoog), daarna per soort
 * paniek iets anders: rennend met de armen zwaaien boven het hoofd, op en neer springen, ineengedoken met de handen op
 * het hoofd trillen, of met wijde armen rondjes rennen. Het hoedje vliegt omhoog en komt aan het eind weer terug. Aan
 * het eind loopt alles rustig terug naar gewoon staan.
 */
export function panicPose(f: Fright, moving: boolean): PanicPose {
  const t = f.t, left = f.until - f.t;
  // hoe sterk de paniek nu is: komt snel op en zakt aan het eind rustig weg
  const on = smooth(0, 0.25, t) * smooth(0, 0.6, left);
  const shock = t < f.wait + 0.3 ? Math.sin(Math.min(1, t / (f.wait + 0.3)) * Math.PI) : 0;
  const wave = Math.sin(t * 15 + f.beat), wave2 = Math.sin(t * 15 + f.beat + 1.9);
  const p: PanicPose = { rx: 0, rz: 0, lx: 0, lz: 0, hx: 0, hy: 0, hop: 0, lean: 0, tilt: 0, back: 0, legs: null, hat: 0, hatSpin: 0, hatTilt: 0 };
  // de eerste schrik: handen omhoog, een sprongetje en een stapje achteruit
  p.back = 0.18 * shock;
  p.hop = 0.1 * shock;
  p.lean = -0.2 * shock;
  p.rx = p.lx = -2 * shock;
  p.rz = 0.4 * shock;
  p.lz = -0.4 * shock;
  const k = on * (1 - shock);
  if (f.style === 'run' || f.style === 'circle' || f.style === 'arms') {
    // de armen recht omhoog en wijd (zo zie je ze ook van boven), en ze zwaaien wild heen en weer; het hoofd schudt;
    // wie rent leunt voorover
    p.rx += (-2.95 + wave * 0.25) * k;
    p.lx += (-2.95 + wave2 * 0.25) * k;
    p.rz += (0.55 + wave * 0.35) * k;
    p.lz += (-0.55 - wave2 * 0.35) * k;
    p.hy = Math.sin(t * 9 + f.beat) * 0.5 * k;
    p.hx = -0.25 * k;
    p.lean += (moving ? 0.22 : 0) * k;
    p.hop += (moving ? Math.abs(Math.sin(t * 10 + f.beat)) * 0.06 : 0) * k;
    if (f.style === 'circle') p.tilt = 0.18 * k;
  } else if (f.style === 'jump') {
    // springen op de plek met de armen recht omhoog en het hoofd achterover: gillen!
    p.hop += Math.abs(Math.sin(t * 7 + f.beat)) * 0.22 * k;
    p.rx += (-2.9 + wave * 0.2) * k;
    p.lx += (-2.9 + wave2 * 0.2) * k;
    p.rz += 0.35 * k;
    p.lz += -0.35 * k;
    p.hx = -0.35 * k;
  } else {
    // wegduiken: klein maken, handen op het hoofd en trillen
    p.legs = -0.9 * k;
    p.hop += -0.12 * k;
    p.lean += 0.35 * k;
    p.rx += -2.5 * k;
    p.lx += -2.5 * k;
    p.rz += -1.1 * k;
    p.lz += 1.1 * k;
    p.hx = 0.35 * k;
    p.tilt = Math.sin(t * 40) * 0.05 * k;
  }
  // het hoedje: bij de schrik schiet het omhoog, bij paniek blijft het boven het hoofd fladderen tot het weer neerkomt
  const fly = f.kind === 'panic' ? on : shock;
  p.hat = fly * (0.3 + Math.abs(Math.sin(t * 3 + f.beat)) * 0.18);
  p.hatSpin = fly * t * 6;
  p.hatTilt = fly * Math.sin(t * 5) * 0.5;
  return p;
}

/**
 * Waar een geschrokken gast naartoe rent: een tegel een paar stappen (`steps`) verder over het pad, zo ver mogelijk
 * van de dino op (fx, fy). `ok`: mag de gast op deze tegel komen (een pad dat aan de ingang vastzit, geen spoor);
 * `next`: de buurtegels waar hij heen kan stappen. Geeft null als er geen andere tegel is.
 */
export function fleeTile(from: number, fx: number, fy: number, steps: number, width: number, ok: (i: number) => boolean, next: (i: number) => number[], rnd: Rnd = Math.random): number | null {
  const depth = new Map<number, number>([[from, 0]]);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const i = queue[head], d = depth.get(i)!;
    if (d >= steps + 1) continue;
    for (const j of next(i)) {
      if (depth.has(j) || !ok(j)) continue;
      depth.set(j, d + 1);
      queue.push(j);
    }
  }
  let best: number | null = null, score = -Infinity;
  const far = (i: number): number => Math.hypot((i % width) + 0.5 - fx, Math.floor(i / width) + 0.5 - fy);
  for (const [i, d] of depth) {
    if (i === from || d < Math.min(2, steps)) continue;
    // zo ver mogelijk van de dino, het liefst ongeveer `steps` stappen ver, en een beetje toeval: niet iedereen rent naar dezelfde tegel
    const s = far(i) - Math.abs(d - steps) * 0.4 + rnd() * 0.8;
    if (s > score) [best, score] = [i, s];
  }
  return best;
}

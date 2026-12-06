// Het verdwaalde kind, zonder scherm. Een kind is zijn papa of mama kwijt en zoekt een dier dat het niet kan vinden;
// papa of mama wacht bij het verblijf van dat dier. Jij sleept het kind er met het handje naartoe (zie `spawnLost` en
// Guest in people.ts, en het slepen in game.ts). Hier staat welk dier en welk verblijf het worden, waar het kind staat
// en waar papa of mama wacht, of je het kind bij het goede verblijf loslaat, op welke tegel het dan neerkomt, en de
// getallen van het hangen, neerkomen en wiebelen. Alles zonder beeld en met het toeval van buiten (`rnd`), zodat het
// te testen is. Een tegel is een nummer op het raster (x + y * W), een punt is (gx, gy) in tegels.
import { isRail } from './data';
import { W, tileXY, type Grid } from './grid';

/**
 * De getallen van het verdwaalde kind.
 *   near, far: zo ver (tegels) staat het kind het liefst van het verblijf: niet vlak ernaast, en niet zo ver dat je
 *              het niet meer in één keer over het scherm sleept.
 *   apart: dichterbij dan dit alleen als het echt niet anders kan.
 *   reach: loslaten tot zo ver naast het goede verblijf telt ook (ruim, voor kleine vingers).
 *   tries: zoveel plekjes voor het kind probeert het spel.
 *   parent: papa of mama staat liefst niet dichter dan dit bij het kind (anders was het kind niet kwijt).
 *   zoom: om het kind en het verblijf samen in beeld te krijgen zoomt het beeld hooguit tot zoveel tegels hoog uit.
 */
export const LOST = { near: 3, far: 9, apart: 2, reach: 1.6, tries: 40, parent: 5, zoom: 20 };

/**
 * Hoe het kind aan je hand hangt (zie Guest.hang in people.ts). De slinger is dezelfde als die van een dier aan zijn
 * nekvel (swingStep in scruff.ts).
 *   reach: van de voeten tot het handje als het kind met zijn arm omhoog hangt (in de maat van het model, zonder de
 *          schaal van een kind).
 *   clear: zoveel tegels bungelen de voeten boven de grond.
 *   lift: zo lang duurt het optillen (tellen): het kind komt van de grond omhoog naar je hand.
 *   out: de arm omhoog staat een beetje naar buiten (radialen): naast het hoofd, anders verdwijnt hij erin (een kind
 *        heeft een groot hoofd).
 *   lean: zo scheef hangt het lijf (radialen), zodat het handje ongeveer boven het midden van het lijf zit.
 *   kick, pace: hoe ver de beentjes bungelen (radialen) en hoe snel.
 *   twist: zo ver draait het kind zachtjes om zijn as heen en weer (radialen).
 */
export const HANG = { reach: 0.6, clear: 0.3, lift: 0.18, out: 0.28, lean: 0.38, kick: 0.32, pace: 3.4, twist: 0.35 };

/**
 * Neerkomen na het loslaten: het kind maakt een boogje naar zijn tegel en veert daar even in.
 *   time, per, most: zo lang duurt het boogje (tellen): `time`, `per` erbij per tegel afstand, en hooguit `most`.
 *   hop, hopMost: zo hoog gaat het boogje extra (tegels per tegel afstand, en hooguit).
 *   squash: zo lang veert het in (tellen).
 *   cheer: bij het goede verblijf juicht het kind zo lang voor het naar papa of mama rent (tellen).
 *   nay: ergens anders schudt het kind zo lang verdrietig nee (tellen).
 */
export const LAND = { time: 0.3, per: 0.1, most: 0.8, hop: 0.12, hopMost: 0.4, squash: 0.22, cheer: 0.9, nay: 1.3 };

/** Het wolkje boven het kind wiebelt na een tik op het kind: zo lang (tellen), zo ver (graden) en zo snel. */
export const WIGGLE = { time: 0.7, deg: 16, speed: 26 };

/** Een verblijf voor het verdwaalde kind: de tegels, de soorten die er echt wonen en de padtegels ervoor. */
export interface LostPen {
  id: number;
  tiles: readonly number[];
  species: readonly string[];
  front: readonly number[];
}

/**
 * Het plan: welk dier het kind zoekt, in welk verblijf (`pen`: het id), op welke tegel het kind staat, op welke
 * padtegel papa of mama wacht, en het midden van het verblijf (daar kijkt papa of mama naar).
 */
export interface LostPlan {
  species: string;
  pen: number;
  child: number;
  wait: number;
  face: [number, number];
}

/** Hoe ver een punt van een tegel af ligt (tegels): 0 als het erop ligt of op de rand. */
export function tileGap(gx: number, gy: number, tile: number): number {
  const [x, y] = tileXY(tile);
  return Math.hypot(Math.max(x - gx, 0, gx - x - 1), Math.max(y - gy, 0, gy - y - 1));
}

/** Hoe ver een punt van een verblijf af ligt (de dichtstbijzijnde tegel): 0 als het erin ligt. */
export function penGap(gx: number, gy: number, tiles: readonly number[]): number {
  let best = Infinity;
  for (const tile of tiles) {
    best = Math.min(best, tileGap(gx, gy, tile));
    if (best === 0) break;
  }
  return best;
}

/** De tegel uit `tiles` waarvan het midden het dichtst bij (gx, gy) ligt; null als er geen is. */
function nearest(tiles: Iterable<number>, gx: number, gy: number): number | null {
  let best: number | null = null, bestD = Infinity;
  for (const tile of tiles) {
    const [x, y] = tileXY(tile), d = Math.hypot(x + 0.5 - gx, y + 0.5 - gy);
    if (d < bestD - 1e-9) [best, bestD] = [tile, d];
  }
  return best;
}

/** Het midden van een stel tegels. */
function middle(tiles: readonly number[]): [number, number] {
  let sx = 0, sy = 0;
  for (const tile of tiles) {
    const [x, y] = tileXY(tile);
    sx += x + 0.5;
    sy += y + 0.5;
  }
  return [sx / tiles.length, sy / tiles.length];
}

/**
 * Waar een kind mag staan en neerkomen: pad dat aan de ingang vastzit (`reach`: de tegels waar gasten kunnen komen),
 * niet op het spoor of een overweg (daar blijft niemand staan) en niet in een verblijf (de glazen tunnel ligt in een
 * bak van glas). Water, grond en alles waar het niet weg kan, zit al niet in `reach`.
 */
export function walkSpots(grid: Grid, reach: Iterable<number>): number[] {
  const out: number[] = [];
  for (const tile of reach) {
    const [x, y] = tileXY(tile);
    if (!isRail(grid.terrain[tile]) && !grid.enclosureAt(x, y)) out.push(tile);
  }
  return out;
}

/** De plekken uit `spots` vlak voor een verblijf: ze grenzen met een rand aan een van zijn tegels (door het hek kijken mag). */
export function penFront(grid: Grid, tiles: readonly number[], spots: ReadonlySet<number>): number[] {
  const out = new Set<number>();
  for (const tile of tiles) {
    const [x, y] = tileXY(tile);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const n = tile + dx + dy * W;
      if (grid.inBounds(x + dx, y + dy) && spots.has(n)) out.add(n);
    }
  }
  return [...out];
}

/** In hoeveel verblijven elke soort woont. */
export function homes(pens: readonly LostPen[]): Map<string, number> {
  const count = new Map<string, number>();
  for (const pen of pens) for (const sp of new Set(pen.species)) count.set(sp, (count.get(sp) ?? 0) + 1);
  return count;
}

/**
 * Hoe goed een verblijf is voor een kind dat op afstand `gap` staat (0 is het best). Het liefst LOST.near tot
 * LOST.far tegels weg, anders in elk geval niet vlak ernaast; en liefst met een soort die maar in dit ene verblijf
 * woont (`lone`), want dan is er maar één goed verblijf.
 */
function rank(gap: number, lone: boolean): number {
  const band = gap >= LOST.near && gap <= LOST.far ? 0 : gap >= LOST.apart ? 2 : 4;
  return band + (lone ? 0 : 1);
}

/**
 * Wat het kind zoekt en waar. Alleen een verblijf waar echt dieren wonen en dat aan het pad ligt (`front`), zodat
 * gasten erbij kunnen. Het kind staat op een van de `spots` (zie walkSpots), het liefst een eind van het verblijf
 * vandaan maar niet te ver (zie `rank`); het zoekt het liefst een soort die maar in één verblijf woont. Papa of mama
 * wacht op de padtegel voor het verblijf die het dichtst bij het kind ligt. Null: er is geen verblijf met dieren aan
 * het pad, of geen plek voor het kind. Dan gaat het verdwaalde kind niet door.
 */
export function planLost(pens: readonly LostPen[], spots: readonly number[], rnd: () => number = Math.random): LostPlan | null {
  const usable = pens.filter(p => p.species.length > 0 && p.front.length > 0 && p.tiles.length > 0);
  if (!usable.length || !spots.length) return null;
  const count = homes(usable);
  const lone = (pen: LostPen): boolean => pen.species.some(sp => count.get(sp) === 1);
  let top = Infinity, best: { pen: LostPen; child: number }[] = [];
  // plekjes op goed geluk (zijn het er weinig, dan gewoon allemaal), tot er een is met een verblijf zoals het liefst
  const all = spots.length <= LOST.tries;
  for (let i = 0; i < Math.min(LOST.tries, spots.length) && top > 0; i++) {
    const child = all ? spots[i] : spots[Math.floor(rnd() * spots.length)];
    const [x, y] = tileXY(child);
    for (const pen of usable) {
      const r = rank(penGap(x + 0.5, y + 0.5, pen.tiles), lone(pen));
      if (r < top) [top, best] = [r, []];
      if (r === top) best.push({ pen, child });
    }
  }
  const { pen, child } = best[Math.floor(rnd() * best.length)];
  const own = pen.species.filter(sp => count.get(sp) === 1);
  const list = own.length ? own : pen.species;
  const [x, y] = tileXY(child);
  return { species: list[Math.floor(rnd() * list.length)], pen: pen.id, child, wait: nearest(pen.front, x + 0.5, y + 0.5)!, face: middle(pen.tiles) };
}

/**
 * Wie papa of mama wordt, uit `adults` (grote gasten die nergens mee bezig zijn, met hun plek): het liefst niet vlak
 * bij het kind op tegel `child` (dan was het niet kwijt), en dan wie het dichtst bij padtegel `wait` is, zodat hij
 * niet zo ver hoeft te lopen. Geeft de plek in het rijtje, of -1 als er niemand is.
 */
export function pickParent(adults: readonly { gx: number; gy: number }[], child: number, wait: number): number {
  const [cx, cy] = tileXY(child), [wx, wy] = tileXY(wait);
  let best = -1, bestD = Infinity;
  adults.forEach((a, i) => {
    const near = Math.hypot(a.gx - cx - 0.5, a.gy - cy - 0.5) < LOST.parent;
    const d = Math.hypot(a.gx - wx - 0.5, a.gy - wy - 0.5) + (near ? 1e4 : 0);
    if (d < bestD) [best, bestD] = [i, d];
  });
  return best;
}

/**
 * Laat je het kind hier los, is het dan bij het goede verblijf? `points`: waar je het losliet (onder je vinger, en
 * recht onder het hangende kind); één goed punt is genoeg. `goal`: de tegels van elk verblijf waar het dier woont dat
 * het kind zoekt; `others`: de tegels van de andere verblijven met dieren. Op het goede verblijf telt altijd; tot
 * `reach` tegels ernaast ook, behalve als je dan midden in een ander verblijf zit.
 */
export function dropHits(points: readonly (readonly [number, number])[], goal: readonly (readonly number[])[], others: readonly (readonly number[])[], reach = LOST.reach): boolean {
  if (!goal.length) return false;
  return points.some(([gx, gy]) => {
    const gap = Math.min(...goal.map(tiles => penGap(gx, gy, tiles)));
    if (gap === 0) return true;
    return gap <= reach && !others.some(tiles => penGap(gx, gy, tiles) === 0);
  });
}

/**
 * Waar het kind neerkomt als je het boven (gx, gy) loslaat: de dichtstbijzijnde tegel waar het mag staan (`spots`,
 * zie walkSpots). Zo komt het nooit in een verblijf, in het water of op een plek waar het niet weg kan. Null als er
 * geen plek is.
 */
export function landTile(gx: number, gy: number, spots: Iterable<number>): number | null {
  return nearest(spots, gx, gy);
}

/** Zo lang duurt het boogje naar de tegel (tellen), bij `dist` tegels afstand. */
export const landTime = (dist: number): number => Math.min(LAND.most, LAND.time + LAND.per * Math.max(0, dist));

/**
 * Neerkomen, `t` tellen na het loslaten, van `fh` tegels hoog naar een tegel `dist` tegels verderop. `k`: hoe ver het
 * kind al is (0 tot 1, rustig op gang en rustig aankomen), `up`: hoe hoog het nog is, `squash`: hoeveel het nu inveert
 * (0 tot 1), `done`: het staat weer.
 */
export function landAt(t: number, fh: number, dist: number): { k: number; up: number; squash: number; done: boolean } {
  const time = landTime(dist);
  if (t < time) {
    const q = Math.max(0, t) / time;
    const up = Math.max(0, fh) * (1 - q * q) + Math.min(LAND.hopMost, LAND.hop * Math.max(0, dist)) * Math.sin(Math.PI * q);
    return { k: q * q * (3 - 2 * q), up, squash: 0, done: false };
  }
  const q = Math.min(1, (t - time) / LAND.squash);
  return { k: 1, up: 0, squash: Math.sin(q * Math.PI) * (1 - 0.5 * q), done: q >= 1 };
}

/** Hoe schuin het wolkje staat (graden), `t` tellen na een tik op het kind. Daarna staat het weer recht. */
export function wiggle(t: number): number {
  if (t < 0 || t >= WIGGLE.time) return 0;
  return Math.sin(t * WIGGLE.speed) * WIGGLE.deg * (1 - t / WIGGLE.time);
}

/** Nee schudden: hoe ver het hoofdje opzij draait (radialen), `t` tellen na het neerkomen op een verkeerde plek. */
export function nayTurn(t: number): number {
  if (t < 0 || t >= LAND.nay) return 0;
  return Math.sin(t * 12) * 0.55 * (1 - (0.7 * t) / LAND.nay);
}

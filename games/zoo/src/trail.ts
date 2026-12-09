// Het safarispoor: het spoor van de jeep van de safaritrein. Je veegt het met de knop Safari (bij Attracties) over de
// grond: door de verblijven, over het gras ertussen en dwars over het pad. Het is geen grond maar een laag eroverheen
// (Grid.trail): de grond eronder blijft wat hij was, dus de dieren merken er niets van. Waar het spoor door een hek
// gaat, komt vanzelf een safaripoort. Hier staat alleen het rekenwerk: waar het spoor aan elkaar vastzit, waar de
// poorten komen en welk rondje de jeep rijdt. Het beeld staat in view.ts, het tekenen en de jeep in game.ts.
import { SMALL_DECOR, type DecorKind, type ToyKind } from './data';
import { H, W, edgeKey, tileIndex, tileXY, type Edge, type Grid } from './grid';
import { SIDE_DX, SIDE_DY } from './rails';

/**
 * Speelgoed dat te groot is om overheen te rijden: een heuvel, een drinkvijver, een waterval, een klimrek, een
 * tunnel, een bandenschommel, een slingerbal en een klimpaal. Al het kleine spul (een bal, een band, een stam, een
 * bot, een keienbal, een wipplank, het ijsblok) ligt de jeep niet in de weg: daar rijdt hij gewoon overheen.
 */
export const JEEP_BLOCK_TOYS: readonly ToyKind[] = ['hill', 'drink', 'fall', 'frame', 'tunnel', 'tyreswing', 'tetherball', 'pole'];

/** Rijdt de jeep over dit speelgoed heen? Alleen over het kleine spul. */
export const jeepOverToy = (kind: ToyKind): boolean => !JEEP_BLOCK_TOYS.includes(kind);

/**
 * Rijdt de jeep over deze versiering heen? Over de kleine versieringen in een kwart van de tegel wel (een
 * paddenstoel, een kei, een kabouter). Een boom, een vijver, een put, een picknicktafel of een molen staat in de weg.
 */
export const jeepOverDecor = (kind: DecorKind): boolean => SMALL_DECOR.includes(kind);

/** In het masker van een tegel: hier ligt spoor, ook als het nergens aan vastzit. De kanten zijn bits, net als bij de rails. */
export const TRAIL_HERE = 16;
/**
 * De hekken die vanzelf een safaripoort worden waar het spoor erdoorheen gaat: hout, de poort van het personeel (dat
 * loopt ook door een safaripoort), steen, net, een kijkvenster, het witte hekje en het stroomhek. Glas (een bak met
 * water), het poortje van de kinderboerderij en de stroomkast blijven staan: daar houdt het spoor op.
 */
export const TRAIL_GATE_FROM: readonly number[] = [1, 2, 3, 4, 6, 7, 10];
const SAFARI_GATE = 9;

/** De rand tussen tegel (x, y) en zijn buur aan kant `s` (0 = noord, 1 = oost, 2 = zuid, 3 = west). */
export const sideEdge = (x: number, y: number, s: number): Edge =>
  s === 0 ? { o: 'h', x, y } : s === 1 ? { o: 'v', x: x + 1, y } : s === 2 ? { o: 'h', x, y: y + 1 } : { o: 'v', x, y };

const edgeOf = (key: string): Edge => {
  const [x, y] = key.slice(1).split(',').map(Number);
  return { o: key[0] as 'h' | 'v', x, y };
};
const stepTo = (tile: number, side: number): number => tile + SIDE_DX[side] + SIDE_DY[side] * W;

/** Wat het spoor van het raster moet weten. */
export type TrailGround = Pick<Grid, 'trail' | 'inBounds' | 'jeepStep'>;

/**
 * Per tegel aan welke kanten het spoor doorloopt: een bit per kant, en TRAIL_HERE als er spoor ligt. Twee tegels met
 * spoor naast elkaar zitten aan elkaar vast als de jeep van de ene naar de andere kan: geen hek ertussen, of een
 * safaripoort. `usable`: kan de jeep op deze tegel komen (er staat niets, geen water)? Zo niet, dan ligt het spoor
 * er wel, maar het zit nergens aan vast.
 */
export function trailLinks(grid: TrailGround, usable: (tile: number) => boolean = () => true): Uint8Array {
  const links = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (!grid.trail[i]) continue;
    const [x, y] = tileXY(i);
    if (!grid.inBounds(x, y)) continue;
    let mask = TRAIL_HERE;
    if (usable(i))
      for (let s = 0; s < 4; s++) {
        const nx = x + SIDE_DX[s], ny = y + SIDE_DY[s];
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const next = tileIndex(nx, ny);
        if (grid.trail[next] && usable(next) && grid.jeepStep(x, y, SIDE_DX[s], SIDE_DY[s])) mask |= 1 << s;
      }
    links[i] = mask;
  }
  return links;
}

/**
 * De safaripoorten van het spoor. Waar aan beide kanten van een hek spoor ligt, wordt dat stuk hek een safaripoort;
 * `was` onthoudt per rand (de sleutel van edgeKey) welk hek er stond. Ligt het spoor er niet meer, dan komt dat hek
 * terug. Een rijtje randen naast elkaar op dezelfde lijn krijgt samen één poort (de poort die er al staat, en anders
 * de middelste): zo wordt een breed geveegd spoor, of spoor aan twee kanten langs hetzelfde hek, geen rij poorten.
 * Een safaripoort die de speler zelf heeft gezet (niet in `was`) blijft altijd staan. Geeft true als er een hek
 * veranderd is.
 */
export function trailGates(grid: Grid, was: Map<string, number>): boolean {
  const { x0, y0, x1, y1 } = grid.land;
  // per lijn van het raster ('h' + y of 'v' + x): de plekken langs die lijn waar aan beide kanten spoor ligt, oplopend
  const crossed = new Map<string, number[]>();
  const note = (line: string, at: number): void => {
    const list = crossed.get(line);
    if (list) list.push(at);
    else crossed.set(line, [at]);
  };
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (!grid.trail[tileIndex(x, y)]) continue;
      // (naar het oosten en naar het zuiden: zo komt elke rand één keer aan de beurt)
      if (x + 1 < x1 && grid.trail[tileIndex(x + 1, y)]) note(`v${x + 1}`, y);
      if (y + 1 < y1 && grid.trail[tileIndex(x, y + 1)]) note(`h${y + 1}`, x);
    }
  const put = (e: Edge, kind: number): void => {
    if (e.o === 'h') grid.h[e.x + e.y * W] = kind;
    else grid.v[e.x + e.y * (W + 1)] = kind;
  };
  const keep = new Set<string>();
  let changed = false;
  for (const [line, spots] of crossed) {
    const o = line[0] as 'h' | 'v', fixed = Number(line.slice(1));
    const edge = (at: number): Edge => (o === 'h' ? { o, x: at, y: fixed } : { o, x: fixed, y: at });
    let run: number[] = [];
    const close = (): void => {
      if (!run.length) return;
      const gate = run.find(at => grid.getEdge(edge(at)) === SAFARI_GATE) ?? run[(run.length - 1) >> 1];
      const e = edge(gate), key = edgeKey(e), kind = grid.getEdge(e);
      keep.add(key);
      if (kind !== SAFARI_GATE) {
        was.set(key, kind);
        put(e, SAFARI_GATE);
        changed = true;
      }
      run = [];
    };
    for (const at of spots) {
      const kind = grid.getEdge(edge(at)), fits = kind === SAFARI_GATE || TRAIL_GATE_FROM.includes(kind);
      if (!fits || (run.length && at !== run[run.length - 1] + 1)) close();
      if (fits) run.push(at);
    }
    close();
  }
  // een poort die het spoor zelf gemaakt heeft en waar het spoor niet meer doorheen gaat: het oude hek komt terug
  for (const [key, kind] of [...was]) {
    const e = edgeOf(key);
    if (grid.getEdge(e) !== SAFARI_GATE) was.delete(key);
    else if (!keep.has(key)) {
      put(e, kind);
      was.delete(key);
      changed = true;
    }
  }
  if (changed) grid.recompute();
  return changed;
}

/** De kortste weg over het spoor van `from` naar de dichtstbijzijnde tegel waar `goal` klopt (met begin en eind), of null. */
function nearest(links: Uint8Array, from: number, goal: (tile: number) => boolean): number[] | null {
  if (goal(from)) return [from];
  const via = new Map<number, number>([[from, -1]]), queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const tile = queue[head];
    for (let s = 0; s < 4; s++) {
      if (!(links[tile] & (1 << s))) continue;
      const next = stepTo(tile, s);
      if (via.has(next)) continue;
      via.set(next, tile);
      if (goal(next)) {
        const out = [next];
        for (let k = tile; k !== -1; k = via.get(k)!) out.push(k);
        return out.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}

/**
 * Het rondje van de jeep over het spoor, vanaf tegel `start`: de tegels achter elkaar, tot en met weer terug op
 * `start`. Hij rijdt het hele spoor af dat aan `start` vastzit. Hij gaat liefst rechtdoor, anders rechtsaf, anders
 * linksaf, over spoor waar hij nog niet geweest is. Loopt het dood, dan rijdt hij langs de kortste weg naar het
 * dichtstbijzijnde stuk waar hij nog niet geweest is (een zijtak), en aan het eind langs de kortste weg terug. Een
 * rondje rijdt hij dus gewoon rond, een lijn heen en terug, en een zijtak neemt hij ook mee. Leeg: op `start` ligt
 * geen spoor.
 */
export function trailTour(links: Uint8Array, start: number): number[] {
  if (!(links[start] & TRAIL_HERE)) return [];
  const seen = new Uint8Array(W * H), route = [start];
  seen[start] = 1;
  const fresh = (tile: number, s: number): boolean => !!(links[tile] & (1 << s)) && !seen[stepTo(tile, s)];
  let at = start, dir = -1;
  for (;;) {
    const order = dir < 0 ? [0, 1, 2, 3] : [dir, (dir + 1) & 3, (dir + 3) & 3, (dir + 2) & 3];
    const s = order.find(k => fresh(at, k));
    if (s !== undefined) {
      at = stepTo(at, s);
      dir = s;
      seen[at] = 1;
      route.push(at);
      continue;
    }
    const back = nearest(links, at, tile => fresh(tile, 0) || fresh(tile, 1) || fresh(tile, 2) || fresh(tile, 3));
    if (!back) break;
    for (let i = 1; i < back.length; i++) {
      dir = [0, 1, 2, 3].find(k => stepTo(back[i - 1], k) === back[i])!;
      route.push(back[i]);
    }
    at = back[back.length - 1];
  }
  const home = nearest(links, at, tile => tile === start);
  if (home) route.push(...home.slice(1));
  return route;
}

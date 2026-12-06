import { describe, expect, it } from 'vitest';
import { TANK_WATER } from './data';
import { DIVE, OUT_FROM, bucketEdge, bucketStop, climbPose, entriesFor, orderStops, outPose, plungePose, reachStop, scrubStops, sideEdge, stairHeight, swimPath, swimSteps, tankEntries, tankPass } from './diveplan';
import en from './en.json';
import { FULL_LAND, Grid, edgeKey, hangAt, tileIndex, tileXY, type Edge } from './grid';
import { ICON_IDS } from './icons';
import { REACH_WHYS, allLines, fill, say, textOf, type Tr } from './lines';
import nl from './nl.json';

/** Een bak van glas van (x0, y0) tot en met (x1, y1): de randen, en de tegels erin. */
function tank(g: Grid, x0: number, y0: number, x1: number, y1: number): number[] {
  const edges: Edge[] = [];
  for (let x = x0; x <= x1; x++) edges.push({ o: 'h', x, y: y0 }, { o: 'h', x, y: y1 + 1 });
  for (let y = y0; y <= y1; y++) edges.push({ o: 'v', x: x0, y }, { o: 'v', x: x1 + 1, y });
  for (const e of edges) g.setEdge(e, 5);
  const tiles: number[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) tiles.push(tileIndex(x, y));
  return tiles;
}
const all = (): boolean => true;

describe('waar het personeel een aquarium in kan', () => {
  it('over elk stuk glas met een vrije tegel ervoor, met een eigen laddertje', () => {
    const g = new Grid(FULL_LAND), tiles = tank(g, 10, 10, 12, 12), wet = new Set(tiles);
    const entries = tankEntries(g, tiles, i => wet.has(i), all);
    // drie stukken glas aan elke kant
    expect(entries).toHaveLength(12);
    expect(entries.every(e => !e.stair)).toBe(true);
    for (const e of entries) {
      // binnen is water, buiten niet, en ze liggen aan weerskanten van de rand
      expect(wet.has(e.inner)).toBe(true);
      expect(wet.has(e.out)).toBe(false);
      const [ix, iy] = tileXY(e.inner), [ox, oy] = tileXY(e.out);
      expect([ix - ox, iy - oy]).toEqual([e.nx, e.ny]);
      expect(e.ex).toBeCloseTo((ix + ox) / 2 + 0.5);
      expect(e.ey).toBeCloseTo((iy + oy) / 2 + 0.5);
    }
  });

  it('een poort in het glas is een trapje, en dat komt eerst', () => {
    const g = new Grid(FULL_LAND), tiles = tank(g, 10, 10, 12, 12), wet = new Set(tiles);
    g.setEdge({ o: 'h', x: 11, y: 13 }, 2);
    const entries = tankEntries(g, tiles, i => wet.has(i), all);
    expect(entries[0]).toMatchObject({ stair: true, inner: tileIndex(11, 12), out: tileIndex(11, 13), nx: 0, ny: -1 });
    expect(entries.filter(e => e.stair)).toHaveLength(1);
  });

  it('niet waar buiten iets staat, waar een emmer hangt of waar buiten een ander verblijf ligt', () => {
    const g = new Grid(FULL_LAND), tiles = tank(g, 10, 10, 12, 12), wet = new Set(tiles);
    // een ander verblijf tegen de westkant
    for (const e of [{ o: 'h', x: 8, y: 10 }, { o: 'h', x: 9, y: 10 }, { o: 'h', x: 8, y: 13 }, { o: 'h', x: 9, y: 13 }, { o: 'v', x: 8, y: 10 }, { o: 'v', x: 8, y: 11 }, { o: 'v', x: 8, y: 12 }] as Edge[]) g.setEdge(e, 1);
    const blocked = tileIndex(11, 9), hung = new Set([edgeKey({ o: 'h', x: 10, y: 10 })]);
    const entries = tankEntries(g, tiles, i => wet.has(i), i => i !== blocked, hung);
    // west: geen; noord: alleen (12, 10), want op (11, 9) staat iets en aan (10, 10) hangt de emmer; zuid en oost: elk drie
    expect(entries.filter(e => e.nx === 1)).toHaveLength(0);
    expect(entries.filter(e => e.ny === 1).map(e => e.inner)).toEqual([tileIndex(12, 10)]);
    expect(entries).toHaveLength(7);
  });

  it('alleen waar binnen water is; achter een poort mag het ook een vrije droge tegel zijn', () => {
    const g = new Grid(FULL_LAND), tiles = tank(g, 10, 10, 12, 12);
    // de zuidelijke rij is droog (een stukje ijs voor de pinguïns)
    const wet = new Set(tiles.filter(i => tileXY(i)[1] < 12));
    g.setEdge({ o: 'h', x: 11, y: 13 }, 2);
    const entries = tankEntries(g, tiles, i => wet.has(i), all);
    expect(entries.filter(e => !e.stair).every(e => wet.has(e.inner))).toBe(true);
    expect(entries.filter(e => e.stair).map(e => e.inner)).toEqual([tileIndex(11, 12)]);
    // een droge tegel met iets erop telt niet mee om over te lopen; water wel
    const pass = tankPass(tiles, i => wet.has(i), i => i !== tileIndex(10, 12));
    expect(pass.has(tileIndex(10, 12))).toBe(false);
    expect(pass.has(tileIndex(11, 12))).toBe(true);
    expect(pass.has(tileIndex(10, 10))).toBe(true);
  });
});

describe('zwemmen door de bak', () => {
  it('de kortste weg blijft in de bak, ook om een droge tegel met iets erop heen', () => {
    const g = new Grid(FULL_LAND), tiles = tank(g, 10, 10, 13, 12);
    const pass = new Set(tiles.filter(i => i !== tileIndex(11, 11) && i !== tileIndex(12, 11)));
    const path = swimPath(g, pass, tileIndex(10, 11), tileIndex(13, 11))!;
    expect(path[0]).toBe(tileIndex(10, 11));
    expect(path[path.length - 1]).toBe(tileIndex(13, 11));
    expect(path.length).toBe(6);
    expect(path.every(i => pass.has(i))).toBe(true);
    // elke stap is een buurtegel
    for (let k = 1; k < path.length; k++) {
      const [ax, ay] = tileXY(path[k - 1]), [bx, by] = tileXY(path[k]);
      expect(Math.abs(ax - bx) + Math.abs(ay - by)).toBe(1);
    }
    expect(swimSteps(g, pass, tileIndex(10, 11)).get(tileIndex(13, 11))).toBe(5);
  });

  it('niet door het glas naar een andere bak', () => {
    const g = new Grid(FULL_LAND), a = tank(g, 10, 10, 11, 11), b = tank(g, 12, 10, 13, 11);
    const pass = new Set([...a, ...b]);
    expect(swimPath(g, pass, a[0], b[0])).toBeNull();
  });

  it('naar binnen bij het trapje, of anders over het glas het dichtst bij de klus', () => {
    const g = new Grid(FULL_LAND), tiles = tank(g, 10, 10, 14, 12), wet = new Set(tiles), pass = new Set(tiles);
    let [stairs, ladders] = entriesFor(g, tankEntries(g, tiles, i => wet.has(i), all), pass, tileIndex(14, 12));
    expect(stairs).toEqual([]);
    // het glas het dichtst bij de hoek (14, 12), en wat er een stap verder ligt
    expect(ladders.length).toBeGreaterThan(0);
    for (const e of ladders) expect(swimSteps(g, pass, tileIndex(14, 12)).get(e.inner)!).toBeLessThanOrEqual(1);
    g.setEdge({ o: 'v', x: 10, y: 10 }, 2);
    [stairs, ladders] = entriesFor(g, tankEntries(g, tiles, i => wet.has(i), all), pass, tileIndex(14, 12));
    expect(stairs.map(e => e.inner)).toEqual([tileIndex(10, 10)]);
    expect(ladders.length).toBeGreaterThan(0);
  });
});

describe('aan het werk in de bak', () => {
  it('bij de voeremmer: naast de emmer in zijn eigen tegel, met de neus naar de emmer', () => {
    for (let rot = 0; rot < 4; rot++) {
      const stop = bucketStop(4, 7, rot), [hx, hy] = hangAt(4, 7, rot);
      expect(Math.floor(stop.gx)).toBe(4);
      expect(Math.floor(stop.gy)).toBe(7);
      // de emmer hangt 0,2 van het glas (zie BUCKET_Z in view.ts), de duiker hangt verder weg
      expect(Math.hypot(stop.lx - hx, stop.ly - hy)).toBeCloseTo(0.2);
      expect(Math.hypot(stop.gx - hx, stop.gy - hy)).toBeGreaterThan(0.3);
      expect(stop.lh).toBeGreaterThan(TANK_WATER);
      // de rand van de emmer is de rand met het glas: daar hangt hij
      const e = bucketEdge(4, 7, rot), mid = e.o === 'h' ? [e.x + 0.5, e.y] : [e.x, e.y + 0.5];
      expect(mid).toEqual([hx, hy]);
    }
  });

  it('poetsen: een paar plekken langs het glas, goed verspreid, en in de volgorde van zwemmen', () => {
    const g = new Grid(FULL_LAND), tiles = tank(g, 10, 10, 14, 13), wet = new Set(tiles);
    const stops = scrubStops(g, tiles, i => wet.has(i), [10.5, 10]);
    expect(stops.length).toBeGreaterThanOrEqual(2);
    expect(stops.length).toBeLessThanOrEqual(3);
    for (const s of stops) {
      // in de bak, een stukje van het glas, met de neus naar het glas
      expect(wet.has(tileIndex(Math.floor(s.gx), Math.floor(s.gy)))).toBe(true);
      expect(Math.hypot(s.gx - s.lx, s.gy - s.ly)).toBeCloseTo(DIVE.glass);
      expect(s.lx === 10 || s.lx === 15 || s.ly === 10 || s.ly === 14).toBe(true);
    }
    for (let i = 0; i < stops.length; i++) for (let j = i + 1; j < stops.length; j++) expect(Math.hypot(stops[i].gx - stops[j].gx, stops[i].gy - stops[j].gy)).toBeGreaterThan(1.5);
    // de eerste plek ligt het dichtst bij waar hij erin komt
    const d = (s: { gx: number; gy: number }): number => Math.hypot(s.gx - 10.5, s.gy - 10);
    expect(d(stops[0])).toBe(Math.min(...stops.map(d)));
    // geen glas, geen plekken
    const wood = new Grid(FULL_LAND), box = tank(wood, 10, 10, 12, 12);
    for (const e of [{ o: 'h', x: 10, y: 10 }, { o: 'h', x: 11, y: 10 }, { o: 'h', x: 12, y: 10 }, { o: 'h', x: 10, y: 13 }, { o: 'h', x: 11, y: 13 }, { o: 'h', x: 12, y: 13 }, { o: 'v', x: 10, y: 10 }, { o: 'v', x: 10, y: 11 }, { o: 'v', x: 10, y: 12 }, { o: 'v', x: 13, y: 10 }, { o: 'v', x: 13, y: 11 }, { o: 'v', x: 13, y: 12 }] as Edge[]) wood.setEdge(e, 1);
    expect(scrubStops(wood, box, all, [10, 10])).toEqual([]);
  });

  it('steeds naar de dichtstbijzijnde plek die nog over is', () => {
    const order = orderStops([{ gx: 5, gy: 0 }, { gx: 1, gy: 0 }, { gx: 3, gy: 0 }], 0, 0);
    expect(order.map(s => s.gx)).toEqual([1, 3, 5]);
  });

  it('bij een poepje of een dier: een stukje ervoor, aan de kant waar hij vandaan komt', () => {
    const s = reachStop(5, 5, 0.03, 8, 5, 0.3);
    expect(s.gx).toBeCloseTo(5.3);
    expect(s.gy).toBeCloseTo(5);
    expect([s.lx, s.ly, s.lh]).toEqual([5, 5, 0.03]);
    // al bovenop: terug langs waar hij heen kijkt (hier naar het zuiden, dus een stukje naar het noorden)
    const on = reachStop(5, 5, 0, 5, 5, 0.4, 0);
    expect(on.gx).toBeCloseTo(5);
    expect(on.gy).toBeCloseTo(4.6);
  });

  it('de rand van een tegel aan elke kant', () => {
    expect(sideEdge(3, 4, 0, -1)).toEqual({ o: 'h', x: 3, y: 4 });
    expect(sideEdge(3, 4, 0, 1)).toEqual({ o: 'h', x: 3, y: 5 });
    expect(sideEdge(3, 4, -1, 0)).toEqual({ o: 'v', x: 3, y: 4 });
    expect(sideEdge(3, 4, 1, 0)).toEqual({ o: 'v', x: 4, y: 4 });
  });
});

describe('klimmen, springen en eruit klimmen', () => {
  const samples = (f: (u: number) => { d: number; y: number }): { d: number; y: number }[] => Array.from({ length: 201 }, (_, i) => f(i / 200));

  it('het trapje op tot boven aan het glas, en het laddertje op tot bijna boven', () => {
    for (const stair of [true, false]) {
      const start = climbPose(0, stair), top = climbPose(1, stair);
      expect(start.d).toBeCloseTo(0.5);
      expect(start.y).toBeCloseTo(DIVE.waist);
      expect(top.d).toBeGreaterThan(0);
      expect(top.y).toBeGreaterThan(DIVE.waist + 0.4);
    }
    expect(climbPose(1, true).y).toBeCloseTo(DIVE.waist + DIVE.rim);
    // de treden van het trapje: hoe dichter bij het glas, hoe hoger
    expect([0.5, 0.39, 0.29, 0.19, 0.09].map(stairHeight)).toEqual([0, 0.185, 0.37, 0.555, 0.74].map(h => expect.closeTo(h, 5)));
  });

  it('springen: over het glas heen, door het water heen, en plat zwemmend onderin', () => {
    for (const stair of [true, false])
      for (const cannon of [true, false]) {
        const end = plungePose(1, stair, cannon);
        expect(end.d).toBeLessThan(0);
        expect(end.y).toBeCloseTo(DIVE.depth);
        expect(end.pitch).toBeCloseTo(Math.PI / 2);
        expect(end.tuck).toBeCloseTo(0);
        const path = samples(u => plungePose(u, stair, cannon));
        // waar hij over het glas gaat, is zijn lijf boven de rand
        for (const p of path) if (Math.abs(p.d) < 0.04) expect(p.y).toBeGreaterThan(DIVE.rim + 0.05);
        // en ergens gaat hij door het wateroppervlak
        expect(path.some(p => p.y > TANK_WATER)).toBe(true);
        expect(path.some(p => p.y < TANK_WATER)).toBe(true);
      }
    // een bommetje: in de lucht helemaal opgerold
    expect(Math.max(...Array.from({ length: 101 }, (_, i) => plungePose(i / 100, true, true).tuck))).toBeCloseTo(1);
  });

  it('eruit: rechtop bij het glas, over de rand, en buiten weer op de grond', () => {
    for (const stair of [true, false]) {
      const start = outPose(0, stair), end = outPose(1, stair);
      expect(start.d).toBeCloseTo(OUT_FROM);
      expect(start.y).toBeCloseTo(DIVE.depth);
      expect(end.d).toBeCloseTo(0.5);
      expect(end.y).toBeCloseTo(DIVE.waist);
      expect(end.pitch).toBeCloseTo(0);
      for (const p of samples(u => outPose(u, stair))) if (Math.abs(p.d) < 0.04) expect(p.y).toBeGreaterThan(DIVE.rim + 0.05);
    }
    // vanaf een droge tegel in de bak begint hij rechtop
    expect(outPose(0, true, { y: DIVE.waist, pitch: 0 })).toMatchObject({ y: DIVE.waist, pitch: 0 });
  });
});

describe('wat de figuren zeggen over duiken', () => {
  const tr: Tr = (key, vars) => fill((nl as Record<string, string>)[key] ?? key, vars);
  it('elke zin bestaat in het Nederlands en het Engels, en zit in de lijst om in te spreken', () => {
    for (const key of ['say.dive.first', 'say.gate.tank', 'access.tank', 'say.bucket.new']) {
      expect((nl as Record<string, string>)[key], key).toBeTruthy();
      expect((en as Record<string, string>)[key], key).toBeTruthy();
    }
    expect(REACH_WHYS).toContain('tank');
    const texts = allLines(tr).map(l => l.text);
    expect(texts).toContain(textOf(tr, say.diveFirst()));
    expect(texts).toContain(textOf(tr, say.cantReach('tank')));
    expect(ICON_IDS).toContain('diver');
    // geen lang streepje in de nieuwe zinnen (het teken zelf staat nergens in de code)
    const DASH = String.fromCharCode(0x2014);
    for (const key of ['say.dive.first', 'say.gate.tank', 'access.tank', 'say.bucket.new']) {
      expect((nl as Record<string, string>)[key]).not.toContain(DASH);
      expect((en as Record<string, string>)[key]).not.toContain(DASH);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { Grid, type Edge } from './grid';
import { APPROACH, WALK, angleDiff, ahead, approachStep, bobHeight, clampPitch, lookPitch, pickLook, stepAside, rightOf, standsFree, stepWalker, stickInput, type Box, type WalkGround } from './walk';

/** Een stukje park om in te lopen: hekken uit het raster, en blokken op de tegels die je opgeeft. */
function ground(grid: Grid, solid: [number, number][] = []): WalkGround {
  const full = new Set(solid.map(([x, y]) => `${x},${y}`));
  return {
    boxes: (x, y): Box[] => (!grid.inBounds(x, y) || full.has(`${x},${y}`) ? [[x, y, x + 1, y + 1]] : []),
    wall: (o, x, y) => grid.getEdge({ o, x, y }) !== 0,
  };
}

/** Een hele tijd rechtdoor lopen, in beeldjes van 1/60 tel. */
function walk(g: WalkGround, x: number, y: number, vx: number, vy: number, seconds: number): [number, number] {
  let p: [number, number] = [x, y];
  for (let t = 0; t < seconds; t += 1 / 60) p = stepWalker(p[0], p[1], vx / 60, vy / 60, g);
  return p;
}

describe('rondlopen in het park', () => {
  const grid = new Grid();
  const { x0, y0, x1, y1 } = grid.land;
  const mx = Math.floor((x0 + x1) / 2), my = Math.floor((y0 + y1) / 2);

  it('in het open veld loop je gewoon door', () => {
    const [x, y] = stepWalker(mx + 0.5, my + 0.5, 0.3, -0.2, ground(grid));
    expect(x).toBeCloseTo(mx + 0.8);
    expect(y).toBeCloseTo(my + 0.3);
  });

  it('je loopt niet door een hek, ook niet als je hard gaat', () => {
    const g = new Grid();
    const e: Edge = { o: 'v', x: mx + 1, y: my };
    g.setEdge(e, 1);
    const [x] = walk(ground(g), mx + 0.5, my + 0.5, 3, 0, 2);
    expect(x).toBeLessThanOrEqual(mx + 1 - WALK.radius + 1e-6);
    expect(x).toBeGreaterThan(mx + 1 - WALK.radius - 0.01);
    // in één grote sprong ook niet
    const [x2] = stepWalker(mx + 0.5, my + 0.5, 2, 0, ground(g));
    expect(x2).toBeLessThan(mx + 1);
  });

  it('schuin tegen een hek glijd je er langs', () => {
    const g = new Grid();
    for (let y = my - 3; y <= my + 3; y++) g.setEdge({ o: 'v', x: mx + 1, y }, 1);
    const [x, y] = walk(ground(g), mx + 0.5, my + 0.5, 1, 1, 1);
    expect(x).toBeLessThan(mx + 1);
    // vooruit (naar het zuiden) ging gewoon door
    expect(y).toBeGreaterThan(my + 1.3);
  });

  it('door een gebouw, boom of verblijf (een hele tegel) kun je niet, en je glijdt om de hoek', () => {
    const g = ground(grid, [[mx + 1, my]]);
    const [x] = walk(g, mx + 0.5, my + 0.5, 1, 0, 2);
    expect(x).toBeCloseTo(mx + 1 - WALK.radius, 5);
    // net naast de tegel langs: dan kun je erlangs
    const [, y] = walk(g, mx + 0.5, my + 1.5, 1, 0, 2);
    expect(y).toBeCloseTo(my + 1.5, 5);
  });

  it('je loopt niet van het park af', () => {
    const [x, y] = walk(ground(grid), x0 + 0.5, y1 - 0.5, -1, 1, 4);
    expect(x).toBeGreaterThanOrEqual(x0 + WALK.radius - 1e-6);
    expect(y).toBeLessThanOrEqual(y1 - WALK.radius + 1e-6);
    expect(standsFree(x, y, ground(grid))).toBe(true);
  });

  it('in een hoekje blijf je staan, zonder te trillen', () => {
    const g = new Grid();
    g.setEdge({ o: 'v', x: mx + 1, y: my }, 1);
    g.setEdge({ o: 'h', x: mx, y: my }, 1);
    const a = walk(ground(g), mx + 0.5, my + 0.5, 1, -1, 2);
    const b = walk(ground(g), a[0], a[1], 1, -1, 0.5);
    expect(a[0]).toBeCloseTo(b[0], 6);
    expect(a[1]).toBeCloseTo(b[1], 6);
    expect(a[0]).toBeCloseTo(mx + 1 - WALK.radius, 5);
    expect(a[1]).toBeCloseTo(my + WALK.radius, 5);
  });

  it('kan je ergens staan?', () => {
    const g = ground(grid, [[mx, my]]);
    expect(standsFree(mx + 0.5, my + 0.5, g)).toBe(false);
    expect(standsFree(mx + 1.5, my + 0.5, g)).toBe(true);
    expect(standsFree(mx + 1.1, my + 0.5, g)).toBe(false);
  });

  it('vooruit, rechts en de richting', () => {
    // richting 0 is naar het zuiden; rechts is dan naar het westen (zo kijkt de camera in three.js)
    expect(ahead(0)[1]).toBeCloseTo(1);
    expect(rightOf(0)[0]).toBeCloseTo(-1);
    const [fx, fy] = ahead(1.1), [rx, ry] = rightOf(1.1);
    expect(fx * rx + fy * ry).toBeCloseTo(0);
    expect(angleDiff(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(0.2);
    expect(angleDiff(-3, 3)).toBeCloseTo(Math.PI * 2 - 6);
  });
});

describe('kijken naar dieren en gasten', () => {
  const at = (gx: number, gy: number, r = 0.3, h = 0.4) => ({ gx, gy, h, r });

  it('je ziet wat recht voor je staat, niet wat naast of achter je staat', () => {
    // je staat op (10, 10) en kijkt naar het zuiden (+y)
    const list = [at(10, 7), at(13, 10), at(10.1, 13)];
    expect(pickLook(10, 10, WALK.eye, 0, 0, list)).toBe(2);
    expect(pickLook(10, 10, WALK.eye, Math.PI, 0, list)).toBe(0);
    expect(pickLook(10, 10, WALK.eye, -Math.PI / 2, 0, list)).toBe(-1);
    expect(pickLook(10, 10, WALK.eye, Math.PI / 2, 0, list)).toBe(1);
  });

  it('te ver weg telt niet', () => {
    expect(pickLook(10, 10, WALK.eye, 0, 0, [at(10, 10 + WALK.lookRange + 1)])).toBe(-1);
    expect(pickLook(10, 10, WALK.eye, 0, 0, [at(10, 10 + WALK.lookRange - 0.5)])).toBe(0);
  });

  it('het dichtst bij het midden wint; bij gelijk het dichtst bij jou', () => {
    expect(pickLook(10, 10, WALK.eye, 0, 0, [at(10.4, 13), at(10, 14)])).toBe(1);
    expect(pickLook(10, 10, WALK.eye, 0, 0, [at(10, 14), at(10, 12)])).toBe(1);
  });

  it('een groot dier raak je ook als je er een beetje naast kijkt', () => {
    const off = Math.atan2(0.8, 3);
    expect(pickLook(10, 10, WALK.eye, off, 0, [at(10, 13, 0.3)])).toBe(-1);
    expect(pickLook(10, 10, WALK.eye, off, 0, [at(10, 13, 1)])).toBe(0);
  });

  it('kijk je naar de lucht, dan zie je geen gast', () => {
    expect(pickLook(10, 10, WALK.eye, 0, WALK.pitchUp, [at(10, 11, 0.2, 0.4)])).toBe(-1);
    expect(pickLook(10, 10, WALK.eye, 0, -0.2, [at(10, 11, 0.2, 0.4)])).toBe(0);
  });
});

describe('de knoppen van de loopstand', () => {
  it('de grote ronde knop: omhoog is vooruit, opzij is draaien, het midden doet niets', () => {
    expect(stickInput(0, -WALK.stick)).toEqual({ forward: 1, turn: 0 });
    expect(stickInput(WALK.stick * 3, 0).turn).toBeCloseTo(1);
    const mid = stickInput(2, 2);
    expect(mid.forward).toBe(0);
    expect(mid.turn).toBe(0);
    const far = stickInput(200, -200);
    expect(Math.hypot(far.forward, far.turn)).toBeCloseTo(1);
  });

  it('niet te snel en niet te ver omhoog of omlaag', () => {
    expect(WALK.speed).toBeLessThanOrEqual(2);
    expect(WALK.back).toBeLessThan(WALK.speed);
    expect(clampPitch(3)).toBe(WALK.pitchUp);
    expect(clampPitch(-3)).toBe(-WALK.pitchDown);
    expect(bobHeight(Math.PI / 2, 0)).toBe(WALK.eye);
    expect(bobHeight(Math.PI / 2, 1)).toBeCloseTo(WALK.eye + WALK.bob);
    // je ogen zitten ongeveer zo hoog als die van een gast, net boven een hek
    expect(WALK.eye).toBeGreaterThan(0.45);
    expect(WALK.eye).toBeLessThan(0.7);
  });
});

describe('vanzelf ergens naartoe lopen (om er iets te doen)', () => {
  const grid = new Grid();
  const { x0, y0, x1, y1 } = grid.land;
  const mx = Math.floor((x0 + x1) / 2), my = Math.floor((y0 + y1) / 2);

  /** Loop tot je er bent of vastzit; geeft de plek, de richting en hoe lang het duurde. */
  function go(g: WalkGround, x: number, y: number, yaw: number, tx: number, ty: number, reach: number, near = 0): { x: number; y: number; yaw: number; t: number; there: boolean; facing: boolean } {
    let p = { x, y, yaw, moved: 0, there: false, facing: false }, t = 0, stuck = 0;
    for (; t < APPROACH.most; t += 1 / 60) {
      p = approachStep(p.x, p.y, p.yaw, tx, ty, reach, 1 / 60, g, near);
      stuck = !p.there && p.moved < 1e-4 ? stuck + 1 / 60 : 0;
      if ((p.there && p.facing) || stuck > APPROACH.stuck) break;
    }
    return { ...p, t };
  }

  it('je loopt ernaartoe, stopt op een armlengte en kijkt ernaar', () => {
    const tx = mx + 3.5, ty = my + 2.5;
    const p = go(ground(grid), mx + 0.5, my + 0.5, Math.PI, tx, ty, 1);
    expect(p.there).toBe(true);
    expect(p.facing).toBe(true);
    expect(Math.hypot(tx - p.x, ty - p.y)).toBeCloseTo(1, 2);
    expect(Math.abs(angleDiff(Math.atan2(tx - p.x, ty - p.y), p.yaw))).toBeLessThan(APPROACH.facing);
    // een drafje: sneller dan gewoon lopen, maar het duurt geen eeuwigheid
    expect(p.t).toBeLessThan(2.5);
  });

  it('sta je al dichtbij, dan draai je alleen', () => {
    const p = go(ground(grid), mx + 0.5, my + 0.5, 0, mx + 1.3, my + 0.5, 1, 0.6);
    expect(p.x).toBeCloseTo(mx + 0.5, 6);
    expect(p.y).toBeCloseTo(my + 0.5, 6);
    expect(p.facing).toBe(true);
  });

  it('boven op het ding doe je een stapje terug', () => {
    const tx = mx + 0.6, ty = my + 0.5;
    const p = go(ground(grid), mx + 0.5, my + 0.5, 0, tx, ty, 1, 0.7);
    expect(Math.hypot(tx - p.x, ty - p.y)).toBeGreaterThanOrEqual(0.7 - 1e-6);
    expect(p.there).toBe(true);
  });

  it('een hek houdt je tegen: dan blijf je ervoor staan en kijk je ernaar', () => {
    const g = new Grid();
    for (let y = my - 3; y <= my + 3; y++) g.setEdge({ o: 'v', x: mx + 1, y }, 1);
    const p = go(ground(g), mx + 0.5, my + 0.5, 0, mx + 3.5, my + 0.5, 1);
    expect(p.x).toBeLessThanOrEqual(mx + 1 - WALK.radius + 1e-6);
    expect(p.there).toBe(false);
    expect(p.facing).toBe(true);
    // je merkt snel dat het niet verder gaat
    expect(p.t).toBeLessThan(1.5);
  });

  it('je kijkt omlaag naar iets op de grond, en bijna recht vooruit naar iets ver weg', () => {
    expect(lookPitch(0, 1)).toBeLessThan(-0.3);
    expect(lookPitch(0, 1)).toBeGreaterThan(-WALK.pitchDown);
    expect(Math.abs(lookPitch(WALK.eye, 3))).toBeLessThan(0.1);
    // nooit verder dan je hoofd kan
    expect(lookPitch(0, 0.01)).toBeGreaterThanOrEqual(-WALK.pitchDown);
    expect(lookPitch(5, 0.5)).toBeLessThanOrEqual(WALK.pitchUp);
  });
});

describe('om een dier heen lopen', () => {
  it('ver van elk dier gebeurt er niets', () => {
    expect(stepAside(5, 5, [[8, 8, 0.4]])).toEqual([0, 0]);
    expect(stepAside(5, 5, [])).toEqual([0, 0]);
  });
  it('te dicht bij een dier: je schuift recht van hem af, tot net naast hem', () => {
    const [dx, dy] = stepAside(5.2, 5, [[5, 5, 0.4]], 0.2);
    expect(dy).toBeCloseTo(0);
    // je stond op 0,2 van het midden en moet op 0,6 komen
    expect(dx).toBeCloseTo(0.4);
  });
  it('bij twee dieren telt het dier waar je het diepst in staat', () => {
    const [dx, dy] = stepAside(5, 5, [[5.5, 5, 0.4], [5, 5.1, 0.4]], 0.2);
    expect(dx).toBeCloseTo(0);
    expect(dy).toBeCloseTo(-0.5);
  });
  it('precies in het midden van een dier kom je er toch uit', () => {
    const [dx, dy] = stepAside(5, 5, [[5, 5, 0.3]], 0.2);
    expect(Math.hypot(dx, dy)).toBeCloseTo(0.5);
  });
});

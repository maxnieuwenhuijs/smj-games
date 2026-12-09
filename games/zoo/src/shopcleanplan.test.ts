import { describe, expect, it } from 'vitest';
import { STALLS } from './data';
import en from './en.json';
import { CLEAN_SAYS, allLines, fill, type Tr } from './lines';
import nl from './nl.json';
import {
  CLEAN, CLEAN_GAMES, DIRT_MOST, RECENT, SCENE, STALL_LOOK, VERY_DIRTY, WC_GAMES, arc, dirtLeft, gamesFor, gumLeft, hoverSpot, lookOf, middle, nudge, onPan, outside, pawTrail, pickClean, plungeLeft, polish, poured, pulled,
  remember, rubOff, segDist, spread, sprayed, squeegee, sweep, turnSize, turned, veryDirty, type Box, type CleanGame, type Spot,
} from './shopcleanplan';

/** Een vast rijtje toevalsgetallen, zodat een test elke keer hetzelfde doet. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
/** Het gedachtestreepje, dat nergens in een tekst mag staan (als tekencode, zodat het teken zelf hier ook niet staat). */
const DASH = String.fromCharCode(0x2014);
const inScene = (p: Spot, edge = 0): boolean => p.x >= edge && p.x <= SCENE.w - edge && p.y >= edge && p.y <= SCENE.h - edge;

describe('een beurt kraampoetsen', () => {
  it('er zijn tien verschillende spelletjes', () => {
    expect(CLEAN_GAMES.length).toBe(10);
    expect(new Set(CLEAN_GAMES).size).toBe(10);
  });

  it('een vieze kraam krijgt één spelletje, een heel vieze twee', () => {
    expect(turnSize(false)).toBe(1);
    expect(turnSize(true)).toBe(2);
    // vies is vanaf 1 (zoals overal in het spel); heel vies komt pas daarna, en kan ook echt bereikt worden
    expect(VERY_DIRTY).toBeGreaterThan(1);
    expect(DIRT_MOST).toBeGreaterThanOrEqual(VERY_DIRTY);
    expect(veryDirty(1)).toBe(false);
    expect(veryDirty(VERY_DIRTY)).toBe(true);
    expect(veryDirty(DIRT_MOST)).toBe(true);
  });

  it('elke beurt is anders: wat je net deed komt pas terug als je de rest gehad hebt', () => {
    const rnd = seeded(3);
    let recent: CleanGame[] = [];
    const seen: CleanGame[] = [];
    for (let i = 0; i < 200; i++) {
      const n = i % 3 === 0 ? 2 : 1;
      const turn = pickClean(n, recent, rnd);
      expect(turn.length).toBe(n);
      expect(new Set(turn).size).toBe(n);
      for (const g of turn) {
        expect(CLEAN_GAMES).toContain(g);
        // niets van de laatste beurten
        expect(recent).not.toContain(g);
      }
      seen.push(...turn);
      recent = remember(recent, turn);
      expect(recent.length).toBeLessThanOrEqual(RECENT);
    }
    // en elk spelletje komt vaak aan de beurt
    for (const g of CLEAN_GAMES) expect(seen.filter(s => s === g).length).toBeGreaterThan(15);
    // met maar twee spelletjes om uit te kiezen gaat het gewoon om en om
    expect(pickClean(1, ['flies'], rnd, ['flies', 'gum'])).toEqual(['gum']);
    expect(pickClean(2, ['flies'], rnd, ['flies', 'gum'])).toEqual(['gum', 'flies']);
    // en er is altijd minstens één spelletje
    expect(pickClean(0, [], rnd).length).toBe(1);
  });

  it('wat het langst geleden was komt het eerst terug', () => {
    const all = [...CLEAN_GAMES];
    expect(pickClean(1, all, seeded(1))).toEqual([all[0]]);
    expect(remember(['counter', 'window'], ['counter'])).toEqual(['window', 'counter']);
  });

  it('de kraam bovenaan wordt per spelletje schoner en is aan het eind brandschoon', () => {
    expect(dirtLeft(0, 2)).toBe(1);
    expect(dirtLeft(1, 2)).toBe(0.5);
    expect(dirtLeft(2, 2)).toBe(0);
    expect(dirtLeft(1, 1)).toBe(0);
    expect(dirtLeft(0, 0)).toBe(1);
  });

  it('elke kraam die vies kan worden heeft zijn eigen kleuren', () => {
    for (const kind of [...STALLS, 'restaurant']) {
      const look = STALL_LOOK[kind];
      expect(look, kind).toBeTruthy();
      for (const c of [look.cloth, look.roofA, look.roofB, look.counter, ...look.mess]) expect(c).toMatch(/^#[0-9a-f]{6}$/);
      expect(look.crumbs.length).toBeGreaterThan(0);
    }
    // de wc heeft eigen kleuren; een andere soort krijgt gewoon de kleuren van de eetkraam
    expect(lookOf('toilet')).not.toBe(STALL_LOOK.foodstall);
    expect(lookOf('bench')).toBe(STALL_LOOK.foodstall);
  });

  it('elke uitleg staat er in het Nederlands en het Engels, en wordt ingesproken', () => {
    expect(CLEAN_SAYS.length).toBe(CLEAN_GAMES.length + WC_GAMES.length + 1);
    for (const key of [...CLEAN_SAYS, 'clean.title', 'clean.title.wc', 'say.dirty.wc']) {
      expect((nl as Record<string, string>)[key], key).toBeTruthy();
      expect((en as Record<string, string>)[key], key).toBeTruthy();
      // geen gedachtestreepje in de teksten
      expect((nl as Record<string, string>)[key]).not.toContain(DASH);
      expect((en as Record<string, string>)[key]).not.toContain(DASH);
    }
    const tr: Tr = (key, vars) => fill((nl as Record<string, string>)[key] ?? key, vars);
    const texts = allLines(tr).filter(l => l.who === 'host').map(l => l.text);
    for (const key of CLEAN_SAYS) expect(texts).toContain((nl as Record<string, string>)[key]);
  });
});

describe('de spelletjes van het kraampoetsen', () => {
  it('vegen maakt een vlek schoner, ook met heel kleine veegjes, en drie tikjes maken hem schoon', () => {
    let dirt = 1, len = 0;
    while (dirt > 0 && len < 1000) {
      // een vinger die langzaam beweegt: elke keer maar een paar beeldpunten
      const next = rubOff(dirt, 2, CLEAN.counter.rub);
      expect(next).toBeLessThan(dirt);
      dirt = next;
      len += 2;
    }
    expect(dirt).toBe(0);
    expect(len).toBeLessThanOrEqual(CLEAN.counter.rub);
    let tapped = 1;
    for (let k = 0; k < 3; k++) tapped = rubOff(tapped, CLEAN.counter.rub * CLEAN.counter.tap, CLEAN.counter.rub);
    expect(tapped).toBe(0);
    // de dweil: één veeg over een pootje heen is genoeg (de dweil raakt het pootje over twee keer zijn bereik)
    expect(rubOff(1, CLEAN.mop.reach * 2, CLEAN.mop.rub)).toBe(0);
    expect(rubOff(rubOff(1, CLEAN.mop.rub * CLEAN.mop.tap, CLEAN.mop.rub), CLEAN.mop.rub * CLEAN.mop.tap, CLEAN.mop.rub)).toBe(0);
  });

  it('de ruit wordt van boven naar beneden schoon, en nooit meer vies', () => {
    let lane = 0;
    for (const y of [0.1, 0.3, 0.2, 0.5, 0.4, 0.8]) {
      const next = squeegee(lane, y);
      expect(next).toBeGreaterThanOrEqual(lane);
      lane = next;
    }
    expect(lane).toBe(0.8);
    expect(squeegee(lane, CLEAN.window.done)).toBe(1);
    expect(squeegee(1, 0)).toBe(1);
    // alleen tikjes: in drie tikken is een baan schoon
    let taps = 0;
    for (lane = 0; lane < 1; taps++) lane = squeegee(lane, lane + CLEAN.window.tap);
    expect(taps).toBeLessThanOrEqual(3);
  });

  it('een propje vliegt in een boog van de grond in de prullenbak', () => {
    const from = { x: 60, y: 180 }, to = { x: 262, y: 118 };
    expect(arc(from, to, 0)).toEqual(from);
    expect(arc(from, to, 1)).toEqual(to);
    const top = arc(from, to, 0.5, 60);
    expect(top.y).toBeLessThan(Math.min(from.y, to.y));
    expect(arc(from, to, 2)).toEqual(to);
  });

  it('een vlieg blijft altijd in de tekening hangen', () => {
    const rnd = seeded(5);
    for (let i = 0; i < 300; i++) expect(inScene(hoverSpot(rnd), 30)).toBe(true);
    // zo dichtbij jaag je een vlieg weg: ruim, want een kleuter mikt niet precies
    expect(CLEAN.flies.reach).toBeGreaterThanOrEqual(40);
  });

  it('het spoor van modderpootjes loopt van links naar rechts over de vloer, om en om links en rechts', () => {
    for (let s = 1; s <= 30; s++) {
      const trail = pawTrail(CLEAN.mop.prints, seeded(s));
      expect(trail.length).toBe(CLEAN.mop.prints);
      for (const [i, pr] of trail.entries()) {
        // op de tegels: onder de kraam en boven de rand
        expect(pr.y).toBeGreaterThan(70);
        expect(pr.y).toBeLessThan(205);
        expect(inScene(pr, 20)).toBe(true);
        expect(pr.side).toBe(i % 2 ? 1 : -1);
        if (i) {
          expect(pr.x).toBeGreaterThan(trail[i - 1].x);
          // de stapjes zijn niet te klein en niet te groot: een kind kan het spoor volgen
          const step = Math.hypot(pr.x - trail[i - 1].x, pr.y - trail[i - 1].y);
          expect(step).toBeGreaterThan(20);
          expect(step).toBeLessThan(70);
        }
      }
    }
  });

  it('de vuilniszak gaat alleen omhoog, en is eruit na één lange trek of vier tikjes', () => {
    let out = 0;
    for (const rise of [10, 40, 20, 80]) {
      const next = pulled(out, 0, rise);
      expect(next).toBeGreaterThanOrEqual(out);
      out = next;
    }
    expect(out).toBeCloseTo(80 / CLEAN.bag.pull, 6);
    // terug naar beneden trekken doet niets
    expect(pulled(out, 0, -50)).toBe(out);
    expect(pulled(0, 0, CLEAN.bag.pull)).toBe(1);
    let taps = 0;
    for (out = 0; out < 1; taps++) out = pulled(out, out, CLEAN.bag.tap * CLEAN.bag.pull);
    expect(taps).toBe(4);
  });

  it('water op een vlek spoelt hem weg, ook in hele kleine stapjes', () => {
    let dirt = 1, t = 0;
    while (dirt > 0 && t < 5) {
      const next = sprayed(dirt, 1 / 60);
      expect(next).toBeLessThan(dirt);
      dirt = next;
      t += 1 / 60;
    }
    expect(t).toBeLessThanOrEqual(CLEAN.hose.seconds + 0.02);
    expect(t).toBeGreaterThan(CLEAN.hose.seconds * 0.8);
  });

  it('kauwgom springt eraf na drie tikken', () => {
    expect(gumLeft(0)).toBe(1);
    expect(gumLeft(1)).toBeGreaterThan(0);
    expect(gumLeft(CLEAN.gum.taps)).toBe(0);
    expect(gumLeft(9)).toBe(0);
  });

  it('het bord glimt na een paar rondjes; heen en weer vegen of tikken lukt ook', () => {
    const c = { x: 160, y: 94 }, r = 50;
    expect(turned({ x: 210, y: 94 }, { x: 160, y: 144 }, c)).toBeCloseTo(Math.PI / 2, 6);
    expect(turned({ x: 210, y: 94 }, { x: 110, y: 94.001 }, c)).toBeCloseTo(Math.PI, 2);
    // rondjes draaien, in kleine stapjes
    let shine = 0, turns = 0, a = { x: c.x + r, y: c.y };
    for (let k = 1; shine < 1 && k < 2000; k++) {
      const b = { x: c.x + Math.cos(k * 0.1) * r, y: c.y + Math.sin(k * 0.1) * r };
      const next = polish(shine, a, b, c);
      expect(next).toBeGreaterThan(shine);
      shine = next;
      a = b;
      turns = (k * 0.1) / (Math.PI * 2);
    }
    expect(shine).toBe(1);
    expect(turns).toBeLessThanOrEqual(CLEAN.sign.turns);
    expect(turns).toBeGreaterThan(1);
    // heen en weer vegen langs het plaatje: het duurt langer, maar het lukt ook
    shine = 0;
    let strokes = 0;
    for (; shine < 1 && strokes < 200; strokes++) {
      const y = c.y + 30, x0 = strokes % 2 ? c.x + 60 : c.x - 60, x1 = strokes % 2 ? c.x - 60 : c.x + 60;
      for (let k = 0; k < 12; k++) shine = polish(shine, { x: x0 + ((x1 - x0) * k) / 12, y }, { x: x0 + ((x1 - x0) * (k + 1)) / 12, y }, c);
    }
    expect(shine).toBe(1);
    expect(strokes).toBeLessThan(40);
    // en alleen tikken: in hooguit tien tikjes
    expect(Math.ceil(1 / CLEAN.sign.tap)).toBeLessThanOrEqual(10);
    // midden op het plaatje wiebelen telt alleen als vegen, niet als een heel rondje
    expect(polish(0, { x: c.x + 3, y: c.y }, { x: c.x - 3, y: c.y + 1 }, c)).toBeLessThan(0.01);
  });

  it('de veger duwt de kruimels mee waar hij langs gaat, en nooit van de vloer af', () => {
    const floor: Box = { x0: 10, y0: 104, x1: 312, y1: 212 };
    expect(segDist({ x: 5, y: 5 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(5);
    expect(segDist({ x: 20, y: 0 }, { x: 0, y: 0 }, { x: 10, y: 0 })).toBe(10);
    const crumbs = [{ x: 100, y: 150 }, { x: 200, y: 150 }];
    const moved = sweep(crumbs, { x: 90, y: 150 }, { x: 110, y: 150 }, floor);
    expect(moved[0]).toEqual({ x: 120, y: 150 });
    // waar de veger niet komt, blijft het liggen (en het is nog precies dezelfde)
    expect(moved[1]).toBe(crumbs[1]);
    const edge = sweep([{ x: 300, y: 205 }], { x: 300, y: 200 }, { x: 330, y: 240 }, floor);
    expect(edge[0].x).toBeLessThanOrEqual(floor.x1);
    expect(edge[0].y).toBeLessThanOrEqual(floor.y1);
  });

  it('kruimels die bij het blik komen glijden erop', () => {
    const pan: Box = { x0: 244, y0: 162, x1: 300, y1: 204 };
    expect(outside(middle(pan), pan)).toBe(0);
    expect(onPan({ x: 260, y: 180 }, pan)).toBe(true);
    expect(onPan({ x: pan.x0 - CLEAN.crumbs.magnet + 2, y: 180 }, pan)).toBe(true);
    expect(onPan({ x: 120, y: 150 }, pan)).toBe(false);
  });

  it('een kind dat veegt krijgt alle kruimels op het blik; met alleen tikjes lukt het ook', () => {
    const floor: Box = { x0: 10, y0: 104, x1: 312, y1: 212 }, pan: Box = { x0: 244, y0: 162, x1: 300, y1: 204 };
    const rnd = seeded(9);
    const start = (): Spot[] => Array.from({ length: CLEAN.crumbs.crumbs }, (_, i) => ({ x: (i % 2 ? 160 : 76) + rnd() * 40 - 20, y: (i % 2 ? 180 : 146) + rnd() * 28 - 14 }));
    // vegen: steeds een veeg van links naar het blik, door het midden van wat er nog ligt
    let crumbs = start(), strokes = 0;
    while (crumbs.some(c => !onPan(c, pan)) && strokes < 30) {
      const rest = crumbs.filter(c => !onPan(c, pan));
      const my = rest.reduce((s, c) => s + c.y, 0) / rest.length, mx = Math.min(...rest.map(c => c.x));
      const to = middle(pan);
      for (let k = 0; k < 20; k++) {
        const a = { x: mx - 20 + ((to.x - mx + 20) * k) / 20, y: my + ((to.y - my) * k) / 20 };
        const b = { x: mx - 20 + ((to.x - mx + 20) * (k + 1)) / 20, y: my + ((to.y - my) * (k + 1)) / 20 };
        crumbs = crumbs.map(c => (onPan(c, pan) ? c : sweep([c], a, b, floor)[0]));
      }
      strokes++;
    }
    expect(crumbs.every(c => onPan(c, pan))).toBe(true);
    expect(strokes).toBeLessThan(12);
    // tikken: steeds een tik op de kruimel die het verst van het blik ligt
    crumbs = start();
    let taps = 0;
    while (crumbs.some(c => !onPan(c, pan)) && taps < 200) {
      const far = crumbs.filter(c => !onPan(c, pan)).sort((a, b) => outside(b, pan) - outside(a, pan))[0];
      crumbs = nudge(crumbs, far, pan).map(c => c);
      taps++;
    }
    expect(crumbs.every(c => onPan(c, pan))).toBe(true);
    expect(taps).toBeLessThan(60);
  });

  it('vlekken en kauwgompjes liggen uit elkaar, altijd in hun vak, en altijd precies zoveel', () => {
    const box: Box = { x0: 62, y0: 78, x1: 258, y1: 172 };
    for (let s = 1; s <= 30; s++) {
      const spots = spread(3, box, 74, seeded(s));
      expect(spots.length).toBe(3);
      for (const p of spots) {
        expect(p.x).toBeGreaterThanOrEqual(box.x0);
        expect(p.x).toBeLessThanOrEqual(box.x1);
        expect(p.y).toBeGreaterThanOrEqual(box.y0);
        expect(p.y).toBeLessThanOrEqual(box.y1);
      }
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(Math.hypot(spots[i].x - spots[j].x, spots[i].y - spots[j].y)).toBeGreaterThan(40);
    }
    // te veel voor een klein vak: ze komen dichter bij elkaar, maar het zijn er wel zoveel
    expect(spread(12, { x0: 0, y0: 0, x1: 20, y1: 20 }, 50, seeded(1)).length).toBe(12);
  });
});

describe('een vieze wc poetsen', () => {
  it('de wc heeft zes eigen spelletjes, een kraam nooit een wc-spelletje', () => {
    expect(WC_GAMES.length).toBe(6);
    expect(new Set(WC_GAMES).size).toBe(6);
    expect(gamesFor('toilet')).toEqual(WC_GAMES);
    for (const kind of [...STALLS, 'restaurant']) expect(gamesFor(kind)).toEqual(CLEAN_GAMES);
    for (const g of WC_GAMES) expect(CLEAN_GAMES).not.toContain(g as never);
  });

  it('een beurt op de wc kiest alleen wc-spelletjes, ook na een beurt bij een kraam', () => {
    const rnd = seeded(7);
    let recent: CleanGame[] = remember([], ['counter', 'window']);
    const seen = new Set<CleanGame>();
    for (let k = 0; k < 6; k++) {
      const turn = pickClean(1, recent, rnd, gamesFor('toilet'));
      expect(WC_GAMES).toContain(turn[0]);
      seen.add(turn[0]);
      recent = remember(recent, turn);
    }
    // zes beurten achter elkaar: elk wc-spelletje een keer
    expect(seen.size).toBe(6);
  });

  it('na zes keer pompen loopt de wc weer door', () => {
    expect(plungeLeft(0)).toBe(1);
    for (let k = 1; k < CLEAN.plunger.pumps; k++) expect(plungeLeft(k)).toBeGreaterThan(0);
    expect(plungeLeft(CLEAN.plunger.pumps)).toBe(0);
    expect(plungeLeft(99)).toBe(0);
  });

  it('het zeeppompje wordt vol door vast te houden, en met losse tikjes ook', () => {
    let level = 0.08, t = 0;
    while (level < 1 && t < 10) {
      level = poured(level, 1 / 30);
      t += 1 / 30;
    }
    expect(level).toBe(1);
    expect(t).toBeLessThan(CLEAN.soap.seconds + 0.1);
    let taps = 0;
    for (level = 0.08; level < 1 && taps < 50; taps++) level = poured(level, CLEAN.soap.tap * CLEAN.soap.seconds);
    expect(level).toBe(1);
    expect(taps).toBeLessThan(12);
  });

  it('vegen in de pot maakt een vlek schoon, en drie tikjes ook', () => {
    let dirt = 1;
    for (let k = 0; k < 3; k++) dirt = rubOff(dirt, CLEAN.bowl.rub * CLEAN.bowl.tap, CLEAN.bowl.rub);
    expect(dirt).toBe(0);
    expect(rubOff(1, CLEAN.bowl.rub, CLEAN.bowl.rub)).toBe(0);
  });
});

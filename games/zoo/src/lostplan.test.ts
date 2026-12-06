import { describe, expect, it } from 'vitest';
import { SPECIES, TERRAINS, type SpeciesId } from './data';
import en from './en.json';
import { FULL_LAND, Grid, W, tileIndex, type Edge } from './grid';
import { LOST_BAD, allLines, fill, say, type Tr } from './lines';
import {
  HANG, LAND, LOST, WIGGLE, dropHits, homes, landAt, landTile, landTime, nayTurn, penFront, penGap, pickParent, planLost, tileGap, walkSpots, wiggle, type LostPen,
} from './lostplan';
import nl from './nl.json';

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
const T = (x: number, y: number): number => tileIndex(x, y);
/** De tegels van het blok van (x0,y0) tot en met (x1,y1). */
function block(x0: number, y0: number, x1: number, y1: number): number[] {
  const out: number[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push(T(x, y));
  return out;
}
/** Zet een hek om het blok tegels van (x0,y0) tot en met (x1,y1). */
function fenceBox(g: Grid, x0: number, y0: number, x1: number, y1: number): void {
  const edges: Edge[] = [];
  for (let x = x0; x <= x1; x++) edges.push({ o: 'h', x, y: y0 }, { o: 'h', x, y: y1 + 1 });
  for (let y = y0; y <= y1; y++) edges.push({ o: 'v', x: x0, y }, { o: 'v', x: x1 + 1, y });
  for (const e of edges) g.setEdge(e, 1);
}
const PATH = TERRAINS.indexOf('path'), RAILS = TERRAINS.indexOf('rails'), TUBE = TERRAINS.indexOf('seatunnel');
/** Een verblijf voor de tests: de tegels van een blok, de soorten erin, en het pad eromheen (een rand van één tegel). */
function pen(id: number, x0: number, y0: number, x1: number, y1: number, species: string[]): LostPen {
  const front: number[] = [];
  for (let x = x0 - 1; x <= x1 + 1; x++) front.push(T(x, y0 - 1), T(x, y1 + 1));
  for (let y = y0; y <= y1; y++) front.push(T(x0 - 1, y), T(x1 + 1, y));
  return { id, tiles: block(x0, y0, x1, y1), species, front };
}

describe('het verdwaalde kind: welk dier en welk verblijf', () => {
  // drie verblijven naast elkaar; de leeuw woont alleen in het middelste, de geit in twee
  const pens = [pen(1, 10, 10, 12, 12, ['goat']), pen(2, 20, 10, 22, 12, ['lion', 'goat']), pen(3, 30, 10, 32, 12, []), { ...pen(4, 40, 10, 42, 12, ['zebra']), front: [] }];
  // een lang pad onder de verblijven langs, waar het kind kan staan
  const spots = Array.from({ length: 50 }, (_, i) => T(i, 16));

  it('kiest een soort die echt in een verblijf aan het pad woont, en nooit een leeg verblijf of een zonder pad', () => {
    for (let s = 1; s < 60; s++) {
      const plan = planLost(pens, spots, seeded(s))!;
      expect(plan).not.toBeNull();
      const chosen = pens.find(p => p.id === plan.pen)!;
      expect(chosen.species).toContain(plan.species);
      expect(chosen.front.length).toBeGreaterThan(0);
      expect([3, 4]).not.toContain(plan.pen);
    }
  });

  it('kiest het liefst een soort die maar in één verblijf woont: dan is er maar één goed verblijf', () => {
    expect(homes(pens).get('goat')).toBe(2);
    expect(homes(pens).get('lion')).toBe(1);
    for (let s = 1; s < 60; s++) expect(planLost(pens, spots, seeded(s))!.species).toBe('lion');
  });

  it('woont elke soort in meer verblijven, dan mag het ook zo', () => {
    const twice = [pen(1, 10, 10, 12, 12, ['goat']), pen(2, 20, 10, 22, 12, ['goat'])];
    const plan = planLost(twice, spots, seeded(4))!;
    expect(plan.species).toBe('goat');
  });

  it('zet het kind een eind van het verblijf, maar niet zo ver dat je het niet meer kunt slepen', () => {
    for (let s = 1; s < 60; s++) {
      const plan = planLost(pens, spots, seeded(s))!;
      const [x, y] = [plan.child % W, Math.floor(plan.child / W)];
      const gap = penGap(x + 0.5, y + 0.5, pens.find(p => p.id === plan.pen)!.tiles);
      expect(gap).toBeGreaterThanOrEqual(LOST.near);
      expect(gap).toBeLessThanOrEqual(LOST.far);
      expect(spots).toContain(plan.child);
    }
  });

  it('staat er nergens anders plek, dan staat het kind dichterbij: liever dat dan geen verdwaald kind', () => {
    const close = [T(21, 13)];
    const plan = planLost([pen(2, 20, 10, 22, 12, ['lion'])], close, seeded(1))!;
    expect(plan.child).toBe(T(21, 13));
    expect(plan.species).toBe('lion');
  });

  it('papa of mama wacht op het pad vlak voor het verblijf, aan de kant van het kind', () => {
    for (let s = 1; s < 30; s++) {
      const plan = planLost(pens, spots, seeded(s))!;
      const chosen = pens.find(p => p.id === plan.pen)!;
      expect(chosen.front).toContain(plan.wait);
      expect(chosen.tiles).not.toContain(plan.wait);
      // aan de onderkant: daar loopt het pad waar het kind staat
      expect(Math.floor(plan.wait / W)).toBe(13);
      // en papa of mama kijkt naar het midden van het verblijf
      expect(plan.face).toEqual([21.5, 11.5]);
    }
  });

  it('papa of mama is liefst niet vlak bij het kind (dan was het niet kwijt), en dan wie het dichtst bij het verblijf is', () => {
    const child = T(10, 16), wait = T(21, 13);
    // de eerste staat naast het kind, de tweede ver weg, de derde een eind van het kind en dicht bij het verblijf
    const adults = [{ gx: 11, gy: 16.5 }, { gx: 40, gy: 30 }, { gx: 20, gy: 15 }];
    expect(pickParent(adults, child, wait)).toBe(2);
    // staat er niemand anders, dan toch wie er is
    expect(pickParent([adults[0]], child, wait)).toBe(0);
    expect(pickParent([adults[0], adults[1]], child, wait)).toBe(1);
    expect(pickParent([], child, wait)).toBe(-1);
    expect(Math.hypot(11 - 10.5, 16.5 - 16.5)).toBeLessThan(LOST.parent);
  });

  it('gaat niet door zonder verblijf met dieren aan het pad, of zonder plek voor het kind', () => {
    expect(planLost([], spots)).toBeNull();
    expect(planLost([pens[2], pens[3]], spots)).toBeNull();
    expect(planLost(pens, [])).toBeNull();
  });
});

describe('het verdwaalde kind: loslaten bij het goede verblijf', () => {
  const lion = block(20, 10, 22, 12), zebra = block(24, 10, 26, 12);

  it('op het goede verblijf telt altijd, en vlak ernaast ook (ruim, voor kleine vingers)', () => {
    expect(dropHits([[21.5, 11.5]], [lion], [zebra])).toBe(true);
    expect(dropHits([[21.5, 13.2]], [lion], [zebra])).toBe(true);
    expect(dropHits([[18.6, 11]], [lion], [zebra])).toBe(true);
    expect(dropHits([[21.5, 12.99 + LOST.reach]], [lion], [zebra])).toBe(true);
  });

  it('ver weg of bij een ander verblijf telt niet', () => {
    expect(dropHits([[21.5, 15]], [lion], [zebra])).toBe(false);
    expect(dropHits([[25.5, 11.5]], [lion], [zebra])).toBe(false);
    // midden in het verblijf ernaast, ook al is het goede verblijf vlakbij
    expect(dropHits([[24.3, 11]], [lion], [zebra])).toBe(false);
  });

  it('één goed punt is genoeg: onder je vinger of recht onder het kind', () => {
    expect(dropHits([[21.5, 16], [21.5, 11]], [lion], [zebra])).toBe(true);
    expect(dropHits([[25.5, 11], [21.5, 16]], [lion], [zebra])).toBe(false);
  });

  it('woont het dier in twee verblijven, dan is elk van de twee goed; woont het nergens meer, dan is niets goed', () => {
    expect(dropHits([[25.5, 11.5]], [lion, zebra], [])).toBe(true);
    expect(dropHits([[21.5, 11.5]], [], [lion])).toBe(false);
  });

  it('meet de afstand tot de rand van een tegel en tot het dichtstbijzijnde stuk van een verblijf', () => {
    expect(tileGap(20.5, 10.5, T(20, 10))).toBe(0);
    expect(tileGap(20, 10, T(20, 10))).toBe(0);
    expect(tileGap(22, 10.5, T(20, 10))).toBeCloseTo(1);
    expect(tileGap(23, 13, T(21, 11))).toBeCloseTo(Math.hypot(1, 1));
    expect(penGap(21.5, 14.5, lion)).toBeCloseTo(1.5);
    expect(penGap(21.5, 11.5, [])).toBe(Infinity);
  });
});

describe('het verdwaalde kind: waar het neerkomt', () => {
  // een verblijf met een hek eromheen, een pad eromheen, een stuk spoor en een glazen tunnel in een bak
  const g = new Grid(FULL_LAND);
  g.walk = t => t === PATH || t === TUBE;
  g.tube = TUBE;
  fenceBox(g, 20, 10, 24, 14);
  for (let x = 19; x <= 25; x++) {
    g.setTerrain(x, 9, PATH);
    g.setTerrain(x, 15, PATH);
  }
  for (let y = 10; y <= 14; y++) {
    g.setTerrain(19, y, PATH);
    g.setTerrain(25, y, PATH);
  }
  // een padtegel in het verblijf (dat kan zomaar), en spoor naast het pad
  g.setTerrain(22, 12, PATH);
  g.setTerrain(26, 15, RAILS);
  g.setTerrain(27, 15, PATH);
  // alles wat pad is, telt in deze test als bereikbaar (in het spel: wat aan de ingang vastzit)
  const reach = [...block(18, 8, 28, 16)].filter(t => g.terrain[t] === PATH || g.terrain[t] === RAILS);
  const spots = walkSpots(g, reach);

  it('alleen op pad buiten een verblijf, niet op het spoor', () => {
    expect(spots).toContain(T(19, 9));
    expect(spots).toContain(T(25, 12));
    expect(spots).toContain(T(27, 15));
    expect(spots).not.toContain(T(22, 12));
    expect(spots).not.toContain(T(26, 15));
  });

  it('de padtegels voor het verblijf grenzen eraan (door het hek kijken mag)', () => {
    const front = penFront(g, block(20, 10, 24, 14), new Set(spots));
    expect(front).toContain(T(20, 9));
    expect(front).toContain(T(19, 12));
    expect(front).toContain(T(25, 14));
    // een hoek raakt het verblijf niet met een rand
    expect(front).not.toContain(T(19, 9));
    expect(front).not.toContain(T(22, 12));
    expect(front.length).toBe(20);
  });

  it('laat je het kind midden boven het verblijf los, dan komt het op het pad ernaast neer, nooit erin', () => {
    const tile = landTile(22.5, 11.2, spots)!;
    expect(tile).toBe(T(22, 9));
    expect(g.enclosureAt(tile % W, Math.floor(tile / W))).toBeNull();
    expect(landTile(24.6, 13.5, spots)).toBe(T(25, 13));
  });

  it('ergens op het gras: de dichtstbijzijnde padtegel; op het spoor: ernaast', () => {
    expect(landTile(19.5, 6.2, spots)).toBe(T(19, 9));
    expect(landTile(26.5, 15.5, spots)).not.toBe(T(26, 15));
  });

  it('nergens plek: dan weet het spel het (en blijft het kind waar het was)', () => {
    expect(landTile(5, 5, [])).toBeNull();
  });

  it('de glazen tunnel ligt in de bak: daar komt het kind ook niet neer', () => {
    const tank = new Grid(FULL_LAND);
    tank.walk = t => t === PATH;
    tank.tube = TUBE;
    fenceBox(tank, 30, 30, 33, 33);
    tank.setTerrain(31, 31, TUBE);
    tank.setTerrain(30, 29, PATH);
    expect(walkSpots(tank, [T(31, 31), T(30, 29)])).toEqual([T(30, 29)]);
  });
});

describe('het verdwaalde kind: hangen, neerkomen en wiebelen', () => {
  it('de voeten bungelen boven de grond', () => {
    expect(HANG.clear).toBeGreaterThan(0.1);
    expect(HANG.reach).toBeGreaterThan(0.5);
    expect(HANG.lift).toBeLessThan(0.5);
  });

  it('komt in een boogje neer, rustig op gang en rustig aankomen, en veert dan even in', () => {
    for (const dist of [0, 0.5, 2, 6, 20]) {
      const time = landTime(dist);
      expect(time).toBeGreaterThanOrEqual(LAND.time);
      expect(time).toBeLessThanOrEqual(LAND.most);
      const start = landAt(0, 0.4, dist);
      expect(start.k).toBe(0);
      expect(start.up).toBeCloseTo(0.4);
      let last = 0;
      for (let t = 0; t <= time + LAND.squash + 0.05; t += 0.01) {
        const p = landAt(t, 0.4, dist);
        expect(p.up).toBeGreaterThanOrEqual(0);
        expect(p.k).toBeGreaterThanOrEqual(last - 1e-12);
        expect(p.squash).toBeGreaterThanOrEqual(0);
        expect(p.squash).toBeLessThanOrEqual(1);
        last = p.k;
      }
      const end = landAt(time + LAND.squash + 1e-9, 0.4, dist);
      expect(end).toEqual({ k: 1, up: 0, squash: expect.any(Number), done: true });
      expect(end.squash).toBeCloseTo(0);
      expect(landAt(time / 2, 0.4, dist).done).toBe(false);
    }
    // een eind verderop gaat het boogje eerst nog even omhoog
    expect(landAt(landTime(4) * 0.3, 0.3, 4).up).toBeGreaterThan(0.3);
  });

  it('het wolkje wiebelt na een tik, heen en weer, en staat daarna weer recht', () => {
    expect(wiggle(-0.1)).toBe(0);
    expect(wiggle(0)).toBe(0);
    expect(wiggle(WIGGLE.time)).toBe(0);
    expect(wiggle(5)).toBe(0);
    const turns = Array.from({ length: 70 }, (_, i) => wiggle(i / 100));
    expect(Math.max(...turns)).toBeGreaterThan(5);
    expect(Math.min(...turns)).toBeLessThan(-5);
    for (const a of turns) expect(Math.abs(a)).toBeLessThanOrEqual(WIGGLE.deg);
  });

  it('schudt nee: het hoofdje draait beide kanten op, en daarna weer recht', () => {
    const turns = Array.from({ length: 130 }, (_, i) => nayTurn(i / 100));
    expect(Math.max(...turns)).toBeGreaterThan(0.3);
    expect(Math.min(...turns)).toBeLessThan(-0.3);
    expect(nayTurn(LAND.nay)).toBe(0);
    expect(nayTurn(-1)).toBe(0);
  });
});

describe('het verdwaalde kind: wat de gastvrouw zegt', () => {
  const tr = (strings: Record<string, string>): Tr => (key, vars) => fill(strings[key] ?? key, vars);

  it('noemt bij elke soort het dier: dat moet je horen, want de spelers kunnen nog niet lezen', () => {
    for (const [lang, strings] of [['nl', nl], ['en', en]] as const) {
      for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
        const line = say.lostTo(tr(strings), sp), text = tr(strings)(line.key, line.vars);
        expect(text, `${lang} ${sp}`).toContain(strings[`species.${sp}.the` as keyof typeof strings]);
        expect(line.who).toBe('host');
      }
    }
  });

  it('zegt niet meer dat je op het kind moet tikken, maar vertelt het verhaal', () => {
    expect(nl['say.lost']).not.toMatch(/tik/i);
    expect(en['say.lost']).not.toMatch(/tap/i);
    expect(say.lost().who).toBe('host');
  });

  it('elke nieuwe zin komt in de lijst voor het inspreken, en er staat geen gedachtestreepje in', () => {
    for (const strings of [nl, en]) {
      const texts = new Set(allLines(tr(strings)).map(l => l.text));
      for (const key of ['say.lost', 'say.lost.good', ...Array.from({ length: LOST_BAD }, (_, i) => `say.lost.bad.${i + 1}`)]) {
        const text = strings[key as keyof typeof strings];
        expect(text).toBeTruthy();
        expect(texts.has(text)).toBe(true);
        expect(text).not.toContain(DASH);
      }
      for (const sp of Object.keys(SPECIES) as SpeciesId[]) expect(texts.has(tr(strings)('say.lost.to', say.lostTo(tr(strings), sp).vars))).toBe(true);
    }
    // om en om een andere zin bij een verkeerde plek
    expect(say.lostBad(0).key).not.toBe(say.lostBad(1).key);
    expect(say.lostBad(LOST_BAD).key).toBe(say.lostBad(0).key);
  });

  it('houdt het inspreken bescheiden: alle nieuwe zinnen samen, Nederlands en Engels, onder de 8000 tekens', () => {
    let chars = 0;
    for (const strings of [nl, en]) {
      const t = tr(strings);
      for (const sp of Object.keys(SPECIES) as SpeciesId[]) chars += t('say.lost.to', say.lostTo(t, sp).vars).length;
      for (const key of ['say.lost', 'say.lost.good', ...Array.from({ length: LOST_BAD }, (_, i) => `say.lost.bad.${i + 1}`)]) chars += t(key).length;
    }
    expect(chars).toBeLessThan(8000);
  });
});

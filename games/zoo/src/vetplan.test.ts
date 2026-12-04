import { describe, expect, it } from 'vitest';
import en from './en.json';
import { ICON_IDS } from './icons';
import { VET_SAYS, allLines, fill, type Tr } from './lines';
import nl from './nl.json';
import { SPECIES } from './data';
import { CLAWED, FURRY, LEG_GAMES, NO_LEGS, NO_TEETH, VET, VET_GAMES, VISIT, breath, skipFor, castStrips, heartBeat, measured, near, onSpot, pickSpots, pickVisit, shotIn, sickAfter, thornOut, topOf, vitaminCount, warmUp, wipe, type VetGame } from './vetplan';

/** Een vast rijtje toevalsgetallen, zodat een test elke keer hetzelfde doet. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('een bezoek aan de dokter', () => {
  it('er zijn minstens vijf spelletjes, en een bezoek krijgt er twee of drie verschillende', () => {
    expect(VET_GAMES.length).toBeGreaterThanOrEqual(5);
    expect(new Set(VET_GAMES).size).toBe(VET_GAMES.length);
    const rnd = seeded(1);
    const sizes = new Set<number>(), seen = new Set<VetGame>();
    for (let i = 0; i < 300; i++) {
      const visit = pickVisit([], rnd);
      expect(visit.length).toBeGreaterThanOrEqual(VISIT[0]);
      expect(visit.length).toBeLessThanOrEqual(VISIT[1]);
      expect(new Set(visit).size).toBe(visit.length);
      for (const game of visit) expect(VET_GAMES).toContain(game);
      sizes.add(visit.length);
      for (const game of visit) seen.add(game);
    }
    // soms twee, soms drie; en elk spelletje komt aan de beurt
    expect([...sizes].sort()).toEqual([2, 3]);
    expect(seen.size).toBe(VET_GAMES.length);
  });

  it('elk bezoek is anders dan het vorige', () => {
    const rnd = seeded(2);
    let last: VetGame[] = [];
    for (let i = 0; i < 300; i++) {
      const visit = pickVisit(last, rnd);
      if (last.length) {
        // het begint met een ander spelletje, en met negen spelletjes zit er niets van de vorige keer bij
        expect(visit[0]).not.toBe(last[0]);
        for (const game of visit) expect(last).not.toContain(game);
      }
      last = visit;
    }
    // met maar twee spelletjes om uit te kiezen komen ze allebei, in een andere volgorde dan de vorige keer
    for (let i = 0; i < 20; i++) expect(pickVisit(['thermo', 'plaster'], rnd, ['thermo', 'plaster'])).toEqual(['plaster', 'thermo']);
    expect(pickVisit([], rnd, ['thermo'])).toEqual(['thermo']);
  });

  it('het dier krijgt per spelletje meer kleur en is aan het eind helemaal op kleur', () => {
    expect(sickAfter(0, 3)).toBe(1);
    expect(sickAfter(1, 3)).toBeCloseTo(2 / 3, 6);
    expect(sickAfter(3, 3)).toBe(0);
    expect(sickAfter(5, 3)).toBe(0);
    expect(sickAfter(0, 0)).toBe(1);
  });
});

describe('de spelletjes van de dokter', () => {
  it('de thermometer loopt vol door vast te houden, en zakt nooit terug', () => {
    let level = 0, seconds = 0;
    while (level < 1 && seconds < 10) {
      const next = warmUp(level, 0.05);
      expect(next).toBeGreaterThan(level);
      level = next;
      seconds += 0.05;
    }
    // vol na ongeveer VET.thermo.seconds tellen: kort genoeg voor een kleuter
    expect(seconds).toBeGreaterThan(VET.thermo.seconds - 0.1);
    expect(seconds).toBeLessThan(VET.thermo.seconds + 0.1);
    expect(VET.thermo.seconds).toBeLessThanOrEqual(3);
    expect(warmUp(1, 1)).toBe(1);
    // alleen tikken lukt ook, in hooguit tien tikjes
    expect(Math.ceil(1 / VET.thermo.tap)).toBeLessThanOrEqual(10);
  });

  it('het hart klinkt het hardst van dichtbij en is ver weg niet te horen', () => {
    expect(heartBeat(0)).toBe(1);
    expect(heartBeat(VET.stetho.near)).toBe(1);
    expect(heartBeat(VET.stetho.far)).toBe(0);
    expect(heartBeat(2)).toBe(0);
    let last = 1;
    for (let d = VET.stetho.near; d <= VET.stetho.far; d += 0.02) {
      const loud = heartBeat(d);
      expect(loud).toBeLessThanOrEqual(last);
      last = loud;
    }
    // de goede plek is ruim: een derde van het plaatje breed
    expect(VET.stetho.near * 2).toBeGreaterThanOrEqual(0.3);
    expect(VET.stetho.help).toBeLessThanOrEqual(8);
  });

  it('de doorn komt er alleen uit als je in zijn richting trekt', () => {
    expect(thornOut(VET.thorn.pull, 0, 1, 0)).toBe(1);
    expect(thornOut(VET.thorn.pull / 2, 0, 1, 0)).toBeCloseTo(0.5, 6);
    // duwen of opzij schuiven doet niets
    expect(thornOut(-0.3, 0, 1, 0)).toBe(0);
    expect(thornOut(0, 0.3, 1, 0)).toBe(0);
    // schuin trekken telt voor het stuk in de goede richting; de richting hoeft geen lengte één te hebben
    expect(thornOut(0.2, 0.2, 3, 3)).toBeCloseTo(Math.min(1, Math.hypot(0.2, 0.2) / VET.thorn.pull), 6);
    expect(thornOut(5, 5, 1, 1)).toBe(1);
    expect(VET.thorn.taps).toBeLessThanOrEqual(5);
  });

  it('vegen maakt een plekje stap voor stap schoon', () => {
    let dirt = 1, strokes = 0;
    while (dirt > 0 && strokes < 50) {
      const next = wipe(dirt, 0.05, VET.cotton.rub);
      expect(next).toBeLessThan(dirt);
      dirt = next;
      strokes++;
    }
    expect(dirt).toBe(0);
    expect(strokes).toBe(Math.ceil(VET.cotton.rub / 0.05));
    expect(wipe(0, 1, 1)).toBe(0);
    expect(wipe(1, 0, 1)).toBe(1);
    // het watje raakt een plekje ruim: een kleine vinger hoeft niet precies te mikken
    expect(VET.cotton.reach).toBeGreaterThanOrEqual(0.12);
    expect(VET.teeth.teeth % 2).toBe(0);
  });

  it('de plekken liggen op het dier, uit elkaar, en het zijn er altijd genoeg', () => {
    const rnd = seeded(3);
    // een rond dier
    const round = (x: number, y: number): boolean => Math.hypot(x - 0.5, y - 0.5) < 0.38;
    for (let i = 0; i < 50; i++) {
      const spots = pickSpots(round, 3, 0.3, rnd);
      expect(spots).toHaveLength(3);
      for (const p of spots) expect(Math.hypot(p.x - 0.5, p.y - 0.5)).toBeLessThan(0.38 - 0.06);
      for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) expect(Math.hypot(spots[a].x - spots[b].x, spots[a].y - spots[b].y)).toBeGreaterThanOrEqual(0.3 - 1e-9);
    }
    // een heel smal dier (een flamingo): de plekken liggen op het dier, al is het dan dichter bij elkaar
    const thin = (x: number, y: number): boolean => Math.abs(x - 0.5) < 0.09 && y > 0.1 && y < 0.9;
    for (let i = 0; i < 50; i++) {
      const spots = pickSpots(thin, 3, 0.3, rnd);
      expect(spots).toHaveLength(3);
      for (const p of spots) expect(thin(p.x, p.y)).toBe(true);
      expect(new Set(spots.map(p => `${p.x},${p.y}`)).size).toBe(3);
    }
    // geen dier te vinden (een leeg plaatje): toch drie plekken, rond het midden
    const none = pickSpots(() => false, 3, 0.3, rnd);
    expect(none).toHaveLength(3);
    for (const p of none) expect(Math.hypot(p.x - 0.5, p.y - 0.52)).toBeLessThan(0.2);
    expect(pickSpots(round, 1, 0, rnd)).toHaveLength(1);
  });
});

describe('de prik en het gips', () => {
  it('de spuit gaat alleen leeg op de plek, in een paar tellen of met een paar tikjes', () => {
    expect(onSpot(0)).toBe(true);
    expect(onSpot(VET.shot.reach)).toBe(true);
    expect(onSpot(VET.shot.reach + 0.01)).toBe(false);
    // de plek is groot genoeg voor een kleine vinger
    expect(VET.shot.reach * 2).toBeGreaterThanOrEqual(0.3);
    let level = 0, seconds = 0;
    while (level < 1 && seconds < 10) {
      const next = shotIn(level, 0.05);
      expect(next).toBeGreaterThan(level);
      level = next;
      seconds += 0.05;
    }
    expect(seconds).toBeGreaterThan(VET.shot.seconds - 0.1);
    expect(seconds).toBeLessThan(VET.shot.seconds + 0.1);
    expect(VET.shot.seconds).toBeLessThanOrEqual(3);
    expect(shotIn(0.98, 5)).toBe(1);
    expect(Math.ceil(1 / VET.shot.tap)).toBeLessThanOrEqual(6);
  });

  it('het gips komt in windingen om de poot, van boven naar beneden, en elke veeg raakt er minstens een', () => {
    const strips = castStrips();
    expect(strips).toHaveLength(VET.cast.strips);
    for (let i = 0; i < strips.length; i++) {
      expect(strips[i].x).toBe(0.5);
      expect(strips[i].y).toBeGreaterThan(0.1);
      expect(strips[i].y).toBeLessThan(0.9);
      if (i) {
        expect(strips[i].y).toBeGreaterThan(strips[i - 1].y);
        // geen gat tussen twee windingen waar het vegen niets doet
        expect(strips[i].y - strips[i - 1].y).toBeLessThanOrEqual(VET.cast.reach * 2);
      }
    }
    expect(castStrips(1)).toHaveLength(1);
    // een winding is er in een paar vegen
    expect(Math.ceil(VET.cast.rub / 0.1)).toBeLessThanOrEqual(4);
  });

  it('een dier zonder poten krijgt geen gips: dan komen er alleen andere spelletjes', () => {
    expect(LEG_GAMES).toContain('cast');
    const rnd = seeded(5), games = VET_GAMES.filter(g => !LEG_GAMES.includes(g));
    for (let i = 0; i < 200; i++) for (const game of pickVisit([], rnd, games)) expect(LEG_GAMES).not.toContain(game);
  });
});

describe('teksten en plaatjes van de dokter', () => {
  it('elk spelletje heeft een uitleg in beide talen, en de verzorger leest hem voor', () => {
    expect(VET_SAYS).toHaveLength(VET_GAMES.length);
    for (const table of [nl, en] as Record<string, string>[]) {
      for (const key of [...VET_SAYS, 'vet.title']) expect(table[key], key).toBeTruthy();
      const tr: Tr = (key, vars) => fill(table[key] ?? `?${key}?`, vars);
      const spoken = allLines(tr).filter(l => l.who === 'keeper').map(l => l.text);
      for (const key of VET_SAYS) expect(spoken).toContain(table[key]);
    }
  });

  it('de plaatjes van het gereedschap bestaan', () => {
    for (const id of ['thermo', 'plaster', 'stetho', 'tweezers', 'syrup', 'cotton', 'toothbrush', 'syringe', 'bandage', 'vet',
      'dropper', 'icepack', 'xray', 'pill', 'comb', 'clippers', 'lungs', 'vitamin', 'flea', 'ruler']) expect(ICON_IDS, id).toContain(id);
  });
});

describe('de nieuwe spelletjes van de dokter (december 2026)', () => {
  it('er zijn er negentien, en nagels knippen krijgt een dier zonder poten niet', () => {
    expect(VET_GAMES).toHaveLength(19);
    for (const game of ['drops', 'ice', 'xray', 'pill', 'brush', 'nails', 'breathe', 'vitamins', 'fleas', 'measure'] as VetGame[]) expect(VET_GAMES).toContain(game);
    expect(LEG_GAMES).toEqual(['cast', 'nails']);
  });

  it('diep ademhalen: de bel begint klein, is halverwege groot, en is dan groot genoeg om te tikken', () => {
    expect(breath(0)).toBeCloseTo(0, 6);
    expect(breath(VET.breathe.period / 2)).toBeCloseTo(1, 6);
    expect(breath(VET.breathe.period)).toBeCloseTo(0, 6);
    expect(breath(VET.breathe.period / 2)).toBeGreaterThanOrEqual(VET.breathe.big);
    // een groot deel van elke adem is groot genoeg: ook een klein kind tikt er makkelijk op
    let big = 0;
    for (let i = 0; i < 100; i++) if (breath((i / 100) * VET.breathe.period) >= VET.breathe.big) big++;
    expect(big).toBeGreaterThanOrEqual(30);
  });

  it('vitamientjes: het zijn er tussen twee en vier, en er liggen altijd genoeg snoepjes klaar', () => {
    const rnd = seeded(5), seen = new Set<number>();
    for (let i = 0; i < 200; i++) {
      const n = vitaminCount(rnd);
      expect(n).toBeGreaterThanOrEqual(VET.vitamins.min);
      expect(n).toBeLessThanOrEqual(VET.vitamins.max);
      seen.add(n);
    }
    expect([...seen].sort()).toEqual([2, 3, 4]);
    expect(VET.vitamins.gummies).toBeGreaterThan(VET.vitamins.max);
  });

  it('meten: het meetlint gaat alleen omhoog vanaf het begin, en is klaar bij de bovenkant', () => {
    expect(measured(0.9, 0.2, 0.9)).toBe(0);
    expect(measured(0.9, 0.2, 0.55)).toBeCloseTo(0.5, 6);
    expect(measured(0.9, 0.2, 0.2)).toBe(1);
    expect(measured(0.9, 0.2, 0.05)).toBe(1);
    expect(measured(0.9, 0.2, 0.99)).toBe(0);
  });

  it('de bovenkant van het dier: de hoogste plek waar dier zit', () => {
    const round = (x: number, y: number): boolean => Math.hypot(x - 0.5, y - 0.6) < 0.3;
    expect(topOf(round)).toBeGreaterThan(0.28);
    expect(topOf(round)).toBeLessThan(0.34);
    expect(topOf(() => false)).toBe(0.2);
  });

  it('dichtbij genoeg is binnen het bereik', () => {
    expect(near(0.1, VET.ice.reach)).toBe(true);
    expect(near(0.5, VET.ice.reach)).toBe(false);
  });
});

describe('elk spelletje past bij het dier', () => {
  it('de lijstjes noemen alleen echte diersoorten', () => {
    for (const sp of [...NO_TEETH, ...FURRY, ...CLAWED, ...NO_LEGS]) expect(Object.keys(SPECIES), sp).toContain(sp);
  });

  it('een papegaai poetst geen tanden, een olifant wordt niet gekamd, een koe krijgt geen nagels geknipt', () => {
    expect(skipFor('parrot')).toEqual(expect.arrayContaining(['teeth', 'brush', 'fleas', 'nails']));
    expect(skipFor('parrot')).not.toContain('cast');
    expect(skipFor('elephant')).toEqual(expect.arrayContaining(['brush', 'fleas', 'nails']));
    expect(skipFor('elephant')).not.toContain('teeth');
    expect(skipFor('cow')).toContain('nails');
    expect(skipFor('cow')).not.toContain('brush');
    expect(skipFor('dolphin')).toEqual(expect.arrayContaining(['cast', 'nails', 'brush', 'fleas']));
    expect(skipFor('dolphin')).not.toContain('teeth');
    expect(skipFor('lion')).toEqual([]);
  });

  it('een dier zonder poten krijgt nooit iets met een poot, en elk dier houdt genoeg spelletjes over', () => {
    for (const sp of Object.keys(SPECIES)) {
      const skip = skipFor(sp);
      if (NO_LEGS.includes(sp)) for (const game of LEG_GAMES) expect(skip, sp).toContain(game);
      expect(VET_GAMES.filter(g => !skip.includes(g)).length, sp).toBeGreaterThanOrEqual(12);
    }
  });
});

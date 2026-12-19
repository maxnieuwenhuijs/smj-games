import { describe, expect, it } from 'vitest';
import en from './en.json';
import { ICON_IDS } from './icons';
import { VET_SAYS, VITAMIN_SAYS, allLines, fill, type Tr } from './lines';
import nl from './nl.json';
import { SPECIES } from './data';
import { CLAWED, FURRY, LEG_GAMES, NO_LEGS, NO_TEETH, VET, VET_GAMES, VISIT, breath, skipFor, castStrips, heartBeat, measured, near, pulled, boundsOf, onSpot, pickSpots, pickVisit, shotIn, sickAfter, thornOut, topOf, vitaminCount, warmUp, wipe, type VetGame } from './vetplan';
import { GUMMY_COLORS, LOOK_ALIKE, SAY_COLORS, VITAMIN_KINDS, makeVitamins, pickVitaminKind, vitaminColors, vitaminFits, vitaminSay, type GummyColor, type VitaminKind, type VitaminPlan } from './vetplan';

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

  it('meten in de lengte: alleen naar rechts telt, en het lint is af aan het eind', () => {
    expect(pulled(0.2, 0.6, 0.2)).toBe(0);
    expect(pulled(0.2, 0.6, 0.5)).toBeCloseTo(0.5, 6);
    expect(pulled(0.2, 0.6, 0.8)).toBe(1);
    expect(pulled(0.2, 0.6, 0.95)).toBe(1);
    expect(pulled(0.2, 0.6, 0.1)).toBe(0);
  });

  it('waar het hele dier op het plaatje zit: boven, onder, links en rechts', () => {
    // een lang, laag dier: van 0,1 tot 0,9 breed en van 0,4 tot 0,8 hoog
    const b = boundsOf((x, y) => x > 0.1 && x < 0.9 && y > 0.4 && y < 0.8);
    expect(b.left).toBeCloseTo(0.12, 2);
    expect(b.right).toBeCloseTo(0.88, 2);
    expect(b.top).toBeCloseTo(0.42, 2);
    expect(b.bottom).toBeCloseTo(0.78, 2);
    expect(boundsOf(() => false)).toEqual({ top: 0.2, bottom: 0.85, left: 0.2, right: 0.8 });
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

describe('vitamientjes: tellen, een kleur of allebei (6 december 2026)', () => {
  /** Hoe vaak elke kleur bij de snoepjes ligt. */
  const tally = (gummies: readonly GummyColor[]): Map<GummyColor, number> => {
    const n = new Map<GummyColor, number>();
    for (const c of gummies) n.set(c, (n.get(c) ?? 0) + 1);
    return n;
  };
  /** Liggen er twee kleuren samen die op elkaar lijken (zie LOOK_ALIKE)? */
  const lookAlike = (colors: Iterable<GummyColor>): boolean => {
    const set = new Set(colors);
    return LOOK_ALIKE.some(([a, b]) => set.has(a) && set.has(b));
  };
  /** Door elkaar, met een vast rijtje toevalsgetallen. */
  const mixed = <T>(list: readonly T[], rnd: () => number): T[] => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  it('er zijn drie soorten; elke keer een, op goed geluk, maar nooit twee keer achter elkaar dezelfde', () => {
    expect(VITAMIN_KINDS).toEqual(['count', 'color', 'both']);
    const rnd = seeded(11), seen = new Set<VitaminKind>();
    let last: VitaminKind | undefined;
    for (let i = 0; i < 300; i++) {
      const kind = pickVitaminKind(last, rnd);
      expect(VITAMIN_KINDS).toContain(kind);
      expect(kind).not.toBe(last);
      seen.add(kind);
      last = kind;
    }
    expect(seen.size).toBe(3);
    // zonder vorige keer kan het elke soort zijn
    expect(new Set(Array.from({ length: 60 }, () => pickVitaminKind(undefined, rnd))).size).toBe(3);
  });

  it('tellen: zes snoepjes in zes verschillende kleuren, er moeten er twee tot vier in, en elke kleur is goed', () => {
    const rnd = seeded(12), wants = new Set<number>();
    for (let i = 0; i < 200; i++) {
      const plan = makeVitamins('count', rnd);
      expect(plan.kind).toBe('count');
      expect(plan.color).toBeNull();
      expect(plan.gummies).toHaveLength(VET.vitamins.gummies);
      expect(new Set(plan.gummies).size).toBe(VET.vitamins.gummies);
      for (const c of plan.gummies) expect(Object.keys(GUMMY_COLORS)).toContain(c);
      expect(plan.want).toBeGreaterThanOrEqual(VET.vitamins.min);
      expect(plan.want).toBeLessThanOrEqual(VET.vitamins.max);
      for (const c of plan.gummies) expect(vitaminFits(plan, c, 0)).toBe(true);
      wants.add(plan.want);
    }
    expect([...wants].sort()).toEqual([2, 3, 4]);
  });

  it('een kleur: drie kleuren door elkaar, de goede twee tot vier keer, en die moeten er allemaal in', () => {
    const rnd = seeded(13), wants = new Set<number>(), asked = new Set<GummyColor>();
    for (let i = 0; i < 400; i++) {
      const plan = makeVitamins('color', rnd);
      const count = tally(plan.gummies);
      expect(plan.gummies).toHaveLength(VET.vitamins.gummies);
      expect(count.size).toBe(VET.vitamins.colors);
      expect(SAY_COLORS).toContain(plan.color);
      for (const c of count.keys()) expect(SAY_COLORS).toContain(c);
      // er moeten er zoveel in als er van de goede kleur liggen: allemaal
      expect(plan.want).toBe(count.get(plan.color!));
      expect(plan.want).toBeGreaterThanOrEqual(2);
      expect(plan.want).toBeLessThanOrEqual(4);
      // van elke andere kleur ligt er minstens één, en nooit twee kleuren die op elkaar lijken
      for (const [c, n] of count) expect(n, c).toBeGreaterThanOrEqual(1);
      expect(lookAlike(count.keys())).toBe(false);
      wants.add(plan.want);
      asked.add(plan.color!);
    }
    expect([...wants].sort()).toEqual([2, 3, 4]);
    // de dokter vraagt om elke kleur
    expect([...asked].sort()).toEqual([...SAY_COLORS].sort());
  });

  it('allebei: twee of drie van de goede kleur, daar liggen er meer van dan nodig, en andere kleuren erbij', () => {
    const rnd = seeded(14), wants = new Set<number>(), spare = new Set<number>();
    for (let i = 0; i < 400; i++) {
      const plan = makeVitamins('both', rnd);
      const count = tally(plan.gummies), right = count.get(plan.color!) ?? 0;
      expect(plan.gummies).toHaveLength(VET.vitamins.gummies);
      expect(count.size).toBe(VET.vitamins.colors);
      expect(SAY_COLORS).toContain(plan.color);
      expect(plan.want).toBeGreaterThanOrEqual(2);
      expect(plan.want).toBeLessThanOrEqual(3);
      // één of twee meer van de goede kleur dan nodig, en toch van elke andere kleur minstens één
      expect(right).toBeGreaterThan(plan.want);
      expect(right - plan.want).toBeLessThanOrEqual(VET.vitamins.extra);
      for (const [c, n] of count) expect(n, c).toBeGreaterThanOrEqual(1);
      expect(lookAlike(count.keys())).toBe(false);
      wants.add(plan.want);
      spare.add(right - plan.want);
    }
    expect([...wants].sort()).toEqual([2, 3]);
    expect([...spare].sort()).toEqual([1, 2]);
  });

  it('een tik is goed bij elke kleur (tellen) of alleen bij de goede kleur, en te veel kan nooit', () => {
    const count: VitaminPlan = { kind: 'count', want: 2, color: null, gummies: ['pink', 'green', 'orange', 'blue', 'purple', 'yellow'] };
    expect(vitaminFits(count, 'pink', 0)).toBe(true);
    expect(vitaminFits(count, 'orange', 1)).toBe(true);
    expect(vitaminFits(count, 'blue', 2)).toBe(false);
    const color: VitaminPlan = { kind: 'color', want: 3, color: 'red', gummies: ['red', 'yellow', 'red', 'blue', 'red', 'yellow'] };
    expect(vitaminFits(color, 'red', 0)).toBe(true);
    expect(vitaminFits(color, 'red', 2)).toBe(true);
    expect(vitaminFits(color, 'yellow', 0)).toBe(false);
    expect(vitaminFits(color, 'blue', 1)).toBe(false);
    expect(vitaminFits(color, 'red', 3)).toBe(false);
    const both: VitaminPlan = { kind: 'both', want: 2, color: 'yellow', gummies: ['yellow', 'green', 'yellow', 'yellow', 'blue', 'green'] };
    expect(vitaminFits(both, 'yellow', 1)).toBe(true);
    expect(vitaminFits(both, 'green', 1)).toBe(false);
    // er zijn er genoeg: een derde gele past er niet meer bij
    expect(vitaminFits(both, 'yellow', 2)).toBe(false);
  });

  it('uitgespeeld: wie alle snoepjes aantikt, in welke volgorde ook, geeft er precies genoeg', () => {
    const rnd = seeded(15);
    for (const kind of VITAMIN_KINDS)
      for (let i = 0; i < 150; i++) {
        const plan = makeVitamins(kind, rnd);
        let given = 0;
        const taken: GummyColor[] = [];
        for (const c of mixed(plan.gummies, rnd))
          if (vitaminFits(plan, c, given)) {
            given++;
            taken.push(c);
          }
        expect(given, kind).toBe(plan.want);
        // met een kleur gaan er alleen snoepjes van die kleur in
        if (plan.color) for (const c of taken) expect(c).toBe(plan.color);
      }
  });

  it('de kleuren die samen liggen lijken niet op elkaar, en om oranje of roze vraagt de dokter nooit', () => {
    const rnd = seeded(16), first = new Set<GummyColor>();
    for (let i = 0; i < 300; i++) {
      const colors = vitaminColors(rnd);
      expect(colors).toHaveLength(VET.vitamins.colors);
      expect(new Set(colors).size).toBe(colors.length);
      expect(lookAlike(colors)).toBe(false);
      first.add(colors[0]);
    }
    expect([...first].sort()).toEqual([...SAY_COLORS].sort());
    // oranje lijkt op geel en rood, roze op paars en rood; rood en groen, en blauw en paars, liggen nooit samen
    expect(SAY_COLORS).not.toContain('orange');
    expect(SAY_COLORS).not.toContain('pink');
    expect(LOOK_ALIKE).toEqual(expect.arrayContaining([['red', 'green'], ['blue', 'purple']]));
  });

  it('de uitleg zegt de kleur, en bij allebei ook hoeveel; de verzorger leest hem voor', () => {
    expect(vitaminSay('count')).toBe('vet.vitamins.how');
    expect(vitaminSay('color', 'red')).toBe('vet.vitamins.red');
    expect(vitaminSay('both', 'yellow', 3)).toBe('vet.vitamins.yellow.3');
    // elke keer dat het spel vitamientjes maakt, is er een uitleg die ingesproken wordt
    const rnd = seeded(17);
    for (const kind of VITAMIN_KINDS)
      for (let i = 0; i < 100; i++) {
        const plan = makeVitamins(kind, rnd);
        expect([...VET_SAYS, ...VITAMIN_SAYS]).toContain(vitaminSay(plan.kind, plan.color, plan.want));
      }
    expect(VITAMIN_SAYS).toHaveLength(SAY_COLORS.length * 3);
    // de kleur (en het aantal) moet je horen: een kind dat niet kan lezen, weet dan toch welke
    const words: Record<string, { color: Record<string, string>; n: Record<number, string> }> = {
      nl: { color: { red: 'rode', yellow: 'gele', blue: 'blauwe', green: 'groene', purple: 'paarse' }, n: { 2: 'twee', 3: 'drie' } },
      en: { color: { red: 'red', yellow: 'yellow', blue: 'blue', green: 'green', purple: 'purple' }, n: { 2: 'two', 3: 'three' } },
    };
    for (const [lang, table] of [['nl', nl], ['en', en]] as [string, Record<string, string>][]) {
      const w = words[lang];
      for (const color of SAY_COLORS) {
        expect(table[vitaminSay('color', color)], `${lang} ${color}`).toContain(w.color[color]);
        for (const n of [2, 3]) expect(table[vitaminSay('both', color, n)], `${lang} ${color} ${n}`).toContain(`${w.n[n]} ${w.color[color]}`);
      }
      const tr: Tr = (key, vars) => fill(table[key] ?? `?${key}?`, vars);
      const spoken = allLines(tr).filter(l => l.who === 'keeper').map(l => l.text);
      for (const key of VITAMIN_SAYS) expect(spoken, key).toContain(table[key]);
    }
  });

  it('de nieuwe ingesproken zinnen zijn bescheiden: Nederlands en Engels samen minder dan 5000 tekens', () => {
    let chars = 0;
    for (const table of [nl, en] as Record<string, string>[])
      for (const key of VITAMIN_SAYS) {
        expect(table[key], key).toBeTruthy();
        // geen lang streepje
        expect(table[key]).not.toContain(String.fromCharCode(0x2014));
        chars += table[key].length;
      }
    expect(chars).toBeLessThan(5000);
  });
});

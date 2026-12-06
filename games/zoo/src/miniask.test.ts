import { describe, expect, it } from 'vitest';
import { CLIMATE, FOODS, SPECIES, type SpeciesId } from './data';
import en from './en.json';
import { EVENT_SAYS, MINI_SAYS } from './lines';
import { VARY, stepFor, wordLength } from './miniask';
import {
  COUNT_MAX, EAT_CLEAR, MEMORY, MORE_GRID, MORE_MAX, PATTERNS, SHADOW_CLEAR, SOUND_CLEAR, answersNear, askPool, bedChoices, dealPairs, eatChoices, freshOf, makeCount,
  makeMore, makeOdd, makePattern, makeSum, memoryClean, memoryPairs, pickOther, pickSetup, scatter, shadowChoices, soundChoices, sumKey, unseen,
  BINS, CLIMATE_CLEAR, CLIMATE_COUNT, PAY, SCOOPS, SORT_COUNT, TANK, TICKETS, TICKET_ROW, TOPPINGS, WASTE, coinFits, makeClimate, makePay, makeScoops, makeTank, makeTickets, makeWaste, purseFor, queuePer, scrub,
  BEADS, PATTERN_LEN, beadColors, countLook, makeFewest, moreLook, oddLook, orderNumbers, patternLook, ring, tidy, turnAround,
} from './miniask';
import { bedSpots, choiceCount, climatePick, eaterChoices, sortBins, tankJob, turnPlan, wastePick } from './miniask';
import nl from './nl.json';

/** Een vast rijtje toevalsgetallen, zodat een test elke keer hetzelfde doet. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('sommen en tellen', () => {
  it('een som blijft onder de tien en klopt', () => {
    const rnd = seeded(1);
    let plus = 0, minus = 0;
    for (let i = 0; i < 500; i++) {
      const q = makeSum(rnd);
      expect(q.a).toBeGreaterThanOrEqual(1);
      expect(q.b).toBeGreaterThanOrEqual(1);
      expect(q.answer).toBe(q.minus ? q.a - q.b : q.a + q.b);
      expect(q.answer).toBeGreaterThanOrEqual(q.minus ? 0 : 2);
      expect(q.answer).toBeLessThanOrEqual(COUNT_MAX);
      expect(q.a).toBeLessThanOrEqual(COUNT_MAX);
      if (q.minus) minus++;
      else plus++;
    }
    // meer plus dan min, maar allebei komen voor
    expect(plus).toBeGreaterThan(minus);
    expect(minus).toBeGreaterThan(100);
  });

  it('dezelfde som komt niet twee keer achter elkaar', () => {
    const rnd = seeded(2), seen = new Set<string>();
    const keys = Array.from({ length: 6 }, () => sumKey(unseen(() => makeSum(rnd), sumKey, seen)));
    expect(new Set(keys).size).toBe(6);
  });

  it('drie antwoorden: het goede en twee vlak ernaast, nooit buiten de grenzen', () => {
    const rnd = seeded(3);
    for (let answer = 0; answer <= COUNT_MAX; answer++)
      for (let i = 0; i < 20; i++) {
        const options = answersNear(answer, 0, COUNT_MAX, rnd);
        expect(options).toHaveLength(3);
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(answer);
        for (const n of options) {
          expect(n).toBeGreaterThanOrEqual(0);
          expect(n).toBeLessThanOrEqual(COUNT_MAX);
          expect(Math.abs(n - answer)).toBeLessThanOrEqual(2);
        }
      }
    // tellen begint bij één: nul dingen kun je niet tellen
    for (let i = 0; i < 20; i++) expect(Math.min(...answersNear(1, 1, COUNT_MAX, rnd))).toBe(1);
  });

  it('tellen begint klein en wordt per vraag groter, tot hooguit negen', () => {
    const rnd = seeded(4);
    for (let i = 0; i < 100; i++) {
      expect(makeCount(0, rnd)).toBeGreaterThanOrEqual(1);
      expect(makeCount(0, rnd)).toBeLessThanOrEqual(4);
      expect(makeCount(1, rnd)).toBeGreaterThanOrEqual(3);
      expect(makeCount(1, rnd)).toBeLessThanOrEqual(6);
      for (const round of [2, 3, 9]) {
        expect(makeCount(round, rnd)).toBeGreaterThanOrEqual(5);
        expect(makeCount(round, rnd)).toBeLessThanOrEqual(COUNT_MAX);
      }
    }
  });

  it('de dingen in een vak liggen binnen het vak en raken elkaar niet', () => {
    const rnd = seeded(5);
    for (let n = 1; n <= 12; n++)
      for (let i = 0; i < 20; i++) {
        const { cols, rows, spots } = scatter(n, rnd);
        expect(spots).toHaveLength(n);
        expect(cols * rows).toBeGreaterThanOrEqual(n);
        for (const p of spots) {
          // een ding is vier vijfde hokje groot: het hele ding blijft binnen het vak
          expect(p.x * cols).toBeGreaterThanOrEqual(0.4);
          expect(p.x * cols).toBeLessThanOrEqual(cols - 0.4);
          expect(p.y * rows).toBeGreaterThanOrEqual(0.4);
          expect(p.y * rows).toBeLessThanOrEqual(rows - 0.4);
        }
        for (let a = 0; a < n; a++)
          for (let b = a + 1; b < n; b++) {
            const dx = Math.abs(spots[a].x - spots[b].x) * cols, dy = Math.abs(spots[a].y - spots[b].y) * rows;
            expect(Math.max(dx, dy)).toBeGreaterThanOrEqual(0.8 - 1e-9);
          }
      }
    // met een vast rooster (waar zijn de meeste) is elk groepje even groot getekend
    expect(scatter(3, rnd, MORE_GRID)).toMatchObject(MORE_GRID);
    expect(MORE_GRID.cols * MORE_GRID.rows).toBeGreaterThanOrEqual(MORE_MAX);
  });

  it('waar zijn de meeste: er is precies één grootste groepje, met genoeg verschil', () => {
    const rnd = seeded(6);
    for (const groups of [2, 3])
      for (const gap of [1, 2])
        for (let i = 0; i < 200; i++) {
          const counts = makeMore(groups, gap, rnd);
          expect(counts).toHaveLength(groups);
          expect(new Set(counts).size).toBe(groups);
          const sorted = [...counts].sort((a, b) => b - a);
          expect(sorted[0]).toBeLessThanOrEqual(MORE_MAX);
          expect(sorted[groups - 1]).toBeGreaterThanOrEqual(1);
          expect(sorted[0] - sorted[1]).toBeGreaterThanOrEqual(gap);
        }
  });

  it('waar zijn de minste: er is precies één kleinste groepje, met genoeg verschil', () => {
    const rnd = seeded(21);
    for (const groups of [2, 3])
      for (const gap of [1, 2])
        for (let i = 0; i < 200; i++) {
          const counts = makeFewest(groups, gap, rnd);
          expect(counts).toHaveLength(groups);
          expect(new Set(counts).size).toBe(groups);
          const sorted = [...counts].sort((a, b) => a - b);
          expect(sorted[0]).toBeGreaterThanOrEqual(1);
          expect(sorted[groups - 1]).toBeLessThanOrEqual(MORE_MAX);
          expect(sorted[1] - sorted[0]).toBeGreaterThanOrEqual(gap);
        }
  });

  it('andersom: de eerste en een heel makkelijke vraag nooit, daarna allebei, maar nooit drie keer hetzelfde achter elkaar', () => {
    const rnd = seeded(22);
    expect(turnAround([], 3, rnd)).toBe(false);
    expect(turnAround([false, true], 0, rnd)).toBe(false);
    let turned = 0;
    for (let run = 0; run < 200; run++) {
      const before: boolean[] = [];
      for (let round = 0; round < 6; round++) before.push(turnAround(before, 1 + (round % 2), rnd));
      expect(before[0]).toBe(false);
      for (let i = 2; i < before.length; i++) expect(before[i] === before[i - 1] && before[i] === before[i - 2]).toBe(false);
      turned += before.filter(Boolean).length;
    }
    // ongeveer de helft gaat andersom
    expect(turned).toBeGreaterThan(400);
    expect(turned).toBeLessThan(800);
  });

  it('tellen: elke vraag liggen de dingen anders, en de eerste vraag netjes', () => {
    const rnd = seeded(23);
    const all = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < 300; i++) {
      const step = i % 3;
      const look = countLook(step, last, rnd);
      if (step === 0) expect(['line', 'frame']).toContain(look);
      expect(look).not.toBe(last);
      all.add(look);
      last = look;
    }
    expect([...all].sort()).toEqual(['field', 'frame', 'line', 'ring']);
    expect(tidy(7, 5, 2)).toHaveLength(7);
    expect(tidy(7, 5, 2)[5]).toEqual({ x: 0.1, y: 0.75 });
  });

  it('een kring: de buren raken elkaar niet en niemand ligt over de rand van het bord', () => {
    const rnd = seeded(24);
    for (let n = 1; n <= COUNT_MAX; n++)
      for (let i = 0; i < 20; i++) {
        const { cols, rows, spots } = ring(n, rnd);
        expect(cols).toBe(rows);
        expect(spots).toHaveLength(n);
        for (const p of spots) {
          // een ding is vier vijfde hokje groot; het bord heeft een rand van een vijfde hokje
          const d = Math.hypot(p.x - 0.5, p.y - 0.5) * cols;
          expect(d + 0.4).toBeLessThanOrEqual(cols / 2 - 0.2);
        }
        for (let a = 0; a < n; a++)
          for (let b = a + 1; b < n; b++) expect(Math.hypot(spots[a].x - spots[b].x, spots[a].y - spots[b].y) * cols).toBeGreaterThanOrEqual(1);
      }
  });

  it('waar zijn de meeste: eerst netjes op een rij, later ook los, en vakjes alleen als ze passen', () => {
    const rnd = seeded(25);
    const all = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < 300; i++) {
      const step = i % 3, boxes = i % 4 !== 0;
      const look = moreLook(step, boxes, last, rnd);
      if (step === 0) expect(look).toBe('line');
      // anders dan de vorige, als er wat te kiezen valt (drie groepjes op een smal scherm: altijd los op een rij)
      else if (boxes || step === 1) expect(look).not.toBe(last);
      if (!boxes) expect(look).not.toBe('box');
      all.add(look);
      last = look;
    }
    expect([...all].sort()).toEqual(['box', 'line', 'strip']);
  });

  it('volgorde: eerst drie kleine getallen, later vier tot negen, nooit twee keer hetzelfde', () => {
    const rnd = seeded(26);
    for (let i = 0; i < 200; i++)
      for (const [step, count, hi] of [[0, 3, 5], [1, 3, 7], [2, 4, COUNT_MAX], [4, 4, COUNT_MAX]]) {
        const numbers = orderNumbers(step, rnd);
        expect(numbers).toHaveLength(count);
        expect(new Set(numbers).size).toBe(count);
        for (const n of numbers) {
          expect(n).toBeGreaterThanOrEqual(1);
          expect(n).toBeLessThanOrEqual(hi);
        }
      }
  });
});

describe('rijtje, wat hoort er niet bij en memory', () => {
  it('het rijtje herhaalt zich en het antwoord is het volgende plaatje', () => {
    const rnd = seeded(7);
    // de eerste vraag is om en om
    for (let i = 0; i < 20; i++) {
      const q = makePattern(0, rnd);
      expect(q.shown.every((k, at) => k === at % 2)).toBe(true);
      expect(q.answer).toBe(q.shown.length % 2);
    }
    const units = new Set<string>(), lengths = new Set<number>();
    for (const max of [6, 7])
      for (let i = 0; i < 300; i++) {
        const q = makePattern(1 + (i % 3), rnd, max);
        const n = q.shown.length;
        expect(n).toBeGreaterThanOrEqual(PATTERN_LEN.min);
        expect(n).toBeLessThanOrEqual(max);
        lengths.add(n);
        const unit = PATTERNS.slice(1).find(u => q.shown.every((k, at) => k === u[at % u.length]) && q.answer === u[n % u.length]);
        expect(unit, q.shown.join('')).toBeTruthy();
        units.add(unit!.join(''));
        // het stukje dat herhaalt, is minstens anderhalve keer te zien, en elk plaatje van het antwoord staat er al in
        expect(n * 2).toBeGreaterThanOrEqual(unit!.length * 3);
        expect(q.shown).toContain(q.answer);
      }
    // na de eerste vraag komen alle langere rijtjes voor, en niet altijd even lang
    expect([...units].sort()).toEqual(PATTERNS.slice(1).map(u => u.join('')).sort());
    expect(lengths.size).toBeGreaterThanOrEqual(3);
  });

  it('een rijtje wordt steeds anders gelegd: plaatjes, kralen of maten', () => {
    const rnd = seeded(31);
    const all = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < 200; i++) {
      const step = i % 3;
      const look = patternLook(step, last, rnd);
      if (step === 0) expect(look).not.toBe('sizes');
      // nooit twee keer achter elkaar hetzelfde
      expect(look).not.toBe(last);
      all.add(look);
      last = look;
    }
    expect([...all].sort()).toEqual(['beads', 'pics', 'sizes']);
    for (let i = 0; i < 100; i++) {
      const colors = beadColors(rnd).map(k => BEADS[k].id as string);
      expect(new Set(colors).size).toBe(3);
      expect(colors.includes('red') && colors.includes('green')).toBe(false);
    }
  });

  it('wat hoort er niet bij: eerst makkelijk (hetzelfde of een andere kleur), later ook op zijn kop of uit een andere groep', () => {
    const rnd = seeded(32);
    const all = new Set<string>();
    let last: string | undefined;
    for (let i = 0; i < 300; i++) {
      const step = i % 3;
      const look = oddLook(step, last, rnd);
      if (step === 0) expect(['same', 'colour']).toContain(look);
      if (step >= 2) expect(['turn', 'family']).toContain(look);
      expect(look).not.toBe(last);
      all.add(look);
      last = look;
    }
    expect([...all].sort()).toEqual(['colour', 'family', 'same', 'turn']);
  });

  it('wat hoort er niet bij: drie uit één groep en één uit een heel andere familie', () => {
    const rnd = seeded(8);
    const families = [[['appel', 'peer', 'banaan', 'kers'], ['melk', 'sap', 'thee']], [['hoed', 'pet', 'muts']], [['bal']]];
    const familyOf = (item: string): number => families.findIndex(f => f.flat().includes(item));
    for (let i = 0; i < 300; i++) {
      const same = i % 2 === 0;
      const q = makeOdd(families, same, rnd)!;
      expect(q.items).toHaveLength(4);
      const three = q.items.filter((_, at) => at !== q.odd);
      // de drie komen uit dezelfde groep (eten of drinken, niet door elkaar)
      const group = families.flat().find(g => g.includes(three[0]))!;
      for (const item of three) expect(group).toContain(item);
      expect(new Set(three).size).toBe(same ? 1 : 3);
      expect(familyOf(q.items[q.odd])).not.toBe(familyOf(three[0]));
    }
    // een groep van één kan alleen als de drie hetzelfde plaatje mogen zijn
    expect(makeOdd([[['bal']], [['hoed']]], false, rnd)).toBeNull();
    expect(makeOdd([[['bal']], [['hoed']]], true, rnd)).not.toBeNull();
    expect(makeOdd([[['appel', 'peer', 'kers']]], false, rnd)).toBeNull();
  });

  it('memory: elk plaatje ligt er twee keer, en missen hoort erbij', () => {
    const rnd = seeded(9);
    expect(MEMORY.pairs.map((_, i) => memoryPairs(i))).toEqual(MEMORY.pairs);
    expect(memoryPairs(99)).toBe(MEMORY.pairs[MEMORY.pairs.length - 1]);
    for (const pairs of MEMORY.pairs) {
      const deal = dealPairs(pairs, rnd);
      expect(deal).toHaveLength(pairs * 2);
      for (let v = 0; v < pairs; v++) expect(deal.filter(x => x === v)).toHaveLength(2);
      // twee keer zoveel missers als er paren zijn telt nog als in één keer goed; daarna niet meer
      expect(memoryClean(0, pairs)).toBe(true);
      expect(memoryClean(pairs * MEMORY.grace, pairs)).toBe(true);
      expect(memoryClean(pairs * MEMORY.grace + 1, pairs)).toBe(false);
    }
  });
});

describe('vragen over dieren', () => {
  const all = Object.keys(SPECIES) as SpeciesId[];

  it('de lijstjes noemen alleen dieren die bestaan', () => {
    for (const list of [EAT_CLEAR, SOUND_CLEAR, SHADOW_CLEAR]) {
      expect(new Set(list).size).toBe(list.length);
      for (const sp of list) expect(all, sp).toContain(sp);
      expect(list.length).toBeGreaterThanOrEqual(12);
    }
  });

  it('de dieren van een vraag komen het liefst uit je eigen park', () => {
    const rnd = seeded(10);
    const pool = askPool(['lion', 'cow', 'gorilla', 'lion'], EAT_CLEAR, 5, rnd);
    // de gorilla staat niet in het lijstje van wat een kind weet; de leeuw en de koe wel, en die staan vooraan
    expect(pool.slice(0, 2)).toEqual(['lion', 'cow']);
    expect(pool).toHaveLength(5);
    expect(new Set(pool).size).toBe(5);
    for (const sp of pool) expect(EAT_CLEAR).toContain(sp);
    // genoeg eigen dieren: dan komt er niets bij
    expect(askPool(['lion', 'cow', 'pig'], EAT_CLEAR, 2, rnd)).toEqual(['lion', 'cow', 'pig']);
    expect(askPool([], EAT_CLEAR, 3, rnd)).toHaveLength(3);
  });

  it('wat eet dit dier: het goede voer staat erbij, en de andere twee lijken er niet op', () => {
    const rnd = seeded(11);
    const plants = ['hay', 'grain', 'leaves', 'bamboo', 'fern', 'veg', 'fruit'];
    for (const sp of EAT_CLEAR)
      for (let i = 0; i < 20; i++) {
        const options = eatChoices(sp, rnd), right = SPECIES[sp].food;
        expect(options).toHaveLength(3);
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(right);
        for (const food of options) expect(FOODS).toContain(food);
        const wrong = options.filter(f => f !== right);
        // een vleeseter of viseter kiest nooit tussen vlees en vis; een planteneter nooit tussen hooi en blaadjes
        if (right === 'meat' || right === 'fish') for (const f of wrong) expect(plants).toContain(f);
        if (right === 'hay' || right === 'leaves' || right === 'bamboo' || right === 'grain' || right === 'fern') for (const f of wrong) expect(['hay', 'grain', 'leaves', 'bamboo', 'fern']).not.toContain(f);
        if (right === 'veg' || right === 'fruit') for (const f of wrong) expect(['veg', 'fruit']).not.toContain(f);
      }
    expect(eatChoices('lion', rnd)).toContain('meat');
    expect(eatChoices('penguin', rnd)).toContain('fish');
    expect(eatChoices('panda', rnd)).toContain('bamboo');
  });

  it('wie slaapt hier: de andere twee dieren slapen ergens heel anders', () => {
    const rnd = seeded(12);
    const near: Record<string, string[]> = { straw: ['shed', 'fernbed'], shed: ['straw', 'fernbed'], fernbed: ['straw', 'shed'], rock: ['cave'], cave: ['rock'], shade: ['climb'], climb: ['shade'], nest: [], coral: [] };
    for (const sp of all)
      for (const park of [[], ['pig', 'cow', 'chicken', 'lion', 'monkey', 'dolphin'], [sp]]) {
        const options = bedChoices(sp, park, rnd);
        expect(options).toHaveLength(3);
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(sp);
        const bed = SPECIES[sp].bed;
        for (const other of options.filter(o => o !== sp)) {
          expect(SPECIES[other].bed).not.toBe(bed);
          expect(near[bed]).not.toContain(SPECIES[other].bed);
        }
      }
    // de andere dieren komen uit het park als daar genoeg keus is
    const park = ['pig', 'chicken', 'lion', 'monkey', 'dolphin'];
    for (let i = 0; i < 30; i++) for (const other of bedChoices('chicken', park, rnd)) expect(park).toContain(other);
  });

  it('geluid en schaduw: drie verschillende dieren die niet op elkaar lijken', () => {
    const rnd = seeded(13);
    for (const [clear, choices, alike] of [
      [SOUND_CLEAR, soundChoices, [['sheep', 'goat'], ['lion', 'tiger']]],
      [SHADOW_CLEAR, shadowChoices, [['rabbit', 'kangaroo'], ['horse', 'zebra', 'donkey'], ['dolphin', 'shark', 'orca'], ['yak', 'bison', 'cow'], ['wolf', 'arcticfox'], ['toucan', 'pelican', 'duck']]],
    ] as const)
      for (const sp of clear)
        for (const park of [[], ['pig', 'cow', 'sheep', 'goat', 'horse', 'zebra', 'dolphin', 'shark', 'lion', 'tiger']]) {
          const options = choices(sp, park, rnd);
          expect(options).toHaveLength(3);
          expect(new Set(options).size).toBe(3);
          expect(options).toContain(sp);
          for (const o of options) expect(clear).toContain(o);
          // nooit twee uit hetzelfde groepje samen (een schaap en een geit, een dolfijn en een haai)
          for (const group of alike) expect(options.filter(o => (group as readonly string[]).includes(o)).length).toBeLessThanOrEqual(1);
        }
  });
});

describe('afwisseling', () => {
  it('eerst komen alle puzzeltjes van een kaartje aan de beurt, en nooit twee keer dezelfde achter elkaar', () => {
    const rnd = seeded(14);
    const sum = { kind: 'sum' }, count = { kind: 'count' }, more = { kind: 'more' }, sound = { kind: 'sound' };
    const list = [sum, count, more];
    let used: { kind: string }[] = [];
    const picks: { kind: string }[] = [];
    for (let i = 0; i < 99; i++) {
      const pick = pickSetup(list, used, used[used.length - 1]?.kind ?? '', undefined, rnd);
      expect(pick).not.toBe(picks[picks.length - 1]);
      picks.push(pick);
      used = list.every(m => m === pick || used.includes(m)) ? [pick] : [...used, pick];
    }
    // de eerste drie keer komen ze alle drie aan de beurt; daarna blijft geen van de drie lang weg
    expect(new Set(picks.slice(0, 3)).size).toBe(3);
    for (let i = 0; i + 5 <= picks.length; i++) expect(new Set(picks.slice(i, i + 5)).size).toBe(3);
    // het vorige puzzeltje (bij een ander kaartje) was een som: dan hier liever geen som
    for (let i = 0; i < 50; i++) expect(pickSetup(list, [], 'sum', undefined, rnd)).not.toBe(sum);
    // is er maar één, dan komt die gewoon weer
    expect(pickSetup([sum], [sum], 'sum', undefined, rnd)).toBe(sum);
    // zonder geluid geen geluidspuzzel, behalve als er niets anders is
    for (let i = 0; i < 50; i++) expect(pickSetup([sum, sound], [], '', m => m.kind !== 'sound', rnd)).toBe(sum);
    expect(pickSetup([sound], [], '', m => m.kind !== 'sound', rnd)).toBe(sound);
    expect(pickOther(['a', 'b'], 'a', rnd)).toBe('b');
    expect(pickOther(['a'], 'a', rnd)).toBe('a');
  });

  it('een plaatje dat al geweest is, komt pas terug als alles geweest is', () => {
    const rnd = seeded(15), seen = new Set<string>();
    const first = [freshOf(['a', 'b', 'c'], seen, rnd), freshOf(['a', 'b', 'c'], seen, rnd), freshOf(['a', 'b', 'c'], seen, rnd)];
    expect([...first].sort()).toEqual(['a', 'b', 'c']);
    expect(['a', 'b', 'c']).toContain(freshOf(['a', 'b', 'c'], seen, rnd));
  });
});

describe('teksten bij de puzzeltjes', () => {
  const tables: Record<string, Record<string, string>> = { nl, en };

  it('elke uitleg en elke zin van een evenement staat in beide talen', () => {
    for (const table of Object.values(tables)) {
      for (const key of MINI_SAYS) expect(table[key], key).toBeTruthy();
      for (const [id, says] of Object.entries(EVENT_SAYS)) {
        for (let n = 1; n <= says.ask; n++) expect(table[`say.event.${id}.${n}`], `${id} ${n}`).toBeTruthy();
        for (const part of ['good', 'bad'] as const) for (let n = 1; n <= says[part]; n++) expect(table[`say.event.${id}.${part}.${n}`], `${id} ${part} ${n}`).toBeTruthy();
      }
    }
  });

  it('een eigen vraag bij een puzzeltje hoort bij een evenement dat de rest zegt', () => {
    for (const id of Object.keys(EVENT_SAYS)) {
      const [event, variant] = id.split('.');
      if (!variant || event === 'class') continue;
      // 'party.count' leent goed en fout van 'party': die moet er dus zijn, met dezelfde spreker
      expect(EVENT_SAYS[event], id).toBeTruthy();
      expect(EVENT_SAYS[id].who).toBe(EVENT_SAYS[event].who);
      expect(EVENT_SAYS[id].ask).toBeGreaterThanOrEqual(1);
      expect(EVENT_SAYS[event].good).toBeGreaterThanOrEqual(1);
      expect(EVENT_SAYS[event].bad).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('de nieuwe spelletjes: kassa, ijsjes, kaartjes, afval, warm of koud en het aquarium', () => {
  it('de kassa: de prijs loopt op, twee dingen of een portemonnee pas vanaf stap 1, en de munt van twee vanaf stap 2', () => {
    const rnd = seeded(3);
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++)
      for (let step = 0; step <= 4; step++) {
        const q = makePay(step, rnd);
        const r = Math.min(step, 2);
        expect(q.items.reduce((a, b) => a + b, 0)).toBe(q.price);
        expect(q.price).toBeLessThanOrEqual(8);
        if (q.items.length === 1) {
          const [lo, hi] = PAY.prices[r];
          expect(q.price).toBeGreaterThanOrEqual(lo);
          expect(q.price).toBeLessThanOrEqual(hi);
          expect(q.twos).toBe(r >= PAY.twosFrom);
        } else {
          // twee dingen: elk met zijn eigen kaartje (getal en muntjes), zonder grote munt of portemonnee
          expect(q.items).toHaveLength(2);
          for (const n of q.items) expect(n).toBeGreaterThanOrEqual(1);
          expect(q.show).toBe('both');
          expect(q.twos).toBe(false);
          expect(q.purse).toBeNull();
        }
        if (step === 0) {
          expect(q.items).toHaveLength(1);
          expect(q.show).toBe('both');
          expect(q.purse).toBeNull();
        }
        if (q.show === 'number') expect(r).toBe(2);
        if (q.purse) {
          expect(q.purse.reduce((a, b) => a + b, 0)).toBeGreaterThan(q.price);
          if (!q.twos) expect(q.purse.every(v => v === 1)).toBe(true);
        }
        seen.add(`${step}:${q.items.length}${q.show}${q.purse ? 'p' : ''}`);
      }
    // zo wisselt het echt: bij stap 2 komen alle soorten voor
    for (const kind of ['2:2both', '2:1both', '2:1number', '2:1bothp', '1:1dots', '1:1dotsp']) expect(seen, kind).toContain(kind);
    expect(coinFits(3, 1, 4)).toBe(true);
    expect(coinFits(3, 2, 4)).toBe(false);
    expect(coinFits(4, 1, 4)).toBe(false);
  });

  it('de kassa: met de munten uit de portemonnee kom je nooit vast te zitten', () => {
    const rnd = seeded(4);
    for (let i = 0; i < 300; i++)
      for (const twos of [false, true])
        for (let price = 2; price <= 8; price++) {
          const purse = purseFor(price, twos, rnd);
          const big = purse.filter(v => v === 2).length, small = purse.length - big;
          if (twos) expect(big).toBeGreaterThanOrEqual(1);
          // elke stand die je kunt halen (zoveel grote en kleine munten in het bakje, nog niet genoeg): er past nog een munt
          for (let a = 0; a <= big; a++)
            for (let b = 0; b <= small; b++) {
              const paid = a * 2 + b;
              if (paid >= price) continue;
              expect(coinFits(paid, 1, price) && b < small || coinFits(paid, 2, price) && a < big, `${price} ${purse} ${a} ${b}`).toBe(true);
            }
        }
  });

  it('ijsjes: het ijsje komt uit de bakken die er staan, is nooit één smaak, en wisselt van horen naar bekertje', () => {
    const rnd = seeded(5);
    let cups = 0, tops = 0;
    for (let i = 0; i < 300; i++)
      for (let step = 0; step <= 4; step++) {
        const r = Math.min(step, 2);
        const { order, tubs, cup, top } = makeScoops(step, rnd);
        expect(order.length).toBeGreaterThanOrEqual(SCOOPS.scoops[r][0]);
        expect(order.length).toBeLessThanOrEqual(SCOOPS.scoops[r][1]);
        expect(tubs).toHaveLength(SCOOPS.tubs[r]);
        expect(new Set(tubs).size).toBe(tubs.length);
        for (const k of order) expect(tubs).toContain(k);
        expect(new Set(order).size).toBeGreaterThan(1);
        if (step === 0) expect(top).toBeNull();
        if (top !== null) expect(TOPPINGS[top]).toBeTruthy();
        if (cup) cups++;
        if (top !== null) tops++;
      }
    expect(cups).toBeGreaterThan(100);
    expect(tops).toBeGreaterThan(100);
  });

  it('kaartjes: precies zoveel goede kaartjes, altijd ook een paar verkeerde, en soms gaat het om het plaatje', () => {
    const rnd = seeded(7);
    let shapes = 0;
    for (let i = 0; i < 300; i++)
      for (let step = 0; step <= 4; step++) {
        const r = Math.min(step, 2);
        const { by, want, row } = makeTickets(step, rnd);
        const right = row.filter(c => c === want).length;
        expect(row.length).toBeGreaterThanOrEqual(TICKET_ROW.row[r][0]);
        expect(row.length).toBeLessThanOrEqual(TICKET_ROW.row[r][1]);
        expect(right).toBeGreaterThanOrEqual(TICKET_ROW.right[r][0]);
        expect(right).toBeLessThanOrEqual(TICKET_ROW.right[r][1]);
        expect(right).toBeLessThan(row.length);
        for (const c of row) expect(TICKETS[c]).toBeTruthy();
        if (step === 0) expect(by).toBe('color');
        if (by === 'shape') shapes++;
      }
    expect(shapes).toBeGreaterThan(100);
    // de rij gasten: tot vier naast elkaar, anders twee rijen
    expect([1, 2, 3, 4, 5, 6, 7].map(queuePer)).toEqual([1, 2, 3, 4, 3, 3, 4]);
  });
  it('afval: elke bak komt aan de beurt en niets komt twee keer', () => {
    const rnd = seeded(9);
    for (let i = 0; i < 300; i++)
      for (let round = 0; round < 3; round++) {
        const items = makeWaste(round, rnd);
        expect(items).toHaveLength(SORT_COUNT[round]);
        expect(new Set(items).size).toBe(items.length);
        for (const bin of BINS) expect(items.some(k => WASTE[k] === bin)).toBe(true);
      }
  });

  it('warm of koud: altijd minstens een die het warm en een die het koud wil', () => {
    const rnd = seeded(11);
    for (let i = 0; i < 200; i++) {
      const seen = new Set<string>();
      for (let round = 0; round < 3; round++) {
        const list = makeClimate(round, CLIMATE_CLEAR, seen, rnd);
        expect(list).toHaveLength(CLIMATE_COUNT[round]);
        expect(new Set(list).size).toBe(list.length);
        expect(list.some(sp => CLIMATE[sp] === 'lamp')).toBe(true);
        expect(list.some(sp => CLIMATE[sp] === 'icebox')).toBe(true);
      }
    }
    // zonder een dier dat het warm wil, kan het niet
    expect(makeClimate(0, ['penguin', 'walrus'], new Set(), rnd)).toEqual([]);
  });

  it('aquarium: de plekken liggen in het glas en niet op elkaar, en een paar keer vegen is genoeg', () => {
    const rnd = seeded(17);
    for (let i = 0; i < 100; i++)
      for (let round = 0; round < 3; round++) {
        const { algae, litter } = makeTank(round, rnd);
        expect(algae).toHaveLength(TANK.algae[round]);
        expect(litter).toHaveLength(TANK.litter[round]);
        const all = [...algae, ...litter];
        for (const p of all) {
          expect(p.x).toBeGreaterThan(0.1);
          expect(p.x).toBeLessThan(0.9);
          expect(p.y).toBeLessThan(0.75);
        }
        for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) expect(Math.hypot(all[a].x - all[b].x, all[a].y - all[b].y)).toBeGreaterThan(0.08);
      }
    let dirt = 1;
    for (let i = 0; i < 4 && dirt > 0; i++) dirt = scrub(dirt, 0.15);
    expect(dirt).toBe(0);
    expect(scrub(1, 0.05)).toBeGreaterThan(0.8);
  });
});

describe('de opmaak van de puzzeltjes', () => {
  it('elke naam in minigame.css krijgt maar op één plek zijn gewone opmaak (anders verstoort het ene puzzeltje het andere)', async () => {
    // het spel zelf heeft geen Node-typen (tsc kent node:fs dan niet), de test draait wel in Node
    // @ts-ignore
    const fs = (await import('node:fs')) as { readFileSync: (url: URL, enc: string) => string };
    const css = fs.readFileSync(new URL('./minigame.css', import.meta.url), 'utf8');
    const names: string[] = [];
    let inMedia = false;
    for (const line of css.split('\n')) {
      if (line.startsWith('@media')) inMedia = true;
      else if (inMedia && line.startsWith('}')) inMedia = false;
      else if (!inMedia) {
        const m = /^(\.mg-[a-z0-9-]+) \{/.exec(line);
        if (m) names.push(m[1]);
      }
    }
    const twice = names.filter((n, i) => names.indexOf(n) !== i);
    expect(twice).toEqual([]);
    expect(names).toContain('.mg-sum');
  });
});

describe('wisselende moeilijkheid', () => {
  const seq = (...v: number[]) => { let i = 0; return () => v[i++ % v.length]; };
  it('houdt de eerste vraag makkelijk', () => {
    for (let b = 0; b <= 2; b++) expect(stepFor(0, b, seq(0, 0.9))).toBeLessThanOrEqual(VARY.firstMax);
  });
  it('gaat soms een stapje omhoog of omlaag', () => {
    expect(stepFor(2, 0, seq(0.9))).toBe(2);
    expect(stepFor(2, 0, seq(0.1, 0.2))).toBe(1);
    expect(stepFor(2, 1, seq(0.1, 0.8))).toBe(4);
    expect(stepFor(1, 0, seq(0.1, 0.2))).toBe(0);
  });
  it('kiest de lengte van een woord bij de moeilijkheid', () => {
    expect(wordLength(0)).toBe(3);
    expect([3, 4]).toContain(wordLength(1));
    expect([4, 5]).toContain(wordLength(3));
  });
});

describe('plaatjes-quiz: omgekeerde vragen en meer keus', () => {
  const all = Object.keys(SPECIES) as SpeciesId[];
  const FOOD_KIND: Record<string, number> = { hay: 0, grain: 0, leaves: 0, bamboo: 0, veg: 1, fruit: 1, meat: 2, fish: 2 };
  const BED_KIND: Record<string, number> = { straw: 0, shed: 0, rock: 1, cave: 1, shade: 2, climb: 2, nest: 3, coral: 4 };

  it('drie tegels, en bij een moeilijke vraag vier', () => {
    expect(choiceCount(0)).toBe(3);
    expect(choiceCount(1)).toBe(3);
    expect(choiceCount(2)).toBe(4);
    expect(choiceCount(5)).toBe(4);
  });

  it('de gewone en de omgekeerde vraag komen allebei, en nooit drie keer dezelfde achter elkaar', () => {
    const rnd = seeded(21);
    let firstTurned = 0;
    for (let i = 0; i < 300; i++)
      for (const rounds of [1, 2, 3, 4, 5]) {
        const plan = turnPlan(rounds, rnd);
        expect(plan).toHaveLength(rounds);
        if (rounds >= 2) expect(new Set(plan).size).toBe(2);
        for (let k = 2; k < rounds; k++) expect(plan[k] === plan[k - 1] && plan[k] === plan[k - 2]).toBe(false);
        if (plan[0]) firstTurned++;
      }
    // de eerste vraag is de ene keer gewoon en de andere keer omgekeerd
    expect(firstTurned).toBeGreaterThan(300);
    expect(firstTurned).toBeLessThan(1200);
  });

  it('meer keus bij schaduw, geluid, eten en slapen: nog steeds alles verschillend en duidelijk', () => {
    const rnd = seeded(22);
    const park = ['pig', 'cow', 'lion', 'penguin', 'dolphin', 'parrot'];
    for (const n of [3, 4]) {
      for (const sp of SHADOW_CLEAR) expect(new Set(shadowChoices(sp, park, rnd, n)).size).toBe(n);
      for (const sp of SOUND_CLEAR) expect(new Set(soundChoices(sp, park, rnd, n)).size).toBe(n);
      for (const sp of EAT_CLEAR) {
        const foods = eatChoices(sp, rnd, n);
        expect(new Set(foods).size).toBe(n);
        expect(foods).toContain(SPECIES[sp].food);
      }
      for (const sp of all) {
        const others = bedChoices(sp, park, rnd, n);
        expect(new Set(others).size).toBe(n);
        expect(others).toContain(sp);
      }
    }
  });

  it('wie eet dit: het goede dier, en de andere dieren eten iets heel anders', () => {
    const rnd = seeded(23);
    for (const n of [3, 4])
      for (const sp of EAT_CLEAR)
        for (const park of [[], ['lion', 'cow', 'penguin', 'panda', 'monkey']]) {
          const options = eaterChoices(sp, park, rnd, n);
          expect(options).toHaveLength(n);
          expect(new Set(options).size).toBe(n);
          expect(options).toContain(sp);
          for (const o of options) expect(EAT_CLEAR).toContain(o);
          for (const o of options.filter(o => o !== sp)) expect(FOOD_KIND[SPECIES[o].food]).not.toBe(FOOD_KIND[SPECIES[sp].food]);
        }
    // de andere dieren komen het liefst uit het park
    const park = ['lion', 'cow', 'panda', 'monkey'];
    for (let i = 0; i < 20; i++) for (const o of eaterChoices('penguin', park, rnd, 3).filter(o => o !== 'penguin')) expect(park).toContain(o);
  });

  it('waar slaapt dit dier: zijn eigen plek, en de andere plekken lijken er niet op (en niet op elkaar)', () => {
    const rnd = seeded(24);
    for (const n of [3, 4])
      for (const sp of all) {
        const beds = bedSpots(sp, rnd, n);
        expect(beds).toHaveLength(n);
        expect(beds).toContain(SPECIES[sp].bed);
        expect(new Set(beds.map(b => BED_KIND[b])).size).toBe(n);
      }
  });

  it('afval: bij de makkelijkste vraag twee bakken, en dan ook alleen afval voor die twee', () => {
    const rnd = seeded(25);
    for (let i = 0; i < 200; i++) {
      const bins = sortBins(0, rnd);
      expect(bins).toHaveLength(2);
      expect(bins).toEqual(BINS.filter(b => bins.includes(b)));
      for (let round = 0; round < 3; round++) {
        const items = makeWaste(round, rnd, bins);
        expect(items).toHaveLength(SORT_COUNT[round]);
        expect(new Set(items).size).toBe(items.length);
        for (const k of items) expect(bins).toContain(WASTE[k]);
        for (const bin of bins) expect(items.some(k => WASTE[k] === bin)).toBe(true);
      }
      expect(sortBins(1, rnd)).toEqual(BINS);
    }
  });

  it('wat hoort in deze bak: precies één ding hoort erin, de rest komt uit de andere bakken', () => {
    const rnd = seeded(26);
    for (let i = 0; i < 100; i++)
      for (const bin of BINS)
        for (const n of [3, 4]) {
          const { items, answer } = wastePick(bin, n, rnd);
          expect(items).toHaveLength(n);
          expect(new Set(items).size).toBe(n);
          expect(items).toContain(answer);
          expect(items.filter(k => WASTE[k] === bin)).toEqual([answer]);
          // de foute dingen komen uit allebei de andere bakken
          expect(new Set(items.filter(k => k !== answer).map(k => WASTE[k])).size).toBe(2);
        }
  });

  it('wie wil het warm of koud: precies één dier wil het, de andere juist andersom', () => {
    const rnd = seeded(27);
    for (let i = 0; i < 100; i++)
      for (const want of ['lamp', 'icebox'] as const)
        for (const n of [3, 4]) {
          const seen = new Set<string>();
          const q = climatePick(want, CLIMATE_CLEAR, n, seen, rnd)!;
          expect(q.options).toHaveLength(n);
          expect(new Set(q.options).size).toBe(n);
          expect(q.options.filter(sp => CLIMATE[sp] === want)).toEqual([q.answer]);
          expect(seen.has(q.answer)).toBe(true);
        }
    expect(climatePick('lamp', ['penguin', 'walrus'], 3, new Set(), rnd)).toBeNull();
    expect(climatePick('icebox', ['penguin', 'walrus'], 3, new Set(), rnd)).toBeNull();
  });

  it('aquarium: eerst één klusje, later allebei; alleen vissen heeft meer afval en geen alg', () => {
    const rnd = seeded(28);
    const jobs = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const job = tankJob(0, rnd);
      expect(job).not.toBe('both');
      jobs.add(job);
      expect(tankJob(2, rnd)).toBe('both');
    }
    expect(jobs).toEqual(new Set(['wipe', 'fish']));
    for (let round = 0; round < 3; round++) {
      const fish = makeTank(round, rnd, 'fish'), wipe = makeTank(round, rnd, 'wipe');
      expect(fish.algae).toHaveLength(0);
      expect(fish.litter).toHaveLength(TANK.fishOnly[round]);
      expect(wipe.algae).toHaveLength(TANK.algae[round]);
      expect(wipe.litter).toHaveLength(0);
    }
  });

  it('elke nieuwe vraag wordt ook voorgelezen', () => {
    for (const key of ['mini.eat.who', 'mini.bed.where', 'mini.sort.pick', 'mini.climate.warm', 'mini.climate.cold', 'mini.tank.wipe', 'mini.tank.fish']) {
      expect(MINI_SAYS).toContain(key);
      expect((nl as Record<string, string>)[key], key).toBeTruthy();
      expect((en as Record<string, string>)[key], key).toBeTruthy();
    }
  });
});

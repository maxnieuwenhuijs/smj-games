import { describe, expect, it } from 'vitest';
import { AQUATIC, SPECIES, type SpeciesId } from './data';
import en from './en.json';
import { PLAY_SAYS, allLines, fill, type Tr } from './lines';
import nl from './nl.json';
import { BEAT, BRUSH, PLAY_KINDS, PLAY_OF, SIMON, TUG, beatCount, beatGap, beatJudge, brushAfter, hideSpot, movesOf, pickPlay, simonRow, tugAfter } from './playplan';

/** Een vast rijtje toevalsgetallen, zodat een test elke keer hetzelfde doet. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('spelen met een dier in de loopstand', () => {
  it('elk dier kent minstens twee spelletjes, met alles wat erbij hoort', () => {
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      const style = PLAY_OF[sp];
      expect(style, sp).toBeTruthy();
      expect(style.games.length, sp).toBeGreaterThanOrEqual(2);
      expect(new Set(style.games).size, sp).toBe(style.games.length);
      for (const k of style.games) expect(PLAY_KINDS).toContain(k);
      if (style.games.includes('fetch')) expect(style.toss, sp).toBeTruthy();
      if (style.games.includes('rhythm')) expect(style.beat, sp).toBeTruthy();
      if (style.games.includes('brush')) expect(style.rub, sp).toBeTruthy();
      expect(movesOf(sp)).toHaveLength(3);
    }
  });

  it('een zeedier speelt alleen wat in het water kan: niet touwtrekken, borstelen of verstoppen', () => {
    for (const sp of AQUATIC) for (const k of ['tug', 'brush', 'hide'] as const) expect(PLAY_OF[sp].games, sp).not.toContain(k);
  });

  it('het spelletje wisselt: nooit twee keer hetzelfde achter elkaar, en alleen wat nu kan', () => {
    const rnd = seeded(5);
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      let last = null;
      const seen = new Set<string>();
      for (let i = 0; i < 40; i++) {
        const k = pickPlay(sp, last, () => true, rnd);
        expect(k).not.toBeNull();
        expect(k).not.toBe(last);
        seen.add(k!);
        last = k;
      }
      expect(seen.size).toBe(PLAY_OF[sp].games.length);
    }
    // zonder plek om te verstoppen geen verstoppertje
    for (let i = 0; i < 50; i++) expect(pickPlay('rabbit', null, k => k !== 'hide', rnd)).not.toBe('hide');
    // kan er niets, dan is er geen spelletje
    expect(pickPlay('koala', null, () => false, rnd)).toBeNull();
    // kan er maar één, dan mag die ook twee keer
    expect(pickPlay('koala', 'brush', k => k === 'brush', rnd)).toBe('brush');
  });

  it('nadoen wordt steeds een beetje langer', () => {
    const rnd = seeded(9);
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < 100; i++) {
        const row = simonRow(round, rnd);
        expect(row).toHaveLength(2 + round);
        for (const k of row) expect(k).toBeGreaterThanOrEqual(0);
        for (let j = 2; j < row.length; j++) expect(row[j] === row[j - 1] && row[j] === row[j - 2]).toBe(false);
      }
    }
  });

  it('ritme: je moet zelf tellen, want het aantal wisselt en is nooit twee rondes hetzelfde', () => {
    const rnd = seeded(21);
    for (let round = 0; round < 3; round++) {
      const seen = new Set<number>();
      let last: number | null = null;
      for (let i = 0; i < 200; i++) {
        const n = beatCount(round, last, rnd);
        expect(n).toBeGreaterThanOrEqual(2 + round);
        expect(n).toBeLessThanOrEqual(4 + round);
        expect(n).not.toBe(last);
        seen.add(n);
        last = n;
      }
      // alle drie de aantallen komen voor: raden heeft geen zin
      expect(seen.size).toBe(3);
    }
    // elke ronde iets vlotter, maar nooit zo snel dat je het niet meer kunt tellen
    expect(beatGap(0)).toBeGreaterThan(beatGap(1));
    expect(beatGap(1)).toBeGreaterThan(beatGap(2));
    expect(beatGap(2)).toBeGreaterThanOrEqual(0.6);
    expect(beatGap(9)).toBe(beatGap(2));
    // na je laatste tik wacht het spel langer dan er tussen twee tellen zit: rustig tikken is nooit 'te weinig'
    expect(BEAT.wait).toBeGreaterThan(beatGap(0));
    // te vaak, te weinig of precies goed
    expect(beatJudge(3, 3)).toBe('ok');
    expect(beatJudge(4, 3)).toBe('more');
    expect(beatJudge(2, 3)).toBe('less');
  });

  it('touwtrekken win je met tikken, en zonder tikken zakt het touw terug naar het midden', () => {
    let at = 0;
    let taps = 0;
    // vier tikken per tel is genoeg om te winnen
    for (let t = 0; t < 20 && at < 1; t += 0.25) {
      at = tugAfter(at, 1, 0.25);
      taps++;
    }
    expect(at).toBe(1);
    expect(taps).toBeLessThan(40);
    expect(tugAfter(0.5, 0, 10)).toBe(0);
    expect(TUG.pull).toBeGreaterThan(0);
  });

  it('borstelen is na een paar tellen vegen klaar', () => {
    let done = 0;
    for (let i = 0; i < 100 && done < 1; i++) done = brushAfter(done, 0.1);
    expect(done).toBe(1);
    expect(brushAfter(0, BRUSH.seconds / 2)).toBeCloseTo(0.5);
  });

  it('verstoppertje: steeds een andere plek, en liefst niet vlak bij de speler', () => {
    const rnd = seeded(13);
    for (let i = 0; i < 200; i++) {
      const last = i % 3;
      const k = hideSpot(3, last, [0.5, 3, 3], rnd);
      expect(k).not.toBe(last);
      if (last !== 1 && last !== 2) expect(k).not.toBe(0);
    }
    expect(hideSpot(1, 0, [2], rnd)).toBe(0);
  });

  it('alle teksten zijn er in beide talen, en de verzorger leest de uitleg voor', () => {
    const moves = new Set<string>();
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) for (const m of movesOf(sp)) moves.add(m);
    for (const table of [nl, en] as Record<string, string>[]) {
      const tr: Tr = (key, vars) => fill(table[key] ?? `?${key}?`, vars);
      const spoken = allLines(tr).filter(l => l.who === 'keeper').map(l => l.text);
      for (const key of PLAY_SAYS) {
        expect(table[key], key).toBeTruthy();
        expect(spoken).toContain(table[key]);
      }
      for (const key of ['play.offer', 'play.come', 'play.again', 'play.no', 'play.found', 'play.more', 'play.less']) expect(table[key], key).toBeTruthy();
      for (const m of moves) expect(table[`play.move.${m}`], m).toBeTruthy();
    }
  });
});

describe('nadoen: elke beweging helemaal', () => {
  it('er zit een rust tussen twee bewegingen, en een beweging is lang genoeg om te zien', () => {
    expect(SIMON.gap).toBeGreaterThan(SIMON.move + 0.3);
    expect(SIMON.move).toBeGreaterThanOrEqual(1.2);
  });
});

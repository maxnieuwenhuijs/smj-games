import { describe, expect, it } from 'vitest';
import { CALM, Calm, WEIGHTS, alertGap, pauseFor, sameGap, sizeOf, type Weight } from './calm';

/**
 * Speelt de rij na: elke zin duurt `talk` tellen, en het spel kijkt tien keer per tel. `arrive`: wat er op welk
 * moment bij komt. Geeft terug wat er wanneer gezegd is, en wat stil naar het venster ging.
 */
function play(arrive: [number, string, Weight][], seconds: number, talk = 3): { said: [number, string][]; missed: string[] } {
  const calm = new Calm<string>(), said: [number, string][] = [], missed: string[] = [];
  let until = -1, todo = [...arrive];
  for (let i = 0; i <= seconds * 10; i++) {
    const now = i / 10;
    for (const [, text, weight] of todo.filter(a => a[0] <= now)) calm.push(text, weight);
    todo = todo.filter(a => a[0] > now);
    const turn = calm.next(now, now < until);
    missed.push(...turn.missed);
    if (turn.say) {
      calm.spoke(now);
      said.push([now, turn.say]);
      until = now + talk;
    }
  }
  return { said, missed };
}

describe('rust in de berichten', () => {
  it('de drukte gaat omhoog bij elk bericht en zakt daarna vanzelf', () => {
    const calm = new Calm<string>();
    expect(calm.busy(0)).toBe(0);
    calm.spoke(0);
    calm.spoke(1);
    expect(calm.busy(1)).toBeCloseTo(2 - 1 / CALM.fade);
    expect(calm.busy(1 + CALM.fade)).toBeCloseTo(1 - 1 / CALM.fade);
    expect(calm.busy(1000)).toBe(0);
  });

  it('een lange zin telt zwaarder dan een korte, maar binnen grenzen', () => {
    expect(sizeOf('Hoi!')).toBe(0.6);
    expect(sizeOf('x'.repeat(60))).toBe(1);
    expect(sizeOf('x'.repeat(500))).toBe(1.6);
  });

  it('hoe drukker het was, hoe langer de pauze, en een lichter bericht wacht altijd langer', () => {
    for (const weight of WEIGHTS) {
      expect(pauseFor(weight, 3)).toBeGreaterThanOrEqual(pauseFor(weight, 0));
      expect(pauseFor(weight, 99)).toBe(CALM.pause[weight][2]);
    }
    for (const busy of [0, 1, 2, 4]) {
      expect(pauseFor('soon', busy)).toBeLessThan(pauseFor('must', busy));
      expect(pauseFor('must', busy)).toBeLessThan(pauseFor('news', busy));
      expect(pauseFor('news', busy)).toBeLessThan(pauseFor('extra', busy));
    }
    expect(pauseFor('must', 2)).toBeGreaterThan(pauseFor('must', 0));
    expect(alertGap(60, 2)).toBeGreaterThan(alertGap(60, 0));
    expect(alertGap(60, 0)).toBe(60);
  });

  it('het eerste bericht komt meteen, het volgende pas na een adempauze', () => {
    const { said } = play([[0, 'a', 'must'], [0, 'b', 'must']], 30);
    expect(said.map(s => s[1])).toEqual(['a', 'b']);
    expect(said[0][0]).toBe(0);
    // drie tellen praten, en dan nog de pauze
    expect(said[1][0]).toBeGreaterThanOrEqual(3 + CALM.pause.must[0]);
  });

  it('een stapel uitleg komt niet meer achter elkaar: de pauzes groeien mee', () => {
    const { said, missed } = play(['a', 'b', 'c', 'd', 'e'].map(x => [0, x, 'must'] as [number, string, Weight]), 120);
    expect(said.map(s => s[1])).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(missed).toEqual([]);
    const rests = said.slice(1).map((s, i) => s[0] - said[i][0] - 3);
    for (const rest of rests) expect(rest).toBeGreaterThanOrEqual(CALM.pause.must[0]);
    expect(rests[rests.length - 1]).toBeGreaterThan(rests[0]);
    // maar ook niet eindeloos: uitleg wacht nooit langer dan de grens
    for (const rest of rests) expect(rest).toBeLessThanOrEqual(CALM.pause.must[2] + 0.2);
  });

  it('wat bij het scherm hoort gaat voor uitleg, en uitleg gaat voor een nieuwtje', () => {
    const calm = new Calm<string>();
    calm.push('nieuwtje', 'news');
    calm.push('uitleg');
    calm.push('kaartje', 'soon');
    calm.unshift('feest');
    const order: string[] = [];
    for (let now = 0; now < 200; now += 0.5) {
      const { say } = calm.next(now, false);
      if (say) order.push(say);
    }
    expect(order).toEqual(['feest', 'kaartje', 'uitleg', 'nieuwtje']);
  });

  it('een nieuwtje dringt niet voor als de uitleg nog op zijn stilte wacht', () => {
    const calm = new Calm<string>();
    calm.spoke(0);
    calm.next(0, true);
    calm.next(3, false);
    calm.push('nieuwtje', 'news');
    calm.push('uitleg');
    expect(calm.next(3.5, false).say).toBeNull();
    expect(calm.next(3 + pauseFor('must', calm.busy(20)) + 1, false).say).toBe('uitleg');
  });

  it('een nieuwtje dat te lang wacht gaat stil naar het venster, uitleg nooit', () => {
    const calm = new Calm<string>();
    calm.next(0, true);
    calm.push('jong', 'news');
    calm.push('regenboog', 'extra');
    calm.push('uitleg');
    // er blijft iemand praten
    expect(calm.next(CALM.keep.extra + 1, true)).toEqual({ say: null, missed: ['regenboog'] });
    expect(calm.next(CALM.keep.news + 1, true)).toEqual({ say: null, missed: ['jong'] });
    expect(calm.next(9999, true)).toEqual({ say: null, missed: [] });
    expect(calm.length).toBe(1);
  });

  it('een te volle rij: eerst de praatjes eruit, dan de nieuwtjes, uitleg blijft', () => {
    const calm = new Calm<string>();
    calm.next(0, true);
    for (const [text, weight] of [['n1', 'news'], ['e1', 'extra'], ['m1', 'must'], ['n2', 'news'], ['e2', 'extra'], ['m2', 'must'], ['m3', 'must']] as [string, Weight][]) calm.push(text, weight);
    expect(calm.next(1, true).missed).toEqual(['e1', 'e2', 'n1']);
    expect(calm.length).toBe(CALM.queue);
    for (const text of ['m4', 'm5', 'm6']) calm.push(text);
    expect(calm.next(2, true).missed).toEqual(['n2']);
    // alleen nog uitleg: daar gaat niets van weg, ook al is de rij te lang
    expect(calm.next(3, true).missed).toEqual([]);
    expect(calm.length).toBe(6);
  });

  it('tijdens het feestje van een level staat de rij stil en verloopt er niets', () => {
    const calm = new Calm<string>();
    calm.push('jong', 'news');
    expect(calm.next(CALM.keep.news + 50, false, true)).toEqual({ say: null, missed: [] });
    expect(calm.length).toBe(1);
  });

  it('precies dezelfde zin klinkt niet vlak erna nog een keer, een andere zin wel', () => {
    const calm = new Calm<string>();
    expect(calm.echo('Weer veilig thuis!', 0)).toBe(false);
    calm.spoke(10, 1, 'Weer veilig thuis!');
    expect(calm.echo('Weer veilig thuis!', 11)).toBe(true);
    expect(calm.echo('Mooi verblijf!', 11)).toBe(false);
    expect(calm.echo('Weer veilig thuis!', 10 + CALM.same[2])).toBe(false);
    // hoe drukker, hoe langer het geldt
    expect(sameGap(3)).toBeGreaterThan(sameGap(0));
    expect(sameGap(99)).toBe(CALM.same[2]);
    // het lijstje groeit niet eindeloos
    for (let i = 0; i < 500; i++) calm.spoke(100 + i, 0, `zin ${i}`);
    expect(calm.echo('zin 499', 600)).toBe(true);
    expect(calm.echo('zin 1', 600)).toBe(false);
  });

  it('wat niet meer hoeft kan uit de rij', () => {
    const calm = new Calm<string>();
    calm.push('gong');
    calm.push('doel');
    expect(calm.has(x => x === 'gong')).toBe(true);
    calm.drop(x => x === 'gong');
    expect(calm.has(x => x === 'gong')).toBe(false);
    expect(calm.length).toBe(1);
    calm.clear();
    expect(calm.length).toBe(0);
  });

  it('een druk kwartier: nooit meer dan een handvol berichten per minuut, en uitleg komt altijd aan', () => {
    // elke tien tellen een nieuwtje, en af en toe uitleg
    const arrive: [number, string, Weight][] = [];
    for (let s = 0; s < 600; s += 10) arrive.push([s, `n${s}`, 'news']);
    for (let s = 5; s < 600; s += 120) arrive.push([s, `m${s}`, 'must']);
    const { said, missed } = play(arrive, 700);
    for (const [, text, weight] of arrive) if (weight === 'must') expect(said.some(s => s[1] === text)).toBe(true);
    for (let from = 0; from < 640; from += 20) expect(said.filter(s => s[0] >= from && s[0] < from + 60).length).toBeLessThanOrEqual(5);
    // zonder rust waren het er zestig geweest, vlak achter elkaar
    expect(said.length).toBeLessThan(45);
    expect(said.length + missed.length).toBe(arrive.length);
  });
});

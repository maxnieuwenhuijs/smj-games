import { describe, expect, it } from 'vitest';
import { SHOW_OF } from './animal';
import { AQUATIC, BONUS, DINOS, FEATURE, LEVELS, PROP, SCARY, SPECIES, TOY_FROM, likedToys, wildFav, wildProps, wildTaste, worldOf, type SpeciesId } from './data';
import { ROAR, Dinos, canRoar, dinoNews, panicFrom, roarHears, type DinoHost, type RoarDino, type ScareGuest } from './dinos';
import { ELECTRIC } from './electric';
import en from './en.json';
import { FULL_LAND, Grid, type Edge } from './grid';
import { CLUES } from './guestfun';
import { allLines, fill, type Tr } from './lines';
import nl from './nl.json';
import { FRIGHT, type FrightKind } from './panic';
import { PLAY_OF } from './playplan';

// het spel zelf heeft geen Node-typen (tsc kent node:fs dan niet), de test draait wel in Node
// @ts-ignore
const fs = (await import('node:fs')) as { readFileSync: (url: URL, enc: string) => string };
const SOUNDS = (JSON.parse(fs.readFileSync(new URL('../../../tools/voice/sounds.json', import.meta.url), 'utf8')) as { sounds: { id: string }[] }).sounds.map(s => s.id);

/** Een dino om mee te testen: hij brult als het mag, en telt hoe vaak. */
class FakeDino implements RoarDino {
  roars = 0;
  escaped = false;
  sleeping = false;
  sick = false;
  top = 1.5;
  constructor(readonly species: SpeciesId, public gx: number, public gy: number) {}
  bigRoar(): boolean {
    this.roars++;
    return true;
  }
}
/** Een gast om mee te testen: hij onthoudt waar hij van schrok. */
class FakeGuest implements ScareGuest {
  frights: FrightKind[] = [];
  fright: unknown = null;
  gone = false;
  constructor(public gx: number, public gy: number) {}
  scare(kind: FrightKind): void {
    this.frights.push(kind);
    this.fright = kind;
  }
}
/** Een park om mee te testen: een klok die je zelf verzet, en een lijst van alles wat er gebeurde. */
function park(level = 58) {
  const log: string[] = [];
  const state = { now: 0, level, quiet: false, animals: [] as FakeDino[], guests: [] as FakeGuest[], grid: new Grid(FULL_LAND) };
  const host: DinoHost = {
    clock: () => state.now,
    level: () => state.level,
    animals: () => state.animals,
    guests: () => state.guests,
    grid: () => state.grid,
    quiet: () => state.quiet,
    sound: id => log.push(`sound:${id}`),
    float: () => log.push('float'),
    sparks: () => log.push('sparks'),
    inView: () => true,
    mention: line => log.push(`mention:${line.key}`),
    once: id => {
      if (!log.includes(`once:${id}`)) log.push(`once:${id}`);
    },
  };
  const dinos = new Dinos(host);
  /** Zoveel tellen laten verstrijken, in stapjes van een halve tel. */
  const run = (seconds: number): void => {
    for (let t = 0; t < seconds; t += 0.5) {
      state.now += 0.5;
      dinos.update(0.5);
    }
  };
  return { state, log, dinos, run };
}

describe('brullen: alleen de enge dino\'s, en niet te vaak', () => {
  it('alleen een enge, wakkere en gezonde dino brult, en pas als het lang genoeg stil was', () => {
    const trex = new FakeDino('trex', 5, 5);
    expect(canRoar(trex, 100, 90, 0)).toBe(true);
    expect(canRoar(trex, 100, 110, 0)).toBe(false);
    expect(canRoar(trex, 100, 90, 100 - ROAR.gap + 1)).toBe(false);
    expect(canRoar(new FakeDino('tricera', 5, 5), 100, 90, 0)).toBe(false);
    trex.sleeping = true;
    expect(canRoar(trex, 100, 90, 0)).toBe(false);
    expect(SCARY.every(sp => DINOS.includes(sp))).toBe(true);
  });

  it('een brul laat de gasten vlakbij schrikken, en die rennen weg', () => {
    const { state, log, run } = park();
    const trex = new FakeDino('trex', 5, 5), near = new FakeGuest(6, 6), far = new FakeGuest(20, 20);
    state.animals.push(trex);
    state.guests.push(near, far);
    // wachten tot hij brult (dat is binnen de langste wachttijd)
    for (let t = 0; t < ROAR.every[1] + 1 && !trex.roars; t += 0.5) run(0.5);
    expect(trex.roars).toBe(1);
    // eerst haalt hij uit; de brul klinkt (en de gasten schrikken) pas een tikje later
    expect(near.frights).toEqual([]);
    run(ROAR.voice + 0.5);
    expect(near.frights).toEqual(['roar']);
    expect(far.frights).toEqual([]);
    expect(log).toContain('sound:roar.trex');
    expect(log).toContain('once:roar');
    expect(roarHears([near, far], 5, 5)).toEqual([near]);
  });

  it('hooguit één brul per halve minuut in het hele park, en per dino veel minder vaak', () => {
    const { state, run } = park();
    const dinos = ['trex', 'raptor', 'spino', 'dilo'].map((sp, i) => new FakeDino(sp as SpeciesId, 5 + i * 8, 5));
    state.animals.push(...dinos);
    for (const d of dinos) state.guests.push(new FakeGuest(d.gx + 1, d.gy));
    const minutes = 20;
    run(minutes * 60);
    const total = dinos.reduce((n, d) => n + d.roars, 0);
    // minstens een paar, maar nooit meer dan het park toelaat
    expect(total).toBeGreaterThan(5);
    expect(total).toBeLessThanOrEqual((minutes * 60) / ROAR.gap + 1);
    // en elke dino op zichzelf hooguit eens in de ruim een minuut
    for (const d of dinos) expect(d.roars).toBeLessThanOrEqual((minutes * 60) / ROAR.every[0] + 1);
  });

  it('zonder gasten in de buurt brult hij niet (behalve als hij los loopt), en \'s nachts ook niet', () => {
    const lonely = park();
    const trex = new FakeDino('trex', 5, 5);
    lonely.state.animals.push(trex);
    lonely.run(600);
    expect(trex.roars).toBe(0);
    trex.escaped = true;
    lonely.run(60);
    expect(trex.roars).toBeGreaterThan(0);
    const night = park();
    const raptor = new FakeDino('raptor', 5, 5);
    night.state.animals.push(raptor);
    night.state.guests.push(new FakeGuest(5, 6));
    night.state.quiet = true;
    night.run(600);
    expect(raptor.roars).toBe(0);
  });

  it('een dino die net in het park komt, laat zich snel horen', () => {
    const { state, run } = park();
    state.guests.push(new FakeGuest(5, 6));
    run(5);
    const trex = new FakeDino('trex', 5, 5);
    state.animals.push(trex);
    run(ROAR.first[1] + 1);
    expect(trex.roars).toBe(1);
  });
});

describe('paniek als er een dino uitbreekt', () => {
  it('de gasten bij een losse dino raken in paniek; wie ver weg is niet', () => {
    const { state, log, run } = park();
    const loose = new FakeDino('tricera', 5, 5), near = new FakeGuest(7, 6), far = new FakeGuest(30, 30);
    loose.escaped = true;
    state.animals.push(loose);
    state.guests.push(near, far);
    run(1);
    expect(near.frights).toContain('panic');
    expect(far.frights).toEqual([]);
    expect(log.filter(l => l === 'sound:dino.panic')).toHaveLength(1);
    expect(log).toContain('mention:say.panic');
    expect(panicFrom([loose], 7, 6)).toBe(loose);
    expect(panicFrom([loose], 5 + FRIGHT.panic.reach + 1, 5)).toBeNull();
  });

  it('een dier dat geen dino is, geeft geen dino-paniek', () => {
    const { state, run } = park();
    const lion = new FakeDino('lion', 5, 5), guest = new FakeGuest(6, 5);
    lion.escaped = true;
    state.animals.push(lion);
    state.guests.push(guest);
    run(2);
    expect(guest.frights).toEqual([]);
  });
});

describe('het stroomhek zoemt en vonkt', () => {
  const pen = (g: Grid, kind: 10 | 11): Edge[] => {
    const edges: Edge[] = [];
    for (let x = 2; x <= 7; x++) edges.push({ o: 'h', x, y: 2 }, { o: 'h', x, y: 8 });
    for (let y = 2; y <= 7; y++) edges.push({ o: 'v', x: 2, y }, { o: 'v', x: 8, y });
    for (const e of edges) g.setEdge(e, ELECTRIC.fence);
    if (kind === ELECTRIC.box) g.setEdge(edges[0], ELECTRIC.box);
    return edges;
  };

  it('zonder kast zegt de bouwer dat het hek nog uit staat; met kast vonkt het', () => {
    const { state, log, run } = park(FEATURE.electric);
    const edges = pen(state.grid, 10);
    run(2);
    expect(log).toContain('once:power.off');
    expect(log).not.toContain('once:power.on');
    state.grid.setEdge(edges[0], ELECTRIC.box);
    run(12);
    expect(log).toContain('once:power.on');
    expect(log).toContain('sound:power.on');
    expect(log.filter(l => l === 'sparks').length).toBeGreaterThan(2);
  });

  it('voor het laatste level gebeurt er nog niets', () => {
    const { state, log, run } = park(FEATURE.electric - 1);
    pen(state.grid, 11);
    run(20);
    expect(log).toEqual([]);
  });
});

describe('Dinoland: zes werelden, tien levels en vijftien dino\'s', () => {
  it('de tien levels van Dinoland geven tien dino\'s, de T-rex als laatste, en het laatste level maakt het stroomhek klaar', () => {
    const dino = LEVELS.slice(50);
    expect(dino).toHaveLength(10);
    expect(dino.every((_, i) => worldOf(50 + i) === 'dino')).toBe(true);
    expect(dino.map(l => l.reward).slice(0, 9).every(sp => DINOS.includes(sp))).toBe(true);
    expect(LEVELS[59].reward).toBe('trex');
    expect(LEVELS[59].goals.some(g => g.type === 'electric')).toBe(true);
    // de andere vijf komen erbij
    const extra = DINOS.filter(sp => !LEVELS.some(l => l.reward === sp));
    expect(extra).toHaveLength(5);
    for (const sp of extra) expect(BONUS[sp], sp).toBeGreaterThanOrEqual(50);
    // alleen de T-rex wil een stroomhek
    expect(DINOS.filter(sp => SPECIES[sp].need === 'electric')).toEqual(['trex']);
  });

  it('elke dino heeft een naam, een weetje, spelletjes, hints, een kunstje en een geluid', () => {
    for (const sp of DINOS) {
      for (const table of [nl, en] as Record<string, string>[]) {
        for (const suffix of ['', '.the', '.many']) expect(table[`species.${sp}${suffix}`], sp).toBeTruthy();
        expect(table[`fact.${sp}`], sp).toBeTruthy();
      }
      expect(PLAY_OF[sp], sp).toBeTruthy();
      expect(CLUES[sp], sp).toBeTruthy();
      expect(SHOW_OF[sp], sp).toBeTruthy();
      expect(SOUNDS, sp).toContain(`animal.${sp}`);
    }
    for (const sp of SCARY) expect(SOUNDS, sp).toContain(`roar.${sp}`);
    for (const id of ['dino.panic', 'electric.hum', 'electric.zap', 'electric.build', 'power.on']) expect(SOUNDS).toContain(id);
  });

  it('een dino die erbij komt, heeft zijn speelgoed en zijn lievelingsnatuur meteen te koop', () => {
    for (const sp of DINOS) {
      const from = BONUS[sp] ?? LEVELS.findIndex(l => l.reward === sp) + 1;
      expect(likedToys(sp, from).length, sp).toBeGreaterThan(0);
      if (AQUATIC.includes(sp)) continue;
      expect(wildTaste(sp), sp).not.toBeNull();
      const fav = wildFav(sp);
      for (const kind of ['tree', 'plant', 'stone'] as const) expect(wildProps(from), `${sp} ${kind}`).toContain(fav[kind]);
    }
    // het nieuwe speelgoed en de oerplanten komen in Dinoland
    for (const kind of ['stoneball', 'eggs', 'bone'] as const) expect(TOY_FROM[kind]).toBeGreaterThan(50);
    for (const kind of ['horsetail', 'cycad', 'lavarock'] as const) expect(PROP[kind].from).toBeGreaterThan(50);
  });

  it('de figuren vertellen één keer iets: welkom in Dinoland, de eerste brul, het stroomhek en de T-rex', () => {
    expect(dinoNews(FEATURE.dino).map(l => l.key)).toEqual(['say.dino.new']);
    expect(dinoNews(FEATURE.roar).map(l => l.key)).toEqual(['say.roar.new']);
    expect(dinoNews(FEATURE.electric).map(l => l.key)).toEqual(['say.electric.new']);
    expect(dinoNews(LEVELS.length).map(l => l.key)).toEqual(['say.trex.new']);
    expect(dinoNews(12)).toEqual([]);
    // en al die zinnen worden ingesproken (ze staan in allLines, waar het stemmenscript ze vandaan haalt)
    const table = nl as Record<string, string>;
    const tr: Tr = (key, vars) => fill(table[key] ?? `?${key}?`, vars);
    const texts = new Set(allLines(tr).map(l => l.text));
    for (const key of ['say.dino.new', 'say.roar.new', 'say.roar.first', 'say.electric.new', 'say.trex.new', 'say.panic', 'say.power.off', 'say.power.on', 'say.box.where', 'goal.electric', 'say.level.60'])
      expect(texts.has(table[key]), key).toBe(true);
    expect(texts.has(fill(table['alert.electric'], { The: 'De T-rex' }))).toBe(true);
    expect(texts.has(fill(table['say.escaped.electric'], { The: 'De T-rex' }))).toBe(true);
  });
});

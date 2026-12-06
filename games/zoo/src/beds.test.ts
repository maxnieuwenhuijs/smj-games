import { describe, expect, it } from 'vitest';
import { BIG_SLEEPER, BED_ROOM_DEFAULT, BED_SLOTS, SLOT_TAKEN, bedRoom, bedSlots, bedsShort, fitsOn, freeSlot, roomNeed, sleepSize, slotAt } from './beds';
import { BEDS, SPACE, SPECIES, herdOf, type SpeciesId } from './data';

const ALL = Object.keys(SPECIES) as SpeciesId[];
const cows = (n: number, young = 0) => [...Array.from({ length: n }, () => ({ species: 'cow' as SpeciesId })), ...Array.from({ length: young }, () => ({ species: 'cow' as SpeciesId, young: true }))];

describe('hoeveel dieren er op een slaapplek passen', () => {
  it('een klein dier neemt één plekje, een groot dier twee en een jong de helft', () => {
    expect(sleepSize('pig')).toBe(1);
    expect(sleepSize('cow')).toBe(2);
    expect(sleepSize('cow', true)).toBe(1);
    expect(sleepSize('chicken', true)).toBe(0.5);
    // groot is: elk dier dat veel ruimte nodig heeft (SPACE vanaf BIG_SLEEPER); de kleine raptor neemt één plekje
    for (const sp of ALL) expect(sleepSize(sp), sp).toBe((SPACE[sp] ?? 0) >= BIG_SLEEPER ? 2 : 1);
    expect(sleepSize('raptor')).toBe(1);
    expect(roomNeed(cows(2, 1))).toBe(5);
  });

  it('een stal heeft plek voor twee koeien, het stro voor vier varkens en een nest voor drie kippen', () => {
    expect(fitsOn('shed', 'cow')).toBe(2);
    expect(fitsOn('shed', 'horse')).toBe(2);
    expect(fitsOn('shed', 'cow', true)).toBe(4);
    expect(fitsOn('straw', 'pig')).toBe(4);
    expect(fitsOn('straw', 'donkey')).toBe(2);
    expect(fitsOn('nest', 'chicken')).toBe(3);
    expect(fitsOn('nest', 'chicken', true)).toBe(6);
    expect(fitsOn('nest', 'ostrich')).toBe(1);
    expect(fitsOn('shade', 'elephant')).toBe(2);
  });

  it('een nieuwe soort slaapplek die nergens in een lijstje staat, werkt meteen', () => {
    expect(bedRoom('dinonest')).toBe(BED_ROOM_DEFAULT);
    expect(bedSlots('dinonest').length).toBeGreaterThanOrEqual(BED_ROOM_DEFAULT);
    expect(bedsShort([{ species: 'pig' }], ['dinonest'], 'dinonest')).toBe(0);
  });

  it('telt hoeveel slaapplekken er nog bij moeten', () => {
    // twee koeien passen precies in één stal; komt er een kalfje bij, dan moet er een stal bij
    expect(bedsShort(cows(2), ['shed'], 'shed')).toBe(0);
    expect(bedsShort(cows(2, 1), ['shed'], 'shed')).toBe(1);
    expect(bedsShort(cows(2, 1), ['shed', 'shed'], 'shed')).toBe(0);
    // vijf kippen willen twee nesten; staat er nog niets, dan staat er hoeveel er in totaal nodig zijn
    const hens = Array.from({ length: 5 }, () => ({ species: 'chicken' as SpeciesId }));
    expect(bedsShort(hens, [], 'nest')).toBe(2);
    expect(bedsShort(hens, ['nest'], 'nest')).toBe(1);
    expect(bedsShort(hens, ['nest', 'nest'], 'nest')).toBe(0);
    // zonder dieren is er nooit iets te weinig
    expect(bedsShort([], [], 'shed')).toBe(0);
    // in de kinderboerderij telt elke slaapplek mee, elk met zijn eigen plekjes
    const pigs = (n: number) => Array.from({ length: n }, () => ({ species: 'pig' as SpeciesId }));
    expect(bedsShort([...hens, ...pigs(2)], ['nest', 'straw'], 'straw')).toBe(0);
    expect(bedsShort([...hens, ...pigs(3)], ['nest', 'straw'], 'straw')).toBe(1);
  });

  it('een hele groep met twee jongen erbij past met een paar slaapplekken: nooit meer dan drie', () => {
    for (const sp of ALL) {
      const herd = [...Array.from({ length: herdOf(sp) }, () => ({ species: sp })), { species: sp, young: true }, { species: sp, young: true }];
      expect(bedsShort(herd, [], SPECIES[sp].bed), sp).toBeLessThanOrEqual(3);
    }
  });
});

describe('waar de dieren op een slaapplek liggen', () => {
  const kinds = [...BEDS, 'dinonest'];

  it('elke soort slaapplek heeft genoeg plekjes voor de volwassen dieren die erop passen', () => {
    for (const sp of ALL) {
      const kind = SPECIES[sp].bed;
      expect(bedSlots(kind).length, `${sp} op ${kind}`).toBeGreaterThanOrEqual(fitsOn(kind, sp));
    }
    for (const kind of kinds) expect(bedSlots(kind).length, kind).toBeGreaterThanOrEqual(6);
  });

  it('alle plekjes liggen op de tegel van de slaapplek, hoe hij ook gedraaid staat', () => {
    for (const kind of kinds)
      for (const s of bedSlots(kind))
        for (let rot = 0; rot < 4; rot++) {
          const [gx, gy] = slotAt(7, 9, rot, s);
          expect(Math.floor(gx), `${kind} ${rot}`).toBe(7);
          expect(Math.floor(gy), `${kind} ${rot}`).toBe(9);
          // en niet tegen de rand aan: daar staat misschien een hek
          expect(Math.abs(gx - 7.5), kind).toBeLessThanOrEqual(0.42);
          expect(Math.abs(gy - 9.5), kind).toBeLessThanOrEqual(0.42);
        }
  });

  it('geen twee dieren op dezelfde plek: de plekjes liggen uit elkaar, en de eerste twee ver genoeg voor twee grote dieren', () => {
    for (const kind of kinds) {
      const list = bedSlots(kind);
      expect(Math.hypot(list[0].x - list[1].x, list[0].z - list[1].z), kind).toBeGreaterThanOrEqual(0.22);
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) expect(Math.hypot(list[i].x - list[j].x, list[i].z - list[j].z), `${kind} ${i} ${j}`).toBeGreaterThan(SLOT_TAKEN);
    }
    // in de stal en op het stro liggen twee grote dieren echt naast elkaar
    for (const kind of ['shed', 'straw'] as const) expect(Math.abs(BED_SLOTS[kind]![0].x - BED_SLOTS[kind]![1].x)).toBeGreaterThanOrEqual(0.38);
  });

  it('zoveel volwassen dieren als er passen, liggen ver genoeg uit elkaar om elk apart aan te tikken', () => {
    for (const kind of kinds) {
      const adults = Math.max(BED_ROOM_DEFAULT, ...ALL.filter(sp => SPECIES[sp].bed === kind).map(sp => fitsOn(kind, sp)));
      const list = bedSlots(kind).slice(0, Math.min(adults, bedRoom(kind)));
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) expect(Math.hypot(list[i].x - list[j].x, list[i].z - list[j].z), `${kind} ${i} ${j}`).toBeGreaterThanOrEqual(0.22);
    }
  });

  it('draait mee met de slaapplek: de voorkant wijst naar het zuiden, oosten, noorden of westen', () => {
    const front = { x: 0, z: 0.3, face: 0, lift: 0 };
    expect(slotAt(10, 10, 0, front)).toEqual([10.5, 10.8, 0]);
    const [ex, ey, eh] = slotAt(10, 10, 1, front);
    expect([ex, ey]).toEqual([10.8, 10.5]);
    // een dier dat naar de voorkant kijkt, kijkt dan naar het oosten (+x)
    expect(Math.sin(eh)).toBeCloseTo(1);
    expect(slotAt(10, 10, 2, front).slice(0, 2)).toEqual([10.5, 10.2]);
    expect(slotAt(10, 10, 3, front).slice(0, 2)).toEqual([10.2, 10.5]);
    expect(slotAt(10, 10, 5, front)).toEqual(slotAt(10, 10, 1, front));
  });

  it('kiest het eerste plekje waar nog niemand ligt', () => {
    expect(freeSlot(4, 4, 0, 'shed', [])).toBe(0);
    const [ax, ay] = slotAt(4, 4, 0, bedSlots('shed')[0]);
    expect(freeSlot(4, 4, 0, 'shed', [[ax, ay]])).toBe(1);
    // een dier ergens anders op de tegel houdt geen plekje bezet
    expect(freeSlot(4, 4, 0, 'shed', [[4.5, 4.5]])).toBe(0);
    const all = bedSlots('nest').map(s => slotAt(4, 4, 0, s).slice(0, 2) as [number, number]);
    expect(freeSlot(4, 4, 0, 'nest', all)).toBe(-1);
  });
});

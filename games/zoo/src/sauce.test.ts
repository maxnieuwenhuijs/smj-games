import { describe, expect, it } from 'vitest';
import { AQUATIC, SPECIES, type SpeciesId } from './data';
import { FAN_TAIL, FLOURISH, GAZE, GENERAL, LIE, PADDLERS, RUN_WINGS, SAUCE, SIT, STAND, SWIM, coatOf, envelope, flourishPose, gazeTurn, newBody3, pickFlourish, sauceGap, sauceOf, sizeOf, type Bones, type Flourish } from './sauce';

const bones = (): Bones => ({ nod: 0, turn: 0, tilt: 0, wag: 0, tailUp: 0, whip: 0, fl: 0, fr: 0, hl: 0, hr: 0, spread: 0, splay: 0, shut: 0 });
const ALL = Object.keys(FLOURISH) as Flourish[];
const SPECIES_IDS = Object.keys(SPECIES) as SpeciesId[];

describe('de gebaartjes per soort', () => {
  it('heeft voor elk dier op het land iets om te doen als het staat, en alleen bekende gebaartjes', () => {
    for (const sp of SPECIES_IDS) {
      const list = sauceOf(sp);
      for (const f of list) expect(FLOURISH[f], `${sp} ${f}`).toBeTruthy();
      if (AQUATIC.includes(sp)) continue;
      expect(list.length, sp).toBeGreaterThan(0);
      expect(pickFlourish(list, STAND, null, () => 0.5), sp).not.toBeNull();
    }
    expect(sauceOf('dolphin')).toEqual([]);
    // een soort die er (nog) niet in staat, krijgt wat iedereen kan
    expect(sauceOf('eenhoorn' as SpeciesId)).toBe(GENERAL);
  });

  it('geeft elke soort zijn eigen gebaartjes, niet voor iedereen hetzelfde', () => {
    const seen = new Set(Object.values(SAUCE).map(list => [...list!].sort().join(',')));
    expect(seen.size).toBeGreaterThan(20);
    expect(SAUCE.owl).toContain('owl');
    expect(SAUCE.flamingo).toContain('oneleg');
    expect(SAUCE.duck).toContain('dabble');
    expect(SAUCE.peacock).toContain('fan');
    expect(SAUCE.horse).toContain('swish');
    expect(SAUCE.monkey).toContain('headscratch');
    expect(SAUCE.ostrich).toContain('display');
    expect(FAN_TAIL).toEqual(['peacock']);
  });

  it('kiest alleen wat bij de houding past, en liever niet twee keer hetzelfde', () => {
    const list: Flourish[] = ['stamp', 'yawn', 'dabble'];
    for (let r = 0; r < 1; r += 0.05) {
      expect(FLOURISH[pickFlourish(list, LIE, null, () => r)!].fits & LIE).toBeTruthy();
      expect(pickFlourish(list, SWIM, null, () => r)).toBe('dabble');
      expect(pickFlourish(list, STAND, 'stamp', () => r)).toBe('yawn');
    }
    // past er niets bij deze houding, dan niets
    expect(pickFlourish(['stamp', 'oneleg'], SIT, null)).toBeNull();
    // is er maar één, dan mag die wel weer
    expect(pickFlourish(['dabble'], SWIM, 'dabble')).toBe('dabble');
  });

  it('laat een speels dier vaker iets doen dan een slaperig dier', () => {
    expect(sauceGap(1.5, () => 0.5)).toBeLessThan(sauceGap(0.6, () => 0.5));
    for (let r = 0; r <= 1; r += 0.1) expect(sauceGap(1, () => r)).toBeGreaterThanOrEqual(4);
  });
});

describe('hoe een gebaartje beweegt', () => {
  it('begint en eindigt zacht: aan het begin en het eind staat alles op nul', () => {
    for (const f of ALL) {
      for (const u of [0, FLOURISH[f].seconds]) {
        const B = bones(), body = newBody3();
        flourishPose(f, u, 1, B, body);
        for (const [k, v] of Object.entries(B)) expect(Math.abs(v), `${f} ${k} op ${u}`).toBeLessThan(1e-6);
        expect(Math.abs(body.y) + Math.abs(body.pitch) + Math.abs(body.roll)).toBeLessThan(1e-6);
        expect(body.sy).toBeCloseTo(1, 6);
        expect(body.sxz).toBeCloseTo(1, 6);
      }
    }
  });

  it('doet halverwege echt iets, zonder rare uitschieters', () => {
    for (const f of ALL) {
      let most = 0;
      for (let u = 0; u <= FLOURISH[f].seconds; u += 1 / 60) {
        const B = bones(), body = newBody3();
        flourishPose(f, u, -1, B, body);
        const move = Math.max(...Object.values(B).map(Math.abs), Math.abs(body.pitch), Math.abs(body.roll), Math.abs(body.y) * 4, Math.abs(body.sy - 1) * 4, Math.abs(body.sxz - 1) * 4);
        most = Math.max(most, move);
        for (const v of Object.values(B)) expect(Math.abs(v), f).toBeLessThan(2.5);
      }
      expect(most, f).toBeGreaterThan(0.02);
    }
  });

  it('draait de kop van de uil bijna helemaal om, en verder dan van een ander dier', () => {
    const B = bones(), body = newBody3();
    flourishPose('owl', FLOURISH.owl.seconds / 2, 1, B, body);
    expect(B.turn).toBeGreaterThan(2);
    const look = bones();
    flourishPose('look', FLOURISH.look.seconds / 2, 1, look, newBody3());
    expect(look.turn).toBeLessThan(B.turn);
  });

  it('tilt de eend op als hij kopje onder gaat, zodat zijn kont boven het water komt', () => {
    const body = newBody3();
    flourishPose('dabble', FLOURISH.dabble.seconds / 2, 1, bones(), body, 0.33);
    expect(body.pitch).toBeGreaterThan(1);
    expect(body.y).toBeGreaterThan(0.1);
  });

  it('zachte overgang: envelope is nul aan de randen en één in het midden', () => {
    expect(envelope(0, 2, 0.3)).toBe(0);
    expect(envelope(2, 2, 0.3)).toBe(0);
    expect(envelope(1, 2, 0.3)).toBe(1);
    for (let u = 0; u < 2; u += 1 / 60) expect(Math.abs(envelope(u + 1 / 60, 2, 0.3) - envelope(u, 2, 0.3))).toBeLessThan(0.1);
  });
});

describe('rondkijken', () => {
  it('draait de kop naar wie er kijkt, tot een grens, en kijkt niet over de rug', () => {
    expect(gazeTurn(0.4)).toBeCloseTo(0.4, 9);
    expect(gazeTurn(-0.4)).toBeCloseTo(-0.4, 9);
    expect(gazeTurn(1.5)).toBe(GAZE.most);
    expect(gazeTurn(-1.5)).toBe(-GAZE.most);
    expect(gazeTurn(Math.PI)).toBe(0);
    // een hoek van meer dan een hele draai telt als de kortste draai
    expect(gazeTurn(0.3 + Math.PI * 2)).toBeCloseTo(0.3, 9);
    // de uil kijkt veel verder om
    expect(gazeTurn(2.2, GAZE.owl)).toBeCloseTo(2.2, 9);
  });
});

describe('elk dier een beetje anders', () => {
  it('heeft een eigen maat en een eigen tintje, altijd hetzelfde bij hetzelfde eigen getal', () => {
    const sizes = new Set<string>();
    for (let seed = 1; seed < 2e9; seed += 7654321) {
      const s = sizeOf(seed), [r, g, b] = coatOf(seed);
      expect(s).toBeGreaterThanOrEqual(0.96);
      expect(s).toBeLessThanOrEqual(1.04);
      for (const c of [r, g, b]) {
        expect(c).toBeGreaterThan(0.87);
        expect(c).toBeLessThan(1.13);
      }
      expect(sizeOf(seed)).toBe(s);
      expect(coatOf(seed)).toEqual([r, g, b]);
      sizes.add(s.toFixed(3));
    }
    expect(sizes.size).toBeGreaterThan(30);
  });
});

describe('vleugels en vinnen', () => {
  it('rent de struisvogel met gespreide vleugels en wapperen de pinguins; de zwemmers deinen', () => {
    expect(RUN_WINGS.ostrich![0]).toBeGreaterThan(0.5);
    expect(RUN_WINGS.penguin).toBeTruthy();
    for (const sp of PADDLERS) expect(SPECIES[sp]).toBeTruthy();
  });
});

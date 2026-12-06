import { describe, expect, it } from 'vitest';
import { ICON_IDS } from './icons';
import { WALK } from './walk';
import { WHY_ICON, act, actKey, animalAct, liftOpen, liftWhy, seatAct, showWhy, toolAct, trainWhy, troughAct, type AnimalTap, type LiftState, type WalkWhy } from './walkact';
import { actHtml } from './walkaim';

/** Een dier waar niets mee is: wakker, schoon, en al een hele tijd niet aangetikt. */
const calm = (more: Partial<AnimalTap> = {}): AnimalTap => ({ dirty: false, play: false, asleep: false, since: 99, busy: false, firm: false, ...more });
const lift = (linked: boolean, boarding: boolean, moving: boolean): LiftState => ({ linked, boarding, moving });

describe('het plaatje naast het mikpunt in de loopstand', () => {
  it('een dier aaien: een hand met een hartje, en een klokje als het net iets voor je deed', () => {
    expect(animalAct(calm())).toEqual({ pic: 'pet' });
    expect(animalAct(calm({ since: 0.4 }))).toEqual({ pic: 'pet', why: 'wait' });
    // precies na WALK.again tellen mag het weer
    expect(animalAct(calm({ since: WALK.again }))).toEqual({ pic: 'pet' });
  });

  it('een slapend dier: zzz, ook als je het net aantikte (wachten helpt dan niet)', () => {
    expect(animalAct(calm({ asleep: true }))).toEqual({ pic: 'pet', why: 'sleep' });
    expect(animalAct(calm({ asleep: true, since: 0.2 }))).toEqual({ pic: 'pet', why: 'sleep' });
  });

  it("na 'Speel met mij!' de bal: een tik begint een spelletje", () => {
    expect(animalAct(calm({ play: true, since: 1 }))).toEqual({ pic: 'ball' });
  });

  it('een vies dier: de tuinslang, behalve als je al bezig bent of in een attractie zit', () => {
    expect(animalAct(calm({ dirty: true }))).toEqual({ pic: 'hose' });
    expect(animalAct(calm({ dirty: true, busy: true }))).toBeNull();
    expect(animalAct(calm({ dirty: true, firm: true }))).toEqual({ pic: 'hose', why: 'out' });
    // wassen gaat voor spelen
    expect(animalAct(calm({ dirty: true, play: true }))).toEqual({ pic: 'hose' });
  });

  it('gereedschap: geen plaatje terwijl je al aan het werk bent, en eerst uitstappen uit een attractie', () => {
    expect(toolAct('broom', false, false)).toEqual({ pic: 'broom' });
    expect(toolAct('picker', true, false)).toBeNull();
    expect(toolAct('broom', true, true)).toEqual({ pic: 'broom', why: 'out' });
  });

  it('een voerbak in een verblijf zonder dieren kan niet', () => {
    expect(troughAct(0, false, false)).toEqual({ pic: 'bucket', why: 'cross' });
    expect(troughAct(0, true, true)).toEqual({ pic: 'bucket', why: 'cross' });
    expect(troughAct(2, false, false)).toEqual({ pic: 'bucket' });
  });

  it('zitten of instappen terwijl je al ergens in zit: eerst uitstappen', () => {
    expect(seatAct('bench', false)).toEqual({ pic: 'bench' });
    expect(seatAct('carousel', true)).toEqual({ pic: 'carousel', why: 'out' });
    expect(act('coin')).toEqual({ pic: 'coin' });
    expect(act('coin', null)).toEqual({ pic: 'coin' });
  });
});

describe('de kabelbaan in de loopstand', () => {
  it('overdag kun je instappen, ook als de stoeltjes nog stilstaan (ze gaan voor jou lopen)', () => {
    expect(liftOpen(lift(true, true, false))).toBe(true);
    expect(liftWhy([lift(true, true, false)])).toBeNull();
  });

  it("'s avonds: zolang de stoeltjes nog draaien mag je erin, ook als de gasten al naar huis gaan", () => {
    expect(liftOpen(lift(true, false, true))).toBe(true);
    expect(liftWhy([lift(true, false, true)])).toBeNull();
  });

  it('pas als hij dicht is en helemaal stilstaat niet meer: een maantje', () => {
    expect(liftOpen(lift(true, false, false))).toBe(false);
    expect(liftWhy([lift(true, false, false)])).toBe('shut');
    expect(WHY_ICON.shut).toBe('moon');
  });

  it('geen kabel, of een huisje ligt niet aan het pad: een kruisje (ook als er nog iets draait)', () => {
    expect(liftWhy([])).toBe('cross');
    expect(liftWhy([lift(false, false, true)])).toBe('cross');
    expect(liftOpen(lift(false, true, true))).toBe(false);
  });

  it('een tussenstation met twee kabels: één die nog draait is genoeg', () => {
    expect(liftWhy([lift(true, false, false), lift(true, false, true)])).toBeNull();
    expect(liftWhy([lift(false, false, false), lift(true, false, false)])).toBe('shut');
  });
});

describe('het treintje en de show in de loopstand', () => {
  it('het treintje: zolang het rijdt mag je wachten; slaapt het, dan een maantje; geen trein, een kruisje', () => {
    expect(trainWhy({ asleep: false })).toBeNull();
    expect(trainWhy({ asleep: true })).toBe('shut');
    expect(trainWhy(undefined)).toBe('cross');
    expect(trainWhy(null)).toBe('cross');
  });

  it('de tribune: een show die bezig is kun je altijd zien; anders zegt het plaatje waarom er geen komt', () => {
    const base = { live: false, night: false, open: true, ready: 'ok' };
    expect(showWhy(base)).toBeNull();
    expect(showWhy({ ...base, live: true, night: true, open: false, ready: 'sad' })).toBeNull();
    expect(showWhy({ ...base, night: true, open: false })).toBe('shut');
    expect(showWhy({ ...base, open: false })).toBe('cross');
    expect(showWhy({ ...base, ready: 'sleep' })).toBe('sleep');
    expect(showWhy({ ...base, ready: 'sad' })).toBe('cross');
    expect(showWhy({ ...base, ready: 'none' })).toBe('cross');
  });
});

describe('hoe het plaatje eruitziet', () => {
  it('elke reden heeft een bestaand plaatje', () => {
    for (const why of Object.keys(WHY_ICON) as WalkWhy[]) expect(ICON_IDS).toContain(WHY_ICON[why]);
  });

  it('kan het niet, dan staat de reden er klein bij; anders alleen het plaatje', () => {
    expect(actHtml({ pic: 'pet' })).not.toContain('class="why');
    expect(actHtml({ pic: 'cablecar', why: 'shut' })).toContain('class="why shut"');
    // het praatwolkje voor een gast is een eigen plaatje
    expect(actHtml({ pic: 'talk' })).toContain('<svg');
  });

  it('alleen een ander plaatje of een andere reden geeft een nieuwe sleutel', () => {
    expect(actKey(null)).toBe('');
    expect(actKey({ pic: 'pet' })).toBe(actKey(act('pet')));
    expect(actKey({ pic: 'pet' })).not.toBe(actKey({ pic: 'pet', why: 'wait' }));
    expect(actKey({ pic: 'pet', why: 'wait' })).not.toBe(actKey({ pic: 'pet', why: 'sleep' }));
  });
});

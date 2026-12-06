import { describe, expect, it } from 'vitest';
import { FLEE_SPEED, FRIGHT, fleeTile, newFright, panicPose, panicStyle, refreshFright, type PanicStyle } from './panic';

/** Een vast rijtje toevalsgetallen, zodat een test elke keer hetzelfde doet. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('schrikken van een brul', () => {
  it('bijna iedereen rent een stukje weg; in een rolstoel zwaai je alleen met je armen', () => {
    const rnd = seeded(3), styles = new Map<PanicStyle, number>();
    for (let i = 0; i < 400; i++) {
      const s = panicStyle('roar', i % 2 === 0, false, rnd);
      styles.set(s, (styles.get(s) ?? 0) + 1);
    }
    expect(styles.get('run')! / 400).toBeGreaterThan(0.7);
    expect(styles.has('circle')).toBe(false);
    expect(panicStyle('roar', false, true, rnd)).toBe('arms');
    expect(panicStyle('panic', true, true, rnd)).toBe('arms');
  });

  it('duurt een paar tellen, en een op de drie lacht erom', () => {
    const rnd = seeded(5);
    let laughs = 0;
    for (let i = 0; i < 300; i++) {
      const f = newFright('roar', 4, 4, false, false, rnd);
      expect(f.until).toBeGreaterThanOrEqual(FRIGHT.roar.seconds[0]);
      expect(f.until).toBeLessThanOrEqual(FRIGHT.roar.seconds[1]);
      if (f.laugh) laughs++;
    }
    expect(laughs / 300).toBeGreaterThan(0.2);
    expect(laughs / 300).toBeLessThan(0.5);
  });

  it('een geschrokken gast rent sneller dan gewoon lopen', () => {
    expect(FLEE_SPEED.roar).toBeGreaterThan(1.35);
    expect(FLEE_SPEED.panic).toBeGreaterThanOrEqual(FLEE_SPEED.roar);
  });
});

describe('grappige paniek als er een dino los loopt', () => {
  it('kinderen springen, rennen rondjes of duiken weg; er is altijd afwisseling', () => {
    const rnd = seeded(7), kids = new Set<PanicStyle>(), grown = new Set<PanicStyle>();
    for (let i = 0; i < 300; i++) {
      kids.add(panicStyle('panic', true, false, rnd));
      grown.add(panicStyle('panic', false, false, rnd));
    }
    expect([...kids].sort()).toEqual(['circle', 'hide', 'jump', 'run']);
    expect(grown.size).toBeGreaterThanOrEqual(3);
  });

  it('blijft duren zolang de dino in de buurt is, en kalmeert daarna', () => {
    const f = newFright('panic', 4, 4, true, false, seeded(9));
    f.t = 10;
    refreshFright(f, 'panic', 6, 5);
    expect(f.until).toBeGreaterThanOrEqual(10 + FRIGHT.panic.linger);
    // de gast rent nu weg van de nieuwe plek van de dino
    expect([f.x, f.y]).toEqual([6, 5]);
    // een brul tijdens paniek maakt het niet korter en verplaatst niets
    const until = f.until;
    refreshFright(f, 'roar', 1, 1);
    expect(f.until).toBe(until);
    expect([f.x, f.y]).toEqual([6, 5]);
  });

  it('een brul die overgaat in paniek wordt paniek', () => {
    const f = newFright('roar', 4, 4, false, false, seeded(2));
    refreshFright(f, 'panic', 4, 5);
    expect(f.kind).toBe('panic');
  });
});

describe('de houding van een geschrokken gast', () => {
  const rest = (style: PanicStyle, kind: 'roar' | 'panic' = 'panic') => {
    const f = newFright(kind, 0, 0, true, false, seeded(1));
    f.style = style;
    return f;
  };

  it('begint en eindigt gewoon, zonder schok', () => {
    for (const style of ['run', 'jump', 'hide', 'circle', 'arms'] as const) {
      const f = rest(style);
      f.t = 0;
      const start = panicPose(f, false);
      expect(Math.abs(start.rx)).toBeLessThan(0.05);
      expect(Math.abs(start.hop)).toBeLessThan(0.02);
      f.t = f.until;
      const end = panicPose(f, false);
      expect(Math.abs(end.rx)).toBeLessThan(0.05);
      expect(Math.abs(end.lx)).toBeLessThan(0.05);
      expect(Math.abs(end.hat)).toBeLessThan(0.02);
      expect(end.legs === null || Math.abs(end.legs) < 0.05).toBe(true);
    }
  });

  it('midden in de paniek: armen omhoog, het hoedje vliegt, en wie wegduikt maakt zich klein', () => {
    for (const style of ['run', 'jump', 'circle'] as const) {
      const f = rest(style);
      f.t = f.until / 2;
      const p = panicPose(f, style !== 'jump');
      expect(p.rx, style).toBeLessThan(-2);
      expect(p.lx, style).toBeLessThan(-2);
      expect(p.hat, style).toBeGreaterThan(0.25);
    }
    const hide = rest('hide');
    hide.t = hide.until / 2;
    const p = panicPose(hide, false);
    expect(p.legs!).toBeLessThan(-0.6);
    expect(p.hop).toBeLessThan(0);
    // springen gaat echt omhoog
    const jump = rest('jump');
    let top = 0;
    for (let t = 1; t < jump.until - 0.7; t += 0.05) {
      jump.t = t;
      top = Math.max(top, panicPose(jump, false).hop);
    }
    expect(top).toBeGreaterThan(0.15);
  });

  it('bij een brul vliegt het hoedje alleen even op', () => {
    const f = rest('run', 'roar');
    f.t = f.until - 0.8;
    expect(panicPose(f, true).hat).toBeLessThan(0.05);
  });
});

describe('wegrennen over het pad', () => {
  // een rij padtegels van x = 0 tot 9 op y = 0, in een raster van 10 breed
  const W = 10, row = (i: number): number[] => [i - 1, i + 1].filter(j => j >= 0 && j < W);

  it('rent de andere kant op dan de dino, een paar stappen ver', () => {
    const rnd = seeded(4);
    for (let i = 0; i < 20; i++) {
      // de dino staat links (x = 2); de gast staat op x = 4
      const to = fleeTile(4, 2.5, 0.5, 3, W, () => true, row, rnd)!;
      expect(to).toBeGreaterThan(4);
      expect(to - 4).toBeLessThanOrEqual(4);
    }
  });

  it('gaat alleen over tegels waar het mag, en geeft null als er geen andere tegel is', () => {
    expect(fleeTile(4, 2.5, 0.5, 3, W, i => i <= 4, row, seeded(1))).not.toBeGreaterThan(4);
    expect(fleeTile(4, 2.5, 0.5, 3, W, i => i === 4, row, seeded(1))).toBeNull();
  });
});

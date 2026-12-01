import { describe, expect, it } from 'vitest';
import { TOY_LIFT } from './data';
import { CLIMB_FOOT, FLOW, LAMP, LAND, LAP, MIST, RUMBLE, SLOPE, climbGo, flakeAt, lampAt, landAt, lapAt, puffAt, reedAt, ringAt, rumbleAt, shimmerAt, slopeLift, swell } from './toymotion';

describe('rustig op gang en rustig weer stil', () => {
  it('is nul aan het begin en aan het eind, en één in het midden', () => {
    expect(swell(0, 3)).toBe(0);
    expect(swell(3, 3)).toBe(0);
    expect(swell(-1, 3)).toBe(0);
    expect(swell(4, 3)).toBe(0);
    expect(swell(1.5, 3)).toBe(1);
    // nergens een sprong: twee beeldjes na elkaar verschillen maar een klein beetje
    for (let u = 0; u < 3; u += 1 / 60) expect(Math.abs(swell(u + 1 / 60, 3) - swell(u, 3))).toBeLessThan(0.05);
  });
});

describe('de tunnel die rammelt', () => {
  it('ligt stil tot het dier erin is, rammelt dan, en komt daarna tot rust', () => {
    expect(rumbleAt(0)).toEqual([0, 0]);
    expect(rumbleAt(RUMBLE.from)).toEqual([0, 0]);
    expect(rumbleAt(1)[1]).toBe(1);
    // na het dier dooft het uit
    expect(rumbleAt(RUMBLE.until + 2)[1]).toBeLessThan(0.02);
    let most = 0;
    for (let u = 0; u < 3.2; u += 1 / 60) {
      const [roll, rattle] = rumbleAt(u);
      expect(rattle).toBeGreaterThanOrEqual(0);
      expect(rattle).toBeLessThanOrEqual(1);
      expect(Math.abs(roll)).toBeLessThanOrEqual(RUMBLE.roll + 1e-9);
      most = Math.max(most, Math.abs(roll));
    }
    // de planken kantelen echt: bijna tot het uiterste
    expect(most).toBeGreaterThan(RUMBLE.roll * 0.9);
  });

  it('rammelt veel minder als het dier er alleen in kijkt', () => {
    expect(rumbleAt(1, false)[1]).toBeCloseTo(RUMBLE.peek, 9);
    for (let u = 0; u < 2.4; u += 1 / 60) expect(Math.abs(rumbleAt(u, false)[0])).toBeLessThanOrEqual(RUMBLE.roll * RUMBLE.peek + 1e-9);
  });
});

describe('het water dat klotst', () => {
  it('staat stil voor en na het drinken, en blijft binnen zijn maat', () => {
    expect(lapAt(0, 3)).toEqual([0, 0]);
    expect(lapAt(3, 3)[0]).toBeCloseTo(0, 9);
    expect(reedAt(0, 3)).toBe(0);
    let rose = 0;
    for (let u = 0; u <= 3; u += 1 / 60) {
      const [rise, wide] = lapAt(u, 3);
      expect(Math.abs(rise)).toBeLessThanOrEqual(LAP.rise + 1e-9);
      expect(Math.abs(wide)).toBeLessThanOrEqual(LAP.wide + 1e-9);
      expect(Math.abs(reedAt(u, 3))).toBeLessThanOrEqual(LAP.reed + 1e-9);
      rose = Math.max(rose, Math.abs(rise));
    }
    expect(rose).toBeGreaterThan(LAP.rise * 0.9);
  });

  it('krijgt kringen die van het midden naar de rand lopen, en alleen tijdens het drinken', () => {
    for (let i = 0; i < LAP.rings; i++) {
      expect(ringAt(i, 0, 3)).toBe(-1);
      expect(ringAt(i, 3, 3)).toBe(-1);
      expect(ringAt(i, -1, 3)).toBe(-1);
    }
    // de eerste kring begint meteen in het midden en groeit
    expect(ringAt(0, 0.01, 3)).toBeGreaterThanOrEqual(0);
    expect(ringAt(0, 0.01, 3)).toBeLessThan(0.05);
    expect(ringAt(0, 0.6, 3)).toBeGreaterThan(ringAt(0, 0.3, 3));
    // de tweede komt er een halve slag achteraan
    expect(ringAt(1, 0.2, 3)).toBe(-1);
    expect(ringAt(1, LAP.every / 2 + 0.01, 3)).toBeGreaterThanOrEqual(0);
    let seen = 0;
    for (let u = 0; u < 3; u += 1 / 60)
      for (let i = 0; i < LAP.rings; i++) {
        const p = ringAt(i, u, 3);
        if (p < 0) continue;
        seen++;
        expect(p).toBeLessThan(1);
      }
    expect(seen).toBeGreaterThan(60);
  });

  it('begint geen kring meer die de rand niet haalt', () => {
    // vlak voor het eind is er geen kring die net begonnen is
    for (let i = 0; i < LAP.rings; i++) {
      const p = ringAt(i, 2.95, 3);
      if (p >= 0) expect(p).toBeGreaterThan(0.5);
    }
  });
});

describe('de waterval die stroomt', () => {
  it('laat elke vlok van boven naar beneden zakken en dan weer boven beginnen', () => {
    for (let i = 0; i < FLOW.flakes; i++) {
      let last = flakeAt(i, 0)[0], wraps = 0;
      // iets langer dan twee keer de val: dan is elke vlok precies twee keer opnieuw boven begonnen
      for (let t = 1 / 60; t < FLOW.fall * 2 + 0.1; t += 1 / 60) {
        const [down, size] = flakeAt(i, t);
        expect(down).toBeGreaterThanOrEqual(0);
        expect(down).toBeLessThan(1);
        expect(size).toBeGreaterThanOrEqual(0);
        expect(size).toBeLessThanOrEqual(1);
        if (down < last) wraps++;
        last = down;
      }
      expect(wraps).toBe(2);
    }
  });

  it('laat een vlok boven groeien en beneden verdwijnen: je ziet hem niet verspringen', () => {
    // vlak na het begin en vlak voor het eind van een val is de vlok bijna niets
    expect(flakeAt(0, 0.001)[1]).toBeLessThan(0.1);
    expect(flakeAt(0, FLOW.fall - 0.001)[1]).toBeLessThan(0.1);
    expect(flakeAt(0, FLOW.fall / 2)[1]).toBeCloseTo(1, 6);
  });

  it('verdeelt de vlokken over de hele val', () => {
    const at = Array.from({ length: FLOW.flakes }, (_, i) => flakeAt(i, 0.4)[0]).sort((a, b) => a - b);
    for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeCloseTo(1 / FLOW.flakes, 6);
  });

  it('golft het vallende water een beetje, en meer met een dier eronder', () => {
    let calm = 0, wild = 0;
    for (let t = 0; t < 5; t += 1 / 60) {
      calm = Math.max(calm, Math.abs(shimmerAt(t) - 1));
      wild = Math.max(wild, Math.abs(shimmerAt(t, 1) - 1));
      expect(shimmerAt(t, 1)).toBeGreaterThan(0.7);
    }
    expect(calm).toBeGreaterThan(0.03);
    expect(calm).toBeLessThanOrEqual(FLOW.shimmer + 1e-9);
    expect(wild).toBeGreaterThan(calm);
  });
});

describe('de heuvel en de rotsen op', () => {
  const hill = TOY_LIFT.hill ?? 0.34, rocks = TOY_LIFT.rocks ?? 0.3;

  it('is in het midden zo hoog als het ding, en daarbuiten de grond', () => {
    expect(slopeLift('hill', hill, 0)).toBe(hill);
    expect(slopeLift('rocks', rocks, 0)).toBe(rocks);
    expect(slopeLift('hill', hill, SLOPE.hill)).toBe(0);
    expect(slopeLift('hill', hill, 1)).toBe(0);
    expect(slopeLift('rocks', rocks, SLOPE.base)).toBe(0);
  });

  it('loopt de heuvel glad op: nergens een sprong', () => {
    let last = 0;
    for (let d = SLOPE.hill; d >= 0; d -= 0.01) {
      const h = slopeLift('hill', hill, d);
      expect(h).toBeGreaterThanOrEqual(last - 1e-9);
      // (aan de voet is een ronde heuvel steil: daar mag het in één stapje wat meer zijn)
      expect(h - last).toBeLessThan(0.08);
      last = h;
    }
  });

  it('heeft bij de rotsen een trede: eerst de onderste kei, dan de bovenste', () => {
    expect(slopeLift('rocks', rocks, (SLOPE.top + SLOPE.base) / 2)).toBe(SLOPE.step);
    expect(SLOPE.step).toBeLessThan(rocks);
    expect(slopeLift('rocks', rocks, SLOPE.top - 0.01)).toBe(rocks);
  });

  it('laat het gras nawuiven en dooft dan uit', () => {
    expect(landAt(0)).toBe(0);
    expect(landAt(-1)).toBe(0);
    let most = 0;
    for (let u = 0; u < 3.2; u += 1 / 60) {
      expect(Math.abs(landAt(u))).toBeLessThanOrEqual(1);
      most = Math.max(most, Math.abs(landAt(u)));
    }
    expect(most).toBeGreaterThan(0.6);
    // aan het eind van de drie tellen dat het ding meedoet, is er bijna niets meer van te zien
    expect(Math.abs(landAt(3.2))).toBeLessThan(0.02);
    expect(LAND.squash).toBeLessThan(0.1);
  });
});

describe('het klimrek op', () => {
  it('begint waar het dier stond en eindigt midden op de vlonder', () => {
    for (const dist of [0, 0.3, 1, 1.4]) {
      expect(climbGo(0, dist)).toBe(0);
      expect(climbGo(1, dist)).toBe(1);
    }
  });

  it('staat tijdens het klimmen stil aan de voet van de ladder', () => {
    const dist = 1, q = climbGo(0.5, dist);
    // dan is het nog precies CLIMB_FOOT van het midden
    expect((1 - q) * dist).toBeCloseTo(CLIMB_FOOT, 9);
    expect(climbGo(0.3, dist)).toBe(q);
    expect(climbGo(0.79, dist)).toBe(q);
  });

  it('gaat nooit terug', () => {
    for (const dist of [0.2, 1, 1.4]) {
      let last = 0;
      for (let p = 0; p <= 1.0001; p += 0.01) {
        const q = climbGo(Math.min(1, p), dist);
        expect(q).toBeGreaterThanOrEqual(last - 1e-9);
        last = q;
      }
    }
  });

  it('klimt recht omhoog als het dier al onder het klimrek staat', () => {
    // dichterbij dan de voet van de ladder: eerst niet opzij, pas bovenaan naar het midden
    expect(climbGo(0.5, 0.3)).toBe(0);
  });
});

describe('de warmtelamp en het ijsblok', () => {
  it('laat de lamp rustig wiegen en de gloed ademen, en zet alles daarna weer recht', () => {
    expect(lampAt(0, 8)).toEqual([0, 1]);
    const [swingEnd, glowEnd] = lampAt(8, 8);
    expect(swingEnd).toBeCloseTo(0, 9);
    expect(glowEnd).toBeCloseTo(1, 9);
    let most = 0;
    for (let u = 0; u <= 8; u += 1 / 60) {
      const [swing, glow] = lampAt(u, 8);
      expect(Math.abs(swing)).toBeLessThanOrEqual(LAMP.swing + 1e-9);
      expect(Math.abs(glow - 1)).toBeLessThanOrEqual(LAMP.glow + 1e-9);
      most = Math.max(most, Math.abs(swing));
    }
    expect(most).toBeGreaterThan(LAMP.swing * 0.9);
  });

  it('laat de wolkjes kou na elkaar opstijgen, groeien en weer oplossen', () => {
    for (let i = 0; i < MIST.puffs; i++) {
      expect(puffAt(i, 0, 8)).toEqual([0, 0]);
      expect(puffAt(i, 8, 8)).toEqual([0, 0]);
      let big = 0;
      for (let u = 0; u < 8; u += 1 / 60) {
        const [up, size] = puffAt(i, u, 8);
        expect(up).toBeGreaterThanOrEqual(0);
        expect(up).toBeLessThan(1);
        expect(size).toBeGreaterThanOrEqual(0);
        expect(size).toBeLessThanOrEqual(1);
        // onderaan en bovenaan is het wolkje bijna niets: je ziet het niet verspringen
        if (up < 0.02 || up > 0.98) expect(size).toBeLessThan(0.08);
        big = Math.max(big, size);
      }
      expect(big).toBeGreaterThan(0.95);
    }
    // ze zijn niet allemaal tegelijk even hoog
    expect(puffAt(0, 3, 8)[0]).not.toBeCloseTo(puffAt(1, 3, 8)[0], 2);
  });
});

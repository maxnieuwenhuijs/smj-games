import { describe, expect, it } from 'vitest';
import { BONES, beads, boneSvg, centerline, joints, looseBones, muzzleOf, pickBreak, skeleton, tipOf, type BodyParts, type V3, type XrayBone, type XrayView } from './vetbones';
import { BODY_GAMES } from './vetplan';

/** Een wolk hoekpunten: een blok van x0..x1, y0..y1, z0..z1, met `n` punten langs elke kant. */
function block(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, n = 4): number[] {
  const out: number[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++)
      for (let k = 0; k <= n; k++) out.push(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * j) / n, z0 + ((z1 - z0) * k) / n);
  return out;
}

/** Een dier op vier poten, zoals de leeuw (de maten van het echte model, wat afgerond). */
function lion(): BodyParts {
  const leg = (x: number, z: number): { pivot: V3; cloud: number[] } => ({ pivot: [x, 0.38, z], cloud: block(x - 0.05, x + 0.05, 0, 0.44, z - 0.06, z + 0.06) });
  return {
    body: { pivot: [0, 0.55, -0.34], cloud: block(-0.25, 0.25, 0.27, 0.77, -0.47, 0.59) },
    head: { pivot: [0, 0.64, 0.41], cloud: block(-0.38, 0.38, 0.6, 1.18, 0.25, 0.94) },
    lids: { pivot: [0, 0.64, 0.41], cloud: [...block(0.1, 0.16, 0.83, 0.92, 0.75, 0.79, 1), ...block(-0.16, -0.1, 0.83, 0.92, 0.75, 0.79, 1)] },
    leg_FL: leg(0.16, 0.32),
    leg_FR: leg(-0.16, 0.32),
    leg_HL: leg(0.16, -0.34),
    leg_HR: leg(-0.16, -0.34),
    tail1: { pivot: [0, 0.63, -0.44], cloud: block(-0.03, 0.03, 0.43, 0.66, -0.68, -0.41) },
    tail2: { pivot: [0, 0.46, -0.64], cloud: block(-0.03, 0.03, 0.43, 0.61, -1, -0.61) },
  };
}

/** Een pinguïn: hij staat rechtop, met de kop boven op de romp en vleugels opzij. */
function penguin(): BodyParts {
  return {
    body: { pivot: [0, 0.05, 0.01], cloud: block(-0.18, 0.18, 0.03, 0.53, -0.15, 0.17) },
    head: { pivot: [0, 0.5, 0], cloud: block(-0.17, 0.17, 0.5, 0.75, -0.13, 0.25) },
    lids: { pivot: [0, 0.5, 0], cloud: block(0.08, 0.12, 0.61, 0.69, 0.11, 0.16, 1) },
    leg_FL: { pivot: [0.18, 0.45, 0.03], cloud: block(0.15, 0.24, 0.14, 0.48, -0.07, 0.07) },
    leg_FR: { pivot: [-0.18, 0.45, 0.03], cloud: block(-0.24, -0.15, 0.14, 0.48, -0.07, 0.07) },
    leg_HL: { pivot: [0.09, 0.05, 0.01], cloud: block(0.02, 0.16, 0, 0.22, -0.03, 0.19) },
    leg_HR: { pivot: [-0.09, 0.05, 0.01], cloud: block(-0.16, -0.02, 0, 0.22, -0.03, 0.19) },
    tail1: { pivot: [0, 0.1, -0.12], cloud: block(-0.08, 0.08, 0.05, 0.13, -0.21, -0.09) },
    tail2: { pivot: [0, 0.07, -0.19], cloud: block(-0.06, 0.06, 0.03, 0.1, -0.26, -0.16) },
  };
}

/** Van opzij: vooruit (z) is naar links op het plaatje, omhoog (y) is naar boven. */
function side(scale: number, cx = 0, cy = 0.6): XrayView {
  return { at: p => ({ x: 0.5 - (p[2] - cx) * scale, y: 0.5 - (p[1] - cy) * scale }), scale };
}

const kinds = (bones: readonly XrayBone[]): Record<string, number> => bones.reduce<Record<string, number>>((n, b) => ((n[b.kind] = (n[b.kind] ?? 0) + 1), n), {});

describe('het geraamte voor de röntgenfoto', () => {
  it('de röntgenfoto is een spelletje op het hele lijf', () => {
    expect(BODY_GAMES).toContain('xray');
  });

  it('een leeuw: een schedel, een ruggengraat, ribben aan twee kanten en lange botten in elke poot', () => {
    const bones = skeleton(lion(), side(0.42));
    const n = kinds(bones);
    expect(n.skull).toBe(1);
    expect(bones[bones.length - 1].kind).toBe('skull');
    expect(n.bead).toBeGreaterThan(15);
    expect(n.rib).toBe(BONES.ribs * 2);
    // vier poten met elk twee of drie botten
    expect(n.long).toBeGreaterThanOrEqual(8);
    expect(n.long).toBeLessThanOrEqual(12);
    // de rechterkant ligt achter het dier: die is vaal, en hij wordt eerst getekend
    expect(bones.filter(b => b.kind === 'long' && b.far)).toHaveLength(n.long / 2);
    const firstNear = bones.findIndex(b => !b.far && b.kind !== 'bead');
    expect(bones.slice(firstNear).some(b => b.far)).toBe(false);
  });

  it('alles ligt op het plaatje, en de botten zijn niet te dun en niet te dik', () => {
    for (const [parts, view] of [[lion(), side(0.42)], [penguin(), side(1.1, 0, 0.35)]] as const) {
      for (const bone of skeleton(parts, view)) {
        for (const p of bone.pts) {
          expect(p.x).toBeGreaterThan(-0.05);
          expect(p.x).toBeLessThan(1.05);
          expect(p.y).toBeGreaterThan(-0.05);
          expect(p.y).toBeLessThan(1.05);
        }
        if (bone.kind === 'bead' || bone.kind === 'long') {
          expect(bone.w).toBeGreaterThan(BONES.thin * BONES.taper - 1e-9);
          expect(bone.w).toBeLessThanOrEqual(BONES.limbThick + 1e-9);
        }
      }
    }
  });

  it('de ribben hangen naar de buik: bij een leeuw naar beneden, bij een pinguïn die rechtop staat naar voren', () => {
    const lionBones = skeleton(lion(), side(0.42));
    for (const rib of lionBones.filter(b => b.kind === 'rib')) expect(rib.pts[rib.pts.length - 1].y).toBeGreaterThan(rib.pts[0].y + 0.02);
    const pen = skeleton(penguin(), side(1.1, 0, 0.35));
    // vooruit is naar links op het plaatje
    for (const rib of pen.filter(b => b.kind === 'rib')) expect(rib.pts[rib.pts.length - 1].x).toBeLessThan(rib.pts[0].x - 0.01);
  });

  it('een romp van weinig hoekpunten (een blok met alleen punten aan de uiteinden) krijgt toch ribben', () => {
    const parts = lion();
    parts.body = { pivot: [0, 0.55, -0.34], cloud: block(-0.25, 0.25, 0.27, 0.77, -0.47, 0.59, 1) };
    expect(kinds(skeleton(parts, side(0.42))).rib).toBe(BONES.ribs * 2);
  });

  it('een dier zonder achterpoten (een dolfijn) krijgt alleen botten in zijn vinnen', () => {
    const parts = lion();
    delete parts.leg_HL;
    delete parts.leg_HR;
    const n = kinds(skeleton(parts, side(0.42)));
    expect(n.long).toBeGreaterThanOrEqual(4);
    expect(n.long).toBeLessThanOrEqual(6);
  });

  it('zonder romp of kop is er geen geraamte', () => {
    const parts = lion();
    delete parts.head;
    expect(skeleton(parts, side(0.42))).toEqual([]);
    expect(skeleton({}, side(0.42))).toEqual([]);
  });
});

describe('de rekenhulpjes van het geraamte', () => {
  it('een rechte poot krijgt één gewricht in het midden; een geknikte houdt zijn knik', () => {
    const straight: V3[] = [0, 1, 2, 3, 4, 5, 6].map(i => [0, -i, 0]);
    const j = joints(straight);
    expect(j).toHaveLength(3);
    expect(j[1][1]).toBe(-3);
    const bent: V3[] = [[0, 0, 0], [0, -1, 0], [0, -2, 0], [0, -3, 0], [0, -3, 1], [0, -3, 2], [0, -3, 3]];
    expect(joints(bent)).toContainEqual([0, -3, 0]);
    expect(joints(bent).length).toBeLessThanOrEqual(BONES.bones + 1);
  });

  it('de middenlijn volgt de wolk, en een lege plak ligt op de rechte lijn', () => {
    const line = centerline(block(-0.1, 0.1, 0, 1, -0.1, 0.1), [0, 0, 0], [0, 1, 0], 4);
    expect(line).toHaveLength(4);
    for (const p of line) {
      expect(Math.abs(p[0])).toBeLessThan(1e-9);
      expect(Math.abs(p[2])).toBeLessThan(1e-9);
    }
    expect(line[0][1]).toBeLessThan(line[3][1]);
    expect(centerline([], [0, 0, 0], [0, 4, 0], 4)[1]).toEqual([0, 1.5, 0]);
  });

  it('de punt van een poot is het eind dat het verst van het draaipunt ligt; de snuit zit voor aan de kop', () => {
    const tip = tipOf(block(-0.05, 0.05, 0, 0.44, -0.05, 0.05), [0, 0.44, 0]);
    expect(tip[1]).toBeLessThan(0.05);
    const nose = muzzleOf(block(-0.2, 0.2, 0.5, 1, 0, 0.6));
    expect(nose[2]).toBeCloseTo(0.6);
    expect(nose[1]).toBeGreaterThan(0.5);
    expect(nose[1]).toBeLessThan(0.75);
  });

  it('de wervels liggen op een rij, een beetje uit elkaar, en worden naar de punt van de staart kleiner', () => {
    const row = beads([{ p: { x: 0, y: 0.5 }, f: 1 }, { p: { x: 1, y: 0.5 }, f: 0.5 }], 0.03);
    expect(row.length).toBeGreaterThan(20);
    for (let i = 1; i < row.length; i++) {
      expect(row[i].pts[0].x).toBeGreaterThan(row[i - 1].pts[0].x);
      expect(row[i].w).toBeLessThanOrEqual(row[i - 1].w + 1e-12);
    }
    expect(row[row.length - 1].w).toBeLessThan(row[0].w * 0.6);
  });

  it('zonder het hele dier: een paar losse botjes op de gekozen plekken', () => {
    const spots = [{ x: 0.3, y: 0.4 }, { x: 0.6, y: 0.6 }, { x: 0.5, y: 0.3 }];
    const loose = looseBones(spots, () => 0.25);
    expect(loose).toHaveLength(3);
    loose.forEach((b, i) => {
      expect(b.kind).toBe('long');
      expect((b.pts[0].x + b.pts[1].x) / 2).toBeCloseTo(spots[i].x);
      expect((b.pts[0].y + b.pts[1].y) / 2).toBeCloseTo(spots[i].y);
    });
  });
});

describe('het gebroken bot', () => {
  const long = (x0: number, y0: number, x1: number, y1: number, far = false): XrayBone => ({ kind: 'long', pts: [{ x: x0, y: y0 }, { x: x1, y: y1 }], w: 0.03, ...(far ? { far } : {}) });

  it('het gebroken bot is een lang bot aan de kant die je ziet, en de breuk zit in het midden', () => {
    const bones: XrayBone[] = [long(0.2, 0.5, 0.2, 0.8, true), { kind: 'bead', pts: [{ x: 0.5, y: 0.4 }], w: 0.03 }, long(0.6, 0.5, 0.6, 0.7)];
    for (const r of [0, 0.5, 0.99]) {
      const brk = pickBreak(bones, () => r)!;
      expect(brk.bone).toBe(2);
      expect(brk.at.x).toBeCloseTo(0.6);
      expect(brk.at.y).toBeCloseTo(0.6);
    }
  });

  it('is er aan de goede kant geen lang genoeg bot, dan een aan de verre kant, en anders het langste', () => {
    expect(pickBreak([long(0.2, 0.5, 0.2, 0.8, true), long(0.6, 0.5, 0.6, 0.53)], () => 0)!.bone).toBe(0);
    expect(pickBreak([long(0.2, 0.5, 0.2, 0.52, true), long(0.6, 0.5, 0.6, 0.55)], () => 0)!.bone).toBe(1);
    expect(pickBreak([{ kind: 'bead', pts: [{ x: 0.5, y: 0.5 }], w: 0.02 }])).toBeNull();
  });

  it('in een echt geraamte breekt altijd een bot in een poot aan de kant die je ziet', () => {
    const bones = skeleton(lion(), side(0.42));
    for (let i = 0; i < 20; i++) {
      const brk = pickBreak(bones, () => i / 20)!;
      expect(bones[brk.bone].kind).toBe('long');
      expect(bones[brk.bone].far).toBeUndefined();
    }
  });

  it('de tekening: de verre kant in een eigen groep, en alleen het gebroken bot heeft een barst en een rode gloed', () => {
    const bones = skeleton(lion(), side(0.42));
    const whole = boneSvg(bones);
    expect(whole).toContain('class="vg-far"');
    expect(whole).not.toContain('vg-break');
    expect(whole).not.toContain('vg-ouch');
    expect(whole).not.toContain('NaN');
    const broken = boneSvg(bones, pickBreak(bones, () => 0));
    expect(broken.match(/vg-break/g)).toHaveLength(1);
    expect(broken.match(/vg-ouch/g)).toHaveLength(1);
    expect(broken).not.toContain('NaN');
  });
});

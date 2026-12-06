import { describe, expect, it } from 'vitest';
import { BEDS, DECORS, PROP, PROPS, TOYS } from './data';
import { ROCK_LOOKS, isRock, rockLook, rockLooks, rockSpotLook, rockTurnFor, type RockKind } from './rocks';

const KINDS = Object.keys(ROCK_LOOKS) as RockKind[];
/** Een paar honderd plekken: het midden van elk kwart tegel in een stuk park van twaalf bij twaalf. */
const SPOTS: [number, number][] = [];
for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) SPOTS.push([(x + 0.5) / 2, (y + 0.5) / 2]);

describe('rotsen in meer vormen', () => {
  it('elke rots die je kunt neerzetten heeft drie tot vier vormen', () => {
    for (const kind of KINDS) {
      expect(ROCK_LOOKS[kind], kind).toBeGreaterThanOrEqual(3);
      // hooguit vier: de draaiknop heeft vier standen
      expect(ROCK_LOOKS[kind], kind).toBeLessThanOrEqual(4);
    }
  });

  it('het zijn echte dingen uit het spel: de stenen uit Natuur, de kei, het speeltje en de slaapplek', () => {
    for (const kind of ['stone', 'pebbles', 'crag', 'lavarock'] as const) {
      expect(PROPS).toContain(kind);
      expect(PROP[kind].wild).toBe('stone');
      expect(isRock(kind)).toBe(true);
    }
    // alle stenen uit Natuur doen mee, ook als er later een bij komt
    for (const kind of PROPS) if (PROP[kind].wild === 'stone') expect(isRock(kind), kind).toBe(true);
    expect(DECORS).toContain('boulder');
    expect(TOYS).toContain('rocks');
    expect(BEDS).toContain('rock');
  });

  it('wat geen rots is heeft één vorm, en die verandert nooit', () => {
    for (const kind of ['oak', 'tuft', 'stoneball', 'cave', 'pond', 'toString', '']) {
      expect(isRock(kind), kind).toBe(false);
      expect(rockLooks(kind)).toBe(1);
      expect(rockLook(kind, 3.25, 4.75, 2)).toBe(0);
      expect(rockTurnFor(kind, 3.25, 4.75, 2)).toBe(0);
    }
  });

  it('dezelfde rots op dezelfde plek heeft altijd dezelfde vorm (ook na opslaan en laden)', () => {
    for (const kind of KINDS)
      for (const [gx, gy] of SPOTS.slice(0, 40))
        for (let rot = 0; rot < 4; rot++) {
          const look = rockLook(kind, gx, gy, rot);
          expect(Number.isInteger(look)).toBe(true);
          expect(look).toBeGreaterThanOrEqual(0);
          expect(look).toBeLessThan(ROCK_LOOKS[kind]);
          expect(rockLook(kind, gx, gy, rot)).toBe(look);
          // een haartje ernaast (een afrondingsfoutje) geeft dezelfde vorm
          expect(rockLook(kind, gx + 1e-7, gy - 1e-7, rot)).toBe(look);
        }
  });

  it('elke kwartslag van de draaiknop geeft de volgende vorm, en na vier keer is hij weer de eerste', () => {
    for (const kind of KINDS)
      for (const [gx, gy] of SPOTS.slice(0, 60)) {
        const seen = new Set<number>();
        for (let rot = 0; rot < 4; rot++) {
          seen.add(rockLook(kind, gx, gy, rot));
          expect(rockLook(kind, gx, gy, rot + 1)).toBe((rockLook(kind, gx, gy, rot) + 1) % ROCK_LOOKS[kind]);
        }
        expect(seen.size).toBe(ROCK_LOOKS[kind]);
        expect(rockLook(kind, gx, gy, 4)).toBe(rockLook(kind, gx, gy, 0));
        expect(rockLook(kind, gx, gy, 0)).toBe(rockSpotLook(kind, gx, gy));
      }
  });

  it('rockTurnFor zoekt de kwartslagen voor een vorm (zo zet de modellenplaat elke vorm neer)', () => {
    for (const kind of KINDS)
      for (const [gx, gy] of SPOTS.slice(0, 60))
        for (let look = 0; look < ROCK_LOOKS[kind]; look++) {
          const rot = rockTurnFor(kind, gx, gy, look);
          expect(rot).toBeGreaterThanOrEqual(0);
          expect(rot).toBeLessThan(4);
          expect(rockLook(kind, gx, gy, rot)).toBe(look);
        }
  });

  it('zonder te draaien krijg je toch van alles door elkaar: elke vorm komt vaak genoeg voor', () => {
    for (const kind of KINDS) {
      const count = new Array<number>(ROCK_LOOKS[kind]).fill(0);
      for (const [gx, gy] of SPOTS) count[rockSpotLook(kind, gx, gy)]++;
      // eerlijk verdeeld zou een kwart zijn; elke vorm minstens de helft daarvan
      for (const n of count) expect(n, `${kind}: ${count.join(', ')}`).toBeGreaterThan(SPOTS.length / ROCK_LOOKS[kind] / 2);
    }
  });

  it('kiezels die naast elkaar op één tegel liggen, zijn niet allemaal hetzelfde', () => {
    // op de meeste tegels hebben de vier kwarten minstens twee verschillende vormen
    let mixed = 0, tiles = 0;
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 12; x++) {
        const looks = new Set([[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]].map(([dx, dy]) => rockLook('pebbles', x + dx, y + dy, 0)));
        tiles++;
        if (looks.size >= 2) mixed++;
      }
    expect(mixed / tiles).toBeGreaterThan(0.8);
  });
});

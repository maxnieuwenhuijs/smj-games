import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
// eerst view.ts: dat bestand laadt rockview.ts en dinoview.ts, zoals in het spel
import { MATTE_MAT } from './view';
import { dressRock, rockParts, varyRock } from './rockview';
import { ROCK_LOOKS, rockTurnFor, type RockKind } from './rocks';
import { TOY_LIFT } from './data';
import { SLOPE } from './toymotion';

const KINDS = Object.keys(ROCK_LOOKS) as RockKind[];
/** Zo ver mag elke rots van zijn midden komen: een kwart tegel, een hele tegel, of zoals de gewone kei. */
const REACH: Record<RockKind, number> = { stone: 0.25, pebbles: 0.25, lavarock: 0.25, crag: 0.5, boulder: 0.45, rocks: 0.5, rock: 0.5 };

const box = (geos: THREE.BufferGeometry[]): THREE.Box3 => {
  const b = new THREE.Box3();
  for (const g of geos) {
    g.computeBoundingBox();
    b.union(g.boundingBox!);
  }
  return b;
};
const ray = new THREE.Raycaster(), seeAll = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
/** Hoe hoog een vorm is op plek (x, z): waar een lijn recht van boven hem het eerst raakt; -Infinity als hij er niet is. */
function heightAt(g: THREE.BufferGeometry, x: number, z: number): number {
  ray.set(new THREE.Vector3(x, 5, z), new THREE.Vector3(0, -1, 0));
  const hits = ray.intersectObject(new THREE.Mesh(g, seeAll));
  return hits.length ? Math.max(...hits.map(h => h.point.y)) : -Infinity;
}

describe('de vormen van de rotsen', () => {
  it('elke soort heeft een eigen vorm voor elke vorm behalve de gewone', () => {
    for (const kind of KINDS) {
      expect(rockParts(kind, 0), kind).toBeNull();
      for (let look = 1; look < ROCK_LOOKS[kind]; look++) {
        const parts = rockParts(kind, look);
        expect(parts, `${kind} ${look}`).not.toBeNull();
        expect(parts!.length).toBeGreaterThan(0);
        // steeds dezelfde vormen: één keer gemaakt, gedeeld door alle rotsen met die vorm
        expect(rockParts(kind, look)).toBe(parts);
      }
      expect(rockParts(kind, ROCK_LOOKS[kind])).toBeNull();
    }
  });

  it('alles is geverfd (één onderdeel per vorm); alleen de lavasteen gloeit er los bij', () => {
    for (const kind of KINDS)
      for (let look = 1; look < ROCK_LOOKS[kind]; look++)
        for (const [geo, mat] of rockParts(kind, look)!) {
          expect(geo.getAttribute('position').count).toBeGreaterThan(0);
          expect(geo.hasAttribute('normal')).toBe(true);
          if (mat === MATTE_MAT) expect(geo.hasAttribute('color'), `${kind} ${look}`).toBe(true);
          else {
            expect(kind).toBe('lavarock');
            expect((mat as THREE.MeshStandardMaterial).emissiveIntensity).toBeGreaterThan(0);
          }
        }
    // de natuur wordt per vorm in één keer getekend: de stenen en kiezels hebben er één onderdeel voor nodig
    for (const kind of ['stone', 'pebbles', 'crag', 'boulder', 'rock'] as const)
      for (let look = 1; look < ROCK_LOOKS[kind]; look++) expect(rockParts(kind, look)!.length).toBe(1);
  });

  it('elke vorm staat op de grond en blijft op zijn eigen plek', () => {
    for (const kind of KINDS)
      for (let look = 1; look < ROCK_LOOKS[kind]; look++) {
        const b = box(rockParts(kind, look)!.map(([geo]) => geo)), name = `${kind} ${look}`;
        // niet zwevend en niet diep in de grond
        expect(b.min.y, name).toBeLessThanOrEqual(0.005);
        expect(b.min.y, name).toBeGreaterThan(-0.06);
        for (const v of [b.min.x, b.max.x, b.min.z, b.max.z]) expect(Math.abs(v), name).toBeLessThanOrEqual(REACH[kind]);
      }
  });

  it('de rotsen om op te klimmen: de bovenste kei blijft even hoog en op dezelfde plek, en de onderste ook', () => {
    const step = SLOPE.step, top = TOY_LIFT.rocks!;
    for (let look = 1; look < ROCK_LOOKS.rocks; look++) {
      const parts = rockParts('rocks', look)!;
      // drie onderdelen, net als de gewone: onderdeel 1 is de kei die wiebelt als er een dier op stapt
      expect(parts.length).toBe(3);
      const upper = box([parts[1][0]]);
      expect(upper.min.y).toBeCloseTo(step, 3);
      expect(upper.max.y).toBeGreaterThanOrEqual(top - 1e-6);
      expect(upper.max.y).toBeLessThan(top + 0.02);
      // het midden van de bovenste kei is het punt waar hij om wiebelt (ROCK_TIP in view.ts)
      expect((upper.min.x + upper.max.x) / 2).toBeCloseTo(-0.06, 1);
      expect((upper.min.z + upper.max.z) / 2).toBeCloseTo(-0.04, 1);
      // waar de dieren staan: boven op de bovenste kei (binnen SLOPE.top van het midden) en op de onderste
      for (const [x, z] of [[-0.06, -0.04], [0.05, 0.05], [-0.15, -0.1], [0.1, -0.15]]) {
        expect(heightAt(parts[1][0], x, z), `${look}: ${x}, ${z}`).toBeGreaterThan(top - 0.002);
        expect(heightAt(parts[1][0], x, z), `${look}: ${x}, ${z}`).toBeLessThan(top + 0.006);
      }
      expect(heightAt(parts[0][0], 0, 0)).toBeCloseTo(step, 3);
    }
  });

  it('de rots om op te slapen: de dieren liggen nog even hoog als op de gewone rots', () => {
    for (let look = 1; look < ROCK_LOOKS.rock; look++) {
      const [[geo]] = rockParts('rock', look)!;
      // de plekjes uit BED_SLOTS (beds.ts): vier bovenop (op 0,22) en twee op de rand (op 0,12)
      for (const [x, z] of [[-0.11, 0.03], [0.15, -0.07], [0.04, 0.2], [-0.03, -0.21]]) {
        expect(heightAt(geo, x, z), `${look}: ${x}, ${z}`).toBeGreaterThan(0.215);
        expect(heightAt(geo, x, z), `${look}: ${x}, ${z}`).toBeLessThan(0.245);
      }
      // (de gewone rots is daar 0,065 tot 0,075 hoog: die plekjes liggen al op de schuine rand van de onderste laag)
      for (const [x, z] of [[0.34, 0.24], [-0.33, 0.26]]) {
        expect(heightAt(geo, x, z), `${look}: ${x}, ${z}`).toBeGreaterThan(0.05);
        expect(heightAt(geo, x, z), `${look}: ${x}, ${z}`).toBeLessThan(0.15);
      }
    }
  });

  it('een model krijgt de onderdelen van een andere vorm, en het voorbeeld kan weer terug', () => {
    const a = new THREE.BoxGeometry(), b = new THREE.SphereGeometry(), c = new THREE.ConeGeometry();
    const mat = new THREE.MeshBasicMaterial(), ghost = new THREE.MeshBasicMaterial();
    const group = new THREE.Group();
    group.add(new THREE.Mesh(a, mat), new THREE.Mesh(b, mat));
    group.children.forEach(o => (o.renderOrder = 5));
    // een vorm met één onderdeel meer: dat komt erbij, met dezelfde volgorde als de rest
    dressRock(group, [[c, mat], [a, mat], [b, mat, false]], ghost);
    expect(group.children.map(o => (o as THREE.Mesh).geometry)).toEqual([c, a, b]);
    expect(group.children.every(o => (o as THREE.Mesh).material === ghost && o.visible && o.renderOrder === 5)).toBe(true);
    // een vorm met minder onderdelen: wat over is, gaat uit
    dressRock(group, [[b, mat]]);
    expect((group.children[0] as THREE.Mesh).geometry).toBe(b);
    expect((group.children[0] as THREE.Mesh).material).toBe(mat);
    expect(group.children[0].castShadow).toBe(true);
    expect(group.children.slice(1).every(o => !o.visible)).toBe(true);
  });

  it('varyRock: een rots krijgt de vorm van zijn plek en zijn kwartslagen, iets anders blijft zoals het is', () => {
    const classic: [THREE.BufferGeometry, THREE.Material][] = [[new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()]];
    const fresh = (): THREE.Group => new THREE.Group().add(new THREE.Mesh(classic[0][0], classic[0][1]));
    // geen rots: niets
    const pond = fresh();
    varyRock(pond, 'pond', 3.5, 4.5, 2, classic);
    expect((pond.children[0] as THREE.Mesh).geometry).toBe(classic[0][0]);
    for (let look = 0; look < ROCK_LOOKS.rock; look++) {
      const bed = fresh(), turn = rockTurnFor('rock', 3.5, 4.5, look);
      varyRock(bed, 'rock', 3.5, 4.5, turn, classic);
      const want = rockParts('rock', look)?.[0][0] ?? classic[0][0];
      expect((bed.children[0] as THREE.Mesh).geometry).toBe(want);
      // het voorbeeld laat dezelfde vorm zien, doorzichtig
      const ghostMat = new THREE.MeshBasicMaterial(), ghost = fresh();
      varyRock(ghost, 'rock', 3.5, 4.5, turn, classic, ghostMat);
      expect((ghost.children[0] as THREE.Mesh).geometry).toBe(want);
      expect((ghost.children[0] as THREE.Mesh).material).toBe(ghostMat);
    }
  });
});

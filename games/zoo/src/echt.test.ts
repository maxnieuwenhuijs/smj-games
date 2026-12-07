import { describe, expect, it } from 'vitest';
import { SPECIES } from './data';
import type { RealAnimal } from './echt';

// De lijst met echte foto's en filmpjes (gemaakt door tools/echt/maak.py) en de bestanden die erbij horen.
// het spel zelf heeft geen Node-typen (tsc kent node:fs dan niet), de test draait wel in Node
// @ts-ignore
const fs = (await import('node:fs')) as { readFileSync: (url: URL, enc: string) => string; existsSync: (url: URL) => boolean };
const dir = new URL('../public/echt/', import.meta.url);
const list = JSON.parse(fs.readFileSync(new URL('echt.json', dir), 'utf8')) as Record<string, RealAnimal>;
const FREE = /^(CC0|Public domain|PD|CC BY(-SA)? [1-4]\.0|CC BY(-SA)? 2\.5)/i;

describe('het echte dier', () => {
  it('heeft voor elke diersoort echte foto\'s, en niets voor soorten die het spel niet kent', () => {
    expect(Object.keys(list).sort()).toEqual(Object.keys(SPECIES).sort());
    for (const real of Object.values(list)) expect(real.photos.length).toBeGreaterThanOrEqual(2);
  });

  it('zet bij elk beeld wie het maakte, met een vrije licentie en een link naar Wikimedia Commons', () => {
    for (const real of Object.values(list)) {
      for (const shot of [...real.photos, ...(real.film ? [real.film] : [])]) {
        expect(shot.license).toMatch(FREE);
        expect(shot.url).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
        expect(shot.by.length).toBeGreaterThan(0);
      }
    }
  });

  it('heeft alle bestanden echt in de map staan', () => {
    for (const real of Object.values(list)) {
      const files = [real.thumb, ...real.photos.map(p => p.src), ...(real.film ? [real.film.src, real.film.poster] : [])];
      for (const f of files) expect(fs.existsSync(new URL(f, dir)), f).toBe(true);
    }
  });
});

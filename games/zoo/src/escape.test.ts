import { describe, expect, it } from 'vitest';
import { ESCAPE_WAY, SPECIES, type SpeciesId } from './data';
import en from './en.json';
import nl from './nl.json';
import { allLines, fill, say, type Tr } from './lines';

const trOf = (strings: Record<string, string>): Tr => (key, vars) => fill(strings[key] ?? key, vars);

describe('de waarschuwing vlak voordat een dier ontsnapt', () => {
  it('de verzorger zegt dringend welk dier wil ontsnappen, in het Nederlands en het Engels', () => {
    for (const strings of [nl, en] as Record<string, string>[]) {
      const tr = trOf(strings), line = say.escaping(tr, 'zebra');
      expect(line.who).toBe('keeper');
      expect(line.mood).toBe('urgent');
      const text = tr(line.key, line.vars);
      expect(text).not.toMatch(/\{[a-zA-Z]+\}/);
      expect(text.toLowerCase()).toContain(tr('species.zebra.the').toLowerCase());
    }
    // de zin zegt dat het dier wil ontsnappen, niet dat het al weg is
    expect(nl['say.escaping']).not.toBe(nl['say.escaped']);
  });

  it('elke soort die kan ontsnappen heeft de zin (om in te spreken); een zeedier ontsnapt nooit', () => {
    const tr = trOf(nl as Record<string, string>), texts = new Set(allLines(tr).map(l => l.text));
    for (const sp of Object.keys(SPECIES) as SpeciesId[]) {
      const line = say.escaping(tr, sp), text = tr(line.key, line.vars);
      if (ESCAPE_WAY[sp]) expect(texts.has(text), sp).toBe(true);
      else expect(texts.has(text), sp).toBe(false);
    }
  });
});

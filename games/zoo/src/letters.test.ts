import { describe, expect, it } from 'vitest';
import { SCHOOL, letterSvg } from './letters';

describe('schoolletters', () => {
  it('heeft alle kleine letters van het alfabet', () => {
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') expect(SCHOOL[ch], ch).toBeTruthy();
  });

  it('tekent een letter als plaatje, en iets onbekends als tekst', () => {
    expect(letterSvg('a')).toContain('<svg');
    expect(letterSvg('?')).toContain('hl-text');
  });
});

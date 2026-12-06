import { describe, expect, it } from 'vitest';
import { LEVELS, SHOPS, onEdge, shopSpan, type ShopKind } from './data';
import { H, W } from './grid';
import { penTiles, pensNeed } from './space';

/** Eén gebouw van elk soort, en de extra kramen en wc's voor een vol park (zie 'Hoe meer gasten, hoe meer kramen'). */
const BUILDINGS = SHOPS.filter(k => !onEdge(k)).reduce((n, k) => n + shopSpan(k)[0] * shopSpan(k)[1], 0)
  + ([['foodstall', 5], ['drinkstall', 5], ['toilet', 7], ['icecream', 4], ['slide', 4]] as [ShopKind, number][]).reduce((n, [k, extra]) => n + extra * shopSpan(k)[0] * shopSpan(k)[1], 0);
/** Een kind bouwt ruim: anderhalf keer het kleinste verblijf (zie de rekensom in de BOUWPLAN). */
const ROOMY = 1.6;

describe('past alles in het park?', () => {
  it('een groot dier wil een groot verblijf: een dino meer dan een geit', () => {
    expect(penTiles('brachio', 2)).toBeGreaterThanOrEqual(32);
    expect(penTiles('trex', 2)).toBeGreaterThanOrEqual(28);
    expect(penTiles('raptor', 4)).toBeGreaterThanOrEqual(12);
    expect(penTiles('goat', 3)).toBeLessThan(penTiles('tricera', 3));
    // een bak van glas: alleen de ruimte telt
    expect(penTiles('mosa', 2)).toBe(28);
  });

  it('aan het eind van Dinoland passen alle dieren die moeten blijven, met plek voor gebouwen en paden', () => {
    const at50 = pensNeed(LEVELS, 49), at60 = pensNeed(LEVELS, LEVELS.length - 1, ['trex']);
    // de dino's zijn groot: aan het eind is er een flink stuk meer nodig dan na de verre landen
    expect(at60.kinds).toBeGreaterThan(at50.kinds);
    expect(at60.tiles).toBeGreaterThan(at50.tiles * 1.3);
    // ook wie ruim bouwt, houdt minstens twee vijfde van het park over voor de paden: zo ruim als het park bij level
    // 50 was, met de stroken van 18 (toen bleef er ruim de helft over)
    const free = 1 - (at60.tiles * ROOMY + BUILDINGS) / (W * H);
    expect(free).toBeGreaterThan(0.4);
    const before = 1 - (at50.tiles * ROOMY + BUILDINGS) / (64 * 46);
    expect(free).toBeGreaterThan(before - 0.1);
  });
});

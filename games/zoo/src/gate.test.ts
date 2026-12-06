import { describe, expect, it } from 'vitest';
import { FEATURE, WISH_FIRST, WISH_ORDER, wishOrder } from './data';
import nl from './nl.json';
import { REACH_WHYS, fill, say, wishLine, type Tr } from './lines';

const tr: Tr = (key, vars) => fill((nl as Record<string, string>)[key] ?? key, vars);

describe('de wens om een poort voor het personeel', () => {
  it('hoort bij de wensen en gaat niet voor: het is een lichte wens, net als warmte of een waterfilter', () => {
    expect(WISH_ORDER).toContain('gate');
    expect(WISH_FIRST).not.toContain('gate');
    // elke dag staat hij precies één keer in het lijstje van een dier
    for (let day = 0; day < 9; day++) expect(wishOrder(4242, day).filter(k => k === 'gate')).toHaveLength(1);
  });

  it('komt pas als je personeel kunt aannemen: dan kun je ook een poort bouwen', () => {
    // (de poort staat bij Hek vanaf FEATURE.keeper, zie fenceOptions in game.ts)
    expect(FEATURE.keeper).toBeGreaterThan(0);
  });

  it('de uitleg is de zin van de bouwer over het personeel, voor elke reden een eigen zin', () => {
    expect(wishLine(tr, 'gate', 'zebra', null, false)).toEqual(say.noGate());
    expect(tr(say.noGate().key)).toContain('poort');
    const texts = new Set(REACH_WHYS.map(why => tr(say.cantReach(why).key)));
    expect(texts.size).toBe(REACH_WHYS.length);
    for (const text of texts) expect(text).not.toMatch(/^say\./);
  });
});

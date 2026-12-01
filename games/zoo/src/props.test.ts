import { describe, expect, it } from 'vitest';
import { FEATURE, PARK_PROPS, PROP, WILD_KINDS, WILD_PROPS, wildProps } from './data';

describe('natuur komt stap voor stap vrij', () => {
  it('begint met vier dingen, van elke soort natuur minstens een', () => {
    const start = wildProps(FEATURE.wild);
    expect(start).toEqual(['tuft', 'daisies', 'stone', 'oak']);
    for (const kind of WILD_KINDS) expect(start.some(k => PROP[k].wild === kind)).toBe(true);
    // waar de tuinman mee plant: een hele boom, en van planten en stenen iets kleins
    expect(start.some(k => PROP[k].wild === 'tree' && PROP[k].size === 2)).toBe(true);
    expect(start.some(k => PROP[k].wild === 'stone' && PROP[k].size === 1)).toBe(true);
    expect(start.some(k => PROP[k].wild === 'plant' && PROP[k].size === 1)).toBe(true);
  });

  it('de rest komt er een voor een bij, nooit tegelijk met iets kleins voor het park', () => {
    const later = WILD_PROPS.filter(k => PROP[k].from !== undefined).map(k => PROP[k].from!);
    expect(later.length).toBe(WILD_PROPS.length - 4);
    expect(new Set(later).size).toBe(later.length);
    for (const from of later) {
      expect(from).toBeGreaterThan(FEATURE.wild);
      expect(PARK_PROPS.some(k => PROP[k].from === from)).toBe(false);
    }
    let seen = 4;
    for (let done = FEATURE.wild; done <= 50; done++) {
      const n = wildProps(done).length;
      expect(n - seen).toBeLessThanOrEqual(1);
      seen = n;
    }
    expect(wildProps(30)).toEqual(WILD_PROPS);
  });
});

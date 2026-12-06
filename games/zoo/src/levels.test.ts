import { describe, expect, it } from 'vitest';
import { LEVELS, bonusSpecies, unlockedSpecies, type Goal } from './data';
import { emptyStats, keptAnimals, levelDone, missingAnimals } from './levels';

const need = (kept: Goal[], sp: string): number | undefined => kept.find(g => g.species === sp)?.n;

describe('dieren van eerdere levels', () => {
  it('in het eerste level hoeft er nog niets te blijven', () => {
    expect(keptAnimals(LEVELS, 0)).toEqual([]);
    expect(keptAnimals(LEVELS, 1)).toEqual([]);
  });

  it('onthoudt het grootste aantal waar een eerder level om vroeg', () => {
    // level 2 vraagt om twee varkens (een tweetal), level 4 om drie blije schapen, level 7 om drie blije geiten
    const kept = keptAnimals(LEVELS, 7);
    expect(need(kept, 'pig')).toBe(2);
    expect(need(kept, 'sheep')).toBe(3);
    expect(need(kept, 'goat')).toBe(3);
    // het level waar je nu bent telt nog niet mee: om de alpaca vraagt pas level 8 (samen met de geit)
    expect(need(kept, 'alpaca')).toBeUndefined();
    expect(need(keptAnimals(LEVELS, 8), 'alpaca')).toBe(1);
  });

  it('vraagt alleen om dieren die je al kunt hebben', () => {
    for (let lv = 0; lv <= LEVELS.length; lv++) {
      // (de zeedieren en de dino's die erbij komen, zie BONUS)
      const have = new Set<string>([...unlockedSpecies(lv), ...bonusSpecies(lv)]);
      for (const g of keptAnimals(LEVELS, lv)) {
        expect(g.type).toBe('animals');
        expect(have.has(g.species!), `${g.species} in level ${lv + 1}`).toBe(true);
      }
    }
  });

  it('je kunt niet verder als een dier van een eerder level weg is', () => {
    const level = LEVELS[3]; // paden, drie blije schapen, gasten
    const kept = keptAnimals(LEVELS, 3);
    const s = emptyStats();
    s.paths = 6;
    s.guests = 3;
    s.happy.sheep = 3;
    s.animals = { sheep: 3, cow: 2, pig: 1 };
    // een van de twee varkens van level 2 is weg
    expect(levelDone(level, s)).toBe(true);
    expect(missingAnimals(kept, s).map(g => g.species)).toEqual(['pig']);
    expect(levelDone(level, s, kept)).toBe(false);
    // terug in een verblijf: dan wel
    s.animals.pig = 2;
    expect(missingAnimals(kept, s)).toEqual([]);
    expect(levelDone(level, s, kept)).toBe(true);
  });
});

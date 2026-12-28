import { describe, expect, it } from 'vitest';
import { ITEM_LETTER_KEY, LEVELS, LEVEL_GOAL } from './levels';

describe('hazır müfredat', () => {
  it('B1-B5 sırayla, tuşları ve hedefi', () => {
    expect(LEVELS.map((l) => [l.id, l.keys])).toEqual([
      ['b1', ['Space']],
      ['b2', ['Space', 'Enter']],
      ['b3', ['ArrowRight', 'ArrowLeft']],
      ['b4', ['Digit1', 'Digit2', 'Digit3']],
      ['b5', [ITEM_LETTER_KEY]],
    ]);
    expect(LEVEL_GOAL).toBe(5);
    expect(LEVELS.every((l) => l.goal === LEVEL_GOAL)).toBe(true);
  });
});

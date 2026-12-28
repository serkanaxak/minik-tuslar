import type { TopicId } from '.';

/** Hazır ve özel bölüm aynı tür (`customLevels`: `keys`, `goal`). */
export interface Level {
  id: string;
  /** Sırayla hedef olan `KeyboardEvent.code` değerleri */
  keys: readonly string[];
  /** Geçmek için doğru basış */
  goal: number;
  /** Özel bölümün konusu; hazır bölümde ayardaki konular */
  topic?: TopicId;
}

/** Tuş yerine: gelecek öğenin baş harfi (B5) */
export const ITEM_LETTER_KEY = 'ItemLetter';

export const LEVEL_GOAL = 5;

const preset = (id: string, ...keys: string[]): Level => ({
  id,
  keys,
  goal: LEVEL_GOAL,
});

/** Hazır müfredat, sırayla. */
export const LEVELS: readonly Level[] = [
  preset('b1', 'Space'),
  preset('b2', 'Space', 'Enter'),
  preset('b3', 'ArrowRight', 'ArrowLeft'),
  preset('b4', 'Digit1', 'Digit2', 'Digit3'),
  preset('b5', ITEM_LETTER_KEY),
];

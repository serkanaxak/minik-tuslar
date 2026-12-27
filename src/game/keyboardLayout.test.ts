import { describe, expect, it } from 'vitest';
import { TOPICS } from '../content';
import { isCapOf, keyboardRows } from './keyboardLayout';

const items = TOPICS.flatMap((t) => t.items);

describe('klavye çizimi', () => {
  it.each([
    ['tr', items.map((i) => i.letterTr)],
    ['en', items.map((i) => i.letterEn)],
  ] as const)('%s: bütün öğe harflerinin tek bir yeri var', (lang, letters) => {
    const caps = keyboardRows(lang).flat();
    for (const key of new Set(letters)) {
      const found = caps.filter((c) => isCapOf(c, { code: 'ItemLetter', key }));
      expect(found, key).toHaveLength(1);
    }
  });

  it('hazır bölümlerin tuşları çizimde; her sıra aynı genişlikte', () => {
    for (const lang of ['tr', 'en'] as const) {
      const rows = keyboardRows(lang);
      for (const code of [
        'Space',
        'Enter',
        'ArrowLeft',
        'ArrowRight',
        'Digit3',
      ]) {
        expect(rows.flat().filter((c) => c.code === code)).toHaveLength(1);
      }
      for (const row of rows) {
        expect(row.reduce((sum, c) => sum + c.width, 0)).toBe(15);
      }
    }
  });
});

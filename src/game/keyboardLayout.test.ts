import { describe, expect, it } from 'vitest';
import { TOPICS } from '../content';
import { orderKeys } from '../domain/customLevels';
import { isCapOf, keyboardRows, keyLabel } from './keyboardLayout';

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

  it('özel bölümde seçilebilen her çizili tuş tanınır; yazısı yerinden', () => {
    for (const lang of ['tr', 'en'] as const) {
      const codes = keyboardRows(lang)
        .flat()
        .flatMap((c) => (c.letter ? [c.code] : []));
      expect(orderKeys(codes)).toHaveLength(codes.length);
    }
    expect(keyLabel('Semicolon', 'tr')).toBe('Ş');
    expect(keyLabel('Quote', 'both')).toBe('İ');
    // ABD çiziminde olmayan yer: TR Q'daki harf
    expect(keyLabel('Semicolon', 'en')).toBe('Ş');
    expect(keyLabel('Digit4', 'en')).toBe('4');
  });

  it('yukarı ok istenince aşağı okun üstüne gelir, sıra genişliği aynı', () => {
    const rows = keyboardRows('tr', true);
    const left = (code: string) => {
      const row = rows.find((r) => r.some((c) => c.code === code))!;
      return row
        .slice(
          0,
          row.findIndex((c) => c.code === code),
        )
        .reduce((sum, c) => sum + c.width, 0);
    };
    expect(left('ArrowUp')).toBe(left('ArrowDown'));
    for (const row of rows) {
      expect(row.reduce((sum, c) => sum + c.width, 0)).toBe(15);
    }
  });
});

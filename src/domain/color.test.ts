import { describe, expect, it } from 'vitest';
import { COLORS } from '../content';
import { lightTone } from './color';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

describe('açık ton', () => {
  it('rengi beyazla karıştırır', () => {
    expect(lightTone('#000000')).toBe('#cccccc');
    expect(lightTone('#ffffff')).toBe('#ffffff');
    expect(lightTone('#ff0000')).toBe('#ffcccc');
  });

  it('bütün renklerin tonu açıktır', () => {
    for (const c of COLORS) {
      expect(luminance(lightTone(c.hex)), c.id).toBeGreaterThan(0.6);
    }
  });
});

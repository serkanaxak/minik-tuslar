import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import { tr } from '../i18n/tr';
import { GUIDES, guideById } from './guides';

describe('rehber listesi (D-073)', () => {
  it('eksik, boş, bilinmeyen ve yanlış türde değerde oyuncak ayı', () => {
    for (const value of [undefined, null, '', 'dinosaur', 3, {}, ['cat']]) {
      expect(guideById(value).id).toBe('teddy-bear');
    }
    expect(guideById('robot').id).toBe('robot');
  });

  it('altı görselin dosyası, lisans satırı ve TR/EN adı var', () => {
    const licenses = readFileSync('assets/LICENSES.md', 'utf8');
    expect(GUIDES.map((g) => g.id)).toEqual([
      'teddy-bear',
      'cat',
      'dog',
      'rabbit',
      'panda',
      'robot',
    ]);
    for (const g of GUIDES) {
      expect(existsSync(`public/${g.image}`)).toBe(true);
      expect(licenses).toContain(`public/${g.image}`);
      expect(tr[g.nameKey].trim()).not.toBe('');
      expect(en[g.nameKey].trim()).not.toBe('');
    }
  });
});

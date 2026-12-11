import { describe, expect, it } from 'vitest';
import { tr } from './tr';
import { en } from './en';

describe('i18n sözlükleri', () => {
  it('tr ve en aynı anahtar kümesine sahip', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(tr).sort());
  });

  it('hiçbir değer boş değil', () => {
    for (const dict of [tr, en]) {
      for (const value of Object.values(dict)) {
        expect(value.trim()).not.toBe('');
      }
    }
  });
});

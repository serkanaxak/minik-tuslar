import { describe, expect, it } from 'vitest';
import { matchName } from './nameMatch';

const NAMES = [
  { id: 'irem', text: 'İrem' },
  { id: 'irmak', text: 'Irmak' },
  { id: 'omer', text: 'Ömer' },
  { id: 'ada', text: 'Ada' },
];

describe('hazır ad eşleme (D-043)', () => {
  it('boşluk kırpılır, Türkçe küçük harfle tam eşleşir (İ, I)', () => {
    expect(matchName('İrem', NAMES)).toBe('irem');
    expect(matchName('  İREM ', NAMES)).toBe('irem');
    expect(matchName('IRMAK', NAMES)).toBe('irmak');
    expect(matchName('ırmak', NAMES)).toBe('irmak');
  });

  it('ayrık yazılmış aksan (NFD) da eşleşir', () => {
    expect(matchName('Ömer'.normalize('NFD'), NAMES)).toBe('omer');
    expect(matchName('İrem'.normalize('NFD'), NAMES)).toBe('irem');
  });

  it('ı/i ve aksanlı/aksansız ayrımı korunur', () => {
    expect(matchName('Omer', NAMES)).toBeNull();
    expect(matchName('Irem', NAMES)).toBeNull();
    expect(matchName('İrmak', NAMES)).toBeNull();
  });

  it('boş, parça ya da listede olmayan ad: null', () => {
    expect(matchName('', NAMES)).toBeNull();
    expect(matchName('   ', NAMES)).toBeNull();
    expect(matchName('Ad', NAMES)).toBeNull();
    expect(matchName('Ada Nur', NAMES)).toBeNull();
  });
});

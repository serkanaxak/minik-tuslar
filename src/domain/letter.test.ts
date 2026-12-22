import { describe, expect, it } from 'vitest';
import { NUMBERS } from '../content';
import type { TopicId } from '../content';
import { letterPick, matchesLetter } from './letter';
import type { LetterCursors } from './letter';
import type { Language } from './settings';
import type { PlaylistEntry } from './settings';

const mk = (
  topic: TopicId,
  id: string,
  letterTr: string,
  letterEn: string,
): PlaylistEntry => ({
  topic,
  item: { id, tr: id, en: id, letterTr, letterEn, image: `${id}.svg` },
});

const entries = [
  mk('animals', 'cow', 'İ', 'C'),
  mk('animals', 'cat', 'K', 'C'),
  mk('animals', 'duck', 'Ö', 'D'),
  mk('animals', 'fish', 'I', 'F'),
  mk('animals', 'bee', 'Ç', 'B'),
  mk('animals', 'sheep', 'Ş', 'S'),
  mk('animals', 'owl', 'Ü', 'O'),
  mk('vehicles', 'truck', 'K', 'T'),
];
const numbers: PlaylistEntry[] = NUMBERS.map((item) => ({
  topic: 'numbers',
  item,
}));

function pick(
  key: string,
  lang: Language = 'tr',
  cursors: LetterCursors = {},
  code = '',
) {
  return letterPick({ key, code }, lang, entries, numbers, cursors);
}
const id = (...args: Parameters<typeof pick>) =>
  pick(...args)?.entry.item.id ?? null;

describe('letterPick (D-023)', () => {
  it('TR: i→İ, ı→I, ç ş ö ü', () => {
    expect(id('i')).toBe('cow');
    expect(id('ı')).toBe('fish');
    expect(id('ç')).toBe('bee');
    expect(id('ş')).toBe('sheep');
    expect(id('ö')).toBe('duck');
    expect(id('ü')).toBe('owl');
  });

  it('büyük harf / Shift aynı sonucu verir', () => {
    expect(id('İ')).toBe('cow');
    expect(id('I')).toBe('fish');
    expect(id('Ö')).toBe('duck');
    expect(id('K')).toBe('cat');
  });

  it('"ikisi" dilinde TR harfleri', () => {
    expect(id('i', 'both')).toBe('cow');
  });

  it('EN: letterEn kullanılır; TR klavyedeki ı ve İ de I sayılır', () => {
    expect(id('c', 'en')).toBe('cow');
    expect(id('f', 'en')).toBe('fish');
    expect(id('i', 'en')).toBeNull();
    expect(id('İ', 'en')).toBeNull();
  });

  it('aynı harfte öğeler konular arasında sırayla döner', () => {
    let cursors: LetterCursors = {};
    const seen: string[] = [];
    for (let i = 0; i < 3; i++) {
      const r = pick('k', 'tr', cursors)!;
      seen.push(r.entry.item.id);
      cursors = r.cursors;
    }
    expect(seen).toEqual(['cat', 'truck', 'cat']);
  });

  it('harflerin sırası birbirinden bağımsız', () => {
    const afterK = pick('k')!.cursors;
    const afterI = pick('i', 'tr', afterK)!.cursors;
    expect(id('k', 'tr', afterI)).toBe('truck');
  });

  it('rakam 1-9 ve 0 (=10), sayılar seçili olmasa da', () => {
    expect(pick('1')!.entry.topic).toBe('numbers');
    expect(id('1')).toBe('one');
    expect(id('3')).toBe('three');
    expect(id('9')).toBe('nine');
    expect(id('0')).toBe('ten');
  });

  it('Shift ile rakam ve sayısal tuş takımı: code ile tanınır', () => {
    expect(id('^', 'tr', {}, 'Digit3')).toBe('three');
    expect(id('&', 'en', {}, 'Digit1')).toBe('one');
    expect(id('5', 'tr', {}, 'Numpad5')).toBe('five');
  });

  it('eşleşmeyen ve özel tuşlar null ("sıradaki")', () => {
    for (const key of ['z', 'Enter', ' ', 'ArrowLeft', 'Shift', '.', 'Dead']) {
      expect(id(key)).toBeNull();
    }
    // NumLock kapalı tuş takımı rakam değildir.
    expect(id('End', 'tr', {}, 'Numpad1')).toBeNull();
  });
});

describe('matchesLetter (D-053)', () => {
  const m = (key: string, target: string, code = '') =>
    matchesLetter({ key, code }, target);

  it.each([
    ['K', 'k'],
    ['İ', 'i'],
    ['I', 'ı'],
    ['Ç', 'ç'],
    ['Ş', 'ş'],
    // ABD klavyesindeki karşılığı
    ['Ç', 'c'],
    ['Ğ', 'g'],
    ['İ', 'I'],
    ['I', 'i'],
    ['Ö', 'o'],
    ['Ş', 's'],
    ['Ü', 'u'],
  ])('%s sorusu "%s" ile geçer', (target, key) => {
    expect(m(key, target)).toBe(true);
  });

  it.each([
    ['K', 'm'],
    // tersine eşleme yok
    ['C', 'ç'],
    ['S', 'ş'],
    ['K', 'Shift'],
    ['K', ''],
  ])('%s sorusu "%s" ile geçmez', (target, key) => {
    expect(m(key, target)).toBe(false);
  });

  it('rakam: tuş, sayı takımı ve AZERTY sırası', () => {
    expect(m('3', '3', 'Digit3')).toBe(true);
    expect(m('3', '3', 'Numpad3')).toBe(true);
    expect(m('"', '3', 'Digit3')).toBe(true);
    expect(m('4', '3', 'Digit4')).toBe(false);
    expect(m('k', '3', 'KeyK')).toBe(false);
  });
});

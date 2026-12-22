import type { Language, PlaylistEntry } from './settings';

/** Harf başına kaç kez seçildiği: aynı harfte öğeler sırayla döner. */
export type LetterCursors = Readonly<Record<string, number>>;

export interface KeyInput {
  /** KeyboardEvent.key */
  key: string;
  /** KeyboardEvent.code */
  code: string;
}

/** Basılan rakam (0-9); Shift'li ya da AZERTY rakam sırası `code` ile tanınır. */
function digitOf({ key, code }: KeyInput): number | null {
  if (/^[0-9]$/.test(key)) return Number(key);
  const m = /^Digit([0-9])$/.exec(code);
  return m ? Number(m[1]) : null;
}

/** ABD klavyesinde karşılığı da sayılan Türkçe harfler (D-053). */
const US_KEYS: Record<string, string> = {
  Ç: 'C',
  Ğ: 'G',
  İ: 'I',
  I: 'İ',
  Ö: 'O',
  Ş: 'S',
  Ü: 'U',
};

/**
 * Basılan tuş sorulan harf ya da rakam mı. Harf Türkçe büyük harfle
 * karşılaştırılır; ABD düzeninde "i" (→ İ) hem İ hem I sayılır.
 */
export function matchesLetter(input: KeyInput, target: string): boolean {
  if (/^[0-9]$/.test(target)) return digitOf(input) === Number(target);
  if (input.key.length !== 1) return false;
  const letter = input.key.toLocaleUpperCase('tr');
  const us = US_KEYS[target];
  return letter === target || (us !== undefined && letter === us);
}

/** Addan sorulabilen harfler: Ğ dışında Türkçe alfabe (D-055, D-056). */
export const NAME_LETTERS: readonly string[] = [
  ...'ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ',
];

const HATS: Record<string, string> = { Â: 'A', Î: 'İ', Û: 'U' };

/**
 * Yazılı adın ilk harfi, Türkçe büyük harfle; sorulamayan harf (Q, rakam,
 * simge, başka alfabe) ya da boş ad null.
 */
export function nameLetter(name: string): string | null {
  const [first = ''] = name.normalize('NFC').trim();
  const upper = first.toLocaleUpperCase('tr');
  const letter = HATS[upper] ?? upper;
  return NAME_LETTERS.includes(letter) ? letter : null;
}

/**
 * Harfe göre mod (D-023). Eşleşme yoksa null: çağıran "sıradaki" gibi davranır.
 * `cursors` yalnız öğe gerçekten gösterilirse saklanmalı.
 */
export function letterPick(
  input: KeyInput,
  language: Language,
  entries: readonly PlaylistEntry[],
  numbers: readonly PlaylistEntry[],
  cursors: LetterCursors,
): { entry: PlaylistEntry; cursors: LetterCursors } | null {
  const digit = digitOf(input);
  if (digit !== null) {
    const value = digit === 0 ? 10 : digit;
    const entry = numbers.find(
      (e) => 'value' in e.item && e.item.value === value,
    );
    return entry ? { entry, cursors } : null;
  }
  if (input.key.length !== 1) return null;
  const en = language === 'en';
  // TR klavyede Shift+i "İ" verir; EN harflerinde I sayılır.
  const letter = en
    ? input.key.toLocaleUpperCase('en').replace('İ', 'I')
    : input.key.toLocaleUpperCase('tr');
  const matches = entries.filter(
    (e) => (en ? e.item.letterEn : e.item.letterTr) === letter,
  );
  if (matches.length === 0) return null;
  const seen = cursors[letter] ?? 0;
  return {
    entry: matches[seen % matches.length]!,
    cursors: { ...cursors, [letter]: seen + 1 },
  };
}

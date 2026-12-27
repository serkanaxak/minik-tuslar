import { ITEM_LETTER_KEY } from '../content/levels';
import type { LevelTarget } from '../domain/levels';
import type { Language } from '../domain/settings';
import { tr } from '../i18n/tr';

/** Klavye çiziminin bir kutusu; genişlik tuş birimiyle. */
export interface Cap {
  code: string;
  width: number;
  /** Harf tuşlarında üstteki büyük harf */
  letter?: string;
}

const cap = (code: string, width = 1): Cap => ({ code, width });

const letters = (codes: string, chars: string): Cap[] =>
  codes.split(' ').map((code, i) => {
    const letter = chars[i]!;
    return { code, width: 1, letter };
  });

const TOP = 'KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP';
const HOME = 'KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL';
const BOTTOM = 'KeyZ KeyX KeyC KeyV KeyB KeyN KeyM';

function layout(top: Cap[], home: Cap[], bottom: Cap[]): Cap[][] {
  return [
    [
      cap('Backquote'),
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => cap(`Digit${n}`)),
      cap('Minus'),
      cap('Equal'),
      cap('Backspace', 2),
    ],
    [cap('Tab', 1.5), ...top, cap('Backslash', 1.5)],
    [cap('CapsLock', 1.75), ...home, cap('Enter', 2.25)],
    [cap('ShiftLeft', 2.25), ...bottom, cap('ShiftRight', 2.75)],
    [
      cap('ControlLeft', 1.25),
      cap('MetaLeft', 1.25),
      cap('AltLeft', 1.25),
      cap('Space', 5.75),
      cap('AltRight', 1.25),
      cap('ControlRight', 1.25),
      cap('ArrowLeft'),
      cap('ArrowDown'),
      cap('ArrowRight'),
    ],
  ];
}

const TR_Q = layout(
  letters(`${TOP} BracketLeft BracketRight`, 'QWERTYUIOPĞÜ'),
  letters(`${HOME} Semicolon Quote`, 'ASDFGHJKLŞİ'),
  [...letters(`${BOTTOM} Comma Period`, 'ZXCVBNMÖÇ'), cap('Slash')],
);

const US = layout(
  [...letters(TOP, 'QWERTYUIOP'), cap('BracketLeft'), cap('BracketRight')],
  [...letters(HOME, 'ASDFGHJKL'), cap('Semicolon'), cap('Quote')],
  [...letters(BOTTOM, 'ZXCVBNM'), cap('Comma'), cap('Period'), cap('Slash')],
);

/**
 * Yukarı ok yalnız bölümde geçince çizilir: sağ Shift daralır, ok aşağı okun
 * üstüne gelir.
 */
const withUp = (rows: Cap[][]) =>
  rows.map((row) =>
    row.flatMap((c) =>
      c.code === 'ShiftRight'
        ? [cap('ShiftRight', 0.75), cap('ArrowUp'), cap('ShiftEnd')]
        : [c],
    ),
  );

/** Dil "en" ise ABD, yoksa Türkçe Q. */
export function keyboardRows(
  language: Language,
  arrowUp = false,
): readonly (readonly Cap[])[] {
  const rows = language === 'en' ? US : TR_Q;
  return arrowUp ? withUp(rows) : rows;
}

/** Harf ve rakam tuşlarının yazısı; dilin klavyesinde yoksa TR Q'daki. */
export function keyLabel(code: string, language: Language): string {
  const find = (rows: readonly (readonly Cap[])[]) =>
    rows.flat().find((c) => c.code === code)?.letter;
  return (
    find(keyboardRows(language)) ??
    find(TR_Q) ??
    code.replace(/^(Digit|Numpad(?=[0-9])|Key)/, '')
  );
}

/** Harf ve rakam kendi adıyla okunur; öbür tuşların adı i18n'den. */
const NAMES: Record<string, string> = {
  Space: tr.keySpace,
  Enter: tr.keyEnter,
  NumpadEnter: tr.keyEnter,
  ArrowLeft: tr.arrowLeft,
  ArrowRight: tr.arrowRight,
  ArrowUp: tr.arrowUp,
  ArrowDown: tr.arrowDown,
};

export const keyName = (code: string, language: Language): string =>
  NAMES[code] ?? keyLabel(code, language);

/** Hedefin çizimdeki kutusu: baş harfte harfle, rakamda üst sıradan. */
export function isCapOf(box: Cap, { code, key }: LevelTarget): boolean {
  if (code === ITEM_LETTER_KEY) return box.letter === key;
  if (code === 'NumpadEnter') return box.code === 'Enter';
  return box.code === code.replace(/^Numpad(?=[0-9])/, 'Digit');
}

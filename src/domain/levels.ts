import { NUMBERS } from '../content';
import { ITEM_LETTER_KEY, LEVELS } from '../content/levels';
import type { Level } from '../content/levels';
import { matchesLetter } from './letter';
import type { KeyInput } from './letter';
import { INITIAL_STATE, isCooling, press } from './press';
import type { GameState } from './press';
import type { Language, PlaylistEntry, ProfileSettings } from './settings';

/** Bu kadar yanlışta öğe yine gelir, sayılmaz (D-072). */
export const WRONG_LIMIT = 5;

export interface LevelState {
  level: Level;
  /** Konu sırası ve bekleme; bölümden bölüme taşınır */
  game: GameState;
  /** Sayılan doğru basış; hedef tuş bununla döner */
  correct: number;
  /** Son doğru basıştan ya da gelen öğeden beri yanlış */
  wrong: number;
}

/**
 * Parlayan tuş. Dokunmatikte dairenin basışı olarak `levelPress`e aynen
 * verilebilir. Baş harfte `code` = ITEM_LETTER_KEY, `key` = harf.
 */
export type LevelTarget = KeyInput;

export type LevelEffect =
  | {
      type: 'showItem';
      entry: PlaylistEntry;
      /** Renk: bu gelişte nesne görseli (D-025) */
      alt: boolean;
      /** false: 5 yanlıştan sonra gelen öğe */
      counted: boolean;
      /** Bu basışla bölüm bitti */
      levelDone: boolean;
      /** Doğru basılan ok */
      direction?: 'left' | 'right';
    }
  | { type: 'wrong'; target: LevelTarget }
  | { type: 'bubble' };

export function startLevel(
  level: Level,
  game: GameState = INITIAL_STATE,
): LevelState {
  return { level, game, correct: 0, wrong: 0 };
}

/** Sıradaki hazır bölüm; sonuncudan (ve listede olmayandan) sonra kendisi. */
export function nextLevel(
  level: Level,
  levels: readonly Level[] = LEVELS,
): Level {
  const at = levels.findIndex((l) => l.id === level.id);
  return (at >= 0 && levels[at + 1]) || level;
}

/**
 * Geçilen bölümden sonraki. Bekleme ve sayaçlar taşınır; konu değiştiyse öğe
 * sırası başa döner (eski listedeki yer yeni listede anlamsız).
 */
export function advanceLevel(
  { level, game }: LevelState,
  levels: readonly Level[] = LEVELS,
): LevelState {
  const next = nextLevel(level, levels);
  return startLevel(
    next,
    next.topic === level.topic ? game : { ...game, index: null },
  );
}

/** Şu anki hedef; tuş ya da öğe yoksa null. */
export function levelTarget(
  { level, game, correct }: LevelState,
  entries: readonly PlaylistEntry[],
  language: Language,
): LevelTarget | null {
  const code = level.keys[correct % level.keys.length];
  if (code === undefined) return null;
  if (code === ITEM_LETTER_KEY) {
    // `press` ile aynı "sıradaki"
    const next = game.index === null ? 0 : (game.index + 1) % entries.length;
    const item = entries[next]?.item;
    if (!item) return null;
    return { code, key: language === 'en' ? item.letterEn : item.letterTr };
  }
  if (code === 'Space') return { code, key: ' ' };
  return { code, key: /^(?:Digit|Numpad|Key)(.)$/.exec(code)?.[1] ?? code };
}

const digitOfCode = (code: string) =>
  /^(?:Digit|Numpad)([0-9])$/.exec(code)?.[1];

function matches(input: KeyInput, { code, key }: LevelTarget): boolean {
  if (code === ITEM_LETTER_KEY) return matchesLetter(input, key);
  const digit = digitOfCode(code);
  if (digit !== undefined) return matchesLetter(input, digit);
  if (code === 'Enter' && input.code === 'NumpadEnter') return true;
  return input.code === code;
}

/** Rakam hedefinde konu yerine gelen sayı öğesi (0 = 10, D-023). */
function numberEntry(code: string): PlaylistEntry | undefined {
  const digit = digitOfCode(code);
  if (digit === undefined) return undefined;
  const item = NUMBERS.find((n) => n.value === (Number(digit) || 10));
  return item && { topic: 'numbers', item };
}

export function levelPress(
  state: LevelState,
  input: KeyInput,
  now: number,
  settings: Pick<ProfileSettings, 'cooldownMs' | 'everyKeyNew' | 'language'>,
  entries: readonly PlaylistEntry[],
): { state: LevelState; effect: LevelEffect } {
  const bubble = { state, effect: { type: 'bubble' } as const };
  const { level, game } = state;
  const target = levelTarget(state, entries, settings.language);
  if (!target || entries.length === 0 || state.correct >= level.goal) {
    return bubble;
  }
  if (isCooling(game, now, settings)) return bubble;

  const counted = matches(input, target);
  if (!counted && state.wrong + 1 < WRONG_LIMIT) {
    return {
      state: { ...state, wrong: state.wrong + 1 },
      effect: { type: 'wrong', target },
    };
  }

  const items = entries.map((e) => e.item);
  const number = counted ? numberEntry(target.code) : undefined;
  const r = press(
    game,
    now,
    settings,
    items,
    number && { item: number.item, cursors: game.cursors ?? {} },
  );
  if (r.effect.type !== 'showItem') return bubble;

  const correct = state.correct + (counted ? 1 : 0);
  const effect: LevelEffect = {
    type: 'showItem',
    entry: number ?? entries[r.state.index!]!,
    alt: r.effect.alt ?? false,
    counted,
    levelDone: correct >= level.goal,
  };
  if (counted && target.code === 'ArrowLeft') effect.direction = 'left';
  if (counted && target.code === 'ArrowRight') effect.direction = 'right';
  return {
    state: {
      level,
      // Rakam konunun sırasını ilerletmez.
      game: number ? { ...r.state, index: game.index } : r.state,
      correct,
      wrong: 0,
    },
    effect,
  };
}

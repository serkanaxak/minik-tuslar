import type { Item } from '../content';
import type { LetterCursors } from './letter';
import { MAX_COOLDOWN_MS, MIN_COOLDOWN_MS } from './settings';
import type { ProfileSettings } from './settings';

export interface GameState {
  /** Şu an gösterilen öğenin sırası; hiç gösterilmediyse null. */
  index: number | null;
  /** Son öğenin gösterildiği an (ms); saat dışarıdan gelir. */
  shownAt: number | null;
  /** Ses dizisinin biteceği an (D-021); süre bilinmiyorsa yok. */
  holdUntil?: number;
  /** Harf başına seçim sayacı (D-023). */
  cursors?: LetterCursors;
  /** Renk başına geliş sayacı (D-025). */
  colorSeen?: Readonly<Record<string, number>>;
}

export type PressEffect =
  | {
      type: 'showItem';
      item: Item;
      /** Renk: bu gelişte nesne görseli (çift sayılı geliş). */
      alt?: boolean;
    }
  | { type: 'bubble' };

export const INITIAL_STATE: GameState = { index: null, shownAt: null };

export function clampCooldown(ms: number): number {
  if (!Number.isFinite(ms)) return MAX_COOLDOWN_MS;
  return Math.min(MAX_COOLDOWN_MS, Math.max(MIN_COOLDOWN_MS, ms));
}

/**
 * Öğe ya da sesi sürüyor: basış yalnız baloncuk. Öğe max(bekleme, dizi bitişi)
 * kadar kalır; everyKeyNew ikisini de yok sayar.
 */
export function isCooling(
  state: GameState,
  now: number,
  settings: Pick<ProfileSettings, 'cooldownMs' | 'everyKeyNew'>,
): boolean {
  return (
    !settings.everyKeyNew &&
    state.shownAt !== null &&
    now >= state.shownAt &&
    now <
      Math.max(
        state.shownAt + clampCooldown(settings.cooldownMs),
        state.holdUntil ?? 0,
      )
  );
}

export function press(
  state: GameState,
  now: number,
  settings: Pick<ProfileSettings, 'cooldownMs' | 'everyKeyNew'>,
  items: readonly Item[],
  /** Harfle seçilen öğe; yoksa "sıradaki". */
  pick?: { item: Item; cursors: LetterCursors } | null,
): { state: GameState; effect: PressEffect } {
  if (items.length === 0) return { state, effect: { type: 'bubble' } };

  if (isCooling(state, now, settings)) {
    return { state, effect: { type: 'bubble' } };
  }

  let item: Item;
  let index = state.index;
  if (pick) {
    item = pick.item;
    // "Sıradaki" seçilenden devam eder; listede yoksa (rakam) yerinde kalır.
    const at = items.indexOf(item);
    if (at >= 0) index = at;
  } else {
    index = index === null ? 0 : (index + 1) % items.length;
    item = items[index]!;
  }

  const next: GameState = {
    index,
    shownAt: now,
    cursors: pick ? pick.cursors : state.cursors,
    colorSeen: state.colorSeen,
  };
  if (!('hex' in item)) {
    return { state: next, effect: { type: 'showItem', item } };
  }
  const seen = (state.colorSeen?.[item.id] ?? 0) + 1;
  next.colorSeen = { ...state.colorSeen, [item.id]: seen };
  return {
    state: next,
    effect: { type: 'showItem', item, alt: seen % 2 === 0 },
  };
}

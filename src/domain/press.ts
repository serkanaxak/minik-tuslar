import type { Item } from '../content';
import { MAX_COOLDOWN_MS, MIN_COOLDOWN_MS } from './settings';
import type { ProfileSettings } from './settings';

export interface GameState {
  /** Şu an gösterilen öğenin sırası; hiç gösterilmediyse null. */
  index: number | null;
  /** Son öğenin gösterildiği an (ms); saat dışarıdan gelir. */
  shownAt: number | null;
  /** Ses dizisinin biteceği an (D-021); süre bilinmiyorsa yok. */
  holdUntil?: number;
}

export type PressEffect = { type: 'showItem'; item: Item } | { type: 'bubble' };

export const INITIAL_STATE: GameState = { index: null, shownAt: null };

export function clampCooldown(ms: number): number {
  if (!Number.isFinite(ms)) return MAX_COOLDOWN_MS;
  return Math.min(MAX_COOLDOWN_MS, Math.max(MIN_COOLDOWN_MS, ms));
}

export function press(
  state: GameState,
  now: number,
  settings: Pick<ProfileSettings, 'cooldownMs' | 'everyKeyNew'>,
  items: readonly Item[],
): { state: GameState; effect: PressEffect } {
  if (items.length === 0) return { state, effect: { type: 'bubble' } };

  // Öğe max(bekleme, dizi bitişi) kadar kalır; everyKeyNew ikisini de yok sayar.
  const cooling =
    !settings.everyKeyNew &&
    state.shownAt !== null &&
    now >= state.shownAt &&
    now <
      Math.max(
        state.shownAt + clampCooldown(settings.cooldownMs),
        state.holdUntil ?? 0,
      );
  if (cooling) return { state, effect: { type: 'bubble' } };

  const index = state.index === null ? 0 : (state.index + 1) % items.length;
  return {
    state: { index, shownAt: now },
    effect: { type: 'showItem', item: items[index]! },
  };
}

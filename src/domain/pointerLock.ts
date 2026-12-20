/** İmleç kilidi kuralları (D-047): fare oyun sırasında pencereden çıkmasın. */

export type LockTrigger =
  | { type: 'start' }
  | { type: 'key'; key: string }
  | { type: 'pointer'; pointerType: string; onCorner: boolean };

/**
 * Kilit açık kalabilir mi: ayar açık, oyun etkin ve ekranda tıklanacak hedef
 * yok. Kilitliyken imleç olmadığından şekil sorusunda bırakılır.
 */
export function lockAllowed(game: {
  enabled: boolean;
  active: boolean;
  clickTargets: boolean;
}): boolean {
  return game.enabled && game.active && !game.clickTargets;
}

/** Esc kilidi bırakır; ebeveyn köşesine fareyle böyle ulaşılır. */
export function releasesPointerLock(key: string): boolean {
  return key === 'Escape';
}

/** Bu kullanıcı hareketinde kilit istenir mi. */
export function wantsPointerLock(
  state: {
    enabled: boolean;
    /** Ana işaretçi fare/izleme yüzeyi; dokunmatikte false */
    desktop: boolean;
    locked: boolean;
  },
  trigger: LockTrigger,
): boolean {
  if (!state.enabled || !state.desktop || state.locked) return false;
  if (trigger.type === 'key') return !releasesPointerLock(trigger.key);
  if (trigger.type === 'pointer') {
    // Köşe basışı yeniden kilitlerse basılı tutma yarıda kalırdı.
    return trigger.pointerType === 'mouse' && !trigger.onCorner;
  }
  return true;
}

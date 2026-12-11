/** Tam ekran ve Keyboard Lock; desteklenmiyorsa sessizce geçer. */

interface KeyboardLike {
  lock?: (keys?: string[]) => Promise<void>;
  unlock?: () => void;
}

export async function enterFullscreen(): Promise<void> {
  try {
    if (
      !document.fullscreenElement &&
      document.documentElement.requestFullscreen
    ) {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    /* desteklenmiyor ya da reddedildi: oyun sürer */
  }
  try {
    const kb = (navigator as unknown as { keyboard?: KeyboardLike }).keyboard;
    await kb?.lock?.(['Escape']);
  } catch {
    /* yok say */
  }
}

export async function exitFullscreen(): Promise<void> {
  try {
    const kb = (navigator as unknown as { keyboard?: KeyboardLike }).keyboard;
    kb?.unlock?.();
  } catch {
    /* yok say */
  }
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    /* yok say */
  }
}

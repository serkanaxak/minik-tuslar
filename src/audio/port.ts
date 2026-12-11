import type { Item } from '../content';
import type { Language } from '../domain/settings';

export interface AudioPort {
  playWord(item: Item, lang: Language): void;
  stop(): void;
  unlock?(): void;
}

/** Gerçek çalıcı F1-C'de gelir. */
export const noopAudio: AudioPort = {
  playWord() {},
  stop() {},
};

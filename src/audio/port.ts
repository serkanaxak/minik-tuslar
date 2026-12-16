import type { Item, TopicId } from '../content';
import type { Language } from '../domain/settings';

export interface AudioPort {
  /**
   * Öğenin ses dizisini çalar. Dizi başlayınca toplam süresini (ms) döndürür;
   * çalınamadıysa ya da yeni bir çağrıyla kesildiyse null.
   */
  playItem(
    item: Item,
    topic: TopicId,
    language: Language,
  ): Promise<number | null>;
  /**
   * Anlatım parçalarını D-021 aralığıyla sırayla çalar. Dönüş `playItem` ile
   * aynı: toplam süre, çalınamadıysa ya da kesildiyse null.
   */
  playClips(paths: readonly string[]): Promise<number | null>;
  stop(): void;
  unlock?(): void;
}

export const noopAudio: AudioPort = {
  playItem: () => Promise.resolve(null),
  playClips: () => Promise.resolve(null),
  stop() {},
};

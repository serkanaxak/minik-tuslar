import type { Item, TopicId } from '../content';
import type { Language } from '../domain/settings';

export interface AudioPort {
  /**
   * Öğenin ses dizisini çalar. Dizi başlayınca toplam süresini (ms) döndürür;
   * çalınamadıysa ya da yeni bir çağrıyla kesildiyse null. `nameCall`: ad
   * sesi varsa dizi ad + "Bak!" ile başlar (D-041).
   */
  playItem(
    item: Item,
    topic: TopicId,
    language: Language,
    nameCall?: boolean,
  ): Promise<number | null>;
  /**
   * Anlatım parçalarını D-021 aralığıyla sırayla çalar. Dönüş `playItem` ile
   * aynı: toplam süre, çalınamadıysa ya da kesildiyse null.
   */
  playClips(paths: readonly string[]): Promise<number | null>;
  stop(): void;
  /** Yanlış tuşta hafif "pıt"; öğe sesi sürerken ve art arda çalmaz. */
  playWrong?(): void;
  /** Yüklü parçanın süresi; yüklü değilse null. */
  clipMs?(path: string): number | null;
  unlock?(): void;
  /** Parçaları çalmadan önceden yükler. */
  preloadClips?(paths: readonly string[]): Promise<void>;
  /**
   * Cihazdaki kaydı `key` ile çalınabilir yapar; `null` kaldırır. Çözülemeyen
   * ya da duyulur ses içermeyen kayıtta false.
   */
  setClip?(key: string, blob: Blob | null): Promise<boolean>;
}

export const noopAudio: AudioPort = {
  playItem: () => Promise.resolve(null),
  playClips: () => Promise.resolve(null),
  stop() {},
};

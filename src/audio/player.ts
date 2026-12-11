import { TOPICS } from '../content';
import type { Item } from '../content';
import type { Language } from '../domain/settings';
import type { AudioPort } from './port';

/** Ana kazanç tavanı (D-015): hiçbir ses bundan yüksek çalmaz. */
export const MAX_GAIN = 0.7;

export function wordAudioPath(
  lang: 'tr' | 'en',
  topic: string,
  id: string,
): string {
  return `assets/audio/${lang}/${topic}/${id}.mp3`;
}

interface GainLike {
  gain: { value: number };
  connect(dest: unknown): void;
}
interface SourceLike {
  buffer: unknown;
  connect(dest: unknown): void;
  start(): void;
  stop(): void;
  onended: (() => void) | null;
}
export interface AudioContextLike {
  state: string;
  destination: unknown;
  resume(): Promise<void>;
  decodeAudioData(data: ArrayBuffer): Promise<unknown>;
  createGain(): GainLike;
  createBufferSource(): SourceLike;
}

export interface PlayerDeps {
  createContext: () => AudioContextLike;
  fetchFn: (
    url: string,
  ) => Promise<{ ok: boolean; arrayBuffer(): Promise<ArrayBuffer> }>;
  baseUrl: string;
}

export function createPlayer(deps: PlayerDeps): AudioPort & {
  preload(items: readonly Item[], lang: 'tr' | 'en'): Promise<void>;
  /** Kullanıcı dokunuşunda ses bağlamını açar. */
  unlock(): void;
} {
  let ctx: AudioContextLike | null = null;
  let master: GainLike | null = null;
  let current: SourceLike | null = null;
  let playToken = 0;
  const buffers = new Map<string, unknown>();

  function ensure(): AudioContextLike | null {
    if (ctx) return ctx;
    try {
      ctx = deps.createContext();
      master = ctx.createGain();
      master.gain.value = MAX_GAIN;
      master.connect(ctx.destination);
      const session = (
        navigator as unknown as { audioSession?: { type: string } }
      ).audioSession;
      if (session) session.type = 'playback';
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function pathOf(item: Item, lang: 'tr' | 'en'): string {
    const topic = TOPICS.find((t) => t.items.includes(item))?.id ?? '';
    return wordAudioPath(lang, topic, item.id);
  }

  async function load(path: string): Promise<unknown> {
    const hit = buffers.get(path);
    if (hit) return hit;
    const c = ensure();
    if (!c) return null;
    try {
      const res = await deps.fetchFn(`${deps.baseUrl}${path}`);
      if (!res.ok) return null;
      const buf = await c.decodeAudioData(await res.arrayBuffer());
      buffers.set(path, buf);
      return buf;
    } catch {
      return null;
    }
  }

  function stop() {
    playToken++;
    try {
      current?.stop();
    } catch {
      /* zaten bitmiş */
    }
    current = null;
  }

  return {
    async preload(items, lang) {
      await Promise.all(items.map((it) => load(pathOf(it, lang))));
    },
    unlock() {
      try {
        void ensure()
          ?.resume()
          .catch(() => {});
      } catch {
        /* yok say */
      }
    },
    playWord(item: Item, lang: Language) {
      const l = lang === 'en' ? 'en' : 'tr';
      try {
        const c = ensure();
        if (!c) return;
        const token = ++playToken;
        void c.resume().catch(() => {});
        void load(pathOf(item, l))
          .then((buf) => {
            // Daha yeni bir basış olduysa eski yükleme sesi kesmez/değiştirmez.
            if (token !== playToken || !buf || !master) return;
            stop();
            const src = c.createBufferSource();
            src.buffer = buf;
            src.connect(master);
            src.onended = () => {
              if (current === src) current = null;
            };
            current = src;
            src.start();
          })
          .catch(() => {});
      } catch {
        /* ses hatası görseli bozmaz */
      }
    },
    stop,
  };
}

export function createWebPlayer() {
  return createPlayer({
    createContext: () => new AudioContext() as unknown as AudioContextLike,
    fetchFn: (url) => fetch(url),
    baseUrl: import.meta.env.BASE_URL,
  });
}

import type { Item, TopicId } from '../content';
import { scheduleSequence, soundPlan } from '../domain/sequence';
import type { PlaylistEntry, Language } from '../domain/settings';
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
interface BufferLike {
  /** saniye */
  duration: number;
}
interface SourceLike {
  buffer: unknown;
  connect(dest: unknown): void;
  start(when?: number): void;
  stop(): void;
  onended: (() => void) | null;
}
export interface AudioContextLike {
  state: string;
  currentTime: number;
  destination: unknown;
  resume(): Promise<void>;
  decodeAudioData(data: ArrayBuffer): Promise<BufferLike>;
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
  preload(entries: readonly PlaylistEntry[], lang: 'tr' | 'en'): Promise<void>;
  /** Kullanıcı dokunuşunda ses bağlamını açar. */
  unlock(): void;
} {
  let ctx: AudioContextLike | null = null;
  let master: GainLike | null = null;
  let current: SourceLike[] = [];
  let playToken = 0;
  const buffers = new Map<string, BufferLike>();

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

  async function load(path: string): Promise<BufferLike | null> {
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
    for (const src of current) {
      try {
        src.stop();
      } catch {
        /* zaten bitmiş */
      }
    }
    current = [];
  }

  /** Parçaları ses saatine dizer; aralar domain kuralından gelir. */
  function startSequence(
    c: AudioContextLike,
    out: GainLike,
    parts: readonly (BufferLike | null)[],
    slotsMs: readonly (number | undefined)[],
  ): number | null {
    const plan = scheduleSequence(
      parts.map((b) => (b ? b.duration * 1000 : null)),
      slotsMs,
    );
    const t0 = c.currentTime;
    parts.forEach((buf, i) => {
      if (!buf) return;
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(out);
      src.onended = () => {
        current = current.filter((s) => s !== src);
      };
      current.push(src);
      src.start(t0 + plan.startsMs[i]! / 1000);
    });
    return plan.totalMs;
  }

  return {
    async preload(entries, lang) {
      await Promise.all(
        entries.flatMap((e) => [
          load(wordAudioPath(lang, e.topic, e.item.id)),
          ...(e.item.sound ? [load(e.item.sound)] : []),
        ]),
      );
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
    async playItem(item: Item, topic: TopicId, language: Language) {
      try {
        // Yeni öğe eski diziyi hemen keser.
        stop();
        const token = playToken;
        const c = ensure();
        if (!c) return null;
        void c.resume().catch(() => {});
        const plan = soundPlan(item, language);
        const loaded = await Promise.all(
          plan.map((part) =>
            load(
              part.kind === 'natural'
                ? part.path
                : wordAudioPath(
                    part.lang,
                    topic,
                    part.kind === 'count' ? part.id : item.id,
                  ),
            ),
          ),
        );
        // Daha yeni bir basış olduysa eski yükleme çalınmaz.
        if (token !== playToken || !master) return null;
        return startSequence(
          c,
          master,
          loaded,
          plan.map((part) => (part.kind === 'count' ? part.slotMs : undefined)),
        );
      } catch {
        /* ses hatası görseli bozmaz */
        return null;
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

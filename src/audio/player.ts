import type { Item, TopicId } from '../content';
import { scheduleSequence, soundPlan } from '../domain/sequence';
import type { PlaylistEntry, Language } from '../domain/settings';
import { setAudioSession } from './microphone';
import { LOCAL_PREFIX, NAME_CLIP, prepareNameSamples } from './nameClip';
import { PIT_GAP_MS, PIT_RATE, pitSamples } from './pit';
import type { AudioPort } from './port';

/** Ana kazanç tavanı (D-015): hiçbir ses bundan yüksek çalmaz. */
export const MAX_GAIN = 0.7;

/** Anlatımda beklemeden yüklenen ilk parça sayısı (~12 adım + cevaplar). */
export const EAGER_CLIPS = 18;

/** Havuz indirilirken aynı anda en çok bu kadar istek (F8-F). */
export const HOLD_PARALLEL = 4;

export function wordAudioPath(
  lang: 'tr' | 'en',
  topic: string,
  id: string,
): string {
  return `assets/audio/${lang}/${topic}/${id}.mp3`;
}

export function lookAudioPath(lang: 'tr' | 'en'): string {
  return `assets/audio/${lang}/common/look.mp3`;
}

interface GainLike {
  gain: { value: number };
  connect(dest: unknown): void;
}
interface BufferLike {
  /** saniye */
  duration: number;
  sampleRate: number;
  numberOfChannels: number;
  getChannelData(channel: number): Float32Array;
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
  createBuffer(
    channels: number,
    length: number,
    sampleRate: number,
  ): BufferLike;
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
  /** Oynama sırasıyla: ilk parçalar birlikte, kalanı arka planda tek tek. */
  preloadClips(paths: readonly string[]): Promise<void>;
  /**
   * Sesleri ister ve çözmeden bekletir; çalınırken yeni istek atılmaz (F8-E:
   * istek hangi sesin gerektiğini ele vermez). Ana listenin ilk parçalarından
   * sonra, verilen sırayla iner; sırası gelmeden çalınan ses sırasını bekler.
   */
  holdClips(paths: readonly string[]): Promise<void>;
  /** Kullanıcı dokunuşunda ses bağlamını açar. */
  unlock(): void;
} {
  let ctx: AudioContextLike | null = null;
  let master: GainLike | null = null;
  let current: SourceLike[] = [];
  let playToken = 0;
  /** Sesi henüz yüklenen dizi: başlamak üzere. */
  let loading = false;
  let pit: SourceLike | null = null;
  let pitBuffer: BufferLike | null = null;
  /** Ses saatinde sıradaki "pıt"ın en erken anı (sn). */
  let pitFree = 0;
  const buffers = new Map<string, BufferLike>();

  function ensure(): AudioContextLike | null {
    if (ctx) return ctx;
    try {
      ctx = deps.createContext();
      master = ctx.createGain();
      master.gain.value = MAX_GAIN;
      master.connect(ctx.destination);
      setAudioSession('playback');
    } catch {
      ctx = null;
    }
    return ctx;
  }

  async function download(path: string): Promise<ArrayBuffer | null> {
    try {
      const res = await deps.fetchFn(`${deps.baseUrl}${path}`);
      return res.ok ? await res.arrayBuffer() : null;
    } catch {
      return null;
    }
  }

  /** `holdClips` ile istenen yollar ve ham sesleri. */
  const heldPaths = new Set<string>();
  const held = new Map<string, Promise<ArrayBuffer | null>>();

  /** Son ana listenin ilk parçaları: havuz bundan sonra iner. */
  let eager: Promise<unknown> = Promise.resolve();

  async function load(path: string): Promise<BufferLike | null> {
    const hit = buffers.get(path);
    if (hit) return hit;
    // Cihaz kaydı yalnız setClip ile gelir; asla istek atılmaz.
    if (path.startsWith(LOCAL_PREFIX)) return null;
    const c = ensure();
    if (!c) return null;
    try {
      // Bekletilen ses gelmediyse çalarken yeniden istenmez.
      const raw = heldPaths.has(path)
        ? (await held.get(path))?.slice(0)
        : await download(path);
      if (!raw) return null;
      const buf = await c.decodeAudioData(raw);
      buffers.set(path, buf);
      return buf;
    } catch {
      return null;
    }
  }

  /** Anahtar başına son çağrı kazanır (eski çözme yeni silmeyi ezmesin). */
  const clipTokens = new Map<string, number>();

  async function setClip(key: string, blob: Blob | null): Promise<boolean> {
    const mine = (clipTokens.get(key) ?? 0) + 1;
    clipTokens.set(key, mine);
    buffers.delete(key);
    const c = blob ? ensure() : null;
    if (!blob || !c) return false;
    try {
      const raw = await c.decodeAudioData(await blob.arrayBuffer());
      const mono = new Float32Array(raw.getChannelData(0));
      for (let ch = 1; ch < raw.numberOfChannels; ch++) {
        raw.getChannelData(ch).forEach((v, i) => (mono[i]! += v));
      }
      const samples = prepareNameSamples(
        mono.map((v) => v / raw.numberOfChannels),
        raw.sampleRate,
      );
      if (!samples || clipTokens.get(key) !== mine) return false;
      const buf = c.createBuffer(1, samples.length, raw.sampleRate);
      buf.getChannelData(0).set(samples);
      buffers.set(key, buf);
      return true;
    } catch {
      return false;
    }
  }

  function stop() {
    playToken++;
    loading = false;
    for (const src of pit ? [...current, pit] : current) {
      try {
        src.stop();
      } catch {
        /* zaten bitmiş */
      }
    }
    current = [];
    pit = null;
  }

  function playWrong() {
    if (loading || current.length > 0) return;
    try {
      const c = ensure();
      if (!c || !master || c.currentTime < pitFree) return;
      void c.resume().catch(() => {});
      if (!pitBuffer) {
        const samples = pitSamples(PIT_RATE);
        pitBuffer = c.createBuffer(1, samples.length, PIT_RATE);
        pitBuffer.getChannelData(0).set(samples);
      }
      pit = c.createBufferSource();
      pit.buffer = pitBuffer;
      pit.connect(master);
      pit.start();
      pitFree = c.currentTime + PIT_GAP_MS / 1000;
    } catch {
      /* ses hatası oyunu bozmaz */
    }
  }

  /** Parçaları ses saatine dizer; aralar domain kuralından gelir. */
  function startSequence(
    c: AudioContextLike,
    out: GainLike,
    parts: readonly (BufferLike | null)[],
  ): number | null {
    const plan = scheduleSequence(
      parts.map((b) => (b ? b.duration * 1000 : null)),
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

  async function playClips(paths: readonly string[]) {
    try {
      // Yeni çağrı eski diziyi hemen keser.
      stop();
      const token = playToken;
      const c = ensure();
      if (!c) return null;
      void c.resume().catch(() => {});
      loading = true;
      const loaded = await Promise.all(paths.map(load));
      // Daha yeni bir basış olduysa eski yükleme çalınmaz.
      if (token !== playToken || !master) return null;
      loading = false;
      return startSequence(c, master, loaded);
    } catch {
      /* ses hatası görseli bozmaz */
      return null;
    }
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
    async preloadClips(paths) {
      // Havuzda inemeyen ortak ses ana listede yeniden istenir (F8-F)
      for (const path of paths) if (!held.has(path)) heldPaths.delete(path);
      eager = Promise.all(paths.slice(0, EAGER_CLIPS).map(load));
      await eager;
      for (const path of paths.slice(EAGER_CLIPS)) await load(path);
    },
    async holdClips(paths) {
      const queue: { path: string; got: (raw: ArrayBuffer | null) => void }[] =
        [];
      for (const path of paths) {
        heldPaths.add(path);
        if (held.has(path)) continue;
        held.set(path, new Promise((got) => queue.push({ path, got })));
      }
      const all = paths.map((path) => held.get(path));
      await eager;
      let next = 0;
      const worker = async () => {
        while (next < queue.length) {
          const { path, got } = queue[next++]!;
          const raw = await download(path);
          // Gelmeyen sonraki önyüklemede yeniden istenir.
          if (!raw) held.delete(path);
          got(raw);
        }
      };
      await Promise.all(Array.from({ length: HOLD_PARALLEL }, worker));
      await Promise.all(all);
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
    playItem(item: Item, topic: TopicId, language: Language, nameCall = false) {
      // Ad sesi yoksa hitap yok sayılır: dizi olağan hâliyle çalar (D-041).
      const call = nameCall && buffers.has(NAME_CLIP);
      return playClips(
        soundPlan(item, language, call).map((part) => {
          switch (part.kind) {
            case 'name':
              return NAME_CLIP;
            case 'look':
              return lookAudioPath(part.lang);
            case 'natural':
              return part.path;
            case 'word':
              return wordAudioPath(part.lang, topic, item.id);
          }
        }),
      );
    },
    playClips,
    stop,
    playWrong,
    setClip,
    clipMs(path: string) {
      const buf = buffers.get(path);
      return buf ? buf.duration * 1000 : null;
    },
  };
}

export function createWebPlayer() {
  return createPlayer({
    createContext: () => new AudioContext() as unknown as AudioContextLike,
    fetchFn: (url) => fetch(url),
    baseUrl: import.meta.env.BASE_URL,
  });
}

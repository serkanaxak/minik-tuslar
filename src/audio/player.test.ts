import { describe, expect, it, vi } from 'vitest';
import { getTopic } from '../content';
import { MAX_GAIN, createPlayer, wordAudioPath } from './player';
import type { AudioContextLike } from './player';

function fakeCtx() {
  const sources: {
    start: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
  }[] = [];
  const gain = { gain: { value: 1 }, connect: vi.fn() };
  const ctx: AudioContextLike = {
    currentTime: 10,
    state: 'suspended',
    destination: {},
    resume: vi.fn(async () => {}),
    // Süre dosya boyundan: fakeFetch TR için 8, EN için 16 bayt döner.
    decodeAudioData: vi.fn(async (data: ArrayBuffer) => ({
      duration: data.byteLength / 8,
    })),
    createGain: () => gain,
    createBufferSource: () => {
      const s = {
        buffer: null as unknown,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        onended: null,
      };
      sources.push(s);
      return s;
    },
  };
  return { ctx, gain, sources };
}
const ok = async () => ({
  ok: true,
  arrayBuffer: async () => new ArrayBuffer(8),
});
const flush = () => new Promise((r) => setTimeout(r, 0));
// Testler içerikteki doğal sese bağlı kalmasın; gerektiğinde eklenir.
const cow = { ...getTopic('animals').items[0]!, sound: undefined };

describe('ses çalıcı', () => {
  it('yol biçimi', () => {
    expect(wordAudioPath('tr', 'animals', 'cow')).toBe(
      'assets/audio/tr/animals/cow.mp3',
    );
  });
  it('ana kazanç tavanlı, aynı origin yolundan ister', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(ok);
    createPlayer({
      createContext: () => f.ctx,
      fetchFn,
      baseUrl: '/',
    }).playItem(cow, 'animals', 'tr');
    await flush();
    expect(f.gain.gain.value).toBe(MAX_GAIN);
    expect(fetchFn).toHaveBeenCalledWith('/assets/audio/tr/animals/cow.mp3');
    expect(f.ctx.resume).toHaveBeenCalled();
  });
  it('yeni ses eskisini keser', async () => {
    const f = fakeCtx();
    const p = createPlayer({
      createContext: () => f.ctx,
      fetchFn: ok,
      baseUrl: '/',
    });
    p.playItem(cow, 'animals', 'tr');
    await flush();
    p.playItem(cow, 'animals', 'tr');
    await flush();
    expect(f.sources).toHaveLength(2);
    expect(f.sources[0]!.stop).toHaveBeenCalled();
    expect(f.sources[1]!.start).toHaveBeenCalled();
  });
  it('indirme ya da decode hatasında sessizce devam eder', async () => {
    const f = fakeCtx();
    f.ctx.decodeAudioData = vi.fn(async () => {
      throw new Error('bozuk');
    });
    const p = createPlayer({
      createContext: () => f.ctx,
      fetchFn: ok,
      baseUrl: '/',
    });
    expect(() => p.playItem(cow, 'animals', 'tr')).not.toThrow();
    await flush();
    expect(f.sources).toHaveLength(0);
    const p2 = createPlayer({
      createContext: () => fakeCtx().ctx,
      fetchFn: async () => {
        throw new Error('ağ yok');
      },
      baseUrl: '/',
    });
    expect(() => p2.playItem(cow, 'animals', 'tr')).not.toThrow();
    await flush();
  });
  it('eski yükleme yeni basışı ezmez', async () => {
    const f = fakeCtx();
    const second = { ...getTopic('animals').items[1]!, sound: undefined };
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('cow')) await gate;
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(8) };
    });
    const p = createPlayer({
      createContext: () => f.ctx,
      fetchFn,
      baseUrl: '/',
    });
    p.playItem(cow, 'animals', 'tr');
    p.playItem(second, 'animals', 'tr');
    await flush();
    release();
    await flush();
    expect(f.sources).toHaveLength(1);
  });
});

const byLang = async (url: string) => ({
  ok: true,
  arrayBuffer: async () => new ArrayBuffer(url.includes('/en/') ? 16 : 8),
});
const player = (f: ReturnType<typeof fakeCtx>, fetchFn = byLang) =>
  createPlayer({ createContext: () => f.ctx, fetchFn, baseUrl: '/' });

describe('ses dizisi (D-021)', () => {
  it('ikisi: TR sonra EN, 300 ms arayla; toplam süre döner', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(byLang);
    const ms = await player(f, fetchFn).playItem(cow, 'animals', 'both');
    expect(fetchFn.mock.calls.map((c) => c[0])).toEqual([
      '/assets/audio/tr/animals/cow.mp3',
      '/assets/audio/en/animals/cow.mp3',
    ]);
    expect(f.sources.map((s) => s.start.mock.calls[0]![0])).toEqual([10, 11.3]);
    expect(ms).toBe(3300);
  });

  it('doğal ses kelimelerden sonra çalar, önyüklemeye girer', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(byLang);
    const p = player(f, fetchFn);
    const item = { ...cow, sound: 'assets/sfx/animals/cow.mp3' };
    await p.preload([{ topic: 'animals', item }], 'tr');
    expect(fetchFn.mock.calls.map((c) => c[0])).toContain(
      '/assets/sfx/animals/cow.mp3',
    );
    expect(await p.playItem(item, 'animals', 'tr')).toBe(2300);
    expect(f.sources.map((s) => s.start.mock.calls[0]![0])).toEqual([10, 11.3]);
  });

  it('yeni öğe eski dizinin bütün parçalarını hemen keser', async () => {
    const f = fakeCtx();
    const p = player(f);
    await p.playItem(cow, 'animals', 'both');
    const next = p.playItem(cow, 'animals', 'tr');
    expect(f.sources[0]!.stop).toHaveBeenCalled();
    expect(f.sources[1]!.stop).toHaveBeenCalled();
    expect(await next).toBe(1000);
  });

  it('kesilen çağrı süre bildirmez', async () => {
    const f = fakeCtx();
    const p = player(f);
    const first = p.playItem(cow, 'animals', 'tr');
    const second = p.playItem(cow, 'animals', 'en');
    expect(await first).toBeNull();
    expect(await second).toBe(2000);
    expect(f.sources).toHaveLength(1);
  });

  it('bir parça yüklenemezse diğeri çalar', async () => {
    const f = fakeCtx();
    const ms = await player(f, async (url) => ({
      ...(await byLang(url)),
      ok: !url.includes('/tr/'),
    })).playItem(cow, 'animals', 'both');
    expect(f.sources).toHaveLength(1);
    expect(f.sources[0]!.start).toHaveBeenCalledWith(10);
    expect(ms).toBe(2000);
  });

  it('hiçbir parça yüklenemezse süre bilinmiyor', async () => {
    const f = fakeCtx();
    const ms = await player(f, async (url) => ({
      ...(await byLang(url)),
      ok: false,
    })).playItem(cow, 'animals', 'both');
    expect(ms).toBeNull();
    expect(f.sources).toHaveLength(0);
  });
});

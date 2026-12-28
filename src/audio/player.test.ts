import { describe, expect, it, vi } from 'vitest';
import { getTopic } from '../content';
import { NAME_CLIP } from './nameClip';
import {
  EAGER_CLIPS,
  HOLD_PARALLEL,
  MAX_GAIN,
  createPlayer,
  wordAudioPath,
} from './player';
import { PIT_GAP_MS, PIT_MS, PIT_PEAK, PIT_RATE, pitSamples } from './pit';
import type { AudioContextLike } from './player';

const buffer = (samples: Float32Array, sampleRate: number) => ({
  duration: samples.length / sampleRate,
  sampleRate,
  numberOfChannels: 1,
  getChannelData: () => samples,
});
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
    decodeAudioData: vi.fn(async (data: ArrayBuffer) =>
      buffer(new Float32Array(data.byteLength).fill(0.3), 8),
    ),
    createBuffer: (_ch: number, length: number, rate: number) =>
      buffer(new Float32Array(length), rate),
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

describe('anlatım parçaları (playClips)', () => {
  it('sırayla, 300 ms arayla, tavanlı çalar; toplam süreyi döndürür', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(byLang);
    const ms = await player(f, fetchFn).playClips(['a.mp3', 'en/b.mp3']);
    expect(fetchFn.mock.calls.map((c) => c[0])).toEqual([
      '/a.mp3',
      '/en/b.mp3',
    ]);
    expect(f.sources.map((s) => s.start.mock.calls[0]![0])).toEqual([10, 11.3]);
    expect(ms).toBe(3300);
    expect(f.gain.gain.value).toBe(MAX_GAIN);
  });

  it('yeni çağrı eskisini keser; kesilen süre bildirmez', async () => {
    const f = fakeCtx();
    const p = player(f);
    await p.playClips(['a.mp3']);
    const cut = p.playClips(['b.mp3']);
    const last = p.playClips(['c.mp3']);
    expect(f.sources[0]!.stop).toHaveBeenCalled();
    expect(await cut).toBeNull();
    expect(await last).toBe(1000);
    expect(f.sources).toHaveLength(2);
  });

  it('önyükleme sırayla: ilk parçalar birlikte, kalanı tek tek', async () => {
    const f = fakeCtx();
    const asked: string[] = [];
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    const paths = Array.from({ length: EAGER_CLIPS + 2 }, (_, i) => `${i}.mp3`);
    const done = player(f, async (url) => {
      asked.push(url);
      await gate;
      return byLang(url);
    }).preloadClips(paths);
    await flush();
    expect(asked).toHaveLength(EAGER_CLIPS);
    release();
    await done;
    expect(asked).toEqual(paths.map((x) => `/${x}`));
  });
});

describe('bekletilen sesler (holdClips, F8-E)', () => {
  it('hepsi istenir; çalarken yeni istek atılmaz', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(byLang);
    const p = player(f, fetchFn);
    await p.holdClips(['a.mp3', 'en/b.mp3']);
    await p.holdClips(['a.mp3', 'en/b.mp3']);
    expect(await p.playClips(['en/b.mp3'])).toBe(2000);
    expect(await p.playClips(['en/b.mp3'])).toBe(2000);
    expect(fetchFn.mock.calls.map((c) => c[0])).toEqual([
      '/a.mp3',
      '/en/b.mp3',
    ]);
  });

  it('istek sürerken çalma aynı isteği bekler', async () => {
    const fetchFn = vi.fn(byLang);
    const p = player(fakeCtx(), fetchFn);
    void p.holdClips(['a.mp3']);
    expect(await p.playClips(['a.mp3'])).toBe(1000);
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('gelmeyen ses çalarken istenmez, sonraki önyüklemede istenir', async () => {
    let ok = false;
    const fetchFn = vi.fn(async (url: string) => ({
      ...(await byLang(url)),
      ok,
    }));
    const p = player(fakeCtx(), fetchFn);
    await p.holdClips(['a.mp3']);
    expect(await p.playClips(['a.mp3'])).toBeNull();
    expect(fetchFn).toHaveBeenCalledTimes(1);
    ok = true;
    await p.holdClips(['a.mp3']);
    expect(await p.playClips(['a.mp3'])).toBe(1000);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });
  it('havuzda inemeyen ses ana listeye girince yeniden istenir', async () => {
    let ok = false;
    const fetchFn = vi.fn(async (url: string) => ({
      ...(await byLang(url)),
      ok,
    }));
    const p = player(fakeCtx(), fetchFn);
    await p.holdClips(['a.mp3']);
    ok = true;
    // Ayar değişti: ortak ses artık ana listede
    await p.preloadClips(['a.mp3']);
    expect(await p.playClips(['a.mp3'])).toBe(1000);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });
});

describe('havuz indirme sırası (F8-F)', () => {
  const list = (prefix: string, n: number) =>
    Array.from({ length: n }, (_, i) => `${prefix}${i}.mp3`);
  const flush = () => new Promise((r) => setTimeout(r, 0));

  it('ilk 18 sesten sonra, az paralel istekle, verilen sırayla', async () => {
    const asked: string[] = [];
    const open: (() => void)[] = [];
    const p = player(fakeCtx(), async (url: string) => {
      asked.push(url);
      await new Promise<void>((r) => open.push(r));
      return byLang(url);
    });
    const main = list('m', EAGER_CLIPS);
    const pool = list('p', 10);
    void p.preloadClips(main);
    const done = p.holdClips(pool);
    await flush();
    expect(asked).toEqual(main.map((x) => `/${x}`));
    open.splice(0).forEach((r) => r());
    await flush();
    expect(asked.slice(EAGER_CLIPS)).toEqual(
      pool.slice(0, HOLD_PARALLEL).map((x) => `/${x}`),
    );
    while (open.length > 0) {
      open.splice(0).forEach((r) => r());
      await flush();
    }
    await done;
    expect(asked.slice(EAGER_CLIPS)).toEqual(pool.map((x) => `/${x}`));
  });

  it('sırası gelmeden çalınan ses öne alınmaz, sırasını bekler', async () => {
    const asked: string[] = [];
    const p = player(fakeCtx(), async (url: string) => {
      asked.push(url);
      return byLang(url);
    });
    const pool = list('p', 10);
    const done = p.holdClips(pool);
    expect(await p.playClips([pool[9]!])).not.toBeNull();
    await done;
    expect(asked).toEqual(pool.map((x) => `/${x}`));
  });
});

describe('cihaz kaydı (setClip)', () => {
  const recording = () => new Blob([new Uint8Array(8)]);
  it('istek atmadan çalar; silinince parça atlanır', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(byLang);
    const p = player(f, fetchFn);
    expect(await p.setClip!(NAME_CLIP, recording())).toBe(true);
    await p.playClips([NAME_CLIP, 'a.mp3']);
    expect(f.sources).toHaveLength(2);
    expect(await p.setClip!(NAME_CLIP, null)).toBe(false);
    expect(await p.playClips([NAME_CLIP, 'a.mp3'])).toBe(1000);
    expect(fetchFn.mock.calls.map((c) => c[0])).toEqual(['/a.mp3']);
  });
  it('çözme sürerken silinen kayıt geri gelmez', async () => {
    const f = fakeCtx();
    const p = player(f);
    const slow = p.setClip!(NAME_CLIP, recording());
    await p.setClip!(NAME_CLIP, null);
    expect(await slow).toBe(false);
    expect(await p.playClips([NAME_CLIP])).toBeNull();
  });
});

describe('adla hitap (D-041)', () => {
  const urls = (fetchFn: ReturnType<typeof vi.fn>) =>
    fetchFn.mock.calls.map((c) => c[0]);

  it('ad parçası en önde, sonra "bak!" ve kelime; tavan aynı', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(byLang);
    const p = player(f, fetchFn);
    await p.setClip!(NAME_CLIP, new Blob([new Uint8Array(8)]));
    await p.playItem(cow, 'animals', 'tr', true);
    expect(urls(fetchFn)).toEqual([
      '/assets/audio/tr/common/look.mp3',
      '/assets/audio/tr/animals/cow.mp3',
    ]);
    const starts = f.sources.map((s) => s.start.mock.calls[0]![0] as number);
    expect(starts).toHaveLength(3);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(f.gain.gain.value).toBe(MAX_GAIN);
  });

  it('ad sesi yoksa hitap yok: "bak!" istenmez', async () => {
    const f = fakeCtx();
    const fetchFn = vi.fn(byLang);
    await player(f, fetchFn).playItem(cow, 'animals', 'tr', true);
    expect(urls(fetchFn)).toEqual(['/assets/audio/tr/animals/cow.mp3']);
    expect(f.sources).toHaveLength(1);
  });
});

describe('yanlış tuş "pıt"ı (F3-D)', () => {
  const setup = () => {
    const f = fakeCtx();
    const p = createPlayer({
      createContext: () => f.ctx,
      fetchFn: ok,
      baseUrl: '/',
    });
    return {
      f,
      p,
      now: (s: number) => ((f.ctx as { currentTime: number }).currentTime = s),
    };
  };

  it('kısa, yumuşak ve tepesi sınırlı; ana kazançtan geçer', () => {
    const samples = pitSamples(PIT_RATE);
    expect(samples.length / PIT_RATE).toBeCloseTo(PIT_MS / 1000, 3);
    expect(Math.max(...samples.map(Math.abs))).toBeCloseTo(PIT_PEAK, 5);
    expect(samples[0]).toBe(0);
    expect(Math.abs(samples.at(-1)!)).toBeLessThan(0.001);
    const { f, p } = setup();
    p.playWrong!();
    expect(f.gain.gain.value).toBe(MAX_GAIN);
    expect(f.sources[0]!.start).toHaveBeenCalled();
  });

  it('art arda basışta çoğalmaz', () => {
    const { f, p, now } = setup();
    p.playWrong!();
    p.playWrong!();
    now(10 + PIT_GAP_MS / 1000 - 0.01);
    p.playWrong!();
    expect(f.sources).toHaveLength(1);
    now(10 + PIT_GAP_MS / 1000 + 0.01);
    p.playWrong!();
    expect(f.sources).toHaveLength(2);
  });

  it('öğe sesi yüklenirken ve çalarken susar; yeni öğe "pıt"ı keser', async () => {
    const { f, p } = setup();
    p.playWrong!();
    const playing = p.playItem(cow, 'animals', 'tr');
    expect(f.sources[0]!.stop).toHaveBeenCalled();
    p.playWrong!();
    await playing;
    p.playWrong!();
    expect(f.sources).toHaveLength(2);
  });
});

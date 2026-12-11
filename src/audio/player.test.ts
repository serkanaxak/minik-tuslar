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
    state: 'suspended',
    destination: {},
    resume: vi.fn(async () => {}),
    decodeAudioData: vi.fn(async () => ({})),
    createGain: () => gain,
    createBufferSource: () => {
      const s = {
        buffer: null,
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
const cow = getTopic('animals').items[0]!;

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
    }).playWord(cow, 'tr');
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
    p.playWord(cow, 'tr');
    await flush();
    p.playWord(cow, 'tr');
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
    expect(() => p.playWord(cow, 'tr')).not.toThrow();
    await flush();
    expect(f.sources).toHaveLength(0);
    const p2 = createPlayer({
      createContext: () => fakeCtx().ctx,
      fetchFn: async () => {
        throw new Error('ağ yok');
      },
      baseUrl: '/',
    });
    expect(() => p2.playWord(cow, 'tr')).not.toThrow();
    await flush();
  });
  it('eski yükleme yeni basışı ezmez', async () => {
    const f = fakeCtx();
    const second = getTopic('animals').items[1]!;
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
    p.playWord(cow, 'tr');
    p.playWord(second, 'tr');
    await flush();
    release();
    await flush();
    expect(f.sources).toHaveLength(1);
  });
});

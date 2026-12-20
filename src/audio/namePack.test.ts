import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  downloadNameClip,
  findPackName,
  NAME_PACK,
  PACK_NAMES,
  type NamePack,
} from './namePack';

const bytes = new Uint8Array([1, 2, 3, 4, 5, 6]);
const sha256 = async (data: Uint8Array) =>
  Buffer.from(
    await crypto.subtle.digest('SHA-256', new Uint8Array(data)),
  ).toString('hex');

const pack = async (patch: Partial<NamePack> = {}): Promise<NamePack> => ({
  file: 'assets/names/tr/names.bin',
  size: bytes.length,
  sha256: await sha256(bytes),
  clips: { ada: [2, 3], tasan: [4, 9] },
  ...patch,
});

const serve = (data: Uint8Array, ok = true) =>
  vi.fn(async () => ({
    ok,
    arrayBuffer: async () => new Uint8Array(data).buffer,
  }));

describe('ad paketi (D-043)', () => {
  it('sabit adresten tek istek; adın aralığı kesilir', async () => {
    const fetchFn = serve(bytes);
    const blob = await downloadNameClip('ada', await pack(), fetchFn, '/');
    expect(new Uint8Array(await blob.arrayBuffer())).toEqual(
      new Uint8Array([3, 4, 5]),
    );
    expect(blob.type).toBe('audio/mpeg');
    expect(fetchFn.mock.calls).toEqual([
      ['/assets/names/tr/names.bin', { cache: 'no-store' }],
    ]);
  });

  it.each([
    ['boyut uyuşmazlığı', { size: 7 }, bytes, true],
    ['özet uyuşmazlığı', {}, new Uint8Array([9, 2, 3, 4, 5, 6]), true],
    ['sunucu hatası', {}, bytes, false],
  ])('%s: hata', async (_, patch, data, ok) => {
    await expect(
      downloadNameClip('ada', await pack(patch), serve(data, ok), '/'),
    ).rejects.toThrow();
  });

  it('dosyayı taşan ya da olmayan aralık: hata', async () => {
    for (const id of ['tasan', 'yok']) {
      await expect(
        downloadNameClip(id, await pack(), serve(bytes), '/'),
      ).rejects.toThrow();
    }
  });

  it('listedeki her ad pakette var ve kendine eşleşir', () => {
    expect(PACK_NAMES).toHaveLength(214);
    for (const { id, text } of PACK_NAMES) {
      expect(NAME_PACK.clips[id]).toBeDefined();
      expect(findPackName(text)).toBe(id);
    }
  });

  it('dizin, yayımlanan dosyayla uyuşur', async () => {
    const file = readFileSync(`public/${NAME_PACK.file}`);
    expect(file.length).toBe(NAME_PACK.size);
    expect(await sha256(file)).toBe(NAME_PACK.sha256);
  });
});

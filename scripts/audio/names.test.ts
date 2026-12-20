import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { contentItems, parseArgs } from './lib.ts';
import {
  NAME_PACK_MAX_BYTES,
  NAME_PACK_MAX_CALLS,
  NAME_PACK_MAX_CLIP_BYTES,
  buildPack,
  listNames,
  normalizeName,
  planNamePack,
  remainingNameCalls,
} from './names.ts';
import type { NameList, PackIndex } from './names.ts';

const list: NameList = {
  girls: [{ id: 'ipek', text: 'İpek' }],
  boys: [{ id: 'isil', text: 'Işıl' }],
};
const read = (f: string) => readFileSync(f, 'utf8');

describe('adın Türkçe normalleştirmesi', () => {
  it('İ/ı Türkçe kuralla küçülür, boşluklar sadeleşir', () => {
    expect(normalizeName('  İPEK ')).toBe('ipek');
    expect(normalizeName('IŞIL')).toBe('ışıl');
    expect(normalizeName('Ali   Can')).toBe('ali can');
    // ayrışık yazım (I + birleşik nokta) da aynı ada gider
    expect(normalizeName('I\u0307pek')).toBe('ipek');
  });
});

describe('ad listesi', () => {
  it('tekrarlayan id, tekrarlayan ad ve ASCII olmayan id reddedilir', () => {
    const one = (id: string, text: string) => ({ id, text });
    expect(() =>
      listNames({ girls: [one('ada', 'Ada')], boys: [one('ada', 'Adem')] }),
    ).toThrow('ada');
    expect(() =>
      listNames({ girls: [one('ada', 'Ada')], boys: [one('adaiki', ' ADA')] }),
    ).toThrow('ADA');
    expect(() => listNames({ girls: [one('ışıl', 'Işıl')], boys: [] })).toThrow(
      'ışıl',
    );
  });
  it('gerçek liste: 109 kız + 105 erkek, tekrarsız', () => {
    const real = JSON.parse(read('content/names-tr.json')) as NameList;
    expect([real.girls.length, real.boys.length]).toEqual([109, 105]);
    expect(listNames(real)).toHaveLength(214);
  });
  it('ad listesi ve dizin kelime öğesi sayılmaz', () => {
    const items = contentItems(
      ['animals.json', 'names-tr.json', 'names-tr-pack.json'],
      (f) => read(`content/${f === 'animals.json' ? f : 'names-tr.json'}`),
    );
    expect([...items.keys()].every((k) => k.startsWith('animals.'))).toBe(true);
  });
});

describe('paketleme', () => {
  const clips: Record<string, Uint8Array> = {
    ipek: Uint8Array.of(1, 2, 3),
    isil: Uint8Array.of(4, 5),
  };
  it('liste sırasıyla art arda ekler; aralık, boyut ve özet', () => {
    const { bytes, index } = buildPack(list, (id) => clips[id]!);
    expect([...bytes]).toEqual([1, 2, 3, 4, 5]);
    expect(index).toEqual({
      file: 'assets/names/tr/names.bin',
      size: 5,
      sha256: createHash('sha256').update(bytes).digest('hex'),
      clips: { ipek: [0, 3], isil: [3, 2] },
    });
  });
  it('aynı girdi aynı bayt', () => {
    const get = (id: string) => clips[id]!;
    expect(buildPack(list, get)).toEqual(buildPack(list, get));
  });
  it('boş klip reddedilir', () => {
    expect(() => buildPack(list, () => new Uint8Array())).toThrow('ipek');
  });
});

describe('iş planı', () => {
  const none = { only: null, force: false };
  it('var olan atlanır, --force üretir, --only tek ad', () => {
    const exists = (p: string) => p.endsWith('/ipek.mp3');
    expect(planNamePack('/r', list, none, exists).map((j) => j.id)).toEqual([
      'isil',
    ]);
    expect(
      planNamePack('/r', list, { only: null, force: true }, exists),
    ).toHaveLength(2);
    const [job] = planNamePack(
      '/r',
      list,
      { only: 'isil', force: false },
      exists,
    );
    expect(job?.text).toBe('Işıl');
    expect(job?.dest).toBe('/r/scripts/audio/names-cache/isil.mp3');
    expect(() =>
      planNamePack('/r', list, { only: 'yok', force: false }, exists),
    ).toThrow('yok');
  });
  it('çağrı sınırı koşular arasında toplam 230 (D-045)', () => {
    expect(NAME_PACK_MAX_CALLS).toBe(230);
    expect(remainingNameCalls(0)).toBe(230);
    expect(remainingNameCalls(200)).toBe(30);
    expect(remainingNameCalls(300)).toBe(0);
  });
  it('--names seçeneği', () => {
    expect(parseArgs(['--names']).names).toBe(true);
    expect(parseArgs([]).names).toBe(false);
  });
});

describe('üretilen paket', () => {
  let index: PackIndex;
  let bytes: Buffer;
  let names: ReturnType<typeof listNames>;
  beforeAll(() => {
    index = JSON.parse(read('content/names-tr-pack.json')) as PackIndex;
    bytes = readFileSync(`public/${index.file}`);
    names = listNames(JSON.parse(read('content/names-tr.json')) as NameList);
  });

  it('her adın aralığı dizinde, aralıklar bitişik, boyut ve özet tutar', () => {
    expect(Object.keys(index.clips)).toEqual(names.map((n) => n.id));
    let at = 0;
    for (const [id, [start, length]] of Object.entries(index.clips)) {
      expect(start, id).toBe(at);
      expect(length, id).toBeGreaterThan(0);
      expect(length, id).toBeLessThanOrEqual(NAME_PACK_MAX_CLIP_BYTES);
      at += length;
    }
    expect([bytes.length, index.size]).toEqual([at, at]);
    expect(index.sha256).toBe(createHash('sha256').update(bytes).digest('hex'));
    expect(bytes.length).toBeLessThan(NAME_PACK_MAX_BYTES);
  });
});

describe('paket lisansı', () => {
  it('lisans satırı kendi üretimimiz', () => {
    const row = read('assets/LICENSES.md')
      .split('\n')
      .find((l) => l.includes('`public/assets/names/tr/names.bin`'));
    expect(row).toContain('kendi üretimimiz');
    expect(row).toContain('Tüm hakları saklıdır');
  });
});

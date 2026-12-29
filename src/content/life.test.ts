import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MOVE_KEYS, lineClipPath } from '../domain/learn';
import { getLearnLevel } from './learn';
import type { LearnText } from './learn';
import { BEAR_FACES, LIFE } from './life';
import type { LifeCatalog, LifeChapter } from './life';

/**
 * Hayat Bilgisi içeriği (F10-A). Ağaç büyüdükçe planlama skill'i de bunu koşar;
 * denetimler örnek bozuk içerikle de sınanır: repoda hazır bölüm yokken boşa
 * geçmesin.
 */

const root = join(__dirname, '../..');
const ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;
const AUDIO_DIR = 'assets/audio/tr/learn/life/age2';
const KB = 1024;
const MB = 1024 * KB;

/** İçerik kuralları 1-3 ve 5 (docs/plans/F10/F10-agac.md) */
const BANNED_TEXT: readonly (readonly [string, RegExp])[] = [
  ['zorlama', /m[ae]l[ıi]s[ıi]n/u],
  // "istemezsen" sıcak karşılıktır, uyarı değil (kural 2)
  ['koşullu uyarı', /(?<!iste)m[ae]zs[ae]/u],
  ['bitirme baskısı', /(?<!\p{L})bitir/u],
  ['ödül ya da ceza', /(?<!\p{L})(ödül|ceza)/u],
  ['sağlık iddiası', /(?<!\p{L})hasta( ol|lan)/u],
  [
    'boğulma riski',
    /(?<!\p{L})(üzüm|kuruyemi|fındı|fıst|ceviz|badem|leblebi|patlamış mısır|sert şeker|lolipop|sakız|çiğ havu|kiraz|zeytin(?!ya))/u,
  ],
];
/** Üzüm çiziminin adı `purple-object`: ada göre yakalanmaz */
const BANNED_IMAGE =
  /colors\/purple-object\.|(grape|peanut|chestnut|hazelnut|popcorn|candy|lollipop|carrot|cherr|olive)[^/]*$/;

const chapterLines = ({ steps, move }: LifeChapter): LearnText[] => [
  ...steps.flatMap((s) => (s.kind === 'question' ? [s, s.yes, s.no] : [s])),
  ...(move ? [move.request, move.done] : []),
];
const chapterScenes = ({ steps, move }: LifeChapter) => [
  ...steps,
  ...(move ? [move] : []),
];

function treeProblems({ tree, chapters }: LifeCatalog): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const headings = new Set<string>();
  const level = (
    nodes: readonly object[],
    children: 'branches' | 'headings' | null,
    at: string,
  ) => {
    const labels = new Set<string>();
    for (const raw of nodes) {
      const node = raw as Record<string, unknown>;
      const id = String(node.id);
      const keys = ['id', 'label', ...(children ? [children] : [])];
      if (Object.keys(node).sort().join() !== keys.sort().join()) {
        out.push(`basamak biçimi: ${at}${id}`);
      }
      if (!ID.test(id)) out.push(`id biçimi: ${id}`);
      if (ids.has(id)) out.push(`id yineleniyor: ${id}`);
      ids.add(id);
      const label = typeof node.label === 'string' ? node.label.trim() : '';
      if (!label) out.push(`label boş: ${id}`);
      if (labels.has(label)) out.push(`label yineleniyor: ${label}`);
      labels.add(label);
      if (!children) {
        headings.add(id);
        continue;
      }
      const below = (node[children] ?? []) as object[];
      level(below, children === 'branches' ? 'headings' : null, `${at}${id}/`);
    }
  };
  level(tree.topics, 'branches', '');
  for (const id of Object.keys(chapters)) {
    if (!headings.has(id)) out.push(`başlığı olmayan bölüm: ${id}`);
  }
  return out;
}

function chapterProblems({ chapters }: LifeCatalog): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const [heading, chapter] of Object.entries(chapters)) {
    const bad = (what: string) => out.push(`${heading}: ${what}`);
    const questions = chapter.steps.filter((s) => s.kind === 'question');
    if (questions.length !== 1) bad('tek soru olmalı');
    for (const s of chapter.steps) {
      if (s.kind !== 'story' && s.kind !== 'question') bad('adım türü');
      if (
        s.kind === 'question' &&
        !['shapes', 'triangle', 'keys', 'halves'].includes(s.answer)
      ) {
        bad('cevap yolu');
      }
    }
    if (Array.isArray(chapter.move)) bad('en çok bir hareket');
    else if (chapter.move && !(chapter.move.type in MOVE_KEYS)) {
      bad('hareket türü');
    }
    for (const scene of chapterScenes(chapter)) {
      if (!(scene.face in BEAR_FACES)) bad(`yüz: ${scene.face}`);
      // Eylem pozunun nesnesi çizimde: yanına ikinci nesne konmaz (D-080)
      if (scene.face !== 'normal' && scene.image) {
        bad(`pozun yanında nesne: ${scene.face}`);
      }
      if (scene.image && BANNED_IMAGE.test(scene.image)) {
        bad(`boğulma riski görseli: ${scene.image}`);
      }
    }
    const lines = chapterLines(chapter);
    if (lines.length > 18) bad('satır sayısı 18’i geçiyor');
    for (const line of lines) {
      if (!ID.test(line.id) || !line.id.startsWith(`${heading}-`)) {
        bad(`satır id: ${line.id}`);
      }
      if (seen.has(line.id)) bad(`satır id yineleniyor: ${line.id}`);
      seen.add(line.id);
      const rest = line.text.replace(/^\{ad\}, /, '');
      if (/[{}]/.test(rest)) bad(`{ad} yalnız satır başında: ${line.id}`);
      if (rest.trim().split(/\s+/).length > 10) bad(`10 sözcük: ${line.id}`);
      const lower = rest.normalize('NFC').toLocaleLowerCase('tr');
      for (const [rule, pattern] of BANNED_TEXT) {
        if (pattern.test(lower)) bad(`${rule}: ${line.id}`);
      }
    }
  }
  return out;
}

/** Hazır başlığın bütün ses, görsel ve lisans satırları; `life/` boyutu */
function assetProblems(catalog: LifeCatalog): string[] {
  const out: string[] = [];
  const md = readFileSync(join(root, 'assets/LICENSES.md'), 'utf8');
  const file = (path: string, limit: number): number => {
    const full = join(root, 'public', path);
    if (!existsSync(full)) {
      out.push(`dosya yok: ${path}`);
      return 0;
    }
    const { size } = statSync(full);
    if (size > limit) out.push(`büyük: ${path}`);
    if (!md.includes(`\`public/${path}\``)) out.push(`lisans yok: ${path}`);
    return size;
  };
  // Sabit 64 kbps: 6 sn = 48 000 bayt, 60 KB sınırından dar
  const audio = (line: LearnText) =>
    file(`${AUDIO_DIR}/${line.id}.mp3`, 6 * 8000);
  const chapters = Object.entries(catalog.chapters);
  if (chapters.length === 0) return out;
  audio(catalog.common.intro);
  for (const [heading, chapter] of chapters) {
    const sounds = chapterLines(chapter).reduce((n, l) => n + audio(l), 0);
    const images = chapterScenes(chapter).flatMap((s) =>
      s.image ? [s.image] : [],
    );
    const sizes = [...new Set(images)].reduce(
      (n, i) => n + file(i, 50 * KB),
      0,
    );
    if (sounds + sizes > MB) out.push(`bölüm 1 MB’ı geçiyor: ${heading}`);
  }
  for (const face of Object.values(BEAR_FACES)) file(face, 50 * KB);
  return out;
}

function lifeBytes(): number {
  return [AUDIO_DIR, 'assets/img/life'].reduce((total, path) => {
    const dir = join(root, 'public', path);
    if (!existsSync(dir)) return total;
    return (
      total +
      readdirSync(dir).reduce((n, f) => n + statSync(join(dir, f)).size, 0)
    );
  }, 0);
}

describe('Hayat Bilgisi içeriği', () => {
  it('dört ana konu; üç basamak, id ve label kuralları', () => {
    const main = LIFE.tree.topics.map((t) => [t.id, t.label]);
    expect(main).toEqual(
      expect.arrayContaining([
        ['eating', 'Yemek'],
        ['sleep', 'Uyku'],
        ['play', 'Oyun oynama'],
        ['cleaning', 'Temizlik'],
      ]),
    );
    expect(treeProblems(LIFE)).toEqual([]);
  });

  it('hazır bölümler: biçim ve içerik kuralları', () => {
    expect(chapterProblems(LIFE)).toEqual([]);
  });

  it('hazır bölümler: ses, görsel, lisans, boyut', () => {
    expect(assetProblems(LIFE)).toEqual([]);
    expect(lifeBytes()).toBeLessThanOrEqual(10 * MB);
  });

  it('ortak satırlar: giriş yeni, gerisi renklerin hazır kaydı (D-059)', () => {
    const { intro, lang, age, ...rest } = LIFE.common;
    expect([lang, age]).toEqual(['tr', 2]);
    expect(intro.text.startsWith('{ad}, ')).toBe(true);
    expect(intro.from).toBeUndefined();
    const colors = getLearnLevel('colors', 2)!;
    expect(Object.keys(rest)).toHaveLength(6);
    for (const [key, line] of Object.entries(rest)) {
      const source = colors[key as keyof typeof rest]!;
      expect(line.text, key).toBe(source.text);
      expect(line.from, key).toBe(`colors/age2/${source.id}`);
      const path = lineClipPath('colors', LIFE.common, line, 'name');
      expect(existsSync(join(root, 'public', path)), path).toBe(true);
    }
    expect([intro.face, rest.outro.face]).toEqual(['normal', 'normal']);
  });
});

describe('denetimler bozuk örneği yakalar', () => {
  const story = (id: string, text: string, image?: string) =>
    ({ id, text, image, face: 'normal', kind: 'story' }) as const;
  const question = {
    id: 'chew-question',
    kind: 'question',
    answer: 'halves',
    face: 'normal',
    text: 'Sen de çiğner misin?',
    yes: { id: 'chew-yes', text: 'Ne güzel!' },
    no: { id: 'chew-no', text: 'Olsun, sonra yine bakarız.' },
  } as const;
  const catalog = (
    steps: LifeChapter['steps'],
    headings = [{ id: 'chew', label: 'Isır, çiğne, yut' }],
  ): LifeCatalog => ({
    common: LIFE.common,
    tree: {
      topics: [
        {
          id: 'eating',
          label: 'Yemek',
          branches: [{ id: 'chewing', label: 'Çiğnemek', headings }],
        },
      ],
    },
    chapters: { chew: { steps } },
  });
  const good = [
    story('chew-open', '{ad}, bak! Ayıcık sofrada.'),
    question,
  ] as const;

  it('kurala uyan örnekte sorun yok', () => {
    expect(treeProblems(catalog(good))).toEqual([]);
    expect(chapterProblems(catalog(good))).toEqual([]);
  });

  it.each([
    'Bunu yapmalısın.',
    'Yemelisin.',
    'Yapmazsan üzülürüm.',
    'Bitirmezsen kalkma.',
    'Tabağını bitir.',
    'Sana ödül var.',
    'Yemezsek büyüyemeyiz.',
    'Elini yıkamazsa olmaz.',
    'Bunu ye, hasta olmazsın.',
    'Bunu ye, hastalanmazsın.',
    'Üzümü ağzına at.',
    'Üzüm yiyor.'.normalize('NFD'),
    'Kiraz yiyor.',
    'Bir zeytin aldı.',
    'Fındığı kır.',
    'Patlamış mısır yiyor.',
    'Çiğ havucu ısırıyor.',
  ])('yasak kalıp: %s', (text) => {
    const found = chapterProblems(catalog([...good, story('chew-bad', text)]));
    expect(found.length, text).toBeGreaterThan(0);
  });

  it('sıcak karşılık yasak kalıba takılmaz', () => {
    const steps = [...good, story('chew-warm', 'İstemezsen sonra bakarız.')];
    expect(chapterProblems(catalog(steps))).toEqual([]);
  });

  it('riskli görsel, uzun satır, ortada {ad}, yabancı id, ikinci soru', () => {
    const one = (step: LifeChapter['steps'][number]) =>
      chapterProblems(catalog([...good, step]));
    expect(
      one(story('chew-a', 'Bak.', 'assets/img/colors/purple-object.svg')),
    ).toHaveLength(1);
    expect(
      one(story('chew-f', 'Bak.', 'assets/img/learn/cherries.svg')),
    ).toHaveLength(1);
    expect(
      one(story('chew-b', 'bir iki üç dört beş altı yedi sekiz dokuz on on')),
    ).toHaveLength(1);
    expect(one(story('chew-c', 'Bak {ad}.'))).toHaveLength(1);
    expect(one(story('sleep-d', 'Bak.'))).toHaveLength(1);
    expect(one({ ...question, id: 'chew-e' }).length).toBeGreaterThan(0);
    const long = Array.from({ length: 16 }, (_, i) =>
      story(`chew-${i}`, 'Bak.'),
    );
    expect(chapterProblems(catalog([...good, ...long]))).toHaveLength(1);
  });

  it('eylem pozunun yanına nesne konmaz, tek başına olur', () => {
    const pose = { ...story('chew-g', 'Çiğniyor.'), face: 'chewing' } as const;
    const image = 'assets/img/learn/bread.svg';
    expect(chapterProblems(catalog([...good, pose]))).toEqual([]);
    expect(chapterProblems(catalog([...good, { ...pose, image }]))).toEqual([
      'chew: pozun yanında nesne: chewing',
    ]);
  });

  it('yinelenen id ve kardeş label, biçimsiz id, fazladan basamak', () => {
    const found = treeProblems(
      catalog(good, [
        { id: 'chew', label: 'Aynı' },
        { id: 'chew', label: 'Aynı' },
        { id: 'Büyük', label: 'Başka' },
        { id: 'deep', label: 'Derin', headings: [] } as never,
      ]),
    );
    expect(found).toEqual([
      'id yineleniyor: chew',
      'label yineleniyor: Aynı',
      'id biçimi: Büyük',
      'basamak biçimi: eating/chewing/deep',
    ]);
    expect(treeProblems(catalog(good, []))).toEqual([
      'başlığı olmayan bölüm: chew',
    ]);
  });

  it('hazır başlığın eksik sesi ve görseli yakalanır', () => {
    const found = assetProblems(
      catalog([...good, story('chew-x', 'Bak.', 'assets/img/life/yok.svg')]),
    );
    expect(found).toContain(`dosya yok: ${AUDIO_DIR}/intro.mp3`);
    expect(found).toContain(`dosya yok: ${AUDIO_DIR}/chew-open.mp3`);
    expect(found).toContain('dosya yok: assets/img/life/yok.svg');
  });
});

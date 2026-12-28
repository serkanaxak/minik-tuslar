import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getLearnLevel } from '../../src/content/learn';
import { learnClipPath } from '../../src/domain/learn';
import {
  LEARN_MAX_CALLS,
  LEARN_QUESTION_STYLE,
  LEARN_STYLE,
  MAX_CALLS,
  buildRequest,
  contentItems,
  encodeArgs,
  extractAudioBase64,
  gainDb,
  learnLines,
  learnOutputPath,
  learnSpokenText,
  learnTopics,
  measureArgs,
  parseLoudness,
  outputPath,
  parseArgs,
  planImitations,
  planJobs,
  planLearn,
  planOwnName,
  planOwnLetters,
  remainingOwnLetterCalls,
  OWN_LETTERS_MAX_CALLS,
  planLearnCopies,
  sayLetters,
  planLook,
  planMoves,
  MOVES_MAX_CALLS,
  remainingMoveCalls,
  planName,
  shouldSkip,
  spokenText,
  withinLearnLimit,
  withinLimit,
} from './lib.ts';
import type {
  LearnExtensionLike,
  LearnLevelLike,
  LearnMovesLike,
  OwnLettersLike,
} from './lib.ts';

describe('ses üretim betiği (saf parçalar)', () => {
  it('çıktı yolu', () => {
    expect(outputPath('/r', 'tr', 'animals', 'cow')).toBe(
      '/r/public/assets/audio/tr/animals/cow.mp3',
    );
  });
  it('var olanı atlar, --force ile atlamaz', () => {
    expect(shouldSkip(true, false)).toBe(true);
    expect(shouldSkip(true, true)).toBe(false);
    expect(shouldSkip(false, false)).toBe(false);
  });
  it('Türkçe büyük harf', () => {
    expect(spokenText('inek', 'tr')).toBe('İnek');
    expect(spokenText('cow', 'en')).toBe('Cow');
  });
  it('istek gövdesi: talimat metne girmez, ses ayarı var', () => {
    const b = buildRequest('İnek', 'Sulafat', 'tr');
    const c = b.input[0]!.content[0]!;
    expect(c.text).toBe('İnek');
    expect(c.annotations[0]!.type).toBe('speech_metadata');
    expect(b.generation_config.speech_config[0]!.voice).toBe('Sulafat');
  });
  it('tr isteği: language tr-TR ve Türkçe telaffuz talimatı, text yalnız kelime', () => {
    const b = buildRequest('İnek', 'Vindemiatrix', 'tr');
    const c = b.input[0]!.content[0]!;
    expect(b.generation_config.speech_config[0]!.language).toBe('tr-TR');
    expect(c.text).toBe('İnek');
    expect(c.annotations[0]!.style).toBe(
      'Ana dili Türkçe olan, İstanbul Türkçesi konuşan sıcak bir anne sesi; tek kelime, yavaş ve net',
    );
  });
  it('en isteği: en-US, Türkçe talimat yok', () => {
    const b = buildRequest('Cow', 'Vindemiatrix', 'en');
    expect(b.generation_config.speech_config[0]!.language).toBe('en-US');
    expect(b.input[0]!.content[0]!.annotations[0]!.style).not.toMatch(
      /Turkish/i,
    );
  });
  it('language değeri geçersiz kılınabilir (tr)', () => {
    const b = buildRequest('İnek', 'V', 'tr', { languageCode: 'tr' });
    expect(b.generation_config.speech_config[0]!.language).toBe('tr');
  });
  it('yanıttan ses verisini bulur', () => {
    expect(extractAudioBase64({ output_audio: { data: 'AAA' } })).toBe('AAA');
    expect(
      extractAudioBase64({
        steps: [{ content: [{ type: 'audio', data: 'BBB' }] }],
      }),
    ).toBe('BBB');
    expect(extractAudioBase64({ x: 1 })).toBeNull();
  });
  it('en isteği: İngilizce anne sesi talimatı', () => {
    const b = buildRequest('Cow', 'Vindemiatrix', 'en');
    expect(b.input[0]!.content[0]!.annotations[0]!.style).toBe(
      "A warm mother's voice, a native American English speaker; a single word, slow and clear",
    );
  });
  it('--lang: varsayılan all, geçersiz değer hata', () => {
    expect(parseArgs([]).lang).toBe('all');
    expect(parseArgs(['--lang', 'en']).lang).toBe('en');
    expect(() => parseArgs(['--lang', 'de'])).toThrow();
  });
  it('iş listesi: seçilen diller, var olan atlanır, --only ve --force', () => {
    const items = [
      { topic: 'animals', item: { id: 'cow', tr: 'inek', en: 'cow' } },
      { topic: 'colors', item: { id: 'red', tr: 'kırmızı', en: 'red' } },
    ];
    const exists = (p: string) => p.endsWith('/tr/animals/cow.mp3');
    const base = { only: null, force: false };
    const keys = (o: Parameters<typeof planJobs>[2]) =>
      planJobs('/r', items, o, exists).map(
        (j) => `${j.lang}.${j.topic}.${j.item.id}`,
      );
    expect(keys({ ...base, lang: 'all' })).toEqual([
      'tr.colors.red',
      'en.animals.cow',
      'en.colors.red',
    ]);
    expect(keys({ ...base, lang: 'tr' })).toEqual(['tr.colors.red']);
    expect(keys({ lang: 'tr', only: 'animals.cow', force: true })).toEqual([
      'tr.animals.cow',
    ]);
  });
  it('çağrı sınırı 120 (D-026)', () => {
    expect(MAX_CALLS).toBe(120);
    expect(withinLimit(120)).toBe(true);
    expect(withinLimit(121)).toBe(false);
  });
  it('argümanlar', () => {
    expect(parseArgs(['--sample', 'animals.cow', '--out', '/x']).sample).toBe(
      'animals.cow',
    );
    expect(parseArgs(['--force']).force).toBe(true);
    expect(() => parseArgs(['--bilinmeyen'])).toThrow();
    expect(() => parseArgs(['--voice'])).toThrow();
  });
});

describe('loudness (D-015): kısa dosyada da doğru', () => {
  const summary = [
    '[Parsed_ebur128_2] t: 0.1 I: -70.0 LUFS',
    'Summary:',
    '  Integrated loudness:',
    '    I:         -13.9 LUFS',
    '  True peak:',
    '    Peak:       -3.2 dBFS',
  ].join('\n');

  it('ölçüm: dosya döngüyle uzatılır (400 ms altı ölçülemez)', () => {
    const af = measureArgs('a.wav').join(' ');
    expect(af).toContain('aloop=loop=-1');
    expect(af).toContain('atrim=duration=6');
    expect(af).toContain('ebur128=peak=true');
  });
  it('özet okunur; okunamazsa hata', () => {
    expect(parseLoudness(summary)).toEqual({ lufs: -13.9, peakDb: -3.2 });
    expect(() => parseLoudness('bos')).toThrow();
  });
  it('yüksek ses -20 LUFS düzeyine kısılır', () => {
    expect(gainDb({ lufs: -13.9, peakDb: -3.2 })).toBeCloseTo(-6.1);
  });
  it('kısık ses hedefe yükseltilir', () => {
    expect(gainDb({ lufs: -22.3, peakDb: -2.6 })).toBeCloseTo(2.3);
  });
  it('kodlama: sabit kazanç, ardından tepe sınırlayıcı (-4 dBFS)', () => {
    expect(encodeArgs('a.wav', 'b.mp3', -6.1).join(' ')).toContain(
      'volume=-6.10dB,alimiter=limit=0.631:level=false',
    );
  });
});

describe('yansıma planı (D-026)', () => {
  const list = [
    { key: 'animals.goat', text: 'Meee' },
    { key: 'vehicles.truck', text: 'Düüt' },
  ];
  it('sfx yoluna yazar, var olanı atlar', () => {
    const jobs = planImitations('/r', list, { only: null, force: false }, (p) =>
      p.includes('goat'),
    );
    expect(jobs).toEqual([
      { text: 'Düüt', dest: '/r/public/assets/sfx/vehicles/truck.mp3' },
    ]);
  });
  it('--only ve --sfx', () => {
    const opts = { only: 'animals.goat', force: false };
    expect(planImitations('/r', list, opts, () => false)).toHaveLength(1);
    expect(parseArgs(['--sfx']).sfx).toBe(true);
  });
});

describe('anlatım sesi planı (F6-C)', () => {
  const level = getLearnLevel('colors', 2)!;
  const none = () => false;
  const opts = { only: null, force: false, subtopic: null };

  it('{ad} öneki çıkar, kalan büyük harfle başlar', () => {
    expect(learnSpokenText('{ad}, bak! Bu sarı.')).toBe('Bak! Bu sarı.');
    expect(learnSpokenText('{ad}, ışık yanıyor.')).toBe('Işık yanıyor.');
    expect(learnSpokenText('{ad}, iyi misin?')).toBe('İyi misin?');
    expect(learnSpokenText('Bu muz.')).toBe('Bu muz.');
  });

  it('başka yer tutucu kalırsa gönderilmez', () => {
    expect(() => learnSpokenText('Bak {ad}, bu sarı.')).toThrow(/Yer tutucu/);
    expect(() => learnSpokenText('{ad}, {renk} bu.')).toThrow(/Yer tutucu/);
    expect(() => learnSpokenText('{ad}')).toThrow(/Yer tutucu/);
  });

  it('bütün satırlardan çıkan metinde ad ve yer tutucu yok', () => {
    for (const j of planLearn('/r', 'colors', level, opts, none)) {
      expect(j.text, j.id).not.toMatch(/[{}]/);
    }
  });

  it('yol, uygulamanın ses yolu sözleşmesiyle aynı', () => {
    expect(learnOutputPath('/r', 'tr', 'colors', 2, 'intro')).toBe(
      `/r/public/${learnClipPath('tr', 'colors', 2, 'intro')}`,
    );
    const jobs = planLearn('/r', 'colors', level, opts, none);
    for (const j of jobs)
      expect(j.dest).toBe(
        `/r/public/${learnClipPath('tr', 'colors', 2, j.id)}`,
      );
  });

  it('tüm seviye: ortak satırlar + her adım + cevaplar, id benzersiz', () => {
    const lines = learnLines(level, null);
    const steps = level.subtopics.flatMap((s) => s.steps);
    const answers = steps.filter((s) => s.kind === 'question').length * 2;
    expect(lines).toHaveLength(7 + steps.length + answers);
    expect(new Set(lines.map((l) => l.id)).size).toBe(lines.length);
  });

  it('alt konu: ortak satırlar + yalnız o rengin satırları', () => {
    const ids = learnLines(level, 'yellow').map((l) => l.id);
    expect(ids.slice(0, 7)).toEqual([
      'intro',
      'instruction-shapes',
      'instruction-keys',
      'instruction-triangle',
      'instruction-halves',
      'no-answer',
      'outro',
    ]);
    expect(ids.some((i) => i.startsWith('yellow-'))).toBe(true);
    expect(ids.some((i) => i.startsWith('red-'))).toBe(false);
    expect(() => learnLines(level, 'nope')).toThrow(/Alt konu/);
  });

  it('var olan atlanır, --force atlamaz, --only tek satır', () => {
    const all = planLearn('/r', 'colors', level, opts, none);
    const skipFirst = planLearn('/r', 'colors', level, opts, (p) =>
      p.endsWith('/intro.mp3'),
    );
    expect(skipFirst).toHaveLength(all.length - 1);
    const forced = planLearn(
      '/r',
      'colors',
      level,
      { ...opts, force: true },
      () => true,
    );
    expect(forced).toHaveLength(all.length);
    const one = planLearn(
      '/r',
      'colors',
      level,
      { ...opts, only: 'no-answer' },
      none,
    );
    expect(one.map((j) => j.id)).toEqual(['no-answer']);
    expect(() =>
      planLearn('/r', 'colors', level, { ...opts, only: 'yok' }, none),
    ).toThrow(/Satır yok/);
  });

  it('stil: soru yumuşak soru tonuyla, özet 10,5 sn, diğerleri 6 sn', () => {
    const jobs = planLearn('/r', 'colors', level, opts, none);
    const q = jobs.find((j) => j.id === 'yellow-question')!;
    expect(q.style).toBe(LEARN_QUESTION_STYLE);
    expect(jobs.find((j) => j.id === 'intro')!.style).toBe(LEARN_STYLE);
    expect(jobs.find((j) => j.id === 'yellow-recap')!.maxSeconds).toBe(10.5);
    expect(jobs.find((j) => j.id === 'yellow-color')!.maxSeconds).toBe(6);
  });

  it('çağrı sınırı 160, var olan dosyalar dahil', () => {
    expect(LEARN_MAX_CALLS).toBe(160);
    expect(withinLearnLimit(0, 160)).toBe(true);
    expect(withinLearnLimit(40, 121)).toBe(false);
  });

  it('--learn, --subtopic, --age okunur', () => {
    const a = parseArgs(['--learn', 'colors', '--subtopic', 'yellow']);
    expect(a).toMatchObject({ learn: 'colors', subtopic: 'yellow', age: 2 });
    expect(parseArgs(['--learn', 'colors', '--age', '3']).age).toBe(3);
    expect(() => parseArgs(['--age', 'x'])).toThrow();
  });
});

describe('ad modu (F6-E)', () => {
  const none = () => false;
  const vars = { CHILD_NAME: 'Deniz' };
  it('ad yalnız ortamdan gelir; --name değer almaz, mesaj adı yazmaz', () => {
    expect(parseArgs(['--name']).name).toBe(true);
    expect(() => parseArgs(['--name', 'Deniz'])).toThrow('değer almaz');
    expect(() => parseArgs(['--name', 'Deniz'])).not.toThrow('Deniz');
    expect(
      planName('/r', { CHILD_NAME: ' deniz ' }, { force: false }, none)!.text,
    ).toBe('Deniz');
  });
  it('çıktı public/ dışında, git dışı .private/ altında, adsız dosya adıyla', () => {
    expect(planName('/r', vars, { force: false }, none)!.dest).toBe(
      '/r/.private/learn-name.mp3',
    );
    expect(readFileSync('.gitignore', 'utf8').split('\n')).toContain(
      '.private/',
    );
  });
  it('ad yoksa çalışmaz', () => {
    for (const bad of [{}, { CHILD_NAME: '  ' }, { CHILD_NAME: '{ad}' }]) {
      expect(() => planName('/r', bad, { force: false }, none)).toThrow(
        'CHILD_NAME',
      );
    }
  });
  it('var olan dosya --force olmadan yeniden üretilmez', () => {
    expect(planName('/r', vars, { force: false }, () => true)).toBeNull();
    expect(planName('/r', vars, { force: true }, () => true)).not.toBeNull();
  });
});

describe('kelime öğeleri (gerçek content/)', () => {
  it('anlatım dosyaları (learn-*.json) öğe listesi sayılmaz', () => {
    const items = contentItems(readdirSync('content'), (f) =>
      readFileSync(`content/${f}`, 'utf8'),
    );
    expect(items.get('animals.cow')?.item.tr).toBe('inek');
    expect([...items.keys()].some((k) => k.startsWith('learn-'))).toBe(false);
  });
});

describe('"Bak!" / "Look!" (D-041)', () => {
  it('iki dosya, adsız metin; var olan atlanır', () => {
    const jobs = planLook('/r', { force: false }, () => false);
    expect(jobs.map((j) => [j.lang, j.text, j.dest])).toEqual([
      ['tr', 'Bak!', '/r/public/assets/audio/tr/common/look.mp3'],
      ['en', 'Look!', '/r/public/assets/audio/en/common/look.mp3'],
    ]);
    expect(planLook('/r', { force: false }, () => true)).toEqual([]);
    expect(parseArgs(['--look']).look).toBe(true);
  });
});

describe('ortak satır kopyalama ve konu döngüsü (F7-D)', () => {
  const colors = getLearnLevel('colors', 2)!;
  const animals = getLearnLevel('animals', 2)!;
  const ref = { topic: 'colors', level: colors };
  const opts = { only: null, force: false, subtopic: null, ref };
  const srcOnly = (p: string) => p.includes('/colors/');

  it('metni aynı altı ortak satır kopyalanır, giriş (farklı metin) üretilir', () => {
    const copies = planLearnCopies('/r', 'animals', animals, opts, srcOnly);
    expect(copies.map((c) => c.id).sort()).toEqual([
      'instruction-halves',
      'instruction-keys',
      'instruction-shapes',
      'instruction-triangle',
      'no-answer',
      'outro',
    ]);
    expect(copies[0]!.src).toContain('/learn/colors/age2/');
    expect(copies[0]!.dest).toContain('/learn/animals/age2/');
    const jobs = planLearn('/r', 'animals', animals, opts, srcOnly);
    const ids = jobs.map((j) => j.id);
    expect(ids).toContain('intro');
    expect(ids).not.toContain('no-answer');
    expect(ids).not.toContain('outro');
  });

  it('metin farklıysa kopyalamaz, üretir', () => {
    const changed = {
      ...animals,
      noAnswer: { ...animals.noAnswer, text: 'Başka bir cümle.' },
    };
    const copies = planLearnCopies('/r', 'animals', changed, opts, srcOnly);
    expect(copies.map((c) => c.id)).not.toContain('no-answer');
    const jobs = planLearn('/r', 'animals', changed, opts, srcOnly);
    expect(jobs.map((j) => j.id)).toContain('no-answer');
  });

  it('kaynak dosya yoksa üretir; hedef varsa kopyalamaz; renk kendine kopyalamaz', () => {
    const none = () => false;
    expect(planLearnCopies('/r', 'animals', animals, opts, none)).toEqual([]);
    expect(
      planLearn('/r', 'animals', animals, opts, none).map((j) => j.id),
    ).toContain('outro');
    const destExists = (p: string) =>
      p.includes('/colors/') || p.endsWith('/animals/age2/outro.mp3');
    expect(
      planLearnCopies('/r', 'animals', animals, opts, destExists).map(
        (c) => c.id,
      ),
    ).not.toContain('outro');
    expect(planLearnCopies('/r', 'colors', colors, opts, () => true)).toEqual(
      [],
    );
  });

  it('kopya çağrı sayılmaz: toplam iş = satırlar - kopyalar', () => {
    const all = learnLines(animals, null).length;
    const jobs = planLearn('/r', 'animals', animals, opts, srcOnly);
    expect(jobs).toHaveLength(all - 6);
  });

  it('konu döngüsü', () => {
    expect(learnTopics('animals, vehicles,numbers,animals', null)).toEqual([
      'animals',
      'vehicles',
      'numbers',
    ]);
    expect(() => learnTopics('animals,vehicles', 'farm')).toThrow(/tek konu/);
    expect(learnTopics('animals', 'farm')).toEqual(['animals']);
    expect(() => learnTopics(' , ', null)).toThrow();
  });
});

describe('hareket sesleri (F8-D, F8-G)', () => {
  const text = (id: string) => ({ id, text: `${id}.` });
  const content = {
    lang: 'tr' as const,
    instructionUp: text('instruction-up'),
    instructionDown: text('instruction-down'),
    instructionTouch: text('instruction-touch'),
    instructionSpace: text('instruction-space'),
    instructionCircle: text('instruction-circle'),
    topics: {
      vehicles: {
        road: { request: text('road-request'), done: text('road-done') },
      },
      animals: {
        home: { request: text('crouch-request'), done: text('crouch-done') },
      },
    },
  };

  it('--moves; konudan bağımsız yol, var olan atlanır; yönergeler önce', () => {
    expect(parseArgs(['--moves']).moves).toBe(true);
    expect(parseArgs([]).moves).toBe(false);
    const jobs = planMoves('/r', content, { force: false }, (p) =>
      /\/(instruction-(up|down|touch)|crouch-\w+)\.mp3$/.test(p),
    );
    expect(jobs.map((j) => j.id)).toEqual([
      'instruction-space',
      'instruction-circle',
      'road-request',
      'road-done',
    ]);
    expect(jobs[0]).toMatchObject({
      // Türkçe büyük harf: i → İ
      text: 'İnstruction-space.',
      dest: '/r/public/assets/audio/tr/learn/moves/instruction-space.mp3',
    });
  });

  it('gerçek içerik: 60 yeni satır, var olan 11 atlanır, önce taşıtlar', () => {
    const real = JSON.parse(
      readFileSync(
        new URL('../../content/learn-moves.json', import.meta.url),
        'utf8',
      ),
    ) as LearnMovesLike;
    const old =
      /\/(instruction-(up|down|touch)|(jump|crouch|arms-up|arms-down)-(request|done))\.mp3$/;
    const jobs = planMoves('/r', real, { force: false }, (p) => old.test(p));
    expect(jobs).toHaveLength(60);
    expect(planMoves('/r', real, { force: false }, () => false)).toHaveLength(
      71,
    );
    expect(jobs.slice(0, 4).map((j) => j.id)).toEqual([
      'instruction-space',
      'instruction-circle',
      'vehicles-road-request',
      'vehicles-road-done',
    ]);
  });

  it('çağrı sınırı 85, koşular arasında toplam', () => {
    expect(MOVES_MAX_CALLS).toBe(85);
    expect(remainingMoveCalls(0)).toBe(85);
    expect(remainingMoveCalls(60)).toBe(25);
    expect(remainingMoveCalls(90)).toBe(0);
  });
});

describe('3 yaş harf satırları (F8-B)', () => {
  const read = (topic: string) =>
    (
      JSON.parse(
        readFileSync(
          new URL(`../../content/learn-${topic}.json`, import.meta.url),
          'utf8',
        ),
      ) as { levels: LearnExtensionLike[] }
    ).levels[1]!;
  const opts = { only: null, force: false, subtopic: null };
  const none = () => false;

  it('yalnız yeni satırlar üretilir: yönerge, soru, karşılık', () => {
    const jobs = planLearn('/r', 'colors', read('colors'), opts, none);
    expect(jobs).toHaveLength(17);
    for (const j of jobs) {
      expect(j.dest).toContain('/learn/colors/age3/');
      expect(j.text).not.toMatch(/[{}]/);
    }
  });

  it('dört konuda toplam 50 çağrı: ortak yönerge kopyalanır', () => {
    const ref = { topic: 'colors', level: read('colors') };
    const exists = (p: string) =>
      p.endsWith('/colors/age3/instruction-letter-touch.mp3');
    const total = ['colors', 'animals', 'vehicles', 'numbers'].reduce(
      (n, topic) =>
        n +
        planLearn('/r', topic, read(topic), { ...opts, ref }, exists).length,
      0,
    );
    // colors'un yönergesi burada var sayılır: ilk koşuda o da 1 çağrı
    expect(total + 1).toBe(50);
    const shared = planLearn(
      '/r',
      'animals',
      read('animals'),
      { ...opts, ref },
      exists,
    );
    expect(shared.map((j) => j.id)).not.toContain('instruction-letter-touch');
    expect(
      planLearnCopies(
        '/r',
        'animals',
        read('animals'),
        { ...opts, ref },
        exists,
      ).map((c) => c.id),
    ).toEqual(['instruction-letter-touch']);
  });

  it('harfin sesi: küçük harf ve ton eki; harfin adı: "ke"', () => {
    const text = 'Kedi K ile başlar. K tuşunu bulur musun?';
    const sound = sayLetters(text, 'sound');
    expect(sound.text).toBe('Kedi k ile başlar. k tuşunu bulur musun?');
    expect(sound.style).toContain('"k" harfini adıyla değil, kısa sesiyle');
    expect(sayLetters(text, 'name')).toEqual({
      text: 'Kedi ke ile başlar. Ke tuşunu bulur musun?',
      style: '',
    });
    expect(sayLetters('Yaşasın, buldun! B, balık!', 'name').text).toBe(
      'Yaşasın, buldun! Be, balık!',
    );
    // ünlü ve rakam olduğu gibi
    expect(sayLetters('Araba A ile başlar. 3 tuşu.', 'sound')).toEqual({
      text: 'Araba A ile başlar. 3 tuşu.',
      style: '',
    });
  });

  it('kısa ses -sound yoluna; ünlü tek dosyadır, kopyalanmaz (D-068)', () => {
    const sound = { ...opts, letterAs: 'sound' as const };
    const dir = '/r/public/assets/audio/tr/learn/colors/age3';
    const have = (p: string) =>
      p === `${dir}/brown-letter.mp3` || p === `${dir}/red-letter.mp3`;
    const jobs = planLearn('/r', 'colors', read('colors'), sound, have);
    const dests = jobs.map((j) => j.dest);
    expect(dests).toContain(`${dir}/red-letter-sound.mp3`);
    expect(dests).not.toContain(`${dir}/brown-letter-sound.mp3`);
    // harfsiz satır tek dosya
    expect(dests).toContain(`${dir}/instruction-letter-touch.mp3`);
    expect(dests).not.toContain(`${dir}/brown-letter.mp3`);
    expect(
      planLearnCopies('/r', 'colors', read('colors'), sound, have),
    ).toEqual([]);
  });

  it('iki biçim toplam 80 çağrı', () => {
    const made = new Set<string>();
    const exists = (p: string) => made.has(p);
    const ref = { topic: 'colors', level: read('colors') };
    let calls = 0;
    for (const letterAs of ['name', 'sound'] as const) {
      for (const topic of ['colors', 'animals', 'vehicles', 'numbers']) {
        const o = { ...opts, ref, letterAs };
        const level = read(topic);
        for (const c of planLearnCopies('/r', topic, level, o, exists)) {
          made.add(c.dest);
        }
        for (const j of planLearn('/r', topic, level, o, exists)) {
          made.add(j.dest);
          calls++;
        }
      }
    }
    expect(calls).toBe(80);
  });

  it('--letter-as sound|name', () => {
    expect(parseArgs([]).letterAs).toBe('name');
    expect(parseArgs(['--letter-as', 'sound']).letterAs).toBe('sound');
    expect(() => parseArgs(['--letter-as', 'x'])).toThrow();
  });
});

describe('kendi adının harfi üretimi (F8-E)', () => {
  const content = JSON.parse(
    readFileSync(
      new URL('../../content/learn-name.json', import.meta.url),
      'utf8',
    ),
  ) as Parameters<typeof planOwnName>[1];

  it('49 çağrı, 1 kopya (yönerge); ad yer tutucusu gitmez', () => {
    const { jobs, copies } = planOwnName(
      '/r',
      content,
      { force: false },
      () => false,
    );
    expect(jobs).toHaveLength(49);
    expect(copies).toHaveLength(1);
    expect(jobs.filter((j) => j.id.endsWith('-sound'))).toHaveLength(20);
    for (const j of jobs) expect(j.text).not.toMatch(/[{}]/);
    const dir = '/r/public/assets/audio/tr/learn';
    expect(copies[0]).toMatchObject({
      src: `${dir}/colors/age3/instruction-letter-touch.mp3`,
      dest: `${dir}/name/age3/instruction-letter-touch.mp3`,
    });
  });

  it('var olan atlanır', () => {
    const plan = planOwnName('/r', content, { force: false }, () => true);
    expect(plan).toEqual({ jobs: [], copies: [] });
  });
});

describe('Harfler konusu üretim planı (F8-C)', () => {
  const level = JSON.parse(
    readFileSync(
      new URL('../../content/learn-letters.json', import.meta.url),
      'utf8',
    ),
  ).levels[0] as LearnLevelLike;

  /** İki koşu (ad, sonra kısa ses): her koşunun ürettikleri var sayılır. */
  function run(subtopic: string | null) {
    const have = new Set<string>();
    const exists = (p: string) => have.has(p);
    const jobs = (['name', 'sound'] as const).flatMap((letterAs) => {
      const opts = { force: false, only: null, subtopic, letterAs };
      const planned = planLearn('/r', 'letters', level, opts, exists);
      const copies = planLearnCopies('/r', 'letters', level, opts, exists);
      for (const x of [...planned, ...copies]) have.add(x.dest);
      return planned;
    });
    return { jobs, files: have };
  }

  it('toplam 109 çağrı, 109 dosya; hazır sesli satır üretilmez', () => {
    const { jobs, files } = run(null);
    expect(jobs).toHaveLength(109);
    expect(files.size).toBe(109);
    expect([...files].some((f) => f.includes('b-balina-name'))).toBe(false);
  });

  it('ilk parti B: 14 çağrı, ortak satırsız', () => {
    const { jobs, files } = run('b');
    expect(jobs).toHaveLength(14);
    expect(files.size).toBe(14);
    for (const j of jobs) expect(j.id, j.id).toMatch(/^b-/);
  });

  it('metin adsız gider; ünsüz iki okunuşla', () => {
    const { jobs } = run('b');
    const texts = jobs.filter((j) => j.id === 'b-subject').map((j) => j.text);
    expect(texts).toEqual([
      'Gel bakalım! Bu be harfi.',
      'Gel bakalım! Bu b harfi.',
    ]);
  });
});

describe('ad harfi bölümleri üretimi (F8-F)', () => {
  const read = (file: string) =>
    JSON.parse(
      readFileSync(
        new URL(`../../content/${file}.json`, import.meta.url),
        'utf8',
      ),
    ) as unknown;
  const content = read('learn-own-letters') as OwnLettersLike;
  const moves = read('learn-moves') as LearnMovesLike;
  const plan = (
    subtopic: string | null,
    exists: (p: string) => boolean = (p) =>
      /\/moves\/(colors|vehicles|numbers|arms-down)-/.test(p),
  ) => planOwnLetters('/r', content, moves, { force: false, subtopic }, exists);

  it('çağrı: C 18, Ç 16, D 19, F 19, G 17, H 18, I 10, İ 9, J 15, L 18, N 18, P 14, R 20, Ş 18, U 10, Ü 8, V 17, Y 14, Z 19', () => {
    expect(['c', 'c-cedilla', 'd', 'f'].map((id) => plan(id).length)).toEqual([
      18, 16, 19, 19,
    ]);
    expect(
      ['g', 'h', 'i-dotless', 'i-dotted', 'j'].map((id) => plan(id).length),
    ).toEqual([17, 18, 10, 9, 15]);
    expect(['l', 'n', 'p', 'r'].map((id) => plan(id).length)).toEqual([
      18, 18, 14, 20,
    ]);
    expect(
      ['s-cedilla', 'u-umlaut', 'v', 'y', 'z'].map((id) => plan(id).length),
    ).toEqual([18, 8, 17, 14, 19]);
    expect(plan('u')).toHaveLength(10);
    expect(plan(null)).toHaveLength(297);
    expect(plan('c,d')).toHaveLength(37);
  });

  it('yalnız istenen harf; adsız metin; hazır satır üretilmez', () => {
    const jobs = plan('c');
    const dir = '/r/public/assets/audio/tr/learn/own-letters/age3';
    for (const j of jobs) {
      expect(j.dest.startsWith(`${dir}/c-`), j.dest).toBe(true);
      expect(j.dest).not.toContain('c-cedilla');
      expect(j.text).not.toMatch(/[{}]/);
    }
    expect(jobs.map((j) => j.dest)).not.toContain(`${dir}/c-civciv-name.mp3`);
    expect(
      jobs.filter((j) => j.id.startsWith('c-subject')).map((j) => j.text),
    ).toEqual([
      'Bak, senin harfin! Bu ce harfi.',
      'Bak, senin harfin! Bu c harfi.',
    ]);
    expect(jobs.find((j) => j.id === 'c-recap')!.maxSeconds).toBe(10.5);
    expect(jobs.find((j) => j.id === 'c-cip-name')!.maxSeconds).toBe(6);
  });

  it('yeni hareket kaydı moves/ altında; var olan atlanır', () => {
    const moveJobs = plan('d').filter((j) => j.dest.includes('/moves/'));
    expect(moveJobs.map((j) => j.id)).toEqual([
      'own-letters-d-request',
      'own-letters-d-done',
    ]);
    expect(plan(null, () => true)).toEqual([]);
    expect(() => plan('x')).toThrow(/Harf yok/);
  });

  it('--moves ad harfi hareketlerini üretmez (ayrı bütçe)', () => {
    const jobs = planMoves('/r', moves, { force: false }, () => false);
    expect(jobs.some((j) => j.id.startsWith('own-letters'))).toBe(false);
  });

  it('--own-letters; sınır 360, koşular arasında toplam', () => {
    expect(parseArgs(['--own-letters', '--subtopic', 'c'])).toMatchObject({
      ownLetters: true,
      subtopic: 'c',
    });
    expect(parseArgs([]).ownLetters).toBe(false);
    expect(OWN_LETTERS_MAX_CALLS).toBe(360);
    expect(remainingOwnLetterCalls(18)).toBe(342);
    expect(remainingOwnLetterCalls(400)).toBe(0);
  });
});

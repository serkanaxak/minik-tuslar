import { describe, expect, it } from 'vitest';
import {
  MAX_CALLS,
  buildRequest,
  encodeArgs,
  extractAudioBase64,
  gainDb,
  measureArgs,
  parseLoudness,
  outputPath,
  parseArgs,
  planImitations,
  planJobs,
  shouldSkip,
  spokenText,
  withinLimit,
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

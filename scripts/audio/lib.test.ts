import { describe, expect, it } from 'vitest';
import {
  buildRequest,
  extractAudioBase64,
  outputPath,
  parseArgs,
  shouldSkip,
  spokenText,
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
  it('argümanlar', () => {
    expect(parseArgs(['--sample', 'animals.cow', '--out', '/x']).sample).toBe(
      'animals.cow',
    );
    expect(parseArgs(['--force']).force).toBe(true);
    expect(() => parseArgs(['--bilinmeyen'])).toThrow();
    expect(() => parseArgs(['--voice'])).toThrow();
  });
});

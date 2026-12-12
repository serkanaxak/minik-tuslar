import { NUMBERS } from '../content';
import type { Language } from './settings';

/** Dizideki parçalar arası sessizlik (D-021). */
export const GAP_MS = 300;

/**
 * Sayma adımı (~800 ms). En uzun sayı kelimesi sığsın diye TR 900, EN 1200 ms;
 * yuvarlakların belirmesi de aynı aralıktır.
 */
export function countStepMs(language: Language): number {
  return language === 'en' ? 1200 : 900;
}

export function countDurationMs(value: number, language: Language): number {
  return value * countStepMs(language);
}

export type SoundPart =
  | { kind: 'word'; lang: 'tr' | 'en' }
  | { kind: 'count'; lang: 'tr' | 'en'; id: string; slotMs: number }
  | { kind: 'natural'; path: string };

/**
 * Bir öğede sırayla çalınacaklar: TR, EN (dil "ikisi"), doğal ses (D-021).
 * Sayıda ilk dilin kelimesi yerine 1'den o sayıya kadar sayılır.
 */
export function soundPlan(
  item: { sound?: string; value?: number },
  language: Language,
): SoundPart[] {
  const langs: ('tr' | 'en')[] =
    language === 'both' ? ['tr', 'en'] : [language];
  const parts: SoundPart[] = langs.map((lang) => ({ kind: 'word', lang }));
  if (item.value !== undefined) {
    const lang = langs[0]!;
    const slotMs = countStepMs(language);
    parts.splice(
      0,
      1,
      ...NUMBERS.slice(0, item.value).map((n): SoundPart => ({
        kind: 'count',
        lang,
        id: n.id,
        slotMs,
      })),
    );
  }
  if (item.sound) parts.push({ kind: 'natural', path: item.sound });
  return parts;
}

/**
 * Parça sürelerinden her parçanın başlangıcı ve dizinin bitişi. Art arda iki
 * adımlı parça (sayma) `slotsMs[i]` aralıkla başlar; son sayıdan sonraki parça
 * yine `GAP_MS` aradan sonra gelir. Süresi null (ses yok) parça adımsızsa atlanır.
 */
export function scheduleSequence(
  durationsMs: readonly (number | null)[],
  slotsMs: readonly (number | undefined)[] = [],
): {
  startsMs: number[];
  totalMs: number | null;
} {
  const startsMs: number[] = [];
  let at = 0;
  let end: number | null = null;
  durationsMs.forEach((d, i) => {
    startsMs.push(at);
    if (d !== null) end = at + d;
    const slot = slotsMs[i];
    if (slot !== undefined && (d === null || slotsMs[i + 1] !== undefined)) {
      at += slot;
    } else if (d !== null) {
      at += d + GAP_MS;
    }
  });
  return { startsMs, totalMs: end };
}

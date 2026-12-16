import type { Language } from './settings';

/** Dizideki parçalar arası sessizlik (D-021). */
export const GAP_MS = 300;

/**
 * Sayıda yuvarlakların birer birer belirme aralığı (sessiz, D-030). Sakinlik
 * gereği hızlanmaz: TR ve "ikisi" 900, EN 1200 ms.
 */
export function dotStepMs(language: Language): number {
  return language === 'en' ? 1200 : 900;
}

export function dotsDurationMs(value: number, language: Language): number {
  return value * dotStepMs(language);
}

export type SoundPart =
  | { kind: 'name' }
  | { kind: 'look'; lang: 'tr' | 'en' }
  | { kind: 'word'; lang: 'tr' | 'en' }
  | { kind: 'natural'; path: string };

/** Serbest modda adla hitap sıklığı (D-041). */
export const NAME_CALL_EVERY = 5;

/** Oyunda gösterilen `shownCount`. öğede hitap sırası mı (1'den sayılır). */
export function nameCallDue(shownCount: number): boolean {
  return shownCount % NAME_CALL_EVERY === 0;
}

/**
 * Bir öğede sırayla çalınacaklar: TR, EN (dil "ikisi"), doğal ses (D-021).
 * Sayıda da yalnız o sayının adı söylenir (D-030). `nameCall`: başa çocuğun
 * adı ve "Bak!" (dil "en": "Look!") eklenir (D-041).
 */
export function soundPlan(
  item: { sound?: string },
  language: Language,
  nameCall = false,
): SoundPart[] {
  const langs: ('tr' | 'en')[] =
    language === 'both' ? ['tr', 'en'] : [language];
  const parts: SoundPart[] = langs.map((lang) => ({ kind: 'word', lang }));
  if (item.sound) parts.push({ kind: 'natural', path: item.sound });
  if (nameCall) {
    const lang = language === 'en' ? 'en' : 'tr';
    parts.unshift({ kind: 'name' }, { kind: 'look', lang });
  }
  return parts;
}

/**
 * Parça sürelerinden her parçanın başlangıcı ve dizinin bitişi. Süresi null
 * (ses yok) parça atlanır.
 */
export function scheduleSequence(durationsMs: readonly (number | null)[]): {
  startsMs: number[];
  totalMs: number | null;
} {
  const startsMs: number[] = [];
  let at = 0;
  let end: number | null = null;
  for (const d of durationsMs) {
    startsMs.push(at);
    if (d !== null) {
      end = at + d;
      at = end + GAP_MS;
    }
  }
  return { startsMs, totalMs: end };
}

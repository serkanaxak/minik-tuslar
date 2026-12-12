import type { Language } from './settings';

/** Dizideki parçalar arası sessizlik (D-021). */
export const GAP_MS = 300;

export type SoundPart =
  { kind: 'word'; lang: 'tr' | 'en' } | { kind: 'natural'; path: string };

/** Bir öğede sırayla çalınacaklar: TR, EN (dil "ikisi"), doğal ses (D-021). */
export function soundPlan(
  item: { sound?: string },
  language: Language,
): SoundPart[] {
  const langs: ('tr' | 'en')[] =
    language === 'both' ? ['tr', 'en'] : [language];
  const parts: SoundPart[] = langs.map((lang) => ({ kind: 'word', lang }));
  if (item.sound) parts.push({ kind: 'natural', path: item.sound });
  return parts;
}

/** Parça sürelerinden her parçanın başlangıcı ve dizinin bitişi. */
export function scheduleSequence(durationsMs: readonly number[]): {
  startsMs: number[];
  totalMs: number | null;
} {
  const startsMs: number[] = [];
  let at = 0;
  for (const d of durationsMs) {
    startsMs.push(at);
    at += d + GAP_MS;
  }
  return { startsMs, totalMs: startsMs.length > 0 ? at - GAP_MS : null };
}

import { LEVELS } from '../content/levels';
import type { Level } from '../content/levels';
import { PROFILE_ID } from './profile';
import type { KeyValueStore } from './profile';

/** `progress` deposundaki kayıt (docs/data-model.md). */
interface Progress {
  completedAt?: unknown;
  bestCorrect?: unknown;
}

async function read(store: KeyValueStore, levelId: string): Promise<Progress> {
  try {
    const record = await store.get('progress', [PROFILE_ID, levelId]);
    return typeof record === 'object' && record !== null ? record : {};
  } catch {
    return {};
  }
}

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** Geçilen bölüm kimlikleri; okunamayan ya da bozuk kayıt geçilmemiş sayılır. */
export async function loadPassed(
  store: KeyValueStore,
  levels: readonly Level[] = LEVELS,
): Promise<string[]> {
  const records = await Promise.all(levels.map((l) => read(store, l.id)));
  return levels
    .filter((_, i) => finite(records[i]!.completedAt))
    .map((l) => l.id);
}

/** Oyunun başlayacağı bölüm: ilk geçilmemiş; hepsi geçildiyse sonuncu. */
export function resumeLevel(
  passed: readonly string[],
  levels: readonly Level[] = LEVELS,
): Level {
  return levels.find((l) => !passed.includes(l.id)) ?? levels.at(-1)!;
}

export async function savePassed(
  store: KeyValueStore,
  level: Level,
  now: number,
): Promise<void> {
  const { bestCorrect } = await read(store, level.id);
  await store.put('progress', {
    profileId: PROFILE_ID,
    levelId: level.id,
    completedAt: now,
    bestCorrect: Math.max(
      level.goal,
      finite(bestCorrect) ? bestCorrect : level.goal,
    ),
  });
}

/** "Baştan başla": yalnız ilerleme kayıtları silinir. */
export async function clearProgress(
  store: KeyValueStore,
  levels: readonly Level[] = LEVELS,
): Promise<void> {
  for (const level of levels) {
    await store.delete('progress', [PROFILE_ID, level.id]);
  }
}

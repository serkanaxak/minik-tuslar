import { TOPICS } from '../content';
import type { TopicId } from '../content';
import type { Level } from '../content/levels';

/** Ebeveynin kurduğu bölüm (`customLevels`, D-074). */
export interface CustomLevel extends Level {
  name: string;
  topic: TopicId;
}

/** Formdaki ham hali */
export interface LevelDraft {
  name: string;
  topic: string;
  keys: readonly string[];
  goal: string;
}

export interface DraftErrors {
  name?: 'empty' | 'long';
  keys?: 'empty' | 'many';
  goal?: 'range';
}

/** 375×667 telefonda her tuş ≥ 120 px daire: en çok iki sıra, dört tuş. */
export const MAX_LEVEL_KEYS = 4;
export const MAX_LEVEL_GOAL = 20;
export const MAX_LEVEL_NAME = 30;

const ID_PREFIX = 'custom-';

export const SPECIAL_KEYS = [
  'Space',
  'Enter',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
] as const;
export const DIGIT_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(
  (n) => `Digit${n}`,
);
/** Harf tuşlarının fiziksel yerleri (TR Q; ABD'de yalnız `Key*`). */
const LETTER_KEYS = [
  ...'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map((c) => `Key${c}`),
  'BracketLeft',
  'BracketRight',
  'Semicolon',
  'Quote',
  'Comma',
  'Period',
];
/** Bölümdeki tuşlar bu sırayla hedef olur. */
const ORDER: readonly string[] = [
  ...SPECIAL_KEYS,
  ...DIGIT_KEYS,
  ...LETTER_KEYS,
];

/** Tanınan tuşlar, yinelenmeden, sabit sırayla. */
export function orderKeys(keys: readonly unknown[]): string[] {
  return ORDER.filter((code) => keys.includes(code));
}

const isTopic = (value: unknown): value is TopicId =>
  TOPICS.some((t) => t.id === value);

export function draftErrors({ name, keys, goal }: LevelDraft): DraftErrors {
  const errors: DraftErrors = {};
  const length = name.trim().length;
  if (length === 0) errors.name = 'empty';
  else if (length > MAX_LEVEL_NAME) errors.name = 'long';
  const count = orderKeys(keys).length;
  if (count === 0) errors.keys = 'empty';
  else if (count > MAX_LEVEL_KEYS) errors.keys = 'many';
  const n = Number(goal);
  if (!Number.isInteger(n) || n < 1 || n > MAX_LEVEL_GOAL) {
    errors.goal = 'range';
  }
  return errors;
}

/** Geçersiz taslak kaydedilmez. */
export function toCustomLevel(
  id: string,
  draft: LevelDraft,
): CustomLevel | null {
  const { topic } = draft;
  if (Object.keys(draftErrors(draft)).length > 0 || !isTopic(topic)) {
    return null;
  }
  return {
    id,
    name: draft.name.trim(),
    topic,
    keys: orderKeys(draft.keys),
    goal: Number(draft.goal),
  };
}

/** Saklanan (güvenilmeyen) kayıt; bozuksa ya da bir profile aitse null. */
function normalizeCustomLevel(raw: unknown): CustomLevel | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const { id, name, topic, keys, goal } = r;
  if (typeof id !== 'string' || !id.startsWith(ID_PREFIX)) return null;
  if (r.profileId !== null || typeof goal !== 'number') return null;
  if (typeof name !== 'string' || typeof topic !== 'string') return null;
  // Tanınmayan tek tuş bile kaydı bozar.
  if (!Array.isArray(keys) || keys.some((k) => !ORDER.includes(k))) return null;
  return toCustomLevel(id, { name, topic, keys, goal: String(goal) });
}

/** Sağlam kayıtlar, eklenme sırasıyla (kimlik sırası). */
export function normalizeCustomLevels(raw: readonly unknown[]): CustomLevel[] {
  return raw
    .map(normalizeCustomLevel)
    .filter((l): l is CustomLevel => l !== null)
    .sort((a, b) => (a.id < b.id ? -1 : 1));
}

const stampOf = (id: string) => parseInt(id.slice(ID_PREFIX.length), 36) || 0;

/** Sıralanabilir kimlik: zaman, ama hep var olanlardan büyük. */
export function newLevelId(now: number, ids: readonly string[]): string {
  const stamp = Math.max(now, ...ids.map((id) => stampOf(id) + 1));
  return `${ID_PREFIX}${stamp.toString(36).padStart(9, '0')}`;
}

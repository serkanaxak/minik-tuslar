import { TOPICS } from '../content';
import type { Item, TopicId } from '../content';

export type GameMode = 'next' | 'letter' | 'levels';
export type Language = 'tr' | 'en' | 'both';
export type VoiceSource = 'files' | 'tts' | 'parent';
export type TopicOrder = 'mixed' | 'byTopic';

export interface ProfileSettings {
  mode: GameMode;
  topics: TopicId[];
  order: TopicOrder;
  language: Language;
  voice: VoiceSource;
  /** 0-3000 ms */
  cooldownMs: number;
  everyKeyNew: boolean;
  sessionMinutes: number | null;
  wrongKeySound: boolean;
}

export const MIN_COOLDOWN_MS = 0;
export const MAX_COOLDOWN_MS = 3000;

export const DEFAULT_SETTINGS: ProfileSettings = {
  mode: 'next',
  topics: ['animals'],
  order: 'mixed',
  language: 'tr',
  voice: 'files',
  cooldownMs: 2000,
  everyKeyNew: false,
  sessionMinutes: 10,
  wrongKeySound: false,
};

function oneOf<T>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** Saklanan (güvenilmeyen) veriyi geçerli ayara çevirir. */
export function normalizeSettings(raw: unknown): ProfileSettings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<
    Record<keyof ProfileSettings, unknown>
  >;
  const d = DEFAULT_SETTINGS;
  const wanted: unknown[] = Array.isArray(r.topics) ? r.topics : [];
  const topics = TOPICS.map((t) => t.id).filter((id) => wanted.includes(id));
  const { cooldownMs: cooldown, sessionMinutes: minutes } = r;
  return {
    mode: oneOf(r.mode, ['next', 'letter', 'levels'], d.mode),
    topics: topics.length > 0 ? topics : [...d.topics],
    order: oneOf(r.order, ['mixed', 'byTopic'], d.order),
    language: oneOf(r.language, ['tr', 'en', 'both'], d.language),
    voice: oneOf(r.voice, ['files', 'tts', 'parent'], d.voice),
    cooldownMs:
      typeof cooldown === 'number' && Number.isFinite(cooldown)
        ? Math.min(MAX_COOLDOWN_MS, Math.max(MIN_COOLDOWN_MS, cooldown))
        : d.cooldownMs,
    everyKeyNew: oneOf(r.everyKeyNew, [true, false], d.everyKeyNew),
    sessionMinutes:
      minutes === null ||
      (typeof minutes === 'number' && Number.isFinite(minutes) && minutes > 0)
        ? minutes
        : d.sessionMinutes,
    wrongKeySound: oneOf(r.wrongKeySound, [true, false], d.wrongKeySound),
  };
}

export interface PlaylistEntry {
  topic: TopicId;
  item: Item;
}

/**
 * Seçili konuların tek oyun listesi (TOPICS sırasıyla). `byTopic`: konu konu,
 * her öğe bir kez. `mixed`: konular dönüşümlü, kısa konu kendi içinde başa
 * sarar (D-029).
 */
export function playlist(
  settings: Pick<ProfileSettings, 'topics' | 'order'>,
): PlaylistEntry[] {
  const groups = TOPICS.filter((t) => settings.topics.includes(t.id)).map((t) =>
    t.items.map((item): PlaylistEntry => ({ topic: t.id, item })),
  );
  if (settings.order === 'byTopic') return groups.flat();
  const longest = Math.max(0, ...groups.map((g) => g.length));
  return Array.from({ length: longest }, (_, i) =>
    groups.map((g) => g[i % g.length]!),
  ).flat();
}

/** Oyun başında önyüklenecekler. Harf modunda rakam tuşları için sayılar da. */
export function preloadPlan(
  settings: Pick<ProfileSettings, 'topics' | 'mode' | 'language'>,
): {
  entries: PlaylistEntry[];
  images: string[];
  languages: ('tr' | 'en')[];
} {
  const topics: TopicId[] =
    settings.mode === 'letter'
      ? [...settings.topics, 'numbers']
      : settings.topics;
  const entries = playlist({ topics, order: 'byTopic' });
  const items = entries.map((e) => e.item);
  return {
    entries,
    images: items.flatMap((it) =>
      'altImage' in it ? [it.image, it.altImage as string] : [it.image],
    ),
    languages:
      settings.language === 'both' ? ['tr', 'en'] : [settings.language],
  };
}

import { TOPICS } from '../content';
import type { Item, TopicId } from '../content';
import { LEARN, getLearnLevel } from '../content/learn';
import { learnPreload, learnScript, learnTopic } from './learn';

export type GameMode = 'next' | 'letter' | 'levels' | 'learn';
export type Language = 'tr' | 'en' | 'both';
export type VoiceSource = 'files' | 'tts' | 'parent';
export type TopicOrder = 'mixed' | 'byTopic';

/** Öğrenme modu ayarları (D-033) */
export interface LearnSettings {
  /** Konudaki öğe id'si (ör. renk); null = karışık */
  subtopic: string | null;
  age: number;
  /** Alt konu bitince: sıradaki alt konu ya da oyun biter */
  onEnd: 'next' | 'stop';
}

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
  learn: LearnSettings;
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
  learn: { subtopic: null, age: 2, onEnd: 'next' },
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
  const learn = normalizeLearn(r.learn, topics);
  const hasLearn = learnTopic({ topics }) !== null;
  const mode = oneOf<GameMode>(
    r.mode,
    ['next', 'letter', 'levels', 'learn'],
    d.mode,
  );
  return {
    // Anlatımlı konu seçili değilse öğrenme modu kapalı (D-033)
    mode: mode === 'learn' && !hasLearn ? 'next' : mode,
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
    learn,
  };
}

function normalizeLearn(raw: unknown, topics: TopicId[]): LearnSettings {
  const d = DEFAULT_SETTINGS.learn;
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<
    Record<keyof LearnSettings, unknown>
  >;
  const ages = Object.values(LEARN).flatMap((levels) =>
    (levels ?? []).map((l) => l.age),
  );
  const age = oneOf(r.age, ages, d.age);
  const topic = learnTopic({ topics });
  const level = topic ? getLearnLevel(topic, age) : null;
  const subtopic =
    typeof r.subtopic === 'string' &&
    level?.subtopics.some((s) => s.id === r.subtopic)
      ? r.subtopic
      : d.subtopic;
  return { subtopic, age, onEnd: oneOf(r.onEnd, ['next', 'stop'], d.onEnd) };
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
  settings: Pick<ProfileSettings, 'topics' | 'mode' | 'language'> &
    Partial<Pick<ProfileSettings, 'learn'>>,
): {
  entries: PlaylistEntry[];
  images: string[];
  /** Öğrenme modunda oynama sırasıyla ses yolları; serbest modlarda boş */
  audio: string[];
  languages: ('tr' | 'en')[];
} {
  if (settings.mode === 'learn') {
    const learn = settings.learn ?? DEFAULT_SETTINGS.learn;
    const topic = learnTopic(settings);
    const level = topic ? getLearnLevel(topic, learn.age) : null;
    if (topic && level) {
      // İlk sürüm TR; dil ayarı yok sayılır (D-033)
      return {
        entries: [],
        ...learnPreload(topic, level, learnScript(level, { learn })),
        languages: ['tr'],
      };
    }
  }
  const topics: TopicId[] =
    settings.mode === 'letter'
      ? [...settings.topics, 'numbers']
      : settings.topics;
  const entries = playlist({ topics, order: 'byTopic' });
  const items = entries.map((e) => e.item);
  return {
    entries,
    audio: [],
    images: items.flatMap((it) =>
      'altImage' in it ? [it.image, it.altImage as string] : [it.image],
    ),
    languages:
      settings.language === 'both' ? ['tr', 'en'] : [settings.language],
  };
}

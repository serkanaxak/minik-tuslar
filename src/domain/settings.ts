import { TOPICS } from '../content';
import type { Item, TopicId } from '../content';
import { LEARN, getLearnLevel } from '../content/learn';
import type { LearnTopicId } from '../content/learn';
import { LIFE } from '../content/life';
import type { LifeCatalog, LifeTopic } from '../content/life';
import { learnPreload, learnScript } from './learn';
import { lifeHeadings, lifePreload, normalizeLife, readyTree } from './life';

export type GameMode = 'next' | 'letter' | 'levels' | 'learn' | 'life';
export type Language = 'tr' | 'en' | 'both';
export type VoiceSource = 'files' | 'tts' | 'parent';
export type TopicOrder = 'mixed' | 'byTopic';

/** Öğrenme modu ayarları (D-033) */
export interface LearnSettings {
  /** Öğrenme konusu; serbest modun `topics`'inden bağımsız (D-040) */
  topic: LearnTopicId;
  /** Konudaki öğe id'si (ör. renk); null = karışık */
  subtopic: string | null;
  age: number;
  /** Alt konu bitince: sıradaki alt konu ya da oyun biter */
  onEnd: 'next' | 'stop';
  /** İsteğe bağlı hareket adımları (D-048, D-053) */
  moves: boolean;
  /** 3 yaşta harfin okunuşu: adı ("ke") ya da kısa sesi ("k") (D-058) */
  letterSound: 'name' | 'sound';
}

/** Hayat Bilgisi seçimi (D-079); null = o basamakta hepsi */
export interface LifeSelection {
  topic: string | null;
  branch: string | null;
  heading: string | null;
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
  /** Oyunda fare imleci pencerede kalsın (D-047); yalnız masaüstü */
  pointerLock: boolean;
  learn: LearnSettings;
  life: LifeSelection;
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
  pointerLock: true,
  learn: {
    topic: 'colors',
    subtopic: null,
    age: 2,
    onEnd: 'next',
    moves: true,
    letterSound: 'name',
  },
  life: { topic: null, branch: null, heading: null },
};

/** Seçilebilen modlar; hazır başlık yoksa Hayat Bilgisi yoktur (D-079) */
export function gameModes(ready: readonly LifeTopic[]): GameMode[] {
  const modes: GameMode[] = ['next', 'letter', 'levels', 'learn'];
  return ready.length > 0 ? [...modes, 'life'] : modes;
}

function oneOf<T>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** Saklanan (güvenilmeyen) veriyi geçerli ayara çevirir. */
export function normalizeSettings(
  raw: unknown,
  catalog: LifeCatalog = LIFE,
): ProfileSettings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<
    Record<keyof ProfileSettings, unknown>
  >;
  const d = DEFAULT_SETTINGS;
  const wanted: unknown[] = Array.isArray(r.topics) ? r.topics : [];
  const topics = TOPICS.map((t) => t.id).filter((id) => wanted.includes(id));
  const { cooldownMs: cooldown, sessionMinutes: minutes } = r;
  const learn = normalizeLearn(r.learn);
  const ready = readyTree(catalog);
  return {
    mode: oneOf(r.mode, gameModes(ready), d.mode),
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
    pointerLock: oneOf(r.pointerLock, [true, false], d.pointerLock),
    learn,
    life: normalizeLife(r.life, ready),
  };
}

function normalizeLearn(raw: unknown): LearnSettings {
  const d = DEFAULT_SETTINGS.learn;
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<
    Record<keyof LearnSettings, unknown>
  >;
  // Anlatımı olan konular
  const topic = oneOf(r.topic, Object.keys(LEARN) as LearnTopicId[], d.topic);
  const ages = (LEARN[topic] ?? []).map((l) => l.age);
  // Konuda o yaş yoksa var olan ilk yaş
  const age = oneOf(r.age, ages, ages[0] ?? d.age);
  const level = getLearnLevel(topic, age);
  const subtopic =
    typeof r.subtopic === 'string' &&
    level?.subtopics.some((s) => s.id === r.subtopic)
      ? r.subtopic
      : d.subtopic;
  const onEnd = oneOf<LearnSettings['onEnd']>(
    r.onEnd,
    ['next', 'stop'],
    d.onEnd,
  );
  const moves = oneOf(r.moves, [true, false], d.moves);
  const letterSound = oneOf<LearnSettings['letterSound']>(
    r.letterSound,
    ['name', 'sound'],
    d.letterSound,
  );
  return { topic, subtopic, age, onEnd, moves, letterSound };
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

/**
 * Oyun başında önyüklenecekler. Harf modunda (rakam tuşları) ve bölümlerde
 * (rakam hedefleri) sayılar da.
 */
export function preloadPlan(
  settings: Pick<ProfileSettings, 'topics' | 'mode' | 'language'> &
    Partial<Pick<ProfileSettings, 'learn' | 'life'>>,
  catalog: LifeCatalog = LIFE,
): {
  entries: PlaylistEntry[];
  images: string[];
  /** Öğrenme modunda oynama sırasıyla ses yolları; serbest modlarda boş */
  audio: string[];
  /** Yalnız istenip bekletilen sesler (kendi adı soruları ve harfi) */
  pool: string[];
  languages: ('tr' | 'en')[];
} {
  if (settings.mode === 'learn') {
    const learn = settings.learn ?? DEFAULT_SETTINGS.learn;
    const level = getLearnLevel(learn.topic, learn.age);
    if (level) {
      // İlk sürüm TR; dil ayarı yok sayılır (D-033)
      return {
        entries: [],
        ...learnPreload(learn.topic, level, learnScript(level, { learn })),
        languages: ['tr'],
      };
    }
  }
  if (settings.mode === 'life') {
    const picked = {
      learn: settings.learn ?? DEFAULT_SETTINGS.learn,
      life: settings.life ?? DEFAULT_SETTINGS.life,
    };
    if (lifeHeadings(readyTree(catalog), picked.life).length > 0) {
      return {
        entries: [],
        ...lifePreload(catalog, picked),
        languages: ['tr'],
      };
    }
  }
  const topics: TopicId[] =
    settings.mode === 'letter' || settings.mode === 'levels'
      ? [...settings.topics, 'numbers']
      : settings.topics;
  const entries = playlist({ topics, order: 'byTopic' });
  const items = entries.map((e) => e.item);
  return {
    entries,
    audio: [],
    pool: [],
    images: items.flatMap((it) =>
      'altImage' in it ? [it.image, it.altImage as string] : [it.image],
    ),
    languages:
      settings.language === 'both' ? ['tr', 'en'] : [settings.language],
  };
}

import { ITEM_LETTER_KEY, LEVELS } from '../content/levels';
import type { Level } from '../content/levels';
import type { AudioPort } from '../audio/port';
import { matchesLetter } from '../domain/letter';
import type { KeyInput } from '../domain/letter';
import {
  advanceLevel,
  levelPress,
  levelTarget,
  startLevel,
} from '../domain/levels';
import type { LevelEffect, LevelTarget } from '../domain/levels';
import { dotsDurationMs } from '../domain/sequence';
import { playlist } from '../domain/settings';
import type {
  Language,
  PlaylistEntry,
  ProfileSettings,
} from '../domain/settings';
import { CENTER, walk } from '../domain/walk';
import type { Position } from '../domain/walk';
import type { Shown } from './Figure';

export const CELEBRATE_MS = 3000;
/** Bölümün son öğesi en az bu kadar görünür (bekleme kısaltılsa da). */
const MIN_ITEM_MS = 2000;
/** Ses hiç dönmezse kutlama bu süreden sonra yine gelir. */
const LOADING_CAP_MS = 30000;

export interface LevelView {
  level: Level;
  /** Parlayan tuş; bölüm bitince null */
  target: LevelTarget | null;
  /** Baş harfte dokunmatiğin ikinci harfi (D-053) */
  other: string | null;
  shown: Shown | null;
  /** Her yeni öğede artar */
  count: number;
  /** Rehberin doğru oklarla yürüdüğü yer */
  guide: Position;
  /** Her yanlış basışta artar: rehber hedefe bakar */
  wrongs: number;
  celebrating: boolean;
}

type Point = { x: number; y: number };

/**
 * Listede sıradaki öğeden sonraki, hedef yerine sayılmayan ilk harf
 * (ör. İ sorulurken I olmaz).
 */
function otherLetter(
  entries: readonly PlaylistEntry[],
  index: number | null,
  language: Language,
  target: string,
): string | null {
  const from = index === null ? 0 : index + 1;
  for (let i = 1; i < entries.length; i++) {
    const { item } = entries[(from + i) % entries.length]!;
    const letter = language === 'en' ? item.letterEn : item.letterTr;
    if (!matchesLetter({ key: letter, code: '' }, target)) return letter;
  }
  return null;
}

/**
 * Bölüm oyununun saati ve sesi: kurallar `domain/levels`'ta, burada ses
 * süresi, kutlama ve bölüm geçişi React'tan bağımsız yürür.
 */
export function createLevelRunner({
  level,
  levels = LEVELS,
  entries: chosen,
  settings,
  audio,
  onView,
  onBubble,
  onLevelDone,
}: {
  level: Level;
  /** Oynanan bölümler, sırayla */
  levels?: readonly Level[];
  /** Ayardaki konuların listesi; konulu (özel) bölümde kullanılmaz */
  entries: readonly PlaylistEntry[];
  settings: Pick<ProfileSettings, 'cooldownMs' | 'everyKeyNew' | 'language'>;
  audio: AudioPort;
  onView: (view: LevelView) => void;
  onBubble: (at?: Point) => void;
  /** Geçilen bölüm, son doğru basışta bildirilir */
  onLevelDone?: (level: Level) => void;
}) {
  const { language } = settings;
  const entriesOf = ({ topic }: Level) =>
    topic ? playlist({ topics: [topic], order: 'byTopic' }) : chosen;
  let state = startLevel(level);
  let entries = entriesOf(level);
  let active = false;
  /** Bölüm bitti: önce öğe ve sesi, sonra kutlama */
  let phase: 'playing' | 'finishing' | 'celebrating' = 'playing';
  let loading = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let shown: Shown | null = null;
  let count = 0;
  let guide = CENTER;
  let wrongs = 0;
  let wrongSound = false;

  function view(): LevelView {
    const target =
      phase === 'playing' ? levelTarget(state, entries, language) : null;
    return {
      level: state.level,
      target,
      other:
        target?.code === ITEM_LETTER_KEY
          ? otherLetter(entries, state.game.index, language, target.key)
          : null,
      shown,
      count,
      guide,
      wrongs,
      celebrating: phase === 'celebrating',
    };
  }
  const emit = () => onView(view());

  function advance() {
    state = advanceLevel(state, levels);
    entries = entriesOf(state.level);
    phase = 'playing';
    shown = null;
    guide = CENTER;
    emit();
  }

  /** Kalan adımı saate bağlar; ebeveyn ekranı açıkken bağlamaz. */
  function schedule() {
    clearTimeout(timer);
    if (!active) return;
    if (phase === 'celebrating') {
      timer = setTimeout(advance, CELEBRATE_MS);
      return;
    }
    if (phase !== 'finishing') return;
    const { shownAt, holdUntil = 0 } = state.game;
    const end = loading
      ? Date.now() + LOADING_CAP_MS
      : Math.max(
          (shownAt ?? 0) + Math.max(settings.cooldownMs, MIN_ITEM_MS),
          holdUntil,
        );
    timer = setTimeout(
      () => {
        phase = 'celebrating';
        emit();
        schedule();
      },
      Math.max(0, end - Date.now()),
    );
  }

  function show(effect: Extract<LevelEffect, { type: 'showItem' }>) {
    const { item, topic } = effect.entry;
    shown = { item, alt: effect.alt };
    count++;
    if (effect.direction) {
      const key = effect.direction === 'left' ? 'ArrowLeft' : 'ArrowRight';
      guide = walk(guide, key) ?? guide;
    }
    // Yuvarlaklar bitene kadar öğe kalır, ses çalınamasa da (D-021, D-030).
    const dotsEnd =
      'value' in item
        ? Date.now() + dotsDurationMs(item.value as number, language)
        : 0;
    if (dotsEnd) {
      state = { ...state, game: { ...state.game, holdUntil: dotsEnd } };
    }
    if (effect.levelDone) {
      phase = 'finishing';
      loading = true;
      onLevelDone?.(state.level);
    }
    const mine = count;
    const done = (ms: number | null) => {
      // Bu arada yeni öğe geldiyse eski dizinin süresi geçersiz.
      if (mine !== count) return;
      loading = false;
      if (ms !== null) {
        const holdUntil = Math.max(dotsEnd, Date.now() + Math.ceil(ms));
        state = { ...state, game: { ...state.game, holdUntil } };
      }
      if (phase === 'finishing') schedule();
    };
    try {
      void audio.playItem(item, topic, language).then(done, () => done(null));
    } catch {
      /* ses hatası görseli engellemez */
      done(null);
    }
    schedule();
  }

  return {
    view,
    press(input: KeyInput, at?: Point) {
      const r = levelPress(state, input, Date.now(), settings, entries);
      state = r.state;
      if (r.effect.type === 'showItem') {
        show(r.effect);
      } else {
        if (r.effect.type === 'wrong') {
          wrongs++;
          if (wrongSound) audio.playWrong?.();
        }
        onBubble(at);
      }
      emit();
    },
    /** Yanlış basışta "pıt" (`wrongKeySound`, varsayılan kapalı) */
    setWrongSound(on: boolean) {
      wrongSound = on;
    },
    /** Kilit/ebeveyn ekranında zaman durur; dönüşte kalan adım baştan sayılır. */
    setActive(next: boolean) {
      if (next === active) return;
      active = next;
      schedule();
    },
    dispose() {
      count++;
      active = false;
      clearTimeout(timer);
      audio.stop();
    },
  };
}

import type { TopicId } from '../content';
import type { AnswerMode, LearnLevel, LearnText } from '../content/learn';
import type { AudioPort } from '../audio/port';
import {
  INITIAL_LEARN_STATE,
  NO_ANSWER_MS,
  answerMode,
  inputKind,
  learnClipPath,
  learnPress,
  learnTick,
  lineClips,
  stepSound,
} from '../domain/learn';
import type {
  LearnEffect,
  LearnScript,
  LearnState,
  RawPress,
  ScriptStep,
} from '../domain/learn';

/**
 * Ses süresi öğrenilene dek satır "konuşuluyor" sayılır (anlatıcı kesilmez,
 * cevap alınmaz). Ses hiç dönmezse oyun bu süreden sonra yine sürer.
 */
const LOADING_CAP_MS = 30000;

/** Söylenecek parça: anlatım satırı ya da doğal ses yolu */
type Part = LearnText | { naturalPath: string };

export interface View {
  step: ScriptStep | null;
  /** Son söylenen satırın id'si */
  line: string | null;
  /** Soru adımında cevap yolu; diğer adımlarda null */
  mode: AnswerMode | null;
  open: boolean;
  hints: number;
  speaking: boolean;
  /** Yönergede o an sözü edilen hedef (D-052) */
  cue: 'yes' | 'no' | null;
}

export const EMPTY_VIEW: View = {
  step: null,
  line: null,
  mode: null,
  open: false,
  hints: 0,
  speaking: false,
  cue: null,
};

type Point = { x: number; y: number };

/**
 * Öğrenme oyununun saati ve sesi: kurallar `domain/learn`'de, burada onların
 * etkileri (satır söyleme, bekleme, cevap süresi) React'tan bağımsız yürür.
 */
export function createLearnRunner({
  topic,
  level,
  script,
  cooldownMs,
  audio,
  isTouch,
  onView,
  onBubble,
}: {
  topic: TopicId;
  level: LearnLevel;
  script: LearnScript;
  cooldownMs: number;
  audio: AudioPort;
  isTouch: () => boolean;
  onView: (view: View) => void;
  onBubble: (at?: Point) => void;
}) {
  const settings = { cooldownMs };
  let state: LearnState = INITIAL_LEARN_STATE;
  let view = EMPTY_VIEW;
  let active = false;
  /** Yeni satır söylenince eskisinin süresi geçersiz. */
  let token = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cueTimers: ReturnType<typeof setTimeout>[] = [];
  /** Cihazdaki ad sesi; yoksa satır adsız çalar (D-036). */
  let nameClip: string | null = null;
  /** Son söylenen satır: ara verilirse dönüşte baştan söylenir. */
  let last: {
    line: string;
    parts: readonly Part[];
    instruction?: LearnText;
  } | null = null;
  let interrupted = false;

  function show(patch: Partial<View>) {
    view = { ...view, ...patch };
    onView(view);
  }

  const clipOf = (l: LearnText) =>
    learnClipPath(level.lang, topic, level.age, l.id);

  function clearCues() {
    cueTimers.forEach(clearTimeout);
    cueTimers = [];
  }

  /**
   * Yönerge dizinin son parçasıdır: ilk yarısında evet, ikinci yarısında hayır
   * hedefi belirginleşir (metinler "Evet dersen…, hayır dersen…" biçiminde).
   */
  function cueTargets(instruction: LearnText, totalMs: number) {
    const ms = audio.clipMs?.(clipOf(instruction));
    if (!ms) return;
    const start = Math.max(0, totalMs - ms);
    cueTimers = [
      setTimeout(() => show({ cue: 'yes' }), start),
      setTimeout(() => show({ cue: 'no' }), start + ms / 2),
    ];
  }

  /** Satır bitince hedefler belirginleşir ve cevap süresi başlar. */
  function wait() {
    clearTimeout(timer);
    const { shownAt, holdUntil = 0 } = state;
    if (shownAt === null) return;
    const end = Math.max(shownAt + cooldownMs, holdUntil);
    timer = setTimeout(
      () => {
        clearCues();
        show({ speaking: false, cue: null });
        if (state.question && active) timer = setTimeout(tick, NO_ANSWER_MS);
      },
      Math.max(0, end - Date.now()),
    );
  }

  function say(line: string, parts: readonly Part[], instruction?: LearnText) {
    last = { line, parts, instruction };
    const mine = ++token;
    clearCues();
    const all = instruction ? [...parts, instruction] : parts;
    const clips = all.flatMap((l) =>
      'naturalPath' in l
        ? [l.naturalPath]
        : lineClips({ text: l.text, clip: clipOf(l) }, nameClip),
    );
    state = { ...state, holdUntil: Date.now() + LOADING_CAP_MS };
    show({ line, speaking: true, cue: null });
    wait();
    const done = (ms: number | null) => {
      if (mine !== token) return;
      state = {
        ...state,
        holdUntil: ms === null ? undefined : Date.now() + ms,
      };
      wait();
      if (ms !== null && instruction) cueTargets(instruction, ms);
    };
    void audio.playClips(clips).then(done, () => done(null));
  }

  function apply(effect: LearnEffect, at?: Point) {
    switch (effect.type) {
      case 'showStep':
      case 'outro': {
        const { step } = effect;
        const mode =
          step.kind === 'question' ? answerMode(step, isTouch()) : null;
        show({ step, mode, open: mode !== null, hints: 0 });
        const natural = stepSound(topic, step);
        say(
          step.id,
          [step, ...(natural ? [{ naturalPath: natural }] : [])],
          mode ? script.instructions[mode] : undefined,
        );
        break;
      }
      case 'answer':
      case 'noAnswer':
        show({ open: false });
        say(effect.line.id, [effect.line]);
        break;
      case 'hint':
        show({ hints: view.hints + 1 });
        onBubble(at);
        break;
      default:
        onBubble(at);
    }
  }

  function tick() {
    if (!active) return;
    const r = learnTick(state, Date.now(), settings, script);
    state = r.state;
    if (r.effect) apply(r.effect);
  }

  return {
    setNameClip(key: string | null) {
      nameClip = key;
    },
    press(raw: RawPress, at?: Point) {
      const r = learnPress(
        state,
        Date.now(),
        view.mode ? inputKind(view.mode, raw) : { kind: 'other' },
        settings,
        script,
      );
      state = r.state;
      apply(r.effect, at);
    },
    /**
     * Kilit/ebeveyn ekranında anlatıcı susar, cevap süresi işlemez. Dönüşte
     * yarım kalan satır baştan söylenir; bitmişse cevap süresi baştan sayılır.
     */
    setActive(next: boolean) {
      if (next === active) return;
      active = next;
      if (!next) {
        interrupted = view.speaking;
        token++;
        clearTimeout(timer);
        clearCues();
        audio.stop();
        show({ speaking: false, cue: null });
        return;
      }
      if (interrupted && last) {
        interrupted = false;
        say(last.line, last.parts, last.instruction);
        return;
      }
      if (state.question) {
        state = {
          ...state,
          holdUntil: Math.max(state.holdUntil ?? 0, Date.now()),
        };
      }
      wait();
    },
    dispose() {
      token++;
      clearTimeout(timer);
      clearCues();
      audio.stop();
    },
  };
}

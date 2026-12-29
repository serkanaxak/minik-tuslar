import type { AnswerMode, LearnLevel, LearnTopicId } from '../content/learn';
import type { AudioPort } from '../audio/port';
import {
  INITIAL_LEARN_STATE,
  NO_ANSWER_MS,
  answerMode,
  inputKind,
  lineClipPath,
  learnPress,
  learnTick,
  lineClips,
  moveInputKind,
  stepSound,
} from '../domain/learn';
import type {
  LearnEffect,
  LearnScript,
  LearnState,
  RawPress,
  ScriptStep,
  SpokenLine,
} from '../domain/learn';

/**
 * Ses süresi öğrenilene dek satır "konuşuluyor" sayılır (anlatıcı kesilmez,
 * cevap alınmaz). Ses hiç dönmezse oyun bu süreden sonra yine sürer.
 */
const LOADING_CAP_MS = 30000;

/** Söylenecek parça: anlatım satırı ya da doğal ses yolu */
type Part = SpokenLine | { naturalPath: string };

export interface View {
  step: ScriptStep | null;
  /** Son söylenen satırın id'si */
  line: string | null;
  /** Soru adımında cevap yolu; diğer adımlarda null */
  mode: AnswerMode | null;
  /** Hareket adımında hedef: masaüstünde tuş çizimi, dokunmatikte düğme */
  control: 'key' | 'button' | null;
  /** Hareket yapıldı: görsel bir kez oynar */
  moved: boolean;
  /** Cevap ya da hareket bekleniyor */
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
  control: null,
  moved: false,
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
  /** Hayat Bilgisi'nde ikisi de yok: satırların ses yolu hazır gelir */
  topic: LearnTopicId | null;
  level: LearnLevel | null;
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
    instruction?: SpokenLine;
  } | null = null;
  let interrupted = false;

  function show(patch: Partial<View>) {
    view = { ...view, ...patch };
    onView(view);
  }

  const clipOf = (l: SpokenLine) =>
    l.path ?? lineClipPath(topic!, level!, l, script.letterSound);

  function clearCues() {
    cueTimers.forEach(clearTimeout);
    cueTimers = [];
  }

  /**
   * Yönerge dizinin son parçasıdır: ilk yarısında evet, ikinci yarısında hayır
   * hedefi belirginleşir (metinler "Evet dersen…, hayır dersen…" biçiminde).
   */
  function cueTargets(instruction: SpokenLine, totalMs: number) {
    const ms = audio.clipMs?.(clipOf(instruction));
    if (!ms) return;
    const start = Math.max(0, totalMs - ms);
    cueTimers = [
      setTimeout(() => show({ cue: 'yes' }), start),
      setTimeout(() => show({ cue: 'no' }), start + ms / 2),
    ];
  }

  const waiting = () => Boolean(state.question || state.move);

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
        if (waiting() && active) timer = setTimeout(tick, NO_ANSWER_MS);
      },
      Math.max(0, end - Date.now()),
    );
  }

  function say(line: string, parts: readonly Part[], instruction?: SpokenLine) {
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
        // Tam ms: küsurat, 15 sn sayacını bir kıl payı erken çaldırıyordu.
        holdUntil: ms === null ? undefined : Date.now() + Math.ceil(ms),
      };
      wait();
      // Harf yönergesi hedef saymaz: belirginleşen harf cevabı söylerdi.
      if (ms !== null && instruction && view.mode !== 'letterTouch') {
        cueTargets(instruction, ms);
      }
    };
    void audio.playClips(clips).then(done, () => done(null));
  }

  function apply(effect: LearnEffect, at?: Point) {
    switch (effect.type) {
      case 'showStep':
      case 'outro': {
        const { step } = effect;
        const touch = isTouch();
        const mode = step.kind === 'question' ? answerMode(step, touch) : null;
        const move = step.kind === 'move' ? step : null;
        const control = move ? (touch ? 'button' : 'key') : null;
        const open = mode !== null || move !== null;
        show({ step, mode, control, moved: false, open, hints: 0 });
        const natural = topic && stepSound(topic, step);
        // Kendi adı sorusu dokunmatikte her konuda "harfe dokun" der
        const ownInstruction =
          mode === 'letterTouch' ? step.instruction : undefined;
        say(
          step.id,
          [step, ...(natural ? [{ naturalPath: natural }] : [])],
          mode
            ? (ownInstruction ?? script.instructions[mode])
            : move?.instructions[touch ? 'touch' : 'key'],
        );
        break;
      }
      case 'moved':
        show({ open: false, moved: true });
        say(effect.line.id, [effect.line]);
        break;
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
      const input = state.move
        ? moveInputKind(state.move.key, raw)
        : view.mode
          ? inputKind(
              view.mode,
              raw,
              view.step?.kind === 'question' && view.step.answer === 'letter'
                ? view.step.letter
                : undefined,
            )
          : ({ kind: 'other' } as const);
      const r = learnPress(state, Date.now(), input, settings, script);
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
      if (waiting()) {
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

import { getTopic } from '../content';
import type { TopicId } from '../content';
import { ANSWER_PATHS } from '../content/learn';
import type {
  AnswerMode,
  StepExtras,
  LearnLevel,
  LearnLine,
  LearnStep,
  LearnText,
} from '../content/learn';
import { MAX_COOLDOWN_MS } from './settings';
import type { ProfileSettings } from './settings';

/** Öğrenme modu kuralları (D-031..D-037). Saf: saat ve girdi dışarıdan gelir. */

export type ScriptStep = LearnLine &
  StepExtras & {
    /** Grup tanıtımında bir arada çizilen örnek görselleri (D-047) */
    group?: readonly string[];
  } & (
    | { kind: 'intro' | 'outro' | 'subject' | 'name' | 'fact' | 'recap' }
    | {
        kind: 'question';
        answer: AnswerMode;
        yes: LearnText;
        no: LearnText;
      }
  );

export interface LearnScript {
  /** Giriş + oynama sırası; `next`te `loopFrom`'dan başa sarar */
  steps: readonly ScriptStep[];
  loopFrom: number;
  onEnd: 'next' | 'stop';
  outro: ScriptStep;
  noAnswer: LearnText;
  instructions: Record<AnswerMode, LearnText>;
}

/** Hint aralığı, cevapsızlık eşikleri (D-036) */
export const HINT_GAP_MS = 2000;
export const NO_ANSWER_MS = 15000;
export const MAX_OTHER_PRESSES = 3;

function cooldownOf(ms: number): number {
  if (!Number.isFinite(ms)) return MAX_COOLDOWN_MS;
  return Math.min(MAX_COOLDOWN_MS, Math.max(0, ms));
}

/** Bir alt konunun örnek birimleri (name, fact, varsa soru). */
function exampleUnits(steps: readonly LearnStep[]): LearnStep[][] {
  const units: LearnStep[][] = [];
  for (const step of steps) {
    if (step.kind === 'recap') continue;
    if (step.kind === 'name') units.push([step]);
    else units[units.length - 1]?.push(step);
  }
  return units;
}

/** Grubun (etiketli alt konu) tanıtım adımına örnek görselleri eklenir. */
function withGroupImages(level: LearnLevel): LearnLevel {
  return {
    ...level,
    subtopics: level.subtopics.map((sub) => {
      if (!sub.label) return sub;
      const group = sub.steps
        .filter((s) => s.kind === 'name')
        .map((s) => s.image);
      return {
        ...sub,
        steps: sub.steps.map((s) =>
          s.kind === 'subject' ? { ...s, group } : s,
        ),
      };
    }),
  };
}

/** Karışık sıra: her turda her alt konudan bir örnek; alt konu adı yok (D-047). */
function mixedSteps(level: LearnLevel): LearnStep[] {
  const parts = level.subtopics.map((s) => exampleUnits(s.steps));
  const rounds = Math.max(0, ...parts.map((units) => units.length));
  const out: LearnStep[] = [];
  for (let k = 0; k < rounds; k++) {
    for (const units of parts) out.push(...(units[k] ?? []));
  }
  return out;
}

/** Oyun sırası (D-034): rastgelelik yok, giriş bir kez. */
export function learnScript(
  level: LearnLevel,
  settings: Pick<ProfileSettings, 'learn'>,
): LearnScript {
  const { subtopic, onEnd } = settings.learn;
  const at = level.subtopics.findIndex((s) => s.id === subtopic);
  let body: readonly LearnStep[];
  if (at < 0) {
    body = mixedSteps(level);
  } else if (onEnd === 'stop') {
    body = withGroupImages(level).subtopics[at]!.steps;
  } else {
    // sıradaki renk, sondan başa
    const all = withGroupImages(level).subtopics;
    const rotated = [...all.slice(at), ...all.slice(0, at)];
    body = rotated.flatMap((s) => s.steps);
  }
  return {
    steps: [{ ...level.intro, kind: 'intro' }, ...body],
    loopFrom: 1,
    onEnd,
    outro: { ...level.outro, kind: 'outro' },
    noAnswer: level.noAnswer,
    instructions: {
      shapes: level.instructionShapes,
      keys: level.instructionKeys,
      triangle: level.instructionTriangle,
      halves: level.instructionHalves,
    },
  };
}

export interface LearnState {
  /** Şu anki adımın sırası; hiç gösterilmediyse null */
  index: number | null;
  shownAt: number | null;
  /** Adımın sesinin biteceği an (D-021); bilinmiyorsa yok */
  holdUntil?: number;
  /** Bölüm sonu `stop`: önce outro, sonra finished */
  stage?: 'outro' | 'finished';
  /** Açık soru (cevap bekleniyor) */
  question?: { others: number; lastHintAt: number | null };
}

export const INITIAL_LEARN_STATE: LearnState = { index: null, shownAt: null };

export interface LearnInput {
  kind: 'yes' | 'no' | 'other';
}

export type LearnEffect =
  | { type: 'showStep'; step: ScriptStep }
  | { type: 'outro'; step: ScriptStep }
  | { type: 'answer'; which: 'yes' | 'no'; line: LearnText }
  | { type: 'noAnswer'; line: LearnText }
  /** baloncuk + tek yumuşak parlama */
  | { type: 'hint' }
  | { type: 'bubble' }
  | { type: 'finished' };

function holding(
  state: LearnState,
  now: number,
  settings: Pick<ProfileSettings, 'cooldownMs'>,
): boolean {
  return (
    state.shownAt !== null &&
    now >= state.shownAt &&
    now <
      Math.max(
        state.shownAt + cooldownOf(settings.cooldownMs),
        state.holdUntil ?? 0,
      )
  );
}

/** Yeni bir satır gösterildi: adım `max(cooldownMs, ses)` kalır. */
function settled(state: LearnState, now: number): LearnState {
  return { index: state.index, shownAt: now, stage: state.stage };
}

export function learnPress(
  state: LearnState,
  now: number,
  input: LearnInput,
  settings: Pick<ProfileSettings, 'cooldownMs'>,
  script: LearnScript,
): { state: LearnState; effect: LearnEffect } {
  const bubble = { state, effect: { type: 'bubble' } as const };
  if (script.steps.length === 0 || state.stage === 'finished') return bubble;
  // D-031: everyKeyNew yok sayılır; anlatıcı kesilmez.
  if (holding(state, now, settings)) return bubble;

  const current = state.index === null ? null : script.steps[state.index];
  if (state.question && current?.kind === 'question') {
    if (input.kind === 'yes' || input.kind === 'no') {
      return {
        state: settled(state, now),
        effect: {
          type: 'answer',
          which: input.kind,
          line: current[input.kind],
        },
      };
    }
    const others = state.question.others + 1;
    if (others >= MAX_OTHER_PRESSES) {
      return {
        state: settled(state, now),
        effect: { type: 'noAnswer', line: script.noAnswer },
      };
    }
    const { lastHintAt } = state.question;
    const hint = lastHintAt === null || now - lastHintAt >= HINT_GAP_MS;
    return {
      state: {
        ...state,
        question: { others, lastHintAt: hint ? now : lastHintAt },
      },
      effect: hint ? { type: 'hint' } : { type: 'bubble' },
    };
  }

  if (state.stage === 'outro') {
    return {
      state: { index: state.index, shownAt: now, stage: 'finished' },
      effect: { type: 'finished' },
    };
  }

  let index = state.index === null ? 0 : state.index + 1;
  if (index >= script.steps.length) {
    if (script.onEnd === 'stop') {
      return {
        state: { index: state.index, shownAt: now, stage: 'outro' },
        effect: { type: 'outro', step: script.outro },
      };
    }
    // Başa sarılacak adım yoksa (yalnız giriş): crash yerine baloncuk
    if (script.loopFrom >= script.steps.length) return bubble;
    index = script.loopFrom;
  }
  const step = script.steps[index]!;
  return {
    state: {
      index,
      shownAt: now,
      question:
        step.kind === 'question' ? { others: 0, lastHintAt: null } : undefined,
    },
    effect: { type: 'showStep', step },
  };
}

/** Açık soruda 15 sn cevapsızlık: "Hadi devam edelim."; kendiliğinden yeni adım yok. */
export function learnTick(
  state: LearnState,
  now: number,
  settings: Pick<ProfileSettings, 'cooldownMs'>,
  script: LearnScript,
): { state: LearnState; effect: LearnEffect | null } {
  if (!state.question || state.shownAt === null) return { state, effect: null };
  // Süre, soru sesi bittiğinde (cevap penceresi açılınca) başlar.
  const opened = Math.max(
    state.shownAt + cooldownOf(settings.cooldownMs),
    state.holdUntil ?? 0,
  );
  if (now - opened < NO_ANSWER_MS) return { state, effect: null };
  return {
    state: settled(state, now),
    effect: { type: 'noAnswer', line: script.noAnswer },
  };
}

/** D-037: dokunmatikte hep şekil; ekranda seçilen yol (üçgen) aynı kalır. */
export function answerMode(
  question: { answer: AnswerMode },
  touch: boolean,
): AnswerMode {
  return touch && !ANSWER_PATHS[question.answer].onScreen
    ? 'shapes'
    : question.answer;
}

/**
 * Klavye yarısı (D-052): `KeyboardEvent.code` fiziksel yeri verir. Sol:
 * 5/T/G/B ve solu; sağ: 6/Y/H/N ve sağı. Boşluk, Esc ve tanınmayan kod yok.
 */
const LEFT_KEYS =
  /^(Key[QWERTASDFGZXCVB]|Digit[1-5]|F[1-5]|Backquote|IntlBackslash|Tab|CapsLock|(Shift|Control|Alt|Meta)Left)$/;
const RIGHT_KEYS =
  /^(Key[YUIOPHJKLNM]|Digit[06-9]|F([6-9]|1[0-9]|2[0-4])|Numpad\w+|NumLock|Arrow(Up|Down|Left|Right)|(Shift|Control|Alt|Meta)Right|Bracket(Left|Right)|Minus|Equal|Backspace|Backslash|Semicolon|Quote|Comma|Period|Slash|Enter|IntlRo|IntlYen|ContextMenu|Insert|Delete|Home|End|PageUp|PageDown|PrintScreen|ScrollLock|Pause)$/;

export function keySide(code: string): 'left' | 'right' | null {
  if (LEFT_KEYS.test(code)) return 'left';
  return RIGHT_KEYS.test(code) ? 'right' : null;
}

export type RawPress =
  | { source: 'shape'; answer: 'yes' | 'no' }
  | { source: 'key'; code: string }
  | { source: 'other' };

export function inputKind(mode: AnswerMode, raw: RawPress): LearnInput {
  if (ANSWER_PATHS[mode].onScreen) {
    return { kind: raw.source === 'shape' ? raw.answer : 'other' };
  }
  if (raw.source !== 'key') return { kind: 'other' };
  if (mode === 'halves') {
    const side = keySide(raw.code);
    if (side) return { kind: side === 'left' ? 'yes' : 'no' };
  } else {
    if (raw.code === 'Space') return { kind: 'yes' };
    if (raw.code === 'Enter' || raw.code === 'NumpadEnter') {
      return { kind: 'no' };
    }
  }
  return { kind: 'other' };
}

/** `sound` adımında konu öğesinin doğal sesi; yoksa null (D-045). */
export function stepSound(topic: TopicId, step: StepExtras): string | null {
  if (!step.sound || !step.item) return null;
  return getTopic(topic).items.find((i) => i.id === step.item)?.sound ?? null;
}

/** Ses yolu sözleşmesi (D-032) */
export function learnClipPath(
  lang: 'tr' | 'en',
  topic: TopicId,
  age: number,
  lineId: string,
): string {
  return `assets/audio/${lang}/learn/${topic}/age${age}/${lineId}.mp3`;
}

/**
 * Satırın çalınacak parçaları (D-036): `{ad}` varsa ad parçası (yoksa atlanır)
 * + satırın adsız sesi.
 */
export function lineClips(
  line: { text: string; clip: string },
  nameClip: string | null,
): string[] {
  return line.text.includes('{ad}') && nameClip
    ? [nameClip, line.clip]
    : [line.clip];
}

/** Önyükleme: oynama sırasıyla görseller ve sesler (yinelenmez). */
export function learnPreload(
  topic: TopicId,
  level: LearnLevel,
  script: LearnScript,
): { images: string[]; audio: string[] } {
  const images: string[] = [];
  const audio: string[] = [];
  const clip = (id: string) =>
    audio.push(learnClipPath(level.lang, topic, level.age, id));
  let noAnswerDone = false;
  const play = (step: ScriptStep) => {
    images.push(step.image, ...(step.group ?? []));
    clip(step.id);
    const natural = stepSound(topic, step);
    if (natural) audio.push(natural);
    if (step.kind !== 'question') return;
    // Dokunmatikte klavye soruları şekille sorulur (D-037)
    for (const touch of [false, true]) {
      const mode = answerMode(step, touch);
      images.push(ANSWER_PATHS[mode].yes, ANSWER_PATHS[mode].no);
      clip(script.instructions[mode].id);
    }
    clip(step.yes.id);
    clip(step.no.id);
    if (!noAnswerDone) clip(script.noAnswer.id);
    noAnswerDone = true;
  };
  script.steps.forEach(play);
  if (script.onEnd === 'stop') play(script.outro);
  const unique = (list: string[]) => [...new Set(list)];
  return { images: unique(images), audio: unique(audio) };
}

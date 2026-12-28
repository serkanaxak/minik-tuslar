import { getTopic } from '../content';
import {
  ANSWER_PATHS,
  ARROW_PATHS,
  MOVES,
  OWN_LETTERS,
  OWN_NAME,
} from '../content/learn';
import type {
  AnswerMode,
  ClipTopic,
  StepExtras,
  LearnLevel,
  LearnLine,
  LearnMove,
  LearnStep,
  LearnSubtopic,
  LearnText,
  LearnTopicId,
  MoveType,
  Question,
} from '../content/learn';
import type { BearFace } from '../content/life';
import { matchesLetter } from './letter';
import { MAX_COOLDOWN_MS } from './settings';
import type { ProfileSettings } from './settings';

/** Öğrenme modu kuralları (D-031..D-037). Saf: saat ve girdi dışarıdan gelir. */

/** Söylenecek satır; `path` yoksa ses konunun yaş dizinindedir */
export type SpokenLine = LearnText & { path?: string };

export type ScriptStep = LearnLine &
  StepExtras & {
    /** Grup tanıtımında bir arada çizilen örnek görselleri (D-047) */
    group?: readonly string[];
    path?: string;
    /** Kendi adı sorusu (F8-E): önyüklemesi ada bağlı olmayan `pool`da */
    own?: true;
    /** Zemin tonu bu adımdan alınır */
    toneId?: string;
    /** Dokunmatikte seviyeninki yerine söylenen yönerge */
    instruction?: SpokenLine;
    /** Hayat Bilgisi sahnesinde Ayıcık'ın yüzü */
    face?: BearFace;
  } & (
    | {
        kind:
          'intro' | 'outro' | 'subject' | 'name' | 'fact' | 'recap' | 'story';
      }
    | Question
    | {
        kind: 'move';
        moveType: MoveType;
        key: MoveKey;
        done: SpokenLine;
        /** İstekten sonra söylenen tuş ya da dokunma yönergesi */
        instructions: Record<'key' | 'touch', SpokenLine>;
      }
  );

export type MoveKey = 'up' | 'down' | 'space';

/** Yönü olan hareketler ok tuşuyla, diğerleri Boşluk'la (D-064) */
export const MOVE_KEYS: Record<MoveType, MoveKey> = {
  jump: 'up',
  'arms-up': 'up',
  crouch: 'down',
  'arms-down': 'down',
  'arms-open': 'space',
  clap: 'space',
  wave: 'space',
  march: 'space',
  sway: 'space',
  mime: 'space',
};

/** Ekrandaki tuş çizimi; dokunmatikte Boşluk yerine yeşil yuvarlak (D-065) */
export function moveImage(key: MoveKey, touch: boolean): string {
  if (key !== 'space') return ARROW_PATHS[key];
  return ANSWER_PATHS[touch ? 'shapes' : 'keys'].yes;
}

/** İstek satırı + görsel; `done` doğru tuştan sonra söylenir */
export type MoveStep = Extract<ScriptStep, { kind: 'move' }>;

export interface LearnScript {
  /** Giriş + oynama sırası; `next`te `loopFrom`'dan başa sarar */
  steps: readonly ScriptStep[];
  loopFrom: number;
  onEnd: 'next' | 'stop';
  outro: ScriptStep;
  noAnswer: LearnText;
  letterSound: ProfileSettings['learn']['letterSound'];
  /** `letter` yolunda yönerge yok: soru zaten "K tuşunu" der */
  instructions: Partial<Record<AnswerMode, LearnText>>;
  /** Bölümlerin hareketleri, oynama sırasıyla döner; ayar kapalıyken boş */
  moves: readonly MoveStep[];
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
      // Harf alt konusu da etiketli, ama örnekler toplu gösterilmez (D-059)
      if (!sub.label || sub.steps[0]?.glyph) return sub;
      const group = sub.steps.flatMap((s) =>
        s.kind === 'name' ? [s.image!] : [],
      );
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
function mixedRounds(level: LearnLevel): LearnStep[][] {
  const parts = level.subtopics.map((s) => exampleUnits(s.steps));
  const rounds = Math.max(0, ...parts.map((units) => units.length));
  return Array.from({ length: rounds }, (_, k) =>
    parts.flatMap((units) => units[k] ?? []),
  );
}

export function moveClipPath(lang: 'tr' | 'en', lineId: string): string {
  return `assets/audio/${lang}/learn/moves/${lineId}.mp3`;
}

function moveLine(line: LearnText): SpokenLine & { path: string } {
  return { ...line, path: moveClipPath(MOVES.lang, line.id) };
}

/** `place`: istek ve kapanış satırının ses yolu; yönergeler hep `moves/`dan */
export function moveStep(
  m: Pick<LearnMove, 'type' | 'request' | 'done'> & { image?: string },
  place: (line: LearnText) => SpokenLine & { path: string } = moveLine,
): MoveStep {
  const key = MOVE_KEYS[m.type];
  const instruction = {
    up: MOVES.instructionUp,
    down: MOVES.instructionDown,
    space: MOVES.instructionSpace,
  }[key];
  const touch =
    key === 'space' ? MOVES.instructionCircle : MOVES.instructionTouch;
  return {
    ...place(m.request),
    ...(m.image ? { image: m.image } : {}),
    kind: 'move',
    moveType: m.type,
    key,
    done: place(m.done),
    instructions: { key: moveLine(instruction), touch: moveLine(touch) },
  };
}

export function nameClipPath(
  lang: 'tr' | 'en',
  age: number,
  lineId: string,
): string {
  return `assets/audio/${lang}/learn/name/age${age}/${lineId}.mp3`;
}

/** Harf satırının seçili okunuştaki dosya adı (D-058). */
export function variantId(
  line: LearnText,
  letterSound: LearnScript['letterSound'],
): string {
  return line.letterLine && letterSound === 'sound'
    ? `${line.id}-sound`
    : line.id;
}

function ownLine(
  line: LearnText,
  letterSound: LearnScript['letterSound'],
): LearnText & { path: string } {
  const { lang, age } = OWN_NAME;
  return {
    ...line,
    path: nameClipPath(lang, age, variantId(line, letterSound)),
  };
}

/**
 * Kendi adı soruları (D-055, D-056): bölümün ilk ve son sorusuz örneğinin
 * ardından, örneğin görseliyle.
 */
function withOwnName(
  section: readonly LearnStep[],
  letter: string,
  letterSound: LearnScript['letterSound'],
): ScriptStep[] {
  const found = OWN_NAME.questions.find((q) => q.letter === letter);
  const free = section.flatMap((step, i) =>
    step.kind === 'fact' && section[i + 1]?.kind !== 'question' ? [i] : [],
  );
  const at = new Set([free[0], free.at(-1)]);
  return section.flatMap((step, i): ScriptStep[] => {
    if (!found || !at.has(i)) return [step];
    const question: ScriptStep = {
      ...ownLine(found, letterSound),
      kind: 'question',
      answer: 'letter',
      letter: found.letter,
      other: found.other,
      yes: ownLine(OWN_NAME.yes, letterSound),
      instruction: ownLine(OWN_NAME.instructionLetterTouch, letterSound),
      image: step.image,
      ...(step.count ? { count: step.count } : {}),
      toneId: step.id,
      own: true,
    };
    return [step, question];
  });
}

/**
 * Adın harfinin bölümü (F8-F, D-067): yalnız Harfler'de, harf içerikte varsa.
 * 9 harf bu içerikte yoktur.
 */
function ownSection(
  level: LearnLevel,
  letter: string | null,
  letterSound: LearnScript['letterSound'],
): LearnSubtopic | null {
  if (level.topic !== 'letters' || level.age !== OWN_LETTERS.age) return null;
  const found = OWN_LETTERS.sections.find((s) => s.letter === letter);
  if (!found) return null;
  return {
    id: found.id,
    label: found.letter,
    steps: found.steps.map((step) => ({
      ...step,
      path: lineClipPath('own-letters', OWN_LETTERS, step, letterSound),
    })),
  };
}

const insertSecond = <T>(list: readonly T[], item: T): T[] => [
  ...list.slice(0, 1),
  item,
  ...list.slice(1),
];

/** Bir bölüm: adımları ve ardından gelen hareketin yeri */
export interface ScriptSection {
  steps: readonly ScriptStep[];
  /** Yer tutucu: söylenecek hareket oynarken `moves`tan sırayla seçilir */
  move?: MoveStep;
}

/** Sıralanmış bölümleri oyun sırasına dizer; giriş bir kez. */
export function assembleScript({
  intro,
  sections,
  ...rest
}: Omit<LearnScript, 'steps' | 'loopFrom'> & {
  intro: ScriptStep;
  sections: readonly ScriptSection[];
}): LearnScript {
  const body = sections.flatMap(({ steps, move }) => [
    ...steps,
    ...(move ? [move] : []),
  ]);
  return { steps: [intro, ...body], loopFrom: 1, ...rest };
}

/** Oyun sırası (D-034): rastgelelik yok, giriş bir kez. */
export function learnScript(
  level: LearnLevel,
  settings: Pick<ProfileSettings, 'learn'>,
  /** Çocuğun adının ilk harfi; yoksa kendi adı sorusu ve bölümü gelmez */
  letter: string | null = null,
): LearnScript {
  const { subtopic, onEnd, letterSound } = settings.learn;
  const at = level.subtopics.findIndex((s) => s.id === subtopic);
  // Bölümler: karışıkta tur, değilse alt konu; her birinin ardından bir hareket
  let sections: readonly (readonly LearnStep[])[];
  // Hareketleri sırayla gelen alt konular: karışıkta konunun hepsi (D-065)
  let movers: { topic: ClipTopic; id: string }[];
  const extra = ownSection(level, letter, letterSound);
  const moverOf = (s: LearnSubtopic) => ({
    topic: s === extra ? ('own-letters' as const) : level.topic,
    id: s.id,
  });
  if (at < 0) {
    // Karışıkta ad harfi her turun ikinci örneği (D-067)
    const subtopics = extra
      ? insertSecond(level.subtopics, extra)
      : level.subtopics;
    sections = mixedRounds({ ...level, subtopics });
    movers = subtopics.map(moverOf);
  } else {
    const all = withGroupImages(level).subtopics;
    // `next`: sıradaki alt konu, sondan başa
    const rest =
      onEnd === 'stop' ? [all[at]!] : [...all.slice(at), ...all.slice(0, at)];
    const ordered = extra ? insertSecond(rest, extra) : rest;
    sections = ordered.map((s) => s.steps);
    movers = ordered.map(moverOf);
  }
  const moves = settings.learn.moves
    ? movers.map((m) => moveStep(MOVES.topics[m.topic][m.id]!))
    : [];
  const own = level.age === OWN_NAME.age ? letter : null;
  // Sorular ilk bölümde; ad harfi bölümü varsa (karışık değilse) onda (D-067)
  const asking = extra && at >= 0 ? 1 : 0;
  return assembleScript({
    intro: { ...level.intro, kind: 'intro' },
    sections: sections.map((section, i) => ({
      // Yalnız tek bölümde: turda tam 2
      steps:
        i === asking && own ? withOwnName(section, own, letterSound) : section,
      move: moves[i % moves.length],
    })),
    onEnd,
    outro: { ...level.outro, kind: 'outro' },
    noAnswer: level.noAnswer,
    letterSound,
    instructions: {
      shapes: level.instructionShapes,
      keys: level.instructionKeys,
      triangle: level.instructionTriangle,
      halves: level.instructionHalves,
      letterTouch: level.instructionLetterTouch,
    },
    moves,
  });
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
  /** Açık hareket adımı (D-048) */
  move?: { others: number; key: MoveKey; done: SpokenLine };
  /** Şimdiye dek gösterilen hareket sayısı: sıra başa sarınca da döner */
  moved?: number;
}

export const INITIAL_LEARN_STATE: LearnState = { index: null, shownAt: null };

export interface LearnInput {
  /** `done`: açık hareketin tuşu; `ignored`: açık soruda/harekette sayılmaz */
  kind: 'yes' | 'no' | 'done' | 'other' | 'ignored';
}

export type LearnEffect =
  | { type: 'showStep'; step: ScriptStep }
  | { type: 'outro'; step: ScriptStep }
  | { type: 'answer'; which: 'yes' | 'no'; line: LearnText }
  | { type: 'moved'; line: SpokenLine }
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
  const { index, stage, moved } = state;
  return { index, shownAt: now, stage, moved };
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

  if (state.move) {
    if (input.kind === 'ignored') return bubble;
    if (input.kind === 'done') {
      return {
        state: settled(state, now),
        effect: { type: 'moved', line: state.move.done },
      };
    }
    const others = state.move.others + 1;
    // Yorum yok: yalnız sıradaki adım (D-048)
    if (others >= MAX_OTHER_PRESSES) return advance(state, now, script);
    return {
      state: { ...state, move: { ...state.move, others } },
      effect: { type: 'bubble' },
    };
  }

  const current = state.index === null ? null : script.steps[state.index];
  if (state.question && current?.kind === 'question') {
    if (input.kind === 'ignored') return bubble;
    if (input.kind === 'yes' || input.kind === 'no') {
      // Harf sorusunda "hayır" yanıtı yok (D-053): yalnız `yes` gelir.
      const line =
        input.kind === 'yes'
          ? current.yes
          : current.answer !== 'letter'
            ? current.no
            : null;
      if (line) {
        return {
          state: settled(state, now),
          effect: { type: 'answer', which: input.kind, line },
        };
      }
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

  return advance(state, now, script);
}

/** Sıradaki tek adım: basışla ya da yapılmayan hareketin ardından. */
function advance(
  state: LearnState,
  now: number,
  script: LearnScript,
): { state: LearnState; effect: LearnEffect } {
  const { moved = 0 } = state;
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
    if (script.loopFrom >= script.steps.length) {
      return { state, effect: { type: 'bubble' } };
    }
    index = script.loopFrom;
  }
  let step = script.steps[index]!;
  if (step.kind === 'move') step = script.moves[moved % script.moves.length]!;
  return {
    state: {
      index,
      shownAt: now,
      question:
        step.kind === 'question' ? { others: 0, lastHintAt: null } : undefined,
      move:
        step.kind === 'move'
          ? { others: 0, key: step.key, done: step.done }
          : undefined,
      moved: step.kind === 'move' ? moved + 1 : moved,
    },
    effect: { type: 'showStep', step },
  };
}

/**
 * 15 sn hareketsizlik: açık soruda "Hadi devam edelim." (yeni adım yok); açık
 * harekette yorumsuz, tek adım ilerleme (D-048).
 */
export function learnTick(
  state: LearnState,
  now: number,
  settings: Pick<ProfileSettings, 'cooldownMs'>,
  script: LearnScript,
): { state: LearnState; effect: LearnEffect | null } {
  if ((!state.question && !state.move) || state.shownAt === null) {
    return { state, effect: null };
  }
  // Süre, satırın sesi bittiğinde (cevap penceresi açılınca) başlar.
  const opened = Math.max(
    state.shownAt + cooldownOf(settings.cooldownMs),
    state.holdUntil ?? 0,
  );
  if (now - opened < NO_ANSWER_MS) return { state, effect: null };
  if (state.move) return advance(state, now, script);
  return {
    state: settled(state, now),
    effect: { type: 'noAnswer', line: script.noAnswer },
  };
}

/**
 * D-037: dokunmatikte hep ekranda seçim: harf sorusunda iki harf, klavye
 * sorusunda şekil; ekranda seçilen yol (üçgen) aynı kalır.
 */
export function answerMode(
  question: { answer: AnswerMode },
  touch: boolean,
): AnswerMode {
  if (!touch || ANSWER_PATHS[question.answer].onScreen) return question.answer;
  return question.answer === 'letter' ? 'letterTouch' : 'shapes';
}

/**
 * Klavye yarısı (D-052): `KeyboardEvent.code` fiziksel yeri verir. Sol:
 * 5/T/G/B ve solu; sağ: 6/Y/H/N ve sağı. Boşluk, Esc ve tanınmayan kod yok.
 * ControlLeft de yok: Windows'ta AltGr'li düzende sağ AltGr'den önce gelir.
 */
const LEFT_KEYS =
  /^(Key[QWERTASDFGZXCVB]|Digit[1-5]|F[1-5]|Backquote|IntlBackslash|Tab|CapsLock|(Shift|Alt|Meta)Left)$/;
const RIGHT_KEYS =
  /^(Key[YUIOPHJKLNM]|Digit[06-9]|F([6-9]|1[0-9]|2[0-4])|Numpad\w+|NumLock|Arrow(Up|Down|Left|Right)|(Shift|Control|Alt|Meta)Right|Bracket(Left|Right)|Minus|Equal|Backspace|Backslash|Semicolon|Quote|Comma|Period|Slash|Enter|IntlRo|IntlYen|ContextMenu|Insert|Delete|Home|End|PageUp|PageDown|PrintScreen|ScrollLock|Pause)$/;

export function keySide(code: string): 'left' | 'right' | null {
  if (LEFT_KEYS.test(code)) return 'left';
  return RIGHT_KEYS.test(code) ? 'right' : null;
}

export type RawPress =
  | { source: 'shape'; answer: 'yes' | 'no' }
  /** `key`: `KeyboardEvent.key`, harf sorusu için */
  | { source: 'key'; code: string; key?: string }
  /** Dokunmatikte ekrandaki hareket düğmesi: ok ya da yeşil yuvarlak */
  | { source: 'button' }
  | { source: 'other' };

/**
 * Windows'ta AltGr önce ControlLeft yollar (D-052): tek basış iki kez
 * sayılmasın diye ControlLeft açık soruda/harekette sayılmaz.
 */
const isAltGrPrefix = (raw: RawPress) =>
  raw.source === 'key' && raw.code === 'ControlLeft';

export function inputKind(
  mode: AnswerMode,
  raw: RawPress,
  letter = '',
): LearnInput {
  if (isAltGrPrefix(raw)) return { kind: 'ignored' };
  if (ANSWER_PATHS[mode].onScreen) {
    return { kind: raw.source === 'shape' ? raw.answer : 'other' };
  }
  if (raw.source !== 'key') return { kind: 'other' };
  if (mode === 'letter') {
    const found = matchesLetter({ key: raw.key ?? '', code: raw.code }, letter);
    return { kind: found ? 'yes' : 'other' };
  }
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

const MOVE_CODES: Record<MoveKey, string> = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  space: 'Space',
};

export function moveInputKind(key: MoveKey, raw: RawPress): LearnInput {
  if (isAltGrPrefix(raw)) return { kind: 'ignored' };
  const done =
    raw.source === 'button' ||
    (raw.source === 'key' && raw.code === MOVE_CODES[key]);
  return { kind: done ? 'done' : 'other' };
}

/** `sound` adımında konu öğesinin doğal sesi; yoksa null (D-045). */
export function stepSound(
  topic: LearnTopicId,
  step: StepExtras,
): string | null {
  if (!step.sound || !step.item || topic === 'letters') return null;
  return getTopic(topic).items.find((i) => i.id === step.item)?.sound ?? null;
}

/** Ses yolu sözleşmesi (D-032) */
export function learnClipPath(
  lang: 'tr' | 'en',
  topic: ClipTopic,
  age: number,
  lineId: string,
): string {
  return `assets/audio/${lang}/learn/${topic}/age${age}/${lineId}.mp3`;
}

/**
 * Konu satırının sesi: miras alınan yaş, hazır ses (D-059) ve seçili harf
 * okunuşu (D-058).
 */
export function lineClipPath(
  topic: ClipTopic,
  level: Pick<LearnLevel, 'lang' | 'age'>,
  line: LearnText,
  letterSound: LearnScript['letterSound'],
): string {
  if (line.from) {
    const source = variantId({ ...line, id: line.from }, letterSound);
    return `assets/audio/${level.lang}/learn/${source}.mp3`;
  }
  return learnClipPath(
    level.lang,
    topic,
    line.audioAge ?? level.age,
    variantId(line, letterSound),
  );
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

/**
 * Kendi adı sesleri: hangi harf sorulacaksa sorulsun (ad olmasa da) seçili
 * biçimin hepsi aynı sırayla istenir, istek harfi ele vermez.
 */
function ownNamePool(level: LearnLevel, script: LearnScript): string[] {
  if (level.age !== OWN_NAME.age) return [];
  const { questions, yes, instructionLetterTouch } = OWN_NAME;
  return [...questions, yes, instructionLetterTouch].map(
    (line) => ownLine(line, script.letterSound).path,
  );
}

/**
 * Ad harfi bölümleri (F8-F, D-068): Harfler'de her çocukta bütün harflerin
 * sesleri ve görselleri, içerik sırasıyla.
 */
function ownLettersPool(
  level: LearnLevel,
  script: LearnScript,
): { images: string[]; audio: string[] } {
  const images: string[] = [];
  const audio: string[] = [];
  if (level.topic !== 'letters' || level.age !== OWN_LETTERS.age) {
    return { images, audio };
  }
  for (const section of OWN_LETTERS.sections) {
    for (const step of section.steps) {
      if (step.image) images.push(step.image);
      audio.push(
        lineClipPath('own-letters', OWN_LETTERS, step, script.letterSound),
      );
    }
    if (script.moves.length === 0) continue;
    const move = moveStep(MOVES.topics['own-letters'][section.id]!);
    const { key, touch } = move.instructions;
    images.push(
      move.image!,
      moveImage(move.key, false),
      moveImage(move.key, true),
    );
    audio.push(move.path!, key.path!, touch.path!, move.done.path!);
  }
  return { images, audio };
}

/**
 * Verilen adımların oynama sırasıyla görselleri ve sesleri (yinelenebilir).
 * `clipPath` satırın, `natural` doğal sesin yolunu verir.
 */
export function stepAssets(
  steps: readonly ScriptStep[],
  script: LearnScript,
  clipPath: (line: SpokenLine) => string,
  natural: (step: ScriptStep) => string | null = () => null,
): { images: string[]; audio: string[] } {
  const images: string[] = [];
  const audio: string[] = [];
  const clip = (line: LearnText) => audio.push(clipPath(line));
  const playMove = (move: MoveStep) => {
    if (move.image) images.push(move.image);
    images.push(moveImage(move.key, false), moveImage(move.key, true));
    const { key, touch } = move.instructions;
    audio.push(move.path!, key.path!, touch.path!, move.done.path!);
  };
  let noAnswerDone = false;
  const play = (step: ScriptStep) => {
    if (step.kind === 'move') return playMove(step);
    // Görseli örneğinden, sesleri `pool`dan: liste ada göre değişmez
    if (step.own) return;
    if (step.image) images.push(step.image);
    images.push(...(step.group ?? []));
    clip(step);
    const sound = natural(step);
    if (sound) audio.push(sound);
    if (step.kind !== 'question') return;
    // Dokunmatikte klavye soruları şekille sorulur (D-037)
    for (const touch of [false, true]) {
      const mode = answerMode(step, touch);
      const { yes, no } = ANSWER_PATHS[mode];
      if (yes && no) images.push(yes, no);
      const instruction = script.instructions[mode];
      if (instruction) clip(instruction);
    }
    clip(step.yes);
    if (step.answer !== 'letter') clip(step.no);
    if (!noAnswerDone) clip(script.noAnswer);
    noAnswerDone = true;
  };
  steps.forEach(play);
  return { images, audio };
}

/**
 * Önyükleme: oynama sırasıyla görseller ve sesler (yinelenmez). `pool` yalnız
 * istenir, gereken çalınırken çözülür. `script` harfsiz kurulmalı: liste ada
 * göre değişmez.
 */
export function learnPreload(
  topic: LearnTopicId,
  level: LearnLevel,
  script: LearnScript,
): { images: string[]; audio: string[]; pool: string[] } {
  const { images, audio } = stepAssets(
    [
      ...script.steps,
      // Başa sarınca sıra ilerler: konunun bütün hareketleri gelebilir
      ...(script.onEnd === 'next' ? script.moves : []),
      ...(script.onEnd === 'stop' ? [script.outro] : []),
    ],
    script,
    (line) => lineClipPath(topic, level, line, script.letterSound),
    (step) => stepSound(topic, step),
  );
  const unique = (list: string[]) => [...new Set(list)];
  const extra = ownLettersPool(level, script);
  // Ad harfi bölümlerinin ortak sesleri (hareket yönergesi) ana listede
  // kalmaz: yavaş ağda çalınırken sıra dışı istek yönü ele verirdi (D-068).
  // Havuzun başında iner; yol iki listede yinelenmez.
  const own = new Set(extra.audio);
  const shared = audio.filter((path) => own.has(path));
  return {
    images: unique([...images, ...extra.images]),
    audio: unique(audio.filter((path) => !own.has(path))),
    pool: unique([...shared, ...ownNamePool(level, script), ...extra.audio]),
  };
}

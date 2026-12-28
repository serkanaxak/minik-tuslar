import { describe, expect, it } from 'vitest';
import { LEARN, MOVES, getLearnLevel } from '../content/learn';
import type { LearnLevel, LearnTopicId } from '../content/learn';
import {
  INITIAL_LEARN_STATE,
  MOVE_KEYS,
  answerMode,
  inputKind,
  keySide,
  learnPreload,
  learnClipPath,
  lineClipPath,
  learnPress,
  learnScript,
  learnTick,
  lineClips,
  moveInputKind,
  stepSound,
} from './learn';
import type { LearnEffect, LearnScript, LearnState } from './learn';
import {
  DEFAULT_SETTINGS,
  MAX_COOLDOWN_MS,
  normalizeSettings,
  preloadPlan,
} from './settings';
import type { LearnSettings } from './settings';

const level = getLearnLevel('colors', 2)!;
/** Hareket adımları varsayılan açık; burada yalnız istenince (kendi testleri var). */
const learnOf = (o: Partial<LearnSettings>): { learn: LearnSettings } => ({
  learn: { ...DEFAULT_SETTINGS.learn, moves: false, ...o },
});
const ids = (s: LearnScript) => s.steps.map((x) => x.id);
const cd = { cooldownMs: 2000 };
const yellowSteps = level.subtopics.find((s) => s.id === 'yellow')!.steps;

describe('learnScript', () => {
  it('seçili sarı, next: giriş + sarı + sıradaki renkler, sondan başa', () => {
    const s = learnScript(level, learnOf({ subtopic: 'yellow' }));
    expect(s.steps[0]).toMatchObject({ id: 'intro', kind: 'intro' });
    expect(ids(s).slice(1, 1 + yellowSteps.length)).toEqual(
      yellowSteps.map((x) => x.id),
    );
    expect(s.steps[1 + yellowSteps.length]!.id).toBe('green-color');
    expect(s.steps.at(-1)!.id).toBe('orange-recap');
    expect(s.loopFrom).toBe(1);
    expect(s.steps.filter((x) => x.kind === 'intro')).toHaveLength(1);
  });

  it('seçili renk, stop: yalnız o renk', () => {
    const s = learnScript(
      level,
      learnOf({ subtopic: 'yellow', onEnd: 'stop' }),
    );
    expect(ids(s)).toEqual(['intro', ...yellowSteps.map((x) => x.id)]);
  });

  it('karışık: tur sırası, soru örneğiyle, recap yok, giriş tek', () => {
    const s = learnScript(level, learnOf({}));
    const list = ids(s);
    expect(list.slice(0, 5)).toEqual([
      'intro',
      'red-apple-name',
      'red-apple-fact',
      'orange-tangerine-name',
      'orange-tangerine-fact',
    ]);
    expect(list.filter((id) => id.endsWith('-recap'))).toEqual([]);
    // D-047: karışıkta alt konu adı söylenmez
    expect(s.steps.filter((x) => x.kind === 'subject')).toEqual([]);
    expect(s.steps.filter((x) => x.kind === 'intro')).toHaveLength(1);
    // soru, ait olduğu örneğin fact'inden hemen sonra
    for (const [i, step] of s.steps.entries()) {
      if (step.kind !== 'question') continue;
      expect(s.steps[i - 1]!.kind).toBe('fact');
      expect(s.steps[i - 1]!.image).toBe(step.image);
    }
    // bütün adımlar bir kez
    expect(new Set(list).size).toBe(list.length);
  });

  it('karışıkta örneği kalmayan renk atlanır', () => {
    const short = {
      ...level,
      subtopics: [
        { id: 'a', steps: level.subtopics[0]!.steps.slice(0, 3) },
        level.subtopics[1]!,
      ],
    };
    const list = ids(learnScript(short, learnOf({})));
    expect(list.filter((id) => id.startsWith('red-'))).toHaveLength(2);
    expect(list).toContain('orange-fox-fact');
  });

  it('karışık, aynı girdi aynı çıktı (rastgelelik yok)', () => {
    expect(ids(learnScript(level, learnOf({})))).toEqual(
      ids(learnScript(level, learnOf({}))),
    );
  });
});

describe('learnPress', () => {
  const script = learnScript(level, learnOf({ subtopic: 'yellow' }));
  const qAt = script.steps.findIndex((s) => s.kind === 'question');
  const q = script.steps[qAt]!;
  if (q.kind !== 'question') throw new Error('soru yok');

  /** Soruya kadar her basışta ilerle (2 sn arayla); soru gösterildiği anı döner */
  function toQuestion(): { state: LearnState; t: number } {
    let state = INITIAL_LEARN_STATE;
    let t = 0;
    for (let i = 0; i <= qAt; i++, t += 2000) {
      state = learnPress(state, t, { kind: 'other' }, cd, script).state;
    }
    return { state, t: t - 2000 };
  }
  const press = (s: LearnState, t: number, kind: 'yes' | 'no' | 'other') =>
    learnPress(s, t, { kind }, cd, script);

  it('ilk basış giriş; sonra sırayla', () => {
    const a = press(INITIAL_LEARN_STATE, 0, 'other');
    expect(a.effect).toMatchObject({ type: 'showStep', step: { id: 'intro' } });
    const b = press(a.state, 2000, 'other');
    expect(b.effect).toMatchObject({
      type: 'showStep',
      step: { id: 'yellow-color' },
    });
  });

  it('anlatıcı konuşurken (cooldown ya da ses) basış baloncuk', () => {
    const a = press(INITIAL_LEARN_STATE, 0, 'other');
    expect(press(a.state, 1999, 'other').effect).toEqual({ type: 'bubble' });
    const long = { ...a.state, holdUntil: 5000 };
    expect(press(long, 4999, 'other').effect).toEqual({ type: 'bubble' });
    expect(press(long, 5000, 'other').effect.type).toBe('showStep');
  });

  it('evet de hayır da cevap satırı verir; sonra akış sürer', () => {
    for (const kind of ['yes', 'no'] as const) {
      const { state, t } = toQuestion();
      const r = press(state, t + 2000, kind);
      const line = (q as unknown as Record<typeof kind, unknown>)[kind];
      expect(r.effect).toEqual({ type: 'answer', which: kind, line });
      expect(r.state.question).toBeUndefined();
      // cevap satırı da bekleme süresiyle kalır
      expect(press(r.state, t + 3000, 'other').effect.type).toBe('bubble');
      expect(press(r.state, t + 4000, 'other').effect.type).toBe('showStep');
    }
  });

  it('ses bitmeden cevap sayılmaz', () => {
    const { state, t } = toQuestion();
    const speaking = { ...state, holdUntil: t + 6000 };
    const r = press(speaking, t + 3000, 'yes');
    expect(r.effect).toEqual({ type: 'bubble' });
    expect(r.state.question).toBeDefined();
    expect(press(speaking, t + 6000, 'yes').effect.type).toBe('answer');
  });

  it('other: hint 2 sn içinde en çok bir; 3. other noAnswer', () => {
    const { state, t } = toQuestion();
    const a = press(state, t + 2000, 'other');
    expect(a.effect).toEqual({ type: 'hint' });
    // 2. other geç gelirse yine hint
    const c = press(a.state, t + 4500, 'other');
    expect(c.effect).toEqual({ type: 'hint' });
    const d = press(c.state, t + 4600, 'other');
    expect(d.effect).toEqual({ type: 'noAnswer', line: script.noAnswer });
    expect(d.state.question).toBeUndefined();
  });

  it('2 sn içinde ikinci other: yalnız baloncuk', () => {
    const { state, t } = toQuestion();
    const a = press(state, t + 2000, 'other');
    const b = learnPress(
      a.state,
      t + 3000,
      { kind: 'other' },
      { cooldownMs: 0 },
      script,
    );
    expect(b.effect).toEqual({ type: 'bubble' });
    expect(b.state.question?.others).toBe(2);
  });

  it('15 sn cevapsız: noAnswer, kendiliğinden yeni adım yok', () => {
    const { state, t } = toQuestion();
    expect(learnTick(state, t + 16999, cd, script).effect).toBeNull();
    const r = learnTick(state, t + 2000 + 15000, cd, script);
    expect(r.effect).toEqual({ type: 'noAnswer', line: script.noAnswer });
    expect(r.state.index).toBe(state.index);
    expect(learnTick(r.state, t + 99000, cd, script).effect).toBeNull();
  });

  it('süre ses bitişinden sayılır', () => {
    const { state, t } = toQuestion();
    const speaking = { ...state, holdUntil: t + 8000 };
    expect(learnTick(speaking, t + 22999, cd, script).effect).toBeNull();
    expect(learnTick(speaking, t + 23000, cd, script).effect?.type).toBe(
      'noAnswer',
    );
  });

  it('soru yokken tick bir şey yapmaz', () => {
    const a = press(INITIAL_LEARN_STATE, 0, 'other');
    expect(learnTick(a.state, 99000, cd, script).effect).toBeNull();
  });

  /** `n` basış, soru açıksa evet der; cevap satırları çıktıya girmez */
  function run(s: LearnScript, n: number): LearnEffect[] {
    const out: LearnEffect[] = [];
    let state = INITIAL_LEARN_STATE;
    for (let t = 0; out.length < n; t += 2000) {
      const kind = state.question ? 'yes' : 'other';
      const r = learnPress(state, t, { kind }, cd, s);
      state = r.state;
      if (r.effect.type !== 'answer') out.push(r.effect);
    }
    return out;
  }

  it('next: bölüm sonunda sıradaki renk, sarıdan başa dönünce girişsiz', () => {
    const s = learnScript(level, learnOf({ subtopic: 'yellow' }));
    const effects = run(s, s.steps.length + 3);
    const shown = effects.flatMap((e) =>
      e.type === 'showStep' ? [e.step.id] : [],
    );
    expect(shown[yellowSteps.length]).toBe('yellow-recap');
    expect(shown[yellowSteps.length + 1]).toBe('green-color');
    expect(shown[s.steps.length]).toBe('yellow-color');
    expect(shown.filter((id) => id === 'intro')).toHaveLength(1);
  });

  it('stop: outro, sonra finished, ardından hep bubble', () => {
    const s = learnScript(
      level,
      learnOf({ subtopic: 'yellow', onEnd: 'stop' }),
    );
    const effects = run(s, s.steps.length + 4);
    const tail = effects.slice(s.steps.length);
    expect(tail.map((e) => e.type)).toEqual([
      'outro',
      'finished',
      'bubble',
      'bubble',
    ]);
    expect(effects.some((e) => e.type === 'showStep')).toBe(true);
  });

  it('outro da ses/bekleme süresiyle kalır', () => {
    const s = learnScript(
      level,
      learnOf({ subtopic: 'yellow', onEnd: 'stop' }),
    );
    let state = INITIAL_LEARN_STATE;
    let t = 0;
    let shown = 0;
    while (shown < s.steps.length) {
      const kind = state.question ? 'yes' : 'other';
      const r = learnPress(state, t, { kind }, cd, s);
      state = r.state;
      if (r.effect.type === 'showStep') shown++;
      t += 2000;
    }
    const o = learnPress(state, t, { kind: 'other' }, cd, s);
    expect(o.effect.type).toBe('outro');
    expect(
      learnPress(o.state, t + 500, { kind: 'other' }, cd, s).effect,
    ).toEqual({ type: 'bubble' });
    expect(
      learnPress(o.state, t + 2000, { kind: 'other' }, cd, s).effect,
    ).toEqual({ type: 'finished' });
  });

  it('boş betik: baloncuk', () => {
    const empty = { ...script, steps: [] };
    expect(press(INITIAL_LEARN_STATE, 0, 'yes').effect.type).toBe('showStep');
    expect(
      learnPress(INITIAL_LEARN_STATE, 0, { kind: 'yes' }, cd, empty).effect,
    ).toEqual({ type: 'bubble' });
  });

  it('saat geriye giderse (now < shownAt) bekleme sayılmaz', () => {
    const a = press(INITIAL_LEARN_STATE, 5000, 'other');
    expect(press(a.state, 100, 'other').effect.type).toBe('showStep');
  });
});

describe('keySide (D-052): fiziksel yerle klavye yarısı', () => {
  it.each([
    // sınır tuşları
    'Digit5',
    'KeyT',
    'KeyG',
    'KeyB',
    // sol kenar ve ISO ek tuş
    'Backquote',
    'IntlBackslash',
    'Tab',
    'CapsLock',
    'ShiftLeft',
    'MetaLeft',
    'AltLeft',
    'KeyA',
    'Digit1',
    'F1',
    'F5',
  ])('%s sol', (code) => {
    expect(keySide(code)).toBe('left');
  });

  it.each([
    'Digit6',
    'KeyY',
    'KeyH',
    'KeyN',
    'KeyP',
    'Backslash',
    'Enter',
    'Backspace',
    'ShiftRight',
    'AltRight',
    'ArrowUp',
    'ArrowLeft',
    'Delete',
    'Numpad0',
    'Numpad7',
    'NumpadEnter',
    'NumpadDecimal',
    'NumLock',
    'F6',
    'F12',
  ])('%s sağ', (code) => {
    expect(keySide(code)).toBe('right');
  });

  // ControlLeft: Windows'ta AltGr'li düzende (TR-Q) sağ AltGr önce bunu yollar
  it.each([
    'Space',
    'Escape',
    '',
    'Unidentified',
    'AudioVolumeUp',
    'Fn',
    'ControlLeft',
  ])('"%s" ikisi de değil', (code) => {
    expect(keySide(code)).toBeNull();
  });
});

describe('answerMode / inputKind', () => {
  it.each([
    ['shapes', false, 'shapes'],
    ['triangle', false, 'triangle'],
    ['keys', false, 'keys'],
    ['halves', false, 'halves'],
    ['shapes', true, 'shapes'],
    ['triangle', true, 'triangle'],
    ['keys', true, 'shapes'],
    ['halves', true, 'shapes'],
  ] as const)('%s, dokunmatik %s → %s', (answer, touch, mode) => {
    expect(answerMode({ answer }, touch)).toBe(mode);
  });

  const key = (code: string) => ({ source: 'key', code }) as const;
  const shape = (answer: 'yes' | 'no') =>
    ({ source: 'shape', answer }) as const;

  it.each([
    ['shapes', shape('yes'), 'yes'],
    ['shapes', shape('no'), 'no'],
    ['shapes', key('Space'), 'other'],
    ['shapes', key('KeyA'), 'other'],
    ['shapes', { source: 'other' }, 'other'],
    ['triangle', shape('yes'), 'yes'],
    ['triangle', shape('no'), 'no'],
    ['triangle', key('Enter'), 'other'],
    ['keys', key('Space'), 'yes'],
    ['keys', key('Enter'), 'no'],
    ['keys', key('NumpadEnter'), 'no'],
    ['keys', key('KeyA'), 'other'],
    ['keys', shape('yes'), 'other'],
    ['halves', key('KeyA'), 'yes'],
    ['halves', key('KeyL'), 'no'],
    ['halves', key('Enter'), 'no'],
    ['halves', key('Space'), 'other'],
    ['halves', key('Escape'), 'other'],
    ['halves', shape('yes'), 'other'],
    ['halves', { source: 'other' }, 'other'],
  ] as const)('%s + %o → %s', (mode, raw, kind) => {
    expect(inputKind(mode, raw)).toEqual({ kind });
  });
});

describe('lineClips', () => {
  const clip = learnClipPath('tr', 'colors', 2, 'red-color');
  it('yol sözleşmesi', () => {
    expect(clip).toBe('assets/audio/tr/learn/colors/age2/red-color.mp3');
  });
  it('{ad} var: ad parçası + adsız ses; ad sesi yoksa yalnız satır', () => {
    const line = { text: '{ad}, bak! Bu kırmızı.', clip };
    expect(lineClips(line, 'name.mp3')).toEqual(['name.mp3', clip]);
    expect(lineClips(line, null)).toEqual([clip]);
  });
  it('{ad} olmayan satır tek parça', () => {
    expect(lineClips({ text: 'Bu elma.', clip }, 'name.mp3')).toEqual([clip]);
  });
});

describe('preloadPlan: öğrenme modu', () => {
  const settings = {
    topics: ['colors' as const],
    mode: 'learn' as const,
    language: 'en' as const,
    ...learnOf({ subtopic: 'yellow' }),
  };

  it('oynama sırasıyla görsel ve ses; dil TR', () => {
    const plan = preloadPlan(settings);
    expect(plan.languages).toEqual(['tr']);
    expect(plan.entries).toEqual([]);
    expect(plan.audio.slice(0, 3)).toEqual([
      'assets/audio/tr/learn/colors/age2/intro.mp3',
      'assets/audio/tr/learn/colors/age2/yellow-color.mp3',
      'assets/audio/tr/learn/colors/age2/yellow-banana-name.mp3',
    ]);
    expect(plan.images[0]).toBe('assets/img/learn/palette.svg');
    expect(new Set(plan.audio).size).toBe(plan.audio.length);
    expect(new Set(plan.images).size).toBe(plan.images.length);
    expect(plan.audio).toContain(
      'assets/audio/tr/learn/colors/age2/no-answer.mp3',
    );
    expect(plan.images).toContain('assets/img/learn/answer-yes.svg');
  });

  it('serbest modlarda ses listesi boş', () => {
    expect(
      preloadPlan({ topics: ['colors'], mode: 'next', language: 'tr' }).audio,
    ).toEqual([]);
  });

  it('öğrenme konusu serbest konulardan bağımsız (D-040)', () => {
    const plan = preloadPlan({ ...settings, topics: ['animals'] });
    expect(plan).toEqual(preloadPlan(settings));
  });
});

describe('learnPreload: cevap yolları', () => {
  it('tek alt konuda klavye sorusunun dokunmatik karşılığı da yüklenir', () => {
    // kırmızının tek sorusu yarı sorusu: şekiller yalnız dokunmatik için gelir
    const script = learnScript(
      level,
      learnOf({ subtopic: 'red', onEnd: 'stop' }),
    );
    expect(
      script.steps.flatMap((s) => (s.kind === 'question' ? [s.answer] : [])),
    ).toEqual(['halves']);
    const plan = learnPreload('colors', level, script);
    expect(plan.images).toContain('assets/img/learn/answer-yes.svg');
    expect(plan.images).toContain('assets/img/learn/answer-no.svg');
    expect(plan.audio).toContain(
      learnClipPath('tr', 'colors', 2, 'instruction-shapes'),
    );
  });

  it('karışıkta bütün yolların görseli ve yönergesi yüklenir', () => {
    const plan = learnPreload('colors', level, learnScript(level, learnOf({})));
    for (const name of [
      'answer-yes',
      'answer-no',
      'answer-triangle',
      'keys-left',
      'keys-right',
      'key-space',
      'key-enter',
    ]) {
      expect(plan.images).toContain(`assets/img/learn/${name}.svg`);
    }
    for (const name of ['shapes', 'keys', 'triangle', 'halves']) {
      expect(plan.audio).toContain(
        learnClipPath('tr', 'colors', 2, `instruction-${name}`),
      );
    }
  });
});

describe('yarı sorusu: Windows AltGr (ControlLeft + AltRight)', () => {
  it('sağ AltGr evet demez, hayır der', () => {
    const script = learnScript(
      level,
      learnOf({ subtopic: 'red', onEnd: 'stop' }),
    );
    const at = script.steps.findIndex((s) => s.kind === 'question');
    let state = INITIAL_LEARN_STATE;
    for (let i = 0; i <= at; i++) {
      state = learnPress(state, i * 2000, { kind: 'other' }, cd, script).state;
    }
    const t = at * 2000 + 2000;
    const answers: LearnEffect[] = [];
    for (const code of ['ControlLeft', 'AltRight']) {
      const r = learnPress(
        state,
        t,
        inputKind('halves', { source: 'key', code }),
        cd,
        script,
      );
      state = r.state;
      if (r.effect.type === 'answer') answers.push(r.effect);
    }
    expect(answers).toMatchObject([{ which: 'no' }]);
  });

  // Tek basış iki kez sayılmaz: 3. "başka basış" erken gelmez.
  it.each([
    ['halves', 'no-answer'],
    ['letter', 'letter'],
  ])('ControlLeft açık soruda sayılmaz (%s)', (mode) => {
    const age = mode === 'letter' ? 3 : 2;
    const script = learnScript(
      getLearnLevel('colors', age)!,
      learnOf({ subtopic: 'red', onEnd: 'stop', age }),
    );
    const at = script.steps.findIndex((s) => s.kind === 'question');
    let state = INITIAL_LEARN_STATE;
    for (let i = 0; i <= at; i++) {
      state = learnPress(state, i * 2000, { kind: 'other' }, cd, script).state;
    }
    const input = inputKind(mode as 'halves' | 'letter', {
      source: 'key',
      code: 'ControlLeft',
      key: 'Control',
    });
    for (let i = 1; i <= 4; i++) {
      const r = learnPress(state, at * 2000 + i * 3000, input, cd, script);
      expect(r.effect).toEqual({ type: 'bubble' });
      expect(r.state).toBe(state);
    }
  });

  it('ControlLeft açık hareket adımında da sayılmaz', () => {
    const control = { source: 'key', code: 'ControlLeft' } as const;
    expect(moveInputKind('up', control)).toEqual({ kind: 'ignored' });
    const script = learnScript(level, learnOf({ moves: true }));
    let state: LearnState = {
      ...INITIAL_LEARN_STATE,
      index: 1,
      shownAt: 0,
      move: { others: 2, key: 'up', done: script.moves[0]!.done },
    };
    state = learnPress(
      state,
      5000,
      moveInputKind('up', control),
      cd,
      script,
    ).state;
    expect(state.move?.others).toBe(2);
  });
});

describe('harf sorusu (F8-B)', () => {
  const three = getLearnLevel('colors', 3)!;
  const script = learnScript(
    three,
    learnOf({ subtopic: 'red', onEnd: 'stop', age: 3 }),
  );
  const at = script.steps.findIndex((s) => s.kind === 'question');
  const question = script.steps[at]!;
  if (question.kind !== 'question' || question.answer !== 'letter') {
    throw new Error('harf sorusu yok');
  }
  const open = () => {
    let state = INITIAL_LEARN_STATE;
    for (let i = 0; i <= at; i++) {
      state = learnPress(state, i * 2000, { kind: 'other' }, cd, script).state;
    }
    return state;
  };
  const t = at * 2000 + 2000;
  const key = (k: string, code = '') =>
    inputKind('letter', { source: 'key', code, key: k }, question.letter);

  it('dokunmatikte iki harf, masaüstünde tuş', () => {
    expect(answerMode(question, false)).toBe('letter');
    expect(answerMode(question, true)).toBe('letterTouch');
  });

  it('doğru tuş karşılık satırını getirir; ABD klavyesinde Ç için C de', () => {
    for (const k of ['ç', 'Ç', 'c', 'C']) {
      expect(key(k), k).toEqual({ kind: 'yes' });
    }
    const r = learnPress(open(), t, key('c', 'KeyC'), cd, script);
    expect(r.effect).toEqual({
      type: 'answer',
      which: 'yes',
      line: question.yes,
    });
  });

  it('başka tuş yalnız ipucu; üçüncüde "Hadi devam edelim."', () => {
    expect(key('m', 'KeyM')).toEqual({ kind: 'other' });
    let r = learnPress(open(), t, key('m'), cd, script);
    expect(r.effect).toEqual({ type: 'hint' });
    r = learnPress(r.state, t + 100, key(' ', 'Space'), cd, script);
    expect(r.effect).toEqual({ type: 'bubble' });
    r = learnPress(r.state, t + 200, key('Enter', 'Enter'), cd, script);
    expect(r.effect).toEqual({ type: 'noAnswer', line: script.noAnswer });
  });

  it('dokunmatikte öbür harf ve tuş "hayır" üretmez', () => {
    expect(
      inputKind('letterTouch', { source: 'shape', answer: 'yes' }),
    ).toEqual({ kind: 'yes' });
    const no = inputKind('letterTouch', { source: 'shape', answer: 'no' });
    expect(learnPress(open(), t, no, cd, script).effect).toEqual({
      type: 'hint',
    });
  });

  it('ses yolları: sorular 3 yaş, kalanlar 2 yaş; yönerge yalnız dokunmatik', () => {
    const { audio, images } = learnPreload('colors', three, script);
    for (const id of ['red-letter', 'red-letter-yes']) {
      expect(audio).toContain(learnClipPath('tr', 'colors', 3, id));
    }
    expect(audio).toContain(
      learnClipPath('tr', 'colors', 3, 'instruction-letter-touch'),
    );
    for (const id of ['intro', 'red-color', 'red-recap', 'no-answer']) {
      expect(audio).toContain(learnClipPath('tr', 'colors', 2, id));
    }
    expect(audio.filter((a) => a.includes('/age3/'))).toHaveLength(3);
    expect(images).not.toContain(null);
  });

  it('önyüklemede yalnız seçili okunuş (D-058)', () => {
    const clips = (letterSound: 'name' | 'sound') =>
      learnPreload(
        'colors',
        three,
        learnScript(
          three,
          learnOf({ subtopic: 'red', onEnd: 'stop', age: 3, letterSound }),
        ),
      ).audio.filter((a) => a.includes('/age3/'));
    const path = (id: string) => learnClipPath('tr', 'colors', 3, id);
    expect(clips('name').sort()).toEqual(
      ['instruction-letter-touch', 'red-letter', 'red-letter-yes']
        .map(path)
        .sort(),
    );
    // yönergede harf yok: tek dosya
    expect(clips('sound').sort()).toEqual(
      ['instruction-letter-touch', 'red-letter-sound', 'red-letter-yes-sound']
        .map(path)
        .sort(),
    );
  });

  it('karışıkta soru, kendi örneğinin ardından gelir', () => {
    const mixed = learnScript(three, learnOf({ age: 3 }));
    const list = ids(mixed);
    expect(list[list.indexOf('red-letter') - 1]).toBe('red-strawberry-fact');
  });
});

describe('learnPress: kenar durumlar (F6-B incelemesi)', () => {
  const only = (onEnd: 'next' | 'stop'): LearnScript => ({
    ...learnScript(level, learnOf({ onEnd })),
    steps: [learnScript(level, learnOf({})).steps[0]!],
  });

  it('next, yalnız giriş adımı: ikinci basış çökmez, baloncuk', () => {
    const script = only('next');
    const a = learnPress(INITIAL_LEARN_STATE, 0, { kind: 'other' }, cd, script);
    expect(a.effect.type).toBe('showStep');
    const b = learnPress(a.state, 5000, { kind: 'other' }, cd, script);
    expect(b.effect.type).toBe('bubble');
  });

  it('stop, yalnız giriş adımı: outro', () => {
    const script = only('stop');
    const a = learnPress(INITIAL_LEARN_STATE, 0, { kind: 'other' }, cd, script);
    const b = learnPress(a.state, 5000, { kind: 'other' }, cd, script);
    expect(b.effect.type).toBe('outro');
  });

  it('cooldown üst sınırı settings ile aynı: aşırı değer 3 sn sayılır', () => {
    expect(MAX_COOLDOWN_MS).toBe(3000);
    const script = learnScript(level, learnOf({}));
    const a = learnPress(INITIAL_LEARN_STATE, 0, { kind: 'other' }, cd, script);
    const huge = { cooldownMs: 10_000_000 };
    const held = learnPress(
      a.state,
      MAX_COOLDOWN_MS - 1,
      { kind: 'other' },
      huge,
      script,
    );
    expect(held.effect.type).toBe('bubble');
    const next = learnPress(
      a.state,
      MAX_COOLDOWN_MS,
      { kind: 'other' },
      huge,
      script,
    );
    expect(next.effect.type).toBe('showStep');
  });
});

/** Sahte seviye (content/ değil): grup alt konusu, sayım, doğal ses (D-044, D-045). */
const text = (id: string) => ({ id, text: id });
const fixture: LearnLevel = {
  topic: 'animals',
  age: 2,
  lang: 'tr',
  intro: { ...text('intro'), image: 'i.svg' },
  instructionShapes: text('is'),
  instructionKeys: text('ik'),
  instructionTriangle: text('it'),
  instructionHalves: text('ih'),
  noAnswer: text('na'),
  outro: { ...text('outro'), image: 'o.svg' },
  subtopics: [
    {
      id: 'farm',
      label: 'Çiftlik hayvanları',
      steps: [
        { ...text('farm-s'), kind: 'subject', image: 'f.svg' },
        {
          ...text('cow-name'),
          kind: 'name',
          image: 'cow.svg',
          item: 'cow',
          sound: true,
        },
        { ...text('cow-fact'), kind: 'fact', image: 'cow.svg', count: 3 },
        { ...text('farm-r'), kind: 'recap', image: 'f.svg' },
      ],
    },
    {
      id: 'pets',
      steps: [
        { ...text('pets-s'), kind: 'subject', image: 'p.svg' },
        { ...text('cat-name'), kind: 'name', image: 'cat.svg' },
        { ...text('cat-fact'), kind: 'fact', image: 'cat.svg' },
        { ...text('pets-r'), kind: 'recap', image: 'p.svg' },
      ],
    },
  ],
};

describe('learnScript: grup alt konusu (fixture)', () => {
  it('grup id ile seçilir; stop yalnız o grup', () => {
    const s = learnScript(
      fixture,
      learnOf({ subtopic: 'farm', onEnd: 'stop' }),
    );
    expect(ids(s)).toEqual([
      'intro',
      'farm-s',
      'cow-name',
      'cow-fact',
      'farm-r',
    ]);
  });

  it('next: sıradaki grup, sondan başa', () => {
    const s = learnScript(fixture, learnOf({ subtopic: 'pets' }));
    expect(ids(s).slice(1)).toEqual([
      'pets-s',
      'cat-name',
      'cat-fact',
      'pets-r',
      'farm-s',
      'cow-name',
      'cow-fact',
      'farm-r',
    ]);
  });

  it('karışık sıra yeni alanlardan etkilenmez', () => {
    expect(ids(learnScript(fixture, learnOf({}))).slice(1)).toEqual([
      'cow-name',
      'cow-fact',
      'cat-name',
      'cat-fact',
    ]);
  });

  it('count ve sound adıma taşınır', () => {
    const s = learnScript(fixture, learnOf({ subtopic: 'farm' }));
    expect(s.steps.find((x) => x.id === 'cow-fact')).toMatchObject({
      count: 3,
    });
    expect(s.steps.find((x) => x.id === 'cow-name')).toMatchObject({
      sound: true,
      item: 'cow',
    });
  });
});

describe('stepSound', () => {
  it('sound adımında öğenin doğal sesi; yoksa ya da sound yoksa null', () => {
    expect(stepSound('animals', { sound: true, item: 'cow' })).toBe(
      'assets/sfx/animals/cow.mp3',
    );
    expect(stepSound('animals', { item: 'cow' })).toBeNull();
    expect(stepSound('animals', { sound: true, item: 'nope' })).toBeNull();
    expect(stepSound('colors', { sound: true, item: 'red' })).toBeNull();
  });
});

describe('learnScript: grup tanıtımında öğeler bir arada (D-047)', () => {
  const subjects = (topic: 'animals' | 'colors' | 'numbers') => {
    const l = getLearnLevel(topic, 2)!;
    const sub = l.subtopics[0]!;
    return learnScript(l, learnOf({ subtopic: sub.id })).steps.filter(
      (x) => x.kind === 'subject',
    );
  };

  it('grup: subject adımı grubun örnek görsellerini taşır', () => {
    expect(subjects('animals')[0]!.group).toEqual(
      ['sheep', 'chicken', 'cow', 'horse', 'duck', 'pig'].map(
        (id) => `assets/img/animals/${id}.svg`,
      ),
    );
  });

  it('renk ve sayı subject adımları değişmez', () => {
    for (const topic of ['colors', 'numbers'] as const) {
      expect(subjects(topic).filter((x) => x.group)).toEqual([]);
    }
  });
});

describe('hareket adımları (F8-D, D-048)', () => {
  const on = (o: Partial<LearnSettings> = {}) =>
    learnScript(level, learnOf({ moves: true, ...o }));
  const off = (o: Partial<LearnSettings> = {}) =>
    learnScript(level, learnOf(o));
  const colorMoves = level.subtopics.map((s) => MOVES.topics.colors[s.id]!);
  const moveIds = colorMoves.map((m) => m.request.id);
  const withoutMoves = (s: LearnScript) =>
    s.steps.filter((x) => x.kind !== 'move').map((x) => x.id);

  it('tür → tuş tablosu (D-064)', () => {
    expect(MOVE_KEYS).toEqual({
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
    });
  });

  const cases = Object.entries(LEARN).flatMap(([topic, levels]) =>
    levels!.map((l) => [topic as LearnTopicId, l.age, l] as const),
  );

  it('beş konu, iki yaş: eşleme bütün seviyelerde var', () => {
    expect(cases.map(([topic, age]) => `${topic}-${age}`)).toEqual([
      'animals-2',
      'animals-3',
      'colors-2',
      'colors-3',
      'vehicles-2',
      'vehicles-3',
      'numbers-2',
      'numbers-3',
      'letters-3',
    ]);
  });

  it.each(cases)('%s yaş %i: her bölümün kendi hareketi', (topic, _, l) => {
    for (const sub of l.subtopics) {
      const s = learnScript(
        l,
        learnOf({ moves: true, subtopic: sub.id, onEnd: 'stop' }),
      );
      const move = MOVES.topics[topic][sub.id]!;
      expect(s.steps.at(-1), sub.id).toMatchObject({
        kind: 'move',
        id: move.request.id,
        image: move.image,
        key: MOVE_KEYS[move.type],
        done: { id: move.done.id },
      });
    }
  });

  it('taşıtta yalnız taşıt hareketi: alt konu, karışık, başa sarma', () => {
    const vehicles = getLearnLevel('vehicles', 2)!;
    const own = Object.values(MOVES.topics.vehicles).map((m) => m.request.id);
    for (const subtopic of [null, 'sea']) {
      const s = learnScript(vehicles, learnOf({ moves: true, subtopic }));
      const seen: string[] = [];
      let state = INITIAL_LEARN_STATE;
      for (let t = 0; seen.length < 12; t += 2000) {
        const kind = state.question ? 'yes' : state.move ? 'done' : 'other';
        const r = learnPress(state, t, { kind }, cd, s);
        state = r.state;
        if (r.effect.type === 'showStep' && r.effect.step.kind === 'move') {
          seen.push(r.effect.step.id);
        }
      }
      expect(own).toEqual(expect.arrayContaining(seen));
    }
  });

  it('alt konu: özetten hemen sonra bir hareket, sırayla', () => {
    const s = on({ subtopic: 'yellow' });
    const after = s.steps.flatMap((x, i) =>
      x.kind === 'recap' ? [s.steps[i + 1]!] : [],
    );
    const at = level.subtopics.findIndex((x) => x.id === 'yellow');
    expect(after.map((x) => x.id)).toEqual([
      ...moveIds.slice(at),
      ...moveIds.slice(0, at),
    ]);
    expect(s.steps.filter((x) => x.kind === 'move')).toHaveLength(
      level.subtopics.length,
    );
  });

  it('karışık: her turun sonunda bir hareket', () => {
    const s = on();
    const rounds = s.steps.filter((x) => x.kind === 'move').length;
    expect(rounds).toBe(5);
    // ilk tur: her alt konudan bir örnek (+ sorusu), sonra hareket
    const first = s.steps.findIndex((x) => x.kind === 'move');
    expect(
      s.steps.slice(0, first).filter((x) => x.kind === 'name'),
    ).toHaveLength(level.subtopics.length);
    expect(s.steps.at(-1)!.kind).toBe('move');
  });

  it('kapalıyken sıra birebir aynı, hareket yok', () => {
    for (const o of [
      {},
      { subtopic: 'yellow' },
      { subtopic: 'yellow', onEnd: 'stop' as const },
    ]) {
      expect(withoutMoves(on(o))).toEqual(ids(off(o)));
      expect(off(o).steps.some((x) => x.kind === 'move')).toBe(false);
      expect(off(o).moves).toEqual([]);
    }
  });

  /** İlk harekete kadar 2 sn arayla ilerler */
  function toMove(s: LearnScript, from = INITIAL_LEARN_STATE, start = 0) {
    let state = from;
    let t = start;
    for (;;) {
      const kind = state.question ? 'yes' : 'other';
      const r = learnPress(state, t, { kind }, cd, s);
      state = r.state;
      if (r.effect.type === 'showStep' && r.effect.step.kind === 'move') {
        return { state, t, step: r.effect.step };
      }
      t += 2000;
    }
  }
  const script = on({ subtopic: 'yellow' });
  const press = (s: LearnState, t: number, kind: 'done' | 'other') =>
    learnPress(s, t, { kind }, cd, script);
  const yellow = MOVES.topics.colors['yellow']!;

  it('doğru ok: kapanış satırı; kendiliğinden ilerlemez, sonraki basış sürdürür', () => {
    const { state, t, step } = toMove(script);
    expect(step.id).toBe(yellow.request.id);
    const r = press(state, t + 2000, 'done');
    expect(r.effect).toMatchObject({
      type: 'moved',
      line: { id: yellow.done.id },
    });
    expect(learnTick(r.state, t + 99000, cd, script).effect).toBeNull();
    expect(press(r.state, t + 3000, 'other').effect.type).toBe('bubble');
    expect(press(r.state, t + 4000, 'other').effect).toMatchObject({
      type: 'showStep',
      step: { id: 'green-color' },
    });
  });

  it('ses sürerken basış sayılmaz', () => {
    const { state, t } = toMove(script);
    const speaking = { ...state, holdUntil: t + 6000 };
    for (const kind of ['done', 'other', 'other', 'other'] as const) {
      expect(press(speaking, t + 3000, kind).effect).toEqual({
        type: 'bubble',
      });
    }
    expect(press(speaking, t + 6000, 'done').effect.type).toBe('moved');
  });

  it('3. başka basış: yorum yok, yalnız sıradaki adım', () => {
    let { state, t } = toMove(script);
    for (let i = 0; i < 2; i++) {
      t += 2000;
      const r = press(state, t, 'other');
      expect(r.effect).toEqual({ type: 'bubble' });
      state = r.state;
    }
    const r = press(state, t + 100, 'other');
    expect(r.effect).toMatchObject({
      type: 'showStep',
      step: { id: 'green-color' },
    });
  });

  it('15 sn (ses bitiminden): tek adım ilerler', () => {
    const { state, t } = toMove(script);
    const speaking = { ...state, holdUntil: t + 8000 };
    expect(learnTick(speaking, t + 22999, cd, script).effect).toBeNull();
    const r = learnTick(speaking, t + 23000, cd, script);
    expect(r.effect).toMatchObject({
      type: 'showStep',
      step: { id: 'green-color' },
    });
    expect(learnTick(r.state, t + 99000, cd, script).effect).toBeNull();
  });

  it('hareketler başa sarınca da sırayla döner', () => {
    const s = on();
    let state = INITIAL_LEARN_STATE;
    let t = 0;
    const seen: string[] = [];
    while (seen.length < 9) {
      const found = toMove(s, state, t);
      seen.push(found.step.id);
      state = found.state;
      t = found.t + 2000;
      const r = learnPress(state, t, { kind: 'done' }, cd, s);
      state = r.state;
      t += 2000;
    }
    expect(seen).toEqual(seen.map((_, i) => moveIds[i % moveIds.length]));
  });

  it('oyun bitsin: son hareketten sonra kapanış (süreyle de)', () => {
    const s = on({ subtopic: 'yellow', onEnd: 'stop' });
    expect(s.steps.at(-1)!.kind).toBe('move');
    const { state, t } = toMove(s);
    const r = learnTick(state, t + 17000, cd, s);
    expect(r.effect).toMatchObject({ type: 'outro', step: { id: 'outro' } });
    expect(learnTick(r.state, t + 99000, cd, s).effect).toBeNull();
    const done = learnPress(state, t + 2000, { kind: 'done' }, cd, s);
    expect(
      learnPress(done.state, t + 4000, { kind: 'other' }, cd, s).effect.type,
    ).toBe('outro');
  });

  const key = (code: string) => ({ source: 'key', code }) as const;
  it.each([
    ['up', key('ArrowUp'), 'done'],
    ['up', key('ArrowDown'), 'other'],
    ['down', key('ArrowDown'), 'done'],
    ['down', key('ArrowUp'), 'other'],
    ['up', key('Space'), 'other'],
    ['down', key('Space'), 'other'],
    ['space', key('Space'), 'done'],
    ['space', key('ArrowUp'), 'other'],
    ['space', key('ArrowDown'), 'other'],
    ['space', key('Enter'), 'other'],
    ['space', key('ControlLeft'), 'ignored'],
    ['up', { source: 'button' }, 'done'],
    ['down', { source: 'button' }, 'done'],
    ['space', { source: 'button' }, 'done'],
    ['space', { source: 'other' }, 'other'],
  ] as const)('moveInputKind %s + %o → %s', (k, raw, kind) => {
    expect(moveInputKind(k, raw)).toEqual({ kind });
  });

  it('Boşluk hareketi: kapanıştan sonraki Boşluk tek adım ilerletir', () => {
    const { state, t, step } = toMove(script);
    expect(step).toMatchObject({ key: 'space' });
    const done = press(state, t + 2000, 'done');
    expect(done.effect).toMatchObject({ type: 'moved' });
    const next = press(done.state, t + 4000, 'other');
    expect(next.effect).toMatchObject({
      type: 'showStep',
      step: { id: 'green-color' },
    });
    expect(press(next.state, t + 4100, 'other').effect.type).toBe('bubble');
  });

  const clip = (id: string) => `assets/audio/tr/learn/moves/${id}.mp3`;
  const movesOf = (list: string[]) => list.filter((p) => p.includes('/moves/'));
  const clipsOf = (moves: typeof colorMoves, instructions: readonly string[]) =>
    [...moves.flatMap((m) => [m.request.id, m.done.id]), ...instructions]
      .map(clip)
      .sort();
  const ALL = [
    'instruction-up',
    'instruction-down',
    'instruction-touch',
    'instruction-space',
    'instruction-circle',
  ];

  it('önyükleme next: yalnız konunun hareketleri, yönergeler, görseller', () => {
    for (const o of [{}, { subtopic: 'yellow' }]) {
      const plan = learnPreload('colors', level, on(o));
      expect(movesOf(plan.audio).sort()).toEqual(clipsOf(colorMoves, ALL));
      for (const m of colorMoves) expect(plan.images).toContain(m.image);
      for (const image of ['key-up', 'key-down', 'key-space', 'answer-yes']) {
        expect(plan.images).toContain(`assets/img/learn/${image}.svg`);
      }
    }
  });

  it('önyükleme stop: yalnız gelecek hareket ve onun yönergeleri', () => {
    const only = (subtopic: string) =>
      movesOf(
        learnPreload('colors', level, on({ subtopic, onEnd: 'stop' })).audio,
      ).sort();
    expect(only('yellow')).toEqual(
      clipsOf(
        [MOVES.topics.colors['yellow']!],
        ['instruction-space', 'instruction-circle'],
      ),
    );
    expect(only('pink')).toEqual(
      clipsOf(
        [MOVES.topics.colors['pink']!],
        ['instruction-down', 'instruction-touch'],
      ),
    );
  });

  it('önyükleme karışık stop: yalnız oynanacak turların hareketleri', () => {
    const s = on({ onEnd: 'stop' });
    const rounds = s.steps.filter((x) => x.kind === 'move').length;
    const ids = movesOf(learnPreload('colors', level, s).audio);
    expect(ids.filter((p) => p.endsWith('-done.mp3'))).toHaveLength(rounds);
  });

  it('önyükleme kapalı: hiçbiri', () => {
    const none = learnPreload('colors', level, off());
    expect(movesOf(none.audio)).toEqual([]);
    expect(none.images.filter((p) => /key-(up|down)/.test(p))).toEqual([]);
  });

  it('ayar: eksik ya da bozuk değer açık; false saklanır', () => {
    for (const moves of [undefined, 'no', 0, null]) {
      expect(normalizeSettings({ learn: { moves } }).learn.moves).toBe(true);
    }
    expect(normalizeSettings({ learn: { moves: false } }).learn.moves).toBe(
      false,
    );
  });
});

describe('Harfler konusu (F8-C)', () => {
  const letters = getLearnLevel('letters', 3)!;
  const subs = letters.subtopics;
  const stepsOf = (id: string) => subs.find((s) => s.id === id)!.steps;

  it('seçilen harften başlar, sıradakine geçer, sondan başa döner', () => {
    const s = learnScript(letters, learnOf({ subtopic: 't' }));
    const order = s.steps.flatMap((x) => (x.kind === 'subject' ? [x.id] : []));
    expect(order.slice(0, 2)).toEqual(['t-subject', 's-subject']);
    expect(order[2]).toBe('a-subject');
    expect(order).toHaveLength(subs.length);
    // Örnekler toplu gösterilmez
    expect(s.steps.some((x) => x.group)).toBe(false);
  });

  it('karışıkta tanıtım ve özet yok; her soru kendi örneğinden sonra', () => {
    const s = learnScript(letters, learnOf({}));
    expect(
      s.steps.filter((x) => x.kind === 'subject' || x.kind === 'recap'),
    ).toEqual([]);
    for (const [i, step] of s.steps.entries()) {
      if (step.kind === 'question') {
        expect(s.steps[i - 1]!.image, step.id).toBe(step.image);
      }
    }
  });

  it('ad yazılıysa ilk harf bölümünde iki kendi adı sorusu', () => {
    const s = learnScript(
      letters,
      learnOf({ subtopic: 'a', onEnd: 'stop' }),
      'K',
    );
    expect(s.steps.filter((x) => x.own)).toHaveLength(2);
  });

  it('hazır ses kaynağından, seçili okunuşla çalınır', () => {
    const [name] = stepsOf('b').filter((x) => x.id === 'b-balina-name');
    const question = stepsOf('b').find((x) => x.kind === 'question')!;
    const path = 'assets/audio/tr/learn';
    for (const letterSound of ['name', 'sound'] as const) {
      const tail = letterSound === 'sound' ? '-sound' : '';
      expect(lineClipPath('letters', letters, name!, letterSound)).toBe(
        `${path}/colors/age2/blue-whale-name.mp3`,
      );
      expect(lineClipPath('letters', letters, question, letterSound)).toBe(
        `${path}/animals/age3/water-letter${tail}.mp3`,
      );
      expect(
        lineClipPath('letters', letters, stepsOf('b')[0]!, letterSound),
      ).toBe(`${path}/letters/age3/b-subject${tail}.mp3`);
    }
  });

  it('önyükleme: görselsiz adım liste bozmaz; yönerge ve cevap hazır sesten', () => {
    const settings = learnOf({ subtopic: 'b', onEnd: 'stop' });
    const p = learnPreload('letters', letters, learnScript(letters, settings));
    expect(p.images.every(Boolean)).toBe(true);
    expect(p.images).toContain('assets/img/animals/whale.svg');
    expect(p.audio).toEqual(
      expect.arrayContaining(
        [
          'letters/age3/intro',
          'colors/age3/instruction-letter-touch',
          'colors/age2/no-answer',
          'colors/age2/outro',
        ].map((x) => `assets/audio/tr/learn/${x}.mp3`),
      ),
    );
  });

  it('2 yaş ayarından Harflere geçiş: yaş 3, alt konu karışık', () => {
    const next = normalizeSettings({
      learn: { topic: 'letters', age: 2, subtopic: 'red' },
    });
    expect(next.learn).toMatchObject({
      topic: 'letters',
      age: 3,
      subtopic: null,
    });
    // Başka konuya dönünce yaş 3'te kalır
    expect(
      normalizeSettings({ learn: { topic: 'colors', age: 3 } }).learn.age,
    ).toBe(3);
  });
});

import { describe, expect, it } from 'vitest';
import { getLearnLevel } from '../content/learn';
import type { LearnLevel } from '../content/learn';
import {
  INITIAL_LEARN_STATE,
  answerMode,
  inputKind,
  keySide,
  learnPreload,
  learnClipPath,
  learnPress,
  learnScript,
  learnTick,
  lineClips,
  stepSound,
} from './learn';
import type { LearnEffect, LearnScript, LearnState } from './learn';
import { DEFAULT_SETTINGS, MAX_COOLDOWN_MS, preloadPlan } from './settings';
import type { LearnSettings } from './settings';

const level = getLearnLevel('colors', 2)!;
const learnOf = (o: Partial<LearnSettings>): { learn: LearnSettings } => ({
  learn: { ...DEFAULT_SETTINGS.learn, ...o },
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
      expect(r.effect).toEqual({ type: 'answer', which: kind, line: q[kind] });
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
    'ControlLeft',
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

  it.each(['Space', 'Escape', '', 'Unidentified', 'AudioVolumeUp', 'Fn'])(
    '"%s" ikisi de değil',
    (code) => {
      expect(keySide(code)).toBeNull();
    },
  );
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
  it('yeni görseller ve yönergeler; dokunmatik karşılıkları da yüklenir', () => {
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

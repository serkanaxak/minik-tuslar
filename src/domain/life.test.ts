import { describe, expect, it } from 'vitest';
import { BEAR_FACES, LIFE } from '../content/life';
import type { LifeCatalog, LifeChapter } from '../content/life';
import { INITIAL_LEARN_STATE, learnPress, learnTick, moveImage } from './learn';
import type { LearnScript, LearnState } from './learn';
import {
  lifeChoices,
  lifeHeadings,
  lifePreload,
  lifeScript,
  readyTree,
} from './life';
import {
  DEFAULT_SETTINGS,
  gameModes,
  normalizeSettings,
  preloadPlan,
} from './settings';
import type { LifeSelection, ProfileSettings } from './settings';

const dir = 'assets/audio/tr/learn/life/age2';
const all: LifeSelection = { topic: null, branch: null, heading: null };

/** Her bölüm: açılış, soru, kapanış; istenirse hareket */
function chapter(
  id: string,
  answer: 'halves' | 'shapes',
  move: boolean,
): LifeChapter {
  return {
    steps: [
      {
        id: `${id}-open`,
        kind: 'story',
        text: '{ad}, bak!',
        face: 'normal',
        image: `assets/img/life/${id}.svg`,
      },
      {
        id: `${id}-question`,
        kind: 'question',
        answer,
        text: 'Sever misin?',
        face: 'normal',
        yes: { id: `${id}-yes`, text: 'Ne güzel!' },
        no: { id: `${id}-no`, text: 'Olsun.' },
      },
      { id: `${id}-end`, kind: 'story', text: 'Ayıcık mutlu.', face: 'normal' },
    ],
    ...(move
      ? {
          move: {
            type: 'mime' as const,
            face: 'normal' as const,
            request: { id: `${id}-request`, text: 'Hadi sen de yap!' },
            done: { id: `${id}-done`, text: 'Harika!' },
          },
        }
      : {}),
  };
}

const node = (id: string) => ({ id, label: id });
/** `soft` ve `quiet` hazır değil; `quiet` dalında ve `play`de hiç hazır yok */
const catalog: LifeCatalog = {
  common: LIFE.common,
  tree: {
    topics: [
      {
        ...node('eating'),
        branches: [
          {
            ...node('chewing'),
            headings: [node('bite'), node('soft'), node('slow')],
          },
          { ...node('water'), headings: [node('glass')] },
        ],
      },
      {
        ...node('sleep'),
        branches: [{ ...node('bedtime'), headings: [node('yawn')] }],
      },
      {
        ...node('play'),
        branches: [{ ...node('quiet'), headings: [node('book')] }],
      },
    ],
  },
  chapters: {
    bite: chapter('bite', 'halves', true),
    slow: chapter('slow', 'shapes', false),
    glass: chapter('glass', 'halves', true),
    yawn: chapter('yawn', 'halves', true),
  },
};

const ready = readyTree(catalog);
const headingIds = (selection: Partial<LifeSelection>) =>
  lifeHeadings(ready, { ...all, ...selection }).map((h) => h.id);
const settingsOf = (
  selection: Partial<LifeSelection>,
  learn: Partial<ProfileSettings['learn']> = {},
): ProfileSettings => ({
  ...DEFAULT_SETTINGS,
  mode: 'life',
  life: { ...all, ...selection },
  learn: { ...DEFAULT_SETTINGS.learn, ...learn },
});
const scriptOf = (
  selection: Partial<LifeSelection>,
  learn: Partial<ProfileSettings['learn']> = {},
) => lifeScript(catalog, settingsOf(selection, learn));
const ids = (s: LearnScript) => s.steps.map((x) => x.id);

/** `count` kez ilerler; açık soru ve hareket cevapsız bırakılır */
function walk(script: LearnScript, count: number): string[] {
  const cd = { cooldownMs: 0 };
  let state: LearnState = INITIAL_LEARN_STATE;
  let now = 0;
  const shown: string[] = [];
  while (shown.length < count) {
    now += 100_000;
    let r =
      state.question || state.move
        ? learnTick(state, now, cd, script)
        : learnPress(state, now, { kind: 'other' }, cd, script);
    // Cevapsız soru adımı ilerletmez: sıradaki basışla geçilir
    if (r.effect?.type === 'noAnswer') {
      state = r.state;
      now += 100_000;
      r = learnPress(state, now, { kind: 'other' }, cd, script);
    }
    state = r.state;
    if (r.effect?.type === 'showStep') shown.push(r.effect.step.id);
    else if (r.effect?.type === 'outro') shown.push(r.effect.step.id);
    else break;
  }
  return shown;
}

describe('readyTree: yalnız hazır olanlar', () => {
  it('dosyası olmayan başlık, boş dal ve konu listede yok', () => {
    expect(ready.map((t) => t.id)).toEqual(['eating', 'sleep']);
    expect(ready[0]!.branches.map((b) => b.id)).toEqual(['chewing', 'water']);
    expect(ready[0]!.branches[0]!.headings.map((h) => h.id)).toEqual([
      'bite',
      'slow',
    ]);
  });

  it('hazır bölüm yoksa boş', () => {
    expect(readyTree({ ...catalog, chapters: {} })).toEqual([]);
  });
});

describe('lifeHeadings: seçim → oynanacak başlıklar (D-079)', () => {
  it('seçim yok, konu, dal, başlık', () => {
    expect(headingIds({})).toEqual(['bite', 'slow', 'glass', 'yawn']);
    expect(headingIds({ topic: 'eating' })).toEqual(['bite', 'slow', 'glass']);
    expect(headingIds({ topic: 'eating', branch: 'chewing' })).toEqual([
      'bite',
      'slow',
    ]);
    expect(
      headingIds({ topic: 'eating', branch: 'chewing', heading: 'slow' }),
    ).toEqual(['slow']);
  });
});

describe('ayarda görünen seçenekler (F10-C)', () => {
  const shown = (selection: Partial<LifeSelection>) =>
    Object.values(lifeChoices(ready, { ...all, ...selection })).map((nodes) =>
      nodes.map((n) => n.id),
    );

  it('mod yalnız hazır başlık varken seçenekte', () => {
    expect(gameModes(ready)).toContain('life');
    expect(gameModes(readyTree({ ...catalog, chapters: {} }))).toEqual([
      'next',
      'letter',
      'levels',
      'learn',
    ]);
  });

  it('üst basamak seçilince alttaki açılır; hazır olmayan görünmez', () => {
    const topics = ['eating', 'sleep'];
    const branches = ['chewing', 'water'];
    expect(shown({})).toEqual([topics, [], []]);
    expect(shown({ topic: 'eating' })).toEqual([topics, branches, []]);
    expect(shown({ topic: 'eating', branch: 'chewing' })).toEqual([
      topics,
      branches,
      ['bite', 'slow'],
    ]);
  });
});

describe('lifeScript', () => {
  it('giriş bir kez; bölüm adımları sırayla, hareket bölümün sonunda', () => {
    const s = scriptOf({ topic: 'eating', branch: 'chewing' });
    expect(ids(s)).toEqual([
      'intro',
      'bite-open',
      'bite-question',
      'bite-end',
      'bite-request',
      'slow-open',
      'slow-question',
      'slow-end',
    ]);
    expect(s.loopFrom).toBe(1);
    expect(s.steps[4]).toMatchObject({
      kind: 'move',
      moveType: 'mime',
      key: 'space',
      face: 'normal',
      path: `${dir}/bite-request.mp3`,
      done: { path: `${dir}/bite-done.mp3` },
      instructions: {
        key: {
          path: 'assets/audio/tr/learn/moves/instruction-space.mp3',
        },
        touch: {
          path: 'assets/audio/tr/learn/moves/instruction-circle.mp3',
        },
      },
    });
  });

  it('bütün satırların yolu hazır: yeni kayıt ya da renklerin sesi', () => {
    const s = scriptOf({});
    expect(s.steps[0]).toMatchObject({ path: `${dir}/intro.mp3` });
    expect(s.steps[2]).toMatchObject({
      path: `${dir}/bite-question.mp3`,
      yes: { path: `${dir}/bite-yes.mp3` },
      no: { path: `${dir}/bite-no.mp3` },
    });
    const colors = 'assets/audio/tr/learn/colors/age2';
    expect(s.outro).toMatchObject({ path: `${colors}/outro.mp3` });
    expect(s.noAnswer).toMatchObject({ path: `${colors}/no-answer.mp3` });
    expect(s.instructions.halves).toMatchObject({
      path: `${colors}/instruction-halves.mp3`,
    });
  });

  it('"sıradaki": havuzun içinde başa sarar, hareket kendi bölümünde', () => {
    const s = scriptOf({ topic: 'eating', branch: 'chewing' });
    const first = walk(s, s.steps.length);
    expect(first).toEqual(ids(s));
    const twice = walk(s, s.steps.length * 2 - 1);
    expect(twice.slice(s.steps.length)).toEqual(ids(s).slice(1));
  });

  it('çok hareketli havuz: her hareket kendi bölümünün sonunda, başa sarınca da', () => {
    const s = scriptOf({});
    const round = [
      ...['bite-open', 'bite-question', 'bite-end', 'bite-request'],
      ...['slow-open', 'slow-question', 'slow-end'],
      ...['glass-open', 'glass-question', 'glass-end', 'glass-request'],
      ...['yawn-open', 'yawn-question', 'yawn-end', 'yawn-request'],
    ];
    expect(walk(s, 1 + round.length * 2)).toEqual([
      'intro',
      ...round,
      ...round,
    ]);
  });

  it('"oyun bitsin": havuz bir kez, sonra bitiş', () => {
    const s = scriptOf({ topic: 'sleep' }, { onEnd: 'stop' });
    expect(walk(s, 20)).toEqual([
      'intro',
      'yawn-open',
      'yawn-question',
      'yawn-end',
      'yawn-request',
      'outro',
    ]);
  });

  it('hareket ayarı kapalıyken hareket yok', () => {
    const s = scriptOf({}, { moves: false });
    expect(s.moves).toEqual([]);
    expect(s.steps.filter((x) => x.kind === 'move')).toEqual([]);
  });

  it('bölümler karışmaz: öğrenme konusu ve alt konusu etkisiz', () => {
    expect(scriptOf({}, { subtopic: 'red', topic: 'numbers' })).toEqual(
      scriptOf({}),
    );
  });
});

describe('lifePreload: ilk bölüm ana listede, sonrakiler havuzda', () => {
  const plan = (
    selection: Partial<LifeSelection>,
    learn: Partial<ProfileSettings['learn']> = {},
  ) => lifePreload(catalog, settingsOf(selection, learn));
  const colors = 'assets/audio/tr/learn/colors/age2';
  const moves = 'assets/audio/tr/learn/moves';

  it('ana liste oynama sırasıyla yalnız ilk bölüm', () => {
    const { audio } = plan({ topic: 'eating', branch: 'chewing' });
    expect(audio).toEqual([
      `${dir}/intro.mp3`,
      `${dir}/bite-open.mp3`,
      `${dir}/bite-question.mp3`,
      `${colors}/instruction-halves.mp3`,
      `${colors}/instruction-shapes.mp3`,
      `${dir}/bite-yes.mp3`,
      `${dir}/bite-no.mp3`,
      `${colors}/no-answer.mp3`,
      `${dir}/bite-end.mp3`,
      `${dir}/bite-request.mp3`,
      `${moves}/instruction-space.mp3`,
      `${moves}/instruction-circle.mp3`,
      `${dir}/bite-done.mp3`,
    ]);
  });

  it('havuz kalanların hepsi, ana listeyle kesişmez', () => {
    const { audio, pool } = plan({ topic: 'eating', branch: 'chewing' });
    expect(pool).toEqual(
      ['open', 'question', 'yes', 'no', 'end'].map(
        (x) => `${dir}/slow-${x}.mp3`,
      ),
    );
    expect(pool.filter((p) => audio.includes(p))).toEqual([]);
  });

  it('tek bölümde havuz boş; "bitsin"de bitiş ana listede', () => {
    const one = plan({ topic: 'sleep' }, { onEnd: 'stop' });
    expect(one.pool).toEqual([]);
    expect(one.audio).toContain(`${colors}/outro.mp3`);
  });

  it('görseller: nesneler, yüzler, cevap ve hareket çizimleri', () => {
    const { images } = plan({ topic: 'eating', branch: 'chewing' });
    expect(images).toEqual(
      expect.arrayContaining([
        'assets/img/life/bite.svg',
        'assets/img/life/slow.svg',
        BEAR_FACES.normal,
        moveImage('space', false),
        moveImage('space', true),
        'assets/img/learn/answer-yes.svg',
      ]),
    );
    expect(new Set(images).size).toBe(images.length);
    expect(images).not.toContain(undefined);
  });

  it('preloadPlan: mod life iken bu liste, TR', () => {
    const settings = settingsOf({ topic: 'eating' });
    expect(preloadPlan(settings, catalog)).toEqual({
      entries: [],
      ...lifePreload(catalog, settings),
      languages: ['tr'],
    });
  });
});

describe('normalizeSettings: Hayat Bilgisi (D-079)', () => {
  const read = (raw: unknown) => normalizeSettings(raw, catalog);
  const life = (raw: unknown) => read({ mode: 'life', life: raw }).life;
  const old = {
    mode: 'learn',
    topics: ['colors', 'numbers'],
    order: 'byTopic',
    language: 'both',
    voice: 'tts',
    cooldownMs: 1500,
    everyKeyNew: true,
    sessionMinutes: null,
    wrongKeySound: true,
    pointerLock: false,
    learn: {
      topic: 'letters',
      subtopic: null,
      age: 3,
      onEnd: 'stop',
      moves: false,
      letterSound: 'sound',
    },
  };

  it('varsayılan: seçim yok', () => {
    expect(DEFAULT_SETTINGS.life).toEqual(all);
  });

  it('life alanı olmayan ya da bozuk eski kayıt birebir okunur', () => {
    expect(read(old)).toEqual({ ...old, life: all });
    for (const bad of [null, 7, 'eating', [], { topic: 3 }]) {
      expect(read({ ...old, life: bad }), String(bad)).toEqual({
        ...old,
        life: all,
      });
    }
  });

  it('geçerli seçim ve mod korunur', () => {
    const pick = { topic: 'eating', branch: 'chewing', heading: 'slow' };
    expect(read({ mode: 'life', life: pick })).toMatchObject({
      mode: 'life',
      life: pick,
    });
  });

  it('bilinmeyen ya da hazır olmayan seçim üst basamağa düşer', () => {
    const chewing = { topic: 'eating', branch: 'chewing' };
    for (const heading of ['soft', 'glass', 'yok', 5]) {
      expect(life({ ...chewing, heading })).toEqual({
        ...chewing,
        heading: null,
      });
    }
    for (const branch of ['bedtime', 'yok', null]) {
      expect(life({ topic: 'eating', branch, heading: 'bite' })).toEqual({
        ...all,
        topic: 'eating',
      });
    }
    for (const topic of ['play', 'constructor', null]) {
      expect(life({ topic, branch: 'chewing', heading: 'bite' })).toEqual(all);
    }
  });

  it('hazır başlık yoksa kayıtlı life modu varsayılana düşer', () => {
    const empty = { ...catalog, chapters: {} };
    const r = normalizeSettings({ ...old, mode: 'life' }, empty);
    expect(r).toEqual({ ...old, mode: DEFAULT_SETTINGS.mode, life: all });
  });

  it('repodaki içerikte henüz hazır bölüm yok: mod açılmaz', () => {
    expect(normalizeSettings({ mode: 'life' }).mode).toBe('next');
  });
});

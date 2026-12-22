import { describe, expect, it } from 'vitest';
import { getTopic } from '../content';
import type { TopicId } from '../content';
import { letterPick } from './letter';
import { INITIAL_STATE, press } from './press';
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  playlist,
  preloadPlan,
} from './settings';
import type { PlaylistEntry } from './settings';

describe('normalizeSettings', () => {
  it('boş ya da bozuk girdi varsayılanı verir', () => {
    for (const raw of [undefined, null, 5, 'x', [], {}]) {
      expect(normalizeSettings(raw)).toEqual(DEFAULT_SETTINGS);
    }
  });

  it('eksik alanlar varsayılandan, geçerli alanlar korunur', () => {
    expect(normalizeSettings({ language: 'both' })).toEqual({
      ...DEFAULT_SETTINGS,
      language: 'both',
    });
  });

  it('fazladan alan atılır', () => {
    expect(normalizeSettings({ name: 'x' })).not.toHaveProperty('name');
  });

  it('bilinmeyen mod, dil, ses kaynağı ve yanlış türler varsayılana döner', () => {
    expect(
      normalizeSettings({
        mode: 'fast',
        order: 'random',
        language: 'de',
        voice: 1,
        everyKeyNew: 'yes',
        wrongKeySound: 1,
        sessionMinutes: -3,
        cooldownMs: '100',
      }),
    ).toEqual(DEFAULT_SETTINGS);
  });

  it('order: eksik ya da bozuksa karışık, "konu konu" korunur', () => {
    for (const order of [undefined, null, 'random', 1]) {
      expect(normalizeSettings({ order }).order).toBe('mixed');
    }
    expect(normalizeSettings({ order: 'byTopic' }).order).toBe('byTopic');
  });

  it('sessionMinutes null korunur', () => {
    expect(normalizeSettings({ sessionMinutes: null }).sessionMinutes).toBe(
      null,
    );
  });

  it('sınır dışı cooldownMs kıstırılır', () => {
    expect(normalizeSettings({ cooldownMs: 9000 }).cooldownMs).toBe(3000);
    expect(normalizeSettings({ cooldownMs: -1 }).cooldownMs).toBe(0);
    expect(normalizeSettings({ cooldownMs: NaN }).cooldownMs).toBe(2000);
  });

  it('bilinmeyen ve yinelenen konu atılır, TOPICS sırasına dizilir', () => {
    expect(
      normalizeSettings({
        topics: ['numbers', 'fruits', 'colors', 'numbers'],
      }).topics,
    ).toEqual(['colors', 'numbers']);
  });

  it('konu kalmazsa hayvanlar', () => {
    for (const topics of [[], ['fruits'], 'colors']) {
      expect(normalizeSettings({ topics }).topics).toEqual(['animals']);
    }
  });
});

describe('normalizeSettings: öğrenme (D-033, D-040)', () => {
  const learnRaw = (learn: unknown, extra: object = {}) =>
    normalizeSettings({
      mode: 'learn',
      topics: ['colors'],
      learn,
      ...extra,
    });

  it('learn eksik ya da bozuk: varsayılan', () => {
    for (const learn of [undefined, null, 'x', 5, [], {}, { age: 'a' }]) {
      expect(learnRaw(learn).learn).toEqual(DEFAULT_SETTINGS.learn);
    }
  });

  it('geçerli değerler korunur', () => {
    expect(
      learnRaw({ subtopic: 'yellow', age: 2, onEnd: 'stop' }).learn,
    ).toEqual({
      topic: 'colors',
      subtopic: 'yellow',
      age: 2,
      onEnd: 'stop',
      moves: true,
      letterSound: 'name',
    });
    expect(learnRaw({ subtopic: 'yellow' }).mode).toBe('learn');
  });

  it('bilinmeyen alt konu, yaş ve bitiş varsayılana döner', () => {
    expect(
      learnRaw({ subtopic: 'nope', age: 9, onEnd: 'later' }).learn,
    ).toEqual(DEFAULT_SETTINGS.learn);
    expect(learnRaw({ subtopic: 3 }).learn.subtopic).toBeNull();
  });

  it('harf okunuşu: eksik ya da bozuk → ad (D-058)', () => {
    for (const letterSound of [undefined, null, 1, 'ke', 'NAME']) {
      expect(learnRaw({ letterSound }).learn.letterSound).toBe('name');
    }
    expect(learnRaw({ letterSound: 'sound' }).learn.letterSound).toBe('sound');
  });

  it('3 yaş ve alt konusu korunur (F8-B)', () => {
    expect(learnRaw({ age: 3, subtopic: 'yellow' }).learn).toMatchObject({
      age: 3,
      subtopic: 'yellow',
    });
  });

  it("grup alt konusu (D-044): bilinen id korunur, bilinmeyen null; başka konunun id'si geçmez", () => {
    const farm = (subtopic: unknown) =>
      learnRaw({ topic: 'animals', subtopic, age: 2 }).learn;
    expect(farm('farm')).toEqual({
      topic: 'animals',
      subtopic: 'farm',
      age: 2,
      onEnd: 'next',
      moves: true,
      letterSound: 'name',
    });
    expect(farm('nope').subtopic).toBeNull();
    // öğe id'si ve başka konunun alt konusu bu konuda alt konu değil
    expect(farm('cow').subtopic).toBeNull();
    expect(farm('yellow').subtopic).toBeNull();
    expect(
      learnRaw({ topic: 'numbers', subtopic: 'three', age: 2 }).learn.subtopic,
    ).toBe('three');
    expect(
      learnRaw({ topic: 'numbers', subtopic: 'farm', age: 2 }).learn.subtopic,
    ).toBeNull();
  });

  it('learn.topic eksik ya da bilinmeyen: colors (D-040)', () => {
    for (const topic of [undefined, null, 3, 'fruits', 'COLORS']) {
      expect(learnRaw({ topic }).learn.topic).toBe('colors');
    }
  });

  it('öğrenme modu serbest modun konularından bağımsız korunur (D-040)', () => {
    const r = normalizeSettings({
      mode: 'learn',
      topics: ['animals'],
      learn: { subtopic: 'yellow', onEnd: 'stop' },
    });
    expect(r.mode).toBe('learn');
    expect(r.topics).toEqual(['animals']);
    expect(r.learn).toEqual({
      topic: 'colors',
      subtopic: 'yellow',
      age: 2,
      onEnd: 'stop',
      moves: true,
      letterSound: 'name',
    });
  });

  it('eski kayıt (learn alanı yok) varsayılanla tamamlanır', () => {
    expect(normalizeSettings({ mode: 'letter', topics: ['colors'] })).toEqual({
      ...DEFAULT_SETTINGS,
      mode: 'letter',
      topics: ['colors'],
    });
  });
});

describe('playlist', () => {
  const colors = getTopic('colors').items;
  const vehicles = getTopic('vehicles').items;

  it('tek konu: yalnız o konunun öğeleri', () => {
    const list = playlist({ topics: ['colors'], order: 'byTopic' });
    expect(list.map((e) => e.item)).toEqual(colors);
    expect(list.every((e) => e.topic === 'colors')).toBe(true);
  });

  it('iki konu seçim sırasından bağımsız TOPICS sırasıyla art arda', () => {
    const list = playlist({
      topics: ['vehicles', 'colors'],
      order: 'byTopic',
    });
    expect(list.map((e) => e.item)).toEqual([...colors, ...vehicles]);
  });

  it('press konu sınırında geçer ve sonda başa döner', () => {
    const items = playlist({
      topics: ['colors', 'vehicles'],
      order: 'byTopic',
    }).map((e) => e.item);
    let state = INITIAL_STATE;
    const seen: string[] = [];
    for (let i = 0; i <= items.length; i++) {
      const r = press(state, i * 2000, DEFAULT_SETTINGS, items);
      state = r.state;
      if (r.effect.type === 'showItem') seen.push(r.effect.item.id);
    }
    expect(seen[colors.length - 1]).toBe(colors.at(-1)!.id);
    expect(seen[colors.length]).toBe(vehicles[0]!.id);
    expect(seen.at(-1)).toBe(colors[0]!.id);
  });
});

describe('playlist: karışık (D-029)', () => {
  const mixed = (...topics: TopicId[]) => playlist({ topics, order: 'mixed' });
  const size = (id: TopicId) => getTopic(id).items.length;

  /** Döngü sınırı dahil art arda iki öğe aynı konudan değil. */
  const alternates = (list: PlaylistEntry[]) =>
    list.every((e, i) => e.topic !== list[(i + 1) % list.length]!.topic);

  it('tek konu: konunun kendi sırası', () => {
    expect(mixed('colors').map((e) => e.item)).toEqual(
      getTopic('colors').items,
    );
  });

  it('iki konu TOPICS sırasıyla dönüşümlü, kısa konu başa sarar', () => {
    const list = mixed('vehicles', 'colors');
    const colors = getTopic('colors').items;
    const vehicles = getTopic('vehicles').items;
    expect(colors.length).toBeLessThan(vehicles.length);
    expect(list).toHaveLength(2 * vehicles.length);
    list.forEach((e, i) => {
      const items = i % 2 === 0 ? colors : vehicles;
      expect(e.item).toBe(items[Math.floor(i / 2) % items.length]);
    });
    expect(alternates(list)).toBe(true);
  });

  it('üç konu: liste boyu en uzun konu × 3', () => {
    const list = mixed('animals', 'colors', 'numbers');
    expect(list.slice(0, 4).map((e) => e.topic)).toEqual([
      'animals',
      'colors',
      'numbers',
      'animals',
    ]);
    expect(list).toHaveLength(
      3 * Math.max(size('animals'), size('colors'), size('numbers')),
    );
    expect(alternates(list)).toBe(true);
  });
});

describe('harf seçimi ve karışık sıra', () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    topics: ['colors', 'vehicles'] as TopicId[],
  };
  const items = playlist(settings).map((e) => e.item);
  const catalog = playlist({ ...settings, order: 'byTopic' });

  it('tekrarsız listede her eşleşme bir kez; "sıradaki" ilk yerinden sürer', () => {
    // Renkler kısa: karışık listede yinelenir.
    const orange = getTopic('colors').items.find((i) => i.id === 'orange')!;
    expect(items.filter((i) => i === orange).length).toBeGreaterThan(1);

    const pick = letterPick({ key: 't', code: 'KeyT' }, 'tr', catalog, [], {})!;
    const matches = catalog.filter(
      (e) => e.item.letterTr === pick.entry.item.letterTr,
    );
    let cursors = {};
    const seen = matches.map(() => {
      const r = letterPick(
        { key: 't', code: 'KeyT' },
        'tr',
        catalog,
        [],
        cursors,
      )!;
      cursors = r.cursors;
      return r.entry;
    });
    expect(seen).toEqual(matches);

    const picked = press(INITIAL_STATE, 0, settings, items, {
      item: orange,
      cursors: {},
    });
    expect(picked.state.index).toBe(items.indexOf(orange));
    const next = press(picked.state, 5000, settings, items);
    expect(next.effect).toMatchObject({
      item: items[items.indexOf(orange) + 1],
    });
  });
});

describe('preloadPlan', () => {
  it('yalnız seçili konular; renkte nesne görseli de', () => {
    const plan = preloadPlan({
      topics: ['colors'],
      mode: 'next',
      language: 'tr',
    });
    expect(plan.entries.map((e) => e.item)).toEqual(getTopic('colors').items);
    expect(plan.images).toContain('assets/img/colors/red.svg');
    expect(plan.images).toContain('assets/img/colors/red-object.svg');
    expect(plan.images).toHaveLength(2 * plan.entries.length);
    expect(plan.languages).toEqual(['tr']);
  });

  it('harf modunda sayılar da; "both" iki dil', () => {
    const plan = preloadPlan({
      topics: ['animals'],
      mode: 'letter',
      language: 'both',
    });
    expect(plan.entries.map((e) => e.item)).toEqual([
      ...getTopic('animals').items,
      ...getTopic('numbers').items,
    ]);
    expect(plan.languages).toEqual(['tr', 'en']);
  });

  it('sayılar seçiliyse harf modunda yinelenmez', () => {
    const plan = preloadPlan({
      topics: ['numbers'],
      mode: 'letter',
      language: 'en',
    });
    expect(plan.entries.map((e) => e.item)).toEqual(getTopic('numbers').items);
    expect(plan.languages).toEqual(['en']);
  });
});

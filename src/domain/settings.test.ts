import { describe, expect, it } from 'vitest';
import { getTopic } from '../content';
import { INITIAL_STATE, press } from './press';
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  playlist,
  preloadPlan,
} from './settings';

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
        language: 'de',
        voice: 1,
        everyKeyNew: 'yes',
        wrongKeySound: 1,
        sessionMinutes: -3,
        cooldownMs: '100',
      }),
    ).toEqual(DEFAULT_SETTINGS);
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

describe('playlist', () => {
  const colors = getTopic('colors').items;
  const vehicles = getTopic('vehicles').items;

  it('tek konu: yalnız o konunun öğeleri', () => {
    const list = playlist({ topics: ['colors'] });
    expect(list.map((e) => e.item)).toEqual(colors);
    expect(list.every((e) => e.topic === 'colors')).toBe(true);
  });

  it('iki konu seçim sırasından bağımsız TOPICS sırasıyla art arda', () => {
    const list = playlist({ topics: ['vehicles', 'colors'] });
    expect(list.map((e) => e.item)).toEqual([...colors, ...vehicles]);
  });

  it('press konu sınırında geçer ve sonda başa döner', () => {
    const items = playlist({ topics: ['colors', 'vehicles'] }).map(
      (e) => e.item,
    );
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

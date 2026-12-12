import { describe, expect, it } from 'vitest';
import type { Item } from '../content';
import { INITIAL_STATE, clampCooldown, press } from './press';
import { DEFAULT_SETTINGS } from './settings';

const mk = (id: string): Item => ({
  id,
  tr: id,
  en: id,
  letterTr: 'A',
  letterEn: 'A',
  image: `assets/img/animals/${id}.svg`,
});
const items = [mk('a'), mk('b'), mk('c')];
const s = DEFAULT_SETTINGS;

describe('press', () => {
  it('saat geri giderse bekleme bitmiş sayılır', () => {
    const first = press(INITIAL_STATE, 5000, s, items).state;
    const r = press(first, 1000, s, items);
    expect(r.effect.type).toBe('showItem');
    expect(r.state.shownAt).toBe(1000);
  });

  it('ilk basış 1. öğeyi gösterir', () => {
    const r = press(INITIAL_STATE, 1000, s, items);
    expect(r.effect).toEqual({ type: 'showItem', item: items[0] });
    expect(r.state).toEqual({ index: 0, shownAt: 1000 });
  });

  it('bekleme içinde baloncuk, durum değişmez', () => {
    const first = press(INITIAL_STATE, 1000, s, items).state;
    const r = press(first, 2999, s, items);
    expect(r.effect).toEqual({ type: 'bubble' });
    expect(r.state).toBe(first);
  });

  it('tam sınırda yeni öğe', () => {
    const first = press(INITIAL_STATE, 1000, s, items).state;
    const r = press(first, 3000, s, items);
    expect(r.effect).toEqual({ type: 'showItem', item: items[1] });
  });

  it('döngü başa sarar', () => {
    let st = INITIAL_STATE;
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      const r = press(st, i * 2000, s, items);
      st = r.state;
      if (r.effect.type === 'showItem') seen.push(r.effect.item.id);
    }
    expect(seen).toEqual(['a', 'b', 'c', 'a']);
  });

  it('everyKeyNew bekleme olmadan yeni öğe verir', () => {
    const o = { ...s, everyKeyNew: true };
    const a = press(INITIAL_STATE, 1000, o, items).state;
    const r = press(a, 1001, o, items);
    expect(r.effect).toEqual({ type: 'showItem', item: items[1] });
  });

  it('cooldownMs 0: her basış yeni öğe', () => {
    const o = { ...s, cooldownMs: 0 };
    const a = press(INITIAL_STATE, 1000, o, items).state;
    expect(press(a, 1000, o, items).effect.type).toBe('showItem');
  });

  it('cooldownMs 5000 3000e kıstırılır', () => {
    const o = { ...s, cooldownMs: 5000 };
    expect(clampCooldown(5000)).toBe(3000);
    const a = press(INITIAL_STATE, 0, o, items).state;
    expect(press(a, 2999, o, items).effect.type).toBe('bubble');
    expect(press(a, 3000, o, items).effect.type).toBe('showItem');
  });

  it('negatif bekleme 0a kıstırılır', () => {
    expect(clampCooldown(-10)).toBe(0);
  });

  it('tek öğeli liste aynı öğeyi tekrar gösterir', () => {
    const one = [items[0]!];
    const a = press(INITIAL_STATE, 0, s, one).state;
    const r = press(a, 2000, s, one);
    expect(r.effect).toEqual({ type: 'showItem', item: one[0] });
    expect(r.state.index).toBe(0);
  });

  it('boş listede baloncuk', () => {
    expect(press(INITIAL_STATE, 0, s, []).effect.type).toBe('bubble');
  });
});

describe('holdUntil (D-021)', () => {
  const shown = press(INITIAL_STATE, 1000, s, items).state;

  it('dizi bekleme süresinden uzunsa bitene kadar baloncuk', () => {
    const held = { ...shown, holdUntil: 5300 };
    expect(press(held, 3000, s, items).effect.type).toBe('bubble');
    expect(press(held, 5299, s, items).effect.type).toBe('bubble');
    expect(press(held, 5300, s, items).effect.type).toBe('showItem');
  });

  it('dizi kısaysa bekleme süresi geçerli', () => {
    const held = { ...shown, holdUntil: 1900 };
    expect(press(held, 2999, s, items).effect.type).toBe('bubble');
    expect(press(held, 3000, s, items).effect.type).toBe('showItem');
  });

  it('süre bilinmiyorsa bekleme süresi geçerli', () => {
    expect(shown.holdUntil).toBeUndefined();
    expect(press(shown, 3000, s, items).effect.type).toBe('showItem');
  });

  it('cooldownMs 0 olsa da dizi beklenir', () => {
    const o = { ...s, cooldownMs: 0 };
    const held = { ...shown, holdUntil: 2500 };
    expect(press(held, 2499, o, items).effect.type).toBe('bubble');
  });

  it('everyKeyNew diziyi yok sayar', () => {
    const o = { ...s, everyKeyNew: true };
    const held = { ...shown, holdUntil: 9000 };
    expect(press(held, 1001, o, items).effect.type).toBe('showItem');
  });

  it('yeni öğe eski holdUntil değerini taşımaz', () => {
    const held = { ...shown, holdUntil: 5000 };
    expect(press(held, 5000, s, items).state.holdUntil).toBeUndefined();
  });

  it('saat geri giderse dizi de beklenmez', () => {
    const held = { ...shown, holdUntil: 5000 };
    expect(press(held, 500, s, items).effect.type).toBe('showItem');
  });
});

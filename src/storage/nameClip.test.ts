import { describe, expect, it } from 'vitest';
import { getLearnLevel } from '../content/learn';
import { lineClips } from '../domain/learn';
import { DEFAULT_SETTINGS } from '../domain/settings';
import { fakeStore } from './fakeStore';
import {
  deleteNameRecording,
  loadName,
  loadNameRecording,
  saveName,
  saveNameRecording,
} from './nameClip';
import { loadSettings, saveSettings } from './profile';

describe('ad sesi deposu', () => {
  it('kaydeder, okur, siler (recordings: learn.name, tr)', async () => {
    const { data, store } = fakeStore();
    expect(await loadNameRecording(store)).toBeNull();
    const blob = new Blob(['x']);
    await saveNameRecording(store, blob);
    expect(data.get('recordings/learn.name,tr')).toEqual({
      itemId: 'learn.name',
      lang: 'tr',
      blob,
    });
    expect(await loadNameRecording(store)).toBe(blob);
    await deleteNameRecording(store);
    expect(await loadNameRecording(store)).toBeNull();
  });

  it('ad metni profile yazılır; ayar yazmasıyla birbirini ezmez', async () => {
    const { data, store } = fakeStore();
    await loadSettings(store, 1);
    await Promise.all([
      saveName(store, 'Deniz', 2),
      saveSettings(store, { ...DEFAULT_SETTINGS, mode: 'letter' }, 2),
    ]);
    expect(await loadName(store)).toBe('Deniz');
    expect(data.get('profiles/default')).toMatchObject({
      name: 'Deniz',
      settings: { mode: 'letter' },
    });
  });

  it('ad sesi yokken {ad} satırı adsız çalar', () => {
    const { intro } = getLearnLevel('colors', 2)!;
    expect(intro.text).toContain('{ad}');
    expect(lineClips({ text: intro.text, clip: 'intro.mp3' }, null)).toEqual([
      'intro.mp3',
    ]);
  });
});

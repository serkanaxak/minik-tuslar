import { describe, expect, it, vi } from 'vitest';
import { openMicrophone } from './microphone';

/** iOS gibi: 'playback' oturumunda mikrofon açılmaz. */
function fakeNavigator(deny = false) {
  const audioSession = { type: 'playback' };
  const stop = vi.fn();
  const nav = {
    audioSession,
    mediaDevices: {
      getUserMedia: async () => {
        if (deny || audioSession.type !== 'play-and-record') {
          throw new Error('reddedildi');
        }
        return { getTracks: () => [{ stop }] } as unknown as MediaStream;
      },
    },
  };
  return { nav, stop };
}

describe('mikrofon ve ses oturumu', () => {
  it('kayıt süresince play-and-record; bırakınca playback', async () => {
    const { nav, stop } = fakeNavigator();
    const mic = await openMicrophone(nav);
    expect(nav.audioSession.type).toBe('play-and-record');
    mic.release();
    expect(stop).toHaveBeenCalled();
    expect(nav.audioSession.type).toBe('playback');
  });
  it('izin reddedilince playback geri gelir', async () => {
    const { nav } = fakeNavigator(true);
    await expect(openMicrophone(nav)).rejects.toThrow('reddedildi');
    expect(nav.audioSession.type).toBe('playback');
  });
  it('audioSession yoksa mikrofon yine açılır', async () => {
    const stream = {} as MediaStream;
    const mic = await openMicrophone({
      mediaDevices: { getUserMedia: async () => stream },
    });
    expect(mic.stream).toBe(stream);
  });
});

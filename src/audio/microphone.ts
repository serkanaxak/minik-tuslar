/**
 * Mikrofon ve iOS/Safari ses oturumu: çalıcı sayfayı 'playback'te tutar, o
 * türde getUserMedia reddedilir. Kayıt süresince 'play-and-record'.
 */
type SessionNavigator = {
  audioSession?: { type: string };
  mediaDevices: {
    getUserMedia(c: MediaStreamConstraints): Promise<MediaStream>;
  };
};

export function setAudioSession(
  type: 'playback' | 'play-and-record',
  nav: object = navigator,
): void {
  const session = (nav as SessionNavigator).audioSession;
  if (!session) return;
  try {
    session.type = type;
  } catch {
    /* desteklenmeyen tür: ses yine denenir */
  }
}

/** `release` mikrofonu kapatır ve oturumu geri alır; hata da geri alır. */
export async function openMicrophone(
  nav: SessionNavigator = navigator,
): Promise<{ stream: MediaStream; release: () => void }> {
  setAudioSession('play-and-record', nav);
  try {
    const stream = await nav.mediaDevices.getUserMedia({ audio: true });
    return {
      stream,
      release() {
        stream.getTracks().forEach((t) => t.stop());
        setAudioSession('playback', nav);
      },
    };
  } catch (e) {
    setAudioSession('playback', nav);
    throw e;
  }
}

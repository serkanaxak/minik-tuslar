import { useEffect, useRef, useState } from 'react';
import { NAME_CLIP, NAME_MAX_BYTES, NAME_MAX_SECONDS } from '../audio/nameClip';
import { createWebPlayer } from '../audio/player';
import { tr } from '../i18n/tr';
import {
  changeNameRecording,
  deviceStore,
  loadName,
  saveName,
  watchNameRecording,
} from '../storage/nameClip';

/** Dinleme ve doğrulama için; oyunla aynı ses tavanı. İlk kullanımda kurulur. */
let preview: ReturnType<typeof createWebPlayer> | null = null;
const player = () => (preview ??= createWebPlayer());

/** Çocuğun adı ve ad sesi (D-035, D-037): yalnız cihazda. */
export function NameForm() {
  const [name, setName] = useState('');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stopRecording = useRef<(() => void) | null>(null);
  const alive = useRef(true);
  /** Art arda "kaydet" basışında tek mikrofon isteği. */
  const asking = useRef(false);
  const typed = useRef(false);

  useEffect(() => {
    alive.current = true;
    deviceStore()
      .then(loadName)
      .then((value) => {
        if (alive.current && !typed.current) setName(value);
      })
      .catch(() => {});
    const unwatch = watchNameRecording(setBlob);
    return () => {
      alive.current = false;
      unwatch();
      stopRecording.current?.();
      preview?.stop();
    };
  }, []);

  const rename = (value: string) => {
    typed.current = true;
    setName(value);
    deviceStore()
      .then((s) => saveName(s, value, Date.now()))
      .catch(() => setError(tr.nameStoreFailed));
  };

  const change = (next: Blob | null) => {
    setError(null);
    preview?.stop();
    changeNameRecording(next).catch(() => setError(tr.nameStoreFailed));
  };

  /** Yalnız çözülebilen ve duyulan kayıt saklanır. */
  const accept = async (next: Blob) => {
    const ok =
      next.size <= NAME_MAX_BYTES &&
      (await player().setClip?.(NAME_CLIP, next));
    if (ok) change(next);
    else setError(tr.nameBadFile);
  };

  const listen = async () => {
    if (!blob) return;
    player().unlock();
    if (await player().setClip?.(NAME_CLIP, blob)) {
      void player().playClips([NAME_CLIP]);
    } else setError(tr.nameBadFile);
  };

  /** Mikrofon izni yalnız bu düğmeye basınca istenir. */
  const record = async () => {
    if (asking.current || stopRecording.current) return;
    asking.current = true;
    setError(null);
    preview?.stop();
    let stream: MediaStream | null = null;
    const release = () => stream?.getTracks().forEach((t) => t.stop());
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // İzin gelene dek ekran kapandıysa mikrofon hemen bırakılır.
      if (!alive.current) return release();
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      const timer = setTimeout(
        () => stopRecording.current?.(),
        NAME_MAX_SECONDS * 1000,
      );
      recorder.onstop = () => {
        clearTimeout(timer);
        release();
        stopRecording.current = null;
        if (!alive.current) return;
        setRecording(false);
        void accept(new Blob(chunks, { type: recorder.mimeType }));
      };
      stopRecording.current = () => {
        if (recorder.state !== 'inactive') recorder.stop();
      };
      recorder.start();
      setRecording(true);
    } catch {
      release();
      if (alive.current) setError(tr.nameMicFailed);
    } finally {
      asking.current = false;
    }
  };

  return (
    <fieldset className="choices">
      <legend>{tr.nameLegend}</legend>
      <label className="name-field">
        {tr.nameLabel}
        {/* Yazım denetimi kapalı: bazı tarayıcılar metni sunucuya yollar. */}
        <input
          type="text"
          value={name}
          maxLength={40}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => rename(e.target.value)}
        />
      </label>
      <p className="choices-hint">{tr.nameHint}</p>
      <label className="name-field">
        {tr.nameImport}
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            // Aynı dosya yeniden seçilebilsin.
            e.target.value = '';
            if (file) void accept(file);
          }}
        />
      </label>
      <button
        type="button"
        className="btn"
        onClick={() => (recording ? stopRecording.current?.() : void record())}
      >
        {recording ? tr.nameRecordStop : tr.nameRecord}
      </button>
      {blob ? (
        <>
          <button type="button" className="btn" onClick={() => void listen()}>
            {tr.nameListen}
          </button>
          <button type="button" className="btn" onClick={() => change(null)}>
            {tr.nameDelete}
          </button>
        </>
      ) : null}
      <p className="name-status" role="status">
        {error ??
          (recording ? tr.nameRecording : blob ? tr.nameSaved : tr.nameEmpty)}
      </p>
    </fieldset>
  );
}

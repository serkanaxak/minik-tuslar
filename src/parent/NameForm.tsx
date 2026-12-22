import { useEffect, useRef, useState } from 'react';
import { openMicrophone } from '../audio/microphone';
import { NAME_CLIP, NAME_MAX_BYTES, NAME_MAX_SECONDS } from '../audio/nameClip';
import { downloadNameClip, findPackName } from '../audio/namePack';
import { createWebPlayer } from '../audio/player';
import { tr } from '../i18n/tr';
import {
  changeNameRecording,
  deviceStore,
  watchNameRecording,
} from '../storage/nameClip';
import { loadName, saveName } from '../storage/profile';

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
  const recordButton = useRef<HTMLButtonElement>(null);
  const [downloading, setDownloading] = useState(false);
  const fetching = useRef(false);
  /** Her yeni ebeveyn işlemi artırır: süren indirme ya da çözme onu ezmez. */
  const latest = useRef(0);
  const packName = findPackName(name);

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
    latest.current++;
    setError(null);
    setName(value);
    deviceStore()
      .then((s) => saveName(s, value, Date.now()))
      .catch(() => setError(tr.nameStoreFailed));
  };

  const change = (next: Blob | null) => {
    latest.current++;
    setError(null);
    preview?.stop();
    changeNameRecording(next).catch(() => setError(tr.nameStoreFailed));
  };

  /** Yalnız çözülebilen ve duyulan kayıt saklanır. */
  const accept = async (next: Blob) => {
    const mine = ++latest.current;
    if (next.size > NAME_MAX_BYTES) return setError(tr.nameTooBig);
    const audible = await player().setClip?.(NAME_CLIP, next);
    if (mine !== latest.current) return;
    if (audible) change(next);
    else setError(tr.nameBadFile);
  };

  /** Hazır ses (D-043): paket yalnız bu düğmeyle iner. */
  const applyPack = async (id: string) => {
    if (fetching.current || stopRecording.current) return;
    fetching.current = true;
    const mine = ++latest.current;
    setError(null);
    setDownloading(true);
    preview?.stop();
    player().unlock();
    try {
      const clip = await downloadNameClip(id);
      if (alive.current && mine === latest.current) await accept(clip);
    } catch {
      if (alive.current && mine === latest.current) {
        setError(tr.namePackFailed);
      }
    } finally {
      fetching.current = false;
      if (alive.current) setDownloading(false);
    }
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
    latest.current++;
    setError(null);
    preview?.stop();
    let release = () => {};
    try {
      const mic = await openMicrophone();
      release = mic.release;
      // İzin gelene dek ekran kapandıysa mikrofon hemen bırakılır.
      if (!alive.current) return release();
      const recorder = new MediaRecorder(mic.stream);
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
      <p className="choices-hint">{tr.nameLetterHint}</p>
      {packName ? (
        <>
          <p className="choices-hint">{tr.namePackHint}</p>
          {/* disabled değil: indirirken klavye odağı düşmesin. */}
          <button
            type="button"
            className="btn"
            aria-disabled={downloading || recording}
            onClick={() => void applyPack(packName)}
          >
            {tr.namePackUse}
          </button>
        </>
      ) : name.trim() ? (
        <p className="choices-hint">{tr.namePackMissing}</p>
      ) : null}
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
        ref={recordButton}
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
          <button
            type="button"
            className="btn"
            onClick={() => {
              // Bu düğme kaybolacak: klavye odağı düşmesin.
              recordButton.current?.focus();
              change(null);
            }}
          >
            {tr.nameDelete}
          </button>
        </>
      ) : null}
      <p className="name-status" role="status">
        {error ??
          (recording
            ? tr.nameRecording
            : downloading
              ? tr.namePackLoading
              : blob
                ? tr.nameSaved
                : tr.nameEmpty)}
      </p>
    </fieldset>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { preloadPlan } from './domain/settings';
import { getLearnLevel } from './content/learn';
import { guideById } from './content/guides';
import type { ProfileSettings } from './domain/settings';
import { useSettings } from './storage/useSettings';
import { useNameLetter } from './storage/useNameLetter';
import { createWebPlayer } from './audio/player';
import { Game } from './game/Game';
import { Learn } from './game/Learn';
import { Levels } from './game/Levels';
import { StartScreen } from './game/StartScreen';
import { enterFullscreen, exitFullscreen } from './game/fullscreen';
import { requestLock } from './game/pointerLock';
import { LockDialog } from './parent/LockDialog';
import { ParentHome } from './parent/ParentHome';
import { HowTo } from './parent/HowTo';
import { tr } from './i18n/tr';

/**
 * `startQuestion` ve `settings`: başlat ekranından açılan kilit ve ayarlar.
 * `firstHowTo` ilk oyundan önce, `howTo` başlat ekranından "Nasıl oynanır".
 */
type Phase =
  | 'start'
  | 'firstHowTo'
  | 'howTo'
  | 'startQuestion'
  | 'settings'
  | 'playing'
  | 'question'
  | 'parent';

/** Ebeveynin seçtikleri değişince oyun baştan kurulur. */
function gameKey(s: ProfileSettings): string {
  const { topic, subtopic, age, onEnd, moves, letterSound } = s.learn;
  const life = Object.values(s.life).join('/');
  return `${s.topics.join()}|${s.order}|${s.mode}|${s.language}|${topic}|${subtopic}|${age}|${onEnd}|${moves}|${letterSound}|${life}`;
}

export function App() {
  const audio = useMemo(() => createWebPlayer(), []);
  const [phase, setPhase] = useState<Phase>('start');
  // Tam ekran istendi mi: Esc ile çıkılırsa sonraki tuş/dokunuşta sessizce yeniden iste.
  const wantFullscreen = useRef(false);
  const lastRetry = useRef(0);
  // Öğrenmede her oyun baştan başlar: "Oyunu bitir" ekranı yeniden kurar.
  const [round, setRound] = useState(0);
  // "Baştan başla" bölüm oyununu B1'den yeniden kurar.
  const [resets, setResets] = useState(0);

  const {
    settings,
    companion,
    startLevel,
    customLevels,
    saveLevel,
    deleteLevel,
    howToSeen,
    settingsLocked,
    loaded,
    storageFailed,
    update,
    updateCompanion,
    levelDone,
    resetProgress,
    markSeen,
  } = useSettings();

  const { letter, nameLoaded } = useNameLetter();

  // Özel bölüm varsa sesleri onların konularından hazırlanır.
  const played = useMemo(
    () =>
      settings.mode === 'levels' && customLevels.length > 0
        ? { ...settings, topics: customLevels.map((l) => l.topic) }
        : settings,
    [settings, customLevels],
  );

  useEffect(() => {
    if (!loaded) return;
    const plan = preloadPlan(played);
    if (plan.audio.length > 0) void audio.preloadClips(plan.audio);
    // Ana listeden sonra: havuz onun ilk parçalarını bekler (F8-F)
    if (plan.pool.length > 0) void audio.holdClips(plan.pool);
    for (const lang of plan.languages) void audio.preload(plan.entries, lang);
  }, [audio, loaded, played]);

  // Oyun etkinken (kilit açılana dek) sekme/pencere kapatma uyarısı.
  useEffect(() => {
    if (phase !== 'playing' && phase !== 'question') return;
    const onBefore = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, [phase]);

  const start = useCallback(() => {
    audio.unlock();
    wantFullscreen.current = true;
    // Kilit tam ekrandan önce istenir: tam ekran kullanıcı hareketini tüketir.
    requestLock(settings.pointerLock, { type: 'start' });
    void enterFullscreen();
    markSeen();
    setPhase('playing');
  }, [audio, markSeen, settings.pointerLock]);

  const onActivity = useCallback((e: { key?: string }) => {
    if (e.key === 'Escape') return;
    if (!wantFullscreen.current || document.fullscreenElement) return;
    const now = Date.now();
    if (now - lastRetry.current < 1000) return;
    lastRetry.current = now;
    void enterFullscreen();
  }, []);

  const resume = useCallback(() => {
    wantFullscreen.current = true;
    requestLock(settings.pointerLock, { type: 'start' });
    void enterFullscreen();
    setPhase('playing');
  }, [settings.pointerLock]);

  const end = useCallback(() => {
    wantFullscreen.current = false;
    void exitFullscreen();
    setRound((n) => n + 1);
    setPhase('start');
  }, []);

  const topic = settings.mode === 'learn' ? settings.learn.topic : null;
  const level = topic ? getLearnLevel(topic, settings.learn.age) : null;
  // Ad yalnız 3 yaşta sırayı değiştirir: harfi değişince oyun baştan kurulur.
  const ownLetter = level?.age === 3 ? letter : null;
  const screen = {
    audio,
    settings,
    active: phase === 'playing',
    onCornerHold: () => setPhase('question'),
    onActivity,
  };

  return (
    <>
      {(topic && level) || settings.mode === 'life' ? (
        <Learn
          key={`${gameKey(settings)}|${ownLetter}|${round}`}
          nameLetter={ownLetter}
          topic={topic}
          level={level}
          {...screen}
        />
      ) : settings.mode === 'levels' ? (
        <Levels
          // Adı değişen bölüm oyunu yeniden kurmaz.
          key={`${gameKey(settings)}|${round}|${resets}|${JSON.stringify(
            customLevels.map((l) => [l.id, l.topic, l.keys, l.goal]),
          )}`}
          level={startLevel}
          levels={customLevels.length > 0 ? customLevels : undefined}
          guide={guideById(companion).image}
          onLevelDone={levelDone}
          {...screen}
        />
      ) : (
        <Game key={gameKey(settings)} {...screen} />
      )}
      {/* Saklanan ayar okunmadan başlatılırsa ilk öğe yanlış konudan gelirdi. */}
      {phase === 'start' && loaded && nameLoaded ? (
        <StartScreen
          onStart={howToSeen ? start : () => setPhase('firstHowTo')}
          // Yeni cihazda ilk oyundan önce ayarlar kilitsiz (D-040).
          onSettings={() =>
            setPhase(settingsLocked ? 'startQuestion' : 'settings')
          }
          onHowTo={() => setPhase('howTo')}
        />
      ) : null}
      {phase === 'firstHowTo' ? <HowTo onStart={start} /> : null}
      {phase === 'howTo' ? <HowTo onClose={() => setPhase('start')} /> : null}
      {phase === 'question' || phase === 'startQuestion' ? (
        <LockDialog
          onSuccess={() =>
            setPhase(phase === 'question' ? 'parent' : 'settings')
          }
          onCancel={() => setPhase(phase === 'question' ? 'playing' : 'start')}
        />
      ) : null}
      {phase === 'parent' || phase === 'settings' ? (
        <ParentHome
          settings={settings}
          onChange={update}
          levels={{
            custom: customLevels,
            onSaveLevel: saveLevel,
            onDeleteLevel: deleteLevel,
            companion,
            onCompanion: updateCompanion,
            onRestart: () => {
              resetProgress();
              setResets((n) => n + 1);
            },
          }}
          storageFailed={storageFailed}
          actions={
            phase === 'parent'
              ? [
                  { label: tr.resumeGame, onClick: resume },
                  { label: tr.endGame, onClick: end },
                ]
              : [{ label: tr.done, onClick: () => setPhase('start') }]
          }
        />
      ) : null}
    </>
  );
}

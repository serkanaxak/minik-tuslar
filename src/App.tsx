import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getTopic } from './content';
import { createWebPlayer } from './audio/player';
import { Game } from './game/Game';
import { StartScreen } from './game/StartScreen';
import { enterFullscreen, exitFullscreen } from './game/fullscreen';
import { LockDialog } from './parent/LockDialog';
import { ParentHome } from './parent/ParentHome';

type Phase = 'start' | 'playing' | 'question' | 'parent';

export function App() {
  const audio = useMemo(() => createWebPlayer(), []);
  const [phase, setPhase] = useState<Phase>('start');
  // Tam ekran istendi mi: Esc ile çıkılırsa sonraki tuş/dokunuşta sessizce yeniden iste.
  const wantFullscreen = useRef(false);
  const lastRetry = useRef(0);

  useEffect(() => {
    void audio.preload(getTopic('animals').items, 'tr');
  }, [audio]);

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
    void enterFullscreen();
    setPhase('playing');
  }, [audio]);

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
    void enterFullscreen();
    setPhase('playing');
  }, []);

  const end = useCallback(() => {
    wantFullscreen.current = false;
    void exitFullscreen();
    setPhase('start');
  }, []);

  return (
    <>
      <Game
        audio={audio}
        active={phase === 'playing'}
        onCornerHold={() => setPhase('question')}
        onActivity={onActivity}
      />
      {phase === 'start' ? <StartScreen onStart={start} /> : null}
      {phase === 'question' ? (
        <LockDialog
          onSuccess={() => setPhase('parent')}
          onCancel={() => setPhase('playing')}
        />
      ) : null}
      {phase === 'parent' ? <ParentHome onResume={resume} onEnd={end} /> : null}
    </>
  );
}

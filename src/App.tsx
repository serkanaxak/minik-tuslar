import { useEffect, useMemo } from 'react';
import { getTopic } from './content';
import { createWebPlayer } from './audio/player';
import { Game } from './game/Game';

export function App() {
  const audio = useMemo(() => createWebPlayer(), []);
  useEffect(() => {
    void audio.preload(getTopic('animals').items, 'tr');
  }, [audio]);
  return <Game audio={audio} />;
}

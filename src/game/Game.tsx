import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { getTopic } from '../content';
import type { Item } from '../content';
import { noopAudio } from '../audio/port';
import type { AudioPort } from '../audio/port';
import { INITIAL_STATE, press } from '../domain/press';
import type { GameState } from '../domain/press';
import { DEFAULT_SETTINGS } from '../domain/settings';
import { addBubble, randomBubblePosition } from './bubbles';
import type { Bubble } from './bubbles';
import { tr } from '../i18n/tr';

const ITEMS = getTopic('animals').items;
const BUBBLE_MS = 1000;

export function Game({ audio = noopAudio }: { audio?: AudioPort }) {
  const stateRef = useRef<GameState>(INITIAL_STATE);
  const nextId = useRef(0);
  const preloaded = useRef<HTMLImageElement[]>([]);
  const timers = useRef<Set<number>>(new Set());
  const [current, setCurrent] = useState<Item | null>(null);
  const [shownCount, setShownCount] = useState(0);
  const [bubbles, setBubbles] = useState<readonly Bubble[]>([]);

  useEffect(() => {
    for (const it of ITEMS) {
      const img = new Image();
      img.src = `${import.meta.env.BASE_URL}${it.image}`;
      preloaded.current.push(img);
    }
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const t of pending) window.clearTimeout(t);
      pending.clear();
    };
  }, []);

  useEffect(() => {
    return () => {
      try {
        audio.stop();
      } catch {
        /* yok say */
      }
    };
  }, [audio]);

  const handle = useCallback(
    (at?: { x: number; y: number }) => {
      const r = press(stateRef.current, Date.now(), DEFAULT_SETTINGS, ITEMS);
      stateRef.current = r.state;
      if (r.effect.type === 'showItem') {
        setCurrent(r.effect.item);
        setShownCount((n) => n + 1);
        try {
          audio.playWord(r.effect.item, DEFAULT_SETTINGS.language);
        } catch {
          /* ses hatası görseli engellemez */
        }
      } else {
        const id = nextId.current++;
        const pos = at ?? randomBubblePosition(window.innerWidth, window.innerHeight);
        setBubbles((l) => addBubble(l, { id, ...pos }));
        const t = window.setTimeout(() => {
          timers.current.delete(t);
          setBubbles((l) => l.filter((b) => b.id !== id));
        }, BUBBLE_MS);
        timers.current.add(t);
      }
    },
    [audio],
  );

  // Dinleyici boyamayla aynı anda bağlanmalı: useEffect gecikirse (yüklü
  // makine) ilk tuş kaybolur.
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      handle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handle]);

  return (
    <main
      className="stage"
      aria-label={tr.appName}
      onPointerDown={(e) =>
        handle({
          x: (e.clientX / window.innerWidth) * 100,
          y: (e.clientY / window.innerHeight) * 100,
        })
      }
    >
      {current ? (
        <img
          key={shownCount}
          className="item"
          data-testid="item"
          data-item-id={current.id}
          src={`${import.meta.env.BASE_URL}${current.image}`}
          alt={current.tr}
          draggable={false}
        />
      ) : (
        <div className="shape" aria-hidden="true" />
      )}
      {bubbles.map((b) => (
        <span
          key={b.id}
          className="bubble"
          data-testid="bubble"
          style={{ left: `${b.x}%`, top: `${b.y}%` }}
        />
      ))}
    </main>
  );
}

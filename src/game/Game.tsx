import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Item } from '../content';
import { noopAudio } from '../audio/port';
import type { AudioPort } from '../audio/port';
import { INITIAL_STATE, press } from '../domain/press';
import type { GameState } from '../domain/press';
import { DEFAULT_SETTINGS, playlist, preloadPlan } from '../domain/settings';
import type { ProfileSettings } from '../domain/settings';
import { addBubble, randomBubblePosition } from './bubbles';
import type { Bubble } from './bubbles';
import { HOLD_MS } from '../domain/lock';
import { tr } from '../i18n/tr';

const BUBBLE_MS = 1000;

export function Game({
  audio = noopAudio,
  settings = DEFAULT_SETTINGS,
  active = true,
  onCornerHold,
  onActivity,
}: {
  audio?: AudioPort;
  /** Ayar değişince App bileşeni yeniden kurar: sıra baştan başlar. */
  settings?: ProfileSettings;
  /** Soru ya da ebeveyn ekranı açıkken false: girdiler öğe göstermez. */
  active?: boolean;
  onCornerHold?: () => void;
  /** Etkin oyunda her tuş/dokunuş (tam ekrana sessiz dönüş için). */
  onActivity?: (e: { key?: string }) => void;
}) {
  const activeRef = useRef(active);
  const activityRef = useRef(onActivity);
  useLayoutEffect(() => {
    activeRef.current = active;
    activityRef.current = onActivity;
  });
  const stateRef = useRef<GameState>(INITIAL_STATE);
  const nextId = useRef(0);
  const preloaded = useRef<HTMLImageElement[]>([]);
  const timers = useRef<Set<number>>(new Set());
  const [current, setCurrent] = useState<Item | null>(null);
  const [shownCount, setShownCount] = useState(0);
  const [bubbles, setBubbles] = useState<readonly Bubble[]>([]);

  const entries = useMemo(() => playlist(settings), [settings]);
  const items = useMemo(() => entries.map((e) => e.item), [entries]);

  useEffect(() => {
    preloaded.current = preloadPlan(settings).images.map((path) => {
      const img = new Image();
      img.src = `${import.meta.env.BASE_URL}${path}`;
      return img;
    });
  }, [settings]);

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
      const r = press(stateRef.current, Date.now(), settings, items);
      stateRef.current = r.state;
      if (r.effect.type === 'showItem') {
        setCurrent(r.effect.item);
        setShownCount((n) => n + 1);
        const shown = r.state;
        const { topic } = entries[shown.index!]!;
        try {
          void audio
            .playItem(r.effect.item, topic, settings.language)
            .then((ms) => {
              // Bu arada yeni öğe geldiyse eski dizinin süresi geçersiz.
              if (ms === null || stateRef.current !== shown) return;
              stateRef.current = { ...shown, holdUntil: Date.now() + ms };
            });
        } catch {
          /* ses hatası görseli engellemez */
        }
      } else {
        const id = nextId.current++;
        const pos =
          at ?? randomBubblePosition(window.innerWidth, window.innerHeight);
        setBubbles((l) => addBubble(l, { id, ...pos }));
        const t = window.setTimeout(() => {
          timers.current.delete(t);
          setBubbles((l) => l.filter((b) => b.id !== id));
        }, BUBBLE_MS);
        timers.current.add(t);
      }
    },
    [audio, settings, entries, items],
  );

  // Dinleyici boyamayla aynı anda bağlanmalı: useEffect gecikirse (yüklü
  // makine) ilk tuş kaybolur.
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!activeRef.current) return;
      // Tab, Backspace, boşluk, oklar, F tuşları: tarayıcı eylemi olmasın.
      e.preventDefault();
      activityRef.current?.({ key: e.key });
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
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (!activeRef.current) return;
        activityRef.current?.({});
        handle({
          x: (e.clientX / window.innerWidth) * 100,
          y: (e.clientY / window.innerHeight) * 100,
        });
      }}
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
      {active && onCornerHold ? <Corner onHold={onCornerHold} /> : null}
    </main>
  );
}

/** Sağ üst köşe: 3 sn basılı tutunca ebeveyn sorusu. Normal basış yine öğe gösterir. */
function Corner({ onHold }: { onHold: () => void }) {
  const timer = useRef<number | undefined>(undefined);
  const holdRef = useRef(onHold);
  const [holding, setHolding] = useState(false);
  useLayoutEffect(() => {
    holdRef.current = onHold;
  });
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const end = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    setHolding(false);
  };

  return (
    <div
      className="corner"
      data-testid="corner"
      onPointerDown={(e) => {
        // Dokunmada işaretçi yakalanır; alan dışına çıkışı yakalamak için serbest bırak.
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          /* yok say */
        }
        window.clearTimeout(timer.current);
        setHolding(true);
        timer.current = window.setTimeout(() => {
          timer.current = undefined;
          setHolding(false);
          holdRef.current();
        }, HOLD_MS);
      }}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
    >
      <span
        className="corner-dot"
        data-testid="corner-dot"
        aria-hidden="true"
      />
      {holding ? <span className="corner-ring" /> : null}
    </div>
  );
}

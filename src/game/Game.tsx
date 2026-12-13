import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties } from 'react';
import { NUMBERS } from '../content';
import type { Item, TopicId } from '../content';
import { noopAudio } from '../audio/port';
import type { AudioPort } from '../audio/port';
import { INITIAL_STATE, press } from '../domain/press';
import type { GameState } from '../domain/press';
import { DEFAULT_SETTINGS, playlist, preloadPlan } from '../domain/settings';
import type { PlaylistEntry, ProfileSettings } from '../domain/settings';
import { lightTone } from '../domain/color';
import { letterPick } from '../domain/letter';
import type { KeyInput } from '../domain/letter';
import { dotStepMs, dotsDurationMs } from '../domain/sequence';
import { CENTER, WALK_STEPS, isWalkable, walk } from '../domain/walk';
import { addBubble, randomBubblePosition } from './bubbles';
import type { Bubble } from './bubbles';
import { HOLD_MS } from '../domain/lock';
import { tr } from '../i18n/tr';

const BUBBLE_MS = 1000;

const NUMBER_ENTRIES: readonly PlaylistEntry[] = NUMBERS.map((item) => ({
  topic: 'numbers',
  item,
}));

interface Shown {
  item: Item;
  topic: TopicId;
  /** Renk: bu gelişte nesne görseli. */
  alt: boolean;
}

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
  const currentRef = useRef<Shown | null>(null);
  const [current, setCurrent] = useState<Shown | null>(null);
  const [position, setPosition] = useState(CENTER);
  const [shownCount, setShownCount] = useState(0);
  const [bubbles, setBubbles] = useState<readonly Bubble[]>([]);

  const entries = useMemo(() => playlist(settings), [settings]);
  const items = useMemo(() => entries.map((e) => e.item), [entries]);
  // Harf araması yinelenmeyen listede: karışık sıradaki sarma sayacı bozmaz.
  const catalog = useMemo(
    () => playlist({ topics: settings.topics, order: 'byTopic' }),
    [settings],
  );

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
    (at?: { x: number; y: number }, input?: KeyInput) => {
      const pick =
        settings.mode === 'letter' && input
          ? letterPick(
              input,
              settings.language,
              catalog,
              NUMBER_ENTRIES,
              stateRef.current.cursors ?? {},
            )
          : null;
      const r = press(
        stateRef.current,
        Date.now(),
        settings,
        items,
        pick && { item: pick.entry.item, cursors: pick.cursors },
      );
      stateRef.current = r.state;
      if (r.effect.type === 'showItem') {
        const { item, alt = false } = r.effect;
        const { topic } = pick ? pick.entry : entries[r.state.index!]!;
        const next = { item, topic, alt };
        currentRef.current = next;
        setCurrent(next);
        setPosition(CENTER);
        setShownCount((n) => n + 1);
        // Yuvarlaklar bitene kadar öğe kalır, ses çalınamasa da (D-021, D-030).
        const dotsEnd =
          'value' in item
            ? Date.now() +
              dotsDurationMs(item.value as number, settings.language)
            : 0;
        const shown = dotsEnd ? { ...r.state, holdUntil: dotsEnd } : r.state;
        stateRef.current = shown;
        try {
          void audio.playItem(item, topic, settings.language).then((ms) => {
            // Bu arada yeni öğe geldiyse eski dizinin süresi geçersiz.
            if (ms === null || stateRef.current !== shown) return;
            stateRef.current = {
              ...shown,
              holdUntil: Math.max(dotsEnd, Date.now() + ms),
            };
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
    [audio, settings, entries, items, catalog],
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
      // Hayvan ve taşıtta ok yeni öğe getirmez, gösterileni yürütür.
      const shown = currentRef.current;
      if (shown && isWalkable(shown.topic) && walk(CENTER, e.key)) {
        setPosition((p) => walk(p, e.key) ?? p);
        return;
      }
      handle(undefined, { key: e.key, code: e.code });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handle]);

  return (
    <main
      className="stage"
      style={
        current && 'hex' in current.item
          ? { backgroundColor: lightTone(current.item.hex as string) }
          : undefined
      }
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
        <Figure
          key={shownCount}
          shown={current}
          x={position.x / WALK_STEPS}
          y={position.y / WALK_STEPS}
          stepMs={dotStepMs(settings.language)}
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

/** Tek ana öğe; sayıda altında birer birer beliren yuvarlaklar. */
function Figure({
  shown: { item, alt },
  x,
  y,
  stepMs,
}: {
  shown: Shown;
  /** -1..1: ekran kenarlarına göre konum. */
  x: number;
  y: number;
  stepMs: number;
}) {
  const image = alt && 'altImage' in item ? (item.altImage as string) : null;
  const count = 'value' in item ? (item.value as number) : 0;
  return (
    <div
      className={count ? 'figure figure-count' : 'figure'}
      style={{ '--x': x, '--y': y } as CSSProperties}
    >
      <img
        className="item"
        data-testid="item"
        data-item-id={item.id}
        src={`${import.meta.env.BASE_URL}${image ?? item.image}`}
        alt={item.tr}
        draggable={false}
      />
      {count ? (
        <div
          className="dots"
          style={{ '--columns': Math.min(count, 5) } as CSSProperties}
          aria-hidden="true"
        >
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className="dot"
              data-testid="dot"
              style={{ animationDelay: `${i * stepMs}ms` }}
            />
          ))}
        </div>
      ) : null}
    </div>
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

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { ITEM_LETTER_KEY, LEVELS } from '../content/levels';
import type { Level } from '../content/levels';
import { noopAudio } from '../audio/port';
import type { AudioPort } from '../audio/port';
import { lightTone } from '../domain/color';
import type { KeyInput } from '../domain/letter';
import { dotStepMs } from '../domain/sequence';
import { DEFAULT_SETTINGS, playlist, preloadPlan } from '../domain/settings';
import type { ProfileSettings } from '../domain/settings';
import { tr } from '../i18n/tr';
import { Corner } from './Corner';
import { Figure } from './Figure';
import { KeyFace } from './KeyFace';
import { isCapOf, keyboardRows, keyLabel, keyName } from './keyboardLayout';
import { createLevelRunner } from './levelRunner';
import type { LevelView } from './levelRunner';
import { usePointerLock } from './pointerLock';
import { Bubbles, useBubbles } from './useBubbles';

const TOUCH_QUERY = '(pointer: coarse) and (hover: none)';
const TEDDY = 'assets/img/learn/teddy-bear.svg';
const STAR = 'assets/img/learn/star.svg';
/** Rehberin hedefe bakışı bu kadar sürer. */
const LOOK_MS = 2200;
/** Ekrana dokunma ya da fare: hiçbir tuş değildir (D-037). */
const NOT_A_KEY: KeyInput = { code: '', key: '' };

/** Bölüm modu (D-070, D-072): kurallar `domain/levels`, burada yalnız ekran. */
export function Levels({
  settings = DEFAULT_SETTINGS,
  level = LEVELS[0]!,
  levels = LEVELS,
  guide = TEDDY,
  onLevelDone,
  audio = noopAudio,
  active = true,
  onCornerHold,
  onActivity,
}: {
  /** Ayar değişince bileşen yeniden kurulur. */
  settings?: ProfileSettings;
  /** Başlangıç bölümü; bu ve `onLevelDone` yalnız oyun kurulurken okunur */
  level?: Level;
  /** Oynanan bölümler: hazırlar ya da ebeveynin kurdukları (D-074) */
  levels?: readonly Level[];
  /** Rehber görseli (public/ altında) */
  guide?: string;
  onLevelDone?: (level: Level) => void;
  audio?: AudioPort;
  active?: boolean;
  onCornerHold?: () => void;
  onActivity?: (e: { key?: string }) => void;
}) {
  const activeRef = useRef(active);
  const activityRef = useRef(onActivity);
  const preloaded = useRef<HTMLImageElement[]>([]);
  const { bubbles, pop } = useBubbles();
  const lockOnPress = usePointerLock(settings.pointerLock, active);
  const [touch, setTouch] = useState(
    () => window.matchMedia(TOUCH_QUERY).matches,
  );
  const entries = useMemo(() => playlist(settings), [settings]);
  const [view, setView] = useState<LevelView | null>(null);
  // Ayar değişince bileşen yeniden kurulur: yürütücü bir kez yaratılır.
  const [runner] = useState(() =>
    createLevelRunner({
      level,
      levels,
      entries,
      settings,
      audio,
      onView: setView,
      onBubble: pop,
      onLevelDone,
    }),
  );
  const shownView = view ?? runner.view();

  useLayoutEffect(() => {
    activeRef.current = active;
    activityRef.current = onActivity;
    runner.setActive(active);
    runner.setWrongSound(settings.wrongKeySound);
  });

  useEffect(() => {
    const own = levels.flatMap((l) => l.topic ?? []);
    const { images } = preloadPlan(
      own.length > 0 ? { ...settings, topics: own } : settings,
    );
    preloaded.current = [...images, guide, STAR].map((path) => {
      const img = new Image();
      img.src = `${import.meta.env.BASE_URL}${path}`;
      return img;
    });
  }, [settings, levels, guide]);

  useEffect(() => () => runner.dispose(), [runner]);

  // Dinleyici boyamayla aynı anda bağlanmalı (ilk tuş kaybolmasın).
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!activeRef.current) return;
      e.preventDefault();
      activityRef.current?.({ key: e.key });
      if (e.repeat) return;
      runner.press({ code: e.code, key: e.key });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runner]);

  const press = (e: PointerEvent, input: KeyInput) => {
    if (!activeRef.current) return;
    activityRef.current?.({});
    // Üzerine gelme de bildiren dokunmatik: ilk dokunuş yalnız daireleri açar
    // (çizime tıklanmaz, D-037); basış sayılmaz.
    if (!touch && e.pointerType !== 'mouse') {
      setTouch(true);
      return;
    }
    lockOnPress(e);
    // Kilitliyken fare konumu donuk: baloncuk rastgele yerde.
    runner.press(
      input,
      document.pointerLockElement
        ? undefined
        : {
            x: (e.clientX / window.innerWidth) * 100,
            y: (e.clientY / window.innerHeight) * 100,
          },
    );
  };

  const { shown, count, celebrating, wrongs } = shownView;
  return (
    <main
      className="stage levels"
      style={
        shown && !celebrating && 'hex' in shown.item
          ? { backgroundColor: lightTone(shown.item.hex as string) }
          : undefined
      }
      aria-label={tr.appName}
      data-level={shownView.level.id}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => press(e, NOT_A_KEY)}
    >
      <div className="level-main">
        {celebrating ? (
          <img
            className="level-star"
            data-testid="star"
            src={`${import.meta.env.BASE_URL}${STAR}`}
            alt=""
            draggable={false}
          />
        ) : shown ? (
          <Figure
            key={count}
            shown={shown}
            stepMs={dotStepMs(settings.language)}
          />
        ) : null}
        <Guide
          image={guide}
          step={shownView.guide.x}
          wrongs={wrongs}
          celebrating={celebrating}
        />
      </div>
      {touch ? (
        <Circles
          view={shownView}
          language={settings.language}
          onPress={press}
        />
      ) : (
        <Keyboard view={shownView} language={settings.language} />
      )}
      <Bubbles list={bubbles} />
      {active && onCornerHold ? <Corner onHold={onCornerHold} /> : null}
    </main>
  );
}

/** Küçük rehber: yanlış basışta parlayan tuşa doğru yavaşça eğilir. */
function Guide({
  image,
  step,
  wrongs,
  celebrating,
}: {
  image: string;
  step: number;
  wrongs: number;
  celebrating: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (wrongs === 0) return;
    const from = ref.current?.getBoundingClientRect();
    const to = document
      .querySelector('[data-target="true"]')
      ?.getBoundingClientRect();
    if (!from || !to) return;
    const dx = to.x + to.width / 2 - (from.x + from.width / 2);
    const dy = to.y + to.height / 2 - (from.y + from.height / 2);
    const length = Math.hypot(dx, dy) || 1;
    setLook({ x: dx / length, y: dy / length });
    const timer = window.setTimeout(() => setLook(null), LOOK_MS);
    return () => window.clearTimeout(timer);
  }, [wrongs]);

  return (
    <div
      ref={ref}
      className={`guide${celebrating ? ' guide-clapping' : ''}`}
      data-testid="guide"
      data-step={step}
      data-looking={look ? (look.x < 0 ? 'left' : 'right') : undefined}
      style={{ '--step': step } as CSSProperties}
    >
      <div
        className="guide-look"
        style={
          look
            ? ({ '--look-x': look.x, '--look-y': look.y } as CSSProperties)
            : undefined
        }
      >
        <img
          src={`${import.meta.env.BASE_URL}${image}`}
          alt=""
          draggable={false}
        />
      </div>
    </div>
  );
}

/** Masaüstü: yalnız gösterir; bölümün tuşları yazılı, öbürleri boş kutu. */
function Keyboard({
  view: { level, target },
  language,
}: {
  view: LevelView;
  language: ProfileSettings['language'];
}) {
  return (
    <div className="keyboard" data-testid="keyboard" aria-hidden="true">
      {keyboardRows(language, level.keys.includes('ArrowUp')).map((row, i) => (
        <div key={i} className="keyboard-row">
          {row.map((cap) => {
            const lit = target !== null && isCapOf(cap, target);
            const used =
              lit ||
              level.keys.some(
                (code) =>
                  code !== ITEM_LETTER_KEY && isCapOf(cap, { code, key: '' }),
              );
            const label = cap.letter ?? keyLabel(cap.code, language);
            return (
              <span
                key={cap.code}
                className={`cap${used ? ' cap-used' : ''}${lit ? ' cap-target' : ''}`}
                style={{ '--w': cap.width } as CSSProperties}
                data-testid={used ? `key-${cap.code}` : undefined}
                data-target={lit || undefined}
              >
                {lit ? <span className="key-glow" /> : null}
                {used ? <KeyFace code={cap.code} label={label} /> : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** Dokunmatik: bölümün tuşları büyük daireler; baş harfte iki harf (D-053). */
function Circles({
  view: { level, target, other },
  language,
  onPress,
}: {
  view: LevelView;
  language: ProfileSettings['language'];
  onPress: (e: PointerEvent, input: KeyInput) => void;
}) {
  let keys: KeyInput[];
  if (
    level.keys.includes(ITEM_LETTER_KEY) &&
    target?.code === ITEM_LETTER_KEY
  ) {
    keys = [target, ...(other ? [{ code: ITEM_LETTER_KEY, key: other }] : [])];
    keys.sort((a, b) => a.key.localeCompare(b.key, 'tr'));
  } else {
    // Sol ok hep solda durur.
    keys = [...new Set(level.keys)]
      .filter((code) => code !== ITEM_LETTER_KEY)
      .sort((a, b) => Number(b === 'ArrowLeft') - Number(a === 'ArrowLeft'))
      .map((code) =>
        code === target?.code
          ? target
          : { code, key: keyLabel(code, language) },
      );
  }
  return (
    <div className="circles" data-testid="circles">
      {keys.map((input) => {
        const lit = input === target;
        const id = input.code === ITEM_LETTER_KEY ? input.key : input.code;
        return (
          <button
            key={id}
            type="button"
            tabIndex={-1}
            className={`circle${lit ? ' circle-target' : ''}`}
            data-testid={`key-${id}`}
            data-target={lit || undefined}
            aria-label={
              input.code === ITEM_LETTER_KEY
                ? input.key
                : keyName(input.code, language)
            }
            onPointerDown={(e) => {
              e.stopPropagation();
              onPress(e, input);
            }}
          >
            {lit ? <span className="key-glow" /> : null}
            <KeyFace
              code={input.code}
              label={
                input.code === ITEM_LETTER_KEY
                  ? input.key
                  : keyLabel(input.code, language)
              }
            />
          </button>
        );
      })}
    </div>
  );
}

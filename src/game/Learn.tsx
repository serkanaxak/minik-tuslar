import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { TOPICS } from '../content';
import { ANSWER_PATHS } from '../content/learn';
import type { LearnLevel, LearnTopicId } from '../content/learn';
import { BEAR_FACES, LIFE } from '../content/life';
import { NAME_CLIP } from '../audio/nameClip';
import { noopAudio } from '../audio/port';
import type { AudioPort } from '../audio/port';
import { lightTone } from '../domain/color';
import { learnScript, moveImage } from '../domain/learn';
import type { RawPress } from '../domain/learn';
import { lifeScript } from '../domain/life';
import { preloadPlan } from '../domain/settings';
import type { ProfileSettings } from '../domain/settings';
import { tr } from '../i18n/tr';
import { watchNameRecording } from '../storage/nameClip';
import { BigCursor, useBigCursor } from './BigCursor';
import { Bubbles, useBubbles } from './useBubbles';
import { Corner } from './Corner';
import { usePointerLock } from './pointerLock';
import { EMPTY_VIEW, createLearnRunner } from './learnRunner';
import type { View } from './learnRunner';

const TOUCH_QUERY = '(pointer: coarse) and (hover: none)';

/**
 * Öğrenme (D-031..D-037) ve Hayat Bilgisi (D-076) modu: kurallar
 * `domain/learn` ve `domain/life`, burada yalnız ekran.
 */
export function Learn({
  topic,
  level,
  settings,
  nameLetter = null,
  audio = noopAudio,
  active = true,
  onCornerHold,
  onActivity,
}: {
  /** Konu ve seviye yoksa Hayat Bilgisi oynanır */
  topic: LearnTopicId | null;
  level: LearnLevel | null;
  /** Ayar değişince bileşen yeniden kurulur. */
  settings: ProfileSettings;
  /** Adın ilk harfi (F8-E); yalnız oyun kurulurken okunur */
  nameLetter?: string | null;
  audio?: AudioPort;
  active?: boolean;
  onCornerHold?: () => void;
  onActivity?: (e: { key?: string }) => void;
}) {
  /** Adım id'si → zemin tonu (alt konunun rengi) */
  const tones = useMemo(() => {
    const items = TOPICS.find((t) => t.id === topic)?.items ?? [];
    return new Map(
      (level?.subtopics ?? []).flatMap((sub) => {
        const item = items.find((i) => i.id === sub.id);
        if (!item || !('hex' in item)) return [];
        const tone = lightTone(item.hex as string);
        return sub.steps.map((s) => [s.id, tone] as const);
      }),
    );
  }, [topic, level]);

  const activeRef = useRef(active);
  const activityRef = useRef(onActivity);
  const preloaded = useRef<HTMLImageElement[]>([]);
  const [view, setView] = useState<View>(EMPTY_VIEW);
  const { bubbles, pop } = useBubbles();
  const lockOnPress = usePointerLock(
    settings.pointerLock,
    active,
    view.mode !== null && ANSWER_PATHS[view.mode].onScreen,
  );
  const cursor = useBigCursor(active, view.mode, view.open);
  // Ayar değişince bileşen yeniden kurulur: sıra ve yürütücü bir kez yaratılır.
  const [script] = useState(() =>
    level
      ? learnScript(level, settings, nameLetter)
      : lifeScript(LIFE, settings),
  );
  const [runner] = useState(() =>
    createLearnRunner({
      topic,
      level,
      script,
      cooldownMs: settings.cooldownMs,
      audio,
      isTouch: () => window.matchMedia(TOUCH_QUERY).matches,
      onView: setView,
      onBubble: pop,
    }),
  );

  useLayoutEffect(() => {
    activeRef.current = active;
    activityRef.current = onActivity;
    runner.setActive(active);
  }, [active, onActivity, runner]);

  useEffect(() => {
    preloaded.current = preloadPlan(settings).images.map((path) => {
      const img = new Image();
      img.src = `${import.meta.env.BASE_URL}${path}`;
      return img;
    });
  }, [settings]);

  useEffect(() => () => runner.dispose(), [runner]);

  useEffect(
    () =>
      watchNameRecording((blob) => {
        runner.setNameClip(null);
        void audio.setClip?.(NAME_CLIP, blob).then((ok) => {
          if (ok) runner.setNameClip(NAME_CLIP);
        });
      }),
    [audio, runner],
  );

  // Dinleyici boyamayla aynı anda bağlanmalı (ilk tuş kaybolmasın).
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!activeRef.current) return;
      e.preventDefault();
      activityRef.current?.({ key: e.key });
      if (e.repeat) return;
      runner.press({ source: 'key', code: e.code, key: e.key });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [runner]);

  const press = (e: React.PointerEvent, raw: RawPress) => {
    if (!activeRef.current) return;
    activityRef.current?.({});
    lockOnPress(e);
    // Kilitliyken fare konumu donuk: baloncuk rastgele yerde.
    runner.press(
      raw,
      document.pointerLockElement
        ? undefined
        : {
            x: (e.clientX / window.innerWidth) * 100,
            y: (e.clientY / window.innerHeight) * 100,
          },
    );
  };

  const { step, mode, control, speaking } = view;
  const move = step?.kind === 'move' ? step : null;
  // Oklu hareketler yükselir ya da alçalır, diğerlerinin kendi canlandırması var
  const motion = move && (move.key === 'space' ? move.moveType : move.key);
  const tone = step ? tones.get(step.toneId ?? step.id) : undefined;
  const question =
    step?.kind === 'question' && step.answer === 'letter' ? step : null;
  // Bir arada çizilenler: grubun örnekleri (D-047) ya da sayım (D-044).
  const count = step?.count ?? 1;
  /** Hayat Bilgisi'nin poz ve nesneleri: hepsi sahnede durur, yavaşça solar */
  const scene = useMemo(() => {
    const steps = script.steps.filter((s) => s.face);
    return {
      faces: [...new Set(steps.map((s) => s.face!))],
      things: [...new Set(steps.flatMap((s) => s.image ?? []))],
    };
  }, [script]);
  const pictures =
    step?.group ?? (count > 1 ? Array<string>(count).fill(step!.image!) : null);

  return (
    <main
      className={`stage learn${level ? '' : ' learn-life'}${cursor.shown ? ' big-cursor' : ''}`}
      style={tone ? { backgroundColor: tone } : undefined}
      aria-label={tr.appName}
      data-line={view.line ?? undefined}
      data-speaking={speaking}
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => press(e, { source: 'other' })}
    >
      <div className="learn-main">
        {step?.face ? (
          <div
            className={`life${step.image ? ' life-pair' : ''}`}
            data-testid="item"
            data-step-id={step.id}
            data-face={step.face}
            role="img"
            aria-label={step.text.replace('{ad}, ', '')}
          >
            <div
              className={`life-bear${view.moved && motion ? ` item-${motion}` : ''}`}
            >
              {scene.faces.map((face) => (
                <img
                  key={face}
                  className={face === step.face ? 'life-shown' : undefined}
                  src={`${import.meta.env.BASE_URL}${BEAR_FACES[face]}`}
                  alt=""
                  draggable={false}
                />
              ))}
            </div>
            {scene.things.map((image) => (
              <img
                key={image}
                className={`life-thing${image === step.image ? ' life-shown' : ''}`}
                src={`${import.meta.env.BASE_URL}${image}`}
                alt=""
                draggable={false}
              />
            ))}
          </div>
        ) : step && pictures ? (
          <div
            key={step.id}
            className={step.group ? 'learn-group' : 'learn-count'}
            data-testid="item"
            data-step-id={step.id}
            role="img"
            aria-label={step.text.replace('{ad}, ', '')}
            style={
              step.group
                ? undefined
                : ({ '--columns': Math.min(count, 5) } as React.CSSProperties)
            }
          >
            {pictures.map((image, i) => (
              <img
                key={i}
                data-testid={step.group ? 'group-image' : 'count-image'}
                src={`${import.meta.env.BASE_URL}${image}`}
                alt=""
                aria-hidden="true"
                draggable={false}
              />
            ))}
          </div>
        ) : step?.glyph ? (
          <div
            key={step.id}
            className="item learn-glyph"
            data-testid="item"
            data-step-id={step.id}
            role="img"
            aria-label={step.text.replace('{ad}, ', '')}
          >
            {step.glyph}
          </div>
        ) : step ? (
          <img
            key={step.id}
            className={`item${view.moved && motion ? ` item-${motion}` : ''}`}
            data-testid="item"
            data-step-id={step.id}
            src={`${import.meta.env.BASE_URL}${step.image}`}
            alt={step.text.replace('{ad}, ', '')}
            draggable={false}
          />
        ) : (
          <div className="shape" aria-hidden="true" />
        )}
      </div>
      {mode && question && (mode === 'letter' || mode === 'letterTouch') ? (
        <LetterTargets
          letter={question.letter}
          other={question.other}
          touch={mode === 'letterTouch'}
          hints={view.hints}
          className={`targets${speaking ? ' targets-waiting' : ''}${view.open ? '' : ' targets-closed'}`}
          onPress={(e, answer) => press(e, { source: 'shape', answer })}
        />
      ) : mode && mode !== 'letter' && mode !== 'letterTouch' ? (
        <div
          className={`targets${speaking ? ' targets-waiting' : ''}${view.open ? '' : ' targets-closed'}`}
          data-testid="targets"
          data-mode={mode}
        >
          {(['yes', 'no'] as const).map((answer) => {
            const content = (
              <>
                {view.hints > 0 ? (
                  <span key={view.hints} className="target-glow" />
                ) : null}
                <img
                  src={`${import.meta.env.BASE_URL}${ANSWER_PATHS[mode][answer]}`}
                  alt=""
                  draggable={false}
                />
              </>
            );
            const className = `target${view.cue === answer ? ' target-cued' : ''}`;
            // Tuş çizimlerine dokunulmaz (D-037): basış sahneye gider.
            return !ANSWER_PATHS[mode].onScreen ? (
              <span
                key={answer}
                className={className}
                data-testid={`target-${answer}`}
              >
                {content}
              </span>
            ) : (
              <button
                key={answer}
                type="button"
                tabIndex={-1}
                className={className}
                data-testid={`target-${answer}`}
                aria-label={answer === 'yes' ? tr.answerYes : tr.answerNo}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  press(e, { source: 'shape', answer });
                }}
              >
                {content}
              </button>
            );
          })}
        </div>
      ) : null}
      {control && move ? (
        <div
          className={`targets${speaking ? ' targets-waiting' : ''}${view.open ? '' : ' targets-closed'}`}
          data-testid="targets"
          data-mode={move.key === 'space' ? 'move-space' : `arrow-${move.key}`}
        >
          {control === 'button' ? (
            <button
              type="button"
              tabIndex={-1}
              className={`target${view.cue ? ' target-cued' : ''}`}
              aria-label={
                { up: tr.arrowUp, down: tr.arrowDown, space: tr.greenCircle }[
                  move.key
                ]
              }
              onPointerDown={(e) => {
                e.stopPropagation();
                press(e, { source: 'button' });
              }}
            >
              <img
                src={`${import.meta.env.BASE_URL}${moveImage(move.key, true)}`}
                alt=""
                draggable={false}
              />
            </button>
          ) : (
            // Tuş çizimine dokunulmaz (D-037): basış sahneye gider.
            <span className={`target${view.cue ? ' target-cued' : ''}`}>
              <img
                src={`${import.meta.env.BASE_URL}${moveImage(move.key, false)}`}
                alt=""
                draggable={false}
              />
            </span>
          )}
        </div>
      ) : null}
      {step?.kind === 'outro' ? (
        <div className="learn-dim" data-testid="dim" />
      ) : null}
      <Bubbles list={bubbles} />
      <BigCursor
        cursorRef={cursor.ref}
        shown={cursor.shown}
        age={level ? level.age : LIFE.common.age}
      />
      {active && onCornerHold ? <Corner onHold={onCornerHold} /> : null}
    </main>
  );
}

/**
 * Harf sorusu (D-053): masaüstünde sorulan harf yalnız gösterilir, dokunmatikte
 * iki harften seçilir (sıra alfabetik: doğru harf hep aynı yanda durmaz). İpucu
 * parlaması sorulan harftedir.
 */
function LetterTargets({
  letter,
  other,
  touch,
  hints,
  className,
  onPress,
}: {
  letter: string;
  other: string;
  touch: boolean;
  hints: number;
  className: string;
  onPress: (e: React.PointerEvent, answer: 'yes' | 'no') => void;
}) {
  const shown = touch
    ? [letter, other].sort((a, b) => a.localeCompare(b, 'tr'))
    : [letter];
  return (
    <div
      className={className}
      data-testid="targets"
      data-mode={touch ? 'letterTouch' : 'letter'}
    >
      {shown.map((char) => {
        const answer = char === letter ? 'yes' : 'no';
        const content = (
          <>
            {hints > 0 && answer === 'yes' ? (
              <span key={hints} className="target-glow" />
            ) : null}
            <span className="target-letter">{char}</span>
          </>
        );
        return touch ? (
          <button
            key={char}
            type="button"
            tabIndex={-1}
            className="target"
            data-testid={`target-${answer}`}
            aria-label={char}
            onPointerDown={(e) => {
              e.stopPropagation();
              onPress(e, answer);
            }}
          >
            {content}
          </button>
        ) : (
          // Tuş gibi: harfe dokunulmaz, basış sahneye gider.
          <span key={char} className="target" data-testid={`target-${answer}`}>
            {content}
          </span>
        );
      })}
    </div>
  );
}

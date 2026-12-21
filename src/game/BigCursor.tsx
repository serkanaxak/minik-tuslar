/** Büyük fare imleci: CSS `cursor` ~128 px ile sınırlı olduğu için kendimiz çizeriz. */
import { useEffect, useRef, useState } from 'react';
import { ANSWER_PATHS } from '../content/learn';
import type { AnswerMode } from '../content/learn';
import { bigCursorWanted, cursorFactor } from '../domain/bigCursor';
import { DESKTOP_QUERY } from './pointerLock';

/**
 * Konumu her harekette render etmeden `ref` ile taşır. `shown` yalnız soru
 * açıkken ve ilk fare olayından sonra doğrudur.
 */
export function useBigCursor(
  active: boolean,
  mode: AnswerMode | null,
  open: boolean,
) {
  const ref = useRef<HTMLDivElement>(null);
  const [pointerType, setPointerType] = useState<string | null>(null);
  const tracking =
    active && open && mode !== null && ANSWER_PATHS[mode].onScreen;

  useEffect(() => {
    if (!tracking) return;
    const onPointer = (e: PointerEvent) => {
      // Kilit henüz bırakılmadıysa konum donuktur.
      if (document.pointerLockElement || !ref.current) return;
      ref.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      setPointerType(e.pointerType);
    };
    const onOut = (e: PointerEvent) => {
      if (e.relatedTarget === null) setPointerType(null);
    };
    window.addEventListener('pointermove', onPointer, true);
    window.addEventListener('pointerdown', onPointer, true);
    document.addEventListener('pointerout', onOut);
    return () => {
      window.removeEventListener('pointermove', onPointer, true);
      window.removeEventListener('pointerdown', onPointer, true);
      document.removeEventListener('pointerout', onOut);
      setPointerType(null);
    };
  }, [tracking]);

  const shown = bigCursorWanted({
    desktop: window.matchMedia(DESKTOP_QUERY).matches,
    active,
    mode,
    open,
    pointerType,
  });
  return { ref, shown };
}

/** Tıklayan uç sol üstte (0,0); yalnız uç seçer, çizim tıklamayı yutmaz. */
export function BigCursor({
  cursorRef,
  shown,
  age,
}: {
  cursorRef: React.Ref<HTMLDivElement>;
  shown: boolean;
  age: number;
}) {
  return (
    <div
      ref={cursorRef}
      className={`big-pointer${shown ? ' big-pointer-shown' : ''}`}
      style={{ '--factor': cursorFactor(age) } as React.CSSProperties}
      aria-hidden="true"
    >
      <svg data-testid="big-cursor" viewBox="-8 -8 100 100">
        <path
          d="M0 0V76L19 59L33 89L49 82L35 53H61Z"
          fill="#8e5bb5"
          stroke="#2b2b2b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle r="6" fill="#fff" stroke="#2b2b2b" strokeWidth="3" />
      </svg>
    </div>
  );
}

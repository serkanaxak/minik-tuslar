import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HOLD_MS } from '../domain/lock';

/** Sağ üst köşe: 3 sn basılı tutunca ebeveyn sorusu. Normal basış yine öğe gösterir. */
export function Corner({ onHold }: { onHold: () => void }) {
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

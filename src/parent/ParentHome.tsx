import { useEffect, useRef } from 'react';
import { tr } from '../i18n/tr';

/** Asgari ebeveyn ekranı; ayarlar F4'te gelir. */
export function ParentHome({
  onResume,
  onEnd,
}: {
  onResume: () => void;
  onEnd: () => void;
}) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), []);
  return (
    <div className="overlay overlay-solid" data-testid="parent-home">
      <section className="parent" aria-labelledby="parent-title">
        <h1 id="parent-title">{tr.parentTitle}</h1>
        <div className="dialog-actions">
          <button
            ref={first}
            type="button"
            className="btn btn-primary"
            onClick={onResume}
          >
            {tr.resumeGame}
          </button>
          <button type="button" className="btn" onClick={onEnd}>
            {tr.endGame}
          </button>
        </div>
      </section>
    </div>
  );
}

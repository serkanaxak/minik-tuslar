import { useEffect, useRef } from 'react';
import { tr } from '../i18n/tr';
import './parent.css';

/**
 * "Nasıl oynanır" (ebeveyn için, D-040). İlk "Oyuna başla"da `onStart` ile
 * (Atla / Başla oyunu başlatır), başlat ekranından `onClose` ile açılır.
 */
export function HowTo(
  props: { onStart: () => void } | { onClose: () => void },
) {
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => primary.current?.focus({ preventScroll: true }), []);

  return (
    <div className="overlay overlay-solid parent-scroll" data-testid="how-to">
      <section className="parent howto" aria-labelledby="howto-title">
        <h1 id="howto-title">{tr.howToTitle}</h1>
        <ul>
          <li>{tr.howToPlay}</li>
          <li>{tr.howToModes}</li>
          <li>
            {tr.exitHint}. {tr.howToExit}
          </li>
          <li>{tr.howToSettings}</li>
        </ul>
        <div className="dialog-actions">
          {'onStart' in props ? (
            <>
              <button type="button" className="btn" onClick={props.onStart}>
                {tr.skip}
              </button>
              <button
                ref={primary}
                type="button"
                className="btn btn-primary"
                onClick={props.onStart}
              >
                {tr.begin}
              </button>
            </>
          ) : (
            <button
              ref={primary}
              type="button"
              className="btn btn-primary"
              onClick={props.onClose}
            >
              {tr.close}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

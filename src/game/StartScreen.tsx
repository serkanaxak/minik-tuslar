import { tr } from '../i18n/tr';

/** Metinsiz büyük "oynat" dairesi (≥ 96 px). Erişilebilir ad ebeveyn içindir. */
export function StartScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="start" data-testid="start-screen">
      <button
        type="button"
        className="start-button"
        data-testid="start-button"
        aria-label={tr.start}
        onClick={onStart}
      >
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <polygon points="38,28 38,72 74,50" fill="currentColor" />
        </svg>
      </button>
      <p className="start-hint" data-testid="exit-hint">
        {tr.exitHint}
      </p>
    </div>
  );
}

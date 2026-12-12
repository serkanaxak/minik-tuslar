import { tr } from '../i18n/tr';

/** Metinsiz büyük "oynat" dairesi (≥ 96 px). Erişilebilir ad ebeveyn içindir. */
export function StartScreen({
  onStart,
  onSettings,
}: {
  onStart: () => void;
  /** Kilit sorusunu açar; ayarlar soru cevaplanmadan açılmaz. */
  onSettings: () => void;
}) {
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
      <button
        type="button"
        className="settings-button"
        data-testid="settings-button"
        aria-label={tr.settings}
        onClick={onSettings}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="3.2" />
          <circle cx="12" cy="12" r="7" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
        </svg>
      </button>
    </div>
  );
}

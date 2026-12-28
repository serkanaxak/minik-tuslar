import { tr } from '../i18n/tr';

/**
 * Başlat ekranı (D-040): oynat dairesi + "Oyuna başla" tek düğme (≥ 96 px);
 * altında ebeveyn için Ayarlar ve Nasıl oynanır. Çocuk yazı okumadan oynatabilir.
 * En üstte küçük logo (D-075); çok alçak ekranda gizlenir.
 */
export function StartScreen({
  onStart,
  onSettings,
  onHowTo,
}: {
  onStart: () => void;
  onSettings: () => void;
  onHowTo: () => void;
}) {
  return (
    <div className="start" data-testid="start-screen">
      <img
        className="start-logo"
        data-testid="start-logo"
        src="/icons/logo.svg"
        alt={tr.appName}
        width="1440"
        height="262"
        draggable={false}
      />
      <div className="start-main">
        <button
          type="button"
          className="start-button"
          data-testid="start-button"
          onClick={onStart}
        >
          <span className="start-circle">
            <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
              <polygon points="38,28 38,72 74,50" fill="currentColor" />
            </svg>
          </span>
          {tr.start}
        </button>
        <div className="start-actions">
          <button
            type="button"
            className="btn"
            data-testid="settings-button"
            onClick={onSettings}
          >
            {tr.settings}
          </button>
          <button type="button" className="btn" onClick={onHowTo}>
            {tr.howToTitle}
          </button>
        </div>
      </div>
      <p className="start-hint" data-testid="exit-hint">
        {tr.exitHint}
      </p>
    </div>
  );
}

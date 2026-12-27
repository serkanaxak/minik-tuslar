import { useEffect, useRef } from 'react';
import credits from '../content/sfx-credits.json';
import type { ProfileSettings } from '../domain/settings';
import { tr } from '../i18n/tr';
import { NameForm } from './NameForm';
import { SettingsForm } from './SettingsForm';
import type { LevelOptions } from './SettingsForm';
import './parent.css';

/**
 * Ebeveyn ayar ekranı (oyun içi ve başlat ekranı). Profiller ve diğer ayarlar
 * F4'te. Tek sayfa (D-040): mod en üstte; odak başlıkta, Tab moda gider.
 */
export function ParentHome({
  settings,
  onChange,
  levels,
  storageFailed,
  actions,
}: {
  settings: ProfileSettings;
  onChange: (next: ProfileSettings) => void;
  levels: LevelOptions;
  storageFailed: boolean;
  actions: readonly { label: string; onClick: () => void }[];
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);

  return (
    <div
      className="overlay overlay-solid parent-scroll"
      data-testid="parent-home"
    >
      <section className="parent" aria-labelledby="parent-title">
        <h1 id="parent-title" ref={title} tabIndex={-1}>
          {tr.parentTitle}
        </h1>
        <SettingsForm settings={settings} onChange={onChange} levels={levels} />
        <NameForm />
        <Credits />
        {storageFailed ? <p role="status">{tr.storageFailed}</p> : null}
        <div className="dialog-actions">
          {actions.map((action, i) => (
            <button
              key={action.label}
              type="button"
              className={i === 0 ? 'btn btn-primary' : 'btn'}
              onClick={action.onClick}
            >
              {action.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

/** Doğal seslerin atıfları (CC-BY/SA, D-022). Bağlantı değil düz metin. */
function Credits() {
  return (
    <details className="credits">
      <summary>{tr.licensesTitle}</summary>
      <p>{tr.licensesNote}</p>
      <ul>
        {credits.map((c) => (
          <li key={c.key}>
            “{c.title}” — {c.author} — {c.license} ({c.licenseUrl}) — {c.page}
          </li>
        ))}
      </ul>
    </details>
  );
}

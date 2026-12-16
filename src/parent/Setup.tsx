import { useEffect, useRef, useState } from 'react';
import type { ProfileSettings } from '../domain/settings';
import { tr } from '../i18n/tr';
import {
  LanguageField,
  LearnFields,
  ModeField,
  TopicField,
} from './SettingsForm';
import './parent.css';

/**
 * İlk açılış kurulumu (D-028, ebeveyn için, kilitsiz): konu → mod → dil (öğrenmede
 * alt konu + yaş) → oyna.
 * Seçimler hemen saklanır; bayrağı `onPlay` yazar.
 */
export function Setup({
  settings,
  onChange,
  storageFailed,
  onPlay,
}: {
  settings: ProfileSettings;
  onChange: (next: ProfileSettings) => void;
  storageFailed: boolean;
  onPlay: () => void;
}) {
  const [step, setStep] = useState(0);
  const steps = [
    TopicField,
    ModeField,
    settings.mode === 'learn' ? LearnFields : LanguageField,
  ];
  const Field = steps[step];
  const title = useRef<HTMLHeadingElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  // Adım değişince odak başa (ya da Oyna'ya): klavyeyle akış kopmaz.
  useEffect(() => (play.current ?? title.current)?.focus(), [step]);

  return (
    <div className="overlay overlay-solid parent-scroll" data-testid="setup">
      <section className="parent" aria-labelledby="setup-title">
        <h1 id="setup-title" ref={title} tabIndex={-1}>
          {tr.setupTitle} {step + 1}/{steps.length + 1}
        </h1>
        {Field ? (
          <Field settings={settings} onChange={onChange} />
        ) : (
          <p className="start-hint" data-testid="exit-hint">
            {tr.exitHint}
          </p>
        )}
        {storageFailed ? <p role="status">{tr.storageFailed}</p> : null}
        <div className="dialog-actions">
          {step > 0 ? (
            <button
              key="back"
              type="button"
              className="btn"
              onClick={() => setStep(step - 1)}
            >
              {tr.back}
            </button>
          ) : null}
          {Field ? (
            <button
              key="next"
              type="button"
              className="btn btn-primary"
              onClick={() => setStep(step + 1)}
            >
              {tr.next}
            </button>
          ) : (
            <button
              key="play"
              ref={play}
              type="button"
              className="btn btn-primary"
              onClick={onPlay}
            >
              {tr.play}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { TOPICS } from '../content';
import credits from '../content/sfx-credits.json';
import type { TopicId } from '../content';
import type { ProfileSettings } from '../domain/settings';
import { tr } from '../i18n/tr';
import './parent.css';

const TOPIC_LABELS: Record<TopicId, string> = {
  animals: tr.topicAnimals,
  colors: tr.topicColors,
  vehicles: tr.topicVehicles,
  numbers: tr.topicNumbers,
};

/** Asgari ebeveyn ekranı: konu, mod, dil. Profiller ve diğer ayarlar F4'te. */
export function ParentHome({
  settings,
  onChange,
  storageFailed,
  onResume,
  onEnd,
}: {
  settings: ProfileSettings;
  onChange: (next: ProfileSettings) => void;
  storageFailed: boolean;
  onResume: () => void;
  onEnd: () => void;
}) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), []);

  const toggleTopic = (id: TopicId) => {
    const topics = TOPICS.map((t) => t.id).filter(
      (t) => settings.topics.includes(t) !== (t === id),
    );
    // En az bir konu seçili kalır.
    if (topics.length > 0) onChange({ ...settings, topics });
  };

  return (
    <div
      className="overlay overlay-solid parent-scroll"
      data-testid="parent-home"
    >
      <section className="parent" aria-labelledby="parent-title">
        <h1 id="parent-title">{tr.parentTitle}</h1>
        <fieldset className="choices">
          <legend>{tr.topicLegend}</legend>
          {TOPICS.map((t) => (
            <label key={t.id}>
              <input
                type="checkbox"
                checked={settings.topics.includes(t.id)}
                onChange={() => toggleTopic(t.id)}
              />
              {TOPIC_LABELS[t.id]}
            </label>
          ))}
        </fieldset>
        <Radios
          legend={tr.modeLegend}
          name="mode"
          value={settings.mode}
          options={[
            ['next', tr.modeNext],
            ['letter', tr.modeLetter],
          ]}
          onSelect={(mode) => onChange({ ...settings, mode })}
        />
        <Radios
          legend={tr.languageLegend}
          name="language"
          value={settings.language}
          options={[
            ['tr', tr.languageTr],
            ['en', tr.languageEn],
            ['both', tr.languageBoth],
          ]}
          onSelect={(language) => onChange({ ...settings, language })}
        />
        <Credits />
        {storageFailed ? <p role="status">{tr.storageFailed}</p> : null}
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

function Radios<T extends string>({
  legend,
  name,
  value,
  options,
  onSelect,
}: {
  legend: string;
  name: string;
  value: string;
  options: readonly (readonly [T, string])[];
  onSelect: (value: T) => void;
}) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map(([option, label]) => (
        <label key={option}>
          <input
            type="radio"
            name={name}
            checked={value === option}
            onChange={() => onSelect(option)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

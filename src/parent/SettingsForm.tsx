import { TOPICS } from '../content';
import type { TopicId } from '../content';
import type { ProfileSettings } from '../domain/settings';
import { tr } from '../i18n/tr';

const TOPIC_LABELS: Record<TopicId, string> = {
  animals: tr.topicAnimals,
  colors: tr.topicColors,
  vehicles: tr.topicVehicles,
  numbers: tr.topicNumbers,
};

interface FieldProps {
  settings: ProfileSettings;
  onChange: (next: ProfileSettings) => void;
}

/** Bütün ayarlar. Kurulum aynı alanları adım adım gösterir (sıra hariç). */
export function SettingsForm(props: FieldProps) {
  return (
    <>
      <TopicField {...props} />
      {props.settings.topics.length > 1 ? <OrderField {...props} /> : null}
      <ModeField {...props} />
      <LanguageField {...props} />
    </>
  );
}

export function TopicField({ settings, onChange }: FieldProps) {
  const toggle = (id: TopicId) => {
    const topics = TOPICS.map((t) => t.id).filter(
      (t) => settings.topics.includes(t) !== (t === id),
    );
    // En az bir konu seçili kalır.
    if (topics.length > 0) onChange({ ...settings, topics });
  };

  return (
    <fieldset className="choices">
      <legend>{tr.topicLegend}</legend>
      {TOPICS.map((t) => (
        <label key={t.id}>
          <input
            type="checkbox"
            checked={settings.topics.includes(t.id)}
            onChange={() => toggle(t.id)}
          />
          {TOPIC_LABELS[t.id]}
        </label>
      ))}
    </fieldset>
  );
}

function OrderField({ settings, onChange }: FieldProps) {
  return (
    <Radios
      legend={tr.orderLegend}
      name="order"
      value={settings.order}
      options={[
        ['mixed', tr.orderMixed],
        ['byTopic', tr.orderByTopic],
      ]}
      onSelect={(order) => onChange({ ...settings, order })}
    />
  );
}

export function ModeField({ settings, onChange }: FieldProps) {
  return (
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
  );
}

export function LanguageField({ settings, onChange }: FieldProps) {
  return (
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

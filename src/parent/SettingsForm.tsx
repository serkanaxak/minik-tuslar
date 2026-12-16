import { TOPICS } from '../content';
import type { TopicId } from '../content';
import { LEARN, getLearnLevel } from '../content/learn';
import { learnTopic } from '../domain/learn';
import { normalizeSettings } from '../domain/settings';
import type { LearnSettings, ProfileSettings } from '../domain/settings';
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
      {props.settings.topics.length > 1 && props.settings.mode !== 'learn' ? (
        <OrderField {...props} />
      ) : null}
      <ModeField {...props} />
      {props.settings.mode === 'learn' ? (
        <>
          <LearnFields {...props} />
          <OnEndField {...props} />
        </>
      ) : (
        <LanguageField {...props} />
      )}
    </>
  );
}

export function TopicField({ settings, onChange }: FieldProps) {
  const toggle = (id: TopicId) => {
    const topics = TOPICS.map((t) => t.id).filter(
      (t) => settings.topics.includes(t) !== (t === id),
    );
    // En az bir konu seçili kalır.
    // Anlatımlı konu kalkarsa öğrenme ayarları da düzelir (D-033).
    if (topics.length > 0) {
      onChange(normalizeSettings({ ...settings, topics }));
    }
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
  const noLearn = learnTopic(settings) === null;
  return (
    <Radios
      legend={tr.modeLegend}
      name="mode"
      value={settings.mode}
      options={[
        ['next', tr.modeNext],
        ['letter', tr.modeLetter],
        ['learn', tr.modeLearn],
      ]}
      disabled={noLearn ? 'learn' : undefined}
      hint={noLearn ? tr.modeLearnHint : undefined}
      onSelect={(mode) => onChange({ ...settings, mode })}
    />
  );
}

/** Alt konu ve yaş (D-033); yalnız anlatımlı konu seçiliyken gösterilir. */
export function LearnFields({ settings, onChange }: FieldProps) {
  const topic = learnTopic(settings);
  const level = topic ? getLearnLevel(topic, settings.learn.age) : null;
  if (!topic || !level) return null;
  const items = TOPICS.find((t) => t.id === topic)!.items;
  const set = (learn: Partial<LearnSettings>) =>
    onChange({ ...settings, learn: { ...settings.learn, ...learn } });
  return (
    <>
      <Radios
        legend={tr.subtopicLegend}
        name="subtopic"
        value={settings.learn.subtopic ?? ''}
        options={[
          ...level.subtopics.map(
            (s) =>
              [s.id, items.find((i) => i.id === s.id)?.tr ?? s.id] as const,
          ),
          ['', tr.subtopicMixed] as const,
        ]}
        onSelect={(id) => set({ subtopic: id || null })}
      />
      <Radios
        legend={tr.ageLegend}
        name="age"
        value={String(settings.learn.age)}
        options={(LEARN[topic] ?? []).map(
          (l) => [String(l.age), `${l.age} ${tr.ageUnit}`] as const,
        )}
        onSelect={(age) => set({ age: Number(age) })}
      />
    </>
  );
}

function OnEndField({ settings, onChange }: FieldProps) {
  return (
    <Radios
      legend={tr.onEndLegend}
      name="onEnd"
      value={settings.learn.onEnd}
      options={[
        ['next', tr.onEndNext],
        ['stop', tr.onEndStop],
      ]}
      onSelect={(onEnd) =>
        onChange({ ...settings, learn: { ...settings.learn, onEnd } })
      }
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
  disabled,
  hint,
  onSelect,
}: {
  legend: string;
  name: string;
  value: string;
  options: readonly (readonly [T, string])[];
  disabled?: T;
  hint?: string;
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
            disabled={option === disabled}
            onChange={() => onSelect(option)}
          />
          {label}
        </label>
      ))}
      {hint ? <p className="choices-hint">{hint}</p> : null}
    </fieldset>
  );
}

import { useState } from 'react';
import { TOPICS } from '../content';
import type { TopicId } from '../content';
import { GUIDES, guideById } from '../content/guides';
import { LEARN, getLearnLevel } from '../content/learn';
import type { LearnTopicId } from '../content/learn';
import { normalizeSettings } from '../domain/settings';
import type { LearnSettings, ProfileSettings } from '../domain/settings';
import type { CustomLevel } from '../domain/customLevels';
import { tr } from '../i18n/tr';
import { CustomLevels } from './CustomLevels';
import { TOPIC_LABELS } from './topicLabels';

interface FieldProps {
  settings: ProfileSettings;
  onChange: (next: ProfileSettings) => void;
}

/** Bölüm modunun ayar dışında tutulan seçimleri (F3-D). */
export interface LevelOptions {
  /** Profildeki rehber kimliği */
  companion: string;
  onCompanion: (id: string) => void;
  /** Bölüm ilerlemesini siler */
  onRestart: () => void;
  /** Ebeveynin bölümleri, eklenme sırasıyla (D-074) */
  custom: readonly CustomLevel[];
  onSaveLevel: (level: CustomLevel) => void;
  onDeleteLevel: (id: string) => void;
}

/** Bütün ayarlar tek sayfa: mod en üstte, alanlar moda göre (D-040). */
export function SettingsForm({
  levels,
  ...props
}: FieldProps & { levels: LevelOptions }) {
  // Özel bölüm kendi konusuyla oynanır: ayardaki konu o zaman boşa olurdu.
  const ownTopics =
    props.settings.mode === 'levels' && levels.custom.length > 0;
  return (
    <>
      <ModeField {...props} />
      {props.settings.mode === 'learn' ? (
        <>
          <LearnFields {...props} />
          <OnEndField {...props} />
          <MovesField {...props} />
        </>
      ) : (
        <>
          {ownTopics ? null : <TopicField {...props} />}
          {!ownTopics && props.settings.topics.length > 1 ? (
            <OrderField {...props} />
          ) : null}
          <LanguageField {...props} />
          {props.settings.mode === 'levels' ? (
            <>
              <CustomLevels
                levels={levels.custom}
                language={props.settings.language}
                onSave={levels.onSaveLevel}
                onDelete={levels.onDeleteLevel}
              />
              <GuideField {...levels} />
              <WrongKeySoundField {...props} />
              <RestartField onRestart={levels.onRestart} />
            </>
          ) : null}
        </>
      )}
      <PointerLockField {...props} />
    </>
  );
}

function TopicField({ settings, onChange }: FieldProps) {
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

function ModeField({ settings, onChange }: FieldProps) {
  return (
    <Radios
      legend={tr.modeLegend}
      name="mode"
      value={settings.mode}
      options={[
        ['next', tr.modeNext],
        ['letter', tr.modeLetter],
        ['levels', tr.modeLevels],
        ['learn', tr.modeLearn],
      ]}
      onSelect={(mode) => onChange({ ...settings, mode })}
    />
  );
}

/** Öğrenme konusu, alt konu ve yaş (D-033, D-040). */
function LearnFields({ settings, onChange }: FieldProps) {
  const { topic, age } = settings.learn;
  const level = getLearnLevel(topic, age);
  if (!level) return null;
  // Harfler konusunun öğesi yok: alt konular etiketli
  const items = TOPICS.find((t) => t.id === topic)?.items ?? [];
  // Sayılarda da: kendi adının harfi orada da sorulur (F8-E).
  const hasLetters = level.subtopics.some((s) =>
    s.steps.some(
      (step) => step.kind === 'question' && step.answer === 'letter',
    ),
  );
  // Konu değişince yaş ve alt konu o konuda geçerli olana iner (Harfler: 3 yaş)
  const set = (learn: Partial<LearnSettings>) =>
    onChange(
      normalizeSettings({
        ...settings,
        learn: { ...settings.learn, ...learn },
      }),
    );
  return (
    <>
      <Radios
        legend={tr.learnTopicLegend}
        name="learnTopic"
        value={topic}
        options={(Object.keys(LEARN) as LearnTopicId[]).map(
          (id) => [id, TOPIC_LABELS[id]] as const,
        )}
        onSelect={(id) => set({ topic: id })}
      />
      <Radios
        legend={tr.subtopicLegend}
        name="subtopic"
        value={settings.learn.subtopic ?? ''}
        options={[
          ['', tr.subtopicMixed] as const,
          ...level.subtopics.map(
            (s) =>
              [
                s.id,
                s.label ?? items.find((i) => i.id === s.id)?.tr ?? s.id,
              ] as const,
          ),
        ]}
        onSelect={(id) => set({ subtopic: id || null })}
      />
      {topic === 'letters' ? <p>{tr.ownLetterNote}</p> : null}
      <Radios
        legend={tr.ageLegend}
        name="age"
        value={String(age)}
        options={(LEARN[topic] ?? []).map(
          (l) => [String(l.age), `${l.age} ${tr.ageUnit}`] as const,
        )}
        onSelect={(next) => set({ age: Number(next) })}
      />
      {hasLetters ? (
        <Radios
          legend={tr.letterSoundLegend}
          name="letterSound"
          value={settings.learn.letterSound}
          options={[
            ['name', tr.letterSoundName],
            ['sound', tr.letterSoundShort],
          ]}
          onSelect={(letterSound) => set({ letterSound })}
        />
      ) : null}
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

function MovesField({ settings, onChange }: FieldProps) {
  const { moves } = settings.learn;
  return (
    <fieldset className="choices">
      <legend>{tr.movesLegend}</legend>
      <label>
        <input
          type="checkbox"
          checked={moves}
          onChange={() =>
            onChange({
              ...settings,
              learn: { ...settings.learn, moves: !moves },
            })
          }
        />
        {tr.movesLabel}
      </label>
    </fieldset>
  );
}

function LanguageField({ settings, onChange }: FieldProps) {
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

function GuideField({ companion, onCompanion }: LevelOptions) {
  return (
    <fieldset className="choices guide-choices">
      <legend>{tr.guideLegend}</legend>
      {GUIDES.map((g) => (
        <label key={g.id}>
          <input
            type="radio"
            name="guide"
            checked={guideById(companion).id === g.id}
            onChange={() => onCompanion(g.id)}
          />
          <img src={`${import.meta.env.BASE_URL}${g.image}`} alt="" />
          {tr[g.nameKey]}
        </label>
      ))}
    </fieldset>
  );
}

function WrongKeySoundField({ settings, onChange }: FieldProps) {
  return (
    <fieldset className="choices">
      <legend>{tr.wrongKeyLegend}</legend>
      <label>
        <input
          type="checkbox"
          checked={settings.wrongKeySound}
          onChange={() =>
            onChange({ ...settings, wrongKeySound: !settings.wrongKeySound })
          }
        />
        {tr.wrongKeyLabel}
      </label>
    </fieldset>
  );
}

function RestartField({ onRestart }: { onRestart: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <fieldset className="choices">
      <legend>{tr.progressLegend}</legend>
      <button
        type="button"
        className="btn"
        onClick={() => {
          onRestart();
          setDone(true);
        }}
      >
        {tr.restart}
      </button>
      {/* Bölge hep sayfada durur ki metin gelince ekran okuyucu söylesin. */}
      <p className="restart-status" role="status">
        {done ? tr.restartDone : ''}
      </p>
    </fieldset>
  );
}

function PointerLockField({ settings, onChange }: FieldProps) {
  return (
    <fieldset className="choices">
      <legend>{tr.pointerLockLegend}</legend>
      <label>
        <input
          type="checkbox"
          checked={settings.pointerLock}
          onChange={() =>
            onChange({ ...settings, pointerLock: !settings.pointerLock })
          }
        />
        {tr.pointerLockLabel}
      </label>
    </fieldset>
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

import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, RefObject } from 'react';
import { TOPICS } from '../content';
import {
  DIGIT_KEYS,
  draftErrors,
  MAX_LEVEL_KEYS,
  MAX_LEVEL_NAME,
  newLevelId,
  SPECIAL_KEYS,
  toCustomLevel,
} from '../domain/customLevels';
import type {
  CustomLevel,
  DraftErrors,
  LevelDraft,
} from '../domain/customLevels';
import { LEVEL_GOAL } from '../content/levels';
import type { Language } from '../domain/settings';
import { keyboardRows, keyLabel, keyName } from '../game/keyboardLayout';
import { KeyFace } from '../game/KeyFace';
import { tr } from '../i18n/tr';
import { TOPIC_LABELS } from './topicLabels';

/** Ebeveynin bölümleri: liste, form ve yerinde silme onayı (F3-C, D-074). */
export function CustomLevels({
  levels,
  language,
  onSave,
  onDelete,
}: {
  levels: readonly CustomLevel[];
  language: Language;
  onSave: (level: CustomLevel) => void;
  onDelete: (id: string) => void;
}) {
  /** Açık form: düzenlenen kimlik ya da yeni bölüm için '' */
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const add = useRef<HTMLButtonElement>(null);
  /** Kapanan form ya da onaydan sonra odağın döneceği düğme */
  const focusNext = useRef<string | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const setFocus = (to: string) => (focusNext.current = to);

  // Hedef düğme ancak yeniden çizimden sonra sayfada.
  useEffect(() => {
    const focus = focusNext.current;
    if (focus === null) return;
    focusNext.current = null;
    const to =
      focus === 'add'
        ? add.current
        : list.current?.querySelector<HTMLElement>(
            `[data-focus="${CSS.escape(focus)}"]`,
          );
    to?.focus();
  });

  const open = (id: string) => {
    setStatus('');
    setDeleting(null);
    setEditing(id);
  };
  const close = (to: string) => {
    setEditing(null);
    setFocus(to);
  };
  const keep = (id: string) => {
    setDeleting(null);
    setFocus(`delete ${id}`);
  };

  const form = (level?: CustomLevel) => (
    <LevelForm
      key={level?.id ?? ''}
      level={level}
      language={language}
      onCancel={() => close(level ? `edit ${level.id}` : 'add')}
      onSave={(draft) => {
        const saved = toCustomLevel(
          level?.id ??
            newLevelId(
              Date.now(),
              levels.map((l) => l.id),
            ),
          draft,
        );
        if (!saved) return;
        onSave(saved);
        setStatus(`${tr.customSaved} (${saved.name})`);
        close(level ? `edit ${level.id}` : 'add');
      }}
    />
  );

  return (
    <fieldset className="choices custom-levels">
      <legend>{tr.customLegend}</legend>
      <p className="choices-hint">{tr.customHint}</p>
      {levels.length === 0 ? <p>{tr.customEmpty}</p> : null}
      <ol ref={list} className="level-list">
        {levels.map((level) => (
          <li key={level.id}>
            {editing === level.id ? (
              form(level)
            ) : (
              <>
                <p className="level-name">{level.name}</p>
                <p className="level-summary">
                  {TOPIC_LABELS[level.topic]} ·{' '}
                  {level.keys.map((c) => keyName(c, language)).join(', ')} ·{' '}
                  {tr.customKeysAndGoal.replace('{n}', String(level.goal))}
                </p>
                {deleting === level.id ? (
                  <div
                    className="level-actions level-confirm"
                    role="group"
                    aria-label={`${tr.customDelete}: ${level.name}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') keep(level.id);
                    }}
                  >
                    <p id={`ask-${level.id}`}>{tr.customDeleteAsk}</p>
                    <button
                      type="button"
                      className="btn"
                      aria-describedby={`ask-${level.id}`}
                      onClick={() => {
                        onDelete(level.id);
                        setDeleting(null);
                        setStatus(`${tr.customDeleted} (${level.name})`);
                        setFocus('add');
                      }}
                    >
                      {tr.customDeleteYes}
                    </button>
                    <button
                      // Güvenli seçenek odakta açılır.
                      autoFocus
                      type="button"
                      className="btn"
                      aria-describedby={`ask-${level.id}`}
                      onClick={() => keep(level.id)}
                    >
                      {tr.cancel}
                    </button>
                  </div>
                ) : (
                  <div className="level-actions">
                    <button
                      type="button"
                      className="btn"
                      data-focus={`edit ${level.id}`}
                      aria-label={`${tr.customEdit}: ${level.name}`}
                      onClick={() => open(level.id)}
                    >
                      {tr.customEdit}
                    </button>
                    <button
                      type="button"
                      className="btn"
                      data-focus={`delete ${level.id}`}
                      aria-label={`${tr.customDelete}: ${level.name}`}
                      onClick={() => {
                        setStatus('');
                        setEditing(null);
                        setDeleting(level.id);
                      }}
                    >
                      {tr.customDelete}
                    </button>
                  </div>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
      {editing === '' ? (
        form()
      ) : (
        <button
          ref={add}
          type="button"
          className="btn"
          onClick={() => open('')}
        >
          {tr.customAdd}
        </button>
      )}
      {/* Bölge hep sayfada durur ki metin gelince ekran okuyucu söylesin. */}
      <p className="restart-status" role="status">
        {status}
      </p>
    </fieldset>
  );
}

const ERRORS = {
  name: { empty: tr.customNameEmpty, long: tr.customNameLong },
  keys: { empty: tr.customKeysEmpty, many: tr.customKeysMany },
  goal: { range: tr.customGoalRange },
};

function LevelForm({
  level,
  language,
  onSave,
  onCancel,
}: {
  level?: CustomLevel;
  language: Language;
  onSave: (draft: LevelDraft) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<LevelDraft>(() => ({
    name: level?.name ?? '',
    topic: level?.topic ?? 'animals',
    keys: level?.keys ?? [],
    goal: String(level?.goal ?? LEVEL_GOAL),
  }));
  const [errors, setErrors] = useState<DraftErrors>({});
  const nameInput = useRef<HTMLInputElement>(null);
  const firstKey = useRef<HTMLInputElement>(null);
  const goalInput = useRef<HTMLInputElement>(null);

  useEffect(() => nameInput.current?.focus(), []);

  /** Gösterilen hata, düzeltilince hemen kalkar. */
  const change = (part: Partial<LevelDraft>) => {
    const next = { ...draft, ...part };
    setDraft(next);
    const now = draftErrors(next);
    setErrors((shown) => ({
      name: shown.name && now.name,
      keys: shown.keys && now.keys,
      goal: shown.goal && now.goal,
    }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = draftErrors(draft);
    setErrors(found);
    const first = found.name
      ? nameInput
      : found.keys
        ? firstKey
        : found.goal
          ? goalInput
          : null;
    if (first) first.current?.focus();
    else onSave(draft);
  };

  const describe = (field: keyof DraftErrors, ...more: string[]) =>
    [...more, errors[field] ? `${id}-${field}` : ''].join(' ').trim() ||
    undefined;
  const error = <K extends keyof DraftErrors>(field: K) => {
    const kind = errors[field];
    return kind ? (
      <p className="field-error" id={`${id}-${field}`} role="alert">
        {(ERRORS[field] as Record<string, string>)[kind]}
      </p>
    ) : null;
  };

  return (
    <form
      className="level-form"
      noValidate
      onSubmit={submit}
      aria-labelledby={`${id}-title`}
    >
      <h2 id={`${id}-title`}>
        {level ? tr.customEditTitle : tr.customNewTitle}
      </h2>
      <label className="name-field">
        {tr.customName}
        <input
          ref={nameInput}
          type="text"
          value={draft.name}
          maxLength={MAX_LEVEL_NAME}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={errors.name !== undefined}
          aria-describedby={describe('name')}
          onChange={(e) => change({ name: e.target.value })}
        />
      </label>
      {error('name')}
      <fieldset className="choices">
        <legend>{tr.topicLegend}</legend>
        {TOPICS.map((t) => (
          <label key={t.id}>
            <input
              type="radio"
              name={`${id}-topic`}
              checked={draft.topic === t.id}
              onChange={() => change({ topic: t.id })}
            />
            {TOPIC_LABELS[t.id]}
          </label>
        ))}
      </fieldset>
      <KeyPicker
        keys={draft.keys}
        language={language}
        describedBy={describe('keys', `${id}-hint`, `${id}-count`)}
        invalid={errors.keys !== undefined}
        firstKey={firstKey}
        onChange={(keys) => change({ keys })}
      >
        <p className="choices-hint" id={`${id}-hint`}>
          {tr.customKeysHint}
        </p>
        <p className="key-count" id={`${id}-count`} role="status">
          {tr.customKeysCount}: {draft.keys.length}/{MAX_LEVEL_KEYS}
        </p>
        {error('keys')}
      </KeyPicker>
      <label className="name-field goal-field">
        {tr.customGoal}
        <input
          ref={goalInput}
          type="number"
          inputMode="numeric"
          min={1}
          max={20}
          value={draft.goal}
          aria-invalid={errors.goal !== undefined}
          aria-describedby={describe('goal')}
          onChange={(e) => change({ goal: e.target.value })}
        />
      </label>
      {error('goal')}
      <div className="level-actions">
        <button type="submit" className="btn btn-primary">
          {tr.customSave}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          {tr.cancel}
        </button>
      </div>
    </form>
  );
}

/** Ekrandaki klavye çizimindeki yazılarla tuş seçimi (D-074). */
function KeyPicker({
  keys,
  language,
  describedBy,
  invalid,
  firstKey,
  onChange,
  children,
}: {
  keys: readonly string[];
  language: Language;
  describedBy: string | undefined;
  invalid: boolean;
  firstKey: RefObject<HTMLInputElement | null>;
  onChange: (keys: string[]) => void;
  children: React.ReactNode;
}) {
  const rows: string[][] = [
    [...SPECIAL_KEYS],
    DIGIT_KEYS,
    ...keyboardRows(language)
      .map((row) => row.flatMap((c) => (c.letter ? [c.code] : [])))
      .filter((row) => row.length > 0),
  ];
  // Öbür dilde seçilmiş tuş da görünür ki kaldırılabilsin.
  const extra = keys.filter((code) => !rows.flat().includes(code));
  if (extra.length > 0) rows.push(extra);
  const full = keys.length >= MAX_LEVEL_KEYS;

  return (
    <fieldset className="choices key-picker" aria-describedby={describedBy}>
      <legend>{tr.customKeys}</legend>
      {children}
      {rows.map((row, i) => (
        <div key={i} className="key-row">
          {row.map((code, j) => {
            const checked = keys.includes(code);
            return (
              <label key={code} className="key-chip">
                <input
                  ref={i === 0 && j === 0 ? firstKey : undefined}
                  type="checkbox"
                  checked={checked}
                  disabled={full && !checked}
                  aria-label={keyName(code, language)}
                  aria-invalid={invalid}
                  onChange={() =>
                    onChange(
                      checked
                        ? keys.filter((k) => k !== code)
                        : [...keys, code],
                    )
                  }
                />
                <span aria-hidden="true">
                  {code === 'Space' ? (
                    tr.customSpace
                  ) : code === 'Enter' ? (
                    'Enter'
                  ) : (
                    <KeyFace code={code} label={keyLabel(code, language)} />
                  )}
                </span>
              </label>
            );
          })}
        </div>
      ))}
    </fieldset>
  );
}

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { QUESTION_IDLE_MS, checkAnswer, makeQuestion } from '../domain/lock';
import { tr } from '../i18n/tr';

/** Toplama sorusu penceresi. Yanlış cevap ya da işlemsizlik: sessizce `onCancel`. */
export function LockDialog({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const question = useMemo(() => makeQuestion(Math.random), []);
  const [value, setValue] = useState('');
  const idle = useRef<number | undefined>(undefined);
  const cancelRef = useRef(onCancel);
  useLayoutEffect(() => {
    cancelRef.current = onCancel;
  });

  const resetIdle = () => {
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(
      () => cancelRef.current(),
      QUESTION_IDLE_MS,
    );
  };

  useEffect(() => {
    resetIdle();
    return () => window.clearTimeout(idle.current);
  }, []);

  return (
    <div className="overlay" onKeyDownCapture={resetIdle}>
      <form
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lock-q"
        data-testid="lock-dialog"
        onSubmit={(e) => {
          e.preventDefault();
          if (checkAnswer(question, value)) onSuccess();
          else onCancel();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onCancel();
        }}
      >
        <label id="lock-q" htmlFor="lock-answer" className="dialog-q">
          {question.a} + {question.b} = ?
        </label>
        <input
          id="lock-answer"
          data-testid="lock-answer"
          className="dialog-input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            resetIdle();
          }}
        />
        <div className="dialog-actions">
          <button type="submit" className="btn btn-primary">
            {tr.confirm}
          </button>
          <button type="button" className="btn" onClick={onCancel}>
            {tr.cancel}
          </button>
        </div>
      </form>
    </div>
  );
}

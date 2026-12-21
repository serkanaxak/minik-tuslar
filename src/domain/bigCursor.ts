/** Büyük fare imleci (D-049, D-050): ekranda seçilen soruda, masaüstünde. */
import { ANSWER_PATHS } from '../content/learn';
import type { AnswerMode } from '../content/learn';

/** Yaşa göre imleç katı. */
export function cursorFactor(age: number): number {
  if (age <= 2) return 10;
  return age === 3 ? 6 : 3;
}

export function bigCursorWanted(s: {
  desktop: boolean;
  active: boolean;
  mode: AnswerMode | null;
  open: boolean;
  /** Son işaretçi olayının türü; henüz olay yoksa null */
  pointerType: string | null;
}): boolean {
  return (
    s.desktop &&
    s.active &&
    s.open &&
    s.mode !== null &&
    ANSWER_PATHS[s.mode].onScreen &&
    s.pointerType === 'mouse'
  );
}

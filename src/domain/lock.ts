/** Ebeveyn kilidi: köşe basılı tutma ve toplama sorusu (saf fonksiyonlar). */

export const HOLD_MS = 3000;
/** Soru penceresi bu kadar işlemsiz kalırsa oyuna döner. */
export const QUESTION_IDLE_MS = 20000;

export interface Question {
  a: number;
  b: number;
  answer: number;
}

/** İki sayı 2-9. `rand` [0,1) döndürür; dışarıdan verilir. */
export function makeQuestion(rand: () => number): Question {
  const pick = () => 2 + Math.min(7, Math.floor(rand() * 8));
  const a = pick();
  const b = pick();
  return { a, b, answer: a + b };
}

export function checkAnswer(q: Question, input: string): boolean {
  const t = input.trim();
  if (!/^\d{1,3}$/.test(t)) return false;
  return Number(t) === q.answer;
}

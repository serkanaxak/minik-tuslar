/** Ebeveyn kilidi: köşe basılı tutma ve toplama sorusu (saf fonksiyonlar). */

export const HOLD_MS = 3000;
/** İlerleme halkası bu süreden sonra görünür. */
export const HOLD_RING_AFTER_MS = 1000;
/** Soru penceresi bu kadar işlemsiz kalırsa oyuna döner. */
export const QUESTION_IDLE_MS = 20000;

/** Basış başladıysa geçen süre; basılmıyorsa 0 (bırakınca/çıkınca sıfırlanır). */
export function holdElapsed(downAt: number | null, now: number): number {
  if (downAt === null) return 0;
  return Math.max(0, now - downAt);
}

export function isHoldComplete(downAt: number | null, now: number): boolean {
  return downAt !== null && holdElapsed(downAt, now) >= HOLD_MS;
}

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

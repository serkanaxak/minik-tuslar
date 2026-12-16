import { useCallback, useEffect, useRef, useState } from 'react';
import { addBubble, randomBubblePosition } from './bubbles';
import type { Bubble } from './bubbles';

const BUBBLE_MS = 1000;

/** Baloncuk listesi; `at` yoksa öğeyle çakışmayan rastgele yer (yüzde). */
export function useBubbles() {
  const nextId = useRef(0);
  const timers = useRef<Set<number>>(new Set());
  const [bubbles, setBubbles] = useState<readonly Bubble[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const t of pending) window.clearTimeout(t);
      pending.clear();
    };
  }, []);

  const pop = useCallback((at?: { x: number; y: number }) => {
    const id = nextId.current++;
    const pos =
      at ?? randomBubblePosition(window.innerWidth, window.innerHeight);
    setBubbles((l) => addBubble(l, { id, ...pos }));
    const t = window.setTimeout(() => {
      timers.current.delete(t);
      setBubbles((l) => l.filter((b) => b.id !== id));
    }, BUBBLE_MS);
    timers.current.add(t);
  }, []);

  return { bubbles, pop };
}

export function Bubbles({ list }: { list: readonly Bubble[] }) {
  return list.map((b) => (
    <span
      key={b.id}
      className="bubble"
      data-testid="bubble"
      style={{ left: `${b.x}%`, top: `${b.y}%` }}
    />
  ));
}

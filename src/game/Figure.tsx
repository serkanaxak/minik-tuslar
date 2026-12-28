import type { CSSProperties } from 'react';
import type { Item } from '../content';

export interface Shown {
  item: Item;
  /** Renk: bu gelişte nesne görseli. */
  alt: boolean;
}

/** Tek ana öğe; sayıda altında birer birer beliren yuvarlaklar. */
export function Figure({
  shown: { item, alt },
  x = 0,
  y = 0,
  stepMs,
}: {
  shown: Shown;
  /** -1..1: ekran kenarlarına göre konum. */
  x?: number;
  y?: number;
  stepMs: number;
}) {
  const image = alt && 'altImage' in item ? (item.altImage as string) : null;
  const count = 'value' in item ? (item.value as number) : 0;
  return (
    <div
      className={count ? 'figure figure-count' : 'figure'}
      style={{ '--x': x, '--y': y } as CSSProperties}
    >
      <img
        className="item"
        data-testid="item"
        data-item-id={item.id}
        src={`${import.meta.env.BASE_URL}${image ?? item.image}`}
        alt={item.tr}
        draggable={false}
      />
      {count ? (
        <div
          className="dots"
          style={{ '--columns': Math.min(count, 5) } as CSSProperties}
          aria-hidden="true"
        >
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className="dot"
              data-testid="dot"
              style={{ animationDelay: `${i * stepMs}ms` }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

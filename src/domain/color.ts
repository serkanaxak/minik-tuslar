/** Ekran tonu: rengin %20'si beyaza karışır; tam doygun zemin yok (sakinlik). */
export function lightTone(hex: string): string {
  const mix = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(255 - (255 - c) * 0.2)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${mix(1)}${mix(3)}${mix(5)}`;
}

/** Yanlış tuşun "pıt"ı: kodla üretilen kısa, yumuşak, düz bir ton. */
export const PIT_RATE = 44100;
export const PIT_MS = 140;
export const PIT_HZ = 392;
/** Ana kazançtan (MAX_GAIN) önceki tepe: kelime seslerinin belirgin altında. */
export const PIT_PEAK = 0.25;
/** İki "pıt" arasında en az bu kadar. */
export const PIT_GAP_MS = 600;

const ATTACK_MS = 12;
const DECAY_MS = 40;
const RELEASE_MS = 30;

/** 0'dan 1'e yumuşak geçiş (tık sesi olmasın). */
const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, t))) / 2;

export function pitSamples(rate: number): Float32Array {
  const length = Math.round((PIT_MS / 1000) * rate);
  const raw = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const ms = (i / rate) * 1000;
    const envelope =
      ease(ms / ATTACK_MS) *
      Math.exp(-Math.max(0, ms - ATTACK_MS) / DECAY_MS) *
      ease(((length - 1 - i) / rate) * (1000 / RELEASE_MS));
    raw[i] = envelope * Math.sin((2 * Math.PI * PIT_HZ * i) / rate);
  }
  const top = raw.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  return raw.map((v) => (v / top) * PIT_PEAK);
}

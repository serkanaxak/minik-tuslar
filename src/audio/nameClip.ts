/** Ad sesinin çalmadan önce hazırlanması (F6-E): kırpma, süre ve ses tavanı. */

/** Ağdan değil, cihazdaki kayıttan gelen parçanın çalıcıdaki anahtarı. */
export const LOCAL_PREFIX = 'local:';
export const NAME_CLIP = `${LOCAL_PREFIX}learn.name`;
export const NAME_MAX_SECONDS = 2;
export const NAME_MAX_BYTES = 2_000_000;
/** -4 dBFS (D-015 ile aynı tepe sınırı). */
export const NAME_PEAK = 0.631;

/** -40 dBFS altı sessizlik sayılır. */
const SILENCE = 0.01;
/** Yaklaşık -20 dBFS (diğer seslerin hedefi). */
const TARGET_RMS = 0.1;
/** Kısık kayıtta gürültü büyümesin. */
const MAX_BOOST = 8;

/** Mono örnekler; duyulur ses yoksa null. */
export function prepareNameSamples(
  samples: Float32Array,
  sampleRate: number,
): Float32Array | null {
  const loud = (v: number) => Math.abs(v) > SILENCE;
  const first = samples.findIndex(loud);
  if (first < 0) return null;
  let last = samples.length - 1;
  while (!loud(samples[last]!)) last--;
  const pad = Math.round(sampleRate * 0.02);
  const start = Math.max(0, first - pad);
  const end = Math.min(
    samples.length,
    last + 1 + pad,
    start + Math.round(sampleRate * NAME_MAX_SECONDS),
  );
  const out = samples.slice(start, end);
  let sum = 0;
  let peak = 0;
  for (const v of out) {
    sum += v * v;
    peak = Math.max(peak, Math.abs(v));
  }
  const gain = Math.min(
    TARGET_RMS / Math.sqrt(sum / out.length),
    NAME_PEAK / peak,
    MAX_BOOST,
  );
  const fade = Math.max(1, Math.round(sampleRate * 0.01));
  return out.map(
    (v, i) => v * gain * Math.min(1, i / fade, (out.length - 1 - i) / fade),
  );
}

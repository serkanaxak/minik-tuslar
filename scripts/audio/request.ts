// Gemini isteği: çağrı sayacı ve yedek anahtara geçiş (D-027). Ağ erişimi dışarıdan verilir.
import { MAX_CALLS } from './lib.ts';

export interface ResponseLike {
  ok: boolean;
  status: number;
  text(): Promise<string>;
  json(): Promise<unknown>;
}

/** Günlük kota dolu mu? Dakika sınırı sayılmaz. */
function isDailyQuota(status: number, body: string): boolean {
  return status === 429 && /per ?day|daily/i.test(body);
}

export function redact(text: string, keys: readonly string[]): string {
  return keys.reduce((t, k) => (k ? t.replaceAll(k, '***') : t), text);
}

/**
 * Sırayla ana ve yedek anahtarı kullanan istek işlevi. Yedeğe yalnız günlük
 * kotada geçer ve orada kalır. Sınır (D-026) bütün anahtarların toplamıdır.
 */
export function createRequester(
  [primary, fallback]: readonly [string | undefined, string | undefined],
  send: (key: string, body: string) => Promise<ResponseLike>,
  log: (msg: string) => void = () => {},
  limit: number = MAX_CALLS,
): ((body: string) => Promise<unknown>) & { readonly calls: () => number } {
  if (!primary)
    throw new Error(
      'GEMINI_API_KEY tanımlı değil. Yerel anahtar dosyasında tanımlayın (pnpm gen:audio okur).',
    );
  const keys =
    fallback && fallback !== primary ? [primary, fallback] : [primary];
  let index = 0;
  let calls = 0;

  const request = async (body: string): Promise<unknown> => {
    for (;;) {
      if (calls + 1 > limit)
        throw new Error(`Çağrı sınırı ${limit} doldu. Serkan onayı gerekir.`);
      calls++;
      let status = 0;
      let detail = '';
      let thrown: string | null = null;
      try {
        const res = await send(keys[index]!, body);
        if (res.ok) return await res.json();
        status = res.status;
        detail = await res.text();
      } catch (e) {
        thrown = String(e);
      }
      // `cause` eklenmez: özgün hata anahtar değerini taşıyabilir.
      if (thrown !== null)
        throw new Error(`Gemini isteği başarısız: ${redact(thrown, keys)}`);
      if (!isDailyQuota(status, detail)) {
        // Önce gizle, sonra kısalt: kesilen anahtar parçası sızmasın.
        const safe = redact(detail, keys).slice(0, 300);
        throw new Error(`Gemini isteği başarısız: HTTP ${status} ${safe}`);
      }
      if (index + 1 >= keys.length) {
        const hint =
          keys.length === 1
            ? ' Yedek için GEMINI_API_KEY_FALLBACK tanımlayın (.env.example).'
            : '';
        throw new Error(
          `Bütün anahtarların günlük kotası dolu (${keys.length} anahtar). Kota açılınca betiği yeniden çalıştırın; üretilmiş dosyalar atlanır.${hint}`,
        );
      }
      index++;
      log('Günlük kota doldu, yedek anahtarla devam ediliyor.');
    }
  };
  return Object.assign(request, { calls: () => calls });
}

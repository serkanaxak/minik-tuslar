# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- Aktif faz: F0 — Altyapı
- Sıradaki iş: F0 kalanı (backlog.json)
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: F0-B (claude/f0-b-pages-basliklar)

## Bekleyen Serkan işleri
- F1-S1 — Gemini anahtarı `minik-tuslar-tts` (FaturaKontrol, ücretli) oluşturuldu; Serkan yerel .env'e `GEMINI_API_KEY=` olarak girecek. Anahtar oturum kaydına düştü: silip yenisini açması önerildi.

## Engeller
- yok

## Handoff (son oturum)
- /kur tamamlandı: spec, kararlar, backlog yazıldı; repo serkanaxak/minik-tuslar (public).
- F0-S1 bitti: Cloudflare Pages `minik-tuslar` → https://minik-tuslar.pages.dev (main, `pnpm build`, `dist`, NODE_VERSION=22, watch exclude `docs/*`). İlk build kod olmadığı için kırmızı (beklenen).

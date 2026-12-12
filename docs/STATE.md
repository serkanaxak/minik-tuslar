# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- Aktif faz: F1 — İlk oynanabilir sürüm (plan hazır)
- Sıradaki iş: F1-F (çıkış ipucu), sonra F1-S2 yeniden. F1-E PR'da: TR sesler Türkçe telaffuzla yenilendi
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: F1-E

## Bekleyen Serkan işleri
- F1-S1 — Gemini anahtarı `minik-tuslar-tts` (FaturaKontrol, ücretli) oluşturuldu; Serkan yerel .env'e `GEMINI_API_KEY=` olarak girecek. Anahtar oturum kaydına düştü: silip yenisini açması önerildi.

## Engeller
- yok

## Handoff (son oturum)
- F0 kapandı: F0-A (#3) iskelet + CI, F0-B (#4) `_headers` ile CSP. Üretimde CSP ve `/manifest.webmanifest` 200 doğrulandı; CI e2e (Node 22) yeşil.
- Doğrulanmadı: uygulama içi tarayıcıda SW kaydı "unknown error" verdi (sw.js 200, application/javascript); CI Chromium'da konsol hatası yok. Gerçek Chrome/telefonda F1'de bakılmalı.

# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F6 (öğrenme modu) kapandı; Serkan 2026-12-17'de cihazda denedi (F6-S1) ve fazı onayladı.
- F7 planlandı (docs/plans/F7, D-043..D-045). Sıra: F7-C model → F7-A metin/görsel → F7-D sesler ‖ F7-B ad paketi → F7-E → F7-S1. F7-C bitti (#34). F7-A bitti (PR açık): hayvan/taşıt/sayı anlatımı 3 JSON, 17 yeni Fluent görsel; Serkan metinleri PR'da onaylamadan birleşmez. Sonra F7-D (sesler) ‖ F7-B, /devam
- Üretim adresi: https://minik-tuslar.pages.dev
- F7-D kısmi (PR açık): hayvan sesleri tamam (65), taşıt 10/65 (4 kopya + 6 üretim), sayılar 0/80. Gemini günlük kota doldu (iki anahtar, ~61 üretim çağrısı). Kalan ~129 çağrı: kota yenilenince `pnpm gen:audio --learn vehicles,numbers`, sonra learn.test.ts `withAudio`'a taşıt ve sayılar eklenir, F7-D done.

## Bekleyen Serkan işleri
- F7-A PR'ındaki üç konunun metin tablosunu onayla (Havada grubu 5. örnek, taşıt grupları: bkz. PR notları).

## Engeller
- yok

## Handoff (son oturum)
- F6: renk anlatımı ve sesleri (#25-#27), öğrenme ekranı (#28), ad sesi (#29), ad kutusu (#30), kurulumsuz başlat ekranı (#31), serbest modda ad (#32).
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir); F7 sesleri birkaç güne yayılır. Çocuğun adı repoya girmez (D-036).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

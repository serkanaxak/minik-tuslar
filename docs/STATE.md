# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F6 (öğrenme modu) kapandı; Serkan 2026-12-17'de cihazda denedi (F6-S1). Faz onayı bekliyor.
- Sıradaki iş: F7 faz planı (F7-A hayvan/taşıt/sayı öğrenme içeriği, F7-B hazır ad paketi), yeni oturumda /devam
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: yok

## Bekleyen Serkan işleri
- yok

## Engeller
- yok

## Handoff (son oturum)
- F6: renk anlatımı ve sesleri (#25-#27), öğrenme ekranı (#28), ad sesi (#29), ad kutusu (#30), kurulumsuz başlat ekranı (#31), serbest modda ad (#32).
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir); F7 sesleri birkaç güne yayılır. Çocuğun adı repoya girmez (D-036).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

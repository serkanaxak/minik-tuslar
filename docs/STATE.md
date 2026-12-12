# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- Aktif faz: F2 — plan `docs/plans/F2/` (onaylı)
- Sıradaki iş: F2-B (TR+EN sesler), sonra F2-C → F2-D → F2-S1
- F2-E notu: harf modu F2-D'ye kadar "sıradaki" gibi; F2-B'ye kadar EN ve hayvan dışı konular sessiz.
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: F2-E

## Bekleyen Serkan işleri
- Gemini anahtarı `minik-tuslar-tts` oturum kaydına düşmüştü: silip yenisini açması ve yerel anahtar dosyasını güncellemesi önerildi (F2-B ses üretiminden önce).

## Engeller
- yok

## Handoff (son oturum)
- F1 kapandı: içerik + 10 hayvan (#6), oyun ekranı (#7), Gemini TTS + çalıcı (#8), başlat/tam ekran/köşe kilidi (#9), Türkçe telaffuz (#11), çıkış ipucu (#12). `check.sh --full` yeşil.
- F1-S2: Serkan güncel sürüm için "hepsi tamam" dedi (2026-12-12); ilk turda Mac Chrome, SW ve Safari'yi ayrıca onaylamıştı.
- TR ses ayarı: Vindemiatrix, `language: tr-TR`, Türkçe stil talimatı (D-020). F2-B aynı ayarı kullanmalı.
- Telefonda yakınlaştırma kapalı (`user-scalable=no`), bilinçli tercih.

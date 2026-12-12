# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- Aktif faz: F2 — plan `docs/plans/F2/` (onaylı)
- Sıradaki iş: F2-C (PR #17, dinleme bekliyor) → F2-S1
- F2-C: PR açık, Serkan sesleri dinlemeden birleşmez (liste: yerel, git dışı `scripts/sfx/raw/dinle.html`). Sesi olmayan: keçi, kamyon (yansıma ayrıca ele alınacak). Balık, tavşan, kaplumbağada ses beklenmiyor.
- F2-B bitti (1 geçici ses hariç, aşağıda); F2-D (harf modu, renk tonu, sayma, ok ile yürüme) bitti.
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: F2-C (#17)

## Bekleyen işler
- GEÇİCİ SES (yarın, Gemini kotası açılınca; küçük ayrı PR): `public/assets/audio/en/vehicles/ambulance.mp3` TR kaydının kopyası. Dosyayı sil → `pnpm gen:audio` → `assets/LICENSES.md` satırındaki GEÇİCİ notunu "kelime sesi (D-018)" yap.
- F2-S1 (Serkan): yeni sesleri dinlemek.
- Keçi ve kamyon doğal sesi: açık lisanslı kaynak bulunamadı (D-026 yansıma ya da yeni kaynak).
- Gemini anahtarı: mevcut anahtarla devam onaylandı; yenilemek isteğe bağlı, öneri sürüyor. Yedek anahtar ayrı Google Cloud projesinden olmalı (D-027).

## Engeller
- yok

## Handoff (son oturum)
- F1 kapandı: içerik + 10 hayvan (#6), oyun ekranı (#7), Gemini TTS + çalıcı (#8), başlat/tam ekran/köşe kilidi (#9), Türkçe telaffuz (#11), çıkış ipucu (#12). `check.sh --full` yeşil.
- F1-S2: Serkan güncel sürüm için "hepsi tamam" dedi (2026-12-12); ilk turda Mac Chrome, SW ve Safari'yi ayrıca onaylamıştı.
- TR ses ayarı: Vindemiatrix, `language: tr-TR`, Türkçe stil talimatı (D-020). F2-B aynı ayarı kullanmalı.
- Telefonda yakınlaştırma kapalı (`user-scalable=no`), bilinçli tercih.

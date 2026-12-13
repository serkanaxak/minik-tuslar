# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- Aktif faz: F2 — plan `docs/plans/F2/` (onaylı)
- Sıradaki iş: F2-S1 → F2 kapanışı → F6 (öğrenme modu)
- F2-H bitti (PR açık): sayıda yalnız o sayı söylenir (D-030); yuvarlaklar aynı hızda, sessiz belirir.
- F2-F bitti: ilk açılış kurulumu, başlat ekranında kilitli ayarlar, karışık sıra (D-028, D-029). F2-S1'de bakılacak: ayar kilidi, başlat düğmesinin düzelen boyutu.
- F2-G bitti (PR açık, Serkan dinleyince birleşir): EN ambulance gerçek kayıt; keçi "meee" ve kamyon "düüt" yansıması (D-026). Balık, tavşan, kaplumbağada ses beklenmiyor.
- F2-B bitti; F2-D (harf modu, renk tonu, sayma, ok ile yürüme) bitti.
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: F2-H

## Bekleyen işler
- F2-S1 (Serkan): yeni sesleri dinlemek (keçi, kamyon, EN ambulance dahil).
- Gemini anahtarı: mevcut anahtarla devam onaylandı; yenilemek isteğe bağlı, öneri sürüyor. Yedek anahtar ayrı Google Cloud projesinden olmalı (D-027).

## Engeller
- yok

## Handoff (son oturum)
- F1 kapandı: içerik + 10 hayvan (#6), oyun ekranı (#7), Gemini TTS + çalıcı (#8), başlat/tam ekran/köşe kilidi (#9), Türkçe telaffuz (#11), çıkış ipucu (#12). `check.sh --full` yeşil.
- F1-S2: Serkan güncel sürüm için "hepsi tamam" dedi (2026-12-12); ilk turda Mac Chrome, SW ve Safari'yi ayrıca onaylamıştı.
- TR ses ayarı: Vindemiatrix, `language: tr-TR`, Türkçe stil talimatı (D-020). F2-B aynı ayarı kullanmalı.
- Telefonda yakınlaştırma kapalı (`user-scalable=no`), bilinçli tercih.

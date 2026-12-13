# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- Aktif faz: F6 (öğrenme modu) — plan: docs/plans/F6/ (D-032..D-038)
- Sıradaki iş: F6-A PR birleşince F6-B → F6-D → F6-E; F6-C paralel
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: F6-A (Serkan metin onayı bekliyor)

## Bekleyen Serkan işleri
- F6-A PR #25'teki yeni anlatım metinlerini onayla (onaysız birleşmez; F6-C sesleri bu metinlerden, sınır 160)

## Engeller
- yok

## Handoff (son oturum)
- F2 kapandı: 4 konu (#14), ayarlar (#15), TR+EN sesler (#16), doğal sesler (#17, #21), harf modu (#18), ilk açılış kurulumu + karışık sıra (#20), sayının adı (#23). `check.sh --full` yeşil.
- F2-S1: Serkan "hepsi tamam" dedi (2026-12-13).
- Gemini Tier 1 sınırı günde 100 istek (~11:00 TRT'de yenilenir); F6-A sesleri buna göre planlanmalı. TR ses ayarı D-020.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- Aktif faz: F6 (öğrenme modu) — plan: docs/plans/F6/ (D-032..D-039)
- Sıradaki iş: F6-E; F6-B (#26) ve F6-C (#27) birleşti, F6-D PR açık (bağımsız inceleme bekliyor)
- Üretim adresi: https://minik-tuslar.pages.dev
- Açık PR: F6-D (öğrenme ekranı)

## Bekleyen Serkan işleri
- Sıra notu: sarıdan sonra içerik sırasıyla yeşil gelir (F6 ölçüt 3 "turuncu" diyor); F6-S1'de karar ver

## Engeller
- yok

## Handoff (son oturum)
- F2 kapandı: 4 konu (#14), ayarlar (#15), TR+EN sesler (#16), doğal sesler (#17, #21), harf modu (#18), ilk açılış kurulumu + karışık sıra (#20), sayının adı (#23). `check.sh --full` yeşil.
- F2-S1: Serkan "hepsi tamam" dedi (2026-12-13).
- Gemini Tier 1 sınırı günde 100 istek (~11:00 TRT'de yenilenir); F6-A sesleri buna göre planlanmalı. TR ses ayarı D-020.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

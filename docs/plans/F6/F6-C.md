# F6-C — Anlatım sesleri (Gemini TTS, TR cümle)

## Ne ve neden
F6-A'da onaylanan her anlatım adımının TR sesi. Mevcut `scripts/audio/` hattı (D-016, D-020, D-027) cümle için genişletilir.

## Kapsam
- Betikte anlatım modu (ör. `pnpm gen:audio --learn colors`): `content/learn-<topic>.json`'dan iş listesi; metin olduğu gibi okunur; çıktı D-032 yolu; var olan dosya atlanır, `--only <stepId>` ve `--force` çalışır.
- Ses: Vindemiatrix, `tr-TR`; cümle stili ayrı sabit (sıcak anne, küçük çocuğa, yavaş ve sakin, "Anlaştık mı?" yumuşak soru tonu). Kırpma ve loudness D-015; uzunluk ≤ 5 sn (D-032).
- Üretim sırası: önce giriş + sarının bütün adımları (~12 çağrı) → Serkan dinler → onaydan sonra kalanlar. Çağrı sınırı 120, iki anahtar toplamı (D-034, D-027). Günlük kota dolarsa ertesi gün aynı komutla sürer.
- `assets/LICENSES.md`: her dosya "kendi üretimimiz … Tüm hakları saklıdır" (D-018).
- İçerik testi: her adımın sesi var, ≤ 60 KB; öğrenme görsel + ses toplamı ≤ 2,5 MB.

## Kabul ölçütleri
- ~90 dosya, hepsi listede; sınır aşılmadı (PR'da harcanan çağrı sayısı).
- Serkan örneği ve tamamını dinlemeden birleşmez.

## Testler (risk: medium)
- Saf iş planı: anlatım işleri, yollar, atlama/zorlama, sınır kontrolü.
- İçerik testine ses dosyası kontrolü.

## Dur ve sor
- Örnek sesler kötü (aksan, hız, ton) ve stil değişikliği yetmiyorsa.
- Çağrı sınırı yetmeyecekse.

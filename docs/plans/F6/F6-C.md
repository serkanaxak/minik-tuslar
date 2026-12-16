# F6-C — Anlatım sesleri (Gemini TTS, TR cümle)

## Ne ve neden
F6-A'da onaylanan her anlatım satırının TR sesi. Mevcut `scripts/audio/` hattı (D-016, D-020, D-027) cümle için genişletilir.

## Kapsam
- Betikte anlatım modu (ör. `pnpm gen:audio --learn colors`): `content/learn-<topic>.json`'daki bütün satırlar (adımlar, cevaplar, ortak satırlar); çıktı D-032 yolu; var olan atlanır, `--only <lineId>` ve `--force` çalışır.
- **Ad Gemini'ye gitmez:** `{ad}, ` öneki betikte metinden çıkarılır, kalan büyük harfle başlatılır (D-036). Betik `{` içeren metni göndermeyi reddeder (test).
- Ses: Vindemiatrix, `tr-TR`; cümle stili ayrı sabit (sıcak anne, küçük çocuğa, yavaş ve sakin; sorular yumuşak soru tonuyla). Kırpma ve loudness D-015; uzunluk ≤ 6 sn, özet ≤ 10,5 sn (D-039).
- Üretim sırası: önce giriş + sarının bütün satırları + ortak satırlar → Serkan dinler → onaydan sonra kalanlar. Çağrı sınırı 160, iki anahtar toplamı (D-038, D-027). Kota dolarsa ertesi gün aynı komutla sürer.
- `assets/LICENSES.md`: her dosya "kendi üretimimiz … Tüm hakları saklıdır" (D-018).
- İçerik testi: her satırın sesi var, ≤ 60 KB (özet ≤ 90 KB); öğrenme toplamı (ses + görsel) ≤ 4 MB (D-039).

## Kabul ölçütleri
- Bütün satırların sesi var; sınır aşılmadı (PR'da harcanan çağrı sayısı).
- Serkan örneği ve tamamını dinlemeden birleşmez.

## Testler (risk: medium)
- Saf iş planı: satır listesi, `{ad}` önekinin çıkarılması, yer tutucu kalan metnin reddi, yollar, atlama/zorlama, sınır.
- İçerik testine ses dosyası kontrolü.

## Dur ve sor
- Örnek sesler kötü (aksan, hız, ton) ve stil değişikliği yetmiyorsa.
- Çağrı sınırı yetmeyecekse.

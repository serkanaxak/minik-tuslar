# F7-D — Üç konunun anlatım sesleri (Gemini TTS, TR)

## Ne ve neden
F7-A'da onaylanan satırların sesleri, F6-C hattıyla (`pnpm gen:audio --learn <topic>`, Vindemiatrix, D-016/D-020/D-027/D-036/D-039). Yeni kod az: ortak satırlar ve konu döngüsü.

## Kapsam
- Konu konu üretim; önce her konudan bir alt konu (örnekteki) → Serkan dinler → kalanlar.
- Renklerle aynı metinli ortak satırlar (yönerge, "Hadi devam edelim.", "Bugünlük bu kadar.") çağrı yapmadan renk dosyasından kopyalanır (metin eşitliği betikte denetlenir).
- `{ad}` öneki çıkarılır; `{` kalan metin reddedilir (var olan kural).
- Boyut: dosya ≤ 60 KB, özet ≤ 90 KB (D-039); konu başına toplam sınır içerik testinde (başlangıç 4 MB; aşılırsa içerik kısaltılmaz, sınır yükseltilir ve PR'da yazılır, D-045).
- Çağrı sınırı 240 (D-045); PR'da harcanan çağrı sayısı. Kota dolarsa ertesi gün aynı komut.
- `assets/LICENSES.md`: kendi üretimimiz, tüm hakları saklıdır (D-018).

## Kabul ölçütleri
- Üç konuda her satırın sesi var; sınırlar aşılmadı; Serkan örneği ve tamamını dinledi.

## Testler (risk: medium)
- Betik saf iş planına: ortak satır kopyalama (metin farklıysa kopyalamaz, üretir), konu döngüsü.
- İçerik testi: her konu için ses dosyası eşleşmesi ve boyut (F7-C'de parametreleşen test).

## Dur ve sor
- Bütçe yetmeyecekse ya da örnek sesler ton/aksan olarak renklerden belirgin farklıysa.

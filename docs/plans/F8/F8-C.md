# F8-C — Harf öğrenme konusu (3 yaş, TR)

## Ne ve neden
Ayrı harf konusu; 3 yaşta önce birkaç harf (D-048, D-053). 29 harf F9-A'dır. Satırlar: `F8-C-taslak.md`.

## Kapsam
- Öğrenme konusu "Harfler" (EN "Letters"), yalnız öğrenmede ve yalnız 3 yaşta; serbest modun konu listesine girmez.
- Alt konu = harf, sırayla **A, E, O, Ö, K, M, B, T, S** (D-060). Tanıtım → 5 örnek (biri sorulu) → özet.
- Kendi adının harfi: F8-E'nin iki sorusu bu konuda da her harfle gelir. Ad grupta değilse o harfin tam bölümü F8-F'dedir, burada yok.
- Örnek iki adım (D-059): "Bu balina." → "Balina B ile başlar. …" Karışık sıra ve F8-E sorusu bu çifte dayanır.
- Soru: F8-B'nin `letter` yolu; A, B, K, M, T'de hazır sesler.
- 2 yaşa dayanmayan ilk 3 yaş seviyesi: harf satırı işareti ve `-sound` üretimi buna da uzanmalı; evet/hayır yönergeleri zorunlu olmamalı.
- Hazır sesler kopyalanmaz, kaynak konunun dosyası çalınır (D-059), seçili okunuşla.
- Tanıtım, özet, giriş ve bitişte resim yerine yazıyla büyük harf; örnekler toplu gösterilmez. E, O, Ö için 9 yeni görsel: uygulayıcı resmi Fluent deposundan indirir (MIT), ≤ 50 KB'a küçültür, `assets/LICENSES.md`'ye yazar (D-061, liste taslakta).
- Ayarlar: konu listesine Harfler, 9 harf + Karışık, yaşta yalnız 3; okunuş ayarı kendiliğinden görünür. Başka konuya dönünce yaş 3'te kalır.
- 109 Gemini çağrısı, en çok 150 (Serkan, D-061); iki güne yayılır. F8-E'nin 28 çağrısı önce biter. Boyut sınırı D-045.

## Sözleşmeler
- `learn.topic` değeri `letters` olabilir; serbest modun konu türü değişmez. `docs/data-model.md` güncellenir.
- Yeni sesler `learn/letters/age3/` (D-032), kısa ses `-sound` (D-058).
- Harf sayısı koda gömülmez: yeni harf yalnız içerik ve sesle gelir (F8-F, F9-A).

## Kabul ölçütleri
1. Ayarlardan Harfler seçilir, seçilen harften başlar, sıradakine geçer, sondan başa döner; karışıkta tanıtım ve özet yok.
2. Harf başına ≥ 5 örnek, sözcük o harfle başlar, görsel lisanslı, her satırın sesi (harf satırında iki okunuş) var, fazla dosya yok.
3. Ad yazılıysa ilk bölümde 2 kendi adı sorusu; ses istekleri addan bağımsız.
4. Serbest mod, başlat ekranı ve öbür dört konu değişmez.
5. Serkan sesleri onayladı (metinler onaylı).

## Testler (risk: high)
- Birim: içerik kuralları, normalleştirme (2 yaştan harflere geçiş), serbest konu listesi aynı, hazır ses yolu iki okunuşta, önyükleme, kendi adı yerleşimi, üretim planı 109 çağrı.
- E2E: harf seçimi, bir harfin baştan sona akışı, telefonda iki harf, okunuş ayarı.

## Dur ve sor
- Görsel 50 KB'a bozulmadan inmezse ya da listede olmayan görsel gerekirse.
- Önce B partisi (14 çağrı) üretilir; Serkan dinlemeden gerisi üretilmez.
- 150 çağrı aşılacaksa; 5 yaş işine Serkan demeden başlanmaz.

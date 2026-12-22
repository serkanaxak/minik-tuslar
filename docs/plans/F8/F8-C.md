# F8-C — Harf öğrenme konusu (3 yaş, TR, başlangıç harfleri)

## Ne ve neden
D-048, D-053: ayrı harf konusu; 3 yaşta önce birkaç harf. 29 harfin tamamı 5 yaş seviyesidir ve bu fazda yoktur (F9-A). (Kısa plan; metin taslağı F8-B bitince `F8-C-taslak.md` olarak.)

## Kapsam
- Öğrenme konusu "Harfler", yalnız öğrenmede ve şimdilik yalnız 3 yaşta; serbest modun konu listesine girmez.
- Alt konu = harf. Başlangıç grubu **A, B, K, M, T** (planlayıcı varsayımı, D-054; Serkan metin tablosuyla onaylar): her klavyede var, tanıdık sözcükleri çok, örnek görselleri repoda hazır.
- Harf başına: harf tanıtımı → 5 örnek (tek satır: "Balık B ile başlar.") → harf bulma sorusu (F8-B yolu) → kısa özet. En az 5 örnek kuralı (D-045) korunur.
- Aday sözcükler: A at, arı, araba, aslan, ayı · B balık, balon, balina, bisiklet, brokoli · K kedi, köpek, kuş, koyun, kelebek · M maymun, muz, metro, motosiklet, mandalina · T tavşan, tavuk, tren, tilki, tarak.
- Okunuş: harf geçen her satır iki biçimde (README "Harf okunuşu", D-057). Önce B harfi üretilir, dinlenir, sonra kalanlar.
- Yeni görsel yalnız harf çizimi (özgün) gerekirse; örnekler var olan görseller.
- Kendi adı sorusu (F8-E, D-055) bu konuda da aynı kuralla gelir; yeni metin ya da ses gerekmez.
- Karışık sıra kuralı aynı: harf tanıtımı atlanır, örnekler iç içe.
- Ayarlarda 5 harf + Karışık: var olan seçenek listesi yeter, yeni ızgara gerekmez.
- ~47 satır, ~83 Gemini çağrısı (B, K, M, T iki biçim; A bir), en çok 110 (Serkan onayı 2026-12-22; konu başına 160 dosya sınırı değişmez), 1-2 gün. Boyut sınırı D-045.

## Sözleşmeler
- `learn.topic` değeri `letters` olabilir; `docs/data-model.md` güncellenir. Eski sürüm bu değeri `colors`'a normalleştirir (var olan kural).
- Ses yolu D-032: `learn/letters/age3/`.
- Harf sayısı koda gömülmez: 5 yaş seviyesi yalnız içerik ve ses ekleyerek gelebilmeli.

## Kabul ölçütleri
1. Ayarlardan Harfler seçilir, seçilen harften başlar, sıradaki harfe geçer, sondan başa döner.
2. İçerik testleri: harf başına ≥ 5 örnek, sözcüğün baş harfi, görsel ve lisans, her satırın sesi (harf geçenlerin iki biçimi).
3. Serbest modda ve başlat ekranında değişiklik yok.
4. Serkan harf grubunu, metin tablosunu ve sesleri onayladı.

## Testler (risk: high)
- Birim: içerik kuralları, normalleştirme (yaş 2'den harflere geçiş), serbest konu listesi değişmedi.
- E2E: harf seçimi ve bir harfin baştan sona akışı.

## Dur ve sor
- Serkan başka harf isterse (S, C gibi harflerde yeni görsel gerekir).
- 110 çağrı aşılacaksa; 29 harf / 5 yaş işine Serkan demeden başlanmaz.

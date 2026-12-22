# F8-E — Kendi adının harfi (3 yaş)

## Ne ve neden
Serkan (D-055): ad girilmişse 3 yaş harf sorularında kendi adından örnek mutlaka gelir, en az iki kez. F8-B'den sonra, F8-C'den önce, ayrı PR: F8-B incelenebilir kalır.

## Kapsam (D-056, D-057)
- Soru: "{ad}, senin adın K ile başlar. K tuşunu bulur musun?" Cevap: "Yaşasın, buldun! Bu senin adının ilk harfi!" F8-B'nin harf yolu, ipucu, 15 sn / 3 basış kuralı aynen.
- **Yer:** konunun her turunda ilk oynanan bölümde (seçilen alt konu; karışıkta ilk tur) 2 kez: ilk sorusuz örnekten sonra ve son sorusuz örnekten sonra. İki soru art arda gelmez. "Oyun bitsin" ve tek alt konuda da 2; başa sarınca yine 2. Dört konuda da gelir (Sayılar dahil). Bölümün kendi sorusu kalır.
- **Harf:** profildeki yazılı adın ilk harfi (NFC, baş boşluk atılır, Türkçe büyük harf; Â→A, Î→İ, Û→U). 28 harf: Ğ dışında bütün Türkçe harfler. Q, W, X, rakam, simge, başka alfabe ya da boş ad → soru gelmez, akış F8-B gibi.
- **Ses:** ad cihazdaki kayıttan (hazır paket ya da ebeveyn kaydı) cümleden önce çalar (D-036, yeni düzenek yok). Kayıt yoksa satır adsız çalar, soru yine gelir. Ad yazılı değil, yalnız kayıt varsa soru gelmez; ayarlardaki ipucu adı yazmayı söyler.
- Ayrı görsel yok, ad ekrana yazılmaz: yalnız büyük harf; dokunmatikte iki harf.
- Metinler konudan bağımsız: `content/learn-name.json`, ses `learn/name/age3/`. Dokunma yönergesi F8-B'nin "Ekrandaki harfe dokun." sesinden kopyalanır (0 çağrı).
- Okunuş ayarı burada da geçerli (README "Harf okunuşu"); ayar artık Sayılar'da da görünür. 49 çağrı (20 ünsüz × 2 biçim + 8 ünlü + 1 cevap), en çok 70. Tablo: `F8-B-taslak.md` son bölüm.

## Gizlilik
- Ad ve harfi ağa, günlüğe, adrese çıkmaz. Harfe özel ses isteği harfi ele verir: 3 yaşta istekler ad ve harften bağımsız olmalı (seçili biçimin 28 dosyası hep istenir, yalnız gereken çözülür).
- Testlerde yalnız uydurma/paket adları; PR'da gerçek ad ve ekran görüntüsü yok.

## Kabul ölçütleri
1. Ad varken her turda tam 2 kendi adı sorusu; tek alt konu, karışık, "oyun bitsin" ve dört konuda.
2. Ad yokken ve 2 yaşta sıra bugünküyle birebir aynı.
3. Ad değişince ya da silinince sonraki oyunda geçerli; ilk oyun ad okunmadan başlamaz.
4. İki farklı adla ses istekleri aynı.
5. 28 harfin iki biçimi de var, ≤ 60 KB; `docs/data-model.md`, lisans listesi ve `F8-S1.md` (turda iki kez yeterli mi, sıkıcı mı?) güncel.

## Testler (risk: high)
- Birim: ad → harf tablosu (Ç İ I Ö Ş Ü, küçük harf, Â, boşluk, Q, rakam, emoji), yerleştirme (soru örneğin hemen ardındaki bölümler dahil), ad sesi var/yok, içerik ve ses dosyaları.
- E2E: ad girilir, soru iki kez gelir ve doğru tuşla geçer; telefonda iki harf; istek kümesi testi.

## Dur ve sor
- 70 çağrı aşılacaksa. (Sınır ve metinler onaylı: Serkan 2026-12-22, D-057, D-058.)
- Ekranda adın yazılması istenirse (kişisel veri kararı).

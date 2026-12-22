# F8-B — 3 yaş seviyesi: harf tuşlu sorular

## Ne ve neden
D-048: 3 yaşta harfler. Ayarlarda "3 yaş" seçilince anlatım tanıdık kalır, sorular harf tuşuyla cevaplanır.

## Kapsam
- Dört konuda `age: 3` seviyesi (D-053): 2 yaş satırları ve sesleri olduğu gibi kullanılır, yalnız sorular değişir. Metin ve ses çoğaltılmaz; miras alınan satır 2 yaş ses yolunu kullanır.
- Yeni cevap yolu `letter` (D-053): "Kedi K ile başlar. K tuşunu bulur musun?" Ekranda büyük harf; doğru tuş → sıcak karşılık. Başka tuş → baloncuk ve harfte tek yumuşak parlama; 3 başka basış ya da 15 sn → "Hadi devam edelim."
- Alt konu başına 1 soru; sayılarda harf yerine rakam tuşu ("3 tuşunu bulur musun?").
- Dokunmatik: iki büyük harf (doğru + farklı görünen bir harf), kısa dokunma yönergesi. Öbür harf de baloncuk + parlama.
- Harf eşleme: Türkçe büyük harfle; Ç Ğ İ I Ö Ş Ü için ABD klavyesindeki karşılığı (C G I I O S U) da kabul.
- Harf ekrana metin olarak çizilir (sistem yazı tipi, dış font yok), büyük harf.
- Ayarlar: yaş seçeneği içerikten kendiliğinden çıkar; konunun seçili yaşı yoksa var olan ilk yaşa düşülür (F8-C yalnız 3 yaş).
- Büyük imleç 3 yaşta 6× (D-049), dokunma/fareyle seçim varsa.
- **Harfin okunuşu (D-057, D-058):** iki biçim de üretilir; ayar, etiketler ve ses yolu README "Harf okunuşu"nda. Varsayılan harfin adı ("ke").
- Kısa sesle üretilmiş 4 deneme dosyası şimdi ad biçiminin yolunda: önce `-sound` yoluna taşınır, yoksa ad biçimi "var" sayılıp atlanır.
- 80 çağrı (15 ünsüz sorusu × 2 satır × 2 biçim, 4 ünlü sorusu × 2, 10 sayı, 2 ortak); 4'ü yapıldı, en çok 120. Metinler onaylı.
- Kapsam dışı: kendi adı sorusu (F8-E).

## Kabul ölçütleri
1. 3 yaşta doğru harf karşılık satırını, başka harf yalnız ipucunu getirir.
2. ABD düzeninde "Ç" sorusu C ile, "İ" sorusu i ile geçer.
3. 2 yaş davranışı ve sesleri değişmez.
4. Telefonda iki harf ≥ 120 px, sığar.
5. Her satırın sesi var; harf geçen her satırın iki biçimi de var, sayılarda tek dosya.
6. Ayar değişince sonraki oyun öbür biçimle çalar; yalnız seçili biçim önyüklenir.

## Testler (risk: high)
- Birim: harf eşleme tablosu, seviye birleştirme ve ses yolları, normalleştirme (okunuş eksik/bozuk → ad), önyüklemede tek biçim, iki biçimin dosyaları, içerik kuralları (harf sözcüğün baş harfi).
- E2E: 3 yaş seçimi, doğru/başka tuş; telefonda harf seçimi; okunuş ayarı istenen ses dosyasını değiştirir, 2 yaşta görünmez.

## Dur ve sor
- Ad biçimi henüz duyulmadı: önce aynı 4 satır adla üretilir, Serkan dinlemeden gerisi üretilmez.
- 120 çağrı aşılacaksa.

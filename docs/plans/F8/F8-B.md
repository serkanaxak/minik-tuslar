# F8-B — 3 yaş seviyesi: harf tuşlu sorular

## Ne ve neden
D-048: 3 yaşta harfler. Ayarlarda "3 yaş" seçilince anlatım tanıdık kalır, sorular harf tuşuyla cevaplanır. (Kısa plan; F8-A ve F8-D bitince gerekirse güncellenir.)

## Kapsam
- Dört konuda `age: 3` seviyesi (D-053): 2 yaş satırları ve sesleri olduğu gibi kullanılır, yalnız sorular değişir. Metin JSON'da çoğaltılmaz, ses dosyası kopyalanmaz (önbellek büyümez); miras alınan satır 2 yaş ses yolunu kullanır.
- Yeni cevap yolu `letter` (D-053): "Kedi K ile başlar. K tuşunu bulur musun?" Ekranda büyük harf çizimi; doğru tuş → sıcak karşılık. Başka tuş → baloncuk ve harfte tek yumuşak parlama; 3 başka basış ya da 15 sn → "Hadi devam edelim." "Yanlış" anlamı veren hiçbir şey yok.
- Alt konu başına 1 soru; sayılarda harf yerine rakam tuşu ("3 tuşunu bulur musun?").
- Dokunmatik: iki büyük harf (doğru + farklı görünen bir harf), kısa dokunma yönergesi. Öbür harf de baloncuk + parlama.
- Harf eşleme: Türkçe büyük harfle; Ç Ğ İ I Ö Ş Ü için ABD klavyesindeki karşılığı (C G I I O S U) da kabul.
- Harf ekrana metin olarak çizilir (sistem yazı tipi, dış font yok), büyük harf.
- Ayarlar: yaş seçeneği içerikten kendiliğinden çıkar; konunun seçili yaşı yoksa var olan ilk yaşa düşülür (F8-C yalnız 3 yaş).
- Büyük imleç 3 yaşta 6× (D-049), dokunma/fareyle seçim varsa.
- **Harfin okunuşu (D-053):** önce harfin sesi (kısa "b"). İlk parti 4 soru satırı (aralarında K, T, M); Serkan dinler. İyi değilse aynı satırlar harfin adıyla ("be") üretilir. Karar bu işte kesinleşir, bütün satırlara ve F8-C'ye uygulanır.
- Soruların harfi sözcükten gelir; F8-C'deki başlangıç harfleriyle sınırlı değildir (planlayıcı varsayımı).
- ~50 Gemini çağrısı, ilk parti ve yeniden denemeler dahil en çok 70; metin tablosu Serkan onayı.

## Kabul ölçütleri
1. 3 yaşta doğru harf karşılık satırını, başka harf yalnız ipucunu getirir.
2. ABD düzeninde "Ç" sorusu C ile, "İ" sorusu i ile geçer.
3. 2 yaş davranışı ve sesleri değişmez.
4. Telefonda iki harf ≥ 120 px, sığar.
5. 3 yaşın her satırının sesi var (miras alınanlar dahil).

## Testler (risk: high)
- Birim: harf eşleme tablosu, seviye birleştirme ve ses yolları, yaş/konu normalleştirme, içerik kuralları (harf sözcüğün baş harfi).
- E2E: 3 yaş seçimi, doğru/başka tuş; telefonda harf seçimi.

## Dur ve sor
- Metinler onaylanmadan ses üretilmez; ilk parti dinlenmeden gerisi üretilmez.
- İki okunuş da kötü çıkarsa ya da 70 çağrı aşılacaksa.

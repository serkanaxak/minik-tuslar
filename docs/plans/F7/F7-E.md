# F7-E — Ebeveyn ekranında hazır ad sesi

## Ne ve neden
Ebeveyn ad kutusuna yazdığı ad paket listesindeyse anlatıcı sesini tek dokunuşla kullanır (D-042, D-043). Kişisel veri: ad cihazdan çıkmaz; ağa giden tek şey herkes için aynı paket isteğidir.

## Kapsam
- Saf eşleme (`src/domain/`): Türkçe normalleştirme (trim, Türkçe küçük harf, NFC) ile tam eşleşme; listede yoksa null.
- `NameForm`: eşleşme varsa "Hazır sesi kullan" düğmesi (+ dinle). Tıklanınca paket tek istekle, Range başlığı olmadan, sabit adresten indirilir; boyut/özet dizinle doğrulanır; adın aralığı kesilip `recordings` `learn.name`'e yazılır (var olan kayıt/içe aktarmanın yerine geçer, F6-E akışıyla aynı). Paket saklanmaz.
- Çevrimdışı ya da hata: nazik ebeveyn mesajı, kayıt değişmez. Listede yoksa düğme yok; ipucu satırı kayıt/içe aktarmayı gösterir.
- i18n TR/EN; klavyeyle kullanılabilir, WCAG AA.

## Kabul ölçütleri
- E2E: listedeki ad → tek istek, adres addan bağımsız, Range yok, başka origin yok; ses kaydedilir, öğrenme ve serbest modda ad çalar. Listede olmayan ad → istek yok.

## Testler (risk: high, önce test)
- Birim: eşleme (büyük İ, ı, boşluk, aksanlı/aksansız ayrımı korunur), aralık kesme, özet uyuşmazlığında hata.
- E2E: route ile istek denetimi; çevrimdışı hata.

## Dur ve sor
- Paket isteğinin ada göre değişmesi gereken herhangi bir tasarım (izin yok).

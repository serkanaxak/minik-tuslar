# F3-C — Ebeveynin özel bölümleri

## Ne ve neden
Spec: ebeveyn etkin tuşları ve geçmek için gereken doğru basış sayısını seçer. F4-A'yı beklemez (D-071). Kısa tarif; ayrıntı F3-D bitince.

## Kapsam
- Ayarlarda (mod "Bölümler") özel bölüm listesi: ekle, düzenle, sil. Alanlar: ad, konu, tuşlar, doğru sayısı. Klavyeyle kullanılır, AA kontrast.
- Seçilebilen tuşlar: Boşluk, Enter, dört ok, rakamlar, harfler. Kayıt `customLevels`'a `profileId: null` ile; şema değişmez.
- Depoya "hepsini listele" eklenir (F4-A da kullanır). Okunan kayıt doğrulanır; bozuk kayıt atlanır.
- Oynanış F3-A motoru ve F3-B ekranı; yeni kural yok. Dokunmatikte daireler ekrana sığacak kadar tuş seçilebilir.

## Kabul ölçütleri
README çıkış ölçütü 5. Tuşsuz ya da geçersiz sayılı bölüm kaydedilemez.

## Testler
- Birim: doğrulama ve normalleştirme; listeleme.
- E2E: bölüm kur, oyna, geç, sil.

## Dur ve sor (işe başlarken, ekran taslağıyla)
- Özel bölümler hazır bölümlerden sonra mı, önce mi, yoksa onların yerine mi oynanır.
- Harf tuşu fiziksel yer (`code`) mi, yazılan harf mi: veri modeli `code` diyor; TR/ABD klavyesinde fark eder. Şema değişecekse sorulur.

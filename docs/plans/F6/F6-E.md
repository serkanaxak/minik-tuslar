# F6-E — Çocuğun adı: cihazda ad sesi (içe aktarma ya da kayıt)

## Ne ve neden
Anlatıcı çocuğa adıyla seslenir (D-035). Ad kişisel veridir: repoya, siteye, PR'a, Gemini'ye girmez (proje dur-ve-sor; D-036). Ad sesi yalnız cihazda (IndexedDB `recordings`) durur. Ad sesi yoksa `{ad}` satırları adsız çalar, yani F6-B/F6-D bu iş olmadan da tam çalışır.

## Kapsam (D-037)
- Ebeveyn ekranında (kilit arkasında) "Çocuğun adı": ad metni (yalnız ekranda, `profiles.name`) ve ad sesi için iki yol: "Ses dosyası seç" (içe aktarma) ya da "Sesinle kaydet" (≤ 2 sn). Dinle / değiştir / sil. Ses `recordings` deposunda `itemId: "learn.name"`, `lang: "tr"`; tavan ve kırpma uygulanır.
- Betik: `scripts/audio/` ad modu adı yalnız yerel ortam dosyasındaki `CHILD_NAME`'den okur (`.env.example`'da boş anahtar), anlatıcı sesi ve stiliyle üretir, çıktıyı `.gitignore`'daki `.private/` altına yazar; dosya adı ve log adı içermez. Serkan dosyayı cihazında içe aktarır. 1-3 çağrı.
- Mikrofon izni yalnız ebeveyn düğmeye basınca istenir; reddedilirse sakin açıklama, oyun etkilenmez.
- Öğrenme ekranı ad sesini `lineClips`'e verir.
- `docs/data-model.md`: `recordings` anahtarı, ad notu.

## Kabul ölçütleri
- Ağ isteği yok; ad ve kayıt cihazdan çıkmaz; silinince satırlar adsız çalar.
- Ebeveyn ekranı klavyeyle kullanılabilir, WCAG AA.

## Testler (risk: high, kişisel veri)
- Birim: depolama (sahte depo) kaydet/oku/sil; ad sesi yokken `lineClips` adsız.
- Birim: ad modu adı yalnız ortamdan alır, çıktı `public/` dışında; ad yoksa çalışmaz.
- E2E: dosya içe aktarma (sahte kısa MP3) ve sahte mikrofonla (Chromium `--use-fake-device-for-media-stream`) kaydet → öğrenmede ad parçası istenir (aynı origin dışı istek yok).

## Dur ve sor
- `.private/` ya da ad dosyası git durumunda görünürse (gitignore eksik) dur.
- Kayıt dosyasını dışa aktarma ya da başka cihaza taşıma istenirse.

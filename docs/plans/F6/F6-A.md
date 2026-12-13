# F6-A — Renk anlatım metinleri ve örnek görselleri (2 yaş, TR)

## Ne ve neden
Öğrenme modunun içeriği (D-031, D-032): 8 rengin her biri için anlatım adımları ve her örneğin görseli. Sesler F6-C'de, bu metinler onaylandıktan sonra üretilir; o yüzden metin önce gelir.

## Kapsam
- `content/learn-colors.json`: tek seviye (`age: 2`, `lang: "tr"`), `intro` ("Şimdi renkleri öğrenmeye başlıyoruz."), `outro` ("Bugünlük bu kadar.", D-034), 8 alt konu (`colors.json` id'leri, aynı sıra).
- Alt konu adımları (spec örneği): `color` "Bu sarı." (görsel: var olan renk dairesi `assets/img/colors/<id>.svg`) → her örnek için `name` "Bu muz." ve `fact` "Muz sarı renklidir. Anlaştık mı?" (ikisi aynı görsel). En az 5 örnek; 2 yaşın tanıdığı eşya, yiyecek, hayvan.
- Aday örnekler (Fluent Emoji'de doğrula, olmayanı değiştir): kırmızı elma, çilek, domates, kiraz, itfaiye arabası, uğur böceği · turuncu mandalina, havuç, basketbol topu, tilki, şeftali · sarı muz, limon, güneş, civciv, mısır · yeşil kurbağa, yaprak, ağaç, salatalık, brokoli · mavi balina, yunus, su damlası, kelebek, yaban mersini · mor üzüm, patlıcan, şemsiye, mor kalp · pembe kiraz çiçeği, domuz, flamingo, lale · kahverengi ayıcık, ayı, çikolata, ekmek, kurabiye. Var olan konu görseli (ör. `animals/horse.svg`, `colors/yellow-object.svg`) yeniden kullanılabilir.
- Yeni görseller `public/assets/img/learn/<id>.svg`, Fluent Emoji Color (MIT), ≤ 50 KB (gerekirse `scripts/img/shrink-svg.mjs`); `assets/LICENSES.md` satırları.
- `src/content/`: anlatım tipi ve yükleyici (`LEARN` ya da `getLearnLevel(topic, age)`); derleme anında import, ağ yok.
- Nesnenin rengi gerçekten o renk olmalı (görselde baskın renk). Şüpheli olanı listeden çıkar.

## Kabul ölçütleri
- 8 renk × (1 `color` + ≥ 5 örnek × 2 adım); giriş ve kapanış adımı var.
- Her görsel var, ≤ 50 KB, LICENSES'ta MIT/CC0/CC-BY/CC-BY-SA.
- Metinler kısa (≤ 8 kelime), olumsuz ya da korkutucu ifade yok, Türkçe karakterler doğru.
- PR açıklamasında renk renk bütün metinler okunur biçimde (tablo) listelenir. **Serkan metinleri onaylamadan PR birleşmez.**

## Testler (risk: medium)
- İçerik testi: alt konu id'leri `colors.json` ile birebir ve aynı sıra; adım id'leri seviye içinde benzersiz ve ASCII; her alt konuda ilk adım `color`, ardından `name`/`fact` çiftleri, örnek sayısı ≥ 5, çiftin görseli aynı; `fact` metni rengin TR adını içerir; her görsel dosyası var ve LICENSES'ta.
- Ses dosyası kontrolü bu işte yok (F6-C ekler).

## Dur ve sor
- Bir renk için Fluent'te 5 tanıdık, rengi net nesne bulunamazsa (OpenMoji CC-BY-SA ya da kendi çizimimiz lisans/stil kararı).
- Spec örneğinden farklı bir anlatım yapısı gerekirse (adım sayısı, "Anlaştık mı?" yerine başka kapanış).

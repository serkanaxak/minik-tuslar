# F1-D — Başlat ekranı, tam ekran, tuş yakalama, köşe kilidi

## Ne ve neden
Çocuk oyundan kazara çıkmasın, ebeveyn ekranına giremesin; ebeveyn ise kolayca çıkabilsin (spec "Ebeveyn kilidi", D-007, D-017).

## Kapsam
- Başlat ekranı: ortada büyük, metinsiz "oynat" dairesi (≥ 96 px). Dokununca: tam ekran (destekleniyorsa), ses kilidini açma, oyun başlar.
- Tam ekran: Chromium'da `navigator.keyboard.lock()` ile Esc basılı tutma gerektirir. Tam ekrandan çıkılırsa Esc dışındaki sonraki tuş/dokunuşta sessizce yeniden ister; olmazsa oyun sürer.
- Engellenen: Tab, Backspace, F5/Ctrl+R/Cmd+R (tarayıcı izin verdiği ölçüde), boşluk/ok kaydırma, sağ tık menüsü, metin seçimi, uzun basış menüsü, çift dokunma/kıstırma yakınlaştırma (`touch-action`, viewport), aşağı çekip yenileme (`overscroll-behavior`). Oyun etkinken `beforeunload` uyarısı (Cmd+W'ye karşı); kilit açılınca kalkar.
- `src/domain/lock*` (saf, önce test): köşe basılı tutma süresi (3000 ms; bırakınca ya da alandan çıkınca sıfırlanır); soru üretimi (iki sayı 2-9, rastgelelik dışarıdan); cevap kontrolü.
- Köşe alanı: sağ üst ~80×80 px; normal basış öğe göstermeye devam eder. 1 sn'den sonra çok soluk bir ilerleme halkası (dikkat çekmesin).
- Soru penceresi (ebeveyn ekranı kuralları: klavyeyle kullanılır, WCAG AA): "7 + 5 = ?", sayısal giriş, Onayla/Vazgeç. Yanlış ya da 20 sn işlemsiz → sessizce oyuna döner. Metinler `src/i18n/{tr,en}.ts`.
- Asgari ebeveyn ekranı (`src/parent/`): "Oyuna dön" ve "Oyunu bitir" (tam ekrandan çıkar, başlat ekranına döner). Ayarlar F4'te; işletim sistemi kısayolu uyarısı F5-A'da.

## Kabul ölçütleri
- Soru ya da ebeveyn ekranı açıkken oyun girdileri öğe göstermez; "Oyuna dön" sonrası oyun kaldığı yerden sürer.
- `bash scripts/check.sh` ve CI yeşil.

## Testler (risk: high — önce test)
- Birim: basılı tutma 2999/3000 ms sınırı; bırakınca sıfırlama; soru aralığı ve sabit tohumla tekrar üretilebilirlik; cevap kontrolü (boş, harf, doğru, yanlış).
- E2E (`page.clock`): köşe 3 sn basılı → soru; doğru cevap → ebeveyn ekranı → "Oyunu bitir" → başlat ekranı; yanlış cevap → oyun; Tab/Backspace `defaultPrevented`; sağ tık menüsü engelli.

## Dur ve sor
- Köşe süresi, soru zorluğu ya da kilit yöntemini değiştirmek gerekirse (D-007).
- Bir engelleme ebeveynin tarayıcıyı kapatmasını da imkânsız kılıyorsa.

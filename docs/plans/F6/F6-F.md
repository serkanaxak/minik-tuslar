# F6-F — Ad kutusu ve dosya düğmesi çok dar (hata)

## Ne ve neden
F6-S1'de Serkan: ebeveyn ayarlarındaki "Ad" metin kutusu web'de ve telefonda yalnız 1 karakter gösteriyor; dosya seç düğmesi de ezik. Olası kök neden: `NameForm` `.choices` fieldset'inin içinde ve `.choices input { width: 20px; height: 20px }` kuralı onay kutuları için yazılmış ama metin ve dosya girdisini de daraltıyor. Önce kök nedeni doğrula, sonra düzelt.

## Kapsam
- `.choices input` kuralı yalnız onay kutusu ve radyoya uygulanır (ya da ad alanı kendi kuralıyla ezilir); ad kutusu satırın kalan genişliğini alır (en az ~12 karakter, telefonda tam genişlik), dosya girdisi doğal boyutunda.
- Başka formlarda (konu, mod, dil, öğrenme alanları) görünüm değişmez.
- WCAG AA kontrast ve klavye odağı (görünür odak çizgisi) korunur.

## Kabul ölçütleri
- 375×667 ve 1280×800'de ad kutusu en az 12 karakter gösterir; "Kaydet/Dinle/Sil" ve dosya düğmesi kırpılmaz, yatay kaydırma yok.
- Onay kutusu ve radyolar 20 px kalır.

## Testler (risk: low, hata: önce regresyon testi)
- E2E (önce kırmızı): ayarlar açılır, ad kutusunun `boundingBox().width` ≥ 12 karakterlik genişlik (ör. ≥ 160 px) ve ≤ ekran genişliği; dosya girdisinin genişliği ≥ 120 px; iki boyutta (mobil ve masaüstü proje ya da `setViewportSize`). Onay kutusu genişliği 20 px.
- Ad içeriği testte sahte (`"Deneme"`); gerçek ad yazılmaz.

## Dur ve sor
- Kök neden CSS değil de bileşen yapısıysa ve düzeltme F6-G'nin ayar sayfasını değiştirmeyi gerektirirse (F6-G'ye bırakılır, Serkan'a sorulmaz; planlayıcıya sapma).

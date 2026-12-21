# F8-A — Cevap yolları: sol/sağ yarı, üçgen, söylenirken gösterme

## Ne ve neden
D-048: çocuk nasıl cevap vereceğini anlasın, ağırlık klavyede olsun. Bugün yönerge sözle var ama ekranda hangi hedefin kastedildiği görünmüyor; tuş yolu yalnız Boşluk/Enter.

## Kapsam
- **Yeni yol, klavye yarıları:** sol yarıdaki herhangi bir tuş evet, sağ yarıdaki hayır. Ekranda iki klavye çizimi: solu yeşil, sağı mavi. Sınır fiziksel yerle: 5/T/G/B ve solu sol; 6/Y/H/N ve sağı, oklar, Enter, sayı takımı sağ. Boşluk, Esc ve tanınmayan kod ikisi de değil (başka basış).
- **Yeni yol, üçgenli şekil** (D-053): evet yeşil üçgen, hayır mavi kare. Renk anlamı hiç değişmez.
- **Söylenirken gösterme:** yönergenin "evet" yarısında evet hedefi, "hayır" yarısında hayır hedefi bir kez yavaşça (≥ 600 ms) belirginleşir; sonra ikisi birden açılır. Basış yönerge bitene kadar baloncuk (D-036). Bütün yollarda geçerli.
- **Dağılım (2 yaş, alt konu sırasıyla):** yarılar, şekil, Boşluk/Enter, yarılar, üçgen, Boşluk/Enter; sonra baştan. Bugünkü "bir şekil bir tuş" sırasının yerine.
- **Dokunmatik:** hep şekil (D-037); üçgen sorusu üçgenle, klavye soruları yuvarlak/kare ile.
- İmleç kilidi ve büyük imleç (D-047, D-050) iki şekil yolunda da aynı davranır, klavye yollarında kilit açık kalır.
- **Metinler** (Serkan onayladı, D-053), dört konuda aynı, konu başına kopya:
  - yarılar: "Evet dersen sol taraftaki, hayır dersen sağ taraftaki tuşlara bas."
  - üçgen: "Evet dersen yeşil üçgene, hayır dersen mavi kareye dokun."
- 2 Gemini çağrısı (yeniden deneme dahil en çok 6). Yeni çizimler özgün SVG, ≤ 50 KB, LICENSES satırıyla.

## Kabul ölçütleri
1. Yarı sorusunda sol yarıdan her tuş evet, sağ yarıdan her tuş hayır satırını söyler; Boşluk ipucu verir.
2. Yönerge çalarken önce evet, sonra hayır hedefi belirginleşir; ses çalınamazsa soru yine açılır ve cevaplanır.
3. Üçgen sorusunda fareyle ve dokunmayla cevap verilir; büyük imleç çıkar; hedefler ≥ 120 px, var olan ekran boylarında sığar.
4. Dokunmatikte klavye çizimi hiç görünmez, klavye yönergesi çalmaz.
5. Dört konuda dağılım kuralı ve ses dosyaları tam; önyükleme yeni görsel ve sesleri içerir.

## Testler (risk: high, önce test)
- Birim: tuş kodu → yarı (sınır tuşları, ISO ek tuş, sayı takımı, Boşluk, bilinmeyen kod); yol × girdi tablosu; dokunmatik eşlemesi; dağılım; önyükleme listesi.
- Birim (yürütücü): hedeflerin sırası; kilit ekranına gidip dönünce yönerge baştan; ses yoksa akış.
- E2E: yarı sorusu evet/hayır, üçgen sorusu; soru yolu değişen var olan testler (sarı, yeşil) güncellenir.

## Dur ve sor
- Belirginleşme sakinlik kuralını zorlarsa (saniyede birden çok değişim).
- Üretilen ses 6 sn sınırını aşarsa.

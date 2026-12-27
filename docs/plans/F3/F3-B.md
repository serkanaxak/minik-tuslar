# F3-B — Bölüm ekranı

## Ne ve neden
F3-A'nın motorunu çocuğa gösterir. Ayrıntı F3-A bitince netleşir.

## Kapsam
- **Ayar:** modlara "Bölümler" (EN "Levels") eklenir; konu, sıra ve dil alanları serbest moddakiyle aynı. "Nasıl oynanır" metni bu modu da sayar. Önyükleme sayı öğelerini de kapsar (B4).
- **Düzen:** ortada tek ana öğe (serbest moddaki çizim ortaklaştırılır, kopyalanmaz), altta klavye ya da daireler, yanda küçük rehber. İlk öğeden önce yalnız rehber ve parlayan tuş vardır.
- **Masaüstü:** sade klavye çizimi; yalnız bölümün tuşları yazılı, öbürleri boş kutu. Harf yeri dil "en" ise ABD, yoksa Türkçe Q düzeni. Hedef yumuşakça parlar (2 sn'de en çok bir, var olan parlama). Çizime tıklanmaz (D-037): fare basışı yanlış tuş gibidir.
- **Dokunmatik:** bölümün tuşları ≥ 120 px daireler, hedef parlar. B5'te iki harf: hedef ve listeden farklı bir harf, alfabetik (D-053). Bağlı klavye de çalışır.
- **Rehber:** oyuncak ayı (`teddy-bear.svg`); görsel dışarıdan verilir, seçimi F3-D bağlar. Bütün rehber listesiyle (README) çalışan tek canlandırma: yanlış basışta hedefe doğru yavaşça döner ya da eğilir. B3'te doğru okla bir adım yürür (`walk.ts` sınırı). Yazı ve olumsuz işaret yok.
- **Bölüm sonu:** son öğenin sesi bitince ~3 sn sakin kutlama: rehber alkışlar gibi hafifçe sallanır, tek yıldız yavaşça belirir, ses yok. Sonra sıradaki bölüm kendiliğinden açılır.
- Azaltılmış harekette yalnız opaklık. Ebeveyn ekranı açıkken zaman durur.
- Bu işte oyun hep B1'den başlar; başlangıç bölümü dışarıdan verilir, geçilen bölüm bildirilir (F3-D).

## Kabul ölçütleri
README çıkış ölçütleri 2 ve 3. Yanlış tuşta ses isteği yok. Saniyede 3'ten çok parlaklık değişimi yok. Diğer modlar değişmez.

## Testler (risk: high)
- Birim: yürütücü (ses bitince kutlama, kutlamadan sonra bölüm, duraklatma, eski sesin süresi yeni öğeyi etkilemez); klavye düzeninde bütün harflerin yeri var.
- E2E (`levels.spec.ts`, `page.clock` ile): B1 → B2 geçişi, yanlış tuş, B5 harfi; mobil daireler ve boyutları.

## Dur ve sor
- İlk hal ekran görüntüsüyle Serkan'a gösterilir (masaüstü ve telefon).
- Daha hızlı parlama, sesli kutlama, yeni görsel ya da yeni kayıt gerekirse.

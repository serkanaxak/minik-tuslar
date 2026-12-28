# F3-D — İlerleme kaydı, rehber seçimi, "pıt" seçeneği

## Ne ve neden
D-072: oyun kaldığı bölümden sürer, rehber değiştirilebilir. Spec: yanlış tuşta isteğe bağlı nötr "pıt". Kısa tarif; ayrıntı F3-B bitince.

## Kapsam
- Geçilen bölüm `progress` deposuna yazılır (`profileId: "default"`, `completedAt`, `bestCorrect`; şema değişmez). Oyun ilk geçilmemiş bölümden başlar; hepsi geçildiyse B5.
- Ayarlarda (mod "Bölümler" iken) "Baştan başla" düğmesi kayıtları siler.
- **Rehber:** ayarlarda (mod "Bölümler" iken) "Rehber" seçimi, README'deki altı görsel: her seçenek küçük resim + ad, tek seçim, klavyeyle kullanılır, AA kontrast. Adlar TR ve EN sözlükte.
- Liste (`src/content/guides.ts`: kimlik, görsel) tek yerdedir. Seçim profilin var olan `companion` alanına yazılır (şema değişmez, yeni ayar alanı yok); öbür profil alanları ezilmez. Boş (bugünkü bütün cihazlar), bozuk ya da listede olmayan değer → oyuncak ayı. Depo yoksa seçim o oturumda geçerlidir.
- Rehber değişince ilerleme silinmez; oyuna dönünce yeni rehber görünür.
- "Yanlış tuşta hafif ses" onay kutusu var olan `wrongKeySound` ayarına bağlanır, varsayılan kapalı. Ses kısa, yumuşak, var olan ses tavanından geçer; art arda basışta çoğalmaz; öğe sesi sürerken çalmaz. Kodla üretilir, dosya ve Gemini yok.
- Depo açılamazsa oyun B1'den, kayıtsız oynanır.

## Kabul ölçütleri
README çıkış ölçütü 4. Bozuk kayıt oyunu durdurmaz.

## Testler
- Birim: kayıttan başlangıç bölümü (boş, kısmi, tam, bozuk); silme; "pıt" sınırı ve ayar kapalıyken sessizlik.
- Birim: rehber eksik, boş, bilinmeyen ve yanlış türde değerde oyuncak ayı; kaydetme adı ve ayarları korur; listedeki her görselin dosyası ve lisans satırı var, TR/EN adı var.
- E2E: rehber kedi seçilir, oyunda görünür, yenilenince kalır.
- E2E: B1 geçilir, sayfa yenilenir, B2 gelir; "Baştan başla" → B1.

## Dur ve sor
- Listeye repoda olmayan görsel gerekirse.
- "Pıt" olumsuz ya da irkiltici duyulursa Serkan dinler.

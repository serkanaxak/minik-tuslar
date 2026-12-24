# F8-G — Hareket metinleri

**Onay durumu:** Serkan onayladı (metinler, 85 çağrı sınırı, telefonda yeşil yuvarlak; 2026-12-24); **hazır** satırlar bugünkü oyunda çalan kayıtlardır.
Görseller `public/assets/img/` altında, hepsi repoda ve o bölümde zaten görünüyor. İstekten sonra tuş yönergesi söylenir.

## Yönergeler
| satır | metin | ses |
|---|---|---|
| yukarı ok | Sonra yukarı ok tuşuna bas. | hazır |
| aşağı ok | Sonra aşağı ok tuşuna bas. | hazır |
| dokunmatik, ok | Sonra oka dokun. | hazır |
| Boşluk | Sonra boşluk tuşuna bas. | yeni |
| dokunmatik, Boşluk yerine | Sonra yeşil yuvarlağa dokun. | yeni |

## Bölümler
| konu | bölüm | öğe (görsel) | hareket | tuş | istek | kapanış | ses |
|---|---|---|---|---|---|---|---|
| Hayvanlar | Çiftlik (`farm`) | at `animals/horse.svg` | yerinde yürü | Boşluk | Hadi at gibi yerinde yürü! Dıgıdık, dıgıdık! | Dıgıdık, dıgıdık! At ne güzel yürüyor. | yeni |
| Hayvanlar | Evdeki (`home`) | kaplumbağa `animals/turtle.svg` | çömel | aşağı ok | Hadi kaplumbağa gibi çömel! | Ne güzel çömeldin, küçücük oldun. | hazır: `crouch-*` |
| Hayvanlar | Doğadaki (`wild`) | ayı `animals/bear.svg` | sallan | Boşluk | Hadi ayı gibi sağa sola sallan! | Sallan, sallan! Koca ayı dans ediyor. | yeni |
| Hayvanlar | Sudaki (`water`) | penguen `animals/penguin.svg` | kolları indir | aşağı ok | Hadi penguen gibi kollarını indir! | Oh, ne güzel indirdin. | hazır: `arms-down-*` |
| Hayvanlar | Uzaktaki (`faraway`) | kanguru `animals/kangaroo.svg` | zıpla | yukarı ok | Hadi kanguru gibi zıpla! | Hop! Ne güzel zıpladın. | hazır: `jump-*` |
| Hayvanlar | Minik (`tiny`) | kelebek `animals/butterfly.svg` | kolları aç | Boşluk | Hadi kelebek gibi kollarını yana aç! | Kanatlar açıldı! Kelebek ne güzel uçuyor. | yeni |
| Renkler | Kırmızı (`red`) | itfaiye arabası `vehicles/firetruck.svg` | alkışla | Boşluk | Hadi itfaiye arabasını alkışla! | Nino nino! İtfaiye arabası çok sevindi. | yeni |
| Renkler | Turuncu (`orange`) | basketbol topu `learn/basketball.svg` | zıpla | yukarı ok | Hadi top gibi zıpla! | Zıp, zıp! Tıpkı top gibi. | yeni |
| Renkler | Sarı (`yellow`) | civciv `learn/chick.svg` | yerinde yürü | Boşluk | Hadi civciv gibi minik minik yerinde yürü! | Cik cik! Minik civciv yürüyüşe çıktı. | yeni |
| Renkler | Yeşil (`green`) | yaprak `learn/leaf.svg` | sallan | Boşluk | Hadi yaprak gibi sağa sola sallan! | Hışır hışır! Yaprak rüzgârda sallanıyor. | yeni |
| Renkler | Mavi (`blue`) | su damlası `learn/droplet.svg` | kolları indir | aşağı ok | Hadi su damlası gibi kollarını aşağı indir! | Şıp! Damla yere indi. | yeni |
| Renkler | Mor (`purple`) | şemsiye `learn/umbrella.svg` | kolları aç | Boşluk | Hadi şemsiye gibi kollarını yana aç! | Şemsiye açıldı! Yağmur bizi ıslatmaz. | yeni |
| Renkler | Pembe (`pink`) | çiçek `colors/pink-object.svg` | çömel | aşağı ok | Hadi çömel, çiçeği koklayalım! | Mmm, çiçek mis gibi kokuyor! | yeni |
| Renkler | Kahverengi (`brown`) | maymun `learn/monkey.svg` | kolları kaldır | yukarı ok | Hadi maymun gibi kollarını kaldır! | Kollar havada! Ne güzel kaldırdın. | hazır: `arms-up-*` |
| Sayılar | Bir (`one`) | ağaç `learn/tree.svg` | kolları kaldır | yukarı ok | Hadi ağaç gibi kollarını yukarı kaldır! | Kollar yukarıda! Kocaman bir ağaç oldun. | yeni |
| Sayılar | İki (`two`) | el `learn/hand.svg` | alkışla | Boşluk | Hadi ellerinle alkış yap! Şak, şak! | Şak, şak! Eller ne güzel ses çıkarıyor. | yeni |
| Sayılar | Üç (`three`) | yıldız `learn/star.svg` | zıpla | yukarı ok | Hadi yıldıza doğru zıpla! | Hop! Yıldıza biraz daha yaklaştın. | yeni |
| Sayılar | Dört (`four`) | yaprak `learn/leaf.svg` | çömel | aşağı ok | Hadi çömel, yaprak toplayalım! | Hışır hışır! Yaprakları topladık. | yeni |
| Sayılar | Beş (`five`) | ördek `animals/duck.svg` | yerinde yürü | Boşluk | Hadi ördek gibi paytak paytak yerinde yürü! | Vak vak! Ördek paytak paytak yürüyor. | yeni |
| Taşıtlar | Yolda (`road`) | otobüs `vehicles/bus.svg` | el salla | Boşluk | Hadi otobüse el salla! | Güle güle otobüs, yine gel! | yeni |
| Taşıtlar | Raylarda (`rail`) | tren `vehicles/train.svg` | yerinde yürü | Boşluk | Hadi tren gibi yerinde yürü! Çuf çuf! | Çuf çuf! Tren istasyona geldi. | yeni |
| Taşıtlar | Havada (`air`) | uçak `vehicles/airplane.svg` | kolları aç | Boşluk | Hadi uçak gibi kollarını yana aç! | Vııızz! Uçak bulutlara çıktı. | yeni |
| Taşıtlar | Denizde (`sea`) | gemi `vehicles/ship.svg` | sallan | Boşluk | Hadi gemi gibi sağa sola sallan! | Düüüt! Gemi dalgalarda sallanıyor. | yeni |
| Taşıtlar | İş araçları (`work`) | vinç `vehicles/crane.svg` | kolları kaldır | yukarı ok | Hadi vinç gibi kollarını yukarı kaldır! | Hop! Vinç yükü havaya kaldırdı. | yeni |
| Harfler | A (`a`) | arı `animals/bee.svg` | kolları aç | Boşluk | Hadi arı gibi kollarını yana aç! | Vız vız! Arı çiçeğe uçuyor. | yeni |
| Harfler | E (`e`) | el `learn/hand.svg` | el salla | Boşluk | Hadi el sallayalım, merhaba diyelim! | Merhaba, merhaba! El sallamak ne güzel. | yeni |
| Harfler | O (`o`) | okul `learn/school.svg` | yerinde yürü | Boşluk | Hadi okula gidelim, yerinde yürü! | Rap rap rap! İşte okula geldik. | yeni |
| Harfler | Ö (`oe`) | örümcek `learn/spider.svg` | kolları indir | aşağı ok | Örümcek aşağı iniyor! Hadi kollarını indir! | Örümcek usulca aşağı indi. | yeni |
| Harfler | K (`k`) | kedi `animals/cat.svg` | çömel | aşağı ok | Hadi kedi gibi yavaşça çömel! | Miyav! Kedi küçücük oldu. | yeni |
| Harfler | M (`m`) | maymun `animals/monkey.svg` | sallan | Boşluk | Hadi maymun gibi sağa sola sallan! | Bir sağa, bir sola! Maymun çok neşeli. | yeni |
| Harfler | B (`b`) | balon `learn/balloon.svg` | kolları kaldır | yukarı ok | Balon yükseliyor! Hadi kollarını yukarı kaldır! | Balon havada süzülüyor, ne güzel! | yeni |
| Harfler | T (`t`) | tavşan `animals/rabbit.svg` | zıpla | yukarı ok | Hadi tavşan gibi zıpla! | Zıp zıp! Tıpkı tavşan gibi. | yeni |
| Harfler | S (`s`) | sandalye `learn/chair.svg` | çömel | aşağı ok | Hadi sandalyeye oturur gibi çömel! | Oh, ne güzel oturdun! | yeni |

Dağılım: zıpla 4, çömel 5, kaldır 4, indir 3, aç 4, alkışla 2, el salla 2, yürü 5, sallan 4 = 33. Ok 16, Boşluk 17.

## Metin kuralları (F8-F de uyar)
- Boşluk'la biten harekette kapanış öğeyi anlatır, "ne güzel yaptın" demez: Boşluk'a alışkanlıkla basılmış olabilir.
- Harf adı ve `{ad}` söylenmez. Öğe o harfle başlar ve bölümün örneklerindendir.
- Uymayan benzetme yazılmaz; onun yerine konuyla ilgili istek (el salla, alkışla, topla).

## Animasyon (yalnız kapanışta, bir kez, yalnız konum/boyut/açı)
| hareket | görsel | süre |
|---|---|---|
| zıpla, kaldır / çömel, indir | bugünkü gibi yükselir / alçalır | 1600 ms |
| kolları aç | hafifçe büyür, döner eski boyuna | 1600 ms |
| alkışla | hafifçe küçülür, döner eski boyuna | 1600 ms |
| el salla | bir yana, öbür yana hafif eğilir | 2000 ms |
| yerinde yürü | iki küçük adım, yavaşça | 2400 ms |
| sallan | sağa, sola yavaşça kayar | 2400 ms |

Hiçbir yön değişimi 400 ms'den kısa değil; opaklık ve renk değişmez. `prefers-reduced-motion`: hiçbiri oynamaz.

## Çağrı ve boyut
- 33 × 2 + 2 yönerge = 68 satır; 8'i hazır → **60 Gemini çağrısı**. Önerilen sınır **85** (25 yeniden üretim payı); bir anahtarın günlük ~100 sınırına sığar.
- Yeni görsel yok, `assets/LICENSES.md`'ye 60 ses satırı eklenir.
- Hesap (var olan 11 kayıt ortalaması ~21 KB, ~2,5 sn): çevrimdışı önbellek ~1,3 MB büyür (`moves/` ~1,5 MB). Bir oyunda en çok 23 hareket sesi çözülür (Harfler), ~11 MB; bugün ~5 MB.

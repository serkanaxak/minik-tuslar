# F8-F — Öbür 19 harf: metinler, sesler, görseller

**Onay durumu:** Serkan onayladı (2026-12-26): metinler, hareketler, görseller, 360 çağrı sınırı, bölümün yeri.
Kapsam ve kurallar: `F8-F.md`, D-066..D-069. Ğ yok: adla başlamaz.

## Nasıl okunur
- Akış: tanıtım → örnekler (önce ad satırı, sonra harf satırı) → özet → hareket. Tanıtım ve özette büyük harf yazıyla çizilir.
- `{ad}` seslendirilmez, cihazdaki kayıttan çalar. Kayıt yoksa satır adsız çalar.
- **Soru:** yeni metin ve ses yok. F8-E'nin hazır sorusu ("{ad}, senin adın C ile başlar. C tuşunu bulur musun?", cevabı "Yaşasın, buldun! Bu senin adının ilk harfi!") ilk ve son örneğin ardından, o örneğin görseliyle gelir.
- **Çağrı:** ünsüzde harfi söyleyen satır iki okunuşla 2, ünlüde 1; "Bu …" satırı ve hareket satırı 1; hazır kayıt 0. Hazır sesin yolu `public/assets/audio/tr/learn/` altındadır, hareketinki `moves/` altında.
- **Görsel:** `public/assets/img/` altında. "yeni" yazmayanlar repoda ve lisans listesinde.
- Özet üç örnek sayar: beş örnekli özetler D-039'un 10,5 sn sınırını aşmıştı (D-063). Tahmin ~7 sn, ölçülmedi.
- Hareket satırlarında harf adı ve `{ad}` yok; Boşluk'la biten kapanış öğeyi anlatır (`F8-G-taslak.md`).

## Toplam
| iş | harfler | bölüm | hareket | çağrı | yeni görsel |
|---|---|---|---|---|---|
| F8-F | C Ç D F | 68 | 4 | 72 | 12 |
| F8-H | G H I İ J | 63 | 6 | 69 | 11 |
| F8-J | L N P R | 64 | 6 | 70 | 10 |
| F8-K | Ş U Ü V Y Z | 82 | 4 | 86 | 13 |
| **Toplam** | 19 harf, 88 örnek | 277 | 20 | **297** | **46** |

Örnek sayısı 5; I ve J'de 3, N'de 4, Ü'de 3 (D-066). İ, P, U, Y istisnasız 5'e ulaşır.

## Harfler

### C (`c`) · 18 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu C harfi. | — | büyük C | 2 |
| civciv | Bu civciv. (hazır: `colors/age2/yellow-chick-name`) | Civciv C ile başlar. Cik cik! | `learn/chick.svg` | 2 |
| ceket | Bu ceket. | Ceket C ile başlar. Üşüyünce giyeriz! | **yeni:** `learn/coat.svg` | 3 |
| cüzdan | Bu cüzdan. | Cüzdan C ile başlar. İçinde para durur! | **yeni:** `learn/purse.svg` | 3 |
| cip | Bu cip. | Cip C ile başlar. Tozlu yollarda gider! | **yeni:** `learn/jeep.svg` | 3 |
| can simidi | Bu can simidi. | Can simidi C ile başlar. Suda yüzer! | **yeni:** `learn/ring-buoy.svg` | 3 |
| özet | {ad}, C harfini öğrendik! Civciv, cip, ceket; hepsi C ile başlar. | — | büyük C | 2 |
| hareket (yerinde yürü, Boşluk) | Hadi civciv gibi minik minik yerinde yürü! | Cik cik! Minik civciv yürüyüşe çıktı. | `learn/chick.svg` | 0, hazır: `colors-yellow-*` |

### Ç (`c-cedilla`) · 16 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu Ç harfi. | — | büyük Ç | 2 |
| çilek | Bu çilek. (hazır: `colors/age2/red-strawberry-name`) | Çilek Ç ile başlar. Tatlı mı tatlı! | `learn/strawberry.svg` | 2 |
| çorap | Bu çorap. | Çorap Ç ile başlar. Ayağımıza giyeriz! | **yeni:** `learn/socks.svg` | 3 |
| çöp arabası | Bu çöp arabası. (hazır: `vehicles/age2/work-garbagetruck-name`) | Çöp arabası Ç ile başlar. Çöpleri toplar! | `vehicles/garbagetruck.svg` | 2 |
| çanta | Bu çanta. | Çanta Ç ile başlar. Sırtımıza takarız! | **yeni:** `learn/backpack.svg` | 3 |
| çiçek | Bu çiçek. (hazır: `colors/age2/pink-blossom-name`) | Çiçek Ç ile başlar. Mis gibi kokar! | `colors/pink-object.svg` | 2 |
| özet | {ad}, Ç harfini öğrendik! Çilek, çorap, çiçek; hepsi Ç ile başlar. | — | büyük Ç | 2 |
| hareket (çömel, aşağı ok) | Hadi çömel, çiçeği koklayalım! | Mmm, çiçek mis gibi kokuyor! | `colors/pink-object.svg` | 0, hazır: `colors-pink-*` |

### D (`d`) · 19 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu D harfi. | — | büyük D | 2 |
| domates | Peki bu ne? Bu domates! (hazır: `colors/age2/red-tomato-name`) | Domates D ile başlar. Yusyuvarlak! | `learn/tomato.svg` | 2 |
| davul | Bu davul. | Davul D ile başlar. Güm güm! | **yeni:** `learn/drum.svg` | 3 |
| deve | Bu deve. (hazır: `animals/age2/faraway-camel-name`) | Deve D ile başlar. Sırtında hörgücü var! | `animals/camel.svg` | 2 |
| dondurma | Bu dondurma. | Dondurma D ile başlar. Buz gibi! | **yeni:** `learn/ice-cream.svg` | 3 |
| dinozor | Bu dinozor. | Dinozor D ile başlar. Çok eskiden yaşamış! | **yeni:** `learn/dinosaur.svg` | 3 |
| özet | {ad}, D harfini öğrendik! Domates, davul, deve; hepsi D ile başlar. | — | büyük D | 2 |
| hareket (yerinde yürü, Boşluk) | Hadi dinozor gibi kocaman adımlarla yerinde yürü! | Güm, güm! Koca dinozor yürüyüşe çıktı. | `learn/dinosaur.svg` | 2 |

### F (`f`) · 19 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu F harfi. | — | büyük F | 2 |
| fil | Bu fil. (hazır: `animals/age2/wild-elephant-name`) | Fil F ile başlar. Hortumu upuzun! | `animals/elephant.svg` | 2 |
| fare | Bu fare. | Fare F ile başlar. Minicik! | **yeni:** `learn/mouse.svg` | 3 |
| flamingo | {ad}, bak kim gelmiş! Bu flamingo. (hazır: `colors/age2/pink-flamingo-name`) | Flamingo F ile başlar. Pembe mi pembe! | `learn/flamingo.svg` | 2 |
| fırça | Bu fırça. | Fırça F ile başlar. Resmimizi boyarız! | **yeni:** `learn/paintbrush.svg` | 3 |
| futbol topu | Bu futbol topu. | Futbol topu F ile başlar. Ayağımızla vururuz! | **yeni:** `learn/soccer-ball.svg` | 3 |
| özet | {ad}, F harfini öğrendik! Fil, fare, fırça; hepsi F ile başlar. | — | büyük F | 2 |
| hareket (kolları kaldır, yukarı ok) | Hadi fil hortumu gibi kollarını yukarı kaldır! | Hop! Fil hortumunu havaya kaldırdı. | `animals/elephant.svg` | 2 |

### G (`g`) · 17 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu G harfi. | — | büyük G | 2 |
| gemi | Bu gemi. (hazır: `vehicles/age2/sea-ship-name`) | Gemi G ile başlar. Düüüt! | `vehicles/ship.svg` | 2 |
| gitar | Bu gitar. | Gitar G ile başlar. Dın dın dın! | **yeni:** `learn/guitar.svg` | 3 |
| güneş | {ad}, bu ne? Bu güneş! (hazır: `colors/age2/yellow-sun-name`) | Güneş G ile başlar. Bizi ısıtır! | `learn/sun.svg` | 2 |
| göz | Bu göz. | Göz G ile başlar. Kırp kırp yaparız! | `learn/eye.svg` | 3 |
| gökkuşağı | Bu gökkuşağı. | Gökkuşağı G ile başlar. Rengârenk! | **yeni:** `learn/rainbow.svg` | 3 |
| özet | {ad}, G harfini öğrendik! Gemi, gitar, güneş; hepsi G ile başlar. | — | büyük G | 2 |
| hareket (sallan, Boşluk) | Hadi gemi gibi sağa sola sallan! | Düüüt! Gemi dalgalarda sallanıyor. | `vehicles/ship.svg` | 0, hazır: `vehicles-sea-*` |

### H (`h`) · 18 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu H harfi. | — | büyük H | 2 |
| havuç | Bu havuç. (hazır: `colors/age2/orange-carrot-name`) | Havuç H ile başlar. Kıtır kıtır! | `learn/carrot.svg` | 2 |
| horoz | Bu horoz. | Horoz H ile başlar. Sabah erkenden öter! | `animals/rooster.svg` | 3 |
| helikopter | Bu helikopter. (hazır: `vehicles/age2/air-helicopter-name`) | Helikopter H ile başlar. Pervanesi döner! | `vehicles/helicopter.svg` | 2 |
| hediye | Bu hediye. | Hediye H ile başlar. Kurdelesi kıpkırmızı! | **yeni:** `learn/gift.svg` | 3 |
| hızlı tren | {ad}, bu ne? Bu hızlı tren! (hazır: `vehicles/age2/rail-bullet-train-name`) | Hızlı tren H ile başlar. Vuuu! | `learn/bullet-train.svg` | 2 |
| özet | {ad}, H harfini öğrendik! Havuç, horoz, hediye; hepsi H ile başlar. | — | büyük H | 2 |
| hareket (kolları aç, Boşluk) | Hadi helikopter gibi kollarını yana aç! | Pırrr! Helikopter havalandı. | `vehicles/helicopter.svg` | 2 |

### I (`i-dotless`) · 10 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu I harfi. | — | büyük I | 1 |
| ışık | Bu ışık. | Işık I ile başlar. Odamızı aydınlatır! | **yeni:** `learn/light-bulb.svg` | 2 |
| ıspanak | Bu ıspanak. | Ispanak I ile başlar. Yemyeşil! | **yeni:** `learn/spinach.svg` | 2 |
| ıstakoz | Bu ıstakoz. | Istakoz I ile başlar. Kocaman kıskaçları var! | **yeni:** `learn/lobster.svg` | 2 |
| özet | {ad}, I harfini öğrendik! Işık, ıspanak, ıstakoz; hepsi I ile başlar. | — | büyük I | 1 |
| hareket (kolları kaldır, yukarı ok) | Hadi ışığa doğru kollarını yukarı kaldır! | Kollar yukarıda! Işık pırıl pırıl parlıyor. | `learn/light-bulb.svg` | 2 |

### İ (`i-dotted`) · 9 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu İ harfi. | — | büyük İ | 1 |
| inek | Bu inek. (hazır: `animals/age2/farm-cow-name`) | İnek İ ile başlar. Möö! | `animals/cow.svg` | 1 |
| ip | Bu ip. | İp İ ile başlar. Upuzun! | **yeni:** `learn/thread.svg` | 2 |
| itfaiye arabası | Bu itfaiye arabası. (hazır: `colors/age2/red-firetruck-name`) | İtfaiye arabası İ ile başlar. Nino nino! | `vehicles/firetruck.svg` | 1 |
| iki | {ad}, bak! Bu iki. (hazır: `numbers/age2/two-subject`) | İki İ ile başlar. Bir, iki! | `numbers/two.svg` | 1 |
| itfaiyeci | Bu itfaiyeci. | İtfaiyeci İ ile başlar. Yangını söndürür! | **yeni:** `learn/firefighter.svg` | 2 |
| özet | {ad}, İ harfini öğrendik! İnek, ip, iki; hepsi İ ile başlar. | — | büyük İ | 1 |
| hareket (alkışla, Boşluk) | Hadi itfaiye arabasını alkışla! | Nino nino! İtfaiye arabası çok sevindi. | `vehicles/firetruck.svg` | 0, hazır: `colors-red-*` |

### J (`j`) · 15 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu J harfi. | — | büyük J | 2 |
| jimnastik | Bak, jimnastik! | Jimnastik J ile başlar. Hop, hop! | **yeni:** `learn/gymnastics.svg` | 3 |
| jeton | Bu jeton. | Jeton J ile başlar. Yuvarlacık! | **yeni:** `learn/token.svg` | 3 |
| japon balığı | Bu japon balığı. | Japon balığı J ile başlar. Turuncu mu turuncu! | **yeni:** `learn/goldfish.svg` | 3 |
| özet | {ad}, J harfini öğrendik! Jimnastik, jeton, japon balığı; hepsi J ile başlar. | — | büyük J | 2 |
| hareket (zıpla, yukarı ok) | Hadi jimnastik yapalım, zıpla! | Hop, hop! Ne güzel jimnastik yaptın. | `learn/gymnastics.svg` | 2 |

### L (`l`) · 18 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu L harfi. | — | büyük L | 2 |
| limon | Bu limon. (hazır: `colors/age2/yellow-lemon-name`) | Limon L ile başlar. Ekşi mi ekşi! | `learn/lemon.svg` | 2 |
| lolipop | Bu lolipop. | Lolipop L ile başlar. Rengârenk! | **yeni:** `learn/lollipop.svg` | 3 |
| lokomotif | Bu lokomotif. (hazır: `vehicles/age2/rail-locomotive-name`) | Lokomotif L ile başlar. Vagonları çeker! | `learn/locomotive.svg` | 2 |
| leopar | Bu leopar. | Leopar L ile başlar. Benek benek! | **yeni:** `learn/leopard.svg` | 3 |
| lale | Bu lale. (hazır: `colors/age2/pink-tulip-name`) | Lale L ile başlar. Baharda açar! | `learn/tulip.svg` | 2 |
| özet | {ad}, L harfini öğrendik! Limon, leopar, lale; hepsi L ile başlar. | — | büyük L | 2 |
| hareket (sallan, Boşluk) | Hadi lale gibi sağa sola sallan! | Rüzgâr esti. Lale usul usul sallanıyor. | `learn/tulip.svg` | 2 |

### N (`n`) · 18 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu N harfi. | — | büyük N | 2 |
| nota | Bu nota. | Nota N ile başlar. La la la! | **yeni:** `learn/musical-note.svg` | 3 |
| nazar boncuğu | Bu nazar boncuğu. | Nazar boncuğu N ile başlar. Masmavi! | **yeni:** `learn/nazar.svg` | 3 |
| nilüfer | Bu nilüfer. | Nilüfer N ile başlar. Suda açar! | **yeni:** `learn/water-lily.svg` | 3 |
| nine | Bu nine. | Nine N ile başlar. Bize masal anlatır! | **yeni:** `learn/grandmother.svg` | 3 |
| özet | {ad}, N harfini öğrendik! Nota, nilüfer, nine; hepsi N ile başlar. | — | büyük N | 2 |
| hareket (alkışla, Boşluk) | Hadi müzik yapalım, alkışla! | Şak, şak! Notalar şarkı oldu. | `learn/musical-note.svg` | 2 |

### P (`p`) · 14 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu P harfi. | — | büyük P | 2 |
| penguen | Bu penguen. (hazır: `animals/age2/water-penguin-name`) | Penguen P ile başlar. Paytak paytak yürür! | `animals/penguin.svg` | 2 |
| patlıcan | Bu patlıcan. (hazır: `colors/age2/purple-eggplant-name`) | Patlıcan P ile başlar. Mosmor! | `learn/eggplant.svg` | 2 |
| panda | Bu panda. (hazır: `animals/age2/faraway-panda-name`) | Panda P ile başlar. Siyah beyaz! | `animals/panda.svg` | 2 |
| pantolon | Bu pantolon. (hazır: `colors/age2/blue-jeans-name`) | Pantolon P ile başlar. Bacaklarımıza giyeriz! | `learn/jeans.svg` | 2 |
| pembe | Şimdi pembeye bakalım. Bu pembe. (hazır: `colors/age2/pink-color`) | Pembe P ile başlar. Flamingo gibi! | `colors/pink.svg` | 2 |
| özet | {ad}, P harfini öğrendik! Penguen, panda, pembe; hepsi P ile başlar. | — | büyük P | 2 |
| hareket (kolları indir, aşağı ok) | Hadi penguen gibi kollarını indir! | Oh, ne güzel indirdin. | `animals/penguin.svg` | 0, hazır: `arms-down-*` |

### R (`r`) · 20 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu R harfi. | — | büyük R | 2 |
| robot | Bu robot. | Robot R ile başlar. Bip bop! | **yeni:** `learn/robot.svg` | 3 |
| roket | Bu roket. (hazır: `vehicles/age2/air-rocket-name`) | Roket R ile başlar. Fışşş! | `learn/rocket.svg` | 2 |
| radyo | Bu radyo. | Radyo R ile başlar. Müzik çalar! | **yeni:** `learn/radio.svg` | 3 |
| rakun | Bu rakun. | Rakun R ile başlar. Yüzü maskeli gibi! | **yeni:** `learn/raccoon.svg` | 3 |
| resim | Bu resim. | Resim R ile başlar. Duvara asarız! | **yeni:** `learn/picture.svg` | 3 |
| özet | {ad}, R harfini öğrendik! Robot, roket, resim; hepsi R ile başlar. | — | büyük R | 2 |
| hareket (yerinde yürü, Boşluk) | Hadi robot gibi yerinde yürü! Bip bop! | Bip bop, bip bop! Robot yürüyor. | `learn/robot.svg` | 2 |

### Ş (`s-cedilla`) · 18 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu Ş harfi. | — | büyük Ş | 2 |
| şapka | Bu şapka. | Şapka Ş ile başlar. Güneşte takarız! | **yeni:** `learn/cap.svg` | 3 |
| şemsiye | Bu şemsiye. (hazır: `colors/age2/purple-umbrella-name`) | Şemsiye Ş ile başlar. Yağmurda açarız! | `learn/umbrella.svg` | 2 |
| şeker | Bu şeker. | Şeker Ş ile başlar. Tatlı mı tatlı! | **yeni:** `learn/candy.svg` | 3 |
| şato | Bu şato. | Şato Ş ile başlar. Kuleleri var! | **yeni:** `learn/castle.svg` | 3 |
| şeftali | Bu şeftali. | Şeftali Ş ile başlar. Kabuğu kadife gibi! | **yeni:** `learn/peach.svg` | 3 |
| özet | {ad}, Ş harfini öğrendik! Şapka, şeker, şato; hepsi Ş ile başlar. | — | büyük Ş | 2 |
| hareket (kolları aç, Boşluk) | Hadi şemsiye gibi kollarını yana aç! | Şemsiye açıldı! Yağmur bizi ıslatmaz. | `learn/umbrella.svg` | 0, hazır: `colors-purple-*` |

### U (`u`) · 10 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu U harfi. | — | büyük U | 1 |
| uçak | Bu uçak. (hazır: `vehicles/age2/air-airplane-name`) | Uçak U ile başlar. Bulutların üstünde uçar! | `vehicles/airplane.svg` | 1 |
| uçurtma | Bu uçurtma. | Uçurtma U ile başlar. Rüzgârda uçar! | **yeni:** `learn/kite.svg` | 2 |
| uğur böceği | Bu uğur böceği. (hazır: `animals/age2/tiny-ladybug-name`) | Uğur böceği U ile başlar. Benek benek! | `animals/ladybug.svg` | 1 |
| uzay | Bu uzay. | Uzay U ile başlar. Yıldızlarla dolu! | **yeni:** `learn/space.svg` | 2 |
| uzaylı | Bu uzaylı. | Uzaylı U ile başlar. Yeşil mi yeşil! | **yeni:** `learn/alien.svg` | 2 |
| özet | {ad}, U harfini öğrendik! Uçak, uçurtma, uzay; hepsi U ile başlar. | — | büyük U | 1 |
| hareket (kolları aç, Boşluk) | Hadi uçak gibi kollarını yana aç! | Vııızz! Uçak bulutlara çıktı. | `vehicles/airplane.svg` | 0, hazır: `vehicles-air-*` |

### Ü (`u-umlaut`) · 8 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu Ü harfi. | — | büyük Ü | 1 |
| üzüm | Bu üzüm. (hazır: `colors/age2/purple-grapes-name`) | Üzüm Ü ile başlar. Tane tane! | `colors/purple-object.svg` | 1 |
| üç | {ad}, bak! Bu üç. (hazır: `numbers/age2/three-subject`) | Üç Ü ile başlar. Bir, iki, üç! | `numbers/three.svg` | 1 |
| üçgen | Bu üçgen. | Üçgen Ü ile başlar. Üç köşesi var! | `learn/answer-triangle.svg` | 2 |
| özet | {ad}, Ü harfini öğrendik! Üzüm, üç, üçgen; hepsi Ü ile başlar. | — | büyük Ü | 1 |
| hareket (çömel, aşağı ok) | Hadi çömel, üzüm toplayalım! | Tane tane! Üzümleri topladık. | `colors/purple-object.svg` | 2 |

### V (`v`) · 17 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu V harfi. | — | büyük V | 2 |
| vapur | {ad}, bu ne? Bu vapur! (hazır: `vehicles/age2/sea-ferry-name`) | Vapur V ile başlar. Denizde gider! | `learn/ferry.svg` | 2 |
| valiz | Bu valiz. | Valiz V ile başlar. Tatile götürürüz! | **yeni:** `learn/suitcase.svg` | 3 |
| vinç | Bu vinç. (hazır: `vehicles/age2/work-crane-name`) | Vinç V ile başlar. Ağır yükleri kaldırır! | `vehicles/crane.svg` | 2 |
| vagon | Bu vagon. | Vagon V ile başlar. Raylarda gider! | **yeni:** `learn/wagon.svg` | 3 |
| voleybol topu | Bu voleybol topu. | Voleybol topu V ile başlar. Elimizle vururuz! | **yeni:** `learn/volleyball.svg` | 3 |
| özet | {ad}, V harfini öğrendik! Vapur, valiz, vinç; hepsi V ile başlar. | — | büyük V | 2 |
| hareket (kolları kaldır, yukarı ok) | Hadi vinç gibi kollarını yukarı kaldır! | Hop! Vinç yükü havaya kaldırdı. | `vehicles/crane.svg` | 0, hazır: `vehicles-work-*` |

### Y (`y`) · 14 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu Y harfi. | — | büyük Y | 2 |
| yıldız | Bu yıldız. (hazır: `colors/age2/yellow-star-name`) | Yıldız Y ile başlar. Geceleri parlar! | `learn/star.svg` | 2 |
| yaprak | {ad}, bu ne? Bu yaprak! (hazır: `colors/age2/green-leaf-name`) | Yaprak Y ile başlar. Hışır hışır! | `learn/leaf.svg` | 2 |
| yunus | Bu yunus. (hazır: `animals/age2/water-dolphin-name`) | Yunus Y ile başlar. Suda zıplar! | `animals/dolphin.svg` | 2 |
| yengeç | Bu yengeç. (hazır: `animals/age2/water-crab-name`) | Yengeç Y ile başlar. Yan yan yürür! | `animals/crab.svg` | 2 |
| yelkenli | Bu yelkenli. (hazır: `vehicles/age2/sea-sailboat-name`) | Yelkenli Y ile başlar. Rüzgârla gider! | `learn/sailboat.svg` | 2 |
| özet | {ad}, Y harfini öğrendik! Yıldız, yaprak, yunus; hepsi Y ile başlar. | — | büyük Y | 2 |
| hareket (zıpla, yukarı ok) | Hadi yıldıza doğru zıpla! | Hop! Yıldıza biraz daha yaklaştın. | `learn/star.svg` | 0, hazır: `numbers-three-*` |

### Z (`z`) · 19 çağrı
| satır | ad satırı / istek | harf satırı / kapanış | görsel | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak, senin harfin! Bu Z harfi. | — | büyük Z | 2 |
| zebra | {ad}, bu ne? Bu zebra! (hazır: `animals/age2/faraway-zebra-name`) | Zebra Z ile başlar. Çizgi çizgi! | `animals/zebra.svg` | 2 |
| zil | Bu zil. | Zil Z ile başlar. Çın çın! | **yeni:** `learn/bell.svg` | 3 |
| zeytin | Bu zeytin. | Zeytin Z ile başlar. Kahvaltıda yeriz! | **yeni:** `learn/olive.svg` | 3 |
| zarf | Bu zarf. | Zarf Z ile başlar. İçine mektup koyarız! | **yeni:** `learn/envelope.svg` | 3 |
| zürafa | Bu zürafa. (hazır: `animals/age2/faraway-giraffe-name`) | Zürafa Z ile başlar. Boynu upuzun! | `animals/giraffe.svg` | 2 |
| özet | {ad}, Z harfini öğrendik! Zebra, zil, zürafa; hepsi Z ile başlar. | — | büyük Z | 2 |
| hareket (kolları kaldır, yukarı ok) | Hadi zürafa gibi uzan, kollarını kaldır! | Upuzun oldun! Tıpkı zürafa gibi. | `animals/giraffe.svg` | 2 |

## Yeni görseller
Kaynak: resmi `microsoft/fluentui-emoji`, `assets/<ad>/Color` (MIT; kişi çizimlerinde `assets/<ad>/Default/Color`). 45 adın hepsinin depoda olduğu ve çizimin sözcüğe uyduğu 2026-12-26'da bakılarak doğrulandı. Uygulayıcı indirir, ≤ 50 KB yapar (`scripts/img/shrink-svg.mjs`), `assets/LICENSES.md`'ye yazar.

| harf | sözcük | dosya | Fluent adı | KB |
|---|---|---|---|---|
| C | ceket | `learn/coat.svg` | Coat | 28 |
| C | cüzdan | `learn/purse.svg` | Purse | 10 |
| C | cip | `learn/jeep.svg` | Sport utility vehicle | 31 |
| C | can simidi | `learn/ring-buoy.svg` | Ring buoy | 40 |
| Ç | çorap | `learn/socks.svg` | Socks | 23 |
| Ç | çanta | `learn/backpack.svg` | Backpack | 14 |
| D | davul | `learn/drum.svg` | Drum | 26 |
| D | dondurma | `learn/ice-cream.svg` | Soft ice cream | 17 |
| D | dinozor | `learn/dinosaur.svg` | Sauropod | 31 |
| F | fare | `learn/mouse.svg` | Mouse | 32 |
| F | fırça | `learn/paintbrush.svg` | Paintbrush | 8 |
| F | futbol topu | `learn/soccer-ball.svg` | Soccer ball | 33 |
| G | gitar | `learn/guitar.svg` | Guitar | 13 |
| G | gökkuşağı | `learn/rainbow.svg` | Rainbow | 11 |
| H | hediye | `learn/gift.svg` | Wrapped gift | 12 |
| I | ışık | `learn/light-bulb.svg` | Light bulb | 12 |
| I | ıspanak | `learn/spinach.svg` | Leafy green | 32 |
| I | ıstakoz | `learn/lobster.svg` | Lobster | 34 |
| İ | ip | `learn/thread.svg` | Thread | 16 |
| İ | itfaiyeci | `learn/firefighter.svg` | Firefighter | 61, balta silinir, küçültülür |
| J | jimnastik | `learn/gymnastics.svg` | Person cartwheeling | 43 |
| J | jeton | `learn/token.svg` | Coin | 11 |
| J | japon balığı | `learn/goldfish.svg` | **özgün çizim** (Fluent'te yok) | ≤ 50 |
| L | lolipop | `learn/lollipop.svg` | Lollipop | 9 |
| L | leopar | `learn/leopard.svg` | Leopard | 31 |
| N | nota | `learn/musical-note.svg` | Musical note | 8 |
| N | nazar boncuğu | `learn/nazar.svg` | Nazar amulet | 5 |
| N | nilüfer | `learn/water-lily.svg` | Lotus | 7 |
| N | nine | `learn/grandmother.svg` | Old woman | 37 |
| R | robot | `learn/robot.svg` | Robot | 10 |
| R | radyo | `learn/radio.svg` | Radio | 32 |
| R | rakun | `learn/raccoon.svg` | Raccoon | 31 |
| R | resim | `learn/picture.svg` | Framed picture | 29 |
| Ş | şapka | `learn/cap.svg` | Billed cap | 7 |
| Ş | şeker | `learn/candy.svg` | Candy | 8 |
| Ş | şato | `learn/castle.svg` | Castle | 18 |
| Ş | şeftali | `learn/peach.svg` | Peach | 10 |
| U | uçurtma | `learn/kite.svg` | Kite | 16 |
| U | uzay | `learn/space.svg` | Milky way | 20 |
| U | uzaylı | `learn/alien.svg` | Alien | 11 |
| V | valiz | `learn/suitcase.svg` | Luggage | 17 |
| V | vagon | `learn/wagon.svg` | Railway car | 31 |
| V | voleybol topu | `learn/volleyball.svg` | Volleyball | 21 |
| Z | zil | `learn/bell.svg` | Bell | 8 |
| Z | zeytin | `learn/olive.svg` | Olive | 3 |
| Z | zarf | `learn/envelope.svg` | Envelope | 9 |

## Görselde bakılacaklar
- ıspanak: Fluent'te ıspanak yok; "Leafy green" yeşil yapraklı sebzedir (Serkan onayladı).
- itfaiyeci: çizimdeki balta silinir (Serkan, 2026-12-26); lisans satırına "uyarlandı" yazılır.
- jeton: Fluent'teki altın para, üstünde bina kabartması var.
- cip: TDK yazımı "cip"tir ("jip" yok), bu yüzden C'dedir.
- japon balığı: turuncu balık, taşıt çizimlerinin tarzında (D-051), kendi çizimimiz.
- üçgen: yeşil üçgen 2 yaşta "evet" düğmesidir; 3 yaşta düğme olarak gelmez.

Elenenler: jöle (Fluent'teki krem karamel), istasyon (çizim tren gibi), jaguar, nar, ütü, incir (Fluent'te yok).

## Boyut (hesap, var olan kayıtların ortalamasıyla; 64 kbps)
| kalem | MB |
|---|---|
| 277 bölüm + 20 hareket kaydı | +9,5 |
| 46 görsel | +0,9 |
| ünlülerin aynı iki kopyası silinir (46 dosya) | −1,7 |
| **çevrimdışı önbellek** (bugün ~28 MB) | **~+8,7** |

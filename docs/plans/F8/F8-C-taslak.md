# F8-C — Harfler konusu, sesli satırlar

Oynama sırası: A, E, O, Ö, K, M, B, T, S (Serkan, 2026-12-22, D-060).
**Onay durumu:** bütün metinler onaylı (Serkan, 2026-12-22, D-060, D-061); öküz yerine örgü. Kendi adının harfi için tam bölümler ayrı iştir: `F8-F.md`.

`{ad}` seslendirilmez, ad cihazdaki kayıttan çalar.
Her örnek iki adımdır: "Bu balina." → "Balina B ile başlar. Kocaman!" Sorunun geldiği örnekte ikinci adım harfsiz hazır satırdır; harfi hemen ardından sorunun kendisi söyler.

- **Yeni ×2:** harf söylenir, iki okunuş da üretilir (D-057): 2 çağrı. **Yeni ×1:** A'nın adı ve sesi aynıdır ya da satırda harf yok: 1 çağrı.
- **Hazır:** repodaki ses kullanılır, 0 çağrı. Kaynak yolu `public/assets/audio/tr/learn/` altındadır; sorularda ve cevaplarda iki okunuş da (`-sound`) hazır.
- Görseller `public/assets/img/` altında; **yeni:** yazmayanlar var ve lisans listesinde. Harf tanıtımı ve özette görsel yerine büyük harf yazıyla çizilir.

## Ortak satırlar
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| giriş | {ad}, şimdi harfleri öğrenmeye başlıyoruz. | büyük A | yeni ×1 | 1 |
| cevap gelmezse | Hadi devam edelim. | — | hazır: `colors/age2/no-answer` | 0 |
| dokunmatik yönergesi | Ekrandaki harfe dokun. | — | hazır: `colors/age3/instruction-letter-touch` | 0 |
| bitiş | Bugünlük bu kadar. | büyük A | hazır: `colors/age2/outro` | 0 |

## A harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak! Bu A harfi. | büyük A | yeni ×1 | 1 |
| arı | Bu arı. | `animals/bee.svg` | hazır: `animals/age2/tiny-bee-name` | 0 |
| arı, harf | Arı A ile başlar. Vız vız! | `animals/bee.svg` | yeni ×1 | 1 |
| araba | Bu araba. | `vehicles/car.svg` | hazır: `vehicles/age2/road-car-name` | 0 |
| araba, harf | Araba A ile başlar. Düt düt! | `vehicles/car.svg` | yeni ×1 | 1 |
| at | Bu at. | `animals/horse.svg` | hazır: `colors/age2/brown-horse-name` | 0 |
| at, bilgi | At dıgıdık koşar. Hızlı mı hızlı! | `animals/horse.svg` | hazır: `animals/age2/farm-horse-fact` | 0 |
| **soru** (öbür harf O) | {ad}, at A ile başlar. A tuşunu bulur musun? | `animals/horse.svg` | hazır: `colors/age3/brown-letter` | 0 |
| cevap | Yaşasın, buldun! A, at! | `animals/horse.svg` | hazır: `colors/age3/brown-letter-yes` | 0 |
| aslan | {ad}, bu ne? Bu aslan! | `animals/lion.svg` | hazır: `animals/age2/wild-lion-name` | 0 |
| aslan, harf | Aslan A ile başlar. Yelesi kabarık! | `animals/lion.svg` | yeni ×1 | 1 |
| ayı | Bu ayı. | `animals/bear.svg` | hazır: `animals/age2/wild-bear-name` | 0 |
| ayı, harf | Ayı A ile başlar. Bal sever! | `animals/bear.svg` | yeni ×1 | 1 |
| özet | {ad}, A harfini öğrendik! Arı, araba, at, aslan, ayı; hepsi A ile başlar. | büyük A | yeni ×1 | 1 |

## B harfi (ilk üretilen parti)
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, gel bakalım! Bu B harfi. | büyük B | yeni ×2 | 2 |
| balina | Bu balina. | `animals/whale.svg` | hazır: `colors/age2/blue-whale-name` | 0 |
| balina, harf | Balina B ile başlar. Kocaman! | `animals/whale.svg` | yeni ×2 | 2 |
| balık | Bu balık. | `animals/fish.svg` | hazır: `animals/age2/water-fish-name` | 0 |
| balık, bilgi | Balık suda yüzer. Baloncuk çıkarır! | `animals/fish.svg` | hazır: `animals/age2/water-fish-fact` | 0 |
| **soru** (öbür harf T) | {ad}, balık B ile başlar. B tuşunu bulur musun? | `animals/fish.svg` | hazır: `animals/age3/water-letter` | 0 |
| cevap | Yaşasın, buldun! B, balık! | `animals/fish.svg` | hazır: `animals/age3/water-letter-yes` | 0 |
| baykuş | Bu baykuş. | `animals/owl.svg` | yeni ×1 | 1 |
| baykuş, harf | Baykuş B ile başlar. Gece uçar! | `animals/owl.svg` | yeni ×2 | 2 |
| balon | {ad}, bu ne? Bu balon! | `learn/balloon.svg` | hazır: `vehicles/age2/air-balloon-name` | 0 |
| balon, harf | Balon B ile başlar. Havada süzülür! | `learn/balloon.svg` | yeni ×2 | 2 |
| bisiklet | Bu bisiklet. | `vehicles/bicycle.svg` | yeni ×1 | 1 |
| bisiklet, harf | Bisiklet B ile başlar. Pedal çevir, çevir! | `vehicles/bicycle.svg` | yeni ×2 | 2 |
| özet | {ad}, B harfini öğrendik! Balina, balık, baykuş, balon, bisiklet; hepsi B ile başlar. | büyük B | yeni ×2 | 2 |

## K harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | Bak, yeni bir harf! Bu K harfi. | büyük K | yeni ×2 | 2 |
| köpek | Bu köpek. | `animals/dog.svg` | hazır: `animals/age2/home-dog-name` | 0 |
| köpek, harf | Köpek K ile başlar. Hav hav! | `animals/dog.svg` | yeni ×2 | 2 |
| kuş | {ad}, bu ne? Bu kuş! | `animals/bird.svg` | hazır: `animals/age2/home-bird-name` | 0 |
| kuş, harf | Kuş K ile başlar. Cik cik! | `animals/bird.svg` | yeni ×2 | 2 |
| koyun | Bu koyun. | `animals/sheep.svg` | hazır: `animals/age2/farm-sheep-name` | 0 |
| koyun, harf | Koyun K ile başlar. Yünü yumuşacık! | `animals/sheep.svg` | yeni ×2 | 2 |
| kedi | Bu kedi. | `animals/cat.svg` | hazır: `animals/age2/home-cat-name` | 0 |
| kedi, bilgi | Kedi miyav der. Tüyü yumuşacık! | `animals/cat.svg` | hazır: `animals/age2/home-cat-fact` | 0 |
| **soru** (öbür harf S) | {ad}, kedi K ile başlar. K tuşunu bulur musun? | `animals/cat.svg` | hazır: `animals/age3/home-letter` | 0 |
| cevap | Yaşasın, buldun! K, kedi! | `animals/cat.svg` | hazır: `animals/age3/home-letter-yes` | 0 |
| kelebek | Bu kelebek. | `animals/butterfly.svg` | hazır: `animals/age2/tiny-butterfly-name` | 0 |
| kelebek, harf | Kelebek K ile başlar. Kanatları rengârenk! | `animals/butterfly.svg` | yeni ×2 | 2 |
| özet | {ad}, K harfini öğrendik! Köpek, kuş, koyun, kedi, kelebek; hepsi K ile başlar. | büyük K | yeni ×2 | 2 |

## M harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | Şimdi yeni harfe bakalım. Bu M harfi. | büyük M | yeni ×2 | 2 |
| muz | Bu muz. | `colors/yellow-object.svg` | hazır: `colors/age2/yellow-banana-name` | 0 |
| muz, harf | Muz M ile başlar. Muzu soyar, yeriz! | `colors/yellow-object.svg` | yeni ×2 | 2 |
| metro | Bu metro. | `learn/metro.svg` | hazır: `vehicles/age2/rail-metro-name` | 0 |
| metro, harf | Metro M ile başlar. Vız vız gider! | `learn/metro.svg` | yeni ×2 | 2 |
| maymun | Bu maymun. | `animals/monkey.svg` | hazır: `animals/age2/wild-monkey-name` | 0 |
| maymun, bilgi | Maymun ağaca tırmanır. Muz sever! | `animals/monkey.svg` | hazır: `animals/age2/wild-monkey-fact` | 0 |
| **soru** (öbür harf T) | {ad}, maymun M ile başlar. M tuşunu bulur musun? | `animals/monkey.svg` | hazır: `animals/age3/wild-letter` | 0 |
| cevap | Yaşasın, buldun! M, maymun! | `animals/monkey.svg` | hazır: `animals/age3/wild-letter-yes` | 0 |
| motosiklet | Bu motosiklet. | `vehicles/motorcycle.svg` | hazır: `vehicles/age2/road-motorcycle-name` | 0 |
| motosiklet, harf | Motosiklet M ile başlar. Brım brım! | `vehicles/motorcycle.svg` | yeni ×2 | 2 |
| mandalina | Bu mandalina. | `colors/orange-object.svg` | hazır: `colors/age2/orange-tangerine-name` | 0 |
| mandalina, harf | Mandalina M ile başlar. Mis gibi kokar! | `colors/orange-object.svg` | yeni ×2 | 2 |
| özet | {ad}, M harfini öğrendik! Muz, metro, maymun, motosiklet, mandalina; hepsi M ile başlar. | büyük M | yeni ×2 | 2 |

## T harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, yeni harfe bak! Bu T harfi. | büyük T | yeni ×2 | 2 |
| tavşan | Bu tavşan. | `animals/rabbit.svg` | hazır: `animals/age2/home-rabbit-name` | 0 |
| tavşan, harf | Tavşan T ile başlar. Zıp zıp zıplar! | `animals/rabbit.svg` | yeni ×2 | 2 |
| tavuk | Bu tavuk. | `animals/chicken.svg` | hazır: `animals/age2/farm-chicken-name` | 0 |
| tavuk, harf | Tavuk T ile başlar. Gıt gıt! | `animals/chicken.svg` | yeni ×2 | 2 |
| tilki | Bu tilki. | `animals/fox.svg` | hazır: `animals/age2/wild-fox-name` | 0 |
| tilki, harf | Tilki T ile başlar. Kuyruğu pofuduk! | `animals/fox.svg` | yeni ×2 | 2 |
| tren | Bu tren. | `vehicles/train.svg` | hazır: `vehicles/age2/rail-train-name` | 0 |
| tren, bilgi | Tren çuf çuf der. Rayların üstünde gider! | `vehicles/train.svg` | hazır: `vehicles/age2/rail-train-fact` | 0 |
| **soru** (öbür harf O) | {ad}, tren T ile başlar. T tuşunu bulur musun? | `vehicles/train.svg` | hazır: `vehicles/age3/rail-letter` | 0 |
| cevap | Yaşasın, buldun! T, tren! | `vehicles/train.svg` | hazır: `vehicles/age3/rail-letter-yes` | 0 |
| tarak | Bu tarak. | `learn/comb.svg` | hazır: `colors/age2/purple-comb-name` | 0 |
| tarak, harf | Tarak T ile başlar. Saçımızı tararız! | `learn/comb.svg` | yeni ×2 | 2 |
| özet | {ad}, T harfini öğrendik! Tavşan, tavuk, tilki, tren, tarak; hepsi T ile başlar. | büyük T | yeni ×2 | 2 |

## E harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, bak! Bu E harfi. | büyük E | yeni ×1 | 1 |
| eşek | Bu eşek. | `animals/donkey.svg` | yeni ×1 | 1 |
| eşek, harf | Eşek E ile başlar. Kulakları upuzun! | `animals/donkey.svg` | yeni ×1 | 1 |
| elma | Bu elma. | `colors/red-object.svg` | hazır: `colors/age2/red-apple-name` | 0 |
| elma, bilgi | Elma kırmızı. Kıtır kıtır yeriz, değil mi? | `colors/red-object.svg` | hazır: `colors/age2/red-apple-fact` | 0 |
| **soru** (öbür harf O) | {ad}, elma E ile başlar. E tuşunu bulur musun? | `colors/red-object.svg` | yeni ×1 | 1 |
| cevap | Yaşasın, buldun! E, elma! | `colors/red-object.svg` | yeni ×1 | 1 |
| el | Bu el. | `learn/hand.svg` | yeni ×1 | 1 |
| el, harf | El E ile başlar. El sallarız! | `learn/hand.svg` | yeni ×1 | 1 |
| ekmek | Bu ekmek. | **yeni:** `learn/bread.svg` | yeni ×1 | 1 |
| ekmek, harf | Ekmek E ile başlar. Sıcacık! | **yeni:** `learn/bread.svg` | yeni ×1 | 1 |
| ev | Bu ev. | **yeni:** `learn/house.svg` | yeni ×1 | 1 |
| ev, harf | Ev E ile başlar. İçinde otururuz! | **yeni:** `learn/house.svg` | yeni ×1 | 1 |
| özet | {ad}, E harfini öğrendik! Eşek, elma, el, ekmek, ev; hepsi E ile başlar. | büyük E | yeni ×1 | 1 |

## O harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, gel bakalım! Bu O harfi. | büyük O | yeni ×1 | 1 |
| orman | Bu orman. | `learn/tree.svg` ×5 | yeni ×1 | 1 |
| orman, harf | Orman O ile başlar. Bir sürü ağaç! | `learn/tree.svg` ×5 | yeni ×1 | 1 |
| oyuncak | Bu oyuncak. | **yeni:** `learn/teddy-bear.svg` | yeni ×1 | 1 |
| oyuncak, harf | Oyuncak O ile başlar. Ona sarılırız! | **yeni:** `learn/teddy-bear.svg` | yeni ×1 | 1 |
| okul | Bu okul. | **yeni:** `learn/school.svg` | yeni ×1 | 1 |
| okul, harf | Okul O ile başlar. Arkadaşlarla oynarız! | **yeni:** `learn/school.svg` | yeni ×1 | 1 |
| otobüs | Bu otobüs. | `vehicles/bus.svg` | hazır: `vehicles/age2/road-bus-name` | 0 |
| otobüs, bilgi | Otobüs kocaman. İçinde çok insan var! | `vehicles/bus.svg` | hazır: `vehicles/age2/road-bus-fact` | 0 |
| **soru** (öbür harf T) | {ad}, otobüs O ile başlar. O tuşunu bulur musun? | `vehicles/bus.svg` | yeni ×1 | 1 |
| cevap | Yaşasın, buldun! O, otobüs! | `vehicles/bus.svg` | yeni ×1 | 1 |
| ot | Bu ot. | **yeni:** `learn/herb.svg` | yeni ×1 | 1 |
| ot, harf | Ot O ile başlar. Koyun ot yer! | **yeni:** `learn/herb.svg` | yeni ×1 | 1 |
| özet | {ad}, O harfini öğrendik! Orman, oyuncak, okul, otobüs, ot; hepsi O ile başlar. | büyük O | yeni ×1 | 1 |

## Ö harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | Bak, yeni bir harf! Bu Ö harfi. | büyük Ö | yeni ×1 | 1 |
| örümcek | Bu örümcek. | **yeni:** `learn/spider.svg` | yeni ×1 | 1 |
| örümcek, harf | Örümcek Ö ile başlar. Ağ örer! | **yeni:** `learn/spider.svg` | yeni ×1 | 1 |
| öğretmen | Bu öğretmen. | **yeni:** `learn/teacher.svg` | yeni ×1 | 1 |
| öğretmen, harf | Öğretmen Ö ile başlar. Bize şarkı öğretir! | **yeni:** `learn/teacher.svg` | yeni ×1 | 1 |
| ördek | Bu ördek. | `animals/duck.svg` | hazır: `animals/age2/farm-duck-name` | 0 |
| ördek, bilgi | Ördek vak vak der. Suda yüzer, görüyor musun? | `animals/duck.svg` | hazır: `animals/age2/farm-duck-fact` | 0 |
| **soru** (öbür harf K) | {ad}, ördek Ö ile başlar. Ö tuşunu bulur musun? | `animals/duck.svg` | yeni ×1 | 1 |
| cevap | Yaşasın, buldun! Ö, ördek! | `animals/duck.svg` | yeni ×1 | 1 |
| öpücük | Bu öpücük. | **yeni:** `learn/kiss.svg` | yeni ×1 | 1 |
| öpücük, harf | Öpücük Ö ile başlar. Yanağına bir tane! | **yeni:** `learn/kiss.svg` | yeni ×1 | 1 |
| örgü | Bu örgü. | **yeni:** `learn/yarn.svg` | yeni ×1 | 1 |
| örgü, harf | Örgü Ö ile başlar. Yumuşacık! | **yeni:** `learn/yarn.svg` | yeni ×1 | 1 |
| özet | {ad}, Ö harfini öğrendik! Örümcek, öğretmen, ördek, öpücük, örgü; hepsi Ö ile başlar. | büyük Ö | yeni ×1 | 1 |

## S harfi
| satır | metin | görsel | ses | çağrı |
|---|---|---|---|---|
| tanıtım | {ad}, sırada yeni harf var. Bu S harfi. | büyük S | yeni ×2 | 2 |
| sandalye | Bu sandalye. | `learn/chair.svg` | hazır: `colors/age2/brown-chair-name` | 0 |
| sandalye, harf | Sandalye S ile başlar. Üstüne otururuz! | `learn/chair.svg` | yeni ×2 | 2 |
| salyangoz | Bu salyangoz. | `animals/snail.svg` | hazır: `animals/age2/tiny-snail-name` | 0 |
| salyangoz, bilgi | Salyangoz yavaş gider. Evi sırtında! | `animals/snail.svg` | hazır: `animals/age2/tiny-snail-fact` | 0 |
| **soru** (öbür harf T) | {ad}, salyangoz S ile başlar. S tuşunu bulur musun? | `animals/snail.svg` | yeni ×2 | 2 |
| cevap | Yaşasın, buldun! S, salyangoz! | `animals/snail.svg` | yeni ×2 | 2 |
| sarı | {ad}, bak! Bu sarı. | `colors/yellow.svg` | hazır: `colors/age2/yellow-color` | 0 |
| sarı, harf | Sarı S ile başlar. Muz gibi! | `colors/yellow.svg` | yeni ×2 | 2 |
| salatalık | Bu salatalık. | `learn/cucumber.svg` | hazır: `colors/age2/green-cucumber-name` | 0 |
| salatalık, harf | Salatalık S ile başlar. Kütür kütür! | `learn/cucumber.svg` | yeni ×2 | 2 |
| su damlası | Bu su damlası. | `learn/droplet.svg` | hazır: `colors/age2/blue-droplet-name` | 0 |
| su damlası, harf | Su damlası S ile başlar. Şıp şıp! | `learn/droplet.svg` | yeni ×2 | 2 |
| özet | {ad}, S harfini öğrendik! Sandalye, salyangoz, sarı, salatalık, su damlası; hepsi S ile başlar. | büyük S | yeni ×2 | 2 |

## Toplam
| bölüm | çağrı | yeni görsel |
|---|---|---|
| Ortak 1, A 6, K 12, M 12, T 12 | 43 | 0 |
| B | 14 | 0 |
| E | 12 | 2 |
| O | 12 | 3 |
| Ö | 12 | 4 |
| S | 16 | 0 |
| **Toplam** | **109** | **9** |

Onaylı sınır 150 (Serkan, D-061): 41 çağrı yeniden üretim payı. Toplam 139 dosya, konu başına 160 sınırının içinde.

## Yeni görseller (Serkan onayı, D-061)
Kaynak: resmi `microsoft/fluentui-emoji`, `assets/<ad>/Color` (MIT). Uygulayıcı indirir, her biri ≤ 50 KB olur, `assets/LICENSES.md`'ye yazılır. Boyutlar 2026-12-22'de bakıldı.

| dosya (`learn/`) | Fluent adı | KB |
|---|---|---|
| bread.svg | Bread | 11 |
| house.svg | House | 19 |
| teddy-bear.svg | Teddy bear | 27 |
| school.svg | School | 40 |
| herb.svg | Herb | 22 |
| spider.svg | Spider | 25 |
| teacher.svg | Woman teacher (Default) | 86, küçültülür |
| kiss.svg | Kiss mark | 10 |
| yarn.svg | Yarn (yün yumağı) | 58, küçültülür |

Küçültme: tarakta yapılan ondalık yuvarlama; görünüş bozulmamalı.

## Notlar
- F8-B'nin A, B, K, M, T soruları aynen kullanılır. B, K, M, T sorularını Serkan iki okunuşla dinledi; A'nınki ve cevaplar dinlenmedi. E, O, Ö, S soruları yenidir.
- ABD klavyesinde Ö sorusu O tuşuyla da geçer (var olan kural). O ve Ö art arda gelir, kulağa yakındır; F8-S1'de bakılır.

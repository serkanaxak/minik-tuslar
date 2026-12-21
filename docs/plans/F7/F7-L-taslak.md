# F7-L taslak: iş araçları (Serkan onayı bekliyor)

## Öğeler (serbest mod `content/vehicles.json` sonuna)
| id | TR | EN | letterTr | letterEn |
|---|---|---|---|---|
| excavator | kepçe | excavator | K | E |
| crane | vinç | crane | V | C |
| mixer | beton mikseri | concrete mixer | B | C |
| forklift | forklift | forklift | F | F |
| garbagetruck | çöp arabası | garbage truck | Ç | G |

Görsel `assets/img/vehicles/<id>.svg`. Doğal ses yok (`sound` alanı yok; öğrenmede bilgi adımı `item`/`sound` taşımaz, tramvay gibi).

## Öğrenme: yeni grup "İş araçları" (`learn-vehicles.json`, 2 yaş TR, 5. alt konu)
Yapı öbür gruplarla aynı; soru 3. örnekten sonra, cevap yolu şekil (yol: şekil, tuş, şekil, tuş → şekil).

| adım | metin |
|---|---|
| konu | {ad}, bak! Bunlar iş araçları. Çok çalışırlar! |
| kepçe | Bu kepçe. · Kepçe toprağı kazar. Hop, kaldırır! |
| beton mikseri | Bu beton mikseri. · Beton mikseri döner, döner. Beton karıştırır! |
| vinç | Bu vinç. · Vinç upuzun. Ağır yükleri havaya kaldırır! |
| soru (şekil) | {ad}, kepçeye bakmayı sever misin? → evet: "Ne güzel! Kepçe kolunu sallıyor, merhaba!" · hayır: "Olsun. Bak, kepçe kum taşıyor." |
| forklift | {ad}, bu ne? Bu forklift! · Forklift kutuları kaldırır. Yukarı, aşağı! |
| çöp arabası | Bu çöp arabası. · Çöp arabası çöpleri toplar. Sokaklar tertemiz olur! |
| özet | {ad}, iş araçlarını öğrendik! Kepçe, beton mikseri, vinç, forklift, çöp arabası. |

Öğrenme anlatımı bu fazda yalnız TR (F7 README); EN yalnız serbest mod sözcüğü.

## Gemini çağrısı
Serbest mod sözcük 5 TR + 5 EN = 10; anlatım 15 satır (konu 1, ad 5, bilgi 5, soru 1, evet/hayır 2, özet 1). Toplam 25, tavan 35 (yeniden deneme payı). Tek gün, tek anahtar yeter; F7-J'nin kalan 19 sesiyle aynı gün de kota içinde (~44/100).

## Görsel doğrulaması (2026-12-20)
- Fluent Emoji (MIT): depo ağacı (1595 klasör) tarandı; kepçe, vinç, beton mikseri, forklift, çöp arabası yok. Yakın olanlar: Building construction, Articulated lorry, Pickup truck, Tractor, Delivery truck. Unicode'da da bu taşıtlar yok.
- OpenMoji (CC BY-SA 4.0, 4572 öğe, ekler dahil): yok.
- Openclipart (CC0 1.0, openclipart.org/share): var, ama tarz Fluent'ten farklı (düz clipart) ve görsel olarak bakılmadı.

### Openclipart adayları (indirilmedi; boyut HEAD isteğiyle)
| öğe | birinci aday | yedek |
|---|---|---|
| kepçe | openclipart.org/detail/194591 "Excavator - pelleteuse", @cyberscooty, 62 KB | /detail/261636 @Firkin 361 KB |
| vinç | /detail/263177 "Crane Truck", @GDJ, 18 KB | /detail/302942 @klsgfx 30 KB |
| beton mikseri | /detail/328994 "Cement mixer truck", @rones, 10 KB | /detail/345890 @dear_theophilus 7,5 KB |
| forklift | /detail/309098 "Forklift", @j4p4n, 5,6 KB | /detail/277556 @Chrisclipart 28 KB |
| çöp arabası | /detail/316366 "Garbage Truck", @j4p4n, 18 KB | /detail/259142 @GDJ 84 KB |

İndirme adresi `openclipart.org/download/<id>`; önce scratchpad'e, Serkan görür, seçilen repoya küçültülerek girer.

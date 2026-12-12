# F2-D — Harfe göre mod ve konuya özel tuş işlevleri

## Ne ve neden
Spec mod 2 ve madde 4. Kurallar `src/domain/`'de saf fonksiyon, önce test (AGENTS kural 5).

## Kapsam (kısa; ayrıntı işe başlarken)
- Harf eşleme (D-023): `letterPick(key, lang, playlist, numbers, cursor)` → öğe ya da "sıradaki". Çoklu konuda eşleşme bütün seçili konularda `TOPICS` sırasıyla aranır; aynı harfte birden çok öğe (konular arası dahil) sırayla döner. Rakam 1-9 ve 0 (=10) sayılar konusunu tetikler. Eşleşmeyen tuş, dokunuş ve özel tuşlar "sıradaki".
- Konuya özel sunum (her iki serbest modda):
  - Renk (D-025): bir renk her gelişinde dönüşümlü görünür: ilk ve tek sayılı gelişte `image` (yumuşak daire), çift sayılı gelişte `altImage` (Fluent nesnesi). Sayaç renk başına oyun durumunda (`press` durumunun parçası, saf). Ekranda tek ana öğe; iki durumda da sahne arka planı o rengin açık tonuna yumuşakça (≥ 600 ms) döner.
  - Sayı: rakam görseli + N sade yuvarlak ~800 ms arayla birer birer belirir, her biri sayı kelimesiyle sayılır (dil "ikisi"nde TR sayılır, sonda EN sayı kelimesi). Sayma süresi `holdUntil`'e girer (D-021).
  - Hayvan ve taşıt: ok tuşları yeni öğe getirmez, gösterilen öğeyi bir adım kaydırır (yumuşak, ekran içinde sınırlı, bekleme kuralı dışında). Öğe yokken ok ilk öğeyi getirir. Yeni öğe ortadan başlar. Mobilde karşılığı yok.
- `Game` girdiyi `KeyboardEvent.key` ve `code` ile domain'e verir; çizim ve CSS geçişleri `src/game/` + `src/style.css`.

## Kabul ölçütleri
- E2E çıkış ölçütleri 3 ve 5 yeşil; `prefers-reduced-motion`'da geçişler yalnız opaklık/ani konum.
- Saniyede 3'ten fazla parlaklık değişimi yok (renk tonu bekleme ve dizi süresiyle sınırlı).

## Testler (risk: high — önce test)
- Birim: renk dönüşümü (aynı renk 1., 2., 3. geliş; harf modunda da sayaç ortak). `letterPick` (çoklu konuda konular arası dönüş, TR `i`→İ, `ı`→I, `ç`/`ş`/`ö`/`ü`; EN modunda `letterEn`; çok eşleşmede dönüş; rakam ve 0; eşleşmeyen tuş; büyük harf/Shift), sayma adım planı, ok konumu sınırları.
- E2E: harf modu, sayma, renk tonu, ok ile yürüme.

## Dur ve sor
- Sayma ya da renk tonu sakinlik kuralına takılıyorsa (hız, parlaklık).
- Yürüyen "karakter" için ayrı bir eşlikçi görseli gerekirse (F4 kapsamı).

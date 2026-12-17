# F7-C — Öğrenme içerik modelini genelle (konu adımı, sayım, doğal ses, grup etiketi)

## Ne ve neden
Öğrenme modu renk için yazıldı: alt konunun ilk adımı `kind: "color"`, alt konu id'si konudaki öğe id'si (D-032), zemin tonu renkten. Hayvan/taşıt gruplarında (D-045) ve sayılarda bu yetmez. Kurallar konudan bağımsız kalacak şekilde model genellenir (D-044); renkler aynı davranır. İçerik ekleme bu işte yok (F7-A).

## Kapsam
- Adım türü `color` → `subject` (konu adımı). `content/learn-colors.json`'da yalnız `kind` değişir; adım id'leri ve ses yolları aynı, ses yeniden üretilmez.
- Adımda isteğe bağlı `count` (1–10): görsel o kadar tekrar çizilir; serbest moddaki sayı görünümü (D-025, `figure-count`, sütun en çok 5) yeniden kullanılır.
- Adımda isteğe bağlı `sound: true` (D-045): adımın görseli olan konu öğesinin doğal sesi satırdan sonra çalar; öğe, adım id'sinden değil içerikteki açık bir alanla bulunur (örn. `item: "cow"`). Doğal sesi olmayan öğede `sound` içerik testinde hata.
- Alt konuda isteğe bağlı `label` (D-045): ayarlardaki alt konu adı `label ?? öğenin tr adı`. Grup id'si ASCII, konudaki öğe id'leriyle çakışmaz.
- `normalizeSettings`: `learn.topic` LEARN'deki konular; bilinmeyen → `colors` (değişmez). Alt konu normalleşmesi grup id'lerini de kabul eder.
- Önyükleme (`learnPreload`/`preloadPlan`) doğal sesleri ve tekrar edilen görseli bir kez içerir.
- Ekran: zemin tonu yalnız `hex`'i olan alt konuda (bugünkü gibi); diğer konularda varsayılan pastel zemin.
- Testlerde konu sabitleri (`'colors'`) parametreleşir: içerik testleri LEARN'deki her konu ve seviye için koşar; "kullanılmayan öğrenme görseli yok" bütün konuların birleşimine bakar; "bir örnek yalnız bir alt konuda" konu içinde.
- `docs/data-model.md`: `learn.topic` açıklaması güncellenir.

## Kabul ölçütleri
- Var olan renk birim ve e2e testleri yalnız `color`→`subject` adıyla değişerek yeşil; renk oyunu birebir aynı.
- Sahte bir test seviyesiyle (fixture, `content/` değil): grup etiketi ayarlarda görünür; `count: 3` üç görsel çizer; `sound` satırdan sonra doğal sesi çalar ve adım dizi bitene kadar kalır.
- D-034 karışık tur sırası ve D-036 soru kuralları yeni alanlardan etkilenmez.

## Testler (risk: high, önce test)
- Birim (domain, önce yazılır): `learnScript` fixture'la grup alt konusu, karışık sıra, `stop`/`next`; ayar normalleştirme (bilinmeyen grup id'si → null).
- Birim (runner): `sound` adımında ses dizisi satır + doğal ses, bekleme süresi dizi bitişi; `count` görünüm verisine geçer.
- E2E: fixture ya da renklerle mevcut akış; sayı görünümü F7-A gelince F7-A e2e'sine eklenir.

## Dur ve sor
- Doğal sesin satırdan sonra çalması 2 yaş için çok uzun bir adım çıkarıyorsa (> 8 sn).

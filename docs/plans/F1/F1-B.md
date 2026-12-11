# F1-B — Oyun ekranı: sıradaki öğe, bekleme, sessiz baloncuk

## Ne ve neden
Oyunun çekirdeği. Kural mantığı `src/domain/`'de saf fonksiyon (AGENTS kural 5, önce test); React yalnız durumu çizer. F2-D, F3 ve F4 bu geçişlerin üstüne kurulur.

## Kapsam
- `src/domain/settings.ts`: `ProfileSettings` tipi (data-model ile birebir) ve `DEFAULT_SETTINGS` (README'deki F1 değerleri).
- `src/domain/` oyun durumu: `press(state, now, settings, items)` → `{ state, effect }`; `effect` = `showItem(item)` ya da `bubble`. Kurallar: ilk basış 1. öğe; bekleme içinde basış → `bubble`; bekleme bitince → sıradaki (döngüsel); `everyKeyNew` açıksa her basış yeni öğe; `cooldownMs` 0-3000 aralığına kıstırılır. Saat dışarıdan gelir (test edilebilir).
- `src/audio/` içinde `AudioPort` arayüzü (`playWord(item, lang)`, `stop()`) ve no-op uygulaması; oyun her `showItem`'da çağırır. Gerçek çalıcı F1-C.
- `src/game/`: tam sayfa sahne; pastel arka plan; ortada tek büyük öğe görseli (`alt` = TR kelime, ekran okuyucu için); `keydown` (repeat hariç) ve `pointerdown` girişleri; görseller açılışta önyüklenir.
- Baloncuk: küçük, yumuşak pastel daire; dokunuşta parmağın yerinde, tuşta ortadaki öğeyle çakışmayan rastgele yerde; ~1 sn büyüyüp solar; ekranda en çok 5; ses yok.
- Geçiş: yeni öğe ~300-400 ms opaklık/ölçek ile gelir; `prefers-reduced-motion`'da yalnız opaklık. Yanıp sönme yok.

## Kabul ölçütleri
- Basıştan görselin görünmesine < 100 ms (önyüklemeli; e2e'de ölçülmez, F1-S2'de gözlenir).
- Çocuk ekranında okunması gereken metin yok; dokunma alanı tüm ekran.
- `bash scripts/check.sh` ve CI yeşil.

## Testler (risk: high — önce test)
- Birim (`press`): ilk basış; bekleme içi baloncuk; tam sınırda (`now - shownAt === cooldownMs`) yeni öğe; döngü başa sarar; `everyKeyNew`; `cooldownMs` 0 ve 5000 (kıstırma); tek öğeli liste.
- E2E (`page.clock`): tuş → 1. öğe; hemen tuş → aynı öğe + baloncuk elemanı; 2 sn ilerlet → tuş → 2. öğe; dokunma (pointer) aynı davranır.

## Dur ve sor
- Bekleme ya da geçiş süresini varsayılanın altına çekmek gerekirse (sakinlik kuralı).
- Baloncuk yerine başka geri bildirim (ses, titreşim) düşünülürse.

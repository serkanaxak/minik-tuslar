# F7-K — Büyük fare imleci ve büyük cevap şekilleri

## Ne ve neden
D-049: çocuk fareyle kolay seçsin, fareyi öğrensin. Kapsam D-050.

## Kapsam (koddan)
- Fareyle seçim yalnız öğrenmede `mode === 'shapes'` sorusu. Tuş sorusu klavyede kalır (D-037; fare F8-A), kilit orada açık, büyük imleç yok. Serbest oyun, başlangıç ve ebeveyn ekranları dışarıda.
- Kilit (D-047) şekil sorusunda zaten bırakılıyor; kilit kuralları değişmez.

## Davranış
- Koşul ve kat saf, `src/domain/`: masaüstü (`hover: hover`, `pointer: fine`), etkin, şekil sorusu, son olay `mouse`. Kat `settings.learn.age`: ≤2 → 10×, 3 → 6×, ≥4 → 3×; taban ~24 px; üst sınır ~35vmin, alt 3× taban.
- Kendimiz çizeriz (CSS `cursor` ~128 px sınırlı): `pointer-events: none` öğe, ref + transform (her harekette render yok). Sahnede yerel imleç gizli (köşe, hedef dahil); soru bitince döner.
- Ok; tıklayan uç sol üstte, gerçek nokta (± 2 px), uçta belirgin nokta. Renk şekillerden (yeşil, mavi) ayrı, kırmızı değil. Satır içi çizim varlık sayılmaz; dosya olursa LICENSES'a özgün çizim.
- Seçen yalnız uç; gövde seçmez.
- Sakin: ilk `pointermove`'da ~300 ms belirme (öncesi konum yok), soru kapanınca solma; pencereden çıkınca gizli. İz, efekt, renk değişimi yok.
- Hedef (`--target`, şimdi `clamp(120px, 22vmin, 180px)`) ~2 kat, üst ~360 px, her cihazda, tuş çizimleri de. Dar/kısa ekranda vw/vmin ile küçülür, en az 120 px; soru görseliyle çakışmaz.

## Sözleşmeler
- Hedef boyu tek CSS değişkeni (F8-A üçgeni buna sığar). Kat işlevi F8 3 yaşta da kullanılır.

## Kabul ölçütleri
1. Masaüstü, 2 yaş, şekil sorusu: hareketle imleç görünür, boy ≈ 10 × taban (sınır içinde), uç fare noktasında; sahnede yerel imleç `none`.
2. Uçla tıklama cevap; gövde hedefte, uç dışarıda → sayılmaz.
3. Tuş sorusu, sorusuz adım, ebeveyn ekranı, dokunmatik: büyük imleç yok; soru sonrası yerel imleç döner; pointer-lock e2e yeşil.
4. Hedef 1280×800'de ~2 kat; 1024×600, 800×500, 375×667 dokunmatikte iki hedef ve görsel ekranda, çakışmasız, ≥ 120 px.
5. Var olan öğrenme e2e'leri yeşil.

## Testler (medium)
- Birim, önce test: kat (2, 3, 4, 7, 1) ve koşul (cihaz, mod, olay türü, etkin).
- E2E: ölçüt 1–4, `walkTo` ile `yellow-question`; `boundingBox`.

## Dur ve sor
- Kural 1'e takılan her şey.
- Kısa ekranda soru görseli yüksekliğin ~%35'inden küçük kalırsa oran Serkan'a.
- F7-J `style.css`'te yalnız `.learn-group`'a dokunur; çakışma dışında F7-J dosyalarına dokunma.

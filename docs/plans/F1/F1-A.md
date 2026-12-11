# F1-A — İçerik formatı, ilk 10 hayvan, görseller, varlık önbelleği

## Ne ve neden
Oyunun gösterdiği her şey `content/*.json` + `public/assets/` sözleşmesine dayanır; B, C ve F2 bunu kullanır. Ayrıca şu anki `/assets/*` 1 yıl `immutable` başlığı hash'siz içerik dosyalarını güncellenemez yapar; burada düzeltilir (D-014).

## Kapsam
- `content/animals.json`: öğe dizisi `{ id, tr, en, letterTr, letterEn, image, sound? }` (docs/data-model.md). `id` küçük harf ASCII (`cow`); `image` `assets/img/animals/<id>.svg`.
- İlk 10 (öneri, Serkan değiştirebilir): inek, kedi, köpek, ördek, tavuk, koyun, at, aslan, fil, balık.
- `src/content/`: `Item` ve `Topic` tipleri, `itemKey(topic, id)` → `animals.cow`, konu listesini veren tek giriş. JSON derleme anında import edilir.
- Görseller: Microsoft Fluent Emoji **Color SVG** (MIT, D-019) resmi GitHub reposundan, geliştirme anında indirilip `public/assets/img/animals/` altına konur. Upstream MIT lisans metni `public/assets/img/LICENSE-fluentui-emoji.txt` olarak yanında durur.
- `assets/LICENSES.md`: her görsel satırı (dosya · kaynak URL'si · MIT · upstream emoji adı).
- Önbellek: Vite `build.assetsDir` → `_app`; `public/_headers`'ta `immutable` yalnız `/_app/*`; `/assets/*` kısa önbellek (ör. `max-age=3600`). Başka başlık değişmez.
- Smoke e2e'ye: service worker `ready` ve etkin (`navigator.serviceWorker.ready` → `active`).

## Kabul ölçütleri
- `bash scripts/check.sh` yeşil; CI `kalite` + `e2e` yeşil.
- `pnpm build` sonrası JS/CSS `dist/_app/` altında; içerik görselleri `dist/assets/img/animals/`.
- Önizlemede `curl -sI` ile `/_app/...` `immutable`, `/assets/img/...` değil.
- Görsel boyutu: dosya başına ≤ 50 KB (SVG'de genelde çok altı).

## Testler (risk: low)
- İçerik doğrulama (birim): id'ler benzersiz ve `^[a-z][a-z0-9-]*$`; `tr`/`en` boş değil; `letterTr === tr.toLocaleUpperCase('tr')[0]`, `letterEn` aynı mantıkla `en`; `image` dosyası `public/` altında var; her `public/assets/**` dosyası `assets/LICENSES.md`'de geçiyor ve lisansı izinli: CC0/CC-BY/CC-BY-SA/MIT, ya da kaynağı "kendi üretimimiz" olan dosyada "Tüm hakları saklıdır" (D-018). C ve F2 de bu testten geçer. `LICENSES.md` giriş cümlesi bu istisnayı anar.
- Smoke e2e: SW etkin.

## Dur ve sor
- Bir hayvanın Fluent'te uygun görseli yoksa (OpenMoji CC-BY-SA'ya geçiş lisans konusudur).
- SW e2e'de etkinleşmiyorsa: testi `skip` etme, durumu bildir.

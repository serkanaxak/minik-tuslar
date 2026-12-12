# F2-A — 4 konunun öğeleri ve görselleri

## Ne ve neden
Diğer bütün F2 işleri tam içeriğe dayanır. Konu listesi, öğe alanları ve dosya yolları burada sabitlenir (D-014 sözleşmesi korunur).

## Kapsam
- `TopicId` = `animals | colors | vehicles | numbers`; `TOPICS` bu sırayla. Her konu `content/<topic>.json`.
- Öğe şekli aynı (`id, tr, en, letterTr, letterEn, image, sound?`). Ek alanlar: renkte `hex` (gerçek renk, `#rrggbb`) ve `altImage` (o renkte Fluent nesnesi, D-025), sayıda `value` (1-10). Bu alanlar yalnız ilgili konuda zorunlu; tip ayrımı `src/content/` içinde.
- Öğe listesi (öneri; Serkan değiştirebilir, tek kelime tercih):
  - Hayvan (+10, mevcut 10 aynı sırada kalır): tavşan, maymun, kurbağa, kuş, arı, keçi, eşek, horoz, baykuş, kaplumbağa.
  - Renk (8): kırmızı, turuncu, sarı, yeşil, mavi, mor, pembe, kahverengi. Siyah/beyaz yok (sert ekran tonu, pastelde görünmezlik).
  - Taşıt (12): araba, otobüs, kamyon, tren, uçak, gemi, bisiklet, motosiklet, helikopter, traktör, itfaiye, ambulans.
  - Sayı (10): bir … on; `id` = `one` … `ten`.
- Görseller: hayvan ve taşıt Fluent Emoji Color SVG (D-019). Renk (D-025): `image` = küçük bir betikle (`scripts/img/`) üretilen yumuşak daire SVG, MIT, kaynak "kendi üretimimiz", `assets/img/colors/<id>.svg`; `altImage` = Fluent Color nesnesi, `assets/img/colors/<id>-object.svg`: kırmızı Red apple, turuncu Tangerine, sarı Banana, yeşil Frog, mavi Whale, mor Grapes, pembe Cherry blossom, kahverengi Teddy bear (bu liste sabit; hayvanlardaki kurbağa ile çakışma kabul). Sayı: Fluent keycap rakamı (Color SVG var), `keycap: 10` dahil.
- `assets/LICENSES.md`: her yeni dosyanın satırı (dosya · kaynak URL'si · lisans · upstream adı).
- `src/content/index.ts`: dört konu import edilir; `getTopic` hepsini bilir.

## Kabul ölçütleri
- 50 öğe, her birinin görseli `public/assets/img/<topic>/<id>.svg` (renklerde ayrıca `<id>-object.svg`), ≤ 50 KB.
- `bash scripts/check.sh` yeşil; CI `kalite` + `e2e` yeşil (oyun varsayılanı hâlâ hayvanlar, mevcut e2e değişmeden geçer).

## Testler (risk: low)
- İçerik testi genişler: konu başına alt sınır (20/8/12/10); `colors` öğelerinde `hex` biçimi ve `altImage` yolu/dosyası; `numbers` öğelerinde `value` 1-10, benzersiz ve `id` sırasıyla uyumlu; mevcut harf ve görsel kontrolleri dört konuda.
- Lisans testi değişmez (tüm `public/assets/**`).

## Dur ve sor
- Bir öğenin Fluent Color SVG'si yoksa: başka öğe öner ya da OpenMoji (CC-BY-SA) için sor.
- Öğe listesinde değişiklik gerekirse (ör. iki kelimelik ad zorunluysa).

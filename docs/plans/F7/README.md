# F7 — Öğrenme modu: diğer konular ve hazır ad paketi

## Amaç
Öğrenme modu (D-031..D-041) hayvanlar, taşıtlar ve sayılarda da 2 yaş, TR anlatımla oynanır; yaygın Türkçe adlardan anlatıcı sesli hazır ad paketi (D-042): ebeveyn adı yazar, ad listedeyse paket bütünüyle indirilir, seçilen ses yalnız cihazda kalır. Bölüm modu (F3), çoklu profil (F4), EN anlatım ve 3+ yaş bu fazda yok.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim: içerik modeli genel (konu adımı `subject`, sayıda `count`, isteğe bağlı doğal ses, grup alt konusunda etiket); renkler davranışı değişmeden (var olan testler yeşil) (F7-C).
2. Birim: 3 konunun anlatımı içerik testlerinden geçer (giriş, alt konu başına ≥ 5 örnek, 1 soru, özet; kısa satır; görseller LICENSES'ta); Serkan metinleri onayladı (F7-A).
3. Birim: her satırın sesi var; dosya sınırları (D-039) ve konu başına toplam sınır (D-045); harcanan Gemini çağrısı bütçe içinde (F7-D).
4. E2E: ayarlarda öğrenme konusu hayvanlar/taşıtlar/sayılar seçilir, adımlar ilerler, sayıda görsel sayı kadar; yalnız aynı origin istekleri (F7-C).
5. Birim + e2e: ad listede → "hazır sesi kullan" tek sabit dosyayı Range başlığı olmadan bütünüyle indirir; istek adresi addan bağımsız; ses `recordings` `learn.name`'e yazılır; listede yoksa düğme yok; çevrimdışı nazik hata (F7-E).
6. F7-S1: Serkan 3 konuyu ve ad paketini Mac ve telefonda dinledi, denedi.

## Sıra
F7-C → F7-A → F7-D (birkaç güne yayılır) ‖ F7-B → F7-E → F7-S1. F7-B, F7-C ile paralel yürüyebilir (dokundukları ayrı); Gemini kotası F7-D ile paylaşılır, aynı gün ikisi birden çalıştırılmaz.

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F7-C | Öğrenme içerik modelini genelle: konu adımı, sayım, doğal ses, grup etiketi | `src/content/learn.ts`, `src/domain/learn.ts`, `src/game/learnRunner.ts`, `src/game/Learn.tsx`, `src/parent/SettingsForm.tsx`, `content/learn-colors.json`, `src/content/learn.test.ts`, `src/domain/*.test.ts`, `tests/e2e/`, `docs/data-model.md` | `kind: "subject"` (renkte `color` yerine, id ve ses yolları aynı); adımda `count?`, `sound?: true`; alt konuda `label?` (D-044) | high |
| F7-A | Hayvan, taşıt, sayı anlatım metinleri ve görselleri | `content/learn-animals.json`, `content/learn-vehicles.json`, `content/learn-numbers.json`, `src/content/learn.ts` (kayıt), `public/assets/img/learn/`, `assets/LICENSES.md`, `src/content/learn.test.ts` | D-032 yapısı + D-044; `ornek.md` tonu | medium |
| F7-D | Üç konunun anlatım sesleri (Gemini TTS) | `scripts/audio/`, `public/assets/audio/tr/learn/{animals,vehicles,numbers}/`, `assets/LICENSES.md`, `src/content/learn.test.ts` | D-032 ses yolu; ortak satırlar kopyalanır; konu başına boyut (D-045) | medium |
| F7-B | Hazır ad paketi: liste, üretim, paket dosyası | `content/names-tr.json`, `scripts/audio/`, `public/assets/names/tr/`, `vite.config.ts` (önbellek dışı), `assets/LICENSES.md`, `.gitignore` | paket biçimi ve dizin (D-043) | medium |
| F7-E | Ebeveyn ekranında hazır ad sesi: eşleşme, bütün paketi indirme, cihaza kaydetme | `src/parent/NameForm.tsx`, `src/audio/`, `src/storage/nameClip*`, `src/domain/` (ad eşleme, saf), `src/i18n/`, `tests/e2e/`, `docs/data-model.md` | `recordings` `learn.name` (D-037); D-043 | high |
| F7-F | Hazır ad paketine eksik yaygın adlar | `content/names-tr.json`, `content/names-tr-pack.json`, `public/assets/names/tr/`, ad sayısı testleri | D-043, D-045 | low |
| F7-K | Şekil sorusunda yaşa göre büyük fare imleci, ~2 kat cevap şekilleri (D-049, D-050) | `src/domain/`, `src/game/`, `src/style.css`, `tests/e2e/learn.spec.ts` | `--target` tek değişken (F8-A); yaş → kat saf işlevi | medium |
| F7-L | İş araçları: serbest modda 5 taşıt, öğrenmede "İş araçları" grubu (D-049) | `content/vehicles.json`, `content/learn-vehicles.json`, `public/assets/img/vehicles/`, `public/assets/audio/{tr,en}/vehicles/`, `public/assets/audio/tr/learn/vehicles/`, `assets/LICENSES.md`, `src/content/content.test.ts` | alt konu id `work`; doğal ses yok; Gemini F7-J ile aynı kota | medium |
| F7-S1 | Dinleme ve cihaz denemesi (Serkan) | — | kontrol listesi | low |

## Teknik çerçeve
- Öğrenme kuralları (`learnScript`, karışık tur sırası D-034, soru D-036/D-037) konudan bağımsız kalır; yeni konu yalnız içerik + ses ekler. Ekran farkları içerikten okunur (renkte zemin tonu, sayıda `count`, hayvan/taşıtta `sound`).
- Ses dizisi D-021: satır sesi → (varsa) doğal ses; adım `max(cooldownMs, dizi bitişi)` kalır, bu sürede basış baloncuk. Doğal ses var olan `assets/sfx/<topic>/<id>.mp3`, tavan ve loudness D-015.
- Kişisel veri: içerikte yalnız `{ad}`. Ad paketi listesi hiçbir çocuğa bağlı değildir; eşleşme cihazda, paket isteğinin adresi ve başlıkları addan bağımsız, Range yok (D-043).
- Önbellek: öğrenme sesleri hepsi önbellekte (D-045); ad paketi service worker önbelleğine girmez (yalnız ebeveyn isteyince, tek dosya).
- Gemini: anahtar başına günde ~100 çağrı (D-027 yedek anahtar). Kota dolunca ertesi gün aynı komut kaldığı yerden sürer.

## Riskler
- Önbellek ~12 MB'a çıkar (3 konu ~5,5 MB ses); ilk yükleme telefonda uzar, F7-S1'de gözlenir. Sınır aşılırsa içerik değil sınır yükseltilir (D-045).
- Grup kavramı ("çiftlik hayvanları") 2 yaş için soyut olabilir; F7-S1'de gözlenir. Örnekler tek tek öğe adı ve sesiyle somut kalır.
- Sayılarda "bir, iki" sayımı görselle eş zamanlı değildir (görsel adımla birlikte tümden görünür); 2 yaş için yeterli varsayıldı.
- Ad paketinde vurgu/telaffuz hataları; Serkan hepsini dinleyemez, örneklem + yaygın 20 ad tam dinlenir.

## Serkan'ın cevapları (D-045, 2026-12-17)
- Hayvan/taşıt alt konusu = grup, her grupta ≥ 5 örnek. Sayılar 1–5.
- Öğrenme sesleri hepsi önbellekte; boyut sınırı içeriği kısıtlamaz (konu başına test sınırı, başlangıç 4 MB, gerekirse yükseltilir).
- Gemini: F7-D 240, ad paketi 230 çağrı. Ad listesi ~100 kız + 100 erkek taslak, Serkan onaylar.
- Öğrenmede doğal ses bilgi satırından sonra çalar. `ornek.md` tonu onaylandı.

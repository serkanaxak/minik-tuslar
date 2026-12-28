# F3 — Bölüm modu

## Amaç
Yeni oyun modu "Bölümler" (spec, oyun modları 3): parlayan tuşu bulan çocuk seçili konudan sıradaki öğeyi görür ve duyar; yeterince doğru basınca sıradaki bölüme geçer. Hazır müfredat B1-B5 ve ebeveynin kurduğu özel bölümler. Yeni ses kaydı ve yeni görsel gerekmez: **0 Gemini çağrısı**.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim: B1-B5 baştan sona geçilir; ses ya da bekleme sürerken basış ne doğru ne yanlış sayılır (F3-A).
2. E2E masaüstü: ayarlardan "Bölümler" seçilir; doğru tuş öğeyi getirir, yanlış tuş yalnız sessiz baloncuk ve rehberin bakışıdır; bölüm sonunda tek yıldızlı sakin kutlama gelir ve sıradaki bölüm açılır (F3-B).
3. E2E dokunmatik (375×667): etkin tuşlar ≥ 120 px dairelerdir, yatay kaydırma yok (F3-B).
4. Birim + e2e: sayfa yenilenince oyun kaldığı bölümden sürer, "Baştan başla" B1'e döndürür; seçilen rehber oyunda görünür ve kalır; "pıt" varsayılan kapalı, açılınca yanlış tuşta duyulur (F3-D).
5. Birim + e2e: ebeveyn özel bölüm kurar, siler; çocuk oynar (F3-C).
6. F3-S1: Serkan Mac ve telefonda denedi.
7. E2E: başlat ekranında logo var, 375×667'de kaydırma yok; sekme ve ana ekran simgeleri gülen tuş (F3-E).

## Sıra
**F3-A → F3-B → F3-D → F3-C → F3-E → F3-S1.** F3-D ve F3-C ayar ekranına ve depoya dokunur, paralel yürümez.

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F3-A | Bölüm motoru ve B1-B5 | `src/domain/levels.ts`, `src/domain/press.ts`, `src/content/levels.ts` ve testleri | bölüm = kimlik + tuşlar + hedef sayı; hazır ve özel bölüm aynı tür; tuşlar `KeyboardEvent.code`; bekleme kuralı `press.ts`'te tek yerde | low |
| F3-B | Bölüm ekranı: klavye çizimi, daireler, rehber, kutlama | `src/game/`, `src/App.tsx`, `src/style.css`, `src/domain/settings.ts`, `src/parent/SettingsForm.tsx`, `src/i18n/`, `tests/e2e/` | ekran başlangıç bölümünü ve rehberi dışarıdan alır, geçilen bölümü dışarı bildirir (F3-D bağlar) | high |
| F3-D | İlerleme kaydı, rehber seçimi, "pıt" | `src/storage/`, `src/content/guides.ts`, `src/App.tsx`, `src/game/`, `src/audio/`, `src/parent/`, `src/i18n/`, `tests/e2e/` | `progress` kaydı `profileId: "default"` ile, F4-A bu kimliği korur; rehber profildeki `companion` alanında, F4-B ve F4-C aynısını kullanır | low |
| F3-C | Ebeveynin özel bölümleri | `src/parent/`, `src/storage/`, `src/game/`, `src/i18n/`, `tests/e2e/` | `customLevels` kaydı `profileId: null` (bütün profiller); depoya "hepsini listele" eklenir, F4-A da kullanır | low |
| F3-E | Gülen tuş logosu (D-075, sonradan eklendi) | `public/icons/`, `assets/logo/`, `scripts/gen-icons.mjs`, `index.html`, `src/game/StartScreen.tsx`, `src/style.css`, `tests/e2e/`, `assets/LICENSES.md`, `README.md`, `F3-S1.md` | simge dosya adları ve manifest değişmez; oynat düğmesi küçülmez | low |
| F3-S1 | Cihaz denemesi (Serkan) | - | kontrol listesi | low |

## Faz sırası
- **F8 açık kalır**, F3 yanında yürür (D-071). F8-K yarın kota açılınca önce biter; F3-A onun dosyalarına (`content/learn-own-letters.json`, `content/learn-moves.json`, `src/content/learn.test.ts`, `src/domain/ownLetter.test.ts`, `src/domain/ownName.test.ts`, `scripts/audio/lib.test.ts`, görsel, ses, `LICENSES.md`) dokunmaz. İki dal yalnız `docs/STATE.md` ve `docs/backlog.json`'da, ayrı satırlarda buluşur.
- **F3-C artık F4-A'yı beklemez** (D-071): `customLevels` ve `progress` depoları ilk sürümden beri kurulu, veri modelinde `profileId: null` "tüm profiller" demek. F4-A yalnız çoklu profili ekler; veri taşıma gerekmez.

## Var olanla ilişki (F6-F8 sonrası)
| konu | var olan | bu fazda |
|---|---|---|
| Bekleme, öğe sırası, renk/sayı görünümü | `press.ts` (D-021, D-025, D-030) | aynen kullanılır |
| Harf ve rakam eşleme | `matchesLetter`, `letterPick` (D-023, D-053) | B4, B5 aynı eşlemeyi kullanır; ABD klavyesinde Ç = C |
| Yumuşak parlama, büyük hedef | `.target`, `.target-glow` (2 sn'de en çok bir) | aynı stil |
| Tuş çizimine tıklanmaz | D-037 | masaüstünde klavye çizimi yalnız gösterir; büyük imleç gelmez (D-050) |
| Dokunmatikte harf | iki büyük harf (D-053) | B5'te de iki harf dairesi |
| Boşluk/Enter = evet/hayır, sol/sağ yarı | öğrenme soruları (D-052) | karışmaz: orada soru, burada yalnız parlayan tuş |
| Adla hitap | yalnız serbest modlar (D-041) | bölümde yok |

## Eski tarifle çakışmalar
- Spec'teki "eşlik eden karakter" ile rehber aynı şeydir: seçimi F4-B'den F3-D'ye alındı, ikinci bir ayar yapılmaz (D-073).
- "Karakter sağa sola yürür": serbest modda yürüyen, öğenin kendisidir (F2-D). B3'te rehber yürür, öğe ortada kalır.
- B5 bütün konu harflerini sorar (Ç, Ö, İ dahil); 3 yaş öğrenmesindeki 9 harf sınırı (D-060) burada geçmez, çünkü harf tuşta görünür ve parlar. F3-S1'de bakılır.
- Anlatıcı yönergesi yoktur (spec istemiyor). F3-S1'de eksik gelirse ayrı iş: en çok ~10 çağrı.

## Riskler
- Bulamayan çocuk sıkılabilir: 5 yanlıştan sonra öğe yine gelir. Kutlama coşturabilir: tek yıldız, sessiz, yavaş.
- Klavye çizimi gerçek klavyeyle uyuşmayabilir (Mac/Windows, TR/ABD): yalnız etkin tuşlar yazılı, öbürleri boş.
- Rehber kedi, köpek, tavşan ya da panda seçilirse aynı hayvan öğe olarak da gelebilir; rehber küçük ve kenardadır, F3-S1'de bakılır.

## Serkan'ın cevapları (D-072, 2026-12-27)
1. Yalnız parlayan tek tuş geçerlidir; bölümün öbür tuşları yanlış basış gibidir.
2. 5 yanlış basıştan sonra öğe yine gelir ama doğru sayılmaz.
3. Rehber varsayılan ayıdır; ebeveyn onu repodaki görsellerden biriyle değiştirebilir (F3-D). "Rehbersiz" seçeneği yok.
4. Oyun kaldığı bölümden sürer; ayarlarda "Baştan başla" düğmesi vardır.

## Rehber listesi (planlayıcı varsayımı, D-073; F3-S1'de değişebilir)
Hepsi repoda, Fluent (MIT), yüzü öne bakan ve küçükken seçilen görseller: oyuncak ayı `learn/teddy-bear.svg` (varsayılan), kedi `animals/cat.svg`, köpek `animals/dog.svg`, tavşan `animals/rabbit.svg`, panda `animals/panda.svg`, robot `learn/robot.svg`. Yandan duran görseller (ör. dinozor) alınmadı: hangi tuşa baktıkları anlaşılmaz.

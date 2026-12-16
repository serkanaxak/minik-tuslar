# F6 — Öğrenme modu

## Amaç
Yeni oyun modu "Öğrenme" (D-031): anlatıcı seçilen alt konuyu (bir renk) 2 yaş seviyesinde, her basışta bir adım anlatır; çeşitli cümleler, adla hitap, renk başına bir evet/hayır sorusu (D-035..D-037). İlk sürüm renkler ve Türkçe. F6-S1 cihaz denemesinden sonra (2026-12-16): ad alanı hatası, kurulumsuz başlat ekranı ve tek sayfa ayarlar (D-040), serbest modlarda adla hitap (D-041). Bölüm modu (F3), çoklu profil (F4), diğer konularda öğrenme ve hazır ad paketi (F7) bu fazda yok.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim: 8 rengin anlatımı (giriş, ≥ 5 örnek, soru, özet), görselleri LICENSES'ta, her satırın sesi var (F6-A, F6-C).
2. Birim (önce test): öğrenme sırası, karışıkta iç içe sıra (D-034), soru adımı (D-036, D-037), ayar normalleştirme.
3. E2E: öğrenme modu adımları, soru, bitiş; yalnız aynı origin istekleri; gerçek çocuk adı repoda yok (F6-B..E).
4. E2E: ebeveyn ekranındaki ad kutusu telefon ve masaüstü boyunda en az 12 karakter gösterir; dosya seç düğmesi kırpılmaz (F6-F).
5. E2E: başlat ekranı 375×667 ve 1280×800'de kaydırmasız; ilk "Oyuna başla" "Nasıl oynanır"ı açar, "Atla" oyunu başlatır, sonraki açılışta doğrudan oyun; ayarlar ilk oyundan önce kilitsiz, sonra kilitli; ayarlarda mod "Öğrenme" seçmek tek tıkla oynanabilir öğrenme ayarı verir (F6-G).
6. Birim + e2e: serbest modda ad sesi varken her 5. öğede ad + "bak!" çalar; ad sesi yokken ses dizisi değişmez (F6-H).
7. F6-S1: Serkan F6-F..H dahil Mac ve telefonda denedi.

## Sıra
F6-A..F6-E birleşti. Kalan: F6-F (acil hata) → F6-G → F6-H → F6-S1.

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F6-A..E | Anlatım içeriği, kurallar, sesler, ekran, ad sesi | bkz. backlog | D-032..D-039 | — (bitti) |
| F6-F | Ad kutusu ve dosya düğmesi çok dar (hata) | `src/parent/NameForm.tsx`, `src/parent/parent.css`, `tests/e2e/` | ad alanı `.choices` onay kutusu boyutunu almaz | low |
| F6-G | Kurulumsuz başlat ekranı, "Nasıl oynanır", tek sayfa ayarlar | `src/App.tsx`, `src/game/StartScreen.tsx`, `src/parent/` (`Setup.tsx` silinir, `HowTo.tsx` yeni, `SettingsForm.tsx`, `ParentHome.tsx`), `src/domain/settings.ts`, `src/storage/`, `src/i18n/`, `src/style.css`, `tests/e2e/`, `docs/data-model.md` | `app.howToSeen`; `learn.topic`; mod seçimi önce; `normalizeSettings` (D-040) | high |
| F6-H | Serbest modlarda arada bir adla hitap | `src/domain/sequence.ts` (+ `nameCall`), `src/game/Game.tsx`, `src/audio/`, `scripts/audio/`, `public/assets/audio/{tr,en}/common/`, `assets/LICENSES.md` | `nameCallDue(shownCount)`; ses yolu `assets/audio/<lang>/common/look.mp3` (D-041) | medium |
| F6-S1 | Dinleme ve cihaz denemesi (Serkan) | — | kontrol listesi | low |

## Teknik çerçeve
- Öğrenme oyunu `Learn.tsx`; `Game.tsx` serbest modlar. Köşe kilidi, tam ekran, baloncuk ortak.
- Basış kuralı D-021: öğe/adım `max(cooldownMs, ses bitişi)` kalır, bu sürede basış baloncuk. Öğrenmede `everyKeyNew` yok sayılır.
- Kişisel veri: çocuğun adı repoya, PR/commit metnine, Gemini'ye (F6-E'deki Serkan onaylı yerel üretim dışında) girmez; içerikte yalnız `{ad}`. Ad sesi yalnız cihazda (`recordings` `learn.name`).
- Önyükleme oynama sırasıyla; öğrenme varlıkları ≤ 4 MB (D-039).
- İlerleme saklanmaz (F4 `progress`).
- Başlat ekranı ve "Nasıl oynanır" ebeveyn içindir ama çocuk da basabilir: büyük oynat dairesi ≥ 96 px, diğer düğmeler ≥ 64 px yükseklik; ayarlar ilk oyundan sonra kilitli (D-040).

## Riskler
- 2 yaş evet/hayır yönergesini anlamayabilir; cevapsızlık olumsuz değil, akış sürer.
- Bir renk ~14 adım; 2 yaş için uzun olabilir. F6-S1'de gözlenir.
- F6-G kurulumu siler: var olan e2e'ler ortak kurulum yardımcısını kullanıyor; yardımcı "ayarları aç → seç → kapat" olarak yeniden yazılır, testler tek tek düzeltilmez.
- Kilitsiz ilk ayarlar: çocuk ilk oyundan önce ayarlara girebilir; zarar yok (yalnız ayar), ilk oyundan sonra kilit döner.

## Serkan'ın cevapları (özet)
- D-034: karışıkta örnekler iç içe; "oyun bitsin" kapanışı. D-037: ad sesi kaynağı, cevap yolu, renk başına 1 soru. D-038: ton ve 160 çağrı.
- D-040 (2026-12-16): kurulum sihirbazı yok; tek ekran başlat (Oyuna başla, Ayarlar, Nasıl oynanır); ilk oyunda "Nasıl oynanır" + Atla; ayarlar tek sayfa, öğrenmeye kolay erişim; ilk kullanımda kilit sorusu yok (Serkan'a söylenen varsayım).
- D-041: serbest modlarda ~her 5. öğede "{ad}, bak!"; ad sesi yoksa değişiklik yok.
- D-042: hazır ad paketi (ertelendi) ve diğer konularda öğrenme (F7).

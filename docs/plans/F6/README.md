# F6 — Öğrenme modu

## Amaç
Yeni oyun modu "Öğrenme" (D-031): anlatıcı seçilen alt konuyu (bir renk) 2 yaş seviyesinde, her basışta bir adım anlatır. İlk sürüm yalnız renkler ve Türkçe; içerik ve ayar yapısı başka konu ve yaşa hazır (D-032, D-033). Bölüm modu (F3), profiller ve ilerleme kaydı (F4) bu fazda yok.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim (içerik testi): 8 rengin her biri için anlatımda giriş adımı + en az 5 gerçek hayat örneği; her adımın görseli `public/` altında var ve `assets/LICENSES.md`'de izinli lisansla; her adımın TR sesi var (F6-C sonrası zorunlu).
2. Birim (`src/domain/learn*`, önce test): adım listesi (giriş, renk, örnekler), alt konu seçili sıra ve karışıkta iç içe örnek sırası (D-034), anlatıcı konuşurken basış = baloncuk, alt konu sonunda "sıradaki renk" ya da "oyun biter", ayar normalleştirme.
3. E2E: kurulumda konu "renkler" → mod "öğrenme" → alt konu "sarı" → oyna; her basış bir sonraki adımı gösterir (`data-step-id`), ses süresince basış baloncuk; sarı bitince turuncu başlar. "Bitince oyun bitsin" seçiliyken sarı bitince yeni adım gelmez.
4. E2E: öğrenme modunda istekler yalnız aynı origin'e (`assets/audio/tr/learn/...`, `assets/img/...`).
5. F6-S1: Serkan anlatımı dinledi, Mac ve telefonda denedi.

## Sıra
F6-A → F6-B → F6-D; F6-C, F6-A birleşince F6-B/F6-D ile paralel gider (yalnız ses dosyası ve `scripts/audio/`). F6-S1 en son. Ses yokken F6-D çalışır: adım `cooldownMs` kadar kalır (D-021 kuralı).

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F6-A | Renk anlatım metinleri ve örnek görselleri (2 yaş, TR) | `content/learn-colors.json`, `src/content/` (tip + yükleme + test), `public/assets/img/learn/`, `assets/LICENSES.md` | D-032 içerik modeli; adım id'si seviye içinde benzersiz ve ASCII; örnek görsel yolu `assets/img/learn/<id>.svg` (var olan konu görseli de gösterilebilir); metinleri Serkan PR'da onaylar | medium |
| F6-B | Öğrenme modu kuralları ve ayarları (saf) | `src/domain/settings.ts`, `src/domain/learn.ts` (+test), `src/storage/` (yalnız normalleştirme testi), `docs/data-model.md` | `GameMode` + `"learn"`; `ProfileSettings.learn` (D-033); `learnScript()`; `learnPress()` → `showStep`/`bubble`/`finished`; `preloadPlan` öğrenme modunda adım görsel ve sesleri | high |
| F6-C | Anlatım sesleri (Gemini TTS, TR cümle) | `scripts/audio/` (cümle modu + test), `public/assets/audio/tr/learn/`, `assets/LICENSES.md` | ses yolu `assets/audio/tr/learn/<topic>/age<age>/<stepId>.mp3` (D-032); D-020 sesi; çağrı sınırı 120, önce giriş + sarı (D-034) | medium |
| F6-D | Öğrenme ekranı, kurulum ve ayar formunda öğrenme | `src/game/Learn.tsx` (yeni), `src/App.tsx`, `src/audio/` (`playClips`), `src/parent/`, `src/i18n/`, `src/style.css`, `tests/e2e/` | Mod seçeneği yalnız bu işle görünür; `AudioPort.playClips(paths)` → süre; `gameKey` öğrenme ayarlarını içerir | high |
| F6-S1 | Dinleme ve cihaz denemesi (Serkan) | — | kontrol listesi | low |

## Teknik çerçeve
- Öğrenme oyunu ayrı bileşen (`Learn.tsx`); `Game.tsx` serbest modlarda kalır. Köşe kilidi, tam ekran, `beforeunload`, baloncuk aynı yardımcılarla.
- Adım ekranda tek ana görsel; arka plan adımın renginin açık tonu (karışıkta örnekle değişir; `lightTone`, geçiş ≥ 600 ms). Adımlar arası yumuşak geçiş; yanıp sönme yok.
- Basış kuralı D-021 ile aynı: adım `max(cooldownMs, ses bitişi)` kadar kalır, bu sürede basış baloncuk; `everyKeyNew` öğrenme modunda yok sayılır (anlatıcı kesilmez, D-031).
- Öğrenme modunda tuşun kendisi önemsizdir (harf, rakam, ok farksız); dil ayarı yok sayılır (ilk sürüm TR).
- Önyükleme oynama sırasıyla: önce ilk ~12 adım, kalanı arka planda (oyun beklemez). Karışıkta ve "sıradaki"de sonunda bütün renkler gerekir; öğrenme varlıklarının toplamı ≤ 2,5 MB (görsel ≤ 50 KB, ses ≤ 60 KB), içerik testi denetler.
- İlerleme (hangi renk öğrenildi) saklanmaz; her oyun seçili alt konudan başlar (F4 `progress`).

## Riskler
- Fluent'te mor, pembe ve kahverengi için 5 tanıdık nesne zor olabilir → F6-A durur ve sorar (OpenMoji CC-BY-SA lisans konusu).
- Cümle TTS'i tek kelimeden farklı: hız, vurgu, "Anlaştık mı?" tonu. F6-C önce tek rengi (sarı) üretir, Serkan dinler.
- ~90 Gemini çağrısı günlük 100 sınırına yakın; tekrarlarla iki güne yayılabilir (D-027 yedek anahtar).
- Bir renk ~11 adım; 2 yaş için uzun olabilir. F6-S1'de gözlenir, metin sayısı içerikten azaltılabilir.

## Serkan'ın cevapları (D-034)
1. Gemini: sınır 120 çağrı (iki anahtar toplamı); önce giriş + sarı üretilir, dinlenir, sonra kalanlar.
2. Alt konu seçilmezse örnekler iç içe: renkler içerik sırasıyla tur tur, her turda her renkten bir örnek; renk adımı rengin ilk örneğinden önce bir kez. Bütün liste bir bölümdür.
3. "Oyun bitsin": "Bugünlük bu kadar.", ekran yavaşça kararır, basış yalnız baloncuk, ebeveyn köşeden çıkar.

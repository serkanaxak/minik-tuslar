# F6 — Öğrenme modu

## Amaç
Yeni oyun modu "Öğrenme" (D-031): anlatıcı seçilen alt konuyu (bir renk) 2 yaş seviyesinde, her basışta bir adım anlatır. İlk sürüm yalnız renkler ve Türkçe; içerik ve ayar yapısı başka konu ve yaşa hazır (D-032, D-033). Anlatım çeşitli cümlelerle, çocuğa adıyla seslenir ve renk başına evet/hayır sorusu sorar (D-035, D-036). Bölüm modu (F3), çoklu profil ve ilerleme kaydı (F4) bu fazda yok.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim (içerik testi): 8 rengin her biri için anlatımda giriş adımı + en az 5 gerçek hayat örneği; her adımın görseli `public/` altında var ve `assets/LICENSES.md`'de izinli lisansla; her adımın TR sesi var (F6-C sonrası zorunlu).
2. Birim (`src/domain/learn*`, önce test): adım listesi (giriş, renk, örnekler), alt konu seçili sıra ve karışıkta iç içe örnek sırası (D-034), anlatıcı konuşurken basış = baloncuk, alt konu sonunda "sıradaki renk" ya da "oyun biter", ayar normalleştirme.
3. E2E: kurulumda konu "renkler" → mod "öğrenme" → alt konu "sarı" → oyna; her basış bir sonraki adımı gösterir (`data-step-id`), ses süresince basış baloncuk; sarı bitince turuncu başlar. "Bitince oyun bitsin" seçiliyken sarı bitince yeni adım gelmez.
4. E2E: öğrenme modunda istekler yalnız aynı origin'e (`assets/audio/tr/learn/...`, `assets/img/...`).
5. Birim + e2e: soruda evet ve hayır ikisi de olumlu cevap satırı; başka basış baloncuk; 15 sn cevapsız → "Hadi devam edelim."; hedefler ≥ 120 px, telefonda dokunmayla.
6. Gerçek çocuk adı repoda yok (yalnız `{ad}`); ad sesi yokken anlatım adsız eksiksiz çalar.
7. F6-S1: Serkan anlatımı dinledi, Mac ve telefonda denedi.

## Sıra
F6-A (PR #25 revizyonu, Serkan sarı örneğini onaylayınca) → F6-B → F6-D → F6-E; F6-C, F6-A birleşince paralel gider. F6-S1 en son. Ses yokken F6-D çalışır: adım `cooldownMs` kadar kalır (D-021 kuralı).

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F6-A | Renk anlatım metinleri ve örnek görselleri (2 yaş, TR) | `content/learn-colors.json`, `src/content/` (tip + yükleme + test), `public/assets/img/learn/`, `assets/LICENSES.md` | D-032 + D-036 içerik modeli (`question`, `recap`, ortak satırlar, `{ad}` öneki); satır id'si benzersiz ve ASCII; Serkan sarı örneğini ve metinleri onaylar | medium |
| F6-B | Öğrenme modu kuralları ve ayarları (saf) | `src/domain/settings.ts`, `src/domain/learn.ts` (+test), `src/storage/` (yalnız normalleştirme testi), `docs/data-model.md` | `GameMode` + `"learn"`; `ProfileSettings.learn` (D-033); `learnScript()`; `learnPress()` → `showStep`/`bubble`/`answer`/`hint`/`noAnswer`/`finished`; `lineClips()`; `preloadPlan` öğrenme modunda adım görsel ve sesleri | high |
| F6-C | Anlatım sesleri (Gemini TTS, TR cümle) | `scripts/audio/` (cümle modu + test), `public/assets/audio/tr/learn/`, `assets/LICENSES.md` | ses yolu `assets/audio/tr/learn/<topic>/age<age>/<stepId>.mp3` (D-032); D-020 sesi; ad Gemini'ye gitmez (D-036); çağrı sınırı 160 (D-038) | medium |
| F6-D | Öğrenme ekranı, kurulum ve ayar formunda öğrenme | `src/game/Learn.tsx` (yeni), `src/App.tsx`, `src/audio/` (`playClips`), `src/parent/`, `src/i18n/`, `src/style.css`, `tests/e2e/` | Mod seçeneği yalnız bu işle görünür; `AudioPort.playClips(paths)` → süre; soru hedefleri; `gameKey` öğrenme ayarlarını içerir | high |
| F6-E | Çocuğun adı: cihazda ad sesi (içe aktarma ya da kayıt) | `src/parent/`, `src/storage/`, `src/audio/`, `scripts/audio/` (ad modu), `.gitignore`, `.env.example`, `src/game/Learn.tsx`, `docs/data-model.md`, `tests/e2e/` | ad sesi `recordings` `learn.name`; yoksa satır adsız | high |
| F6-S1 | Dinleme ve cihaz denemesi (Serkan) | — | kontrol listesi | low |

## Teknik çerçeve
- Öğrenme oyunu ayrı bileşen (`Learn.tsx`); `Game.tsx` serbest modlarda kalır. Köşe kilidi, tam ekran, `beforeunload`, baloncuk aynı yardımcılarla.
- Adım ekranda tek ana görsel; arka plan adımın renginin açık tonu (karışıkta örnekle değişir; `lightTone`, geçiş ≥ 600 ms). Adımlar arası yumuşak geçiş; yanıp sönme yok.
- Basış kuralı D-021 ile aynı: adım `max(cooldownMs, ses bitişi)` kadar kalır, bu sürede basış baloncuk; `everyKeyNew` öğrenme modunda yok sayılır (anlatıcı kesilmez, D-031).
- Öğrenme modunda tuşun kendisi önemsizdir, soru anı hariç (D-036; bir soruda evet ve hayır aynı yolla, şekil ya da tuş; dokunmatikte hep şekil, D-037); dil ayarı yok sayılır (ilk sürüm TR).
- Kişisel veri: çocuğun adı repoya, PR/commit metnine, Gemini'ye girmez; içerikte yalnız `{ad}`. Ad sesi yalnız cihazda.
- Önyükleme oynama sırasıyla: önce ilk ~12 adım, kalanı arka planda (oyun beklemez). Karışıkta ve "sıradaki"de sonunda bütün renkler gerekir; öğrenme varlıklarının toplamı ≤ 4 MB (görsel ≤ 50 KB, ses ≤ 60 KB, özet sesi ≤ 90 KB; D-039), içerik testi denetler.
- İlerleme (hangi renk öğrenildi) saklanmaz; her oyun seçili alt konudan başlar (F4 `progress`).

## Riskler
- Fluent'te mor, pembe ve kahverengi için 5 tanıdık nesne zor olabilir → F6-A durur ve sorar (OpenMoji CC-BY-SA lisans konusu).
- Cümle TTS'i tek kelimeden farklı: hız, vurgu, "Anlaştık mı?" tonu. F6-C önce tek rengi (sarı) üretir, Serkan dinler.
- Satır sayısı 125 (cevaplar, özet); çağrı sınırı 160 (D-038). Günlük 100 sınırı yüzünden iki güne yayılır.
- 2 yaş evet/hayır yönergesini anlamayabilir; cevapsızlık olumsuz değil, akış sürer. F6-S1'de gözlenir.
- Bir renk ~11 adım; 2 yaş için uzun olabilir. F6-S1'de gözlenir, metin sayısı içerikten azaltılabilir.

## Serkan'ın cevapları (D-034)
1. Gemini: sınır 120 çağrı (iki anahtar toplamı); önce giriş + sarı üretilir, dinlenir, sonra kalanlar.
2. Alt konu seçilmezse örnekler iç içe: renkler içerik sırasıyla tur tur, her turda her renkten bir örnek; renk adımı rengin ilk örneğinden önce bir kez. Bütün liste bir bölümdür.
3. "Oyun bitsin": "Bugünlük bu kadar.", ekran yavaşça kararır, basış yalnız baloncuk, ebeveyn köşeden çıkar.

## Yeni istek (D-035): Serkan'ın cevapları (D-037) ve bekleyenler
- Ad sesi: bizim çocuğun adı Serkan'ın makinesinde Gemini ile üretilir, repoya hiç girmez, cihazda içe aktarılır; başka ad için ebeveyn kaydeder (F6-E).
- Cevap yolu: bir soruda evet ve hayır aynı yolla (ya iki şekil ya iki tuş), sorudan soruya değişir; dokunmatikte hep şekil. Şekiller biçim ve renkle ayrılır.
- Soru sıklığı: renk başına 1.
- **Onaylandı (D-038):** sarı örneğinin tonu (`ornek-sari.md`) ve ses bütçesi 160 çağrı. F6-A metinleri PR #25'te Serkan onayını bekler.

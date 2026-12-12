# F2 — İçerik ve harf modu

## Amaç
4 konu (hayvan ~20, renk 8, taşıt 12, sayı 1-10) görsel + TR + EN kelime sesi ve varsa doğal sesle tam. Ebeveyn kilidin arkasında konu, mod (sıradaki / harfe göre) ve dili seçer; seçim cihazda kalır. Harfe göre mod ve konuya özel tuş işlevleri (renkte ekran tonu, sayıda sayma, hayvan/taşıtta ok ile yürüme) çalışır. Profiller, oturum süresi, TTS/ebeveyn kaydı F4'te; bölüm modu F3'te.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim: içerik testi 4 konunun her öğesinde görsel, `tr`/`en` sesi ve (varsa) doğal ses dosyasının var olduğunu ve `assets/LICENSES.md`'de izinli lisansla listelendiğini doğrular; konu başına öğe sayısı alt sınırı (20/8/12/10).
2. Birim: `src/domain/` saf fonksiyonları testli: konu konu sıra, ses dizisi ve bekleme (D-021), harf eşleme (D-023), renk dönüşümü (D-025), sayma adımları, ok ile yürüme konumu, ayar normalleştirme.
3. E2E: ebeveyn ekranında konu "taşıtlar", mod "harfe göre", dil "ikisi" seçilir → sayfa yenilenince seçim korunur → `A` tuşu `A` ile başlayan öğeyi, `3` tuşu sayı 3'ü gösterir; sayı 3'te 3 nesne belirir.
4. E2E: dil "ikisi"nde bir öğe için `audio/tr/...` ve `audio/en/...`, doğal sesi olan öğede `sfx/...` aynı origin'den istenir; yabancı origin'e istek yok.
5. E2E: renk öğesinde sahne arka planı o rengin açık tonuna döner, aynı renk ikinci gelişinde nesne görseliyle gelir; iki konu seçiliyken karışık sırada ilk iki öğe farklı konudan, "konu konu"da birinci konu bitince ikincisi başlar (D-028); hayvan öğesinde `→` öğeyi sağa taşır, yeni öğe getirmez.
6. E2E: yeni cihazda kurulum (konu → mod → dil → oyna) çıkar ve oyunu başlatır; yenileyince yerine oynat + ayarlar düğmesi; ayarlar kilit sorusu olmadan açılmaz (F2-F).
7. F2-S1: Serkan yeni sesleri (EN kelimeler, doğal sesler) dinledi, Mac ve telefonda 4 konuyu denedi.

## Sıra
F2-A → F2-E → F2-B → F2-C → F2-D → F2-F → F2-G → F2-S1. F2-F ve F2-G (yalnız ses dosyaları) birbirinden bağımsız. A-D sıralı: B ve C ikisi de `src/audio/` ve ses dizisine dokunur; D, E'nin ayarlarını ve B'nin dil dizisini kullanır. F2-B, Serkan Gemini anahtarını yenilemeden ses üretmez (STATE).

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F2-A | 4 konunun öğeleri ve görselleri | `content/`, `src/content/`, `public/assets/img/`, `assets/LICENSES.md`, `scripts/img/` (renk SVG üretimi, gerekirse) | `TopicId` = `animals\|colors\|vehicles\|numbers`; `TOPICS` sırası; renk öğesinde `hex` ve `altImage` (Fluent nesnesi); sayı öğesinde `value`; içerik testi tüm konuları kapsar | low |
| F2-E | Asgari ayarlar (konu, mod, dil) ve cihazda saklama | `src/storage/`, `src/domain/settings*`, `src/parent/`, `src/i18n/`, `src/App.tsx`, `src/game/Game.tsx` (yalnız ayar girişi), `tests/e2e/` | IndexedDB `minik-tuslar` v1 bütün depoları kurar (data-model); tek profil `id: "default"`; `normalizeSettings()`; `topics` çoklu (en az bir); `playlist(settings)` konu konu tek liste (girdi = konu + öğe); `Game` ayarları prop olarak alır | high |
| F2-B | TR+EN kelime sesleri ve dil dizisi | `scripts/audio/`, `public/assets/audio/`, `src/audio/`, `src/domain/`, `src/game/` (yalnız bağlama), `assets/LICENSES.md` | `AudioPort.playItem(item, topic, lang)` → dizi süresi; `holdUntil` (D-021); EN sesi D-020'nin karşılığı ayarla | high |
| F2-C | Doğal sesler (hayvan, taşıt) | `scripts/sfx/`, `public/assets/sfx/`, `content/`, `src/audio/`, `src/parent/` (lisans listesi), `assets/LICENSES.md` | `sound` = `assets/sfx/<topic>/<id>.mp3` (D-022); dizide kelimelerden sonra | medium |
| F2-D | Harfe göre mod ve konuya özel tuş işlevleri | `src/domain/`, `src/game/`, `src/style.css`, `tests/e2e/` | `letterPick()` (D-023, çoklu konu); renk dönüşümü (D-025); sayma planı; ok ile yürüme | high |
| F2-F | İlk açılış kurulumu, başlat ekranında ayarlar, karışık sıra | `src/domain/settings*`, `src/domain/letter*`, `src/storage/`, `src/App.tsx`, `src/game/StartScreen.tsx`, `src/game/Game.tsx`, `src/parent/`, `src/i18n/`, `src/style.css`, `tests/e2e/`, `docs/data-model.md` | `order: mixed\|byTopic` (varsayılan `mixed`); `playlist` dönüşümlü + sarma (D-029); `letterPick` tekrarsız liste; `app.setupDone`; tek ayar formu; e2e kurulum yardımcısı | high |
| F2-G | Eksik sesler (EN ambulance, keçi, kamyon) | `public/assets/audio/en/`, `public/assets/sfx/`, `content/`, `assets/LICENSES.md` | F2-C yolları; Serkan dinlemeden birleşmez | low |
| F2-S1 | Dinleme ve cihaz denemesi (Serkan) | — | kontrol listesi | low |

## Teknik çerçeve
- İçerik hâlâ derleme anında import edilir; ağ isteği yok. `TOPICS` tek giriş; betikler (`scripts/audio`) konu listesini sabit dizi yerine `content/` klasöründen okur.
- Ayar F4'e kadar tek profil: profil ekranı yok, yalnız konu (çoklu, varsayılan tek)/mod/dil. Kalan alanlar `DEFAULT_SETTINGS`'ten. Bekleme ve "her tuş yeni öğe" F4'te açılır.
- Ses dizisi (D-021): TR → EN (dil "ikisi") → doğal ses; parçalar arası ~300 ms. Öğe dizi bitene kadar kalır; bu sürede basış baloncuk. Dizi yeni öğeyle kesilmez; yalnız `everyKeyNew` keser.
- Önyükleme: oyun başında yalnız seçili konuların görselleri ve seçili dil(ler)in sesleri; harf modunda sayılar da. Toplam boyut bütçesi: konu başına ≤ 1,5 MB.
- Service worker zaten `svg,mp3` önbelleğe alır; F2 yeni uzantı eklemez (ses biçimi MP3).
- Sakinlik: renk tonu geçişi ≥ 600 ms ve tam doygun değil açık ton; sayma adımı ~800 ms; ok adımı yumuşak, ekran dışına çıkmaz. Yanıp sönme yok.

## Riskler
- Fluent'te bazı öğelerin (eşek, keycap rakamları) Color SVG'si olmayabilir → F2-A durur ve sorar (OpenMoji CC-BY-SA lisans konusudur).
- Açık lisanslı doğal ses kalitesi değişken; siren/korna ürkütebilir → F2-C her sesi normalize eder, Serkan dinlemeden birleşmez.
- 90 civarı TTS çağrısı (+ eksik doğal sesler için yansıma) 120 sınırına sığmalı (D-026).
- Dil "ikisi" + doğal ses + 10'a kadar sayma uzun sürer (~8 sn); çocuk bu sırada yalnız baloncuk görür. F2-S1'de gözlenir.

## Serkan'ın cevapları (D-024, D-025, D-026, D-028)
1. Ayarlar: ebeveyn ekranında konu, mod, dil; IndexedDB'de kalıcı (F2-E).
2. Konu: varsayılan tek konu; ebeveyn çoklu seçebilir. Sıra D-028 ile değişti: varsayılan karışık, ayardan "konu konu"; o seçenekte bir konunun bütün öğeleri gösterilince sıradaki seçili konuya geçilir, sonda başa döner. Harf modunda çoklu konu: eşleşme bütün seçili konularda aranır (D-023).
3. Renk: dönüşümlü sunum. Bir renk bir gelişinde bizim çizdiğimiz yumuşak daire, sonraki gelişinde o renkte Fluent nesnesi (kırmızı Red apple, turuncu Tangerine, sarı Banana, yeşil Frog, mavi Whale, mor Grapes, pembe Cherry blossom, kahverengi Teddy bear). Ekranda hep tek ana öğe; iki durumda da ekran o rengin açık tonuna döner. Sayı: Fluent keycap rakamı + sayarken birer birer beliren yuvarlaklar.
4. Doğal ses: Wikimedia Commons CC0/CC-BY/CC-BY-SA; bulunamayana Gemini TTS ile anne sesiyle yansıma.
5. Gemini: sınır 120 çağrı; önce EN örnek ("cow") dinlenir, sonra tek seferde.

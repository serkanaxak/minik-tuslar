# F1 — İlk oynanabilir sürüm

## Amaç
Çocuk tam ekranda "hayvanlar" konusunu "sıradaki" modunda oynar: her tuş ya da dokunuş sıradaki hayvanı görsel + TR kelime sesiyle gösterir; ~2 sn bekleme boyunca basılanlar yalnız sessiz baloncuk yapar; ebeveyn sağ üst köşe kilidiyle çıkar. Profil, depolama ve ayar ekranı yok (F4); ayarlar sabit varsayılanlardır.

## Çıkış ölçütleri (doğrulanabilir)
1. E2E: başlat → bir tuş → 1. hayvan görünür; hemen ikinci tuş → aynı hayvan + baloncuk; 2 sn sonra tuş → 2. hayvan (Playwright `page.clock`).
2. E2E: her öğe gösteriminde `assets/audio/tr/animals/<id>.mp3` aynı origin'den istenir; yabancı origin'e istek yok; konsol temiz.
3. E2E: sağ üst köşe 3 sn basılı → toplama sorusu → doğru cevap → ebeveyn ekranı → "Oyunu bitir" ile başlangıç ekranı. Yanlış cevap sessizce oyuna döner.
4. Birim: `src/domain/` saf fonksiyonları (sıra, bekleme, kilit) testli; içerik doğrulama testi her öğenin görsel ve ses dosyasının var olduğunu, `assets/LICENSES.md`'de izinli lisansla listelendiğini kontrol eder (D-018).
5. Smoke e2e service worker'ın etkinleştiğini doğrular (F0'dan kalan şüphe); F1-S2'de gerçek Chrome ve telefonda da bakılır.
6. F1-S2: Serkan Mac (Chrome + Safari) ve telefonda denedi, kontrol listesi işaretli.

## Sıra
F1-A → F1-B → F1-C (F1-S1 bitti) → F1-D → F1-S2 ilk deneme → F1-E, F1-F (D-020; birbirinden bağımsız) → F1-S2 yeniden (Türkçe telaffuz ve köşe ipucu dahil). B ve C aynı anda yapılmaz: C, B'nin ses kancasını doldurur.

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F1-A | İçerik formatı, ilk 10 hayvan, görseller, varlık önbelleği | `content/`, `src/content/`, `public/assets/img/`, `assets/LICENSES.md`, `vite.config.ts`, `public/_headers`, `tests/e2e/smoke.spec.ts` | `content/<topic>.json` şekli ve `Item` tipi; `itemId = <topic>.<id>`; görsel yolu `assets/img/<topic>/<id>.svg`; Vite çıktısı `_app/` (D-014) | low |
| F1-B | Oyun ekranı: sıradaki öğe, bekleme, sessiz baloncuk | `src/domain/`, `src/game/`, `src/audio/` (yalnız arayüz), `src/App.tsx`, `src/style.css`, `tests/e2e/` | `DEFAULT_SETTINGS` (ProfileSettings şekli); `press()` saf geçişi; `AudioPort` arayüzü (`playWord(item, lang)`, `stop()`) no-op ile | high |
| F1-C | Ses üretim betiği (Gemini) ve ses çalıcı, 10 TR kelime | `scripts/audio/`, `public/assets/audio/`, `src/audio/`, `package.json`, `eslint.config.js`, `vite.config.ts` (yalnız test include), `assets/LICENSES.md`, `README.md`, `.gitignore`, `src/game/` (yalnız bağlama) | ses yolu `assets/audio/<lang>/<topic>/<id>.mp3`; ses ayarları (D-015); `src/` `scripts/`'i import edemez; ses lisansı D-018 | high |
| F1-D | Başlat ekranı, tam ekran, tuş yakalama, köşe kilidi + toplama sorusu, asgari ebeveyn ekranı | `src/game/`, `src/parent/`, `src/domain/lock*`, `src/i18n/`, `index.html`, `src/style.css`, `tests/e2e/` | `lock` saf fonksiyonları; "oyun etkin" durumu (kilit açılınca koruma kalkar) | high |
| F1-E | Hata: TR kelime sesleri Türkçe telaffuzla yeniden üretim | `scripts/audio/`, `public/assets/audio/tr/`, `assets/LICENSES.md` (gerekirse) | ses yolları ve D-015 biçimi aynı; istek dile göre kurulur (`tr-TR`/`en-US`) | low |
| F1-F | Çıkış ipucu (başlat ekranı), soluk köşe işareti, `lock.ts` ölü kod temizliği | `src/game/`, `src/domain/lock*`, `src/i18n/`, `src/style.css`, `tests/e2e/` | `HOLD_MS` ve kilit akışı aynı; işaret yalnız oyun etkinken | low |
| F1-S1 | Gemini anahtarı yereldeki anahtar dosyasında (Serkan, bitti) | — | `GEMINI_API_KEY` | low |
| F1-S2 | Mac ve telefonda deneme (Serkan) | — | kontrol listesi | low |

## Teknik çerçeve
- İçerik `content/animals.json` derleme anında import edilir (ağ isteği yok, çevrimdışına hazır). Doğrulama tek yerde: `src/content/` (tip + test).
- Sıra: dosya sırası, döngüsel (tekrar öğrenmeye yardım eder; karıştırma yok).
- Ayarlar F1'de sabit: `mode: next, topics: [animals], language: tr, voice: files, cooldownMs: 2000, everyKeyNew: false, sessionMinutes: 10, wrongKeySound: false`. Oturum süresi F4-C'de uygulanır.
- Sakinlik: tek ana öğe; giriş ~300-400 ms yumuşak opaklık/ölçek; `prefers-reduced-motion`'da yalnız opaklık; baloncuk ekranda en çok 5 tane; tuşa basılı tutma (`repeat`) yok sayılır.
- Ses: Web Audio + ana kazanç tavanı; tek seferde tek ses, yeni öğe eskisini keser. CSP değişmez (`fetch` → `connect-src 'self'`); `blob:`/`data:` ses gerekirse dur-ve-sor (D-012).
- Tepki süresi < 100 ms: görseller ve sesler oyun başında önyüklenir.
- Çocuk ekranında metin yok; ebeveyn metinleri `src/i18n/{tr,en}.ts`.

## Riskler
- iPhone Safari'de öğe tam ekranı yok → telefonda tam ekran "ana ekrana ekle" ile; F1-S2 bunu dener. iOS sessiz anahtarı Web Audio'yu susturabilir → F1-C `navigator.audioSession` varsa `playback` yapar; F1-S2'de denenir.
- Esc tam ekrandan her zaman çıkarır (tarayıcı kuralı) → Chromium'da Keyboard Lock ile Esc basılı tutma gerekir; diğerlerinde sonraki tuş/dokunuşta tam ekrana sessizce dönülür (D-017).
- Gemini TTS sesi talimatı da okuyabilir ya da çok hızlı konuşabilir → F1-C örnekleri dinletir.
- `/assets/*` şu an 1 yıl `immutable`; hash'siz içerik dosyaları güncellenemez olurdu → F1-A düzeltir (D-014).

## Serkan'ın cevapları (D-018, D-019)
1. Görsel: Fluent Emoji Color SVG.
2. Kelime sesi: tek kelime, yavaş ve sıcak ("İnek").
3. Ses seçimi: F1-C "İnek"i 3 sesle üretir, Serkan dinleyip seçer; sonra 10 kelime.
4. Ürettiğimiz seslerin lisansı: "Tüm hakları saklıdır — Serkan Aksak" (AGENTS kural 3 istisnası, yalnız kendi üretimimiz sesler). Üçüncü taraf varlıklar yine CC0/CC-BY/CC-BY-SA/MIT. Kök README "kod MIT, üretilen sesler değil" notunu taşır (F1-C).

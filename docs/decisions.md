# Yürürlükteki kararlar
<!-- Karar başına ≤5 satır. Toplam ≤150 satır; faz kapanışında eskiler docs/archive/'e taşınır.
     Değiştirmek için yeni karar ekle, eskisine "Yerini aldı: D-xxx" yaz. Serkan'ın kararları "Karar (Serkan):". -->

### D-001 — Harness ile geliştirme (2026-12-10)
**Karar (Serkan):** Proje sxk-harness/Harness eklentisiyle yürütülür: /devam döngüsü, katmanlı CI, kısa hafıza dosyaları.
**Gerekçe:** Daha az onay, daha az token, tekrar eden yapı.

### D-002 — Tarayıcı oyunu, her cihaz (2026-12-10)
**Karar (Serkan):** Oyun Mac, Windows ve mobilde çalışan bir PWA olacak, çevrimdışı açılabilecek.
**Bedel:** İşletim sistemi kısayolları (Cmd+Q, Alt+F4) engellenemez. Ebeveyne uyarı gösterilecek.

### D-003 — Kapsam ve gelir (2026-12-10)
**Karar (Serkan):** Önce aile, sonra herkese ücretsiz. Repo hemen public. Reklam belki ileride, ikinci planda.
**Not:** Çocuğa yönelik sitede yalnızca kişiselleştirilmemiş reklam gösterilebilir. MVP'de reklam ve analitik yok.

### D-004 — Oyun modları (2026-12-10)
**Karar (Serkan):** Üç mod olacak: "sıradaki", "harfe göre" ve bölüm modu. Tuşların işlevi konuya göre değişir. Bölüm modunda ekran klavyesinde aktif tuş parlar, hazır müfredat ve ebeveynin kurduğu özel bölümler birlikte kullanılır.

### D-005 — Sakinlik varsayılanları (2026-12-10)
**Karar (Serkan):** ~2 sn bekleme varsayılan, bu sürede basılan tuşlar sessiz baloncuk yapar. "Her tuş yeni öğe" seçeneği opsiyonel. Yanlış tuşta olumsuz geri bildirim yok, "pıt" sesi opsiyonel. Oturum varsayılan 10 dk, ebeveyn ayarlar.

### D-006 — Görsel ve ses kaynakları (2026-12-10)
**Karar (Serkan):** Görseller açık lisanslı ikon setinden gelecek. Ses varsayılan olarak önceden üretilmiş dosyalardan çalınacak; tarayıcı TTS ve ebeveyn kaydı opsiyonel. Doğal sesler açık kaynaktan alınacak, bulunamazsa Gemini ile üretilecek (yalnızca geliştirme sırasında, anahtar tarayıcıya girmeyecek). Dil TR ve EN.

### D-007 — Kişiselleştirme, kilit, profil (2026-12-10)
**Karar (Serkan):** Varsayılan favori renk ve karakter, cinsiyet seçenekleri opsiyonel. Kilit varsayılan olarak köşeyi basılı tutup soru cevaplamak, gizli tuş kombinasyonu opsiyonel. Birden fazla profil olabilir, hepsi cihazda.

### D-008 — MVP genişliği (2026-12-10)
**Karar (Serkan):** Bütün seçenekler ilk yayında olacak. Çocuğun bir an önce oynayabilmesi için iş fazlara bölünecek, ilk oynanabilir sürüm erken gelecek.

### D-009 — Altyapı (2026-12-10)
**Karar (Serkan):** Vite + React + TypeScript ile statik site, Cloudflare Pages'te yayın, PWA. Analitik yok. Başarı aile testiyle ölçülecek.

### D-010 — Repo ve merge (2026-12-10)
**Karar (Serkan):** Repo `serkanaxak/minik-tuslar` adıyla public. Zorunlu kontroller yeşilse PR'ı Claude birleştirir (`merge: claude`).

### D-011 — Yayın: Cloudflare Pages Git entegrasyonu (2026-12-10)
**Karar:** Yayın ve PR önizlemesi Cloudflare Pages'in GitHub entegrasyonuyla yapılır; GitHub Actions'ta deploy işi ve Cloudflare API sırrı yok. Build ayarları (Node 22, `pnpm build`, `dist`) Cloudflare panelinde.
**Gerekçe:** Repo public, GitHub'da sır tutmamak daha güvenli; önizleme linki kendiliğinden gelir. Cloudflare check'i zorunlu kontrol değildir, zorunlu yalnız `kalite`.

### D-012 — CSP ile "ağ isteği yok" kuralı (2026-12-10)
**Karar:** `public/_headers` sıkı CSP taşır (`default-src 'self'`, script için `'self'` dışında kaynak yok); smoke e2e sayfanın kendi origin'i dışına istek atmadığını doğrular.
**Gerekçe:** AGENTS kural 2 elle değil tarayıcı ve test düzeyinde korunur. CSP'ye yeni kaynak eklemek dur-ve-sor konusudur.

### D-013 — Kod lisansı MIT (2026-12-11)
**Karar (Serkan):** Repo kodu MIT lisanslı. Görsel ve sesler kendi lisanslarıyla kalır, `assets/LICENSES.md` dosyasında listelenir.

### D-014 — Varlık yolları ve önbellek (2026-12-11)
**Karar:** Vite derleme çıktısı `_app/` altına gider ve yalnız `/_app/*` 1 yıl `immutable` önbelleklenir. Hash'siz içerik dosyaları `public/assets/{img,audio,sfx}/<...>` altında, kısa önbellekle sunulur. Görsel yolu `assets/img/<topic>/<id>.<ext>`, kelime sesi `assets/audio/<lang>/<topic>/<id>.mp3`, öğe anahtarı `<topic>.<id>`.
**Gerekçe:** Aynı adla yeniden üretilen ses/görsel eski kopyada takılmasın; yollar sözleşme olunca içerikte ses yolu tutmaya gerek kalmaz.

### D-015 — Ses dosyası biçimi ve ses tavanı (2026-12-11)
**Karar:** Kelime sesleri MP3 mono, baş/son sessizliği kırpılmış, loudness normalize (yaklaşık -20 LUFS, tepe ≤ -3 dBTP), ≤ 2 sn. Tarayıcıda Web Audio ile çalınır; ana kazanç sabit tavanlı, aynı anda tek ses.
**Gerekçe:** Bütün tarayıcılarda çalışan biçim; sakinlik kuralı (ani yüksek ses yok) dosya ve çalıcı düzeyinde iki kez korunur.

### D-016 — Ses üretim hattı (2026-12-11)
**Karar:** Gemini TTS yalnız `scripts/audio/` içinden, SDK'sız düz REST ile, Node'un `--env-file` seçeneğiyle okunan yerel anahtarla çağrılır; dönüşüm yerel `ffmpeg` ile. `src/` `scripts/`'i import edemez (ESLint kuralı + test). CI ses üretmez.
**Gerekçe:** AGENTS kural 4'ü araçla korumak; bağımlılık eklememek.

### D-017 — Kazara çıkışa karşı koruma (2026-12-11)
**Karar:** Oyun başlat dokunuşuyla tam ekrana girer; Chromium'da Keyboard Lock ile Esc basılı tutma gerekir; tam ekrandan çıkılırsa sonraki tuş/dokunuşta sessizce geri dönülür. Oyun etkinken `beforeunload` uyarısı açıktır, ebeveyn kilidi açılınca kalkar.
**Gerekçe:** Başarı ölçütü "kazara çıkış yok"; işletim sistemi kısayolları engellenemediği için (D-002) tarayıcının verdiği her korumayı kullanmak.

### D-018 — Kendi ürettiğimiz seslerin lisansı (2026-12-11)
**Karar (Serkan):** Bizim ürettiğimiz kelime sesleri (Gemini TTS ile, `public/assets/audio/`) "Tüm hakları saklıdır — Serkan Aksak"; izinsiz kullanılamaz. AGENTS kural 3'e yalnız bu dosyalar için istisna. Üçüncü taraf varlıklar yine yalnız CC0/CC-BY/CC-BY-SA/MIT. Kod MIT kalır (D-013); README bunu ayrıca yazar.
**Gerekçe:** Serkan seslerin izinsiz kullanılmasını istemiyor; Apache 2.0/MIT/CC0 kullanıma izin verir.

### D-019 — F1 görsel stili ve kelime sesi biçimi (2026-12-11)
**Karar (Serkan):** Görseller Fluent Emoji Color SVG. Kelime sesi tek kelime, yavaş ve sıcak ("İnek"). Ses (voice) seçimi: F1-C "İnek"i 3 sesle üretir, Serkan dinleyip seçer.

### D-020 — F1-S2 geri bildirimi: çıkış ipucu ve Türkçe telaffuz (2026-12-11)
**Karar (Serkan):** Çıkış köşesi bulunamadı. Başlat ekranında her başlatta kısa çıkış hatırlatması, oyunda çok soluk küçük köşe işareti (ayrı tanıtım akışı yok). TR kelime sesleri İngilizce aksanlı: Türkçe telaffuzla yeniden üretilir (F1-E). Üç iş F1 içinde, F1 kapanmadan; ardından F1-S2 yeniden yapılır.
**Gerekçe:** İlk oynanabilir sürüm ebeveynin çıkışı bulabileceği ve doğru Türkçe duyulan biçimde bitmeli.
**F1-E sonucu (Serkan onayı):** TR sesler `language: tr-TR`, ses Vindemiatrix ve Türkçe stil talimatıyla üretilir: "Ana dili Türkçe olan, İstanbul Türkçesi konuşan sıcak bir anne sesi; tek kelime, yavaş ve net". İngilizce talimat ve yalnız `language` yetmedi.

### D-021 — Ses dizisi ve öğenin kalma süresi (2026-12-12)
**Karar:** Bir öğede ses dizisi TR → EN (dil "ikisi") → doğal ses, parçalar arası ~300 ms; sayıda sayma da diziye girer. Öğe `max(cooldownMs, dizi bitişi)` kadar kalır, bu sürede basış baloncuktur; yalnız `everyKeyNew` diziyi keser. Süre bilinmiyorsa `cooldownMs` geçerli. Kural `src/domain/`'de saf.
**Gerekçe:** Spec "öğe sesiyle birlikte kalır"; çocuk basarken EN ya da doğal sesin hep kesilmesi öğretmeyi bozar. Varsayılanı yavaşlatır, hızlandırmaz (kural 1).

### D-022 — Doğal ses yolu ve biçimi (2026-12-12)
**Karar:** Doğal ses `public/assets/sfx/<topic>/<id>.mp3`; içerikte `sound` bu yolu taşır (testle doğrulanır). MP3 mono, ≤ 3 sn, fade-in/out, D-015 loudness ve tavan. `LICENSES.md` satırı kaynak sayfa, yazar, lisans ve "kırpıldı, normalize edildi" notunu taşır; CC-BY/SA atıfları ebeveyn ekranında da görünür.

### D-023 — Harf eşleme kuralı (2026-12-12)
**Karar:** Basılan karakter dil "tr"/"ikisi"nde `toLocaleUpperCase('tr')` ile `letterTr`'ye, "en"de `toLocaleUpperCase('en')` ile `letterEn`'e eşlenir (Türkçe klavyede `ı`→I, `i`→İ). Aynı harfte birden çok öğe sırayla döner. Çoklu konuda bütün seçili konularda `TOPICS` sırasıyla aranır. Rakam 1-9 ve 0 (=10) sayılar konusunu, konu seçili olmasa da tetikler. Eşleşmeyen tuş ve dokunuş "sıradaki" gibi davranır; bekleme kuralı aynı.

### D-024 — F2 ayarları ve çoklu konu (2026-12-12)
**Karar (Serkan):** Konu, mod ve dil ebeveyn ekranında seçilir, IndexedDB'de tek profilde kalıcıdır (F4 genişletir). Varsayılan tek konu; ebeveyn birden çok konu seçerse konu konu art arda gelir (karışık değil): bir konunun bütün öğeleri bitince sıradaki seçili konu (`TOPICS` sırası), sonda başa döner. Harf modunda eşleşme bütün seçili konularda aranır (D-023).
**Yerini aldı: D-028** (yalnız çoklu konu sırası; kalanı geçerli).

### D-025 — Renk ve sayı görünümü (2026-12-12)
**Karar (Serkan):** Renk bir gelişinde bizim çizdiğimiz yumuşak daire (MIT), sonrakinde o renkte Fluent nesnesi: kırmızı Red apple, turuncu Tangerine, sarı Banana, yeşil Frog, mavi Whale, mor Grapes, pembe Cherry blossom, kahverengi Teddy bear. Ekranda hep tek ana öğe; iki durumda da ekran o rengin açık tonuna döner. Sayı: Fluent keycap rakamı, sayarken birer birer beliren yuvarlaklar.

### D-026 — Doğal ses kaynağı ve Gemini çağrı sınırı (2026-12-12)
**Karar (Serkan):** Doğal sesler Wikimedia Commons'tan CC0/CC-BY/CC-BY-SA; bulunamayana Gemini TTS ile anne sesiyle yansıma ("möö", lisansı D-018). F2 üretim sınırı 120 çağrı; önce EN örneği ("cow") dinlenir, onaydan sonra tek seferde üretilir.

### D-027 — Gemini yedek anahtarı (2026-12-12)
**Karar (Serkan):** `scripts/audio/` isteğe bağlı `GEMINI_API_KEY_FALLBACK` okur; ana anahtarın günlük kotası dolunca (429) aynı öğeden yedekle sürer. Dakika sınırında geçiş yok. D-026'daki 120 çağrı sınırı iki anahtarın toplamıdır. Yedek ayrı bir Google Cloud projesinden olmalı (kota proje başına).
**Gerekçe:** Tier 1 günlük 100 istek sınırı F2 üretimini bir gün bekletti.

### D-028 — İlk açılış kurulumu ve karışık sıra (2026-12-13)
**Karar (Serkan):** Cihazdaki ilk açılışta adım adım kurulum (konu → mod → dil → oyna); bir kez bitince saklanır, kendiliğinden bir daha çıkmaz. Sonraki açılışlarda büyük oyna düğmesi ve küçük ayarlar düğmesi. Çoklu konuda varsayılan sıra karışık (her yeni öğede konu değişir); ayardan "konu konu" seçilebilir. D-024'teki "karışık değil" kuralının yerine geçer.

### D-029 — F2-F ayrıntıları: karışık sıra, kurulum bayrağı, ayarlar kilidi (2026-12-13)
**Karar:** `ProfileSettings.order: "mixed" | "byTopic"`, varsayılan `mixed`. Karışık sıra rastgele değil: konular `TOPICS` sırasıyla dönüşümlü, kısa konu kendi içinde başa sarar (art arda iki öğe hiç aynı konudan değil); harf modu tekrarsız listeyle çalışır. Kurulum bayrağı cihaz düzeyinde `app.setupDone`; bayrağı olmayan mevcut cihazlar kurulumu bir kez görür. İlk kurulum kilitsiz; başlat ekranındaki ayarlar düğmesi mevcut kilit sorusunun arkasında.
**Gerekçe:** Öngörülebilir ve testli sıra; data-model "kilit açılmadan profil yazma ekranı açılmaz" kuralı. Ayarlar kilidi varsayımdır; Serkan F2-S1'de kilitsiz isterse yeni karar yazılır.

### D-030 — Sayıda yalnız sayının adı (2026-12-13)
**Karar (Serkan):** Sayı öğesinde birden başlayarak sayılmaz; yalnız o sayı söylenir. D-021'deki "sayma da diziye girer" kuralının yerine geçer. Yuvarlaklar birer birer belirmeye devam eder.

### D-031 — Öğrenme modu (2026-12-13)
**Karar (Serkan):** Yeni mod, F2'den hemen sonra, bölüm modundan (F3) önce. İlk sürüm: renkler, Türkçe, yalnız 2 yaş (yapı yaş seçimine hazır). Anlatım her basışta bir adım ilerler; anlatıcı konuşurken basış yalnız baloncuk.

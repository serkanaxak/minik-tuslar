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

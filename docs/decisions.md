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

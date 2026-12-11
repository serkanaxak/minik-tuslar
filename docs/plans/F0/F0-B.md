# F0-B — Cloudflare Pages yayın ayarı ve PR önizleme

## Ne ve neden
F0-S1'de bağlanan Pages projesinin `main`'i doğru yayınladığını ve PR önizlemelerinin çalıştığını doğrular; AGENTS kural 2'yi (ağ isteği yok) tarayıcı düzeyinde zorlayan güvenlik başlıklarını ekler (D-012). Workflow ya da GitHub sırrı eklenmez (D-011).

## Kapsam
- `public/_headers`:
  - Tüm yollar: `Content-Security-Policy` — `default-src 'self'`; `script-src 'self'`; `style-src 'self' 'unsafe-inline'` (React satır içi stilleri için); `img-src 'self' data:`; `media-src 'self'`; `connect-src 'self'`; `font-src 'self'`; `manifest-src 'self'`; `worker-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'none'`. Ayrıca `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (kamera, konum vb. kapalı; mikrofon `self` — F4-D ses kaydı için).
  - Service worker ve `index.html` için `Cache-Control: no-cache`; hash'li `assets/*` için uzun süreli `immutable`.
- README: "Yayın" bölümü — üretim adresi, önizlemenin nasıl çalıştığı, ayarların Cloudflare panelinde olduğu (F0-S1 değerleri).
- STATE'e üretim adresini yaz.

## Kabul ölçütleri
- `main` birleşince `https://<proje>.pages.dev` güncel sürümü gösteriyor.
- Bu işin PR'ında Cloudflare önizleme linki görünüyor; linkte sayfa açılıyor, konsolda CSP ihlali yok, service worker kayıtlı.
- `curl -sI https://<proje>.pages.dev/` → CSP ve diğer başlıklar var; `/sw.js` (ya da üretilen SW) `no-cache`.
- Pages build'i `pnpm install` + `pnpm build` ile Node 22'de geçiyor (pnpm sürümü `packageManager` ile aynı).

## Testler (risk: low)
- E2E: `pnpm preview` `_headers`'ı uygulamadığı için başlık testi yerel e2e'de değil; doğrulama önizleme URL'sine `curl -sI` ile elle yapılır ve PR açıklamasına yazılır.
- Mevcut smoke e2e (yabancı origin'e istek yok) aynen geçer.

## Dur ve sor
- F0-S1 tamamlanmadıysa (proje adı/adresi yok) → `durdu`, Serkan'ı bekle.
- CSP'ye `'self'` dışında bir kaynak (başka origin, `unsafe-eval`, script için `unsafe-inline`) eklemek gerekirse.
- Git entegrasyonu önizleme üretmiyorsa ve GitHub Actions + API anahtarına geçmek gerekirse (D-011'i değiştirir).

## Ek (F0-S1 sonrası, 2026-12-11)
- Pages projesi kuruldu: ad `minik-tuslar`, adres `https://minik-tuslar.pages.dev`, production branch `main`, build `pnpm build`, çıktı `dist`, watch exclude `docs/*`.
- Panelde `NODE_VERSION=22` girildi ama değeri panelden doğrulanamadı: repo köküne `.node-version` (`22`) ekle; Cloudflare build v3 bunu okur. `packageManager` alanı pnpm sürümü için yeter; build log'unda Node/pnpm sürümünü kontrol et.

# F0 — Altyapı

## Amaç
Repo, CI ve yayın iskeleti çalışıyor: boş ama gerçek bir PWA sayfası her PR'da test ediliyor, `main` Cloudflare Pages'te yayında, her PR'ın önizleme linki var. Oyun mantığı yok; F1 bu iskeletin üstüne kurulur.

## Çıkış ölçütleri (doğrulanabilir)
1. F0-A PR'ında CI `kalite` ve `e2e` işleri yeşil (Node 22); yerelde `bash scripts/check.sh --full` Node 26 ile geçiyor.
2. `pnpm install --frozen-lockfile` temiz klonda hatasız; `packageManager` alanı sabit.
3. `https://<proje>.pages.dev` açılıyor; `curl -sI` yanıtında `Content-Security-Policy` başlığı var (D-012); `/manifest.webmanifest` 200 dönüyor.
4. Açık bir PR'da Cloudflare önizleme linki (PR yorumu ya da check) görünüyor ve açılıyor.
5. Smoke e2e: sayfa yükleniyor, konsolda hata yok, sayfa kendi origin'i dışına hiç istek atmıyor (AGENTS kural 2'nin otomatik bekçisi).

## Sıra
F0-A (Claude) ve F0-S1 (Serkan) paralel → F0-B (ikisine bağlı).

## İşler
| id | başlık | touches | sözleşmeler (başkalarının dayandığı) | risk |
|---|---|---|---|---|
| F0-A | Vite + React + TS + PWA iskeleti, check adımları, CI | `package.json`, `pnpm-lock.yaml`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `playwright.config.ts`, `index.html`, `.node-version`, `src/`, `public/`, `tests/e2e/`, `assets/LICENSES.md`, `.claude/project.json` (yalnız e2e adımı), `LICENSE` (Serkan'ın cevabına göre) | `pnpm typecheck/lint/test/build/test:e2e` scriptleri; `dist/` çıktısı; `src/i18n/{tr,en}.ts` sözlük şekli; e2e "yabancı origin'e istek yok" testi; klasör düzeni (`src/domain`, `src/game`, `src/audio`, `src/parent`, `src/storage`, `src/i18n`) | low |
| F0-S1 | Cloudflare hesabı ve Pages–GitHub bağlantısı (Serkan) | Cloudflare paneli | proje adı → `*.pages.dev` adresi; build ayarları F0-A scriptleriyle uyumlu | low |
| F0-B | Cloudflare Pages yayın ayarı ve PR önizleme | `public/_headers`, `README.md`, `docs/STATE.md` | CSP başlığı (D-012): sonraki işler yeni kaynak türü (ör. `blob:` ses) eklerken burayı günceller | low |

## Teknik çerçeve
- Node: CI ve Cloudflare 22 (`.node-version` = 22, `engines.node >=22`); yerel 26. Node 25+ corepack içermediği için yerelde mevcut `pnpm` kullanılır; `packageManager` alanı lockfile'ı üreten pnpm sürümüne sabitlenir, CI `corepack enable` bunu okur.
- Yayın: Cloudflare Pages Git entegrasyonu (D-011). GitHub'da Cloudflare sırrı yok, deploy workflow'u yok. Cloudflare check'i zorunlu kontrol yapılmaz; zorunlu yalnız `kalite`.
- `scripts/check.sh` ve `.github/workflows/*.yml` harness şablonudur, değiştirilmez. Playwright tarayıcı kurulumu `kalite`'yi yavaşlatmamak için `ci_setup`'a değil e2e adımına girer.
- PWA bu fazda yalnız iskelet: manifest + ikon + service worker kaydı. Tam çevrimdışı önbellek ve ana ekrana ekleme akışı F5-A'da.

## Riskler
- Cloudflare build imajında pnpm sürümü lockfile ile uyuşmazsa build kırılır → F0-S1'de `PNPM_VERSION` ortam değişkeni verilir, F0-B doğrular.
- CSP fazla sıkıysa PWA kaydı ya da React stilleri kırılır → F0-B önizlemede konsolu kontrol eder.

## Açık soru (Serkan)
- Repo lisansı (F0-A'daki `LICENSE` dosyası). Cevap gelene kadar F0-A lisans dosyası olmadan ilerleyebilir; `assets/LICENSES.md`'deki kendi ikonumuzun satırı repo lisansına atıf yapar.

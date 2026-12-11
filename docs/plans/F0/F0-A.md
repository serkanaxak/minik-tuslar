# F0-A — Vite + React + TS + PWA iskeleti, check adımları ve CI

## Ne ve neden
Sonraki bütün işlerin dayandığı boş ama çalışan iskelet. `check.sh` adımları gerçek scriptlere bağlanır; CI ilk kez yeşil olur.

## Kapsam
- Vite + React + TypeScript (strict, `noUncheckedIndexedAccess`), pnpm, Vitest, Playwright, vite-plugin-pwa, ESLint (flat config, typescript-eslint, react-hooks), Prettier.
- Scriptler: `dev`, `build` (yalnız `vite build`; tip kontrolü `typecheck`'te), `preview`, `typecheck` (`tsc --noEmit`, proje referanslarına uygun), `lint` (eslint), `test` (`vitest run`), `test:e2e` (playwright).
- `packageManager` alanı sabit pnpm sürümü; `engines.node >=22`; `.node-version` = `22`.
- Klasörler: `src/domain`, `src/game`, `src/audio`, `src/parent`, `src/storage`, `src/i18n` — yalnız gereken dosyalar, boş klasör için dosya uydurma.
- `src/i18n/tr.ts` ve `src/i18n/en.ts`: aynı anahtarlara sahip sözlük (şimdilik uygulama adı vb. birkaç anahtar); `en` tipi `tr`'den türetilir.
- Boş sayfa: pastel arka plan, ortada sade bir şekil. Yanıp sönme, animasyon, ses yok. `lang="tr"`.
- PWA iskeleti: manifest (ad "Minik Tuşlar", `lang: tr`, `display: fullscreen` ya da `standalone`, pastel tema rengi), kendi çizdiğimiz basit SVG'den üretilmiş ikonlar (192/512 + maskable), service worker kaydı (`registerType: autoUpdate`). Üçüncü taraf font/CDN yok.
- `assets/LICENSES.md` dosyasını oluştur: tablo başlığı (dosya · kaynak · lisans · not) ve ikonun satırı ("kendi üretimimiz").
- Playwright: yalnız Chromium (masaüstü) projesi; `webServer` `pnpm preview` ile sabit portta. Mobil görünüm F5-B'de.
- `.claude/project.json` → `check_e2e_steps.e2e`: tarayıcı kurulumunu içersin (ör. `pnpm build && pnpm exec playwright install --with-deps chromium && pnpm test:e2e`). `ci_setup` değişmez.
- `.prettierignore`: `docs/`, `.claude/`, `pnpm-lock.yaml`, `dist/`.
- README'ye kısa "Geliştirme" bölümü (`pnpm i`, `pnpm dev`, `bash scripts/check.sh`).

## Kabul ölçütleri
- Temiz klonda `pnpm install --frozen-lockfile` ve `bash scripts/check.sh --full` yerelde (Node 26) geçer.
- PR'da CI `kalite` ve `e2e` yeşil (Node 22).
- `pnpm build` sonrası `dist/` içinde `index.html`, `manifest.webmanifest`, service worker ve ikonlar var.
- `src/` hiçbir yerde `.env` ya da `import.meta.env` ile anahtar okumuyor.

## Testler (risk: low)
- Birim: `tr` ve `en` sözlüklerinin anahtar kümeleri eşit ve hiçbir değer boş değil.
- E2E smoke: sayfa açılır; ana kök görünür; konsolda error yok; bütün ağ istekleri sayfanın kendi origin'ine; manifest linki var.

## Dur ve sor
- Bir bağımlılık ya da eklenti çalışma anında üçüncü taraf origin'e istek atıyorsa (font, CDN, telemetri).
- `scripts/check.sh` ya da `.github/workflows/*.yml` değiştirmek gerekiyorsa (harness şablonu).
- Repo lisansı cevabı gelmediyse `LICENSE` dosyası ekleme; PR açıklamasında belirt.
- Node 22 ile Node 26 arasında yalnız birinde geçen bir araç sürümü çıkarsa.

## Ek (Serkan kararı D-013)
- Repo köküne MIT `LICENSE` ekle (Copyright (c) 2026 serkanaxak) ve README'deki "Kod lisansı: MIT." satırını `[LICENSE](LICENSE)` bağlantısına çevir.
- `.claude/project.json` `paths.docs_only` listesine `LICENSE` ekle (yalnız lisans değişikliği CI'da kod sayılmasın).

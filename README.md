# Minik Tuşlar

2 yaş civarı çocuklar için sakin ve eğitici bir klavye/dokunma oyunu. Tuşa ya da ekrana basınca bir hayvan, renk, taşıt ya da sayı görünür; Türkçe ve İngilizce adı ile doğal sesi duyulur. Bölüm modunda çocuk ekranda parlayan tuşu bulmayı öğrenir.

- Tarayıcıda çalışır (Mac, Windows, telefon), uygulama gibi yüklenir, internetsiz açılır.
- Hesap yok, takip yok, reklam yok. Bütün veri cihazda kalır.
- Görsel ve seslerin lisansları: `assets/LICENSES.md`.

Ayrıntılar: [docs/spec.md](docs/spec.md).

## Geliştirme

```
pnpm i
pnpm dev
bash scripts/check.sh   # typecheck, lint, birim testler
pnpm gen:audio          # kelime seslerini üretir (yerel anahtar ve ffmpeg gerekir)
```

## Yayın

- Üretim adresi: https://minik-tuslar.pages.dev (Cloudflare Pages, `main` dalı her birleşmede yayınlanır).
- Her PR için Cloudflare otomatik bir önizleme adresi üretir; PR'daki "Cloudflare Pages" kontrolünde görünür. Ayrı bir workflow ya da GitHub sırrı yoktur.
- Ayarlar Cloudflare panelindedir: build `pnpm build`, çıktı `dist`, `NODE_VERSION=22` (repoda `.node-version` de var), izleme dışı yol `docs/*`.
- Güvenlik ve önbellek başlıkları `public/_headers` dosyasındadır (CSP yalnızca kendi kaynağına izin verir).

Kod lisansı: MIT, bkz. [LICENSE](LICENSE). Üretilen kelime sesleri (`public/assets/audio/`) MIT kapsamında değildir: tüm hakları saklıdır (Serkan Aksak), izinsiz kullanılamaz. Gülen tuş logosu ve simgeleri (`public/icons/`, `assets/logo/`, `docs/plans/F3/logo/`) de MIT kapsamında değildir: tüm hakları saklıdır (Serkan Aksak). Üçüncü taraf görsellerin lisansları `assets/LICENSES.md` içindedir.

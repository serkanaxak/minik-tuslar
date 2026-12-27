# F3-E — Gülen tuş logosu

## Ne ve neden
D-075: bugünkü simge düz bir daire. Onaylı çizimler (`docs/plans/F3/logo/`) sekmeye, ana ekran simgesine ve başlat ekranına konur. Çizimler değişmez.

## Dosyalar
| kaynak | hedef |
|---|---|
| `simge-sade.svg` | `public/icons/icon.svg` (sekme; ad aynı, `index.html` bağlantısı değişmez) |
| `simge.svg` | `assets/logo/simge.svg` (kalıcı kaynak, yayınlanmaz) → `icon-192`, `icon-512`, `maskable-512` ve yeni `apple-touch-icon.png` (180×180) |
| `logo-yan.svg` | `public/icons/logo.svg` |

- PNG'ler var olan `node scripts/gen-icons.mjs` ile (`sharp`, kurulu); betikteki elle yazılmış daire silinir. Yeni bağımlılık yok.
- `index.html`'e `apple-touch-icon` satırı eklenir (bugün yok).
- `vite.config.ts` değişmez: manifest adları aynı, `icons/` zaten önbellekte. CSP de değişmez (`img-src 'self'`).
- `logo-alt.svg` ve koyu zeminli olan kullanılmaz.
- Başlat ekranı: logo `<img>`, `alt` = `tr.appName`, sürüklenmez, tıklanmaz. D-075'teki 48 px kuralı tek başına duran simge içindir; `logo-yan.svg` olduğu gibi kullanılır.
- `assets/LICENSES.md`: simge satırı yenilenir, yeni dosyalar eklenir; kaynak "kendi üretimimiz (özgün çizim, D-075)", lisans "Tüm hakları saklıdır" (D-018, D-051). `README.md` lisans cümlesine logo eklenir.
- `F3-S1.md`'ye madde: sekme ve ana ekran simgesi doğru mu? Uyarı: kurulu uygulamada eski simge kalabilir; yenilemek için uygulamayı **silme**, cihazdaki ayar ve ses kayıtları da silinebilir.

## Kabul ölçütleri
1. Sekmede sade simge; manifestteki üç PNG ve `apple-touch-icon` doğru boyutta, gülen tuşlu.
2. Maskable: zemin kenardan kenara dolu ve opak; tuş, ortadaki %80 çaplı dairenin içinde (512'de yarıçap 204,8; `simge.svg` ölçüldü: 193, küçültme gerekmez). `apple-touch-icon` da saydamsız, köşesi yuvarlatılmamış.
3. Logo en üstte, tek satır; alanı oynat dairesinden küçük, düğmeyle çakışmaz.
4. 375×667, 667×375 ve 1280×800'de kaydırma yok. Sığmayan daha alçak ekranda logo gizlenir; düğmeler küçülmez.
5. Animasyon yok; dış istek yok; çevrimdışı açılışta logo görünür.

## Testler
- E2E (`start.spec.ts`): var olan boyut testine 667×375 ve logo (görünür, yüklenmiş, düğmenin üstünde, alanı daireden küçük); 568×320'de kaydırma yok.
- E2E (`smoke.spec.ts`): manifest simgeleri, sekme simgesi ve `apple-touch-icon` 200 döner, PNG'ler bildirilen boyutta.
- Güvenli alan için kalıcı test yok: çizim sabit. Üretilen PNG'lere gözle bakılır.

## Sor-dur
- Çizimi, rengi ya da adı değiştirmek gerekirse.
- Logo sığsın diye oynat düğmesini küçültmek gerekirse.
- PR'a 375×667 ve 1280×800 ekran görüntüsü konur; onay beklenmez, Serkan F3-S1'de bakar.

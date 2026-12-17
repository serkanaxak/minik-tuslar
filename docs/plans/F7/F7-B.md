# F7-B — Hazır ad paketi: liste, üretim, paket dosyası

## Ne ve neden
D-042: yaygın Türkçe adlar anlatıcı sesiyle (Vindemiatrix) önceden üretilir; ebeveyn kayıt yapmadan çocuğun adını anlatıcının sesinden duyar. Bu iş paketi üretir; uygulama tarafı F7-E. Biçim D-043.

## Kapsam
- `content/names-tr.json`: ~100 kız + 100 erkek adı (D-045) (`id` ASCII, `text` Türkçe yazım); kaynak notu (TÜİK yıllık en çok verilen adlar + yaygın adlar). Liste Serkan onayından sonra üretilir.
- Betik modu (örn. `pnpm gen:audio --names`): ad başına bir çağrı, seslenme tonu (sıcak, çocuğa seslenir gibi, soru ya da ünlem değil), kırpma ve loudness D-015; ad sesi ≤ 1,5 sn ve ≤ 20 KB. Ara dosyalar gitignore'lı önbellekte; var olan atlanır, `--only`, `--force`.
- Paketleme (saf, testli): tek dosya `public/assets/names/tr/names.bin` (seslerin art arda eklenmiş hali) + dizin (`id` → bayt aralığı, paket boyutu ve özeti) uygulama paketine giren JSON'da. Paket deterministik (aynı girdi → aynı bayt).
- `vite.config.ts`: `assets/names/**` service worker önbelleğine girmez.
- `assets/LICENSES.md`: paket satırı (kendi üretimimiz, tüm hakları saklıdır).

## Kabul ölçütleri
- Listedeki her adın aralığı dizinde; paket < 2 MB; önbellek listesinde paket yok (build çıktısı testi).
- Serkan örneklemi (en yaygın 20 + rastgele 20) dinledi.

## Testler (risk: medium)
- Saf: paketleme ve dizin (sıra, aralıklar, özet), adın Türkçe normalleştirmesi (İ/ı, boşluk), liste tekrarsız.
- Betik iş planı: çağrı sınırı 230 (D-045), atlama/zorlama.

## Dur ve sor
- Liste ya da bütçe D-045 dışına çıkıyorsa; telaffuzu bozuk ad sayısı %10'u aşıyorsa.

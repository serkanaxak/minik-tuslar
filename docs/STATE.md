# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F7 kapandı: Serkan 2026-12-21'de Mac ve telefonda denedi (F7-S1) ve fazı kapattı.
- F7 çıktısı: hayvan/taşıt/sayı öğrenmesi, hazır ad paketi, 39 hayvan, 17 taşıt, büyük imleç ve şekiller, imleç kilidi (#34-#51).
- F8 sürüyor (plan: docs/plans/F8/, D-048..D-069). Bitenler: F8-A, D, B, E, C, G ve cihaz denemesi F8-S1 (Serkan 2026-12-26: "tamam").
- F8-G birleşti (#60): her bölümün kendi hareketi var; 60 yeni kaydın 30'unu Serkan dinleyip onayladı, öbür 30'u ona gönderilmedi.
- F8-F birleşti (#62): ad harfi bölümü düzeneği + C, Ç, D, F. Serkan C'nin 18 ve Ç, D, F'nin 54 kaydını onayladı (2026-12-26).
- F8-H YARIM, yerel dal `claude/f8-h-adinin-harfi` (push ve PR yok, tek kopya: silme, reset ve rebase yapma; `/devam` önce main'e geçmesin). İçerik, 11 görsel, G ve H sesleri hazır; I 9, İ 8, J 15 kayıt eksik. Serkan I, İ tanıtımlarını ve japon balığını onayladı; öbür 67 kaydı dinlemedi. Sayaç 113/360 (kesintideki başarısız istekler dahil).
- F8-H kalan: `pnpm gen:audio --own-letters --subtopic g,h,i-dotless,i-dotted,j` (var olanı atlar, ~6 dk), lisans satırları, check.sh + e2e (`--workers 2`), backlog `done`, tek push, PR (2 commit var, 1 hak kaldı), 67 kaydı dinletme, birleştirme.
- Sonra F8-J → F8-K (plan ve metinler onaylı, D-061..D-069).
- Ertelendi: listede olmayan ad için talep/admin/ücret (D-048).
- Üretim adresi: https://minik-tuslar.pages.dev

## Bekleyen Serkan işleri
- F8-H: kalan 67 kaydı dinleyip onaylamak (F8-H ölçüt 3).

## Engeller
- F8-H üretimi Mac'in kapağı kapalıyken (uyku) duruyor; kapak açık olmalı.

## Notlar
- F8-H PR'ı birleşince yayını kontrol et.
- Bilinen: yavaş ilk ziyarette satır 30 sn'ye dek sessiz bekleyebilir (`src/game/learnRunner.ts:28`). Harfler'de 3 yaşta hareket yönergeleri havuzdadır: inemezse ayar değişene ya da sayfa yenilenene dek sessiz.
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir). Çocuğun adı repoya girmez (D-036).
- Dinlenmeyen kayıtlar: F8-B'nin deneme dışı satırları, F8-E, F8-G'nin 30'u. F8-S1 "tamam" dendi, maddeler tek tek cevaplanmadı.
- Boyut sınırları (test): renkler 4,5 MB, Harfler 6,5 MB, `moves/` 2,5 MB, `own-letters/` + görselleri 11 MB. Çevrimdışı önbellek ~28 MB, F8-K sonunda ~37 MB (hesap).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- İsteğe bağlı ses düzeltmeleri (agy notu): "Yiğit" adı, `sea-speedboat-fact` cümlesi.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F8 kapandı (#53-#71, plan: docs/plans/F8/, D-048..D-069): cevap yolları, 3 yaş harf soruları, Harfler konusu, kendi adının harfi, hareketler, 28 harfe tam ad bölümü. Üretim sayacı 307/360.
- F8-K birleşti (#71): Ş, U, Ü, V, Y, Z; 86 kayıt. Serkan kayıtların olduğu gibi kalmasını istedi (2026-12-28).
- F3 (bölüm modu) sürüyor: plan docs/plans/F3/, D-070..D-075. F3-A..F3-E bitti (#64-#70): bölüm motoru, bölüm ekranı, ilerleme, özel bölümler, logo. Kalan: F3-S1.
- F10, Hayat Bilgisi modu (D-076..D-080): plan docs/plans/F10/. F10-A (ağaç, kurallar), F10-B (`/hayat-bilgisi` skill'i) ve F10-C (Ayıcık sahnesi, ayarlar) bitti; bölüm yok, mod yayında görünmez. F10-S2'de Çiğnemek (`F10-D-bite.md`) ve Uyku vakti (`F10-D-yawn.md`) metinleri onaylandı, 2 bölüm kaldı. F10-E (Çiğnemek çizimleri) bitti (#80). F10-F (Uyku çizimleri) hazır (Serkan onayıyla birleşir; `docs/plans/F10/taslak/cizim-uyku-*.png`). Sıra: S2 (Serkan) → D → S1. Bir dal sıralı kısa bölümlerdir (D-081). F3-S1 bunu beklemez.
- F10-S2 öncesi onaylanacak: ortak giriş cümlesi (`content/life/common.json`). İçerik testi havuç çizimini yasaklar ("Haşlanmış havuç" başlığı ayrı çizim ister).
- Ertelendi: listede olmayan ad için talep/admin/ücret (D-048). F9-A (5 yaş harfler) beklemede.
- Üretim adresi: https://minik-tuslar.pages.dev

## Bekleyen Serkan işleri
- F10-S2: kalan 2 bölümün (Oyuncakları toplamak, El yıkamak) metinlerini `/hayat-bilgisi` ile planlamak (docs/plans/F10/F10-S2.md).
- F3-S1: bölüm modunu Mac ve telefonda çocukla denemek (docs/plans/F3/F3-S1.md); "pıt" sesini dinlemek (varsayılan kapalı).

## Engeller
- Yok.

## Notlar
- Bilinen: yavaş ilk ziyarette satır 30 sn'ye dek sessiz bekleyebilir (`src/game/learnRunner.ts:28`). Harfler'de 3 yaşta hareket yönergeleri havuzdadır: inemezse ayar değişene ya da sayfa yenilenene dek sessiz.
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir). Çocuğun adı repoya girmez (D-036).
- Dinlenmeyen kayıtlar: F8-B'nin deneme dışı satırları, F8-E, F8-G'nin 30'u. F8-S1 "tamam" dendi, maddeler tek tek cevaplanmadı.
- Boyut sınırları (test): renkler 4,5 MB, Harfler 6,5 MB, `moves/` 2,5 MB, `own-letters/` + görselleri 11 MB. Çevrimdışı önbellek ~28 MB, F8-K ile ~37 MB (hesap).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- İsteğe bağlı ses düzeltmeleri (agy notu): "Yiğit" adı, `sea-speedboat-fact` cümlesi. F8-K'da kısa ses yerine harf adı okunan 6 kayıt: `s-cedilla-sato-fact`, `s-cedilla-seftali-fact`, `y-yunus-fact`, `y-yengec-fact`, `y-recap`, `z-recap` (hepsi `-sound`).
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

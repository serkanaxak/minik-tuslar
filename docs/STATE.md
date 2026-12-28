# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F7 kapandı: Serkan 2026-12-21'de Mac ve telefonda denedi (F7-S1) ve fazı kapattı.
- F7 çıktısı: hayvan/taşıt/sayı öğrenmesi, hazır ad paketi, 39 hayvan, 17 taşıt, büyük imleç ve şekiller, imleç kilidi (#34-#51).
- F3 (bölüm modu) F8'in yanında başladı: plan docs/plans/F3/, D-070..D-073. Sıra F3-A → B → D → C → S1; ses kaydı gerekmez.
- F3-A bitti: bölüm motoru (`src/domain/levels.ts`) ve B1-B5 (`src/content/levels.ts`).
- F3-B bitti: bölüm ekranı (klavye çizimi, daireler, rehber, kutlama). Serkan görünümü onayladı (2026-12-27): rehber büyütüldü, B4 daireleri dar telefonda iki sıra.
- F3-D bitti: ilerleme kaydı ve sürdürme, "Baştan başla", altı rehber, isteğe bağlı "pıt" (varsayılan kapalı; kodla üretilir, Serkan henüz dinlemedi).
- F3-C bitti: ebeveynin özel bölümleri (ekle, düzenle, sil; en çok 4 tuş). Varsa yalnız onlar oynanır (D-074). Serkan ekranı onayladı (2026-12-27).
- F3-E bitti (#70): gülen tuş logosu (sekme ve ana ekran simgeleri, başlat ekranında üstte logo; 360 px'ten alçak ekranda gizli), D-075; lisans "Tüm hakları saklıdır". Sıradaki F3-S1.
- F8 sürüyor (plan: docs/plans/F8/, D-048..D-069). Bitenler: F8-A, D, B, E, C, G ve cihaz denemesi F8-S1 (Serkan 2026-12-26: "tamam").
- F8-G birleşti (#60): her bölümün kendi hareketi var; 60 yeni kaydın 30'unu Serkan dinleyip onayladı, öbür 30'u ona gönderilmedi.
- F8-F birleşti (#62): ad harfi bölümü düzeneği + C, Ç, D, F. Serkan C'nin 18 ve Ç, D, F'nin 54 kaydını onayladı (2026-12-26).
- F8-H birleşti (#63): G, H, I, İ, J. Serkan bütün kayıtlarını onayladı (2026-12-26).
- F8-J bitti: L, N, P, R; 10 görsel, 70 kayıt. Serkan bütün kayıtlarını onayladı (2026-12-27). Üretim sayacı 217/360.
- F8-K yarım (dal `claude/f8-k-adinin-harfi`, gönderilmedi): içerik, 13 görsel, Ş U Ü V tam; Y'de 7, Z'de 19 kayıt eksik (günlük kota, 2026-12-27). Üretim sayacı 279/360. Kayıtlar henüz dinlenmedi; `u-umlaut-uc-fact` 6,1 sn (sınır 6).
- Ertelendi: listede olmayan ad için talep/admin/ücret (D-048).
- Üretim adresi: https://minik-tuslar.pages.dev

## Bekleyen Serkan işleri
- F3-S1: bölüm modunu Mac ve telefonda çocukla denemek (docs/plans/F3/F3-S1.md); "pıt" sesini dinlemek.

## Engeller
- Yok.

## Notlar
- F8-J birleşince yayını kontrol et.
- F8-K kota açılınca: `pnpm gen:audio --own-letters --subtopic u-umlaut,y,z` (önce 6 sn'yi aşan `u-umlaut-uc-fact.mp3` silinir), sonra lisans satırları ve Serkan'ın dinlemesi.
- Bilinen: yavaş ilk ziyarette satır 30 sn'ye dek sessiz bekleyebilir (`src/game/learnRunner.ts:28`). Harfler'de 3 yaşta hareket yönergeleri havuzdadır: inemezse ayar değişene ya da sayfa yenilenene dek sessiz.
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir). Çocuğun adı repoya girmez (D-036).
- Dinlenmeyen kayıtlar: F8-B'nin deneme dışı satırları, F8-E, F8-G'nin 30'u. F8-S1 "tamam" dendi, maddeler tek tek cevaplanmadı.
- Boyut sınırları (test): renkler 4,5 MB, Harfler 6,5 MB, `moves/` 2,5 MB, `own-letters/` + görselleri 11 MB. Çevrimdışı önbellek ~28 MB, F8-K sonunda ~37 MB (hesap).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- İsteğe bağlı ses düzeltmeleri (agy notu): "Yiğit" adı, `sea-speedboat-fact` cümlesi.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

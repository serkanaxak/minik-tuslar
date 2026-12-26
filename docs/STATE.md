# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F7 kapandı: Serkan 2026-12-21'de Mac ve telefonda denedi (F7-S1) ve fazı kapattı.
- F7 çıktısı: hayvan/taşıt/sayı öğrenmesi, hazır ad paketi, 39 hayvan, 17 taşıt, büyük imleç ve şekiller, imleç kilidi (#34-#51).
- F8 sürüyor (plan: docs/plans/F8/, D-048..D-069). Bitenler: F8-A, D, B, E, C, G ve cihaz denemesi F8-S1 (Serkan 2026-12-26: "tamam").
- F8-G birleşti (#60): her bölümün kendi hareketi var; 60 yeni kaydın 30'unu Serkan dinleyip onayladı, öbür 30'u ona gönderilmedi.
- Sırada F8-F: adının ilk harfi 9 harfte olmayan çocuğa tam bölüm. Dört PR: F8-F (kod + C Ç D F) → F8-H → F8-J → F8-K. Serkan planı ve metinleri onayladı (2026-12-26); toplam 297 Gemini çağrısı, 46 görsel (45 Fluent, 1 özgün).
- Ertelendi: listede olmayan ad için talep/admin/ücret (D-048).
- Üretim adresi: https://minik-tuslar.pages.dev

## Bekleyen Serkan işleri
- Yok.

## Engeller
- Yok.

## Handoff (son oturum)
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir). Çocuğun adı repoya girmez (D-036).
- Dinlenmeyen kayıtlar: F8-B'nin deneme dışı satırları, F8-E, F8-G'nin 30'u. F8-S1 "tamam" dendi, maddeler tek tek cevaplanmadı.
- Boyut sınırları (test): renkler 4,5 MB, Harfler 6,5 MB, `moves/` 2 MB (bugün 1,8; F8-F'de 2,5). Çevrimdışı önbellek ~28 MB, F8-K sonunda ~37 MB (hesap).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- İsteğe bağlı ses düzeltmeleri (agy notu): "Yiğit" adı, `sea-speedboat-fact` cümlesi.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

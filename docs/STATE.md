# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F7 kapandı: Serkan 2026-12-21'de Mac ve telefonda denedi (F7-S1) ve fazı kapattı.
- F7 çıktısı: hayvan/taşıt/sayı öğrenmesi, hazır ad paketi, 39 hayvan, 17 taşıt, büyük imleç ve şekiller, imleç kilidi (#34-#51).
- F8 sürüyor (plan: docs/plans/F8/, D-048..D-062). F8-A, F8-D, F8-B bitti: sol/sağ ve üçgen cevap yolları, hareket adımları, 3 yaş harf tuşlu sorular (okunuş ayardan: harfin adı ya da kısa sesi). F8-E bitti: 3 yaşta ad yazılıysa kendi adının harfi her turda iki kez sorulur (kayıtlar dinlenmedi; ad alanı altındaki ipucu metni Serkan onayı bekliyor). Sonra F8-C.
- Ertelendi: listede olmayan ad için talep/admin/ücret (D-048).
- Üretim adresi: https://minik-tuslar.pages.dev

## Bekleyen Serkan işleri
- F8-E: ad alanı altındaki ipucu metnini (TR/EN) onayla, yeni kayıtları dinle (F8-S1 ile birlikte olabilir).

## Engeller
- Yok.

## Handoff (son oturum)
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir). Çocuğun adı repoya girmez (D-036).
- F8-B seslerinden 8 deneme satırını Serkan dinledi; kalanlar ve F8-E kayıtları dinlenmedi.
- F8-S1'de bakılacak: 3 yaş harf okunuşları; sol/sağ yarı anlaşılıyor mu; Boşluk'a alışkanlık; hareket adımları; Windows'ta sağ AltGr ve sol Ctrl (cihazda denenmedi). Renk konusu 4 MB'ı aştı, test sınırı 4,5 MB (D-045).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- İsteğe bağlı ses düzeltmeleri (agy notu): "Yiğit" adı, `sea-speedboat-fact` cümlesi.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F7 kapandı: Serkan 2026-12-21'de Mac ve telefonda denedi (F7-S1) ve fazı kapattı.
- F7 çıktısı: hayvan/taşıt/sayı öğrenmesi, hazır ad paketi, 39 hayvan, 17 taşıt, büyük imleç ve şekiller, imleç kilidi (#34-#51).
- F8 sürüyor (plan: docs/plans/F8/, D-048..D-065). F8-A, F8-D, F8-B bitti: sol/sağ ve üçgen cevap yolları, hareket adımları, 3 yaş harf tuşlu sorular (okunuş ayardan: harfin adı ya da kısa sesi). F8-E bitti: 3 yaşta ad yazılıysa kendi adının harfi her turda iki kez sorulur (kayıtlar dinlenmedi; ad alanı altındaki ipucu metnini Serkan onayladı). F8-C bitti: 3 yaşta Harfler konusu (A, E, O, Ö, K, M, B, T, S; 117/150 ses çağrısı); B kayıtlarını, sınırı aşan 6 kaydı (D-063) ve örnekleri Serkan onayladı, cihaz denemesi F8-S1'de.
- F8-G sürüyor (yerel dal `claude/f8-g-konuya-uygun-hareketler`, PR yok): kod ve testler hazır, 60 yeni kaydın 50'si üretildi; kota dolduğu için Harfler K, M, B, T, S istek ve kapanışı (10 satır) eksik. Kalan: `pnpm gen:audio --moves` (harcanan 52/85 çağrı), lisans satırları, `HX set F8-G done`, PR.
- Ertelendi: listede olmayan ad için talep/admin/ücret (D-048).
- Üretim adresi: https://minik-tuslar.pages.dev

## Bekleyen Serkan işleri
- F8-E: yeni kayıtları dinle (F8-S1 ile birlikte olabilir).
- F8-S1 açık, sürüyor (docs/plans/F8/F8-S1.md): Serkan 2026-12-24'te denedi, yalnız "Anlaşılıyor" dedi ve hareketlerin konuyla ilgisizliğini bildirdi (F8-G). Listenin öbür maddeleri (3 yaş, ad harfi, Harfler, telefon) için cevap yok; kalan harf kayıtları da orada dinlenir.

## Engeller
- Yok.

## Handoff (son oturum)
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir). Çocuğun adı repoya girmez (D-036).
- F8-B seslerinden 8 deneme satırını Serkan dinledi; kalanlar ve F8-E kayıtları dinlenmedi.
- F8-S1'de bakılacak: 3 yaş harf okunuşları; O ile Ö'nün kulakta ayrışması; uzun harf özetleri (en çok 11,4 sn); sol/sağ yarı anlaşılıyor mu; Boşluk'a alışkanlık; hareket adımları; Windows'ta sağ AltGr ve sol Ctrl (cihazda denenmedi). Renk konusu 4 MB'ı aştı, test sınırı 4,5 MB; Harfler ~6 MB, sınırı 6,5 MB (D-045).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- İsteğe bağlı ses düzeltmeleri (agy notu): "Yiğit" adı, `sea-speedboat-fact` cümlesi.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

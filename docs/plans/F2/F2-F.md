# F2-F — İlk açılış kurulumu, başlat ekranında ayarlar, karışık sıra

## Ne ve neden
F2-S1 geri bildirimi (D-028): ilk açılışta ayar bulunmuyor, çoklu konu karışık gelmeli. Oyun içi ebeveyn ekranı ve kilit aynen kalır. Ayrıntı: D-029.

## Kapsam
- Ayar: `ProfileSettings.order: "mixed" | "byTopic"`, varsayılan `mixed`; `normalizeSettings` bilinmeyeni `mixed` yapar. `gameKey` sırayı da içerir.
- `playlist(settings)`: `byTopic` bugünkü gibi. `mixed` = konular `TOPICS` sırasıyla dönüşümlü, her konu kendi içinde sırayla; kısa konu kendi içinde başa sarar, böylece liste boyu = en uzun konu × konu sayısı ve döngü dahil art arda iki öğe aynı konudan gelmez. Rastgelelik yok.
- Harf modu sıradan etkilenmez: `letterPick` tekrarsız (konu konu) listeyle çalışır; "sıradaki" seçilen öğenin sıralı listedeki ilk yerinden sürer.
- Kurulum bayrağı: `app` kaydında `setupDone: boolean`. Yok ya da false ise kurulum gösterilir (bugünkü cihazlar da bir kez görür, saklı ayarlar seçili gelir). IndexedDB sürümü değişmez.
- Kurulum (ebeveyn için, kilitsiz): Konu (çoklu) → Mod → Dil → Oyna; İleri/Geri, seçim hemen saklanır. Bayrak yalnız Oyna'da yazılır; aynı basış oyunu başlatır (tam ekran + ses açma). Sıra seçimi kurulumda yok.
- Başlat ekranı: büyük oynat + köşede küçük ayarlar düğmesi (dişli, ≥ 64 px, sakin). Basınca mevcut kilit sorusu (`LockDialog`), doğruysa ayar formu; "Bitti" başlat ekranına döner.
- Ayar formu tek bileşen (oyun içi ebeveyn ekranı da kullanır). Yeni "Sıra" (karışık / konu konu) yalnız ≥ 2 konuda görünür.
- Metinler `tr.ts`/`en.ts`; `docs/data-model.md` `order` ve `setupDone` ile güncellenir.

## Kabul ölçütleri
- Yeni cihaz: kurulum çıkar, 4 adım klavyeyle tamamlanır, Oyna oyunu başlatır; yenileyince kurulum yok, oynat + ayarlar düğmesi var.
- Ayarlar düğmesi kilit sorusu olmadan forma açılmaz.
- İki konu, `mixed`: ilk iki öğe farklı konudan; `byTopic`: birinci konu bitince ikinci başlar.
- Çocuk ekranı kuralları bozulmaz; ebeveyn ekranları WCAG AA; ağ isteği yok; check ve CI yeşil.

## Testler (risk: high, önce test)
- Birim `playlist`: tek konu; iki/üç konuda `mixed` dönüşüm; eşit olmayan boyda sarma ve liste boyu; döngü sınırı dahil art arda aynı konu yok; `byTopic` değişmedi.
- Birim `normalizeSettings`: `order` eksik/bozuk → `mixed`.
- Birim depolama (sahte depo): `setupDone` yok → kurulum gerekir; işaretlenince kalır; eski `app` kaydı korunur.
- Birim `letterPick` + `mixed`: tekrar eden öğe sayacı bozmaz.
- E2E: kurulum + yenileme; ayarlar → kilit → form → "konu konu" → Bitti → oyna; iki konu karışık. Var olan e2e'ler kurulumu tek ortak yardımcıyla geçer.

## Dur ve sor
- IndexedDB sürümü ya da şema data-model'dan başka biçimde değişmek zorunda kalırsa.
- Kurulumda 4 adım dışında soru gerekirse (ad, süre: F4).
- Başlat ekranında kilit sorusu akışı bozarsa (telefon klavyesi).

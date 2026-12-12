# F2-E — Asgari ayarlar (konu, mod, dil) ve cihazda saklama

## Ne ve neden
Harf modu ve EN/ikisi dili ebeveyn seçebilmeden "çalışıyor" sayılmaz. F4'ün profil ekranını beklemeden yalnız üç ayar açılır; saklama F4'ün üstüne kuracağı biçimde (data-model) baştan doğru kurulur. Serkan kararı D-024.

## Kapsam
- `src/storage/`: bağımlılıksız küçük IndexedDB sarmalayıcı. Veritabanı `minik-tuslar` sürüm 1, data-model'daki bütün depoları (`profiles`, `progress`, `customLevels`, `recordings`, `app`) anahtarlarıyla kurar; F3/F4 yükseltme gerektirmez.
- Tek profil: `id: "default"`, `app.activeProfileId = "default"`. İlk açılışta yoksa `DEFAULT_SETTINGS` ile oluşturulur. Profil adı/rengi/karakteri F4'te.
- `src/domain/settings`: `normalizeSettings(unknown): ProfileSettings` saf fonksiyon (bilinmeyen alan atılır, geçersiz değer varsayılana döner, `cooldownMs` kıstırılır, `topics` boşsa `["animals"]`).
- Ebeveyn ekranı: "Konu" (4 onay kutusu, varsayılan yalnız hayvanlar, en az biri seçili kalır), "Mod" (sıradaki / harfe göre), "Dil" (Türkçe / İngilizce / ikisi). Yerel onay kutusu ve radyo düğmeleri, klavyeyle kullanılabilir, WCAG AA. Değişiklik hemen saklanır; "Oyuna dön" yeni ayarla devam eder.
- `App` ayarları açılışta okur (okunana dek varsayılan) ve `Game`'e prop olarak verir. Konu değişince oyun durumu sıfırlanır, önyükleme yeni konu için yapılır.
- Çoklu konu (D-024): `playlist(settings)` saf fonksiyonu seçili konuların öğelerini `TOPICS` sırasıyla art arda tek listeye dizer (her girdi konu + öğe); `press` bu listede döngüsel ilerler, böylece bir konu bitince sıradaki seçili konu başlar, sonda başa döner. Ayar değişince sıra baştan.
- Metinler `src/i18n/tr.ts` ve `en.ts`.
- IndexedDB yoksa ya da hata verirse: ayar o oturumda bellekte kalır, ebeveyn ekranında tek satır not.

## Kabul ölçütleri
- Ayar değiştir → yenile → ayar korunur (e2e, gerçek tarayıcıda).
- Ağ isteği yok; kişisel veri yok (F2'de ad bile tutulmaz).
- `bash scripts/check.sh` ve CI yeşil.

## Testler (risk: high — önce test)
- Birim: `normalizeSettings` (boş, bozuk, eksik alan, fazladan alan, sınır dışı `cooldownMs`, bilinmeyen konu/mod/dil, yinelenen konu).
- Birim: `playlist` (tek konu, iki konu `TOPICS` sırasıyla, konu sınırında geçiş ve sondan başa dönüş `press` ile).
- Birim: depolama sarmalayıcının saf kısımları (varsayılan profil kurma kararı) sahte depo ile; yeni dev bağımlılığı eklenmez.
- E2E: ebeveyn ekranında üç ayar klavyeyle değişir; yenileme sonrası korunur; konu "renkler" seçilince ilk öğe renk konusundan gelir; iki konu seçiliyken birincinin son öğesinden sonra ikincinin ilk öğesi gelir.

## Dur ve sor
- IndexedDB şeması data-model'dan sapmak zorunda kalırsa.
- Ebeveyn ekranına bu üç ayar dışında bir şey eklemek gerekirse (F4 kapsamı).

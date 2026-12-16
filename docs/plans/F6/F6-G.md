# F6-G — Kurulumsuz başlat ekranı, "Nasıl oynanır", tek sayfa ayarlar

## Ne ve neden
Serkan öğrenme modunu denemek için çok fazla gereksiz adımdan geçti. Kurulum sihirbazı kalkar; tek başlat ekranı ve tek sayfa ayarlar gelir (D-040; D-028/D-029'un kurulum kısmının yerine).

## Kapsam
- Başlat ekranı, kaydırmasız (375×667 ve 1280×800): üstte var olan yuvarlak oynat düğmesi, yanında/altında "Oyuna başla" yazısı (tek düğme, ≥ 96 px); altında "Ayarlar" ve "Nasıl oynanır" (≥ 64 px yükseklik); en altta tek satır çıkış ipucu (D-020).
- "Nasıl oynanır" (`HowTo`, ebeveyn için, tek sayfa, kaydırmasız hedef): oynama (her tuş/dokunuş bir öğe), modlar bir cümle, çıkış (sağ üst köşe 3 sn + soru), ayarlar. İlk "Oyuna başla"da kendiliğinden açılır, "Atla" ve "Başla" düğmeleri oyunu başlatır (tam ekran + ses açma aynı basışta). Başlat ekranından açılınca "Kapat" geri döner.
- Bayrak: `app.howToSeen` (ilk oyun başlayınca yazılır). `setupDone` yalnız ayarlar kilidi için okunur (aşağıda); kayıtta kalır. IndexedDB sürümü değişmez.
- Ayarlar kilidi: `howToSeen` yokken başlat ekranındaki "Ayarlar" kilit sorusu olmadan açılır; sonra hep kilitli. Eski kurulumu bitirmiş cihaz (`setupDone: true`) kilit için oynanmış sayılır: kayıtlı ad sesi kilitsiz silinemesin (inceleme bulgusu). Oyun içi köşe kilidi değişmez.
- Ayarlar tek sayfa (`ParentHome`), sıra: Mod (Sıradaki / Harfe göre / Öğrenme) → serbest modda Konular, Sıra (≥ 2 konu), Dil; öğrenmede Öğrenme konusu (tek seçim, şimdilik yalnız Renkler), Alt konu (Karışık + 8 renk), Yaş (2), Bitince → Çocuğun adı → Lisanslar → "Bitti".
- `learn.topic` (D-040): öğrenme konusu serbest modun konularından bağımsız; varsayılan ve tek geçerli değer şimdilik `colors`. "Öğrenme"yi seçmek başka hiçbir seçim istemez; "Bitti" ile oynanabilir. D-033'teki "renk seçili değilse kapalı" ve `next`'e normalleşme kalkar.
- `Setup.tsx`, kurulum metinleri ve testleri silinir; e2e yardımcısı `passSetup` yerine ayarları açıp seçen yardımcı.
- `docs/data-model.md`: `howToSeen`, `learn.topic`, `setupDone` notu.

## Kabul ölçütleri
- README çıkış ölçütü 5. Çocuk ekranı kuralları ve WCAG AA korunur; ağ isteği yok.

## Testler (risk: high, önce test)
- Birim: `normalizeSettings` `learn.topic` eksik/bilinmeyen → `colors`; mod `learn` serbest konulardan bağımsız korunur; depolama `howToSeen` yok → false, yazılınca kalır, eski `app` kaydı korunur.
- E2E: yeni cihaz → başlat ekranı (kurulum yok, kaydırma yok iki boyutta) → Oyuna başla → Nasıl oynanır → Atla → oyun; yenile → Oyuna başla doğrudan oyun; ilk oyundan önce Ayarlar kilitsiz, sonra kilit sorusu; Ayarlar → Öğrenme → Bitti → Oyuna başla → ilk adım öğrenme girişi. Var olan e2e'ler yeni yardımcıyla geçer.

## Dur ve sor
- Başlat ekranı 375×667'de kaydırmasız sığmıyorsa (çıkış ipucu "Nasıl oynanır"a taşınabilir mi: D-020 Serkan kararı).
- Ayar sayfası tek ekranda çok uzarsa (bölümleme/akordeon).

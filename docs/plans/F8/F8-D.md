# F8-D — İsteğe bağlı hareket adımları

## Ne ve neden
D-048: arada çocuk bedeniyle katılsın (zıpla, çömel, kolları yukarı/aşağı); istemezse hiçbir şey kaybetmesin.

## Kapsam
- Hareketler konudan bağımsız tek içerik dosyasında: zıpla, çömel, kolları kaldır, kolları indir. Her birinde istek satırı ve sıcak kapanış satırı. Görsel tanıdık hayvanlardan (kanguru zıplar, kaplumbağa çömelir) ve ok çizimi.
- Tuş: zıpla ve kaldır → yukarı ok; çömel ve indir → aşağı ok. Dokunmatikte tek büyük ok düğmesi (≥ 120 px).
- Taslak metin (Serkan PR'da onaylar): "Hadi kanguru gibi zıpla! Sonra yukarı ok tuşuna bas." · "Hop! Ne güzel zıpladın." Dokunmatik için ayrı kısa yönerge ("Sonra oka dokun.").
- Yer ve sıklık (D-053): alt konu özetinden sonra bir hareket; karışık sırada her turun sonunda bir tane; hareketler sırayla döner, rastgelelik yok.
- Doğru tuşta görsel bir kez yavaşça yükselir ya da alçalır (≥ 400 ms), kapanış satırı çalar.
- Yapılmazsa: ses bittikten 15 sn sonra ya da 3 başka basışta, yorum yapılmadan sıradaki adıma **kendiliğinden** geçilir. Kendiliğinden ilerleme yalnız burada; bir adımdan fazla ilerlemez.
- Ayar: öğrenme alanında "Hareket adımları" kutusu; `learn.moves` boolean, eksik/bozuk değer varsayılana (açık, D-053) döner. Kapalıyken adım, görsel ve ses önyüklemesi yok.

## Sözleşmeler
- Ses yolu `assets/audio/tr/learn/moves/<satır>.mp3`; her konu ve yaşta aynı dosyalar.
- `docs/data-model.md`'ye `learn.moves` eklenir; D-036 istisnası D-048'de kayıtlı.

## Kabul ölçütleri
1. Açıkken özet sonrası hareket gelir; yukarı ok kapanış satırını söyler; sonraki basış akışı sürdürür.
2. 15 sn hareketsizlik ya da 3 başka tuş → sıradaki adım; olumsuz söz, ses, görüntü yok.
3. Kapalıyken adım sırası bugünküyle birebir aynı.
4. Kilit/ebeveyn ekranı açıkken süre işlemez, kendiliğinden ilerleme olmaz.
5. "Oyun bitsin"de son hareketten sonra kapanış söylenir.

## Testler (risk: high, önce test)
- Birim: sıraya ekleme (alt konu, karışık, `next`/`stop`, kapalı), süre ve basış eşikleri, tek adım ilerleme, ayar normalleştirme, önyükleme.
- Birim (yürütücü): ara verme sırasında süre durur.
- E2E: tuşla tamamlama; 15 sn bekleme (`page.clock`); ayarı kapatma; telefonda ok düğmesi.

## Dur ve sor
- Hareketin varsayılan sıklığını artıran ya da sesi/animasyonu hızlandıran her değişiklik.
- ~9 çağrı; 15'i aşacaksa.

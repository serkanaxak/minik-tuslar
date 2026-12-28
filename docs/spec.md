# Minik Tuşlar — Spec

## Problem
2 yaşındaki çocuklar ebeveyn bilgisayarda çalışırken klavye ve mouse ile oynamak istiyor. Var olan "tuşa bas, ses çıksın" siteleri hızlı, parlak ve uyarıcı; öğretici bir yapıları yok. Ayrıca çocuk rastgele basarken pencereyi kapatabiliyor ya da ayarlara girebiliyor.

Minik Tuşlar sakin, yaşa uygun ve seçilen konuya göre kelime öğreten bir tarayıcı oyunu. Mac, Windows ve telefonda (dokunmatik) çalışır, uygulama gibi yüklenir (PWA) ve internetsiz açılır.

## Kullanıcılar
- **Çocuk (oyuncu):** 2 yaş civarı. Okuma bilmez, tuşa rastgele basar, dokunur. Tek görevi basmak, bakmak ve dinlemek.
- **Ebeveyn (yönetici):** Profili, konuları, modu ve süreyi ayarlar. Ebeveyn kilidinin arkasındaki ekranları yalnızca o kullanır.
- Önce bizim aile, sonra herkese ücretsiz. Repo public (açık kaynak).

## Kapsam (ilk yayın = aşağıdakilerin hepsi; fazlara bölünerek yapılır)

### Oyun modları
1. **Serbest mod, "sıradaki":** Hangi tuşa basılırsa basılsın seçili konudaki sıradaki öğe gelir: görsel, kelime sesi (TR/EN), varsa doğal ses (möö, korna).
2. **Serbest mod, "harfe göre":** Basılan harf o harfle başlayan bir öğeyi getirir (İ → İnek). Rakam tuşları sayılar konusunu tetikler. Karşılığı olmayan tuş "sıradaki" gibi davranır.
3. **Bölüm modu:** Her bölümde yalnızca birkaç tuş aktiftir. Ekranın altında sade bir klavye çizimi vardır ve aktif tuş orada yumuşakça parlar. Mobilde aktif alanlar büyük dokunma daireleri olur. Bölümü geçince sıradaki açılır.
   - Hazır müfredat (varsayılan): B1 Boşluk → B2 Boşluk+Enter → B3 ok tuşları (karakter sağa sola yürür) → B4 rakamlar 1-3 → B5 öğenin baş harfi. Bölümler seçili konuyla iç içedir.
   - Ebeveynin kurduğu özel bölüm: ad, konu, aktif tuşlar (en çok 4) ve geçmek için gereken doğru basış sayısını (1-20) o seçer. En az bir özel bölüm varsa yalnız onlar oynanır, hazır beş bölüm atlanır (D-074).
   - Aynı anda yalnız parlayan tek tuş geçerlidir. Oyun kaldığı bölümden sürer; ayarlardan baştan başlatılır (D-072).
   - Yanlış tuş: olumsuz geri bildirim yoktur, rehber karakter doğru tuşa bakar; 5 yanlıştan sonra öğe yine gelir ama sayılmaz (D-072). Rehber varsayılan ayıdır, ebeveyn hazır görsellerden seçebilir (D-073). İsteğe bağlı nötr "pıt" sesi açılabilir.
   - Bölüm sonu: sakin bir kutlama (karakter alkışlar, tek yıldız), yanıp sönme yok.
4. **Öğrenme modu (D-031):** Anlatıcı ses seçilen konuyu tuşa basıldıkça, her basışta bir adım anlatır. Alt konu (örn. renk → sarı, ya da karışık) ve yaş seviyesi ayarlardan seçilir; seçilmeden de varsayılanlarla oynanır.
   - Karışık sırada alt konu adı söylenmez; grup tanıtımında gruptaki öğeler bir arada görünür (D-047). Masaüstünde imleç kilidi ayarı varsayılan açıktır.
   - Fareyle seçim ekranında büyük, sakin bir imleç görünür (2 yaş 10×, 3 yaş 6×, 4 yaş ve üstü 3×) ve cevap şekilleri büyüktür; amaç kolay seçim ve fare öğrenmek (D-049).
   - F8 (D-048): cevap yolu anlatılır (şekil, tuş, klavyenin sol/sağ yarısı); 3 yaşta harf bulma soruları ve birkaç harflik harf konusu, çocuğun adının ilk harfi de eklenir (D-066; 29 harfin tamamı 5 yaş seviyesi, sonra; D-053); isteğe bağlı, atlanabilir hareket adımları; her bölümün hareketi o bölümün bir öğesiyledir (D-064).
   - Bölüm bir girişle başlar ("Şimdi renkleri öğrenmeye başlıyoruz"). 2 yaş örneği: "Bu sarı." "Bu muz." "Muz sarı. Muzu çok severiz, değil mi?"
   - Alt konu başına, çocukların tanıdığı en az 5 gerçek hayat örneği (eşya, nesne) verilir.
   - Alt konu seçilmezse konunun alt konuları karışık anlatılır.
   - Alt konu bitince bölüm biter; varsayılan olarak sıradaki alt konuya geçilir. Ayardan "bitince oyun bitsin" seçilebilir.
   - Cümleler çeşitlidir; her örnek nesneye özgü bir soru ya da pekiştirmeyle biter, aynı kalıp ("Anlaştık mı?") tekrarlanmaz (D-035).
   - Anlatıcı çocuğa adıyla seslenir. Ad kişisel veridir: yalnız cihazda tutulur, içerikte yer tutucudur; ad sesi ebeveyn ekranından içe aktarılır ya da ebeveyn sesiyle kaydedilir; yoksa cümle adsız söylenir (D-036, D-037).
   - Alt konu başına bir evet/hayır sorusu sorulur. Bir soruda iki cevap aynı yolla verilir: ekrandaki iki şekil (biçim ve renk farklı) ya da iki tuş; yol sorudan soruya değişir, dokunmatikte hep şekil (D-037). İki cevap da sıcak, olumlu karşılık alır; cevap verilmezse akış nazikçe sürer.
5. Serbest modlarda (1, 2) çocuğun ad sesi varsa her 5. öğede anlatıcı "Ad, bak!" der; ad sesi yoksa hiçbir şey değişmez (D-041).
6. Tuşların işlevi konuya göre değişir. Örneğin renklerde ekran yumuşakça o renge döner, sayılarda rakam kadar nesne birer birer belirir ve yalnız o sayı söylenir (D-030), hayvan ve taşıtlarda ok tuşları karakteri yürütür.
7. **Hayat Bilgisi modu (D-076):** Ayıcık'ın mini hikâyeleriyle güzel alışkanlıkları sevdirir; ilk seviye 2 yaş, Türkçe.
   - Üç basamaklı ağaç: ana konu → alt dal → konu başlığı (ör. Yemek → Çiğnemek → Isır, çiğne, yut). Oynanan bölüm konu başlığıdır; ağaç zamanla büyür, hazır olmayan başlık görünmez.
   - İlk ana konular: Yemek, Uyku, Oyun oynama, Temizlik. İlk partide her birinden 1 deneme bölümü.
   - Alışkanlığı Ayıcık yapar, her basış hikâyeyi bir adım ilerletir; bölümde bir evet/hayır sorusu ve isteğe bağlı bir hareket olur. Kahraman ayarlardaki rehberden bağımsız, hep Ayıcık'tır.
   - Zorlama, korkutma, ayıplama ve yemeği ödül ya da ceza yapma yoktur; "istemiyorum" da sıcak karşılanır. 4 yaş altında boğulma riski olan yiyecekler (bütün üzüm, kuruyemiş, patlamış mısır, sert şeker, çiğ havuç gibi sert parçalar) yenirken gösterilmez.

### Konular (ilk yayın)
- Hayvanlar (~20) ve sesleri · Renkler (~8) · Taşıtlar (~12) ve sesleri · Sayılar 1-10.
- Her öğe: görsel, TR kelime, EN kelime, varsa doğal ses.

### Sakinlik kuralları (değiştirilemez çekirdek)
- Bir öğe sesiyle birlikte ~2 sn ekranda kalır. Bu sürede basılan tuşlar yalnızca küçük, sessiz bir baloncuk yapar (varsayılan). Seçenek: "her tuş yeni öğe" ve 0-3 sn bekleme ayarı.
- Yanıp sönme yok (saniyede 3'ten fazla parlaklık değişimi yasak), sert renk geçişi yok. Pastel arka plan ve tek seferde tek ana öğe.
- Ses seviyesine üst sınır var, ani yüksek ses yok.
- Oturum süresi varsayılan 10 dk. Ebeveyn değiştirebilir ya da kapatabilir. Süre dolunca karakter esneyip uyur, ekran yavaşça kararır.

### Ses
- Varsayılan: önceden üretilmiş TR ve EN kelime sesleri, repoda dosya olarak tutulur.
- Seçenekler: tarayıcının hazır sesi (TTS) ve ebeveynin kendi sesini kaydetmesi (cihazda saklanır).
- Doğal sesler (hayvan, taşıt): açık lisanslı kaynaklardan (CC0 ya da CC-BY) alınır. Bulunamazsa geliştirme sırasında Gemini ile üretilir.
- Dil: ayarlardan TR, EN ya da ikisi birden (önce TR, ardından EN).

### Kişiselleştirme ve profiller
- Birden fazla çocuk profili olabilir. Profilde ad, favori renk, eşlik eden karakter (ayıcık, kedi…), ayarlar ve bölüm ilerlemesi tutulur.
- Çocuğun ad sesi: ebeveyn içe aktarır ya da kendi sesiyle kaydeder (D-037). İleride: yaygın Türkçe adlardan hazır ad paketi, bütünüyle indirilir, seçilen ad cihazdan çıkmaz (D-042, ertelendi).
- Varsayılan "favori renk + karakter" seçimidir. İsteğe bağlı cinsiyet seçeneği yalnızca hitabı ve karakteri etkiler ya da (ayrı bir seçenekle) konu önerilerini değiştirir.

### İlk açılış ve ayarlar
- Kurulum sihirbazı yoktur (D-040). Başlat ekranı tek ve kaydırmasızdır: en üstte tek satır küçük logo (gülen tuş ve "Minik Tuşlar", D-075), altında büyük yuvarlak oynat düğmesi ve "Oyuna başla", altında "Ayarlar" ve "Nasıl oynanır".
- İlk "Oyuna başla"da "Nasıl oynanır" kendiliğinden açılır ("Atla" ile geçilir); sonraki açılışlarda oyun doğrudan başlar.
- Ayarlar tek sayfadır; mod en üsttedir ve öğrenme modu ek seçim istemeden makul varsayılanlarla oynanır. İlk oyundan önce ayarlar kilitsiz açılır, sonra kilit sorusunun arkasındadır; eski kurulumu tamamlamış cihazda hep kilitlidir.
- Birden çok konu seçilirse varsayılan olarak karışık sırayla gelir; ayardan konu konu seçilebilir.

### Ebeveyn kilidi
- Varsayılan: sağ üst köşeye 3 sn basılı tutunca basit bir toplama sorusu çıkar ("7+5=?"). Doğru cevapla ebeveyn ekranı açılır.
- Ebeveyne hatırlatma: başlat ekranında her seferinde tek satır çıkış ipucu; oyun sırasında sağ üst köşede çok soluk, hareketsiz küçük bir işaret (çocuğun ilgisini çekmeyecek kadar).
- İsteğe bağlı: gizli tuş kombinasyonu (yalnızca masaüstü).
- Oyun tam ekranda açılır. Tarayıcının izin verdiği tuşlar (Esc, F5, Backspace ile geri gitme, sağ tık, Tab) engellenir.

## MVP'de YOK
- Listede olmayan ad için talep toplama, yönetim ekranı, ücret (D-048).
- Hesap, giriş, sunucu, bulut senkronizasyonu.
- Reklam ve ödeme (belki ileride, yalnızca ebeveyn ekranında).
- Analitik ya da takip kodu.
- Cmd+Q, Cmd+Tab, Alt+F4, Windows tuşu gibi işletim sistemi kısayollarını engellemek. Tarayıcı buna izin vermiyor, ebeveyne bir uyarı gösterilecek.
- Telif hakkı olan karakterler ve görseller.
- TR ve EN dışındaki diller, 4 konu dışındaki konular (istisnalar: öğrenme modunda Harfler, D-048; Hayat Bilgisi modu, D-076).
- Mağaza uygulaması (App Store, Play Store).

## Kurallar
- Kişisel veri cihazdan çıkmaz. Profil adı ve ses kaydı yalnızca tarayıcının yerel depolamasında (IndexedDB) tutulur.
- Her görsel ve ses dosyasının lisansı `assets/LICENSES.md` dosyasında kaynağıyla birlikte listelenir. Lisansı belirsiz dosya repoya giremez.
- API anahtarları (Gemini) yalnızca geliştirme sırasında çalışan betiklerde kullanılır, hiçbir zaman tarayıcıya ya da repoya girmez.
- Arayüz metinleri TR ve EN sözlük dosyalarında tutulur.
- Erişilebilirlik: ebeveyn ekranları klavyeyle kullanılabilir ve kontrast WCAG AA düzeyindedir.

## Başarı ölçütleri (ilk yayın)
- Çocuk 4 konuyu Mac, Windows ve telefonda sorunsuz oynuyor, oyundan kazara çıkamıyor ve ebeveyn ekranına giremiyor.
- 2 hafta içinde en az 10 kelimeyi tanıyor (ebeveyn gözlemi, analitik yok).
- Çevrimdışı açılıyor, ana ekrana eklenebiliyor.
- Basılan tuşa 100 ms içinde tepki veriyor.

## Varsayımlar
- Varsayım: Tüm veri cihazda tutulur, sunucu yok. Cihaz değiştirilince profil yeniden kurulur.
- Varsayım: Görseller Microsoft Fluent Emoji (MIT) setinden gelir, eksik kalan için OpenMoji (CC-BY-SA) kullanılır.
- Varsayım: Kelime sesleri Gemini TTS ile bir kez üretilir. Kalitesi yetersiz kalırsa başka bir TTS ya da ebeveyn kaydına geçilir.
- Varsayım: Yayın Cloudflare Pages'te yapılır, alan adı şimdilik `*.pages.dev`.
- Varsayım: Proje adı "Minik Tuşlar" (repo `minik-tuslar`).

# Yürürlükteki kararlar
<!-- Karar başına ≤5 satır. Toplam ≤150 satır; faz kapanışında eskiler docs/archive/'e taşınır.
     Değiştirmek için yeni karar ekle, eskisine "Yerini aldı: D-xxx" yaz. Serkan'ın kararları "Karar (Serkan):". -->

## Arşivdeki yürürlükteki kararlar (tam metin: docs/archive/decisions-F2.md)
- D-005 sakinlik: ~2 sn bekleme, sessiz baloncuk, olumsuz geri bildirim yok. D-015: ses biçimi ve ses tavanı.
- D-006/D-018 varlıklar: açık lisans; kendi ürettiğimiz ses "all rights reserved". D-013: kod MIT.
- D-009/D-011/D-012 altyapı: Cloudflare Pages Git yayını, CSP ile dış ağ isteği yok. D-010: yeşil PR'ı Claude birleştirir.
- D-014 varlık yolları ve önbellek. D-016/D-019/D-020 ses hattı, görsel stil, Türkçe telaffuz. D-017 kazara çıkış koruması.
- D-007 profil ve kilit, D-008 MVP genişliği.

### D-021 — Ses dizisi ve öğenin kalma süresi (2026-12-12)
**Karar:** Bir öğede ses dizisi TR → EN (dil "ikisi") → doğal ses, parçalar arası ~300 ms; sayıda sayma da diziye girer. Öğe `max(cooldownMs, dizi bitişi)` kadar kalır, bu sürede basış baloncuktur; yalnız `everyKeyNew` diziyi keser. Süre bilinmiyorsa `cooldownMs` geçerli. Kural `src/domain/`'de saf.
**Gerekçe:** Spec "öğe sesiyle birlikte kalır"; çocuk basarken EN ya da doğal sesin hep kesilmesi öğretmeyi bozar. Varsayılanı yavaşlatır, hızlandırmaz (kural 1).

### D-022 — Doğal ses yolu ve biçimi (2026-12-12)
**Karar:** Doğal ses `public/assets/sfx/<topic>/<id>.mp3`; içerikte `sound` bu yolu taşır (testle doğrulanır). MP3 mono, ≤ 3 sn, fade-in/out, D-015 loudness ve tavan. `LICENSES.md` satırı kaynak sayfa, yazar, lisans ve "kırpıldı, normalize edildi" notunu taşır; CC-BY/SA atıfları ebeveyn ekranında da görünür.

### D-023 — Harf eşleme kuralı (2026-12-12)
**Karar:** Basılan karakter dil "tr"/"ikisi"nde `toLocaleUpperCase('tr')` ile `letterTr`'ye, "en"de `toLocaleUpperCase('en')` ile `letterEn`'e eşlenir (Türkçe klavyede `ı`→I, `i`→İ). Aynı harfte birden çok öğe sırayla döner. Çoklu konuda bütün seçili konularda `TOPICS` sırasıyla aranır. Rakam 1-9 ve 0 (=10) sayılar konusunu, konu seçili olmasa da tetikler. Eşleşmeyen tuş ve dokunuş "sıradaki" gibi davranır; bekleme kuralı aynı.

### D-024 — F2 ayarları ve çoklu konu (2026-12-12)
**Karar (Serkan):** Konu, mod ve dil ebeveyn ekranında seçilir, IndexedDB'de tek profilde kalıcıdır (F4 genişletir). Varsayılan tek konu; ebeveyn birden çok konu seçerse konu konu art arda gelir (karışık değil): bir konunun bütün öğeleri bitince sıradaki seçili konu (`TOPICS` sırası), sonda başa döner. Harf modunda eşleşme bütün seçili konularda aranır (D-023).
**Yerini aldı: D-028** (yalnız çoklu konu sırası; kalanı geçerli).

### D-025 — Renk ve sayı görünümü (2026-12-12)
**Karar (Serkan):** Renk bir gelişinde bizim çizdiğimiz yumuşak daire (MIT), sonrakinde o renkte Fluent nesnesi: kırmızı Red apple, turuncu Tangerine, sarı Banana, yeşil Frog, mavi Whale, mor Grapes, pembe Cherry blossom, kahverengi Teddy bear. Ekranda hep tek ana öğe; iki durumda da ekran o rengin açık tonuna döner. Sayı: Fluent keycap rakamı, sayarken birer birer beliren yuvarlaklar.

### D-026 — Doğal ses kaynağı ve Gemini çağrı sınırı (2026-12-12)
**Karar (Serkan):** Doğal sesler Wikimedia Commons'tan CC0/CC-BY/CC-BY-SA; bulunamayana Gemini TTS ile anne sesiyle yansıma ("möö", lisansı D-018). F2 üretim sınırı 120 çağrı; önce EN örneği ("cow") dinlenir, onaydan sonra tek seferde üretilir.

### D-027 — Gemini yedek anahtarı (2026-12-12)
**Karar (Serkan):** `scripts/audio/` isteğe bağlı `GEMINI_API_KEY_FALLBACK` okur; ana anahtarın günlük kotası dolunca (429) aynı öğeden yedekle sürer. Dakika sınırında geçiş yok. D-026'daki 120 çağrı sınırı iki anahtarın toplamıdır. Yedek ayrı bir Google Cloud projesinden olmalı (kota proje başına).
**Gerekçe:** Tier 1 günlük 100 istek sınırı F2 üretimini bir gün bekletti.

### D-028 — İlk açılış kurulumu ve karışık sıra (2026-12-13)
**Karar (Serkan):** Cihazdaki ilk açılışta adım adım kurulum (konu → mod → dil → oyna); bir kez bitince saklanır, kendiliğinden bir daha çıkmaz. Sonraki açılışlarda büyük oyna düğmesi ve küçük ayarlar düğmesi. Çoklu konuda varsayılan sıra karışık (her yeni öğede konu değişir); ayardan "konu konu" seçilebilir. D-024'teki "karışık değil" kuralının yerine geçer.
**Yerini aldı: D-040** (yalnız ilk açılış kurulumu ve başlat ekranı; karışık sıra geçerli).

### D-029 — F2-F ayrıntıları: karışık sıra, kurulum bayrağı, ayarlar kilidi (2026-12-13)
**Karar:** `ProfileSettings.order: "mixed" | "byTopic"`, varsayılan `mixed`. Karışık sıra rastgele değil: konular `TOPICS` sırasıyla dönüşümlü, kısa konu kendi içinde başa sarar (art arda iki öğe hiç aynı konudan değil); harf modu tekrarsız listeyle çalışır. Kurulum bayrağı cihaz düzeyinde `app.setupDone`; bayrağı olmayan mevcut cihazlar kurulumu bir kez görür. İlk kurulum kilitsiz; başlat ekranındaki ayarlar düğmesi mevcut kilit sorusunun arkasında.
**Gerekçe:** Öngörülebilir ve testli sıra; data-model "kilit açılmadan profil yazma ekranı açılmaz" kuralı. Ayarlar kilidi varsayımdır; Serkan F2-S1'de kilitsiz isterse yeni karar yazılır.
**Yerini aldı: D-040** (kurulum bayrağı ve ilk kurulum kilidi; sıra kuralı geçerli).

### D-030 — Sayıda yalnız sayının adı (2026-12-13)
**Karar (Serkan):** Sayı öğesinde birden başlayarak sayılmaz; yalnız o sayı söylenir. D-021'deki "sayma da diziye girer" kuralının yerine geçer. Yuvarlaklar birer birer belirmeye devam eder.

### D-031 — Öğrenme modu (2026-12-13)
**Karar (Serkan):** Yeni mod, F2'den hemen sonra, bölüm modundan (F3) önce. İlk sürüm: renkler, Türkçe, yalnız 2 yaş (yapı yaş seçimine hazır). Anlatım her basışta bir adım ilerler; anlatıcı konuşurken basış yalnız baloncuk.

### D-032 — Öğrenme içeriği modeli ve yolları (2026-12-13)
**Karar:** Anlatım `content/learn-<topic>.json`'da: seviye (`age`, `lang`), `intro`, isteğe bağlı `outro`, alt konular (`id` = konudaki öğe id'si). Alt konu adımları sırayla `{ id, kind: color|name|fact, text, image }`; bir örnek = aynı görselli `name` + `fact`. Adım id'si seviye içinde benzersiz, ASCII. Ses yolu sözleşmeyle (içerikte yok): `assets/audio/<lang>/learn/<topic>/age<age>/<stepId>.mp3`; örnek görseli `assets/img/learn/<id>.svg` ya da var olan konu görseli. Cümle sesi ≤ 5 sn (D-039: 6 sn, özet 10,5 sn), D-015 loudness ve tavan.
**Gerekçe:** Metin içerikte (kural 6), yol D-014 gibi sözleşmeyle; yeni yaş/dil = yeni seviye.

### D-033 — Öğrenme ayarları ve kurulumdaki yeri (2026-12-13)
**Karar:** `GameMode` + `"learn"`; `ProfileSettings.learn: { subtopic: string | null, age, onEnd: "next" | "stop" }`, varsayılan `{ null, 2, "next" }`. Öğrenme konusu seçili konulardan anlatımı olan ilki (`TOPICS` sırası); yoksa mod seçeneği kapalı, saklı `learn` `next`'e normalleşir. Kurulum D-028 sırasını korur: konu → mod → (öğrenme) alt konu + yaş → oyna; serbest modda dil. Öğrenmede dil ayarı (ilk sürüm TR) ve `everyKeyNew` uygulanmaz; ilerleme saklanmaz (F4).
**Gerekçe:** Spec "konudan sonra alt konu ve yaş"; tek doğruluk kaynağı seçili konular; anlatıcı kesilmez (D-031).
**Yerini aldı: D-040** (öğrenme konusunun seçimi ve kurulumdaki yeri; `learn` alanları ve kalan kurallar geçerli).

### D-034 — F6 cevapları: ses sınırı, karışık sıra, bitiş (2026-12-14)
**Karar (Serkan):** Gemini sınırı 120 çağrı (iki anahtar toplamı); önce giriş + sarı üretilir, dinlenir. Alt konu seçilmezse örnekler iç içe: tek bölüm, tur k'de içerik sırasıyla her renkten k. örnek (örneği kalmayan renk atlanır, rastgelelik yok); rengin `color` adımı ilk örneğinden önce bir kez; `next` bölümü giriş olmadan baştan başlatır. "Oyun bitsin": "Bugünlük bu kadar.", ekran yavaşça kararır, basış yalnız baloncuk, ebeveyn köşeden çıkar.
**Gerekçe:** Serkan karışıkta renklerin iç içe gelmesini istedi; tur kuralı saf ve testli (D-029 gibi).

### D-035 — Öğrenme anlatımı: çeşitlilik, adla hitap, evet/hayır sorusu (2026-12-14)
**Karar (Serkan):** Örnekler hep "Anlaştık mı?" ile bitmez; nesneye özgü soru ya da pekiştirmeyle çeşitlenir. Anlatıcı çocuğa adıyla seslenir; şimdilik tek ad, sonra ebeveyn ayarlardan girer. Ara ara "evet diyorsan şuna bas, hayır diyorsan şuna dokun" türü etkileşim olur.
**Gerekçe:** Tek kalıp robotik; ad ve soru çocuğu anlatıma katar.

### D-036 — Ad yer tutucusu ve soru adımı kuralları (2026-12-14)
**Karar:** Çocuğun adı repoya, PR/commit metnine ve Gemini'ye girmez; içerikte yalnız satır başında `"{ad}, "`. Ad ayrı ses parçası olarak cümleden önce çalar; ad sesi yoksa satır adsız çalar; sesler adsız metinden üretilir. Soru adımı: ses bitene kadar basış baloncuk; evet ve hayır ikisi de olumlu cevap satırı; başka basış baloncuk + tek yumuşak parlama; 3 başka basış ya da 15 sn → "Hadi devam edelim.", kendiliğinden ilerleme yok. Hedefler ≥ 120 px. Ad sesinin kaynağı Serkan'a soruldu.
**Gerekçe:** Repo ve site herkese açık; kişisel veri cihazdan çıkmaz (dur-ve-sor). Kural 7: olumsuz geri bildirim yok.

### D-037 — Ad sesi kaynağı, cevap yolu, soru sıklığı (2026-12-14)
**Karar (Serkan):** Bizim çocuğun ad sesi Serkan'ın makinesinde Gemini ile üretilir (adın Google'a bir kez gitmesine onay verdi); ad ve dosya repoya, commit/PR metnine girmez, ses cihazda ebeveyn ekranından içe aktarılır. Başka ad için ebeveyn kendi sesiyle kaydeder. Bir soruda evet ve hayır aynı yolla: ya ekrandaki iki şekil (biçim ve renk farklı: yeşil yuvarlak, mavi kare) ya iki tuş (Boşluk, Enter); yol sorudan soruya değişir, dokunmatikte hep şekil. Renk başına 1 soru.
**Gerekçe:** Serkan'ın cevabı; "aynı anda değil" = tek soruda iki yol karışmaz. D-036'daki açık ad kaynağını tamamlar.

### D-038 — Anlatım tonu ve ses bütçesi onayı (2026-12-14)
**Karar (Serkan):** `docs/plans/F6/ornek-sari.md` örneğinin tonu onaylandı. F6-C Gemini çağrı sınırı 160 (iki anahtar toplamı); D-034'teki 120 sınırının yerine geçer.
**Gerekçe:** Cevap ve özet satırlarıyla satır sayısı 120'yi aştı (125).

### D-039 — Anlatım sesi süre ve boyut sınırları (2026-12-16)
**Karar (Serkan):** İlk parti (sarı) dinlendi; ton, hız ve aksan onaylandı. Cümle sesi ≤ 6 sn, özet ≤ 10,5 sn (D-032'deki 5 ve 7 sn'nin yerine). Dosya ≤ 60 KB, özet dosyası ≤ 90 KB. Öğrenme varlıklarının toplamı (ses + öğrenme görselleri) ≤ 4 MB (önceki 2,5 MB'ın yerine). Yeniden kodlama yok.
**Gerekçe:** Onaylanan tonda yönerge, "hayır" cevabı ve özet doğal olarak daha uzun; hızlandırmak ya da bit hızını düşürmek sesi bozardı.

### D-040 — Kurulumsuz başlat ekranı ve tek sayfa ayarlar (2026-12-16)
**Karar (Serkan):** Kurulum sihirbazı yok. Tek, kaydırmasız başlat ekranı: üstte yuvarlak oynat düğmesi ve "Oyuna başla", altında "Ayarlar" ve "Nasıl oynanır". İlk "Oyuna başla" "Nasıl oynanır"ı "Atla" ile gösterir, sonra doğrudan başlar (`app.howToSeen`). Ayarlar tek sayfa, mod en üstte; öğrenmeye ek seçim gerekmeden geçilir: `learn.topic` (varsayılan `colors`) serbest konulardan bağımsız. İlk oyundan önce ayarlar kilitsiz, sonra kilit sorusu (Serkan'a söylenen varsayım).
**Gerekçe:** F6-S1: öğrenme modunu denemek çok adım istedi. D-028/D-029 kurulum kısmının ve D-033 konu seçiminin yerine.

### D-041 — Serbest modlarda adla hitap (2026-12-16)
**Karar (Serkan):** Sıradaki ve harfe göre modda, ad sesi varsa gösterilen her 5. öğede dizi ad + "Bak!" (dil `en`: "Look!") ile başlar; görsel değişmez. Ad sesi yoksa hiçbir şey değişmez. "Bak!"/"Look!" `assets/audio/<lang>/common/look.mp3`, anlatıcı sesiyle (2 çağrı, D-038 bütçesi).
**Gerekçe:** Çocuğu oyuna adıyla katmak; seyrek ve deterministik olunca sakinlik korunur.

### D-042 — Ertelenenler: hazır ad paketi, diğer konularda öğrenme (2026-12-16)
**Karar (Serkan):** Hazır ad paketi seçildi ama üretimi ertelendi: yaygın Türkçe adlar anlatıcı sesiyle önceden üretilir, paket bütünüyle indirilir, seçilen ad cihazdan çıkmaz; listede olmayan ad için ebeveyn kaydı. Hayvanlar, taşıtlar ve sayılar için öğrenme modu F6-F..H'den sonra ayrı fazda (F7), metinleri Serkan onaylar.
**Gerekçe:** Önce cihaz denemesindeki hata ve akış sorunları.

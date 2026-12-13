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

### D-029 — F2-F ayrıntıları: karışık sıra, kurulum bayrağı, ayarlar kilidi (2026-12-13)
**Karar:** `ProfileSettings.order: "mixed" | "byTopic"`, varsayılan `mixed`. Karışık sıra rastgele değil: konular `TOPICS` sırasıyla dönüşümlü, kısa konu kendi içinde başa sarar (art arda iki öğe hiç aynı konudan değil); harf modu tekrarsız listeyle çalışır. Kurulum bayrağı cihaz düzeyinde `app.setupDone`; bayrağı olmayan mevcut cihazlar kurulumu bir kez görür. İlk kurulum kilitsiz; başlat ekranındaki ayarlar düğmesi mevcut kilit sorusunun arkasında.
**Gerekçe:** Öngörülebilir ve testli sıra; data-model "kilit açılmadan profil yazma ekranı açılmaz" kuralı. Ayarlar kilidi varsayımdır; Serkan F2-S1'de kilitsiz isterse yeni karar yazılır.

### D-030 — Sayıda yalnız sayının adı (2026-12-13)
**Karar (Serkan):** Sayı öğesinde birden başlayarak sayılmaz; yalnız o sayı söylenir. D-021'deki "sayma da diziye girer" kuralının yerine geçer. Yuvarlaklar birer birer belirmeye devam eder.

### D-031 — Öğrenme modu (2026-12-13)
**Karar (Serkan):** Yeni mod, F2'den hemen sonra, bölüm modundan (F3) önce. İlk sürüm: renkler, Türkçe, yalnız 2 yaş (yapı yaş seçimine hazır). Anlatım her basışta bir adım ilerler; anlatıcı konuşurken basış yalnız baloncuk.

### D-032 — Öğrenme içeriği modeli ve yolları (2026-12-13)
**Karar:** Anlatım `content/learn-<topic>.json`'da: seviye (`age`, `lang`), `intro`, isteğe bağlı `outro`, alt konular (`id` = konudaki öğe id'si). Alt konu adımları sırayla `{ id, kind: color|name|fact, text, image }`; bir örnek = aynı görselli `name` + `fact`. Adım id'si seviye içinde benzersiz, ASCII. Ses yolu sözleşmeyle (içerikte yok): `assets/audio/<lang>/learn/<topic>/age<age>/<stepId>.mp3`; örnek görseli `assets/img/learn/<id>.svg` ya da var olan konu görseli. Cümle sesi ≤ 5 sn, D-015 loudness ve tavan.
**Gerekçe:** Metin içerikte (kural 6), yol D-014 gibi sözleşmeyle; yeni yaş/dil = yeni seviye.

### D-033 — Öğrenme ayarları ve kurulumdaki yeri (2026-12-13)
**Karar:** `GameMode` + `"learn"`; `ProfileSettings.learn: { subtopic: string | null, age, onEnd: "next" | "stop" }`, varsayılan `{ null, 2, "next" }`. Öğrenme konusu seçili konulardan anlatımı olan ilki (`TOPICS` sırası); yoksa mod seçeneği kapalı, saklı `learn` `next`'e normalleşir. Kurulum D-028 sırasını korur: konu → mod → (öğrenme) alt konu + yaş → oyna; serbest modda dil. Öğrenmede dil ayarı (ilk sürüm TR) ve `everyKeyNew` uygulanmaz; ilerleme saklanmaz (F4).
**Gerekçe:** Spec "konudan sonra alt konu ve yaş"; tek doğruluk kaynağı seçili konular; anlatıcı kesilmez (D-031).

### D-034 — F6 cevapları: ses sınırı, karışık sıra, bitiş (2026-12-14)
**Karar (Serkan):** Gemini sınırı 120 çağrı (iki anahtar toplamı); önce giriş + sarı üretilir, dinlenir. Alt konu seçilmezse örnekler iç içe: tek bölüm, tur k'de içerik sırasıyla her renkten k. örnek (örneği kalmayan renk atlanır, rastgelelik yok); rengin `color` adımı ilk örneğinden önce bir kez; `next` bölümü giriş olmadan baştan başlatır. "Oyun bitsin": "Bugünlük bu kadar.", ekran yavaşça kararır, basış yalnız baloncuk, ebeveyn köşeden çıkar.
**Gerekçe:** Serkan karışıkta renklerin iç içe gelmesini istedi; tur kuralı saf ve testli (D-029 gibi).

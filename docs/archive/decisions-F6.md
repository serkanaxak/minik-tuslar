# Arşiv: D-021..D-030 (F6 kapanışında taşındı)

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


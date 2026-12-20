# Yürürlükteki kararlar
<!-- Karar başına ≤5 satır. Toplam ≤150 satır; faz kapanışında eskiler docs/archive/'e taşınır.
     Değiştirmek için yeni karar ekle, eskisine "Yerini aldı: D-xxx" yaz. Serkan'ın kararları "Karar (Serkan):". -->

## Arşivdeki yürürlükteki kararlar (tam metin: docs/archive/decisions-F2.md)
- D-005 sakinlik: ~2 sn bekleme, sessiz baloncuk, olumsuz geri bildirim yok. D-015: ses biçimi ve ses tavanı.
- D-006/D-018 varlıklar: açık lisans; kendi ürettiğimiz ses "all rights reserved". D-013: kod MIT.
- D-009/D-011/D-012 altyapı: Cloudflare Pages Git yayını, CSP ile dış ağ isteği yok. D-010: yeşil PR'ı Claude birleştirir.
- D-014 varlık yolları ve önbellek. D-016/D-019/D-020 ses hattı, görsel stil, Türkçe telaffuz. D-017 kazara çıkış koruması.
- D-007 profil ve kilit, D-008 MVP genişliği.
- F2 (tam metin: docs/archive/decisions-F6.md): D-021 ses dizisi ve öğe süresi. D-022 doğal ses yolu. D-023 harf eşleme. D-024/D-028/D-029 konu seçimi ve karışık sıra (kurulum kısmı D-040 ile kalktı). D-025 renk/sayı görünümü. D-026/D-027 doğal ses kaynağı, Gemini anahtarları. D-030 sayıda yalnız ad.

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
**Yerini aldı: D-045** (yalnız öğrenme toplamı 4 MB sınırı; süre ve dosya sınırları geçerli).
**Yerini aldı: D-046** (yalnız sayma cümlesi sınırı).

### D-040 — Kurulumsuz başlat ekranı ve tek sayfa ayarlar (2026-12-16)
**Karar (Serkan):** Kurulum sihirbazı yok. Tek, kaydırmasız başlat ekranı: üstte yuvarlak oynat düğmesi ve "Oyuna başla", altında "Ayarlar" ve "Nasıl oynanır". İlk "Oyuna başla" "Nasıl oynanır"ı "Atla" ile gösterir, sonra doğrudan başlar (`app.howToSeen`). Ayarlar tek sayfa, mod en üstte; öğrenmeye ek seçim gerekmeden geçilir: `learn.topic` (varsayılan `colors`) serbest konulardan bağımsız. İlk oyundan önce ayarlar kilitsiz, sonra kilit sorusu (Serkan'a söylenen varsayım).
**Gerekçe:** F6-S1: öğrenme modunu denemek çok adım istedi. D-028/D-029 kurulum kısmının ve D-033 konu seçiminin yerine.

### D-041 — Serbest modlarda adla hitap (2026-12-16)
**Karar (Serkan):** Sıradaki ve harfe göre modda, ad sesi varsa gösterilen her 5. öğede dizi ad + "Bak!" (dil `en`: "Look!") ile başlar; görsel değişmez. Ad sesi yoksa hiçbir şey değişmez. "Bak!"/"Look!" `assets/audio/<lang>/common/look.mp3`, anlatıcı sesiyle (2 çağrı, D-038 bütçesi).
**Gerekçe:** Çocuğu oyuna adıyla katmak; seyrek ve deterministik olunca sakinlik korunur.

### D-042 — Ertelenenler: hazır ad paketi, diğer konularda öğrenme (2026-12-16)
**Karar (Serkan):** Hazır ad paketi seçildi ama üretimi ertelendi: yaygın Türkçe adlar anlatıcı sesiyle önceden üretilir, paket bütünüyle indirilir, seçilen ad cihazdan çıkmaz; listede olmayan ad için ebeveyn kaydı. Hayvanlar, taşıtlar ve sayılar için öğrenme modu F6-F..H'den sonra ayrı fazda (F7), metinleri Serkan onaylar.
**Gerekçe:** Önce cihaz denemesindeki hata ve akış sorunları.

### D-043 — Hazır ad paketinin gizlilik biçimi (2026-12-17)
**Karar:** Ad listesi ve dizin (id → bayt aralığı, boyut, özet) uygulama paketinde; eşleşme cihazda. Paket tek sabit dosya (`assets/names/tr/names.bin`), yalnız ebeveyn "hazır sesi kullan" deyince tek istekle, Range olmadan bütünüyle indirilir; adres ve başlıklar addan bağımsız. Seçilen ses `recordings` `learn.name`'e yazılır, paket saklanmaz; service worker önbelleğine girmez.
**Gerekçe:** D-042 "seçilen ad cihazdan çıkmaz": sunucu hangi adın seçildiğini istekten çıkaramaz; herkese 1-2 MB önbellek yükü bindirilmez.

### D-044 — Öğrenme içerik modelinin genellenmesi (2026-12-17)
**Karar:** Alt konunun ilk adımı `kind: "subject"` (renkteki `color` yerine; adım id'leri ve ses yolları değişmez). Adımda isteğe bağlı `count` (görsel o kadar tekrar, sayılar) ve doğal ses işareti; alt konuda isteğe bağlı `label` (öğe olmayan grup alt konusu için). D-032'nin "alt konu id = öğe id'si" kuralı grup alt konularında `label` ile gevşer. Kurallar (D-034, D-036) konudan bağımsız kalır.
**Gerekçe:** Hayvan/taşıt grupları ve sayılar renk modeline sığmıyor; yeni konu yalnız içerik eklesin. Doğal ses ve `label` S6/S1 cevabına bağlı; "hayır" gelirse kaldırılır.

### D-045 — F7 cevapları (2026-12-17)
**Karar (Serkan):** Hayvan ve taşıtta alt konu = grup, her grupta ≥ 5 örnek (`label`, D-044). Sayılar 1–5. Öğrenme sesleri konu başına hepsi önbellekte; boyut sınırı içeriği kısıtlamaz: test sınırı konu başına (başlangıç 4 MB), gerekirse yükseltilir, içerik kısaltılmaz. Gemini: F7-D 240, ad paketi 230 çağrı. Ad listesi ~100 kız + 100 erkek taslak, Serkan onaylar. Öğrenmede doğal ses bilgi satırından sonra çalar. `docs/plans/F7/ornek.md` tonu onaylandı.
**Gerekçe:** Serkan: "önemli olan içerik". D-039'daki öğrenme toplamı 4 MB sınırının yerine konu başına sınır.

### D-046 — Sayma cümlelerinin ses sınırı (2026-12-18)
**Karar (Serkan):** Yalnız sayılar konusundaki sayma cümlelerinde süre ≤ 11 sn, dosya ≤ 90 KB. Üretilen sesler olduğu gibi kalır. Diğer satırlarda ve konularda D-039 sınırları geçerli. `one-recap.mp3` (11,25 sn) için süre ≤ 11,5 sn kabul.
**Gerekçe:** Tek tek sayılan cümleler onaylanan tonda doğal olarak uzun; metin kısaltılmaz, yeniden üretilmez.

### D-047 — F7 deneme geri bildirimi (2026-12-20)
**Karar (Serkan):** Karışık öğrenmede alt konu adı söylenmez (D-034'teki "alt konu adımı ilk örneğinden önce" kuralının yerine). Grup tanıtımında gruptaki öğeler bir arada görünür. Masaüstünde imleç kilidi ayarı vardır, varsayılan açık.
**Gerekçe:** Karışıkta grup adı kafa karıştırıyor; tek örnek görseli o öğe anlatılacakmış gibi duruyor; imleç oyundan çıkıyor.

### D-048 — F8 kapsamı; ad talebi ertelendi (2026-12-20)
**Karar (Serkan):** Cevabın nasıl verileceği anlatılır. 2 yaşta sol yarıdaki herhangi bir tuş evet, sağ yarıdaki hayır de bir cevap yoludur; üçgen gibi temel şekiller eklenir, ağırlık klavye tuşlarındadır. 3 yaşta harf sorular ve ayrı harf öğrenme konusu. Hareket adımları isteğe bağlıdır, yapılmasa da akış sürer (D-036'daki "kendiliğinden ilerleme yok" hareket adımlarında geçmez). Listede olmayan ad için talep toplama, yönetim ekranı ve ücret şimdilik yapılmaz.
**Gerekçe:** Serkan'ın deneme geri bildirimi. Ad talebi veri göndermeyi gerektirir (kural 2); sonra ayrıca ele alınır.

### D-049 — Büyük imleç, büyük şekiller, iş araçları (2026-12-20)
**Karar (Serkan):** Seçim ekranında fare imleci yaşa göre büyür (2 yaş 10×, 3 yaş 6×, 4+ 3×), cevap şekilleri büyütülür. Taşıtlara kepçe, vinç, beton mikseri, forklift, çöp arabası eklenir. Sıra: F7-J → F7-K → F7-L.
**Gerekçe:** Çocuk kolay seçebilsin ve fare kullanmayı öğrensin.

### D-050 — Büyük imlecin kapsamı (planlayıcı varsayımı, 2026-12-20)
**Karar:** Büyük imleç yalnız öğrenmedeki şekil sorusunda, masaüstünde fareyle çizilir; tuş sorusu klavyede kalır (D-037). Seçen yalnız okun ucudur. Ebeveyn ayarı yok; kat öğrenme yaşından gelir. Cevap şekilleri her cihazda ~2 kat.
**Gerekçe:** D-049'u koda oturtur; tek cevap yolu kuralı korunur, fare ucu öğrenilir. Serkan F7-S1'de görüp değiştirebilir.

### D-051 — Taşıt görselleri özgün çizim (2026-12-20)
**Karar (Serkan):** Fluent ve OpenMoji'de olmayan iş araçları (kepçe, vinç, beton mikseri, forklift, çöp arabası) için görseller özgün çizilir; Openclipart ya da başka kaynaktan indirme, kopya veya iz yok. Bu çizimler "Tüm hakları saklıdır" (D-018 görsellere de uzanır).
**Gerekçe:** Uygun lisanslı hazır görsel yok; tarz tutarlı kalır, lisans riski olmaz.

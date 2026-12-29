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
- F6 (tam metin: docs/archive/decisions-F7.md): D-031/D-032/D-034 öğrenme modu, içerik yolu, karışık sıra (alt konu adı kısmı D-047 ile değişti). D-033 `learn` ayarları (seçim ve kurulum kısmı D-040 ile kalktı).
- D-035/D-036/D-037 adla hitap, evet/hayır sorusu, ad yer tutucusu (çocuğun adı repoya, commit/PR metnine, içeriğe girmez), cevap yolu.
- D-038 anlatım tonu. D-039 cümle ≤ 6 sn, özet ≤ 10,5 sn, dosya ≤ 60/90 KB (toplam: D-045; sayma cümlesi: D-046).
- D-040 kurulumsuz başlat ekranı. D-041 serbest modda adla hitap. D-042 hazır ad paketi ve diğer konular (F7’de yapıldı).
- F7 (tam metin: docs/archive/decisions-F8.md): D-043 ad paketi tek dosya, bütünüyle iner; seçilen ad cihazdan çıkmaz. D-044 içerik modeli (`subject`, `count`, `label`). D-045 grup başına ≥ 5 örnek, boyut sınırı konu başına. D-046 sayma cümlesi ≤ 11 sn, ≤ 90 KB.
- D-047 karışıkta alt konu adı söylenmez, grup öğeleri bir arada, imleç kilidi varsayılan açık. D-049/D-050 büyük imleç yalnız masaüstünde şekil sorusunda, yaşa göre. D-051 iş araçları özgün çizim, "Tüm hakları saklıdır".

### D-048 — F8 kapsamı; ad talebi ertelendi (2026-12-20)
**Karar (Serkan):** Cevabın nasıl verileceği anlatılır. 2 yaşta sol yarıdaki herhangi bir tuş evet, sağ yarıdaki hayır de bir cevap yoludur; üçgen gibi temel şekiller eklenir, ağırlık klavye tuşlarındadır. 3 yaşta harf sorular ve ayrı harf öğrenme konusu. Hareket adımları isteğe bağlıdır, yapılmasa da akış sürer (D-036'daki "kendiliğinden ilerleme yok" hareket adımlarında geçmez). Listede olmayan ad için talep toplama, yönetim ekranı ve ücret şimdilik yapılmaz.
**Gerekçe:** Serkan'ın deneme geri bildirimi. Ad talebi veri göndermeyi gerektirir (kural 2); sonra ayrıca ele alınır.

### D-052 — Cevap yollarının biçimi (planlayıcı varsayımı, 2026-12-22)
**Karar:** Klavye yarısı fiziksel yerle ayrılır (sol: 5/T/G/B ve solu; sağ: 6/Y/H/N ve sağı, oklar, Enter, sayı takımı); Boşluk ve Esc ikisi de değil. ControlLeft hiçbir yarıda değildir ve açık soruda/harekette basış sayılmaz (Windows'ta AltGr önce ControlLeft yollar). Yönerge söylenirken söz edilen hedef bir kez yavaşça belirginleşir; cevap yine ses bitince alınır (D-036). Yeşil hep evet, mavi hep hayır. 2 yaş soru dağılımı alt konu sırasıyla: yarılar, şekil, Boşluk/Enter, yarılar, üçgen, Boşluk/Enter. Dokunmatikte hep şekil (D-037).
**Gerekçe:** D-048'i koda oturtur; 2 yaş sol/sağ sözcüğünü bilmez, görerek anlar. Ağırlık klavyede kalır.

### D-053 — F8 cevapları (2026-12-22; okunuş kısmı yerini aldı: D-057)
**Karar (Serkan):** Üçgenli soruda evet yeşil üçgen, hayır mavi kare; iki yönerge metni onaylı (F8-A). 3 yaşta harf ekranda görünür ve harf bulma sorulur; 2 yaş anlatımı kalır, yalnız sorular değişir. Harf konusunda 3 yaşta önce birkaç harf, 29 harfin tamamı 5 yaş kısmında. Okunuşta önce harfin sesi ("b") denenir, iyi çıkmazsa harfin adı ("be"); Serkan ilk partiyi dinleyip seçer. Hareketler varsayılan açık, alt konu başına 1.
**Gerekçe:** Serkan'ın F8 plan cevapları; plan onaylandı.

### D-054 — Başlangıç harfleri ve 5 yaş seviyesi (planlayıcı varsayımı, 2026-12-22; harf grubu yerini aldı: D-060)
**Karar:** 3 yaş harf grubu A, B, K, M, T; harf başına ≥ 5 örnek (D-045). 5 yaş için 29 harf F8'de değildir; F9-A olarak bekletilir, Serkan demeden başlamaz.
**Gerekçe:** Bu harfler her klavyede var, tanıdık sözcüklerinin görselleri hazır. Serkan 5 yaşın zamanını söylemedi; grubu metin tablosuyla onaylar.

### D-055 — 3 yaşta kendi adından harf örneği (2026-12-22)
**Karar (Serkan):** F8-B metin tablosu onaylandı. Çocuğun adı girilmişse 3 yaş harf sorularında kendi adından da örnek mutlaka verilir ve en az iki kez tekrarlanır.
**Gerekçe:** Serkan'ın isteği; çocuk en çok kendi adının harfini tanır.

### D-056 — Kendi adı sorusunun biçimi (planlayıcı varsayımı, 2026-12-22; Harfler'deki yeri: D-067)
**Karar:** Ayrı iş (F8-E). "En az iki kez" = konunun her turunda, ilk oynanan bölümde 2 soru; dört konuda da. Harf yazılı adın ilk harfinden cihazda bulunur (Ğ dışında 28 harf; Q, W, X ve harf olmayanda soru yok). Ad D-036'daki gibi cümleden önce kayıttan çalar, yoksa cümle adsız çalar; ad ekrana yazılmaz. Ses istekleri addan ve harften bağımsızdır (D-043 gibi).
**Gerekçe:** İlk bölümde olunca kısa oyunda da iki kez duyulur; harfe özel istek adın harfini sunucuya söylerdi.

### D-057 — İki harf okunuşu, yeni ses sınırı, F8-E metinleri (2026-12-22)
**Karar (Serkan):** Harf satırları iki biçimde de üretilir ve ebeveyn ayarından seçilir: varsayılan harfin adı ("ke"), seçenek kısa sesi ("k"). F8-B Gemini sınırı 120. F8-E'nin iki metni ve turda 2 kez sorulması onaylandı; ad cihazdaki kayıttan çalar, cihazdan çıkmaz.
**Gerekçe:** Serkan 4 deneme satırını (kısa sesle) dinledi; ad biçimi henüz üretilmedi. D-053'teki "birini dene, seç" kuralının yerine geçer.

### D-058 — Okunuş ayarı ve ses yolu (planlayıcı varsayımı, 2026-12-22; F8-C sınırı yerini aldı: D-061; ünlü kopyası yerini aldı: D-068)
**Karar:** `learn.letterSound`: `"name" | "sound"`, eksik/geçersiz → `"name"`. Ad biçimi D-032 yolunda, kısa ses aynı dizinde `<satır>-sound.mp3`. Ünlüler bir kez üretilip kopyalanır; yalnız seçili biçim önyüklenir. Çağrı sınırı: F8-E 70, F8-C 110 (Serkan 2026-12-22 onayladı).
**Gerekçe:** Varsayılan biçim var olan yolu değiştirmez; ünlünün adı ve sesi aynıdır.

### D-059 — Harfler konusunun biçimi (planlayıcı varsayımı, 2026-12-22)
**Karar:** Harf örneği iki adımdır ("Bu balina." → "Balina B ile başlar. …"); sorulu örnekte ikinci adım harfsiz hazır bilgi satırıdır. Var olan satırlar (F8-B soruları dahil) kopyalanmadan kaynak konunun sesinden çalar. `letters` yalnız öğrenme konusudur, serbest modun konu türüne girmez.
**Gerekçe:** Karışık sıra ve kendi adı sorusu ad + bilgi çiftine dayanır; tek satırlık örnekte ad sorusu gelmezdi. Hazır sesler çağrı ve çevrimdışı boyut harcamaz.

### D-060 — 3 yaş harf grubu (2026-12-22)
**Karar (Serkan):** Harfler konusunda A, E, O, Ö, K, M, B, T, S; çocuğun kendi adının ilk harfi bunların arasında yoksa o da eklenir. A, B, K, M, T metinleri yazıldığı gibi onaylı; B'de brokoli yerine baykuş.
**Gerekçe:** Serkan'ın F8-C cevapları; D-054'teki grubun yerine geçer.

### D-061 — F8-C son cevapları ve F8-F (2026-12-22; I, J, N, Ü örnek sayısı yerini aldı: D-066)
**Karar (Serkan):** E, O, Ö, S ve baykuş metinleri onaylı; öküz yerine örgü. 9 harfin Gemini sınırı 150. Eksik görseller resmi Microsoft Fluent deposundan indirilir (MIT), ≤ 50 KB'a küçültülür, lisans listesine yazılır. Kendi adının harfi 9 harfte yoksa kısa bölüm değil, 5 örnekli tam bölüm (~260 çağrı, 53 görsel; I, J, N, Ü için örnek yetmediği bilinerek).
**Gerekçe:** Serkan'ın seçimi; D-058'deki F8-C sınırının (110) yerine geçer.

### D-062 — Tam bölümlerin yeri (planlayıcı varsayımı, 2026-12-22)
**Karar:** Öbür 19 harf ayrı iştir (F8-F, F8-C'den sonra). Cihaz denemesi F8-S1 onu beklemez; faz F8-F bitince kapanır. F9-A, F8-F'nin içeriğini kullanır, ona Ğ ve 5 yaş anlatımı kalır.
**Gerekçe:** ~260 çağrı ve 53 görselden önce harf biçimi cihazda denenmiş olur; o arada ad harfi F8-E sorularıyla gelir.

### D-063 — Harf kayıtlarında süre istisnası (2026-12-24)
**Karar (Serkan):** Dinlenip kabul edildi: `m-recap`, `m-recap-sound`, `s-recap`, `s-recap-sound`, `t-recap-sound` (10,8-11,4 sn) ve `k-kelebek-fact` (6,1 sn). `m-recap-sound`ta duraklamaların toplam 1 sn kısaltılması da kabul. Diğer satırlarda D-039 sınırları sürer.
**Gerekçe:** Beş örnekli özet onaylanan tonda doğal olarak uzun (B özeti ve D-046 gibi).

### D-064 — Konuya uygun hareketler (2026-12-24)
**Karar (Serkan):** Her bölümün (33 alt konu) kendi hareketi olur, o bölümde görülen bir öğeyle. Hareketler: zıpla, çömel, kolları kaldır/indir/yana aç, alkışla/el salla, yerinde yürü, sağa sola sallan. Yönü olanlar (zıpla, kaldır; çömel, indir) yukarı/aşağı ok, diğerleri Boşluk. F8-F'den önce yapılır; F8-F'nin 19 harfinin hareketleri de bu biçimde yazılır.
**Gerekçe:** Cihaz denemesi: taşıtta kanguru ve kaplumbağa anlamsız. F8-D'nin "konudan bağımsız 4 hareket" kısmının yerine geçer; D-048 ve D-053 (açık, bölüm başına 1, atlanabilir) sürer.

### D-065 — Hareketlerin biçimi (planlayıcı varsayımı, 2026-12-24)
**Karar:** Boşluk yalnız açık Boşluk hareketinde tamamlar; ses sürerken basış ve basılı tutma sayılmaz, ek bekleme yok. Boşluk'a alışkanlıkla basılabilir: o kapanışlar öğeyi anlatır, çocuğu övmez. Dokunmatikte okun yerinde yeşil yuvarlak (`answer-yes.svg`, ≥ 120 px) ve "Sonra yeşil yuvarlağa dokun." Karışıkta o konunun hareketleri sırayla. Animasyon bir kez, 1600-2400 ms, azaltılmış harekette yok. Eski 4 hareketin kayıtları kendi bölümlerinde kullanılır.
**Gerekçe:** Yeşil yuvarlağı Serkan onayladı (2026-12-24). Yeşil zaten olumlu cevabın rengi (D-052), çocuk tanır, yeni görsel gerekmez. Ayrıntı: `docs/plans/F8/F8-G-taslak.md`.

### D-066 — F8-F cevapları (2026-12-26)
**Karar (Serkan):** 19 harf yalnız çocuğun adının ilk harfiyse gelir, olağan liste 9 harf kalır. I, J, N, Ü'de 3-4 iyi örnek yeter; öbür harflerde en az 5. Görselde sıra: repodaki, Microsoft Fluent (MIT), resmi olan başka sözcük, aynı tarzda basit özgün çizim; OpenMoji yok. F8-S1 tamam, harf biçimi değişmez. F8-G'de dinletilen 30 yeni kayıt onaylandı; öbür 30'u ona gönderilmedi.
**Gerekçe:** Serkan'ın cevapları ("F8-S1 tamam, F8-F'ye geç"; F8-G için "İyi, birleştir").

### D-067 — Ad harfi bölümünün yeri ve görünüşü (planlayıcı varsayımı, 2026-12-26)
**Karar:** Harfler'de ad harfi bölümü hep ikincidir (karışıkta her turda ikinci örnek; "oyun bitsin"de seçilen harften sonra). F8-E'nin iki sorusu o bölüme taşınır, bölümün ayrı sorusu olmaz. Ayarlarda harf ve ad gösterilmez, tek genel not vardır; kayıtlı seçim yalnız 9 harf ya da karışıktır. Ad 9 harften biriyle başlıyorsa ya da yoksa sıra değişmez.
**Gerekçe:** Ebeveynin seçtiği harf önce gelir, kısa oyunda da kendi harfine sıra gelir; aynı soru turda ikiden çok duyulmaz; ad değişince geçersiz ayar kalmaz.

### D-068 — Ad harfinin gizliliği ve önbelleği (planlayıcı varsayımı, 2026-12-26)
**Karar:** 19 harfin sesleri ve görselleri Harfler'de her çocukta aynı sırayla istenir, çözülmeden bekletilir, konunun ilk seslerinden sonra iner; hepsi çevrimdışı önbellektedir (D-045). Ünlü satırları tek dosyadır, `-sound` kopyaları silinir.
**Gerekçe:** İstek harfi ele vermez (D-056). Kopyasız ünlü, ses kaybı olmadan ~1,7 MB kazandırır; net artış ~8,7 MB (hesap).

### D-069 — Ad harfi içeriği ve bölünmesi (planlayıcı varsayımı, 2026-12-26)
**Karar:** Özet üç örnek sayar. Dokuz harfin hareketi, öğesi aynı olan hazır kaydı kullanır; komşu bölüm aynı tür kuralı bu harflerde aranmaz. İş dört PR: F8-F (kod, C Ç D F), F8-H (G H I İ J), F8-J (L N P R), F8-K (Ş U Ü V Y Z); eksik harf birleşmez. 297 çağrı. Serkan 2026-12-26'da metinleri, ortak 360 sınırını, görselleri ve bölümün yerini onayladı; "Bak, jimnastik!" ve itfaiyecinin baltasız çizimi de.
**Gerekçe:** Beş örnekli özetler süre sınırını aştı (D-063); hazır hareketler 18 çağrı kazandırır; her parti bir günlük Gemini sınırına sığar.

### D-070 — Bölüm modunun biçimi (planlayıcı varsayımı, 2026-12-27)
**Karar:** Bölüm modu var olan bekleme, sıra, harf eşleme ve parlama kurallarını kullanır; ayrı düzenek kurulmaz. Hedef sayı her hazır bölümde 5. B3'te rehber yürür, öğe ortada kalır. B4'te sayı öğesi gelir (D-023, D-030). B5'ten sonra B5 sürer. Klavye çizimine tıklanmaz (D-037); dokunmatikte B5 iki harfle (D-053). Sesli yönerge, yeni kayıt ve yeni görsel yok.
**Gerekçe:** Spec F6-F8'den önce yazıldı; boşlukları yürürlükteki kararlarla doldurur. F3-S1'de değişebilir.

### D-071 — F3'ün sırası (2026-12-27)
**Karar (Serkan):** Ses üretimi (F8-K) yarına kalır; o arada ses gerektirmeyen ilk işe, F3-A'ya başlanır.
**Karar (planlayıcı):** F8 açık kalır, F8-K kota açılınca önce biter. F3-C F4-A'yı beklemez: `customLevels` `profileId: null`, `progress` `"default"` ile yazılır; F4-A bu kimlikleri korur.
**Gerekçe:** Depolar ilk sürümden beri kurulu; çoklu profil bölüm modu için gerekmiyor.

### D-072 — F3 cevapları (2026-12-27)
**Karar (Serkan):** Bölümde yalnız parlayan tuş geçerlidir. 5 yanlış basıştan sonra öğe yine gelir ama sayılmaz. Rehber varsayılan ayıdır, mevcut görsellerden biriyle değiştirilebilir. Oyun kaldığı bölümden başlar, ayarlarda "Baştan başla" vardır.
**Gerekçe:** Serkan'ın F3 plan cevapları.

### D-073 — Rehber ve eşlikçi tek ayar (planlayıcı varsayımı, 2026-12-27)
**Karar:** Rehber = spec'teki "eşlik eden karakter"; profildeki `companion` alanında durur, seçimi F3-D'de yapılır, F4-B yeniden yapmaz. Liste: oyuncak ayı, kedi, köpek, tavşan, panda, robot; boş ya da bilinmeyen değer oyuncak ayıdır.
**Gerekçe:** Aynı ayar iki kez kurulmasın; alan ilk sürümden beri şemada. Liste F3-S1'de değişebilir.

### D-074 — Ebeveynin özel bölümleri (2026-12-27)
**Karar (Serkan):** "Yerine oynansın": en az bir özel bölüm varsa yalnız özel bölümler oynanır, hazır beşi atlanır; hiç yoksa hazır bölümler eskisi gibi oynanır.
**Karar (varsayım):** Harf tuşu fiziksel yerdir (`KeyboardEvent.code`, veri modeli aynen); ebeveyn ekran klavyesinin yazılarıyla seçer (Türkçe Q, dil "en" ise ABD). Bölümler eklenme sırasıyla oynanır, sonuncusu yinelenir; bölümde en çok 4 tuş (375×667'de ≥ 120 px daireler iki sırada sığar; altıda öğe 55 px'e iner), hedef 1-20, ad en çok 30 harf. Konu değişince öğe sırası baştan başlar, bekleme sürer. Düzenleme geçilmiş sayılmayı bozmaz; silme bölümün ilerlemesini de siler; "Baştan başla" hazır ve özel ilerlemeyi siler.
**Gerekçe:** Serkan'ın F3-C cevabı; kalanı şema değiştirmeden en sade yol. F3-S1'de değişebilir.

### D-075 — İsim ve logo (2026-12-28)
**Karar (Serkan):** İsim "Minik Tuşlar" kalır. Logo gülen tuştur: açık mavi zeminde (`#cfe8f3`) somon renkli, yüzlü tek tuş; 48 px ve altında sade hali kullanılır. Başlat ekranında en üstte simge ve yazı yan yana, tek satır, küçük durur; oynat düğmesi en büyük öğe kalır (D-040 düzenine ek).
**Karar (Serkan):** Logo ve simgelerin lisansı "Tüm hakları saklıdır" (D-018 logoya da uzanır; MIT kapsamında değil).
**Gerekçe:** Tuş adla doğrudan örtüşüyor. Ayı logosu elendi: App Store'daki "Minik: Baby & Toddler Games" uygulamasının karakteri Minik adında bir ayı. Ayı oyunda rehber olarak kalır (D-073). Çizim ve harfler bizim, yazı tipi yok.
**Açık:** Türk Patent marka kaydına bakılmadı. Yüzlü tuş kullanan başka uygulamalar var (ör. MyFidget), çizimleri farklı.

### D-076 — Hayat Bilgisi modu (2026-12-29)
**Karar (Serkan):** Ayrı bir mod; ağaç üç basamak (ana konu → alt dal → konu başlığı), bölümler karakterli mini hikâye, kahraman hep Ayıcık. İlk konular Yemek, Uyku, Oyun oynama, Temizlik; önce her birinden 1 deneme bölümü, yemekte çiğnemek. F4'ten önce yapılır. Spec'teki "4 konu dışındaki konular" sınırına ikinci istisna.
**Karar (varsayım):** Öğrenme modunun motoru yeniden kullanılır; ilk sürüm yalnız Türkçe. Seçim yapılmazsa başlıklar ağaç sırasıyla oynanır. Başarı ebeveyn gözlemidir. İçerik zorlamaz, korkutmaz; boğulma riski olan yiyecek yenirken gösterilmez (spec, mod 7).
**Gerekçe:** 2 yaş taklitle öğrenir; adı kayda gömülü tek kahraman tek kayıt demektir. Faz sırada F3'ün önündedir: F3-S1 Serkan'ı beklerken `/devam` durmasın.

### D-077 — Hayat Bilgisi planlama skill'i (2026-12-29)
**Karar (Serkan):** Skill önce ağaçta yeri seçtirir, sonra neyin öğretileceğini ve sevdirileceğini çoktan seçmeli sorularla planlar, teyit alır. Onaydan sonra başlığı ağaca, metin tablosunu plana, işi backlog'a yazar ve durur; ses ve görseli `/devam` üretir.
**Gerekçe:** Arka arkaya birkaç başlık planlanabilsin; günlük ses sınırı planlamayı durdurmasın.

### D-078 — Hayat Bilgisi ağacının biçimi (planlayıcı varsayımı, 2026-12-29)
**Karar:** Ağaç `content/life/tree.json`'da (konu → dal → başlık; `id` İngilizce, `label` Türkçe, dizi sırası oynama sırası). Bölüm `content/life/<başlık id>.json`; dosyası olan başlık hazırdır, ayrı bayrak yok. Yönergeler hazır seslerden çalar (D-059). Yeni hareket türü `mime` (taklit, Boşluk). `life/` toplamı ≤ 10 MB; dolunca indirme biçimi Serkan'a sorulur.
**Gerekçe:** Skill küçük tek dosyaya yazar, bölüm dosyaları çakışmaz; bayrak unutulup yarım bölüm açılamaz.

### D-079 — Hayat Bilgisi ayarı, oynama kuralı ve ses sınırı (2026-12-29)
**Karar (Serkan):** Seçim havuzdur: yalnız altındaki hazır başlıklar oynanır, "sıradaki" havuzda başa sarar, "oyun bitsin" bir kez oynar. Gemini sınırı bölüm başına 22, ilk parti toplam 90 çağrı.
**Karar (varsayım):** `mode: "life"` ve ayrı `life: { topic, branch, heading }`; `learn` değişmez, `learn.onEnd` ve `learn.moves` ortaktır. Geçersiz seçim en yakın geçerli üst basamağa düşer. Hazır başlık yoksa mod görünmez.
**Gerekçe:** Uyku seçen ebeveyne akşam oyun bölümü gelmesin; eski kayıt bozulmasın. F10-S1'de değişebilir.

### D-080 — Ayıcık'ın sahnesi: aynı ayı, eyleme göre poz (2026-12-29)
**Karar (Serkan):** Taslak C (`docs/plans/F10/taslak/`). Ayıcık bir şeyi tanıtırken oturur, nesne sağında durur; eylemi (çiğneme, uyku, el yıkama) kendi pozuyla ve nesnesi elinde, ortada gösterir.
**Karar (varsayım):** Pozlar Fluent oyuncak ayısının parçalarından türetilir (MIT, "değiştirildi" notuyla), `scripts/img/bear-poses.py` üretir. Eylem pozunun yanına ayrıca nesne konmaz (içerik testi). Pozu olmayan başlık `normal` ile yazılır; yeni poz ayrı çizim işidir.
**Gerekçe:** 2 yaş taklitle öğrenir, eylemi görmesi gerekir. Aynı gövde üst üste geldiği için geçiş yalnız kol ve yüzde olur, sakin kalır. Çiğneme pozundaki ekmek çizimin parçasıdır; başka yiyecek o parçanın yeniden çizilmesini ister.

### D-081 — Bir dal, sırayla oynayan kısa bölümlerdir (2026-12-29)
**Karar (Serkan):** Dalın öğreteceği birden çok davranış olur; her biri ağaç sırasıyla oynayan ayrı kısa bölümdür. Bütün Hayat Bilgisi için geçerli. İlk partide her dalın yalnız 1. bölümü üretilir. Çiğnemek'te ekmek yerine Ayıcık'ın annesinin yemekleri; çatal kaşık tutmak ayrı dal.
**Gerekçe:** Bir bölümde 18 satır ve tek soru sınırı var, uzun bölüm 2 yaşı yorar. Dal seçilince sıralı oynama zaten var (D-079), kod değişmez.

# Arşiv: D-043..D-047, D-049..D-051 (F8 kapanışında taşındı, yürürlüktekiler özetlendi)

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

### D-049 — Büyük imleç, büyük şekiller, iş araçları (2026-12-20)
**Karar (Serkan):** Seçim ekranında fare imleci yaşa göre büyür (2 yaş 10×, 3 yaş 6×, 4+ 3×), cevap şekilleri büyütülür. Taşıtlara kepçe, vinç, beton mikseri, forklift, çöp arabası eklenir. Sıra: F7-J → F7-K → F7-L.
**Gerekçe:** Çocuk kolay seçebilsin ve fare kullanmayı öğrensin.

### D-050 — Büyük imlecin kapsamı (planlayıcı varsayımı, 2026-12-20)
**Karar:** Büyük imleç yalnız öğrenmedeki şekil sorusunda, masaüstünde fareyle çizilir; tuş sorusu klavyede kalır (D-037). Seçen yalnız okun ucudur. Ebeveyn ayarı yok; kat öğrenme yaşından gelir. Cevap şekilleri her cihazda ~2 kat.
**Gerekçe:** D-049'u koda oturtur; tek cevap yolu kuralı korunur, fare ucu öğrenilir. Serkan F7-S1'de görüp değiştirebilir.

### D-051 — Taşıt görselleri özgün çizim (2026-12-20)
**Karar (Serkan):** Fluent ve OpenMoji'de olmayan iş araçları (kepçe, vinç, beton mikseri, forklift, çöp arabası) için görseller özgün çizilir; Openclipart ya da başka kaynaktan indirme, kopya veya iz yok. Bu çizimler "Tüm hakları saklıdır" (D-018 görsellere de uzanır).
**Gerekçe:** Uygun lisanslı hazır görsel yok; tarz tutarlı kalır, lisans riski olmaz.

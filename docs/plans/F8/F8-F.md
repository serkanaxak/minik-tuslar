# F8-F — Adının harfine tam bölüm: düzenek + C, Ç, D, F

## Ne ve neden
Adı 9 harften biriyle başlamayan çocuğa o harf de tam bölümle öğretilir (D-061, D-066). Dört PR, her biri tek başına birleşir: **F8-F** kod + C Ç D F → **F8-H** G H I İ J → **F8-J** L N P R → **F8-K** Ş U Ü V Y Z. Metinler ve görseller: `F8-F-taslak.md`. Sırası gelmemiş harf bugünkü gibi yalnız F8-E sorularıyla gelir.

## Kapsam (D-067..D-069)
- **Yer:** seçili harften sonra, ikinci bölüm. Karışıkta her turun ikinci örneği. "Oyun bitsin"de seçili harf + bu bölüm, sonra biter.
- **Soru:** F8-E'nin iki sorusu bu bölüme taşınır (ilk ve son örnekten sonra); turda yine tam 2. Karışıkta ve öbür konularda yeri aynı.
- **Değişmeyen:** ad yok, 9 harften biri, Ğ/Q/W/X ya da içerikte olmayan harf → sıra bugünkü gibi.
- **Ayarlar:** liste aynı (9 harf + Karışık); harf ve ad yazılmaz. Harfler seçiliyken tek not: "Çocuğun adını yazarsanız adının ilk harfi de oyuna katılır." / "If you type your child's name, its first letter joins the game too."
- **Ad değişir ya da silinirse:** sonraki oyunda geçerli; harf saklanmaz, kayıtlı alt konu (9 harf ya da karışık) etkilenmez.
- **Hareket:** 9 harfte hazır kayıt aynı id'yle kullanılır, 10 harfte yeni (20 kayıt).

## Sözleşmeler
- İçerik `content/learn-own-letters.json`; ses `learn/own-letters/age3/`; hareket `learn-moves.json`'da `own-letters` altında. Seviyenin alt konu listesine girmez.
- **Gizlilik:** Harfler + 3 yaşta içerikteki bütün ad harflerinin sesleri (hazır "Bu …" kayıtları, hareketler ve yönergeleri dahil, seçili okunuş) ve görselleri her çocukta aynı sırayla istenir; oyunda yeni istek olmaz. Gelmeyen ses yeniden istenmez.
- **İlk yükleme:** havuz konunun ilk 18 sesinden sonra, az paralel istekle iner; ana listedeki yol havuzda yinelenmez.
- **Bellek:** havuz çözülmeden durur (19 harfte ~6,5 MB, hesap); yalnız oynanan harf çözülür (~9 MB).
- **Ünlüler:** tek dosya; `-sound` kopyaları silinir (46 dosya, −1,7 MB), kopyalama kodu kalkar (D-068).
- Üretim sayacı bölüm + hareket için ortak, koşular arası; sınır 360. 160 dosya sınırı bu dizinde uygulanmaz.

## Kabul ölçütleri
1. C, Ç, D, F adlarında bölüm ikinci gelir; hareketi kendi öğesiyle.
2. Ad harfi 9'dan, 19'dan, desteklenmeyen ya da yok: ses **ve görsel** istekleri aynı küme, aynı sıra.
3. Diğer konular, 2 yaş ve 9 harf değişmez; ünlüler iki okunuşta aynı dosyadan çalar.
4. İçerikteki her harf tam: her satırın sesi, görseli, lisansı var; fazla dosya yok; cümle ≤ 6 sn, özet ≤ 10,5 sn. Örnek ≥ 5 (I, J ≥ 3; N ≥ 4; Ü ≥ 3).
5. Sınırlar: `moves/` ≤ 2,5 MB; `own-letters/` + yeni görselleri ≤ 11 MB; `docs/data-model.md` güncel.
6. Serkan C partisini, sonra grubun kalanını dinleyip onayladı.

## Testler (risk: high, önce test)
- Birim: yerleştirme (9 seçim, karışık, `next`/`stop`, başa sarma), taşınan sorular, 3-4 örnekli bölüm karışıkta, ad değişimi, havuz eşitliği, ünlü yolu, sayaç.
- İçerik: ölçüt 4, 5. E2E: uydurma adla bölüm; istek kümesi testi (ses + görsel); telefonda iki harf.

## Dur ve sor
- Metin, görsel ve sınır onaylı (2026-12-26). Önce C (18 çağrı) dinletilir.
- 360 aşılacaksa; bir özet 10,5 sn'yi aşarsa; Fluent çizimi 50 KB'a bozulmadan inmezse.

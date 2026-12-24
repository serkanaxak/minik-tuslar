# F8-G — Konuya uygun hareket adımları

## Ne ve neden
Taşıtta kanguru ve kaplumbağa çıkması anlamsız (Serkan, cihaz denemesi, D-064). Her bölümün kendi hareketi olur: o bölümde görülen bir öğeyle, zıpla/çömelden geniş bir hareket kümesiyle. Metinler: `F8-G-taslak.md`.

## Kapsam
- 33 bölüme birer hareket; ortak dört hareketlik döngü kalkar. 2 ve 3 yaşta aynı.
- Tuş hareketten çıkar: zıpla, kolları kaldır → yukarı ok; çömel, kolları indir → aşağı ok; kolları aç, alkışla, el salla, yerinde yürü, sallan → Boşluk.
- Alt konu özetinden sonra o bölümün hareketi. Karışıkta tur sonunda yalnız o konunun hareketleri, içerik sırasıyla; başa sarınca sayaç sürer, rastgelelik yok.
- Boşluk'un anlamı, dokunmatik düğme, animasyon: D-065.
- Aynen kalır: 15 sn / 3 başka basış, sıklık, `learn.moves` ayarı ve varsayılanı, veri modeli.

## Sözleşmeler
- `content/learn-moves.json` konu → bölüm → hareket (tür, görsel, istek, kapanış) taşır; tuş içerikte yazılmaz. Yeni harf yalnız içerik ve sesle gelir (F8-F).
- Ses `learn/moves/<satır>.mp3`, yeni id `<konu>-<bölüm>-request|done`. Metinde `{ad}` ve tek başına harf yok: iki okunuşta tek dosya.
- Var olan 11 kayıt aynı adla kalır; 8'i kendi bölümüne bağlanır. Silinen dosya ve lisans satırı yok.
- Önyükleme: yalnız seçili konunun gelebilecek hareketleri ve onların yönergeleri.

## Kabul ölçütleri
1. Her konunun her bölümünde tam bir hareket var; görseli o bölümün adımlarında geçer; komşu bölümler (sondan başa dahil) aynı türde değil.
2. Taşıtta yalnız taşıt hareketi gelir (alt konu, karışık, başa sarma).
3. Boşluk hareketinde Boşluk kapanışı söyler; ok hareketinde Boşluk "başka basış"tır, tersi de.
4. Ses sürerken basış ve basılı tutulan tuş hareketi tamamlamaz; kapanıştan sonraki Boşluk tek adım ilerletir.
5. Telefonda ok ya da yeşil yuvarlak ≥ 120 px, metinsiz.
6. Kapalıyken adım sırası bugünküyle birebir aynı, hareket isteği yok.

## Testler (risk: high, önce test)
- Birim: tür → tuş tablosu; bölüm eşlemesi (5 konu, 2 yaş); karışık sıra ve sarma; Boşluk/ok/ControlLeft/düğme girdileri; önyükleme (`next`, `stop`, karışık, kapalı).
- İçerik: ölçüt 1; ≤ 10 sözcük; her satırın sesi ve lisans satırı var, fazla dosya yok; ≤ 6 sn, ≤ 60 KB; `moves/` toplamı ≤ 2 MB.
- Üretim: 60 yeni satır planlanır, var olan 11 atlanır, sınır aşılınca durur.
- E2E: taşıtta tren (Boşluk) ve vinç (yukarı ok); basılı Boşluk; telefonda yeşil yuvarlak; azaltılmış hareket. Eski kanguru beklentileri güncellenir.

## Dur ve sor
- 60 çağrı, onaylı sınır 85 (kodda sabit); aşılacaksa.
- Listede olmayan görsel, daha sık hareket ya da daha hızlı animasyon gerekirse.

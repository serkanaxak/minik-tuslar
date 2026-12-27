# F3-A — Bölüm motoru ve hazır müfredat B1-B5

## Ne ve neden
Bölüm modunun kuralları, ekrandan bağımsız ve saf (AGENTS kural 5, önce test). Mod henüz ayarlarda görünmez; oyunda değişen bir şey yok. Yeni ses, görsel, bağımlılık yok.

## Kapsam
- **Müfredat** (`src/content/levels.ts`, sıralı liste): B1 Boşluk · B2 Boşluk, Enter · B3 sağ ok, sol ok · B4 rakam 1, 2, 3 · B5 öğenin baş harfi. Tuşlar `KeyboardEvent.code`; B5'in tuşu öğeden çıkar. Hedef doğru basış her bölümde 5 (tek yerde veri). Özel bölümler (`customLevels`: `keys`, `goal`) aynı türe oturur.
- **Motor** (`src/domain/levels.ts`): bölümü başlat, basışı işle, sıradaki bölümü ver (B5'ten sonra yine B5). Saat dışarıdan gelir.
- **Hedef tuş:** aynı anda tek hedef (D-072). Tuşlar listedeki sırayla döner; B5'te hedef, gelecek öğenin harfidir (dil "en" ise `letterEn`, yoksa `letterTr`). Ekran şu anki hedefi durumdan okuyabilir.
- **Eşleme:** rakam ve harf var olan `letter.ts` ile (sayı takımı, Shift, ABD klavyesi). Enter'da sayı takımı Enter'ı da geçer. Dokunmatikte ekran, dairenin tuşunu aynı işleve verir.
- **Doğru basış:** öğe `press()` ile gelir (sıra, renk görünümü, bekleme oradan). Rakam hedefinde o sayının öğesi gelir, konunun sırası ilerlemez. Oklarda yön de bildirilir.
- **Yanlış basış:** ekran için "yanlış, hedef şu" sonucu; doğru sayısı düşmez. 5. yanlışta sıradaki öğe yine gelir, sayılmaz (D-072), hedef tuş aynı kalır (B5'te yeni öğenin harfi olur), yanlış sayacı sıfırlanır.
- **Bekleme:** öğe ve sesi sürerken her basış yalnız baloncuktur, yanlış da sayılmaz. Bu denetim `press.ts`'ten tek işlev olarak dışa açılır, kopyalanmaz; `press()` davranışı değişmez.
- **Geçiş:** hedef sayıya ulaşan basış "bölüm bitti" bilgisini taşır; sonraki basışlar yeni bölüm başlayana dek baloncuktur. Yeni bölümde konu sırası kaldığı öğeden sürer.

## Kabul ölçütleri
1. B1-B5 yalnız doğru basışlarla baştan sona geçilir; her bölüm tam hedef sayıda biter.
2. Var olan `press`, `letter`, `sequence` testleri değişmeden geçer.
3. F8-K dosyalarına dokunulmaz (README, Faz sırası).

## Testler (önce test)
- Müfredat: beş bölüm, sıra, tuşlar; her konuda her öğenin harfi TR ve EN'de B5 hedefi olur.
- Hedef dönüşü; B2'de öbür etkin tuş yanlış; bekleme ve `holdUntil` içinde doğru/yanlış sayılmaz; `everyKeyNew`.
- 4 yanlış → öğe yok; 5. yanlış → öğe var, sayı artmaz; doğru basış sayacı sıfırlar.
- B4'te 1-3 (üst sıra ve sayı takımı) sayı öğesini getirir; sonra konu sırası kaldığı yerden.
- B5: `i`→İ, `ı`→I, ABD klavyesinde C→Ç; dil "ikisi" TR harfi.
- Bölüm bitince basış baloncuk; B5'ten sonra B5; boş listede hata yok.

## Dur ve sor
- `customLevels` şeması yetmiyorsa.

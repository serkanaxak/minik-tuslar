# F8 — Öğrenme: cevap yolları, 3 yaş harfler, hareketler

## Amaç
Çocuk soruyu nasıl cevaplayacağını hem duyar hem görür; 2 yaşta klavyenin sol/sağ yarısı da cevap olur; 3 yaş seviyesi harf tuşlu sorular ve ayrı bir harf konusuyla gelir; isteğe bağlı hareket adımları eklenir (D-048). 29 harfin tamamı 5 yaş seviyesidir, bu fazda yok (F9-A, D-053, D-054). İngilizce anlatım, bölüm modu (F3), çoklu profil (F4) ve ad talebi bu fazda yok.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim + e2e: her cevap yolunun (şekil, üçgen, Boşluk/Enter, sol/sağ yarı) kendi yönergesi çalar, söylenen hedef o anda belirginleşir; sol yarıdaki her tuş evet, sağ yarıdaki her tuş hayır; dokunmatikte hep şekil (F8-A).
2. Birim: 2 yaş sorularının en az yarısı klavyeyle cevaplanır; konularda bütün satırların sesi var (F8-A).
3. Birim + e2e: ayarlarda 3 yaş seçilir; soru harf tuşuyla cevaplanır, dokunmatikte iki büyük harften seçilir; ABD klavyesinde Türkçe harfli soru takılmaz (F8-B).
4. Birim + e2e: harf konusu 9 harfle (A, E, O, Ö, K, M, B, T, S) ayarlardan seçilir ve oynanır; Serkan metinleri ve okunuşu onayladı (F8-C). Ad başka harfle başlıyorsa o harfin de tam bölümü var; ses ve görsel istekleri harfi ele vermez (F8-F, H, J, K).
5. Birim + e2e: hareket adımı tuşla/dokunuşla tamamlanır; yapılmazsa 15 sn ya da 3 başka basıştan sonra akış kendiliğinden sürer; ayardan kapatılınca hiç gelmez (F8-D). Her bölümün hareketi kendi öğesiyle (F8-G).
6. Birim + e2e: ad yazılıysa 3 yaşta kendi adının harfi her turda en az iki kez sorulur; ses istekleri addan bağımsızdır (F8-E).
7. F8-S1: Serkan cihazda denedi (tamam, 2026-12-26).

## Sıra
F8-A → F8-D → F8-B → F8-E → F8-C → F8-G → F8-S1 (hepsi bitti) → **F8-F → F8-H → F8-J → F8-K**. Son dört iş aynı içerik dosyalarına dokunur, paralel yürümez (D-069).

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F8-A | Cevap yolları: sol/sağ yarı, üçgen, söylenirken gösterme | bitti (liste backlog'da) | cevap yolları kümesi ve "ekranda seçim mi" ayrımı tek yerde; yönerge yol başına; klavye yarısı saf işlev (D-052) | high |
| F8-D | İsteğe bağlı hareket adımları | bitti (liste backlog'da) | hareketler tek içerik dosyası (konudan bağımsızlığı F8-G değiştirir); `learn.moves` ayarı; kendiliğinden ilerleyen tek adım türü | high |
| F8-B | 3 yaş seviyesi: harf tuşlu sorular | bitti (liste backlog'da) | `letter` cevap yolu, harf eşleme işlevi ve harf okunuşu ayarı (F8-E, F8-C kullanır); 3 yaş seviyesi 2 yaş satırlarını ve seslerini kopyalamadan kullanır | high |
| F8-E | Kendi adının harfi (3 yaş) | bitti (liste backlog'da) | ad sorusu konudan bağımsız tek içerik dosyası; sıraya oyun kurulurken eklenir (F8-C hazır alır); ses istekleri harften bağımsız | high |
| F8-C | Harf öğrenme konusu (3 yaş, 9 harf) | bitti (liste backlog'da) | yalnız öğrenmede olan konu türü: serbest modun `topics` listesine girmez | high |
| F8-S1 | Cihaz denemesi (Serkan) | bitti | kontrol listesi | low |
| F8-G | Konuya uygun hareket adımları | bitti (liste backlog'da) | hareket konu + bölüme bağlı, tuş türden çıkar (D-064, D-065); F8-F aynı biçimi kullanır | high |
| F8-F | Adının harfine tam bölüm: düzenek + C, Ç, D, F | `content/learn-own-letters.json`, `content/learn-moves.json`, `src/content/`, `src/domain/`, `src/game/Learn.tsx`, `src/App.tsx`, `src/audio/player.ts`, `src/parent/SettingsForm.tsx`, `src/i18n/`, `scripts/audio/`, ses, görsel, `assets/LICENSES.md`, `docs/data-model.md`, `tests/e2e/` | ad harfi bölümleri ayrı içerik dosyası, seviyenin listesinde yok; istekler harfi ele vermez; sonraki harf yalnız içerik ve sesle gelir | high |
| F8-H / F8-J / F8-K | G H I İ J / L N P R / Ş U Ü V Y Z | içerik, ses, görsel, `assets/LICENSES.md` | F8-F'nin içerik biçimi; yarım harf birleşmez | low |

## Harf okunuşu (D-057, D-058; F8-B kurar, F8-E ve F8-C kullanır)
- **Ayar:** `learn.letterSound`: `"name" | "sound"`, varsayılan `"name"`; eksik ya da geçersiz → `"name"`. `docs/data-model.md`'deki `learn` satırına eklenir. Değişince oyun baştan kurulur.
- **Ekran:** seçili konu ve yaşta harf satırı varsa, yaşın altında. TR: "Harfler nasıl söylensin?" → "Adıyla (be, ke)" / "Kısa sesiyle (b, k)". EN: "How should letters be said?" → "By name (be, ke)" / "Short sound (b, k)".
- **Harf satırı:** içinde tek başına harf söylenen satır (soru, cevap, F8-C örnekleri). Rakam ve harfsiz satır (yönerge, ortak cevap) tek dosyadır.
- **Ses yolu:** ad biçimi D-032 yolunda, `<satır>.mp3`; kısa ses aynı dizinde `<satır>-sound.mp3`. Hiçbir satır id'si `-sound` ile bitmez.
- **Ünlüler:** adı ve sesi aynıdır; bir kez üretilir. F8-F'ye kadar öbür biçime kopyalanır, F8-F'den sonra tek dosyadır (D-068).
- **Önyükleme:** yalnız seçili biçim. Çevrimdışı önbellekte ikisi de durur.
- **Test:** her harf satırının iki dosyası da var (ünlüde bir, F8-F), fazla dosya yok.

## Teknik çerçeve
- Kurallar `src/domain/`'de, saf ve önce test. D-031/D-036 aynen geçerli: anlatıcı kesilmez, iki cevap da olumlu, 3 başka basış ya da 15 sn → devam, 2 sn'de en çok bir yumuşak parlama.
- Tuşlar fiziksel yerle (`KeyboardEvent.code`) yarılara ayrılır; harfler `key` ile eşlenir (D-023 gibi).
- Yeni ortak satır bir kez üretilir, diğer konulara çağrısız kopyalanır (var olan hat).
- Gemini: anahtar başına günde ~100 çağrı. Son dört iş 297 çağrı (72 + 69 + 70 + 86), onaylı ortak sınır 360; en az 4, büyük olasılıkla 5 gün. Yarım kalan üretim dalda bekler, var olan dosya yeniden üretilmez.
- Gerçek çocuk adı repoya, PR'a, commit'e girmez (D-036).

## Riskler
- Sol/sağ sözcüğü 2 yaşta bilinmez; asıl anlatan, klavye çiziminin yarılarının sırayla belirginleşmesidir. F8-S1'de gözlenir.
- Boşluk tuşu ortadadır: sol/sağ sorusunda ikisi de sayılmaz. Çocuk Boşluk'a alışmışsa soru "devam edelim"le geçebilir; F8-S1'de bakılır.
- Hareket coşturabilir: görsel tek ve yavaş, ses düzeyi aynı, alt konu başına en çok bir kez.
- Ad harfi bölümleri çevrimdışı önbelleği net ~8,7 MB büyütür (~28 → ~37 MB, hesap); kurulumda arka planda iner. Harfler'in ilk açılışında ~6,5 MB ayrıca istenir, ilk seslerden sonra.
- Bekletilen ad harfi sesleri ~6,5 MB bellek tutar (çözülmemiş); çözülen yalnız bir harf.
- "I" harfi yanlış okunabilir: F8-H'de önce o dinletilir.

## Serkan'ın cevapları (D-053, 2026-12-22; plan onaylandı)
- Üçgen: evet yeşil üçgen, hayır mavi kare. İki yönerge metni yazıldığı gibi onaylı.
- 3 yaş: harf ekranda görünür, harf bulma sorusu; 2 yaş anlatımı kalır, yalnız sorular değişir.
- Harfler: 3 yaşta A, E, O, Ö, K, M, B, T, S (F8-C); kendi adının harfi bunlardan değilse o da tam bölümle (F8-F; D-060, D-061); 29 harfin tamamı 5 yaşta.
- Okunuş: iki biçim de var, ayardan seçilir, varsayılan harfin adı (D-057).
- Hareketler: varsayılan açık, alt konu (karışıkta tur) başına 1. Her bölüme kendi hareketi (D-064).

## Varsayımlar (planlayıcı, D-054, D-062)
- 5 yaş harf seviyesi F8'de değil; F9-A olarak bekler, Serkan demeden başlamaz.

# F8 — Öğrenme: cevap yolları, 3 yaş harfler, hareketler

## Amaç
Çocuk soruyu nasıl cevaplayacağını hem duyar hem görür; 2 yaşta klavyenin sol/sağ yarısı da cevap olur; 3 yaş seviyesi harf tuşlu sorular ve ayrı bir harf konusuyla gelir; isteğe bağlı hareket adımları eklenir (D-048). 29 harfin tamamı 5 yaş seviyesidir, bu fazda yok (F9-A, D-053, D-054). İngilizce anlatım, bölüm modu (F3), çoklu profil (F4) ve ad talebi bu fazda yok.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim + e2e: her cevap yolunun (şekil, üçgen, Boşluk/Enter, sol/sağ yarı) kendi yönergesi çalar, söylenen hedef o anda belirginleşir; sol yarıdaki her tuş evet, sağ yarıdaki her tuş hayır; dokunmatikte hep şekil (F8-A).
2. Birim: 2 yaş sorularının en az yarısı klavyeyle cevaplanır; konularda bütün satırların sesi var (F8-A).
3. Birim + e2e: ayarlarda 3 yaş seçilir; soru harf tuşuyla cevaplanır, dokunmatikte iki büyük harften seçilir; ABD klavyesinde Türkçe harfli soru takılmaz (F8-B).
4. Birim + e2e: harf konusu başlangıç harfleriyle (A, B, K, M, T) ayarlardan seçilir ve oynanır; içerik testleri geçer; Serkan harfleri, metinleri ve okunuşu onayladı (F8-C).
5. Birim + e2e: hareket adımı tuşla/dokunuşla tamamlanır; yapılmazsa 15 sn ya da 3 başka basıştan sonra akış kendiliğinden sürer; ayardan kapatılınca hiç gelmez (F8-D).
6. F8-S1: Serkan Mac ve telefonda denedi.

## Sıra
F8-A → F8-D → F8-B → F8-C → F8-S1. F8-D ve F8-B aynı dosyalara dokunur, paralel yürümez. Harfin okunuşu F8-B'nin ilk ses partisinde kesinleşir, F8-C onu kullanır.

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F8-A | Cevap yolları: sol/sağ yarı, üçgen, söylenirken gösterme | `src/content/learn.ts`, `src/domain/{learn,bigCursor}.ts`, `src/game/{learnRunner.ts,Learn.tsx}`, `src/audio/`, `src/style.css`, `content/learn-*.json`, `public/assets/img/learn/`, `public/assets/audio/tr/learn/*/age2/`, `scripts/audio/`, `assets/LICENSES.md`, `tests/e2e/learn.spec.ts` | cevap yolları kümesi ve "ekranda seçim mi" ayrımı tek yerde; yönerge yol başına; klavye yarısı saf işlev (D-052) | high |
| F8-D | İsteğe bağlı hareket adımları | `content/learn-moves.json`, `src/content/learn.ts`, `src/domain/{learn,settings}.ts`, `src/game/{learnRunner.ts,Learn.tsx}`, `src/parent/SettingsForm.tsx`, `src/i18n/`, `src/style.css`, `public/assets/audio/tr/learn/moves/`, `public/assets/img/learn/`, `scripts/audio/`, `assets/LICENSES.md`, `docs/data-model.md`, `tests/e2e/` | hareketler konudan bağımsız tek içerik dosyası; `learn.moves` ayarı; kendiliğinden ilerleyen tek adım türü | high |
| F8-B | 3 yaş seviyesi: harf tuşlu sorular | `content/learn-*.json`, `src/content/learn.ts`, `src/domain/{learn,letter,settings}.ts`, `src/game/{learnRunner.ts,Learn.tsx}`, `src/parent/SettingsForm.tsx`, `src/style.css`, `public/assets/audio/tr/learn/*/age3/`, `scripts/audio/`, `docs/data-model.md`, `tests/e2e/` | `letter` cevap yolu ve harf eşleme işlevi (F8-C kullanır); 3 yaş seviyesi 2 yaş satırlarını ve seslerini kopyalamadan kullanır; harfin okunuş biçimi burada seçilir | high |
| F8-C | Harf öğrenme konusu (3 yaş, 5 harf) | `content/learn-letters.json`, `src/content/learn.ts`, `src/domain/settings.ts`, `src/game/Learn.tsx`, `src/parent/SettingsForm.tsx`, `src/i18n/`, `public/assets/img/learn/`, `public/assets/audio/tr/learn/letters/`, `scripts/audio/`, `assets/LICENSES.md`, `docs/data-model.md`, `tests/e2e/` | yalnız öğrenmede olan konu türü: serbest modun `topics` listesine girmez | high |
| F8-S1 | Cihaz denemesi (Serkan) | — | kontrol listesi | low |

## Teknik çerçeve
- Kurallar `src/domain/`'de, saf ve önce test. D-031/D-036 aynen geçerli: anlatıcı kesilmez, iki cevap da olumlu, 3 başka basış ya da 15 sn → devam, 2 sn'de en çok bir yumuşak parlama.
- Tuşlar fiziksel yerle (`KeyboardEvent.code`) yarılara ayrılır; harfler `key` ile eşlenir (D-023 gibi).
- Yeni ortak satır bir kez üretilir, diğer konulara çağrısız kopyalanır (var olan hat).
- Gemini: anahtar başına günde ~100 çağrı. Tahmin: A 2, D ~9, B ~50 (en çok 70), C ~47 (en çok 70); toplam ~110. Konu başına 160 sınırı değişmez.
- Gerçek çocuk adı repoya, PR'a, commit'e girmez (D-036).

## Riskler
- Sol/sağ sözcüğü 2 yaşta bilinmez; asıl anlatan, klavye çiziminin yarılarının sırayla belirginleşmesidir. F8-S1'de gözlenir.
- Boşluk tuşu ortadadır: sol/sağ sorusunda ikisi de sayılmaz. Çocuk Boşluk'a alışmışsa soru "devam edelim"le geçebilir; F8-S1'de bakılır.
- Hareket coşturabilir: görsel tek ve yavaş, ses düzeyi aynı, alt konu başına en çok bir kez.
- Ses üretimi tek başına ünsüzü ("k", "t") bozuk ya da ünlü ekleyerek okuyabilir; F8-B'de 4 satırla denenir, olmazsa harfin adına dönülür.
- Yeni sesler çözülmüş ses belleğini biraz büyütür (STATE notu); F8-S1'de telefonda gözlenir.

## Serkan'ın cevapları (D-053, 2026-12-22; plan onaylandı)
- Üçgen: evet yeşil üçgen, hayır mavi kare. İki yönerge metni yazıldığı gibi onaylı.
- 3 yaş: harf ekranda görünür, harf bulma sorusu; 2 yaş anlatımı kalır, yalnız sorular değişir.
- Harfler: 3 yaşta önce birkaç harf; 29 harfin tamamı 5 yaşta.
- Okunuş: önce harfin sesi; iyi çıkmazsa harfin adı. Serkan ilk partiyi dinleyip karar verir.
- Hareketler: varsayılan açık, alt konu (karışıkta tur) başına 1.

## Varsayımlar (planlayıcı, D-054)
- Başlangıç harfleri A, B, K, M, T; Serkan metin tablosuyla onaylar.
- 5 yaş harf seviyesi F8'de değil; F9-A olarak bekler, Serkan demeden başlamaz.

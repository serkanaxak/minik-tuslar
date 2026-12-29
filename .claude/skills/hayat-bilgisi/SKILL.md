---
name: hayat-bilgisi
description: Hayat Bilgisi ağacına (ana konu → alt dal → konu başlığı) yeni bir bölüm planlar. Çocuğa neyin öğretileceğini ve sevdirileceğini çoktan seçmeli sorularla belirler, metin tablosunu yazar, Serkan'ın teyidini alıp ağaca, plana ve backlog'a kaydeder. Ses, görsel ya da kod üretmez.
when_to_use: Serkan /hayat-bilgisi yazar ya da Hayat Bilgisi moduna konu, dal ya da başlık eklemek ister ("yemeğe yeni başlık ekleyelim", "uyku için bir hikâye planla", "diş fırçalamayı öğretelim").
argument-hint: "[Ana konu > Alt dal > Başlık]"
---

Bir seferde bir başlık planlanır (D-076..D-079). Ana oturumda çalış; alt ajan soru soramaz. **Teyitten önce repoda hiçbir dosya değişmez.**

## Önce oku
- `content/life/tree.json`: ağaçta olanlar. `content/life/<başlık id>.json` varsa başlık hazırdır.
- `docs/plans/F10/F10-agac.md`: öneriler ve beş içerik kuralı. Kurallar burada yinelenmez, oradan uygulanır.
- `src/content/life.ts` → `BEAR_FACES`: kullanılabilen Ayıcık pozları (tabloda "yüz"). `src/domain/learn.ts` → `MOVE_KEYS`: hareket türleri.
- Aynı daldaki son metin tablosu (`docs/plans/*/*-<başlık id>.md`): cevap yolu ve hareket ondan farklı seçilir.

## Sorular (AskUserQuestion)
Önerilen seçenek ilk sırada ve "(Önerilen)" ile. Bir soruda en çok 4 seçenek olur: fazlası varsa hepsini mesajda say, en uygun 4'ünü seçenek yap, gerisi "Other" ile gelir. Soru, ekranda tek başına anlaşılmalı.

**1. Yer.** Ana konu → alt dal → başlık, sırayla sorulur; her soru öncekinin cevabına bağlıdır. Seçenekler ağaçtakiler ve henüz girmemiş önerilerdir. Komutla gelen basamak sorulmaz. Ağaçta zaten olan başlık seçilirse söyle ve başka başlık sor.

**2. Ne ve neden** (tek tur, 4 soru; seçenekler o başlığa özel yazılır):
- Dalda hangi davranışlar, hangi sırayla öğretilsin (çoklu seçim)? Her biri ayrı bölümdür (D-081); bu turda sıradaki planlanır, öbürleri kayıtta `F10-agac.md`'ye sırayla yazılır. Sıra orada varsa bu soru sorulmaz.
- Neyi sevdirelim: tadı ya da dokusu, birlikte olmak, kendi başarmak, rahatlamak?
- Çocuk bugün ne yapıyor: reddediyor, yeni tanışıyor, acele ediyor, zaten seviyor?
- Ayıcık'ın başına ne geliyor (hikâyenin durumu)?

**3. Biçim** (tek tur, 4 soru):
- Sahnedeki nesneler (çoklu seçim). Repoda olan ile yeni gereken ayrı yazılır.
- Evet/hayır sorusu (bölümde bir tane; fazlası istenirse sonraki bölümlere dağıtılır).
- Hareket: var olan türlerden biri ya da yok.
- Kapanış.

## Metin tablosu
İskelet (15-18 ses satırı): açılış (Ayıcık ve durum) → nesneyle tanışma → davranış, küçük parçalarla (6-7 adım) → soru, iki sıcak karşılık → sevdiren an → kapanış → hareket isteği ve kapanışı. Ton: kısa, sıcak, 2 yaşın bildiği sözcükler; cümle en çok 10 sözcük; aynı kalıp yinelenmez (D-035). `{ad}, ` yalnız satır başında, bölümde 1-2 kez.

Dosyanın biçimi (F10-D ve sonraki üretim işleri bunu okur):

```
# <iş>-<başlık id>: <Ana konu> → <Alt dal> → <Başlık>
**Onay:** Serkan onayladı, <tarih>.
**Davranış:** … **Sevdirilen:** … **Çocuk bugün:** …

| # | tür | satır | metin | yüz | nesne |
|---|---|---|---|---|---|
| 1 | hikâye | bite-open | {ad}, bak! Ayıcık sofrada. | normal | - |
| 2 | soru: halves | bite-question | Sen de ekmek sever misin? | normal | learn/bread.svg |
|  | evet | bite-yes | Ne güzel! | | |
|  | hayır | bite-no | Olsun, sonra yine bakarız. | | |
| 3 | hareket: mime | bite-request | Hadi Ayıcık gibi çiğne! | normal | - |
|  | kapanış | bite-done | Ne güzel çiğnedin! | | |

**Yeni görseller:** … **Ses:** <n> kayıt (sınır 22 çağrı, D-079).
```

- Başlık, dal ve konu `id`'si İngilizce, küçük harf, tireli ve ağaçta tektir; satır `<başlık id>-…`.
- Cevap yolu: `shapes`, `triangle`, `keys` ya da `halves`. Nesne `public/assets/img/` altındaki yoldur; repoda yoksa `life/<ad>.svg (yeni)`.
- `normal`: Ayıcık oturur, yanında nesne olabilir. Öbür pozlar eylemi kendi nesnesiyle gösterir (`chewing`'de elinde ekmek var): nesne sütunu `-` kalır (D-080).
- `BEAR_FACES`'te olmayan bir poz gerekiyorsa uydurma: `normal` ile yaz, gereken pozu Serkan'a not et.

## Denetim (teyitten önce)
1. Tabloyu oturumun geçici klasörüne yaz, sonra:
   `python3 -I .claude/skills/hayat-bilgisi/denetle.py <geçici tablo.md>`
   Biçimi, yasak kalıpları, riskli yiyecekleri, görselleri ve olası kişi adlarını tarar; repoda iz bırakmaz. `SORUN` varken teyit sorma, metni düzelt.
2. Tarama anlamı yakalayamaz. Beş içerik kuralını tek tek kendin de oku: zorlama ya da korku var mı, "hayır" sıcak mı, Ayıcık yerken oturuyor mu, lokma yumuşak ve küçük mü?

Mesajda göster: tablo (`satır` sütunu olmadan), ses satırı sayısı, yeni görseller, beş kuralın sonucu.

## Teyit
"Onayla ve kaydet" / "Metni düzelt" / "Baştan planla" / "Vazgeç". Metinleri "Onayla ve kaydet" seçeneğinin önizlemesine de koy. Yalnız ilk seçenek dosya yazar. Düzeltmeden sonra denetim ve teyit yeniden yapılır.

## Kayıt (yalnız teyitten sonra)
Önce `git status`: temiz değilse ya da başka işin dalındaysan dur ve söyle. Güncel main'den `claude/hayat-bilgisi-<başlık id>` dalı aç.
1. `content/life/tree.json`: başlık (gerekirse dal ve konu), oynama sırasındaki yerine. **Bölüm dosyası yazma**: dosya, başlığı hazır yapar.
2. Metin tablosu ve backlog:
   - Başlık bekleyen bir işin planında geçiyorsa (`F10-S2.md`'deki dört başlık) → `docs/plans/F10/F10-D-<başlık id>.md`, yeni iş açılmaz. Dördü de onaylanınca F10-S2 `done` olur.
   - Yeni başlık → `docs/backlog.json`'a iş: sıradaki harf, `planned`, sahibi `claude`, `deps: ["F10-S1"]` (tarz önce çocukla denenir), risk `low`; kısa plan `docs/plans/<faz>/<iş>.md` ve tablo `docs/plans/<faz>/<iş>-<başlık id>.md`. F10 kapandıysa fazı `/yeni-is` 2. adımındaki gibi sor.
3. Doğrula: `denetle.py` kaydedilen tabloyla, `pnpm exec vitest run src/content/life.test.ts src/domain/life.test.ts`, `pnpm exec prettier --check content/life/tree.json docs/backlog.json`.
4. "Bir başlık daha?" diye sor. Evetse aynı dalda baştan başla. Hayırsa tek `docs(hayat-bilgisi): …` PR'ı aç; birleştirme `github.merge` kuralıyla.

Sonunda söyle: ağaçta nereye eklendi, hangi iş üretecek, oyunda ne zaman görünecek.

## Çocuğun adı (D-036)
Ad sorma. Serkan cevabında ad yazarsa yineleme: metinde `{ad}`, gerisinde "çocuk" yaz. `denetle.py`'nin "ad olabilir" uyarısını tek tek değerlendir. Dal adında, commit ve PR metninde de ad olmaz.

## Dur ve sor
Repo dışına yazma, ağ isteği, ses üretimi ya da içerik kuralında istisna gerekirse.

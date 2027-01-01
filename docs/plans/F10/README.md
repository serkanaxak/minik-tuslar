# F10 — Hayat Bilgisi modu

## Amaç
2 yaşındaki çocuk Ayıcık'ın mini hikâyeleriyle yemek, uyku, oyun ve temizlik alışkanlıklarını tanır (D-076, spec mod 7). Serkan ağaca skill ile yeni başlık planlar (D-077). İngilizce anlatım, ikinci yaş seviyesi ve hikâye ilerlemesinin saklanması bu fazda yok.

## Çıkış ölçütleri (doğrulanabilir)
1. Birim: hazır olmayan başlık ne oyunda ne ayarlarda görünür; hazır başlık yoksa mod hiç görünmez; eski kayıtlar aynen okunur (F10-A).
2. Skill bir başlığı sorularla planlar, teyitten önce hiçbir dosya yazmaz; sonra ağaca, metin tablosuna ve backlog'a yazar, doğrulama yeşildir (F10-B).
3. Serkan sahne taslağını uygulamadan önce seçti; var olan öğrenme e2e'leri değişmeden yeşil (F10-C).
4. E2E (tek smoke): ayarlardan mod ve üç basamak seçilir, hikâye sırayla ilerler, soru ve hareket çalışır (F10-D).
5. 4 deneme bölümü görsel ve sesli, metinleri Serkan onaylı (F10-S2, F10-D).
6. F10-S1: Serkan çocukla cihazda denedi.

## Sıra
**F10-A → F10-B → F10-C → F10-S2 → F10-D → F10-S1.** Paralel yürümez: A ve C ayar kuralına, B ve D aynı ağaca dokunur. F10-E, F10-F ve F10-G, F10-S2'yi beklemeden yapılır, F10-D'den önce biter.

## İşler
| id | başlık | touches | sözleşmeler | risk |
|---|---|---|---|---|
| F10-A | Ağaç, hikâye adımları, seçim kuralları | `content/life/`, `src/content/`, `src/domain/`, `docs/data-model.md` | aşağıdaki "Ağacın biçimi"; oynama sırası ve önyükleme saf işlev | high |
| F10-B | Planlama skill'i | `.claude/skills/hayat-bilgisi/` | metin tablosu biçimi (F10-D ve sonraki başlıklar bunu okur) | low |
| F10-C | Mod ekranı ve sahne | `src/game/`, `src/App.tsx`, `src/domain/settings.ts`, `src/content/`, `src/parent/`, `src/i18n/`, `src/style.css`, `public/assets/img/life/`, `assets/LICENSES.md`, `docs/plans/F10/taslak/` | Ayıcık yüzlerinin listesi (skill ve içerik kullanır) | high |
| F10-S2 | 4 bölümün metinlerini skill ile planlamak (Serkan) | `content/life/tree.json`, `docs/plans/F10/` | onaylı metin tablosu F10-D'nin girdisidir | low |
| F10-E | Çiğnemek'in çizimleri: yemekler, çatalla yiyen Ayıcık | `public/assets/img/life/`, `scripts/img/`, `src/content/life.ts`, `assets/LICENSES.md`, `docs/plans/F10/F10-D-bite.md` | `eating` pozu `BEAR_FACES`'e girer | low |
| F10-F | Uyku'nun çizimleri: ay, esneyen Ayıcık | `public/assets/img/life/`, `scripts/img/`, `src/content/life.ts`, `assets/LICENSES.md`, `docs/plans/F10/F10-D-yawn.md` | `yawning` pozu `BEAR_FACES`'e girer | low |
| F10-G | Oyuncakları toplamak'ın çizimleri: boş ve dolu sepet | `public/assets/img/life/`, `assets/LICENSES.md`, `docs/plans/F10/F10-D-toys.md` | - | low |
| F10-D | 4 deneme bölümü: içerik, görsel, ses | `content/life/`, `public/assets/img/life/`, `public/assets/audio/tr/learn/life/`, `scripts/audio/`, `src/content/`, `assets/LICENSES.md`, `tests/e2e/` | sonraki başlık yalnız içerik, görsel ve sesle gelir, kod değişmez | high |
| F10-S1 | Cihaz denemesi (Serkan) | - | kontrol listesi | low |

F10-S2 sonradan eklendi: skill Serkan'a soru sorar, bunu alt ajan yapamaz. Ayrı iş olunca `/devam` onaysız metinle üretime geçemez.

## Ağacın biçimi (D-078)
- `content/life/tree.json`: ana konu → alt dal → konu başlığı; her basamakta `id` (İngilizce, küçük harf, tireli) ve `label` (Türkçe). Dizideki sıra oynama sırasıdır. Skill yalnız bu dosyaya dokunur.
- `content/life/<başlık id>.json`: bölümün adımları ve hareketi. **Bu dosya varsa başlık hazırdır**; ayrı "hazır" bayrağı yok, unutulmaz. Test, dosyası olan başlığın bütün ses, görsel ve lisans satırlarını ister; yarım bölüm birleşemez.
- `content/life/common.json`: giriş, yönergeler, "Hadi devam edelim.", bitiş. Girişten başkası renkler konusunun hazır sesini `from` ile çalar (D-059): 1 yeni kayıt.
- Adım: metin + sahne (Ayıcık'ın yüzü, isteğe bağlı nesne görseli). Hikâye adımı, bir evet/hayır sorusu, en çok bir hareket.
- Ses `assets/audio/tr/learn/life/age2/<satır>.mp3`, satır id'si `<başlık>-…`. Yeni görsel `assets/img/life/`.

## Var olanla ilişki
| konu | var olan | bu fazda |
|---|---|---|
| Motor | `domain/learn.ts`, `learnRunner.ts` | aynısı; yalnız bölüm sıralaması ve sahne eklenir |
| Ayar | `learn: {…}` | yeni `mode: "life"` ve ayrı `life: { topic, branch, heading }`; `learn` ve kayıtlı profiller değişmez |
| "Bitince" ve hareket ayarı | `learn.onEnd`, `learn.moves` | ortak kullanılır, ikinci ayar yok |
| Rehber (`companion`) | bölüm modunda seçilir | burada etkisiz: kahraman hep Ayıcık |
| Adla hitap | `{ad}` yer tutucusu (D-036) | aynı |

## Oynama kuralı (D-079, Serkan onayladı)
Seçim yoksa ağaçtaki bütün hazır başlıklar sırayla. Ana konu, alt dal ya da başlık seçilirse yalnız onun altındakiler oynanır; "sıradaki" bunların içinde başa sarar, "oyun bitsin" bir kez oynayıp bitirir. Uyku seçen ebeveyne akşam oyun bölümü gelmez.

## Riskler
- Ağaç büyüdükçe önbellek büyür: bölüm başına ~0,6 MB (hesap). 4 bölümle ~37 → ~40 MB. `life/` toplamı 10 MB'a varınca (~16 bölüm) indirme biçimi Serkan'a sorulur; sınır testtedir.
- "Hepsi" seçiliyken bütün sesler çözülürse bellek şişer: yalnız ilk bölüm çözülür, kalanlar bekletilir (`holdClips`, D-068'deki yol).
- Oyuncak ayının ağzı ve göz kapağı yok; çözüm F10-C'de seçildi: eyleme göre poz (D-080).
- F10-D'ye dek yayında mod görünmez; ekranın uçtan uca testi bu yüzden F10-D'dedir.

## Onaylı sınır (Serkan, 2026-12-29)
Gemini: bölüm başına en çok 22 çağrı, ortak giriş 2, ilk parti toplam 90. Ayrıntı F10-D.md.

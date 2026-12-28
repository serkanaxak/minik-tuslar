# Veri modeli

Sunucu yok. Bütün veri tarayıcıda, IndexedDB'de (veritabanı adı `minik-tuslar`) tutulur. Sahibi cihazdır, cihazdan dışarı gönderilmez.

## Depolar (object store)

### `profiles`
| alan | tür | not |
|---|---|---|
| id | string (uuid) | anahtar |
| name | string | çocuğun adı; kişisel veri, yalnızca ekranda (ebeveyn ekranı) gösterilir, en çok 40 karakter |
| color | string | favori renk (token adı) |
| companion | string | rehber/eşlikçi karakter kimliği (D-073): `teddy-bear`, `cat`, `dog`, `rabbit`, `panda`, `robot`; boş ya da bilinmeyen → `teddy-bear` |
| gender | `null \| "girl" \| "boy"` | isteğe bağlı, varsayılan null |
| genderAffects | `"none" \| "character" \| "suggestions"` | varsayılan "none" |
| settings | ProfileSettings | aşağıda |
| createdAt | number | |

### ProfileSettings (profil içinde)
- `mode`: `"next" \| "letter" \| "levels" \| "learn" \| "life"` (`"life"` Hayat Bilgisi; hazır başlık yoksa varsayılana normalleşir)
- `topics`: `("animals"\|"colors"\|"vehicles"\|"numbers")[]`
- `order`: `"mixed" \| "byTopic"` (varsayılan `"mixed"`; birden çok konuda öğe sırası, D-029)
- `language`: `"tr" \| "en" \| "both"`
- `voice`: `"files" \| "tts" \| "parent"`
- `cooldownMs`: 0-3000, varsayılan 2000; `everyKeyNew`: boolean
- `sessionMinutes`: number \| null (varsayılan 10)
- `wrongKeySound`: boolean (varsayılan false)
- `pointerLock`: boolean (varsayılan true; eksik/bozuk → true). Oyunda fare imleci pencereden çıkmasın (Pointer Lock, D-047); Esc bırakır, dokunmatikte ve desteklemeyen tarayıcıda etkisiz.
- `learn`: `{ topic: "colors", subtopic: string \| null, age: number, onEnd: "next" \| "stop", moves: boolean, letterSound: "name" \| "sound" }`, varsayılan `{ "colors", null, 2, "next", true, "name" }` (D-033, D-040). `letterSound`: 3 yaşta harfin okunuşu, adı ("ke") ya da kısa sesi ("k") (D-058; eksik/bozuk → `"name"`). `moves`: isteğe bağlı hareket adımları (D-048, D-053; eksik/bozuk → true). `topic` öğrenme konusu, `topics`'ten bağımsız (`LEARN`deki konular; eksik/bilinmeyen → `colors`). `letters` (Harfler, F8-C, D-059) yalnız öğrenme konusudur, yalnız 3 yaşta; serbest modun `topics` listesinde yoktur. `subtopic` konudaki öğe id'si ya da içerikteki grup id'si (null = karışık); bilinmeyen değer varsayılana normalleşir. `age` konuda o yaşın anlatımı yoksa var olan ilk yaşa düşer. Öğrenme ilerlemesi saklanmaz. 3 yaşta profildeki `name`'in ilk harfi (NFC, baş boşluk atılır, Türkçe büyük harf; Â→A, Î→İ, Û→U; Ğ dışında 28 harf) oyun kurulurken okunur ve sıraya kendi adı soruları eklenir (F8-E, D-055, D-056); harf saklanmaz, ses istekleri addan bağımsızdır. Harfler'de bu harf 9 harften biri değil ve ad harfi içeriğinde varsa, o harfin bölümü de sıraya ikinci olarak girer (F8-F, D-067): soruları o bölüme taşınır (karışıkta yerleri aynı), kayıtlı `subtopic` değişmez.
- `life`: `{ topic: string \| null, branch: string \| null, heading: string \| null }`, varsayılan hepsi `null` (D-079). `content/life/tree.json` id'leri; `null` = o basamakta hepsi. Yalnız seçimin altındaki hazır başlıklar oynanır. Eksik/bozuk kayıt varsayılanı alır; bilinmeyen ya da hazır olmayan basamak ve altı `null` olur. `learn.onEnd` ve `learn.moves` bu modda da geçerlidir. İlerleme saklanmaz; veritabanı sürümü değişmedi.

### `progress`
| alan | tür | not |
|---|---|---|
| profileId | string | anahtar parçası |
| levelId | string | anahtar parçası |
| completedAt | number \| null | |
| bestCorrect | number | |

Bölüm modu (F3-D): geçilen hazır bölümün kaydı `profileId: "default"`, `levelId: "b1".."b5"`. Oyun `completedAt`'i sayı olmayan ilk bölümden başlar, hepsi geçildiyse B5'ten. "Baştan başla" yalnız ilerleme kayıtlarını (hazır ve özel) siler.

### `customLevels`
| alan | tür | not |
|---|---|---|
| id | string | anahtar |
| profileId | string \| null | null ise tüm profiller |
| name | string | |
| topic | string | |
| keys | string[] | `KeyboardEvent.code` değerleri |
| goal | number | geçmek için doğru basış |

Özel bölüm (F3-C, D-074): `id` = `custom-` + 36 tabanında zaman (anahtar sırası = eklenme sırası), `profileId: null`, `topic` = `animals|colors|vehicles|numbers`, `keys` 1-4 tuş, `goal` 1-20, `name` en çok 30 harf. Geçilince `progress`'e `profileId: "default"`, `levelId: id` yazılır. Bozuk kayıt okunurken atlanır; silme ilerlemeyi de siler.

### `recordings`
| alan | tür | not |
|---|---|---|
| itemId | string | anahtar parçası (ör. `animals.cow`) |
| lang | `"tr" \| "en"` | anahtar parçası |
| blob | Blob | ebeveyn ses kaydı |

Çocuğun ad sesi (F6-E, D-037): `itemId: "learn.name"`, `lang: "tr"`; içe aktarılan dosya ya da mikrofon kaydı, özgün haliyle (≤ 2 MB). Çalarken sessizlik kırpılır, en çok 2 sn çalınır, ses tavanı uygulanır. Hazır ad paketinden seçilen ses de (F7-E, D-043) aynı kayda yazılır ve var olanın yerine geçer; paketin kendisi saklanmaz. Kayıt yoksa `{ad}` satırları adsız çalar. Kişisel veridir: dışa aktarılmaz.

### `app` (tek kayıt)
- `activeProfileId`, `parentLock`: `{ corner: true, secretCombo: string \| null }`
- `howToSeen`: boolean, isteğe bağlı; yok ya da false ise ilk "Oyuna başla" "Nasıl oynanır"ı gösterir ve (`setupDone` da yoksa) başlat ekranındaki ayarlar kilitsiz açılır (D-040, F6-G)
- `setupDone`: eski kurulum bayrağı (D-029); F6-G'den sonra yazılmaz, yalnız ayarlar kilidi için okunur (true ise kilitli)

## İçerik (repoda, salt okunur)
`content/<topic>.json`: `{ id, tr, en, letterTr, letterEn, image, sound? }` öğeleri; renkte ayrıca `hex` ve `altImage` (D-025), sayıda `value` (1-10). `sound` = `assets/sfx/<topic>/<id>.mp3` (D-022). Ses ve görsel dosyaları `public/assets/` altında, lisansları `assets/LICENSES.md` dosyasında. Yollar sözleşmeyle (D-014): görsel `assets/img/<topic>/<id>.<ext>`, kelime sesi `assets/audio/<lang>/<topic>/<id>.mp3`; öğe anahtarı `<topic>.<id>`.

Harfler içeriği (`content/learn-letters.json`): tek seviye (`age` 3, `letters: true`), alt konu = harf (`label` büyük harf). Tanıtım, özet, giriş ve bitişte `image` yerine `glyph` (yazıyla çizilen harf). `from: "<konu>/age<yaş>/<satır>"` olan satır başka konunun sesini çalar (harf satırında seçili okunuşla), kendi dosyası yoktur. Yeni sesler `assets/audio/tr/learn/letters/age3/`.

Ünsüz söylenen satırın iki dosyası vardır (`<satır>.mp3` adıyla, `<satır>-sound.mp3` kısa sesiyle); ünlü satırı tek dosyadır (D-068).

Ad harfi bölümleri (`content/learn-own-letters.json`, F8-F): `age` 3, `sections[] = { id, letter, steps }`; 9 harfin dışındaki harfler. Seviyenin alt konu listesinde ve ayarlarda yoktur. Sesler `assets/audio/tr/learn/own-letters/age3/`, hareketleri `content/learn-moves.json` içinde `own-letters` altında. Harfler + 3 yaşta bütün bölümlerin ses ve görselleri, ad ne olursa olsun, aynı sırayla istenir ve çözülmeden bekletilir (D-068).

Hayat Bilgisi (`content/life/`, D-078): `tree.json` = `{ topics: [{ id, label, branches: [{ id, label, headings: [{ id, label }] }] }] }`, dizi sırası oynama sırası. `<başlık id>.json` = `{ steps, move? }`; dosyası olan başlık hazırdır. Adım `{ id, kind: "story"\|"question", text, face, image? }`, soruda `answer`, `yes`, `no`; hareket `{ type, face, image?, request, done }`. `common.json`: giriş, yönergeler, "Hadi devam edelim.", bitiş; giriş dışındakiler `from` ile renklerin sesini çalar. Satır id'si `<başlık>-…`, ses `assets/audio/tr/learn/life/age2/<id>.mp3`, yeni görsel `assets/img/life/`.

## Erişim kuralları
- Ebeveyn kilidi açılmadan `profiles`, `customLevels` ve `recordings` için yazma ekranı açılmaz. Tek istisna: ilk oyundan önce (`howToSeen` ve `setupDone` yokken) ayar ekranı kilitsiz açılır (D-040).
- Dışa aktarma ya da ağ isteği yok. Service worker yalnızca kendi dosyalarını önbelleğe alır.

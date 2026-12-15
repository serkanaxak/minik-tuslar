# F6-B — Öğrenme modu kuralları ve ayarları (saf)

## Ne ve neden
Kurallar `src/domain/`'de saf, önce test (kural 5). Arayüzde mod seçeneği açılmaz (F6-D).

## Kapsam
- Ayarlar (D-033): `GameMode` + `"learn"`; `learn: { subtopic, age, onEnd }`, varsayılan `{ null, 2, "next" }`. Normalleştirme: bilinmeyen değer → varsayılan; anlatımlı konu seçili değilse mod → `next`.
- `learnTopic(settings)`: seçili konulardan anlatımı olan ilki ya da null.
- `learnScript(level, settings)` (D-034, rastgelelik yok). Giriş bir kez.
  - Alt konu seçili: bölüm = o rengin adımları (`color`, örnekler, soru, `recap`). `next` → sıradaki renk, sondan başa.
  - Karışık: tek bölüm; tur k'de içerik sırasıyla her renkten k. örnek, örneği kalmayan renk atlanır. Örnek birimi = `name` + `fact` + (varsa) ardındaki `question`. `color` rengin ilk örneğinden önce bir kez; `recap` karışıkta yok. `next` → bölüm baştan, girişsiz.
- `learnPress(state, now, input, settings, script)`: D-021. Adım `max(cooldownMs, holdUntil)` kalır, bu sürede `bubble`; `everyKeyNew` yok sayılır. Bölüm sonunda `next` → sıradaki bölüm; `stop` → `outro`, sonra `finished`, ardından hep `bubble`.
- Soru durumu (D-036), girdi `{ kind: "yes" | "no" | "other" }`:
  - Ses bitene kadar her girdi `bubble`. Sonra `yes`/`no` → `answer` (adımın `yes`/`no` satırı); cevap satırı da D-021 ile kalır, sonraki basış akışı sürdürür.
  - `other` → `bubble` + `hint` (2 sn'de en çok bir). 3. `other` ya da 15 sn cevapsız (`tick(now)`) → `noAnswer` satırı, soru kapanır. Kendiliğinden yeni adım yok.
- `answerMode(question, touch)` (D-037): dokunmatikte hep `shapes`, yoksa sorunun `answer` alanı. `inputKind(mode, input)`: `shapes` → evet/hayır şekli; `keys` → Boşluk = yes, Enter = no; gerisi other.
- Satır sesi: `lineClips(line, nameClip)` → `{ad}` varsa ad parçası (varsa) + satırın adsız sesi (D-036).
- `preloadPlan`: adım görselleri ve sesleri oynama sırasıyla; `learnClipPath(lang, topic, age, lineId)` (D-032).
- data-model: `learn` alanları.

## Kabul ölçütleri
- Serbest modlar değişmez; eski ayar kaydı normalleşir.
- Saat dışarıdan gelir; rastgelelik yok.

## Testler (risk: high, önce test)
- Normalleştirme: `learn` eksik/bozuk; renk seçili değil → `next`.
- `learnScript`: seçili sarı sırası; karışıkta tur sırası, soru örneğiyle birlikte, `recap` yok, giriş tek.
- `learnPress`: anlatıcı konuşurken baloncuk; evet/hayır ikisi de `answer`; ses bitmeden cevap sayılmaz; `other` → `hint` sınırı; 3 `other` ya da 15 sn → `noAnswer`; `next`/`stop`, `finished`.
- `answerMode`/`inputKind`: dokunmatikte tuş sorusu şekle döner; şekil sorusunda Boşluk other.
- `lineClips`: ad parçası var/yok; `{ad}` olmayan satır tek parça.

## Dur ve sor
- Cevap yolu kuralı (D-037) içerikle çelişirse.
- IndexedDB sürümü değişmek zorunda kalırsa; sakinlik kuralı gevşerse.

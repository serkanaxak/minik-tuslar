# F6-B — Öğrenme modu kuralları ve ayarları (saf)

## Ne ve neden
Öğrenme kuralları `src/domain/`'de saf, önce testle (kural 5). Ekran F6-D'de; bu iş arayüzde mod seçeneği açmaz (yarım mod görünmesin).

## Kapsam
- Ayarlar (D-033): `GameMode` + `"learn"`; `ProfileSettings.learn: { subtopic: string | null, age: number, onEnd: "next" | "stop" }`, varsayılan `{ null, 2, "next" }`. `normalizeSettings`: bilinmeyen alt konu → null; olmayan yaş → ilk yaş; bilinmeyen `onEnd` → `next`; anlatımlı konu seçili değilse mod → `next`.
- `learnTopic(settings)`: seçili konulardan anlatımı olan ilki (`TOPICS` sırası) ya da null.
- `learnScript(level, settings)`: bölümler ve adımları; rastgelelik yok (D-034). Giriş adımı oyunda bir kez, en başta.
  - Alt konu seçili: bölüm = o rengin adımları (`color`, sonra örnek çiftleri). `next` → içerik sırasıyla sıradaki renk, sondan başa sarar.
  - Karışık (alt konu null): tek bölüm, örnekler iç içe. Tur k'de içerik sırasıyla her renkten k. örnek (`name` + `fact` çifti); örneği kalmayan renk o turda atlanır, sarma yok. Rengin ilk örneğinden hemen önce o rengin `color` adımı bir kez. `next` → bölüm baştan (giriş yok, renk adımları yeniden).
- `learnPress(state, now, settings, script)`: D-021 kuralı. Adım `max(cooldownMs, holdUntil)` kadar kalır, bu sürede `bubble`; `everyKeyNew` yok sayılır. Sonra sıradaki adım (`showStep` + adımın rengi, `hex`). Bölüm sonunda: `next` → sıradaki bölüm; `stop` → kapanış adımı (`outro`), sonra `finished`, ardından her basış `bubble`.
- `preloadPlan`: öğrenme modunda adım görselleri ve ses yolları oynama sırasıyla; `learnClipPath(lang, topic, age, stepId)` (D-032).
- `docs/data-model.md`: `learn` alanları.

## Kabul ölçütleri
- Serbest modların davranışı ve testleri değişmez; eski ayar kaydı (`learn` yok) varsayılana normalleşir.
- Saat dışarıdan gelir; rastgelelik yok.

## Testler (risk: high, önce test)
- `normalizeSettings`: `learn` eksik/bozuk; mod `learn` + renk seçili değil → `next`; bilinmeyen alt konu → null.
- `learnScript`: sarı seçili → giriş, sarı adımları, sonra turuncu…; karışık → ilk adımlar giriş, kırmızı rengi, kırmızı 1. örnek, turuncu rengi, turuncu 1. örnek…; 2. turda renk adımı yok; eşit olmayan örnek sayısında kısa renk atlanır; her örnek bir kez; giriş tek.
- `learnPress`: ilk basış giriş; ses bitmeden basış baloncuk; `holdUntil` yoksa `cooldownMs`; alt konu sonunda `next`/`stop`; `finished` sonrası hep baloncuk; `everyKeyNew: true` anlatıcıyı kesmez.
- `preloadPlan` öğrenme: yalnız gerekli görseller ve ses yolları; serbest mod çıktısı değişmedi.

## Dur ve sor
- İç içe sıranın 2 yaş için karışık geldiği anlaşılırsa (F6-S1, D-034).
- IndexedDB sürümü değişmek zorunda kalırsa.
- Sakinlik kuralını gevşetmek gerekirse.

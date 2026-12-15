# F6-D — Öğrenme ekranı, kurulum ve ayar formunda öğrenme

## Ne ve neden
F6-B kurallarını çocuk ekranına ve ebeveyn ayarlarına bağlar; mod seçeneği bu işle görünür olur. Ayrıntı F6-B birleşince güncellenir (rolling wave).

## Kapsam (kısa)
- `src/game/Learn.tsx`: tek ana görsel (`data-testid="item"`, `data-step-id`), arka plan adım renginin açık tonu (≥ 600 ms geçiş), baloncuk, köşe kilidi, tam ekran davranışı `Game` ile aynı. Ortak parçalar gerekirse küçük bileşenlere ayrılır; `Game` davranışı değişmez.
- Soru adımı (D-036, D-037): cevap yolu `shapes` ise ekranın altında iki büyük şekil (≥ 120 px, aralarında ≥ 48 px; evet yeşil yuvarlak, hayır mavi kare); `keys` ise aynı yerde Boşluk ve Enter tuşunun sakin çizimi (dokunulmaz). Ses bitene kadar soluk, sonra yavaşça belirgin; `hint` tek yumuşak parlama; yanıp sönme yok. Hedefe dokunma/tıklama girdi olur, sahnenin geri kalanı `other`.
- Yönerge satırı cevap yoluna göre: `instructionShapes` ya da `instructionKeys`. Dokunmatik = `pointer: coarse` ve `hover: none`. 15 sn sayacı bileşende, kural domain'de.
- `AudioPort.playClips(paths)`: parçaları D-021 aralığıyla sırayla çalar (ad parçası + satır), toplam süreyi döndürür; tavan ve "yeni çağrı eskiyi keser" aynı. Ses yoksa adım `cooldownMs` kalır.
- Bitiş (D-034): "Bugünlük bu kadar.", ekran yavaşça kararır (≥ 3 sn, tek yönlü), basış yalnız baloncuk; köşe kilidi çalışır.
- Önyükleme: ilk ~12 adım hemen, kalanı oynama sırasıyla arka planda.
- `App`: mod `learn` iken `Learn`; `gameKey` öğrenme ayarlarını içerir.
- Kurulum (D-033): konu → mod (Öğrenme; renk seçili değilse kapalı + kısa açıklama) → alt konu (8 renk + "Karışık") ve yaş → oyna; serbest modda dil adımı aynı.
- Ayar formu: öğrenmede alt konu, yaş, "Alt konu bitince: sıradaki / oyun bitsin". Metinler `tr.ts`/`en.ts`. WCAG AA, klavyeyle.

## Kabul ölçütleri
- README çıkış ölçütü 3, 4 ve 6. Serbest modların e2e'leri değişmeden geçer.

## Testler (risk: high)
- Birim: `playClips` (sahte ses bağlamı): sıra, süre, kesme, tavan.
- E2E (`page.clock`): kurulum → öğrenme → sarı → adımlar; anlatıcı konuşurken baloncuk; tuş sorusunda Boşluk → evet, Enter → hayır; şekil sorusunda kare → hayır; mobil boyutta tuş sorusu şekille gelir; hiçbir şey → 15 sn sonra `noAnswer`; sarı bitince turuncu; "oyun bitsin"; mobil boyutta hedefler ≥ 120 px; yalnız aynı origin istekleri.

## Dur ve sor
- Hedefler küçük ekranda ana görselle çakışırsa.
- Bitiş ekranı ya da kurulum akışı D-033/D-034/D-036 ile çelişirse.

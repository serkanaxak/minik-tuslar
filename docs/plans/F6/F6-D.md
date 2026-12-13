# F6-D — Öğrenme ekranı, kurulum ve ayar formunda öğrenme

## Ne ve neden
F6-B kurallarını çocuk ekranına ve ebeveyn ayarlarına bağlar; mod seçeneği bu işle görünür olur. Ayrıntı F6-B birleşince güncellenir (rolling wave).

## Kapsam (kısa)
- `src/game/Learn.tsx`: tek ana görsel (`data-testid="item"`, `data-step-id`), arka plan alt konunun açık tonu (≥ 600 ms geçiş), baloncuk, köşe kilidi, tam ekran davranışı `Game` ile aynı. Ortak parçalar (köşe, baloncuk) gerekirse küçük bileşenlere ayrılır; `Game` davranışı değişmez.
- `AudioPort.playClips(paths)`: dosyaları D-021 aralığıyla sırayla çalar, toplam süreyi döndürür; tavan ve "yeni çağrı eskiyi keser" aynı. Ses yoksa adım `cooldownMs` kalır.
- Bitiş (D-034): "Bugünlük bu kadar." çalınır, ekran yavaşça kararır (≥ 3 sn, tek yönlü, yanıp sönme yok), basış yalnız baloncuk; köşe kilidi çalışır.
- Önyükleme: ilk ~12 adım hemen, kalanı oynama sırasıyla arka planda.
- `App`: mod `learn` iken `Learn`; `gameKey` öğrenme ayarlarını içerir; önyükleme öğrenme planından.
- Kurulum (D-033): konu → mod (Öğrenme, seçili konularda renk yoksa kapalı + kısa açıklama) → öğrenmede alt konu (8 renk + "Karışık") ve yaş ("2 yaş", tek seçenek) → oyna; serbest modda dil adımı aynı.
- Ayar formu: öğrenmede alt konu, yaş ve "Alt konu bitince: sıradaki / oyun bitsin"; dil ve sıra gizli. Metinler `tr.ts`/`en.ts`. WCAG AA, klavyeyle.

## Kabul ölçütleri
- README çıkış ölçütü 3 ve 4.
- Serbest modların e2e'leri değişmeden geçer.

## Testler (risk: high)
- Birim: `playClips` (sahte ses bağlamı): sıra, süre, kesme, tavan.
- E2E (`page.clock` ile): kurulum → öğrenme → sarı → adımlar sırayla; ses süresince baloncuk; sarı bitince turuncu; "oyun bitsin" ile bitiş; yalnız aynı origin istekleri.

## Dur ve sor
- Bitiş ekranı ya da kurulum akışı D-033/D-034 ile çelişirse.
- Adım geçişleri sakinlik kuralını zorlarsa (hızlı art arda değişim).

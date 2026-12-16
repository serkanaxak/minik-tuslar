# F6-H — Serbest modlarda arada bir adla hitap

## Ne ve neden
Serkan: anlatıcı serbest modlarda (sıradaki, harfe göre) da çocuğa arada bir adıyla seslensin ("{ad}, bak!"), sakin biçimde (D-041). Ad sesi yoksa hiçbir şey değişmez.

## Kapsam
- Saf kural `nameCallDue(shownCount)`: oyunda gösterilen her 5. öğede (5, 10, 15…) true; deterministik.
- Ses dizisi (D-021): hitap sırasında dizi = ad parçası + "bak!" + öğenin olağan parçaları (TR/EN kelime, doğal ses), parçalar arası 300 ms. Öğe dizi bitene kadar kalır.
- Dil: `tr` ve `both` → TR "Bak!"; `en` → EN "Look!". Ad parçası hep aynı kayıt.
- Ad sesi yoksa (`recordings` `learn.name` boş) `nameCallDue` yok sayılır; dizi bugünküyle aynı (test).
- Sesler: `assets/audio/tr/common/look.mp3` ("Bak!") ve `assets/audio/en/common/look.mp3` ("Look!"), F6-C hattı ve anlatıcı sesiyle, 2 Gemini çağrısı (D-038 bütçesinden); LICENSES satırları (D-018). Ad Gemini'ye gitmez.
- Önyükleme: iki dosya ve ad sesi oyun başında.
- Öğrenme modu değişmez.

## Kabul ölçütleri
- README çıkış ölçütü 6. Görsel değişmez; yanıp sönme ya da ek animasyon yok.
- Gerçek ad repoda yok; testlerde sahte ses blob'u.

## Testler (risk: medium)
- Birim: `nameCallDue` (1-4 false, 5 true, 10 true); `soundPlan` ad sesi var/yok ve dile göre parçalar; süre hesabı hitapla uzar.
- Birim (player, sahte bağlam): ad parçası en önde, tavan aynı.
- E2E (`page.clock`): sahte ad sesi içe aktarılır → 5. öğede `common/look.mp3` istenir; ad sesi yokken hiç istenmez.

## Dur ve sor
- Hitap öğeyi 2 yaş için fazla uzatıyorsa (F6-S1'de gözlenir; sıklık D-041'de).
- "Bak!" dışında cümle gerekirse (ek ses üretimi).

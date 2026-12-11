# F1-F — Çıkış ipucu ve köşe işareti

## Ne ve neden
F1-S2'de Serkan çıkış köşesini bulamadı (D-020). Ebeveyn çıkışı her başlatta görür, oyunda da yerini bulur; çocuğun dikkati çekilmez. Kilit yöntemi ve süresi değişmez (D-007).

## Kapsam
- Başlat ekranı (`src/game/StartScreen.tsx`): oynat dairesinin altında, her seferinde tek satır ipucu. TR öneri: "Çıkış: sağ üst köşeye 3 saniye basılı tutun"; EN karşılığı. Metin `src/i18n/{tr,en}.ts`'te; ekran şimdilik TR gösterir (dil seçimi F4).
- İpucu ebeveyn içindir: WCAG AA kontrast, düğme değil, oynat dairesini itmez ya da örtmez. Dar telefonda (dikey ve yatay) taşmaz; yazı küçülmek yerine satır kırabilir. Oynamak için okumak gerekmez (AGENTS kural 7).
- Oyunda köşe işareti: 80×80 px `.corner` alanının ortasında küçük (≤ 12 px), metinsiz, tek renk nokta; başlangıç değeri `rgba(43, 43, 43, 0.15)`. Hareketsiz: animasyon, geçiş, basınca değişme yok. `aria-hidden`, basışları engellemez. Var olan ilerleme halkası onun çevresinde çıkar.
- İşaret yalnız oyun etkinken görünür; başlat, soru ve ebeveyn ekranında yok.
- Ölü kod: `src/domain/lock.ts` içindeki `holdElapsed`, `isHoldComplete`, `HOLD_RING_AFTER_MS` ve testleri silinir. Gerekçe: köşe tek `setTimeout(HOLD_MS)` ile çalışıyor; bağlamak yoklama döngüsü eklerdi. `HOLD_MS`, `QUESTION_IDLE_MS`, soru ve cevap fonksiyonları kalır. Süre sınırını e2e korur.

## Kabul ölçütleri
- Her başlatta ve "Oyunu bitir" sonrası ipucu görünür; oyun başlayınca kaybolur.
- Oyunda işaret görünür ve hareketsizdir; köşeye normal basış yine öğe gösterir.
- `bash scripts/check.sh` ve CI yeşil. PR'da başlat ve oyun ekranının masaüstü + telefon görüntüsü.

## Testler (risk: low)
- E2E (`lock.spec.ts`): ipucu başlat ekranında var, oyunda yok, "Oyunu bitir" sonrası yine var; işaret oyunda var, soru açıkken yok; işaretin `animation-name` değeri `none`.
- E2E: var olan "dolmadan bırakma" testi 2900 → 2999 ms; 3000 ms'de soru açılır (var).
- i18n anahtar eşitliği testi zaten var; yeni birim test gerekmez.

## Dur ve sor
- İşaret bu değerle bulunamıyor ya da göze batıyorsa: değeri Serkan F1-S2'de seçer; hareket ya da parlaklık eklenmez.
- Köşe süresi, alanı ya da kilit yöntemi değişecekse (D-007).

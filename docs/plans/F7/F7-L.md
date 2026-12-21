# F7-L — İş araçları: kepçe, vinç, beton mikseri, forklift, çöp arabası

## Ne ve neden
D-049: çocuk iş araçlarını seviyor. Serbest modda taşıtlar 12 → 17; öğrenmede taşıtlara 5. grup "İş araçları" (5 örnek, D-045 alt sınırı). Öğeler, metinler, çağrı hesabı ve görsel adayları: `F7-L-taslak.md`.

## Başlamadan önce (Serkan)
1. Görsel yolu (aşağıda). 2. Taslak metinler ve sözcükler onayı. 3. Openclipart seçilirse indirme izni.
Cevaplar gelmeden kod, görsel ya da ses üretme.

## Görsel
Hazır emoji yok (Fluent ve OpenMoji tarandı). Planlayıcı önerisi: Fluent tarzında özgün SVG (aynı viewBox, düz renk + yumuşak gradyan, kalın yuvarlak hatlar), gerekirse depodaki Fluent parçalarından (teker, kabin: `tractor.svg`, `truck.svg`) türetilir. Önce kepçe çizilir, Serkan görür; uygunsa kalan dört. Lisans satırı: Fluent parçası kullanılan dosyada "Fluent Emoji (MIT) parçalarından türetildi", kullanılmayanda "kendi üretimimiz, Tüm hakları saklıdır" (Serkan onaylarsa yeni karar; D-018 bugün yalnız sesi anar). Dosya başına ~25 KB altı.

## Ses
- Kelime (TR/EN) ve anlatım: `pnpm gen:audio`, 25 çağrı, tavan 35. Yollar var olan düzende (`audio/{tr,en}/vehicles/`, `audio/tr/learn/vehicles/age2/work-*`).
- Doğal ses yok: sentez yapılmaz; `sound` alanı konmaz. İleride Commons'tan kayıt bulunursa ayrı iş.

## Kabul ölçütleri
- Serbest modda 5 yeni taşıt görsel ve TR/EN sözcük sesiyle çıkar; harf modu doğru harfle seçer (Ç, V dahil).
- Öğrenmede ebeveyn ayarında 5. grup "İş araçları" görünür; grup tanıtımı 5 görseli gösterir; her satır sesli.
- Karışık öğrenme yeni grubu kendiliğinden içerir; öbür grupların davranışı değişmez.
- Her yeni görsel ve ses `assets/LICENSES.md`'de; taşıt konusu öğrenme sesi 4 MB sınırının altında (D-045).
- Serkan görselleri gördü, metinleri onayladı, sesleri dinledi (F7-S1).

## Testler (risk: medium)
- `content.test.ts`: `MIN_ITEMS.vehicles` 17.
- Var olan `learn.test.ts` kuralları yeni grubu kapsar (≥ 5 örnek, 1 soru, özet, görsel lisansı, ses dosyası, `sound` yalnız `item`'lı bilgide); yeşil kalmalı, yeni test gerekmez.
- e2e yeni test yok; var olanlar yeşil.

## Dur ve sor
- Kepçe çizimi Serkan'a uygun gelmezse (diğerlerine geçme).
- Bir görsel 25 KB'ı aşıyorsa ya da Openclipart dosyası tarz, içerik veya lisans açısından şüpheliyse.
- Çağrı tavanı (35) aşılacaksa; Gemini sesinde "forklift" ya da "kepçe" telaffuzu bozuksa.
- Ebeveyn ayarı ya da grup tanıtımı 5. grup için kod değişikliği isterse (beklenmiyor: içerikten okunur).

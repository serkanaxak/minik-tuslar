# F2-B — TR+EN kelime sesleri ve dil dizisi

## Ne ve neden
Dil ayarı (tr/en/ikisi) sesle karşılık bulmalı. Eksik 40 TR ve 50 EN kelime sesi üretilir; çalıcı bir öğe için ses dizisi çalar ve öğe dizi bitene kadar ekranda kalır (D-021).

## Kapsam (kısa; ayrıntı işe başlarken)
- `scripts/audio/`: konu listesi `content/`'ten; `--lang tr|en|all`; EN istek `en-US` + Vindemiatrix + İngilizce stil (D-020'nin karşılığı). Çağrı sınırı 120 (D-026). Önce `--sample animals.cow --lang en` ile örnek; Serkan dinler, sonra tek seferde.
- `src/domain/`: ses dizisi planı saf fonksiyon (dil → parça listesi, parça süreleri → bitiş anı) ve `holdUntil`: `press` bekleme kararında `max(shownAt + cooldownMs, holdUntil)` kullanır; `everyKeyNew` bunu yok sayar.
- `src/audio/`: `playItem(item, topic, lang)` diziyi sırayla çalar, toplam süreyi bildirir (buffer süreleri decode sonrası bilinir; bilinmiyorsa `cooldownMs` geçerli). Yeni öğe eski diziyi keser. Tavan kazanç ve tek ses kuralı aynı (D-015). Çalıcı konu bilgisini öğeden aramak yerine parametre alır.
- `assets/LICENSES.md`: her yeni ses satırı (D-018).
- `scripts/audio/request.ts`: günlük kota dolunca yedek anahtara geçiş, 120 sınırı iki anahtarın toplamı (D-027).

## Kabul ölçütleri
- 50 öğe × 2 dil ses dosyası; her biri ≤ 40 KB, ≤ 2 sn, D-015 biçimi.
- E2E çıkış ölçütü 4 (kelime sesi kısmı) yeşil.

## Testler (risk: high)
- Birim: dizi planı (tr, en, ikisi; doğal ses var/yok için yer tutucu), `holdUntil` ile `press` sınırları (tam sınır, `everyKeyNew`, süre bilinmiyor).
- Birim (çalıcı, sahte AudioContext): dizi sırası, yeni öğenin diziyi kesmesi, bir parça yüklenemezse diğerinin çalması.
- Betik birim: `--lang` ve sınır kararı.

## Dur ve sor
- EN örnek dinlenmeden toplu üretim yok.
- Gemini anahtarı yenilenmediyse (STATE) üretim yapılmaz; kod kısmı yapılıp üretim beklenir.
- Çağrı sayısı onaylanan sınırı geçerse.

# F6-A — Renk anlatım metinleri ve örnek görselleri (2 yaş, TR)

## Durum
PR #25 (`claude/f6-a-renk-anlatim`) ilk metinlerle açık, birleşmedi. Serkan yeni istek getirdi (D-035): çeşitli cümleler, çocuğa adıyla hitap, evet/hayır sorusu. Görseller ve 8 rengin örnek listesi aynen kalır; içerik modeli ve metinler yeniden yazılır. Aynı dal ve PR kullanılır.

## Revizyon sırası
1. Serkan `docs/plans/F6/ornek-sari.md` örneğini (ton) ve açık soruları cevaplar. Onaysız metin yazılmaz. (Onaylandı, D-038.)
2. İçerik modeli D-036'ya göre: adım türleri `color`, `name`, `fact`, `question`, `recap`; `question` adımında `answer: "shapes" | "keys"` ve `yes`/`no` cevap satırları; seviyede ortak satırlar `instructionShapes`, `instructionKeys`, `noAnswer`, `intro`, `outro`. `{ad}` yalnız satır başında `"{ad}, "` olarak.
3. 8 rengin metinleri sarı örneğinin tonuyla yeniden yazılır: her bilgi cümlesi nesneye özgü bir soru ya da pekiştirme taşır, aynı kalıp renkte bir kereden fazla tekrarlanmaz; ad renk başına 2-3 satırda; renk başına 1 soru; cevap yolu renkten renge dönüşümlü (kırmızı şekil, turuncu tuş, …); renk sonunda `recap`.
4. Evet/hayır şekilleri (yeşil yuvarlak, mavi kare) ve Boşluk/Enter tuş çizimleri bizim SVG'miz (MIT, `assets/img/learn/`), LICENSES satırları.
5. `src/content/learn.ts` tipleri ve test güncellenir; PR açıklamasındaki metin tablosu yenilenir.

## Kabul ölçütleri
- 8 renk: `color` + ≥ 5 örnek (`name` + `fact`) + 1 soru + `recap`; giriş, kapanış ve ortak satırlar var.
- Satırlar kısa (bilgi ≤ 10 kelime, özet ≤ 14), olumsuz ya da korkutucu ifade yok; "hayır" cevabı da sıcak ve olumlu.
- **Repoda, PR metninde ve commit mesajında gerçek çocuk adı yok** (yalnız `{ad}`).
- Serkan metinleri onaylamadan PR birleşmez.

## Testler (risk: medium)
- İçerik testi (var olanlara ek): `{ad}` yalnız satır başında ve virgülle; başka `{...}` yer tutucusu yok; adsız hâli boş değil ve büyük harfle başlatılabilir; her renkte tam bir `question`, son adım `recap`; ardışık renklerin cevap yolu farklı; `fact` metinleri renk içinde birbirinden farklı; `question` görseli bir örneğin görseli.

## Dur ve sor
- Sarı örneğinden ayrılan bir yapı gerekirse (adım türü, soru biçimi).
- Bir soru için iki cevabı da olumlu yazmak mümkün değilse o soru çıkarılır, sorulmaz.

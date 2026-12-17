# F7-A — Hayvan, taşıt ve sayı anlatım metinleri ve görselleri (2 yaş, TR)

## Ne ve neden
Renklerdeki anlatımın (F6-A, D-035..D-038) eşi üç konu için: `content/learn-animals.json`, `learn-vehicles.json`, `learn-numbers.json`, model F7-C (D-044). Ton `docs/plans/F7/ornek.md` (onaylı, D-045); Serkan tüm metinleri PR'da onaylamadan birleşmez.

## Kapsam (D-045)
- Hayvanlar: 4 grup (çiftlik, evde, ormanda/vahşi, suda); her grupta ≥ 5 örnek, mümkünse var olan 20 hayvan görseli ve doğal sesleri; eksik kalan örnek için `assets/img/learn/` görselleri (var olanlar: ayı, tilki, kaplan, yunus …) ya da yeni Fluent Emoji (MIT).
- Taşıtlar: 4–5 grup (yolda, raylarda, havada, denizde, yardıma koşanlar); var olan 12 taşıt + yeni Fluent görseller (tramvay, metro, roket, tekne, polis arabası …).
- Sayılar: 1–5; her sayıda konu adımı rakam görseliyle, ≥ 5 sayılabilir örnek `count` ile (göz, el, elma …). Örnek görseli tek nesne, ekran tekrarlar.
- Her alt konuda: konu adımı, örnekler (`name` + `fact`), 1 soru (cevap yolu alt konudan alt konuya dönüşümlü, iki cevap da sıcak), `recap`; seviyede giriş, ortak satırlar (renklerle aynı metin), kapanış.
- `{ad}` yalnız satır başında, alt konu başına 2–3 satırda. Bilgi satırı ≤ 10 kelime, özet ≤ 14; aynı kapanış kalıbı alt konuda bir kereden fazla yok.
- Doğal ses işareti (`sound`) yalnız doğal sesi olan öğenin bilgi satırında.
- Yeni görseller: SVG, ≤ 50 KB, `assets/LICENSES.md` satırı; kullanılmayan görsel yok.

## Kabul ölçütleri
- İçerik testleri (F7-C'de konudan bağımsız hale gelen) üç konu için yeşil.
- Metin tablosu PR açıklamasında; Serkan onayı PR'da. Repoda, PR ve commit metninde gerçek çocuk adı yok.
- Doğruluk: hayvan/taşıt bilgileri doğru ve korkutucu değil (yırtıcı hayvanda "ısırır" türü yok).

## Testler (risk: medium)
- Var olan içerik testleri üç konuya genişler (F7-C). Ek: sayı alt konusunda her örneğin `count`'u alt konunun `value`'suna eşit; grup alt konusunda `label` dolu.

## Dur ve sor
- Bir grupta 5 somut, 2 yaşa tanıdık örnek bulunamazsa (grup birleştirilir mi?).
- Gerekli görsel Fluent/OpenMoji'de yoksa (lisansı belirsiz görsel girmez).
- Bir soru için iki cevap da olumlu yazılamıyorsa soru değiştirilir.

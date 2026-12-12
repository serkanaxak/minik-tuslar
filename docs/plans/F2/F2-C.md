# F2-C — Doğal sesler (hayvan, taşıt)

## Ne ve neden
Spec: her öğede varsa doğal ses (möö, korna). Renk ve sayıda doğal ses yok.

## Kapsam (kısa; ayrıntı işe başlarken)
- Kaynak (D-026): Wikimedia Commons CC0/CC-BY/CC-BY-SA; bulunamayana Gemini TTS ile anne sesiyle yansıma ("möö"), Vindemiatrix, lisansı D-018. Yansıma çağrıları F2-B ile birlikte 120 sınırına sayılır. Freesound gibi giriş isteyen kaynaktan indirme gerekirse Serkan indirir.
- `scripts/sfx/`: ham dosyayı (git dışı) yerel `ffmpeg` ile D-022 biçimine çevirir: MP3 mono, ≤ 3 sn, fade-in/out, D-015 loudness. Ham dosya ve kaynak URL'si listesi betik girdisi.
- `content/`: doğal sesi olan öğede `sound` = `assets/sfx/<topic>/<id>.mp3`; içerik testi dosyanın varlığını ve yolu doğrular.
- `src/audio/`: dizide kelimelerden sonra doğal ses (D-021).
- `assets/LICENSES.md`: dosya · kaynak sayfa URL'si · yazar · lisans · değişiklik ("kırpıldı, normalize edildi"). CC-BY/SA atıfları uygulamada görünür: ebeveyn ekranında "Lisanslar" bölümü (derleme anında `LICENSES.md`'den değil, `content`/sabit listeden; ağ isteği yok).

## Kabul ölçütleri
- Her hayvan ve taşıtın doğal sesi var ya da `LICENSES.md` dışı bir notla neden olmadığı PR'da yazılı.
- Her sfx ≤ 60 KB; lisans testi yeşil.

## Testler (risk: medium)
- İçerik testi: `sound` yolu sözleşmesi ve dosya varlığı.
- Birim: dizide doğal sesin yeri (F2-B testine ek).

## Dur ve sor
- Lisansı CC0/CC-BY/CC-BY-SA/MIT dışı ya da belirsiz her dosya.
- Ürkütücü olabilecek ses (siren, korna, kükreme): Serkan dinlemeden birleşmez; tüm sfx için dinleme listesi PR'da.

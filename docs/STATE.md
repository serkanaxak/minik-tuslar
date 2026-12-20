# STATE — Minik Tuşlar
<!-- ≤40 satır. Ayrıntı backlog.json, plans/ ve decisions.md'de. -->

## Şimdi
- F6 (öğrenme modu) kapandı; Serkan 2026-12-17'de cihazda denedi (F6-S1) ve fazı onayladı.
- F7 planlandı (docs/plans/F7, D-043..D-045). Sıra: F7-C model → F7-A metin/görsel → F7-D sesler ‖ F7-B ad paketi → F7-E → F7-S1. F7-C (#34), F7-A (#35), F7-D (#36-#38) bitti.
- F7-B (#39) birleşti. F7-E (#40) birleşti. F7-F (hazır ad paketine eksik yaygın adlar, 109 kız + 105 erkek) PR'da. Sonra F7-S1 (Serkan).
- F7-G (D-047): karışık öğrenmede alt konu adı söylenmiyor; birleşti.
- F7-H (D-047): grup tanıtımında grubun öğeleri bir arada görünüyor; birleşti.
- F7-I (D-047): oyunda imleç kilidi ayarı (varsayılan açık, Esc bırakır); birleşti. Serkan Mac'te denemeli (F7-S1).
- F7-K (D-049, D-050): şekil sorusunda yaşa göre büyük fare imleci (2 yaş 10×) ve ~2 kat cevap şekilleri; birleşti.
- F7-J (panda ve yeni hayvanlar): serbest modda 39 hayvan, öğrenmede 6 grup; PR'da. Serkan penguen ve domuz doğal sesini dinlemeli.
- F7-L (D-049, D-051): iş araçları (5 taşıt + öğrenmede "İş araçları" grubu), kod/içerik/görsel hazır, yerel dal `claude/f7-l-is-araclari`; Gemini kotası dolu, 24 ses eksik (push yok).
- Üretim adresi: https://minik-tuslar.pages.dev
- F7-D: sayma cümlesi sınırı D-046.

## Bekleyen Serkan işleri
- F7-D: sayı seslerini dinle.
- F7-B: ad örneklemini dinle (en yaygın 20 + rastgele 20; `scripts/audio/names-cache/`).

## Engeller
- F7-L sesleri: kota açılınca (~11:00 TRT) `pnpm gen:audio` (kelime), `pnpm gen:audio --learn vehicles --subtopic work`; sonra check + e2e, push, PR. F7-J'nin 19 sesi de beklemede.

## Handoff (son oturum)
- F6: renk anlatımı ve sesleri (#25-#27), öğrenme ekranı (#28), ad sesi (#29), ad kutusu (#30), kurulumsuz başlat ekranı (#31), serbest modda ad (#32).
- Gemini günlük sınırı anahtar başına ~100 (~11:00 TRT'de yenilenir); F7 sesleri birkaç güne yayılır. Çocuğun adı repoya girmez (D-036).
- İzlenecek: çözülmüş anlatım sesleri bellekte tutuluyor (~78 MB, hesap), yeni konularda büyür.
- e2e'de zamana bağlı testlerde saat durdurulur (`page.clock`), yoksa yük altında kararsız.

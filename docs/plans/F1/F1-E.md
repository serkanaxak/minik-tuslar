# F1-E — TR kelime sesleri Türkçe telaffuzla (hata düzeltme)

## Ne ve neden
F1-S2'de TR sesler İngilizce aksanlı çıktı (D-020). Aday kök neden: istekte dil alanı yok (model dili tek kelimeden tahmin ediyor) ve talimat Türkçe telaffuzu istemiyor. Çocuk kelimeyi doğru Türkçe duymalı.

## Belge bulgusu (2026-12-11)
- Interactions API başvurusu: `generation_config.speech_config[]` içinde `voice`, `language`, `speaker` var. Alan adı `language`; `language_code` bu API'de yok. Değerin biçimi yazmıyor: `tr-TR` denenir, HTTP 400 gelirse `tr`.
- TTS rehberi `language`'ı anmıyor, "dil otomatik algılanır" diyor; `speech_metadata.style`'a kalıcı aksan yazmayı da önermiyor. Yani sonucu test değil, dinleme kanıtlar.

## Kapsam
- `scripts/audio/lib.ts`: istek gövdesi dile göre kurulur. `tr`: `language: tr-TR` + stile anadil Türkçe telaffuz talimatı. `en`: `en-US`, Türkçe talimat yok. Yavaş/sıcak/nazik tarif (D-019) korunur; `text` yalnız kelime ("İnek").
- `--sample` artık yalnız `--voice` sesini üretir (varsayılan Vindemiatrix). Ses seçimi bitti; kullanılmayan `SAMPLE_VOICES` silinir.
- Adım 1: "İnek" örneği `scripts/audio/samples/` altına (git dışı, `public/` dışı) → dur, Serkan dinler.
- Adım 2 (onaydan sonra): `--force` ile 10 TR dosya yeniden; model, ses ve ffmpeg ayarları aynı.
- `assets/LICENSES.md` satırları değişmez (model/ses değişirse güncellenir).

## Kabul ölçütleri
- Serkan "İnek" örneğini onayladı; PR'da kullanılan `language` değeri ve talimat yazılı.
- 10 dosya yenilendi; her biri ≤ 40 KB, ≤ 2 sn (D-015); adlar ve yollar aynı.
- `bash scripts/check.sh` ve CI yeşil; CI ağ ya da anahtar istemez.

## Testler (önce, kırmızı görülür)
- Birim, regresyon: `tr` isteğinde `speech_config[0].language === 'tr-TR'` ve stilde Türkçe telaffuz talimatı var; `text` yalnız kelime.
- Birim: `en` isteğinde `en-US` var, Türkçe talimat yok.

## Dur ve sor
- Örnek üretilince: `DURUM: soru`, dosyanın tam yolu ve eski `cow.mp3` yolu ile. Seçenekler: onayla / hâlâ aksanlı / başka sorun (hız, ton). Onaysız `public/` değişmez.
- Hâlâ aksanlıysa en çok 2 talimat denemesi daha; sonra ses (voice) ya da TTS değişimi Serkan kararı (D-019).
- Toplam üretim çağrısı 20'yi geçecekse (ücretli).
- Anahtar dosyası okunamıyorsa: açıp bakma, Serkan'a sor.

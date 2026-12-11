# F1-C — Ses üretim betiği (Gemini TTS) ve ses çalıcı

## Ne ve neden
Kelime sesleri geliştirme anında bir kez üretilip repoya dosya olarak girer (D-006); anahtar tarayıcıya hiç girmez (AGENTS kural 4). Tarayıcıda sesi sakin ve tavanlı çalan çalıcı `AudioPort`'u doldurur.

## Kapsam
- `scripts/audio/`: `pnpm gen:audio` betiği Node'un `--env-file` seçeneğiyle yerel anahtar dosyasını okur. SDK yok, Gemini REST'e düz `fetch`. Model adı ve ses listesi güncel Gemini belgesinden; betikte sabit ve PR'da yazılı.
- Girdi `content/*.json`; çıktı `public/assets/audio/<lang>/<topic>/<id>.mp3`. Var olanı atlar; `--force`, `--only <itemKey>`, `--voice`, `--sample <itemKey>` (örnekler `scripts/audio/samples/` altına, git dışı).
- Dönüşüm yerel `ffmpeg` ile: PCM → MP3 mono, baş/son sessizlik kırpılır, 10 ms fade-in, loudness normalize (D-015). `ffmpeg` yoksa anlaşılır hata.
- Seslendirme: tek kelime, yavaş ve sıcak ("İnek", D-019). Talimat sesin içine okunmamalı. Önce `--sample animals.cow` ile 3 sesle örnek; Serkan seçer.
- `src/audio/`: Web Audio çalıcı; dosyalar oyun başında `fetch` + decode; ana kazanç tavanı (D-015); yeni ses eskisini keser; ilk kullanıcı jestinde `AudioContext.resume()`; `navigator.audioSession` varsa `type = 'playback'`. Hata olursa sessizce devam (oyun durmaz).
- Oyuna bağlama: F1-B'nin no-op `AudioPort` yerine gerçek çalıcı.
- Koruma: ESLint `no-restricted-imports` ile `src/**` `scripts/**`'i import edemez; birim test `src/` içinde `GEMINI` geçmediğini doğrular.
- `assets/LICENSES.md`: her ses dosyası satırı, kaynak "kendi üretimimiz, Gemini TTS <model>/<ses>", lisans "Tüm hakları saklıdır — Serkan Aksak" (D-018).
- Kök `README.md`: kod MIT, üretilen sesler değil (tüm hakları saklı, izinsiz kullanılamaz) notu.

## Kabul ölçütleri
- 10 TR kelime sesi repoda; her biri ≤ 40 KB, ≤ 2 sn.
- `pnpm build` çıktısında anahtar izi yok (`grep -r GEMINI dist/` boş).
- `bash scripts/check.sh` ve CI yeşil; CI ağ ya da anahtar gerektirmez.

## Testler (risk: high)
- Birim (betiğin saf parçaları): çıktı yolu, atlama/`--force` kararı, istek gövdesi kurulumu (ağ yok). Gerekirse vitest `include`'a `scripts/**/*.test.ts` eklenir.
- Birim (çalıcı): sahte AudioContext ile tavan kazanç, yeni sesin eskisini kesmesi, decode hatasında sessiz devam.
- Koruma testi (yukarıda). E2E: öğe gösteriminde doğru `.mp3` aynı origin'den istenir.

## Dur ve sor
- 3 örnek ses üretilince: Serkan dinleyip seçer, sonra 10 kelime üretilir.
- Toplam üretim çağrısı 60'ı geçecekse (para).
- CSP'ye `blob:`/`data:` ya da yeni kaynak gerekirse (D-012).
- Gemini çıktısı talimatı okuyor ya da çocuğa uygun değilse: başka TTS'e geçmek Serkan kararı.
- Anahtar dosyası okunamıyorsa: dosyayı açıp bakma, Serkan'a sor.

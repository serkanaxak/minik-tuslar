# F7-F — Hazır ad paketine eksik yaygın adlar

## Ne ve neden
Hazır ad listesinde bazı yaygın adlar yok. Tek parti olarak eklenir (D-043 biçimi değişmez).

## Kapsam
- `content/names-tr.json`: eksik yaygın adlar; listede olan atlanır.
- `pnpm gen:audio --names`: yalnız yeni klipler üretilir (önbellek korunur), D-045 bütçesi (230) içinde; paket ve dizin yeniden yazılır.
- Sabit ad sayısı bekleyen testler yeni sayıya güncellenir.

## Kabul ölçütleri
- Her ad pakette, dizinde ve kendine eşleşir; paket ve klip sınırları (F7-B) korunur.
- check ve ad e2e'leri yeşil.

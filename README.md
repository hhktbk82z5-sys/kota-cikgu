# Kota Cikgu

Ruang kerja guru: Bilik RPH (SK + SP → RPH lengkap, siap dengan Kit BBM: gambar situasi, kad gambar, kad perkataan, roda soalan, peta i-Think dan lembaran kerja yang boleh dicetak, dimuat turun sebagai PNG atau ditayang di kelas), Perancang, Meja Saham dan Meja FCPO dengan harga sebenar, Kewangan dan Perancangan Kahwin.

Laman ini ialah **PWA**: boleh dipasang di telefon dan komputer, dan berfungsi tanpa internet selepas dibuka sekali.

## Pasang sebagai aplikasi

- **Android / Chrome / Edge:** buka laman, kemudian menu **Data → Pasang sebagai aplikasi** (atau ikon pasang di bar alamat).
- **iPhone / iPad:** buka dalam Safari → **Kongsi** → **Tambah ke Skrin Utama**.

## Hos di GitHub Pages (percuma)

1. Muat naik semua fail folder ini ke repositori GitHub.
2. **Settings → Pages → Build and deployment:** pilih *Deploy from a branch*, cabang `main`, folder `/ (root)`.
3. Laman siap di `https://<nama-anda>.github.io/<repo>/`.

Aliran kerja `.github/workflows/data.yml` memuat turun harga Bursa (Yahoo Finance) dan FCPO (TradingView) setiap hari bekerja pada 6:20 petang waktu Malaysia, kemudian menyimpannya ke `data/`. Pages akan dikemas kini sendiri. Untuk jalankan serta-merta: **Actions → Kemas kini data pasaran → Run workflow**.

## Fail

| Fail | Guna |
|---|---|
| `index.html`, `js/` | Aplikasi |
| `manifest.json`, `sw.js`, `icons/` | PWA: ikon, pemasangan, mod luar talian |
| `data/*.json` | Harga pasaran sebenar |
| `tools/fetch_market.py` | Skrip muat turun harga (Python 3, tiada pakej tambahan) |

## Nota

- Di luar Claude, data disimpan dalam pelayar peranti anda (localStorage) dan RPH dijana dengan penjana templat. Penjanaan RPH dengan AI Claude dan simpanan akaun hanya tersedia dalam versi artifak claude.ai.
- Harga pasaran untuk perancangan sahaja, bukan nasihat pelaburan. Harga FCPO tertunda kira-kira 15 minit.

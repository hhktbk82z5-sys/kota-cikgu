# Kota Cikgu

Ruang kerja guru: Bilik RPH (SK + SP → RPH lengkap, siap dengan Kit BBM: gambar situasi, kad gambar, kad perkataan, roda soalan, peta i-Think dan lembaran kerja yang boleh dicetak, dimuat turun sebagai PNG atau ditayang di kelas; kad gambar dan gambar situasi menggunakan foto sebenar), Rekod PBD (senarai nama daripada PDF, TP1–TP6 setiap murid, sedia cetak), Praktikum (fail A–G dan jurnal mingguan), Perancang, Meja Saham dan Meja FCPO dengan harga sebenar, Kewangan dan Perancangan Kahwin.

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

## Sandaran dan pindah data

- **Data → Simpan sandaran semua modul** membina satu fail JSON: RPH, Rekod PBD, Praktikum (dengan gambar), Perancang, Saham, FCPO, Kewangan, Kahwin dan foto yang dimuat naik. Data contoh tidak dimasukkan.
- **Data → Pulihkan sandaran** membaca fail itu dalam versi Claude, laman web atau apl telefon. Setiap modul boleh digabung, diganti atau dibiarkan, dan pemulihan boleh dibatalkan sebelum dialog ditutup.
- Fail dibina dan dibaca dalam pelayar sahaja. Fail itu mengandungi maklumat peribadi: jangan letak dalam repo ini.

## Templat Pendidikan Kesihatan

- Pilih subjek **Pendidikan Kesihatan** dan RPH dijana dalam templat khasnya: jadual maklumat empat lajur, Nilai Moral dan Kemahiran Insaniah, EMK, KBAT, KBKK, objektif Kognitif / Psikomotor / Afektif, jadual Langkah / Isi Pelajaran (bergambar) / Fokus / Catatan, serta ruang ulasan dan refleksi. Subjek lain kekal menggunakan templat biasa.
- Kandungan (soalan, jangkaan jawapan, isi penting, situasi, kosa kata) tersedia untuk semua 60 SK Pendidikan Kesihatan Tahun 1–6 dalam `js/pk.js`.
- Nama guru ditaip sekali dalam borang dan disimpan dalam peranti sahaja.

## DSKP Tahun 1–6

- Dalam Bilik RPH, tekan **Pilih SK dan SP dari DSKP**: Subjek → Tahun → SK → SP (boleh pilih beberapa SP, atau hanya butiran (i), (ii) tertentu). Tak perlu taip.
- `data/dskp/*.json` mengandungi SK dan SP 15 dokumen mata pelajaran (4,790 SP), versi Sekolah Kebangsaan: KSSR (Semakan 2017) Tahun 1–6 dan Kurikulum 2027 Tahun 1 (Bahasa Melayu, Bahasa Inggeris, Matematik, Alam dan Manusia, Pendidikan Jasmani).
- Sumber: Bahagian Pembangunan Kurikulum, Kementerian Pendidikan Malaysia. Pendidikan Islam ditransliterasi daripada tulisan Jawi; semak ejaan dengan DSKP asal.

## Buku teks (Bahasa Melayu dan Pendidikan Kesihatan)

- `js/buku.js` ialah indeks buku teks KPM Tahun 1–5 (KSSR Semakan): unit, tema, tajuk, muka surat, SP yang diajar, perkataan dan muka surat Buku Aktiviti (BM Tahun 1–3). Selepas SP dipilih, halaman yang mengajar SP itu dipilih automatik dan boleh ditukar dalam borang.
- RPH menggunakan tema dan tajuk buku, Langkah 1 membuka halaman itu, dan BBM menyebut muka suratnya. Pilih **Tanpa buku teks** jika tidak mahu.
- Kandungan buku (petikan, gambar, PDF) tidak disimpan di sini kerana hak cipta KPM. Tahun 6 dan Bahasa Melayu Tahun 1 (Kurikulum 2027) belum ada dalam indeks.

## Foto BBM

- `img/bbm/` ialah pustaka 101 foto sebenar daripada Wikimedia Commons (lesen bebas). Kredit setiap foto ada dalam `img/bbm/KREDIT.md` dan dicetak bersama lampiran BBM.
- Di laman penuh (GitHub Pages / aplikasi yang dipasang), perkataan yang tiada dalam pustaka dicari terus dari Wikipedia Melayu, dan butang **Cari foto** membuka carian Wikimedia Commons.
- Butang **Muat naik** menggunakan foto cikgu sendiri (boleh terus dari kamera telefon). Foto ini disimpan dalam peranti itu sahaja.

## Set induksi, aktiviti dan BBM yang sepadan

- Setiap RPH memilih satu daripada 18 teknik set induksi (siapa saya, mitos atau fakta, cantum gambar, kotak misteri, cikgu tersilap, dua betul satu salah, pantun pembuka dan lain-lain) dan aktiviti kumpulan yang sesuai dengan SP. Teknik yang baru digunakan tidak diulang dalam RPH berikutnya.
- Langkah 1 mengikut "saya buat, kita buat, kamu buat"; Penutup menggunakan tiket keluar.
- **Cuba yang lain** pada RPH yang siap menukar set induksi atau aktiviti sahaja. Suntingan cikgu pada bahagian lain kekal, dan **Kembalikan** membatalkan pertukaran terakhir.
- Kit BBM melukis bahan yang sepadan: kad klu, puzzle, kad betul / salah, kad padan, kad peranan, ayat gergasi, kad situasi, pinggan sihat dan token, tag nama, tiket keluar. Tayangan kelas membuka jawapan satu demi satu dan mempunyai pemasa.
- Kandungan teknik ada dalam `js/pdpc.js`.

## RPH Bahasa Melayu bergambar

- Foto sebenar terus di bawah "Isi Pelajaran", dan satu gambar bagi setiap BBM yang dinamakan dalam "Catatan" (kad perkataan, carta ayat, roda soalan, baju soalan, lembaran kerja dan lain-lain). Gambar ikut nama BBM: tukar nama, gambar bertukar.
- `js/bm.js`: isi pelajaran mengikut SP (tatabahasa, mendengar, bertutur, membaca, menulis, seni bahasa) dan 11 tema KSSR untuk Tahun 1 hingga 6.
- Subjek lain yang berkongsi templat umum turut mendapat gambar BBM. Pendidikan Kesihatan kekal dengan templatnya sendiri.

## Rekod PBD

- **Kelas & nama murid**: letak PDF senarai nama (atau gambar). Nama, nama kelas dan tahun diisi sendiri, termasuk fail yang ada beberapa kelas. Semak, kemudian simpan. Senarai juga boleh ditaip atau ditampal.
- Fail dibaca dalam peranti sahaja. Nombor kad pengenalan, tarikh lahir dan lajur lain tidak disimpan.
- **Isi rekod**: pilih kelas, subjek, SK dan SP daripada DSKP, kemudian tekan TP1–TP6 atau TD. Tersimpan sendiri.
- **Rekod TP**: TP terkini setiap murid bagi setiap SP, purata (TD tidak dikira), butang Cetak dan Simpan PDF (A4).
- Kemas kini senarai kelas yang sama mengekalkan rekod murid sedia ada.

## Praktikum

- **Letak buku pengurusan sekali:** PDF atau gambar. Peta, carta organisasi, takwim, senarai guru dan peraturan dicari, disemak oleh cikgu, kemudian dimasukkan ke helaian yang betul. Muka surat imbasan dibaca dengan OCR. Semuanya berlaku dalam pelayar; buku tidak dihantar ke mana-mana.
- Nombor kad pengenalan dan telefon yang dikesan ditutup secara automatik. Alat *Tutup maklumat* menutup bahagian lain.
- **Sunting terus pada helaian:** tekan teks, baris atau gambar untuk menukarnya.
- **Reka bentuk Skrap** dengan lima pilihan warna. Gambar sekolah sendiri boleh dijadikan muka depan.
- **Jurnal mingguan:** pilih isu, tanda perkara yang benar-benar berlaku, tekan *Bina draf*, kemudian sunting. Muat turun sebagai PDF atau Word. Tindakan susulan terus masuk ke F03.
- **Muat turun:** satu PDF lengkap bernombor, satu bahagian, atau satu helaian.
- Gambar dan halaman buku disimpan dalam pelayar peranti itu sahaja (IndexedDB). Guna **Simpan sandaran** sebelum menukar peranti. Fail sandaran mengandungi maklumat peribadi, jadi jangan letak dalam repo ini.
- Pustaka: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), [PDF.js](https://github.com/mozilla/pdf.js) dan [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0). Fon tajuk: Permanent Marker (Apache 2.0).

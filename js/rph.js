/* Kota Cikgu — Bilik RPH: SK + SP in, complete RPH out (Claude, or built-in template) */
{
const { $, $$, esc, num, uid, today, parseD, HARI, fmtD, store, clone } = KC;
const KEY = 'rph';
const SUBJEK = ['Bahasa Melayu', 'Bahasa Inggeris', 'Matematik', 'Sains', 'Alam dan Manusia', 'Pendidikan Islam', 'Pendidikan Moral', 'Sejarah', 'Reka Bentuk dan Teknologi', 'Pendidikan Jasmani', 'Pendidikan Kesihatan', 'Pendidikan Seni Visual', 'Pendidikan Muzik', 'Bahasa Arab', 'Bahasa Cina SK', 'Bahasa Tamil SK', 'Lain-lain'];
const PBD = ['Pemerhatian', 'Lisan', 'Penulisan', 'Hasil kerja', 'Projek'];

/* ---------- the teacher's own example (RPH PR Bersama, 12.10.25) ---------- */
const EX_FORM = { subjek: 'Bahasa Melayu', tahun: '2', kelas: 'Zamrud', murid: 36, tarikh: '2025-10-12', mula: '08:45', tempoh: 60, tema: 'Rajin dan usaha tangga kejayaan', tajuk: 'Menternak kerbau', fokus: 'Aspek tatabahasa', sk: '5.3 Memahami dan membina ayat mengikut konteks', sp: '5.3.2 Memahami, mengenal pasti dan menggunakan ayat mengikut konteks\n(iii) ayat majmuk', strategi: 'Roda soalan', pbd: 'Penulisan', nota: '' };
const EX_DOC = {
  objektif: 'Pada akhir pengajaran dan pembelajaran ini murid dapat membina, mengenal pasti dan mengaplikasikan ayat majmuk.',
  kriteria: ['Murid berjaya memahami konsep ayat majmuk', 'Murid dapat mengenal pasti 4 daripada 5 ayat majmuk yang ada', 'Murid dapat membina ayat majmuk menggunakan kata hubung yang diberikan'],
  sistemBahasa: ['Sistem ejaan', 'Kosa kata: tukul, peraih'],
  emk: ['Nilai Murni: kesyukuran, kerjasama, kerajinan', 'Kelestarian Alam Sekitar: teknologi hijau, penanaman semula pokok', 'Teknologi Maklumat dan Komunikasi (TMK): tayangan video'],
  strategi: ['KB: menghubung kait pengalaman', 'KP: verbal linguistik, interpersonal', 'BCB: mengumpul maklumat dan memproses maklumat', 'Pembelajaran Kontekstual: menghubung kait mesej ayat majmuk dengan kehidupan seharian murid', 'Pembelajaran Konstruktivisme: membina kefahaman melalui bacaan'],
  bbm: [{ perkara: 'Buku teks Bahasa Melayu', jumlah: '36' }, { perkara: 'Gambar situasi', jumlah: '1' }, { perkara: 'Lembaran kerja ayat majmuk', jumlah: '36' }, { perkara: 'Roda soalan', jumlah: '1' }, { perkara: 'Papan putih mini', jumlah: '6' }, { perkara: 'Pen marker', jumlah: '6' }],
  psa: 'Murid sudah biasa menggunakan ayat majmuk dalam kehidupan seharian.',
  langkah: [
    { nama: 'Set Induksi', minit: 5, isi: ['Suluh apa itu?', 'Soalan guru: (i) Apakah perkataan yang muncul apabila disuluh? (ii) Perkataan-perkataan ini kita sebut sebagai kata apa?', 'Jangkaan jawapan: (i) dan, lalu (ii) kata hubung'], aktiviti: ['Murid ditayangkan satu kadbod yang diberi nama "Suluh apa itu?"', 'Murid memberi fokus dengan memikirkan apa yang ingin disampaikan daripada kadbod tersebut', 'Murid diminta untuk menyuluh ke kiri atau kanan', 'Murid disoal jawab mengenai perkataan-perkataan yang ada', 'Murid menyatakan apa yang ingin disampaikan dalam gambar tersebut', 'Guru mengaitkan set induksi dengan isi pelajaran'], catatan: ['BBM: Kadbod', 'KP: Verbal linguistik', 'KB: Menghubung kait pengalaman'] },
    { nama: 'Langkah 1', minit: 20, isi: ['Penerangan ayat majmuk'], aktiviti: ['Murid diberi penerangan mengenai ayat majmuk', 'Murid memberi fokus mendengar penerangan guru di hadapan', 'Murid diterangkan mengenai kata hubung beserta penggunaan yang tepat bagi setiap kata hubung', 'Murid diberi contoh ayat majmuk di hadapan', 'Murid ditunjukkan carta ayat tunggal yang perlu digabungkan menjadi ayat majmuk', 'Murid meletakkan kata hubung yang sesuai bagi ayat tunggal tersebut supaya membentuk ayat majmuk', 'Murid diberikan kertas burger untuk menyalin nota mengenai ayat majmuk'], catatan: ['BBM: Kad perkataan kata hubung, Kadbod carta ayat majmuk, Kad nota ringkas', 'KB: Memproses maklumat', 'Kaedah: Pembelajaran Kontekstual', 'KP: Interpersonal, verbal linguistik'] },
    { nama: 'Langkah 2', minit: 15, isi: ['Roda soalan'], aktiviti: ['Murid dibahagikan kepada enam kumpulan', 'Setiap kumpulan diberikan satu papan putih mini', 'Murid memutarkan roda soalan sebanyak dua kali', 'Murid mengambil soalan mengikut nombor pada roda soalan itu berhenti', 'Murid menyiapkan soalan tersebut di atas papan putih mini yang diberikan', 'Murid yang berjaya menjawab diberikan peneguhan positif'], catatan: ['BBM: Papan putih mini, Roda soalan, Baju soalan', 'KB: Memproses maklumat', 'Kaedah: Pembelajaran Kontekstual', 'KP: Interpersonal, verbal linguistik', 'Nilai Murni: Kerjasama, kerajinan'] },
    { nama: 'Langkah 3', minit: 15, isi: ['Soalan latih tubi'], aktiviti: ['Murid diberikan soalan latihan bina ayat majmuk', 'Murid boleh berbincang untuk menyelesaikan latihan tersebut', 'Murid diberi bimbingan untuk membina ayat dengan betul dan tepat', 'Murid yang salah membuat pembetulan dalam buku latihan'], catatan: ['BBM: Lembaran kerja', 'KP: Verbal linguistik, interpersonal', 'EK: EK1:1.4', 'Kaedah: Pembelajaran Konstruktivisme', 'Nilai: Kerjasama', 'Penilaian KK(iii): Penulisan – menulis idea yang dijana'] },
    { nama: 'Penutup', minit: 5, isi: ['Kognitif: Rumusan isi pelajaran', '(i) Dapat mengenal pasti ayat majmuk'], aktiviti: ['Murid dan guru bersoal jawab berkaitan topik yang dipelajari', 'Murid menyatakan kefahaman dengan membuat rumusan', 'Murid dan guru merumus isi pelajaran yang telah dipelajari'], catatan: ['KB: Menghubung kait pengalaman', 'KP: Verbal linguistik'] }
  ],
  refleksi: '',
  kit: {
    ai: false,
    situasi: { tajuk: 'Menternak kerbau', emoji: ['🐃', '👨‍🌾', '🌾', '🌳', '🐄', '🏡'], kapsyen: 'Pak Ali memberi kerbau makan rumput lalu membawanya ke sungai.', soalan: 'Apakah yang sedang dilakukan oleh Pak Ali?' },
    gambar: [{ e: '🐃', t: 'kerbau' }, { e: '👨‍🌾', t: 'penternak' }, { e: '🌾', t: 'rumput' }, { e: '🏞️', t: 'sungai' }, { e: '🔨', t: 'tukul' }, { e: '🤝', t: 'peraih' }],
    kata: { tajuk: 'Kad Kata Hubung', item: ['dan', 'lalu', 'tetapi', 'atau', 'kerana', 'sambil', 'supaya', 'serta'] },
    soalan: ['Gabungkan: Pak Ali memberi kerbau makan. Pak Ali memandikan kerbau.', 'Isi tempat kosong: Kerbau itu besar ___ kuat.', 'Pilih yang betul: Adik menangis (kerana / tetapi) lapar.', 'Bina satu ayat majmuk menggunakan kata hubung "lalu".', 'Kenal pasti kata hubung: Ayah membeli tukul dan paku.', 'Gabungkan: Kerbau itu sakit. Kerbau itu tidak mahu makan.', 'Betulkan ayat: Ali rajin belajar atau dia lulus.', 'Bonus: Ceritakan kerja penternak dalam satu ayat majmuk!'],
    nota: { tajuk: 'Ayat Majmuk', pusat: 'Ayat Majmuk', isi: ['Gabungan dua ayat tunggal atau lebih', 'Dicantum dengan kata hubung', 'dan · lalu · serta · atau', 'tetapi · kerana · supaya', 'Contoh: Ali mandi lalu bersarapan', 'Ayat menjadi lebih padat dan jelas'] },
    lk: { tajuk: 'Ayat Majmuk', arahan: 'Baca setiap soalan dengan teliti. Jawab di ruang yang disediakan.', a: ['Bulatkan kata hubung: Ibu memasak nasi dan sayur.', 'Bulatkan kata hubung: Pak Ali penat tetapi dia gembira.', 'Isi tempat kosong dengan "dan": Kerbau itu gemuk ___ sihat.'], b: ['Gabungkan: Ali pergi ke sawah. Ali memberi kerbau makan.', 'Gabungkan: Kerbau itu besar. Kerbau itu jinak.', 'Pilih kata hubung yang sesuai: Adik tidak hadir (kerana / lalu) dia demam.'], c: ['Bina dua ayat majmuk tentang kerja seorang penternak kerbau.', 'Tulis tiga ayat majmuk berdasarkan gambar situasi. Gariskan kata hubung.'] },
    cadangan: [
      { langkah: 'Set Induksi', nama: 'Kadbod "Suluh apa itu?"', jenis: 'Maujud', guna: 'Murid menyuluh tingkap kertas pada kadbod untuk mencari kata hubung yang tersembunyi.', sedia: 'Kadbod A3, kertas warna gelap berlipat sebagai tingkap, lampu suluh kecil.', gambar: '' },
      { langkah: 'Set Induksi', nama: 'Gambar situasi menternak kerbau', jenis: 'Grafik', guna: 'Tayang di papan putih; murid menyatakan apa yang berlaku dalam gambar.', sedia: 'Cetak A3 berwarna atau tekan Tayang di kelas.', gambar: 'situasi' },
      { langkah: 'Langkah 1', nama: 'Kad perkataan kata hubung', jenis: 'Grafik', guna: 'Murid meletakkan kad kata hubung di antara dua ayat tunggal pada carta.', sedia: 'Cetak pada kad manila, laminasi, lekatkan pita pelekat di belakang.', gambar: 'kata' },
      { langkah: 'Langkah 1', nama: 'Kad nota ringkas (peta i-Think)', jenis: 'Grafik', guna: 'Murid menyalin nota ayat majmuk ke dalam kertas burger.', sedia: 'Cetak satu salinan A3 untuk papan dan satu A4 seorang.', gambar: 'nota' },
      { langkah: 'Langkah 2', nama: 'Roda soalan', jenis: 'Maujud', guna: 'Wakil kumpulan memutar roda dua kali; kumpulan menjawab di papan putih mini.', sedia: 'Cetak A3, lekat pada kadbod, pasang anak panah dengan pin tekan.', gambar: 'roda' },
      { langkah: 'Langkah 2', nama: 'Papan putih mini dan pen marker', jenis: 'Maujud', guna: 'Satu set bagi setiap kumpulan untuk menulis jawapan.', sedia: '6 papan, 6 pen marker dan pemadam.', gambar: '' },
      { langkah: 'Langkah 3', nama: 'Lembaran kerja ayat majmuk', jenis: 'Bercetak', guna: 'Edar mengikut tahap: A bimbingan, B pengukuhan, C pengayaan.', sedia: 'Fotostat 36 salinan.', gambar: 'lk' },
      { langkah: 'Penutup', nama: 'Kad gambar rumusan', jenis: 'Grafik', guna: 'Murid memilih satu kad gambar dan membina ayat majmuk secara lisan.', sedia: 'Cetak dan potong 6 kad gambar.', gambar: 'gambar' }
    ]
  }
};
const def = () => { const id = uid(); const rec = { id, at: Date.now(), form: clone(EX_FORM), doc: clone(EX_DOC), ai: false }; return { _contoh: true, form: { ...clone(EX_FORM), strategi: KC.pdpc.AUTO }, curId: id, recs: [rec] }; };
const blank = () => ({ form: { ...clone(EX_FORM), strategi: KC.pdpc.AUTO, tarikh: today(), tema: '', tajuk: '', fokus: '', sk: '', sp: '', kelas: '', nota: '' }, curId: null, recs: [] });
store.reg(KEY, def);

/* ---------- time helpers ---------- */
const toMin = s => { const [h, m] = String(s || '08:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const suf = h => h < 12 ? 'pagi' : h === 12 ? 'tengah hari' : h < 19 ? 'petang' : 'malam';
const clock = t => { let h = Math.floor(t / 60) % 24, m = t % 60; const hh = h > 12 ? h - 12 : (h === 0 ? 12 : h); return { s: hh + '.' + String(m).padStart(2, '0'), suf: suf(h) }; };
const range = (a, b) => { const x = clock(a), y = clock(b); return x.suf === y.suf ? `${x.s} – ${y.s} ${y.suf}` : `${x.s} ${x.suf} – ${y.s} ${y.suf}`; };
const hari = s => HARI[parseD(s).getDay()];

/* fit minutes to the lesson length */
function fit(langkah, total) {
  const sum = langkah.reduce((a, l) => a + (l.minit || 0), 0) || 1;
  langkah.forEach(l => l.minit = Math.max(1, Math.round((l.minit || 1) * total / sum)));
  const diff = total - langkah.reduce((a, l) => a + l.minit, 0);
  if (diff) { const big = langkah.reduce((b, l) => l.minit > b.minit ? l : b, langkah[0]); big.minit += diff; }
  return langkah;
}

/* ---------- built-in template generator (no Claude needed) ---------- */
/* "… konteks; (i) a (ii) b" → "… konteks: a, b" */
const flat = t => { let n = 0; return t.replace(/\s*[;:.,]?\s*(?:\([ivx]+\)|\b[ivx]+[.)](?=\s)|[–•])\s*/g, () => n++ ? ', ' : ': ').replace(/^: /, '').replace(/\s*[.;,]+$/, '').trim(); };
const strip = s => { const p = KC.std(s)[0]; return p ? flat(p.text) : ''; };
const lc = s => s && !/^\p{Lu}\S* \p{Lu}/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; // leaves "Hang Tuah …" alone
/* inti: BM membina langkahnya sendiri dan hanya memerlukan objektif dan maklumat asas */
function tpl(f, P, inti) {
  const KSG = { bbm: [], isi: [], aktiviti: [], catatan: [] };
  const n = +f.murid || 30, sp = strip(f.sp), sk = strip(f.sk), topik = KC.topik(f);
  const SP = KC.std(f.sp).map(x => { const t = flat(x.text); return /^[^\p{L}]*\p{Script=Latin}/u.test(t) ? lc(t) : 'menguasai ' + t; });
  const bahasa = /Bahasa/i.test(f.subjek);
  const t = +f.tempoh || 60, s0 = inti ? KSG : KC.pdpc.setInduksi(f, P), l2 = inti ? KSG : KC.pdpc.aktiviti(f, P, Math.round(t / 4)), pn = inti ? KSG : KC.pdpc.penutup(f, P), akt = P.aktN.toLowerCase();
  const d = {
    objektif: `Pada akhir pengajaran dan pembelajaran ini, murid dapat ${SP.length > 1 ? SP.map((x, i) => `(${['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii'][i] || i + 1}) ${x}`).join('; ') : SP[0] || lc(sk || topik)}.`,
    kriteria: [`Murid dapat menerangkan maksud ${lc(topik)} dengan betul`, `Murid dapat mengenal pasti sekurang-kurangnya 4 daripada 5 contoh berkaitan ${lc(topik)}`, `Murid dapat ${SP[0] || lc(topik)} dengan bimbingan minimum`],
    sistemBahasa: bahasa ? ['Sistem ejaan', 'Kosa kata: berkaitan tema ' + lc(f.tema || topik)] : [],
    emk: ['Nilai Murni: kerjasama, kerajinan, bertanggungjawab', 'Kreativiti dan Inovasi: menjana idea melalui aktiviti ' + akt, 'Teknologi Maklumat dan Komunikasi (TMK): tayangan slaid / video'],
    strategi: ['KB: menghubung kait pengalaman, memproses maklumat', 'KP: verbal linguistik, interpersonal', 'BCB: mengumpul dan memproses maklumat tentang ' + lc(topik), 'Pembelajaran Kontekstual: mengaitkan ' + lc(topik) + ' dengan kehidupan seharian murid', 'Pembelajaran Koperatif: aktiviti ' + akt],
    bbm: [{ perkara: 'Buku teks ' + f.subjek, jumlah: String(n) }, ...[...s0.bbm, ...l2.bbm, ['Papan putih mini', '6'], ['Lembaran kerja', String(n)], ['Kad tiket keluar', String(n)]].filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).map(([p, j]) => ({ perkara: p, jumlah: j }))],
    psa: `Murid pernah melihat atau mengalami perkara berkaitan ${lc(topik)} dalam kehidupan seharian.`,
    langkah: fit([
      { nama: 'Set Induksi', minit: 5, isi: s0.isi, aktiviti: s0.aktiviti, catatan: s0.catatan },
      { nama: 'Langkah 1', minit: 20, isi: ['Penerangan ' + lc(topik)], aktiviti: ['Saya buat: guru menerangkan ' + lc(topik) + ' dengan satu contoh dan menyuarakan cara berfikir langkah demi langkah', 'Kita buat: murid menyelesaikan contoh kedua dalam buku teks bersama-sama guru', 'Kamu buat: murid mencuba contoh ketiga di papan putih mini dan mengangkatnya serentak', 'Guru menyemak jawapan semua murid dan menerangkan semula bahagian yang masih keliru', 'Murid mencatat nota ringkas dalam peta i-Think'], catatan: ['BBM: Buku teks, papan putih mini, kad nota', 'KB: Memproses maklumat', 'Peta i-Think: Peta Bulatan', 'KP: Verbal linguistik'] },
      { nama: 'Langkah 2', minit: 15, isi: l2.isi, aktiviti: l2.aktiviti, catatan: l2.catatan },
      { nama: 'Langkah 3', minit: 15, isi: ['Latihan pengukuhan (PdP terbeza)'], aktiviti: ['Murid menjawab lembaran kerja mengikut tahap', 'Bimbingan: murid lemah dibimbing guru dengan contoh tambahan', 'Pengukuhan: murid sederhana menjawab soalan aras sederhana', 'Pengayaan: murid cemerlang membina contoh sendiri', 'Murid membuat pembetulan dalam buku latihan'], catatan: ['BBM: Lembaran kerja', 'Penilaian (' + f.pbd + '): TP3 – menguasai ' + lc(topik), 'Nilai: Kerajinan'] },
      { nama: 'Penutup', minit: 5, isi: ['Kognitif: Rumusan isi pelajaran', 'Sosial: Penerapan nilai kerjasama'], aktiviti: pn.aktiviti, catatan: ['BBM: Kad tiket keluar', 'KB: Menilai kefahaman sendiri', 'KP: Intrapersonal, verbal linguistik'] }
    ], t),
    refleksi: ''
  };
  return d;
}

/* bahan set induksi dan aktiviti dalam Kit BBM ikut teknik yang dipakai dalam RPH */
const padan = (k, f, d) => { if (d.pdpc) k.pd = KC.pdpc.kit(f, d.pdpc); return k; };
const kitBaru = (f, d) => padan(KC.bm.is(f) ? KC.bm.kit(KC.bbm.tpl(f, d), f) : KC.pk.kit(KC.bbm.tpl(f, d), f, d), f, d);
const spBuku = f => KC.bm.is(f) ? KC.buku.sp(f) : f.sp;
const buat = (f, P = KC.pdpc.pilih(f, S().recs)) => { const d = KC.pk.is(f) ? KC.pk.tpl(f, flat, P) : KC.bm.is(f) ? KC.bm.tpl(f, tpl({ ...f, sp: spBuku(f), tajuk: KC.bm.topik(f) }, P, 1), fit, P) : tpl(f, P); d.pdpc = P; d.kit = kitBaru(f, d); return d; };
/* fields the Pendidikan Kesihatan paper shows but the form may leave empty */
const lengkap = f => { if (KC.bm.is(f)) return KC.bm.lengkap(f); if (KC.pk.is(f)) { if (!f.tema) f.tema = KC.pk.bidang(f); KC.buku.isiBorang(f); if (!f.tajuk) { const b = KC.pk.topik(f) || KC.topik(f); f.tajuk = b.charAt(0).toUpperCase() + b.slice(1); } } return f; };

/* ---------- Claude ---------- */
function prompt(f, P) {
  if (KC.pk.is(f)) return KC.pk.prompt(f, P);
  return `Anda guru pakar KSSR dan penulis RPH sekolah rendah Malaysia. Tulis Rancangan Pengajaran Harian (RPH) yang LENGKAP, realistik dan sedia dicetak, dalam Bahasa Melayu baku${/Inggeris/i.test(f.subjek) ? ' (isi pelajaran dan aktiviti boleh dalam Bahasa Inggeris kerana subjek BI)' : ''}.

MAKLUMAT KELAS
Mata pelajaran: ${f.subjek}
Tahun/kelas: ${f.tahun} ${f.kelas}
Bilangan murid: ${f.murid}
Tempoh: ${f.tempoh} minit
Tema: ${f.tema || '-'}
Tajuk: ${f.tajuk || '-'}
Kemahiran/aspek fokus: ${f.fokus || '-'}
${KC.bm.is(f) ? `Rujukan buku teks: ${KC.buku.teks(f) || '-'}\n` : ''}Standard Kandungan: ${f.sk}
Standard Pembelajaran: ${f.sp}
Strategi/aktiviti utama Langkah 2: ${P.aktN}
Kaedah PBD: ${f.pbd}
Catatan guru: ${f.nota || '-'}

PERATURAN
${KC.bm.is(f) && KC.buku.of(f) ? `- RPH mesti selaras dengan halaman buku teks di atas: guna tajuk dan kosa kata halaman itu, Langkah 1 bermula dengan "Murid membuka buku teks muka surat ...", dan BBM menyebut "${KC.buku.of(f).bbm}". Jangan petik ayat daripada buku atau reka kandungan halaman.\n` : ''}- Langkah mesti tepat lima: "Set Induksi", "Langkah 1", "Langkah 2", "Langkah 3", "Penutup". Jumlah minit = ${f.tempoh}.
${KC.pdpc.arah(f, P)}
- Langkah 3 ialah latihan/PBD dengan aktiviti terbeza (bimbingan, pengukuhan, pengayaan).
- Nama BBM pendek dan dipisahkan dengan koma, kerana gambar setiap BBM dilukis automatik. Pilih daripada: Kadbod "Suluh apa itu?", Kotak misteri, Gambar situasi, Kad gambar, Kad perkataan, Kad huruf, Carta ayat, Kad nota ringkas, Peta i-Think, Petikan, Buku teks, Roda soalan, Baju soalan, Kad soalan, Kad padan, Kad peranan kumpulan, Kad tiket keluar, Papan putih mini, Pen marker, Kertas mahjung, Nota lekat, Skrip ringkas, Prop ringkas, Kuiz digital, Rakaman, Lembaran kerja.
- Setiap aktiviti 3 hingga 7 butir, ayat pendek bermula "Murid ..." atau "Guru ...".
- "catatan" untuk setiap langkah: BBM, KB (kemahiran berfikir), KP (kecerdasan pelbagai), kaedah, nilai, dan penilaian jika ada, format "Label: isi".
- Objektif bermula "Pada akhir pengajaran dan pembelajaran ini, murid dapat ...", boleh diukur, selari dengan SP.
- Tiga kriteria kejayaan yang boleh diukur (cth. "4 daripada 5").
- "sistemBahasa" hanya untuk subjek bahasa (ejaan, kosa kata, tatabahasa); jika bukan subjek bahasa, beri [].
- "emk": Nilai Murni, dan dua lagi EMK yang sesuai (Kelestarian Alam Sekitar, TMK, Kreativiti dan Inovasi, Keusahawanan, Patriotisme, Sains dan Teknologi).
- "strategi": KB, KP, BCB, dan dua pendekatan (Kontekstual, Konstruktivisme, Koperatif, Masteri, Inkuiri, STEM).
- BBM disertai jumlah sebenar berdasarkan ${f.murid} murid dan 6 kumpulan.

Balas HANYA satu objek JSON dengan bentuk ini:
{"objektif":"...","kriteria":["...","...","..."],"sistemBahasa":["..."],"emk":["Nilai Murni: ...","...","..."],"strategi":["KB: ...","KP: ...","BCB: ...","...","..."],"bbm":[{"perkara":"...","jumlah":"36"}],"psa":"...","langkah":[{"nama":"Set Induksi","minit":5,"isi":["..."],"aktiviti":["..."],"catatan":["BBM: ...","KB: ..."]}]}`;
}
function norm(d, f) {
  const a = x => Array.isArray(x) ? x.map(s => String(s ?? '').trim()).filter(Boolean) : (x ? [String(x)] : []);
  if (!d || typeof d !== 'object') throw { code: 'invalid_json' };
  const L = (Array.isArray(d.langkah) ? d.langkah : []).map(l => ({ nama: String(l.nama || '').trim() || 'Langkah', minit: Math.max(1, Math.round(num(l.minit) || 5)), isi: a(l.isi), aktiviti: a(l.aktiviti), catatan: a(l.catatan) }));
  if (L.length < 3) throw { code: 'invalid_json' };
  return { objektif: String(d.objektif || '').trim(), kriteria: a(d.kriteria).slice(0, 5), sistemBahasa: a(d.sistemBahasa), emk: a(d.emk), strategi: a(d.strategi), bbm: (Array.isArray(d.bbm) ? d.bbm : []).map(b => ({ perkara: String(b.perkara ?? b.item ?? '').trim(), jumlah: String(b.jumlah ?? '').trim() })).filter(b => b.perkara), psa: String(d.psa || '').trim(), langkah: fit(L, +f.tempoh || 60), refleksi: '' };
}
const ERR = { not_granted: 'Kebenaran menggunakan Claude ditolak. Templat pantas digunakan.', sampling_disabled: 'Claude tidak tersedia untuk akaun ini. Templat pantas digunakan.', rate_limited: 'Terlalu banyak permintaan. Cuba lagi sebentar lagi.', invalid_json: 'Jawapan Claude tidak lengkap. Tekan Jana sekali lagi.', refused: 'Claude tidak dapat menjana RPH untuk input ini. Ubah sedikit SK/SP.', session_expired: 'Sila log masuk semula.', cancelled: 'Dibatalkan.' };

/* ---------- state ---------- */
let gen = null; // {ctl, step}
let sampleFn = undefined;
KC.use('sample').then(s => { sampleFn = s; if (s && $('#rphForm') && !$('#rphAi')) KC.rerender(true); });
const S = () => store.get(KEY);
const curRec = () => { const s = S(); return s.recs.find(r => r.id === s.curId) || null; };
const save = () => { const s = S(); delete s._contoh; store.save(KEY); };
let pane = 'rph', kitGen = null;
function kitOf(rec) {
  if (!rec.doc.kit) {
    const ex = rec.form.tajuk === EX_FORM.tajuk && String(rec.form.sp).startsWith('5.3.2');
    rec.doc.kit = ex ? clone(EX_DOC.kit) : kitBaru(rec.form, rec.doc);
    if (!S()._contoh) store.save(KEY);
  }
  return rec.doc.kit;
}
const svgFit = s => s.replace(/width="\d+" height="\d+"/, 'width="100%"');
function fotoPanel(k) {
  const on = KC.bbm.ONLINE(), items = [{ i: -1, n: 'Gambar situasi', w: k.situasi.tajuk, e: k.situasi.emoji[0], it: k.situasi }, ...k.gambar.map((g, i) => ({ i, n: 'Kad ' + (i + 1), w: g.t, e: g.e, it: g }))];
  return `<div class="card kit-foto"><div class="row between"><div class="eyebrow">Foto sebenar</div><span class="xs mut">${on ? 'Pustaka Kota Cikgu + carian Wikimedia Commons (lesen bebas)' : 'Pustaka foto Kota Cikgu. Carian foto dalam talian ada di laman penuh; di sini cikgu boleh muat naik foto sendiri.'}</span></div>
   <div class="kf-g">${items.map(({ i, n, w, e, it }) => { const p = KC.bbm.ofItem(k, i); return `<div class="kf"><div class="kf-p">${p ? `<img src="${p.src}" alt="${esc(w)}">` : `<span>${esc(e || '⭐')}</span>`}</div><div class="kf-m"><span class="xs mut">${n}</span><b>${esc(w)}</b><span class="xs dim kf-c">${p ? (p.cr === 'Foto guru' ? 'Foto guru' : 'Foto: ' + esc(p.cr)) : it.img === 'none' ? 'Emoji dipilih' : 'Tiada foto dijumpai. Guna emoji.'}</span></div><div class="row kf-b">${on ? `<button class="btn sm" data-fs="${i}">Cari foto</button>` : ''}<label class="btn sm">Muat naik<input type="file" accept="image/*" data-fu="${i}" hidden></label><button class="btn sm" data-fe="${i}">${it.img === 'none' ? 'Foto auto' : 'Emoji'}</button></div></div>`; }).join('')}</div></div>`;
}
const itemAt = (k, i) => +i < 0 ? k.situasi : k.gambar[+i];
function fotoSearch(rec, i) {
  const k = kitOf(rec), it = itemAt(k, i), w = +i < 0 ? (k.situasi.q || k.situasi.tajuk) : it.t;
  KC.modal({
    title: 'Cari foto sebenar', actions: [{ label: 'Tutup' }],
    body: `<form class="row" id="fForm" style="flex-wrap:nowrap"><input class="in" id="fq" value="${esc(w)}" style="flex:1"><button class="btn pri" type="submit">Cari</button></form><p class="xs mut" style="margin:8px 0 0">Foto daripada Wikipedia dan Wikimedia Commons. Tip: cuba juga perkataan Inggeris, cth. "water buffalo".</p><div class="fgrid" id="fres"></div>`,
    onOpen: b => {
      const go = async () => {
        const q = b.querySelector('#fq').value.trim(), out = b.querySelector('#fres'); if (!q) return;
        out.innerHTML = '<div class="empty">Mencari…</div>';
        let hits = [], fail = false; try { hits = await KC.bbm.search(q, 12); } catch { fail = true; }
        if (!hits.length) { out.innerHTML = `<div class="empty">${fail ? 'Carian tidak dapat dihubungi (tiada internet atau Wikimedia sedang sibuk). Cuba sebentar lagi.' : 'Tiada foto dijumpai. Cuba perkataan lain, atau dalam Bahasa Inggeris.'}</div>`; return; }
        out.innerHTML = hits.map((h, j) => `<button type="button" class="fh" data-h="${j}" title="${esc(h.cr)}"><img src="${esc(h.url)}" alt="" loading="lazy"><span>${esc(h.cr)}</span></button>`).join('');
        out.querySelectorAll('[data-h]').forEach(btn => btn.onclick = () => { it.img = KC.bbm.wmRef(hits[+btn.dataset.h]); save(); $('#modal').classList.remove('on'); KC.toast('Memuatkan foto…'); KC.bbm.prep(k).finally(() => KC.rerender(true)); });
      };
      b.querySelector('#fForm').onsubmit = e => { e.preventDefault(); go(); };
      go();
    }
  });
}
function kitView(rec) {
  const k = kitOf(rec), f = rec.form, sh = KC.bbm.sheets(k, f), J = { Maujud: 'ok', Grafik: 'info', Bercetak: 'wait', Digital: 'info', Audio: 'wait' };
  const by = {}; k.cadangan.forEach(c => (by[c.langkah] = by[c.langkah] || []).push(c));
  return `<div class="kit">
   <div class="row between kit-bar">
    <div class="row"><button class="btn pri sm" id="kxShow">Tayang di kelas</button><button class="btn sm" id="kxPrint">Cetak semua BBM</button>${sampleFn ? `<button class="btn sm" id="kxAi">${kitGen ? 'Melukis…' : k.ai ? 'Jana semula dengan Claude' : 'Jana isi dengan Claude'}</button>` : ''}</div>
    <span class="chip ${k.ai ? 'ok' : 'info'}">${k.ai ? 'Isi dijana Claude' : 'Templat · boleh disunting'}</span>
   </div>
   <div class="card kit-cad"><div class="eyebrow">Cadangan BBM ikut langkah</div>
    ${Object.entries(by).map(([l, cs]) => `<div class="kc-l"><b class="kc-n">${esc(l)}</b><div class="kc-g">${cs.map(c => `<div class="kc"><div class="row between"><b>${esc(c.nama)}</b><span class="chip ${J[c.jenis] || 'info'}">${esc(c.jenis)}</span></div><p><span class="mut">Guna:</span> ${esc(c.guna)}</p><p><span class="mut">Sedia:</span> ${esc(c.sedia)}</p>${c.gambar && sh.find(s => s.id === c.gambar || (c.gambar === 'roda' || c.gambar === 'soalan') && /roda|soalan/.test(s.id)) ? `<button class="lnk" data-jump="${c.gambar}">Lihat gambar BBM →</button>` : ''}</div>`).join('')}</div></div>`).join('')}
   </div>
   ${fotoPanel(k)}
   <div class="kit-gal">${sh.map((s, i) => `<figure class="sheet ${s.o}" id="sh-${s.id}" style="--i:${i}"><div class="sv">${svgFit(s.svg)}</div><figcaption><div><b>${esc(s.t)}</b><span class="xs mut"> · ${esc(s.sub)}</span></div><div class="row" style="gap:6px"><button class="btn sm" data-show="${i}">Tayang</button><button class="btn sm" data-png="${i}">PNG</button></div></figcaption></figure>`).join('')}</div>
   <details class="card kit-ed"><summary><b>Sunting isi gambar BBM</b> <span class="xs mut">perubahan dilukis semula serta-merta</span></summary>
    <div class="form" style="margin-top:14px">${KC.bbm.FIELDS.filter(([p]) => !p.startsWith('pd.') || KC.bbm.getF(k, p)).map(([p, l]) => `<label class="fld full"><span>${esc(l)}</span><textarea class="in" rows="${/emoji|pusat|soalan$|kapsyen|tk$/.test(p) && !/^soalan$/.test(p) ? 2 : 4}" data-kf="${p}">${esc(KC.bbm.getF(k, p))}</textarea></label>`).join('')}</div>
   </details>
  </div>`;
}

/* ---------- paper ---------- */
const ed = (k, v, tag = 'span') => `<${tag} contenteditable="true" spellcheck="false" data-k="${k}">${esc(v)}</${tag}>`;
const list = (k, arr, ordered) => `<${ordered ? 'ol' : 'ul'} data-list="${k}">${(arr.length ? arr : ['']).map((t, i) => `<li>${ed(k + '.' + i, t)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`;
const H = { toMin, range, hari };
/* ---- pictures inside the general paper (Bahasa Melayu and the rest) ----
   photos sit under "Isi Pelajaran"; every BBM named in "Catatan" gets its own picture */
const ISBBM = /^\s*BBM\s*:\s*/i, bbmSplit = c => c.replace(ISBBM, '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
const fotoStep = (kit, i, n) => { const q = kit.pd && kit.pd.foto, u = KC.bbm.adaFoto(kit).sort((a, b) => (b === q) - (a === q)), last = i === n - 1; return last ? [] : [u.slice(0, 2), u.slice(2, 4), u.slice(4, 6)][i] || []; };
function gambar(rec, key) {
  const kit = kitOf(rec), [jenis, i, nama] = key.split('|');
  if (jenis === 'b') { const t = KC.bbm.thumb(nama, kit, rec.form); return t ? `<span class="${t.port ? 'pt' : ''}">${svgFit(t.svg)}</span>` : ''; }
  return fotoStep(kit, +i, rec.doc.langkah.length).map(g => { const it = kit.gambar[g], p = KC.bbm.ofItem(kit, g); return p ? `<span><img src="${p.src}" alt="${esc(it.t)}"${KC.bbm.atas(p.src) ? ' style="object-position:top"' : ''}><small>${esc(it.t)}</small></span>` : ''; }).join('');
}
const slot = (rec, key) => `<span class="gb ${key[0]}" contenteditable="false" data-gb="${esc(key)}">${gambar(rec, key)}</span>`;
const isiGambar = (el, rec) => $$('[data-gb]', el).forEach(s => { s.innerHTML = gambar(rec, s.dataset.gb); });
const gbCSS = '.lt th,.cad th{-webkit-print-color-adjust:exact;print-color-adjust:exact}.lt{table-layout:fixed}.lt td:first-child{font-size:12px;padding:5px 3px}.lt td:first-child{width:auto}.lt th:nth-child(1){width:18%}.lt th:nth-child(2){width:26%}.lt th:nth-child(3){width:31%}.lt ul.bb{list-style:disc}.gb{display:block}.gb:empty{display:none}.gb svg,.gb img{display:block;width:100%;height:auto}.gb.b{margin:4px 0 10px}.gb.b>span{display:block;max-width:170px;border:1px solid #ddd;border-radius:4px;overflow:hidden}.gb.b>span.pt{max-width:112px}.gb.g{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0 4px}.gb.g:empty{display:none}.gb.g>span:only-child{grid-column:1/-1;max-width:170px;margin:0 auto}.gb.g img{aspect-ratio:4/3;object-fit:cover;border-radius:4px}.gb small{display:block;text-align:center;font-size:11px;color:#444;line-height:1.3;margin-top:2px}.lt li.tj{list-style:none;font-weight:700;text-align:center;margin:0 0 6px -1.2em}.lt li.lb{list-style:none;margin-left:-1.2em}.lt li{margin-bottom:4px}.lt .ro{display:block;padding-left:1.6em;text-indent:-1.6em}.lt ul.bb{margin:2px 0 6px;padding-left:1.2em}.garis{white-space:pre-wrap;line-height:24px;margin:6px 0 20px;background-image:repeating-linear-gradient(#0000 0 22px,#555 22px 23px,#0000 23px 24px);-webkit-print-color-adjust:exact;print-color-adjust:exact}.ruang>b{display:block;margin-top:18px}';
/* bold "KB:" / "Soalan guru:" and (i) (ii) on their own lines; the saved text stays plain */
const hias = v => { const m = String(v).match(/^([^:()]{2,26}(?:\([ivx]+\))?)(:)(\s*)([\s\S]*)$/); const ro = t => /\(i\)[\s\S]*\(ii\)/.test(t) ? t.split(/(?=\([ivx]+\))/).map(x => /^\(/.test(x) ? `<span class="ro">${esc(x)}</span>` : esc(x)).join('') : esc(t); return m ? `<b>${esc(m[1])}</b>${m[2]}${m[3]}${ro(m[4])}` : ro(v); };
const edH = (k, v) => `<span contenteditable="true" spellcheck="false" data-k="${k}">${hias(v)}</span>`;
function senarai(rec, k, arr, i, jenis) {
  return `<ul data-list="${k}">${(arr.length ? arr : ['']).map((t, j) => {
    if (jenis === 'catatan' && ISBBM.test(t)) { const N = bbmSplit(t); return `<li class="lb"><b>BBM</b><ul class="bb">${(N.length ? N : ['']).map((nm, n) => `<li>${ed(`b.${i}.${j}.${n}`, nm)}${slot(rec, `b|${i}|${nm}`)}</li>`).join('')}</ul></li>`; }
    return `<li class="${jenis === 'isi' && !j && !/:/.test(t) ? 'tj' : ''}">${edH(k + '.' + j, t)}</li>`;
  }).join('')}</ul>${jenis === 'isi' ? slot(rec, 'g|' + i) : ''}`;
}
const RUANG = [['ulasan', 'Ulasan Guru Pembimbing / Pensyarah Penyelia:', 9], ['kuat', 'Kekuatan:', 5], ['lemah', 'Kelemahan:', 5], ['baiki', 'Cadangan Penambahbaikan:', 5]];
function paper(rec) {
  if (rec.doc.pk) return KC.pk.paper(rec, H, kitOf(rec));
  const f = rec.form, d = rec.doc;
  let t = toMin(f.mula); const start = t;
  const rows = d.langkah.map((l, i) => {
    const a = t, b = t + (+l.minit || 0); t = b;
    return `<tr><td>${ed('d.langkah.' + i + '.nama', l.nama, 'b')}<br>(${ed('d.langkah.' + i + '.minit', l.minit)} minit)<br><b>${range(a, b)}</b></td><td>${senarai(rec, 'd.langkah.' + i + '.isi', l.isi, i, 'isi')}</td><td>${list('d.langkah.' + i + '.aktiviti', l.aktiviti)}</td><td>${senarai(rec, 'd.langkah.' + i + '.catatan', l.catatan, i, 'catatan')}</td></tr>`;
  }).join('');
  const sb = d.sistemBahasa && d.sistemBahasa.length;
  let n = 8;
  const sec = (title, body) => `<div class="sec"><b>${++n}. ${title}</b><div class="bd">${body}</div></div>`;
  return `<h4>RANCANGAN PENGAJARAN HARIAN</h4>
  <div class="ol">
   <span>1.</span><span>Mata Pelajaran</span><span>: ${ed('f.subjek', f.subjek)}</span>
   <span>2.</span><span>Tahun</span><span>: ${ed('f.tahun', f.tahun)} ${ed('f.kelas', f.kelas)}</span>
   <span>3.</span><span>Bil. Murid</span><span>: ___ / ${ed('f.murid', f.murid)} orang</span>
   <span>4.</span><span>Tarikh</span><span>: ${esc(fmtD(f.tarikh))}</span>
   <span>5.</span><span>Hari</span><span>: ${esc(hari(f.tarikh))}</span>
   <span>6.</span><span>Masa</span><span>: ${range(start, t)}</span>
   <span>7.</span><span>Tema</span><span>: ${ed('f.tema', f.tema)}</span>
   <span>8.</span><span>Tajuk</span><span>: ${ed('f.tajuk', f.tajuk)}</span>
  </div>
  ${sec('Kemahiran / Aspek Fokus', ed('f.fokus', f.fokus))}
  ${sec('Standard Kandungan', `<span dir="auto" style="white-space:pre-line;display:block">${ed('f.sk', f.sk)}</span>`)}
  ${sec('Standard Pembelajaran', `<span dir="auto" style="white-space:pre-line;display:block">${ed('f.sp', f.sp)}</span>`)}
  ${sec('Objektif Pembelajaran', ed('d.objektif', d.objektif))}
  ${sec('Kriteria Kejayaan', list('d.kriteria', d.kriteria, true))}
  ${sb ? sec('Sistem Bahasa', list('d.sistemBahasa', d.sistemBahasa)) : ''}
  ${sec('Pengisian Kurikulum (Elemen Merentas Kurikulum)', list('d.emk', d.emk))}
  ${sec('Strategi Pengajaran dan Pembelajaran (Kepelbagaian Kaedah dan Teknik)', list('d.strategi', d.strategi))}
  ${sec('Bahan Bantu Mengajar', `<table class="bbm"><tr><td><b>Bil.</b></td><td><b>Perkara</b></td><td><b>Jumlah</b></td></tr>${d.bbm.map((b, i) => `<tr><td>${i + 1}</td><td>${ed('d.bbm.' + i + '.perkara', b.perkara)}</td><td>${ed('d.bbm.' + i + '.jumlah', b.jumlah)}</td></tr>`).join('')}</table>`)}
  ${sec('Pengetahuan Sedia Ada', ed('d.psa', d.psa))}
  <table class="lt" style="margin-top:22px"><thead><tr><th>Langkah / Masa</th><th>Isi Pelajaran</th><th>Aktiviti Pengajaran dan Pembelajaran</th><th>Catatan</th></tr></thead>
  <tbody><tr><td>PENGURUSAN BILIK DARJAH</td><td><ul><li>Persediaan murid untuk belajar</li></ul></td><td><ul><li>Murid memastikan kelas bersih dan bersedia untuk belajar</li></ul></td><td>Peralatan yang sesuai</td></tr>${rows}</tbody></table>
  <div class="ruang">${RUANG.map(([k, t, n], i) => `${i === 1 ? `<b>Penulisan Refleksi:</b>${d.refleksi ? `<div>${ed('d.refleksi', d.refleksi, 'div')}</div>` : ''}` : ''}<b>${t}</b><div class="garis gl" contenteditable="true" spellcheck="false" data-k="d.${k}" style="min-height:${n * 24}px">${esc(d[k] || '')}</div>`).join('')}</div>`;
}
function setPath(obj, path, val) {
  const p = path.split('.'); let o = obj;
  for (let i = 0; i < p.length - 1; i++) { o = o[isFinite(p[i]) ? +p[i] : p[i]]; if (o == null) return; }
  const last = p[p.length - 1]; o[isFinite(last) ? +last : last] = val;
}
function getRoot(rec, k) { return k[0] === 'f' ? rec.form : rec.doc; }

/* ---------- export ---------- */
function plain(rec) {
  if (rec.doc.pk) return KC.pk.plain(rec, H);
  const f = rec.form, d = rec.doc; let t = toMin(f.mula), s = t;
  const L = d.langkah.map(l => { const a = t; t += +l.minit; return `\n${l.nama} (${l.minit} minit) ${range(a, t)}\nIsi: ${l.isi.join('; ')}\nAktiviti:\n${l.aktiviti.map(x => '• ' + x).join('\n')}\nCatatan: ${l.catatan.join('; ')}`; }).join('\n');
  return `RANCANGAN PENGAJARAN HARIAN\nMata Pelajaran: ${f.subjek}\nTahun: ${f.tahun} ${f.kelas}\nBil. Murid: ___/${f.murid}\nTarikh: ${fmtD(f.tarikh)} (${hari(f.tarikh)})\nMasa: ${range(s, t)}\nTema: ${f.tema}\nTajuk: ${f.tajuk}\nKemahiran/Aspek Fokus: ${f.fokus}\nSK: ${f.sk}\nSP: ${f.sp}\nObjektif: ${d.objektif}\nKriteria Kejayaan:\n${d.kriteria.map((x, i) => (i + 1) + '. ' + x).join('\n')}\n${d.sistemBahasa.length ? 'Sistem Bahasa: ' + d.sistemBahasa.join('; ') + '\n' : ''}EMK: ${d.emk.join('; ')}\nStrategi: ${d.strategi.join('; ')}\nBBM: ${d.bbm.map(b => b.perkara + ' (' + b.jumlah + ')').join(', ')}\nPengetahuan Sedia Ada: ${d.psa}\n${L}${RUANG.map(([k, t]) => d[k] ? '\n\n' + t + ' ' + d[k] : '').join('')}${d.refleksi ? '\n\nRefleksi: ' + d.refleksi : ''}`;
}
function htmlDoc(rec) {
  const p = document.createElement('div'); p.innerHTML = paper(rec);
  $$('[contenteditable]', p).forEach(e => e.removeAttribute('contenteditable'));
  return `<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><title>RPH ${esc(rec.form.subjek)} ${esc(rec.form.tarikh)}</title><style>${KC.bbm.printCSS}${rec.doc.pk ? KC.pk.css : gbCSS}body{font:12pt/1.45 Arial,sans-serif;color:#000;max-width:780px;margin:30px auto;padding:0 20px}h4{text-align:center;font-size:13pt}.ol{display:grid;grid-template-columns:2.2em 9em 1fr}.sec{margin-top:12px}.sec>b{display:block}.bd{padding-left:1.6em}ul,ol{margin:2px 0;padding-left:1.6em}ol{list-style:lower-roman}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4px 6px;vertical-align:top;font-size:11pt}.lt th{background:#000;color:#fff;font-weight:400}.lt td:first-child{text-align:center;font-weight:700;width:17%}.bbm td:nth-child(1),.bbm td:nth-child(3){text-align:center;width:4em}@media print{body{margin:0}.bbm tr,li,.gb{page-break-inside:avoid}.lt thead{display:table-header-group}}</style></head><body>${p.innerHTML}${KC.bbm.printPages(kitOf(rec), rec.form)}</body></html>`;
}
/* tiny ZIP writer (stored, no compression) — enough for a .docx */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const d = new Date(), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  for (const [name, text] of files) {
    const nb = enc.encode(name), data = typeof text === 'string' ? enc.encode(text) : text, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, tm, 2], [12, dt, 2], [14, crc, 4], [18, data.length, 4], [22, data.length, 4], [26, nb.length, 2], [28, 0, 2]].forEach(([o, v, s]) => s === 4 ? h.setUint32(o, v, true) : h.setUint16(o, v, true));
    const c = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, tm, 2], [14, dt, 2], [16, crc, 4], [20, data.length, 4], [24, data.length, 4], [28, nb.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]].forEach(([o, v, s]) => s === 4 ? c.setUint32(o, v, true) : c.setUint16(o, v, true));
    parts.push(h, nb, data); cen.push(c, nb); off += 30 + nb.length + data.length;
  }
  const size = cen.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, size, 4], [16, off, 4], [20, 0, 2]].forEach(([o, v, s]) => s === 4 ? e.setUint32(o, v, true) : e.setUint16(o, v, true));
  return new Blob([...parts, ...cen, e], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
KC.zip = zip;
/* 4:3 crop of a photo, as JPEG bytes for Word */
async function crop(src, atas) {
  const im = new Image(); im.src = src; await im.decode();
  const c = document.createElement('canvas'), W = im.naturalWidth, Hh = im.naturalHeight, w = Math.min(W, Hh * 4 / 3), h = w * .75; c.width = 480; c.height = 360;
  c.getContext('2d').drawImage(im, (W - w) / 2, atas ? 0 : (Hh - h) / 2, w, h, 0, 0, 480, 360);
  return new Uint8Array(await (await new Promise(ok => c.toBlob(ok, 'image/jpeg', .85))).arrayBuffer());
}
async function docx(rec) {
  const X = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const R = (t, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/>' : ''}${o.c ? `<w:color w:val="${o.c}"/>` : ''}<w:sz w:val="${o.sz || 22}"/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const P = (runs, o = {}) => `<w:p><w:pPr><w:spacing w:before="${o.bf || 0}" w:after="${o.af ?? 40}"/>${o.tabs ? '<w:tabs>' + o.tabs.map(p => `<w:tab w:val="left" w:pos="${p}"/>`).join('') + '</w:tabs>' : ''}${o.ctr ? '<w:jc w:val="center"/>' : ''}${o.ind ? `<w:ind w:left="${o.ind}" w:hanging="${o.h || 0}"/>` : ''}</w:pPr>${runs}</w:p>`;
  const B = (t, ind = 360) => P(R('•\t' + t), { ind, h: 240 });
  const C = (body, w, o = {}) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.span ? `<w:gridSpan w:val="${o.span}"/>` : ''}${o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : ''}</w:tcPr>${body || P('')}</w:tc>`;
  const brd = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`).join('') + '</w:tblBorders>';
  const T = (rows, ws) => `<w:tbl><w:tblPr><w:tblW w:w="${ws.reduce((a, b) => a + b)}" w:type="dxa"/>${brd}<w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${ws.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows}</w:tbl>`;
  const f = rec.form, d = rec.doc; let t = toMin(f.mula); const s0 = t; d.langkah.forEach(l => t += +l.minit);
  const body = [], media = [], kit = kitOf(rec); await KC.bbm.prep(kit).catch(() => {});
  const draw = (n, cx, cy) => `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="BBM ${n}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="bbm${n}.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  const shots = {}, guna = d.pk ? d.langkah.flatMap(l => l.gi || []) : d.langkah.flatMap((l, i) => fotoStep(kit, i, d.langkah.length));
  for (const i of new Set(guna)) { const ph = kit.gambar[i] && KC.bbm.ofItem(kit, i); if (ph) try { shots[i] = await crop(ph.src, !d.pk && KC.bbm.atas(ph.src)); } catch { } }
  const pics = (k, gi) => { const g = gi.filter(i => shots[i]); if (!g.length) return ''; const cx = d.pk ? (g.length > 1 ? 940000 : 1300000) : (g.length > 1 ? 640000 : 1200000); return P(g.map(i => { const n = media.length + 1; media.push(['word/media/bbm' + n + '.jpg', shots[i]]); return draw(n, cx, Math.round(cx * .75)); }).join(R(' ')), { ctr: true, bf: 60 }) + P(R(g.map(i => kit.gambar[i].t).join('   ·   '), { sz: 16 }), { ctr: true }); };
  const raster = async nama => { const t = KC.bbm.thumb(nama, kit, f); if (!t) return ''; try { const w = +t.svg.match(/width="(\d+)"/)[1], h = +t.svg.match(/height="(\d+)"/)[1], n = media.length + 1, cx = t.port ? 800000 : 1180000; media.push(['word/media/bbm' + n + '.jpg', new Uint8Array(await (await KC.bbm.png(t.svg, 520 / w, 'image/jpeg')).arrayBuffer())]); return P(draw(n, cx, Math.round(cx * h / w)), { ind: 240, af: 100 }); } catch { return ''; } };
  if (d.pk) {
    body.push(...KC.pk.docx(rec, { toMin, range, hari }, { P, R, C, T, pics }, kit));
  } else {
  let n = 8; const H = x => P(R(++n + '. ' + x, { b: true }), { bf: 160 });
  body.push(P(R('RANCANGAN PENGAJARAN HARIAN', { b: true, sz: 24 }), { ctr: true, af: 200 }));
  [['Mata Pelajaran', f.subjek], ['Tahun', f.tahun + ' ' + f.kelas], ['Bil. Murid', '___ / ' + f.murid + ' orang'], ['Tarikh', fmtD(f.tarikh)], ['Hari', hari(f.tarikh)], ['Masa', range(s0, t)], ['Tema', f.tema], ['Tajuk', f.tajuk]].forEach(([k, v], i) => body.push(P(R(`${i + 1}.\t${k}\t: ${v}`), { tabs: [420, 2300], ind: 2420, h: 2420 })));
  body.push(H('Kemahiran / Aspek Fokus'), P(R(f.fokus), { ind: 360 }));
  body.push(H('Standard Kandungan'), ...String(f.sk).split('\n').map(x => P(R(x), { ind: 360 })));
  body.push(H('Standard Pembelajaran'), ...String(f.sp).split('\n').map(x => P(R(x), { ind: 360 })));
  body.push(H('Objektif Pembelajaran'), P(R(d.objektif), { ind: 360 }));
  body.push(H('Kriteria Kejayaan'), ...d.kriteria.map((x, i) => P(R(['i', 'ii', 'iii', 'iv', 'v'][i] + '.\t' + x), { ind: 720, h: 360 })));
  if (d.sistemBahasa.length) body.push(H('Sistem Bahasa'), ...d.sistemBahasa.map(x => B(x)));
  body.push(H('Pengisian Kurikulum (Elemen Merentas Kurikulum)'), ...d.emk.map(x => B(x)));
  body.push(H('Strategi Pengajaran dan Pembelajaran'), ...d.strategi.map(x => B(x)));
  body.push(H('Bahan Bantu Mengajar'), T(`<w:tr>${C(P(R('Bil.', { b: true }), { ctr: true }), 700)}${C(P(R('Perkara', { b: true })), 5200)}${C(P(R('Jumlah', { b: true }), { ctr: true }), 1200)}</w:tr>` + d.bbm.map((b, i) => `<w:tr>${C(P(R(i + 1), { ctr: true }), 700)}${C(P(R(b.perkara)), 5200)}${C(P(R(b.jumlah), { ctr: true }), 1200)}</w:tr>`).join(''), [700, 5200, 1200]));
  body.push(H('Pengetahuan Sedia Ada'), P(R(d.psa), { ind: 360 }), P(''));
  const W = [1720, 2400, 3120, 2398];
  const hd = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${['Langkah / Masa', 'Isi Pelajaran', 'Aktiviti Pengajaran dan Pembelajaran', 'Catatan'].map((x, i) => C(P(R(x, { c: 'FFFFFF', sz: 20 }), { ctr: true }), W[i], { fill: '000000' })).join('')}</w:tr>`;
  let tt = toMin(f.mula);
  /* "KB: …" → bold label; (i) (ii) on their own lines */
  const LB = (x, tj) => { const m = String(x).match(/^([^:()]{2,26}(?:\([ivx]+\))?):\s*([\s\S]*)$/), bahagi = m && /\(i\)[\s\S]*\(ii\)/.test(m[2]); if (tj) return P(R(x, { b: true, sz: 20 }), { ctr: true, af: 80 }); if (!m) return P(R('•\t' + x, { sz: 20 }), { ind: 240, h: 240 }); return P(R('•\t') + R(m[1] + ':' + (bahagi ? '' : ' '), { b: true, sz: 20 }) + (bahagi ? '' : R(m[2], { sz: 20 })), { ind: 240, h: 240 }) + (bahagi ? m[2].split(/(?=\([ivx]+\))/).map(y => P(R(y.trim(), { sz: 20 }), { ind: 560, h: 320 })).join('') : ''); };
  let baris = '';
  for (const [i, l] of d.langkah.entries()) {
    const a = tt; tt += +l.minit; let cat = '';
    for (const c of l.catatan) { if (!ISBBM.test(c)) { cat += LB(c); continue; } cat += P(R('BBM', { b: true, sz: 20 })); for (const nm of bbmSplit(c)) cat += P(R('•\t' + nm, { sz: 20 }), { ind: 240, h: 240 }) + await raster(nm); }
    baris += `<w:tr>${C(P(R(l.nama, { b: true, sz: 20 }), { ctr: true }) + P(R('(' + l.minit + ' minit)', { b: true, sz: 20 }), { ctr: true }) + P(R(range(a, tt), { b: true, sz: 20 }), { ctr: true }), W[0])}${C(l.isi.map((x, j) => LB(x, !j && !/:/.test(x))).join('') + pics(kit, fotoStep(kit, i, d.langkah.length)) + P(''), W[1])}${C(l.aktiviti.map(x => P(R('•\t' + x, { sz: 20 }), { ind: 240, h: 240, af: 80 })).join(''), W[2])}${C(cat, W[3])}</w:tr>`;
  }
  const rows = `<w:tr>${C(P(R('PENGURUSAN BILIK DARJAH', { b: true, sz: 20 }), { ctr: true }), W[0])}${C(P(R('•\tPersediaan murid untuk belajar', { sz: 20 }), { ind: 240, h: 240 }), W[1])}${C(P(R('•\tMurid memastikan kelas bersih dan bersedia untuk belajar', { sz: 20 }), { ind: 240, h: 240 }), W[2])}${C(P(R('Peralatan yang sesuai', { sz: 20 })), W[3])}</w:tr>` + baris;
  body.push(T(hd + rows, W));
  RUANG.forEach(([k, x, n], i) => { if (i === 1) { body.push(P(R('Penulisan Refleksi:', { b: true }), { bf: 240 })); if (d.refleksi) body.push(P(R(d.refleksi))); } body.push(P(R(x, { b: true }), { bf: 200 })); if (d[k]) body.push(...d[k].split('\n').map(y => P(R(y)))); else for (let j = 0; j < n; j++) body.push(P(R('_'.repeat(74)))); });
  }
  /* Lampiran: BBM suggestions + the BBM pictures as PNG */
  const BRK = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>', CW = [1500, 2300, 1100, 2400, 2338];
  body.push(BRK, P(R('LAMPIRAN: CADANGAN BAHAN BANTU MENGAJAR', { b: true, sz: 24 }), { ctr: true, af: 200 }),
    T(`<w:tr><w:trPr><w:tblHeader/></w:trPr>${['Langkah', 'BBM', 'Jenis', 'Cara guna', 'Cara sedia'].map((x, i) => C(P(R(x, { c: 'FFFFFF', sz: 18 }), { ctr: true }), CW[i], { fill: '000000' })).join('')}</w:tr>` + kit.cadangan.map(c => `<w:tr>${[c.langkah, c.nama, c.jenis, c.guna, c.sedia].map((x, i) => C(P(R(x, { sz: 18, b: i === 1 })), CW[i])).join('')}</w:tr>`).join(''), CW));
  const cr = KC.bbm.credits(kit);
  if (cr.length) body.push(P(R('Kredit foto (Wikimedia Commons, lesen bebas):', { b: true, sz: 18 }), { bf: 200 }), ...cr.map(([w, c, u]) => P(R(`${w}: ${c}${u ? ' — ' + u : ''}`, { sz: 16 }))));
  for (const [i, sh] of KC.bbm.sheets(kit, f).entries()) {
    let bytes; try { bytes = new Uint8Array(await (await KC.bbm.png(sh.svg, 1.6, 'image/jpeg')).arrayBuffer()); } catch { continue; }
    const n = media.length + 1, land = sh.o === 'land', cx = land ? 6120000 : 5600000, cy = Math.round(cx * (land ? 794 / 1123 : 1123 / 794));
    media.push(['word/media/bbm' + n + '.jpg', bytes]);
    body.push(BRK, P(R(`Lampiran BBM ${i + 1}: ${sh.t}`, { b: true }), { af: 120 }),
      P(draw(n, cx, cy), { ctr: true }));
  }
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="22"/><w:lang w:val="ms-MY"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`;
  return zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + media.map((m, i) => `<Relationship Id="rImg${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/bbm${i + 1}.jpg"/>`).join('') + '</Relationships>'],
    ['word/document.xml', xml], ['word/styles.xml', styles], ...media
  ]);
}
const fname = (rec, ext) => `RPH ${rec.form.subjek} T${rec.form.tahun} ${rec.form.tarikh}.${ext}`.replace(/[\\/:*?"<>|]/g, '');

/* ---------- view ---------- */
const opt = (arr, v) => arr.map(x => `<option ${String(x) === String(v) ? 'selected' : ''}>${esc(x)}</option>`).join('');
const picked = f => f.dskp && f.sk && f.sp && KC.dskp.SUB.some(x => x.id === f.dskp.s && x.n === f.subjek) && String(f.tahun) === String(f.dskp.y);
function dskpCard(f) {
  const on = picked(f);
  return `<button type="button" class="dk-open ${on ? 'on' : ''}" id="dskpOpen"><span><b>${on ? esc(f.subjek) + ' · Tahun ' + esc(f.tahun) : 'Pilih SK dan SP dari DSKP'}</b><small>${on ? f.dskp.n + ' SP dipilih. Tekan untuk tukar.' : 'Tekan: Subjek → Tahun → SK → SP'}</small></span><i>${on ? 'Tukar' : 'Pilih'}</i></button>${on ? '<button type="button" class="btn pri dk-now" id="rphNow">Jana RPH sekarang</button>' : ''}`;
}
/* Pendidikan Kesihatan has its own activities and is a 30-minute lesson */
function tukar(f, was, now) {
  if (was === now) return;
  f.si = KC.pdpc.AUTO;
  if (now) { f.strategi = KC.pk.AUTO; if (+f.tempoh === 60) f.tempoh = 30; } else { f.strategi = KC.pdpc.AUTO; if (+f.tempoh === 30) f.tempoh = 60; if (f.auto && f.tema === f.auto.tema) f.tema = ''; }
}
/* picked standards go into the form; title and focus follow unless the teacher typed their own */
const guna = f => new Set(S().recs.filter(r => r.form.subjek === f.subjek && String(r.form.tahun) === String(f.tahun) && r.form.kelas === f.kelas).map(r => r.form.buku));
function usePick(p) {
  const f = readForm(), r = curRec(), auto = f.auto || {}, changed = p.sp !== f.sp;
  const mine = k => f[k] && f[k] !== auto[k] && !(changed && r && r.form[k] === f[k]);
  if (!mine('tajuk')) f.tajuk = p.tajuk;
  if (!mine('fokus')) f.fokus = p.fokus;
  if (!mine('tema')) f.tema = '';
  if (S()._contoh) f.tarikh = today();
  if (KC.pk.is(p)) { if (!mine('tema')) f.tema = p.fokus; auto.tema = p.fokus; }
  tukar(f, KC.pk.is(f), KC.pk.is(p));
  Object.assign(f, { subjek: p.subjek, tahun: p.tahun, sk: p.sk, sp: p.sp, dskp: p.dskp, auto: { tajuk: p.tajuk, fokus: p.fokus, ...(KC.pk.is(p) ? { tema: p.fokus } : {}) } });
  delete f.bukuK; KC.buku.sync(f, guna(f)); KC.buku.isiBorang(f);
  save(); KC.rerender(true); KC.toast('SK dan SP dimasukkan. Tekan Jana RPH sekarang.');
}
function render(el) {
  const s = S(), f = s.form, rec = curRec(), pk = KC.pk.is(f);
  if (!s.pdpc) { s.pdpc = 1; if (!pk && f.strategi === 'Roda soalan') f.strategi = KC.pdpc.AUTO; } // the old fixed default becomes automatic, once
  KC.buku.sync(f, guna(f));
  el.innerHTML = `
  <div class="head rv"><div><div class="eyebrow">01 — Bilik RPH</div><h1>SK masuk. <em>RPH siap.</em></h1><p>Pilih subjek, tahun, SK dan SP daripada DSKP. Tak perlu taip. Kota Cikgu menulis RPH lengkap dengan set induksi yang mencetus minda, aktiviti berkumpulan langkah demi langkah dan Kit BBM yang sepadan, sedia dicetak atau ditayang.</p></div>
   <div class="row"><span class="chip info">${s.recs.length} rekod</span>${s._contoh ? '<span class="chip wait">Contoh: RPH BM Tahun 2 cikgu</span>' : ''}</div></div>
  <div class="split">
   <div class="stack sticky">
    <form class="card rv" id="rphForm" autocomplete="off">
     ${dskpCard(f)}
     ${KC.buku.kotak(f)}
     ${pk ? '<p class="pk-nota">Templat khas Pendidikan Kesihatan digunakan untuk RPH ini.</p>' : ''}
     <div class="form">
      <label class="fld full"><span>Mata pelajaran</span><select class="in" id="rf-subjek">${opt(SUBJEK, f.subjek)}</select></label>
      <label class="fld"><span>Tahun</span><select class="in" id="rf-tahun">${opt([1, 2, 3, 4, 5, 6], f.tahun)}</select></label>
      <label class="fld"><span>Nama kelas</span><input class="in" id="rf-kelas" value="${esc(f.kelas)}" placeholder="Zamrud"></label>
      <label class="fld"><span>Tarikh</span><input class="in" type="date" id="rf-tarikh" value="${esc(f.tarikh)}"></label>
      <label class="fld"><span>Masa mula</span><input class="in" type="time" id="rf-mula" value="${esc(f.mula)}"></label>
      <label class="fld"><span>Tempoh (minit)</span><select class="in" id="rf-tempoh">${opt([30, 60, 90], f.tempoh)}</select></label>
      <label class="fld"><span>Bilangan murid</span><input class="in" type="number" inputmode="numeric" min="1" id="rf-murid" value="${esc(f.murid)}"></label>
      ${pk ? `<label class="fld full"><span>Nama guru</span><input class="in" id="rf-guru" value="${esc(s.guru || f.guru || '')}" placeholder="Tulis sekali sahaja; disimpan dalam peranti ini"></label>` : ''}
      <label class="fld full"><span>${pk ? 'Bidang' : 'Tema'}</span><input class="in" id="rf-tema" value="${esc(f.tema)}" ${KC.bm.is(f) ? 'list="temaBM" placeholder="Kosongkan untuk pilihan automatik"' : ''}>${KC.bm.is(f) ? `<datalist id="temaBM">${KC.bm.TEMA.map(t => `<option value="${esc(t)}">`).join('')}</datalist>` : ''}</label>
      <label class="fld ${pk ? 'full' : ''}"><span>${pk ? 'Topik' : 'Tajuk'}</span><input class="in" id="rf-tajuk" value="${esc(f.tajuk)}"></label>
      <label class="fld" ${pk ? 'hidden' : ''}><span>Kemahiran / aspek fokus</span><input class="in" id="rf-fokus" value="${esc(f.fokus)}"></label>
      <label class="fld full"><span>Standard Kandungan (SK)</span><textarea class="in" id="rf-sk" dir="auto" rows="3" placeholder="cth. 5.3 Memahami dan membina ayat mengikut konteks">${esc(f.sk)}</textarea></label>
      <label class="fld full"><span>Standard Pembelajaran (SP)</span><textarea class="in" id="rf-sp" dir="auto" rows="5" placeholder="cth. 5.3.2 Memahami, mengenal pasti dan menggunakan ayat mengikut konteks (iii) ayat majmuk">${esc(f.sp)}</textarea></label>
      <label class="fld"><span>Set induksi</span><select class="in" id="rf-si">${opt(KC.pdpc.namaSI(f), f.si || KC.pdpc.AUTO)}</select></label>
      <label class="fld"><span>Aktiviti Langkah 2</span><select class="in" id="rf-strategi">${opt(pk ? KC.pk.STRAT : KC.pdpc.namaAkt(f), f.strategi)}</select></label>
      <label class="fld" ${pk ? 'hidden' : ''}><span>Kaedah PBD</span><select class="in" id="rf-pbd">${opt(PBD, f.pbd)}</select></label>
      <label class="fld full"><span>Nota untuk penjana (pilihan)</span><input class="in" id="rf-nota" value="${esc(f.nota)}" placeholder="cth. ramai murid lemah membaca; guna bahan maujud"></label>
     </div>
     <div class="row" style="margin-top:18px">
      ${sampleFn ? '<button class="btn pri" type="submit" id="rphAi">Jana RPH dengan Claude</button><button class="btn" type="button" id="rphTpl">Templat pantas</button>' : '<button class="btn pri" type="button" id="rphTpl">Jana RPH</button>'}
     </div>
     <div id="rphProg"></div>
    </form>
    <div class="card rv"><h3>Rekod saya</h3>
     ${s.recs.length ? [...s.recs].sort((a, b) => (b.form.tarikh || '').localeCompare(a.form.tarikh || '')).map(r => `<div class="rec"><div><b>${esc(r.form.subjek)} · Tahun ${esc(r.form.tahun)} ${esc(r.form.kelas)}</b><div class="xs mut">${esc(fmtD(r.form.tarikh))} · ${esc(r.form.tajuk || r.form.sp.slice(0, 40))}${r.id === s.curId ? ' · <span class="lime">dibuka</span>' : ''}</div></div><div class="row" style="gap:6px"><button class="btn sm" data-open="${r.id}">Buka</button><button class="btn sm" data-dup="${r.id}" title="Salin ke minggu depan">+7 hari</button><button class="btn sm dang" data-del="${r.id}" aria-label="Padam">Padam</button></div></div>`).join('') : '<div class="empty">Belum ada RPH. Isi SK dan SP, kemudian tekan Jana.</div>'}
    </div>
   </div>
   <div class="stack">
    ${rec ? `<div class="tabs rv" role="tablist" style="margin-bottom:4px"><button role="tab" class="${pane === 'rph' ? 'on' : ''}" data-pane="rph">Kertas RPH</button><button role="tab" class="${pane === 'bbm' ? 'on' : ''}" data-pane="bbm">Kit BBM · ${KC.bbm.bil(kitOf(rec), rec.form)} gambar</button></div>` : ''}
    <div class="row between rv" ${rec && pane === 'bbm' ? 'hidden' : ''}>
     <div class="row"><button class="btn sm" id="rxDocx">Muat turun Word</button><button class="btn sm" id="rxHtml">Muat turun HTML (cetak)</button><button class="btn sm" id="rxCopy">Salin teks</button></div>
     <span class="xs dim">${rec ? (rec.ai ? 'Dijana oleh Claude · ' : '') + 'disimpan automatik' : ''}</span>
    </div>
    ${rec ? tukarBar(rec) : ''}
    ${rec && pane === 'bbm' ? `<div class="rv" id="kitWrap">${kitView(rec)}</div>` : ''}
    <div class="paperwrap rv" id="paperWrap" ${rec && pane === 'bbm' ? 'hidden' : ''}>${rec ? `<article class="paper" id="paper">${paper(rec)}</article>` : `<div class="paper" style="text-align:center;color:#555;padding:80px 20px"><h4>RANCANGAN PENGAJARAN HARIAN</h4><p>RPH anda akan muncul di sini.</p></div>`}</div>
   </div>
  </div>`;
  bind(el);
  if (rec && pane === 'rph') KC.bbm.prep(kitOf(rec)).then(ch => { const p = $('#paper'); if (!p || curRec() !== rec) return; rec.doc.pk ? KC.pk.fill(p, kitOf(rec)) : ch && isiGambar(p, rec); });
  if (rec && pane === 'bbm') KC.bbm.prep(kitOf(rec)).then(ch => { if (ch && pane === 'bbm' && $('#kitWrap')) KC.rerender(true); });
}

/* ---------- "Tukar" on a finished RPH: another set induksi or activity, everything else stays ---------- */
let batal = null;
const aktPK = f => { const a = KC.pk.aktiviti(f), L = KC.pk.STRAT.filter(x => x !== KC.pk.AUTO && (!/^Pasar/.test(x) || /^Pasar/.test(KC.pk.aktiviti({ ...f, strategi: '' })))); return L[(L.indexOf(a) + 1) % L.length]; };
const kiniP = r => r.doc.pdpc || KC.pdpc.pilih(r.form, []);
function tukarBar(r) {
  const [si, akt] = KC.pdpc.nama(kiniP(r)), ada = !!r.doc.pdpc, a = r.doc.pk ? KC.pk.aktiviti(r.form) : akt;
  return `<div class="tukar rv"><div><span class="xs mut">Set induksi</span><b>${esc(ada ? si : 'Sedia ada')}</b><button class="btn sm" data-tukar="si">Cuba yang lain</button></div><div><span class="xs mut">Aktiviti Langkah 2</span><b>${esc(ada ? a : 'Sedia ada')}</b><button class="btn sm" data-tukar="akt">Cuba yang lain</button></div>${batal && batal.id === r.id ? '<button class="btn sm" data-tukar="batal">Kembalikan</button>' : ''}</div>`;
}
function tukarLangkah(r, apa) {
  if (apa === 'batal') { if (batal && batal.id === r.id) { r.doc = batal.doc; r.form = batal.form; batal = null; save(); KC.rerender(true); KC.toast('RPH dikembalikan seperti sebelum ditukar.'); } return; }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), isiL = l => l && [l.isi, l.aktiviti, l.catatan];
  const f = clone(r.form), P = kiniP(r), pk = !!r.doc.pk, lama = r.doc.pdpc ? buat(f, P) : null, f2 = clone(f); let P2;
  if (apa === 'si') { const n = KC.pdpc.seterusnya(f, 'si', P.si); P2 = { ...P, si: KC.pdpc.pilih({ ...f, si: n }, []).si }; }
  else if (pk) { f2.strategi = aktPK(f); P2 = P; }
  else { const q = KC.pdpc.pilih({ ...f, strategi: KC.pdpc.seterusnya(f, 'akt', P.akt) }, []); P2 = { ...P, akt: q.akt, aktN: q.aktN }; }
  batal = { id: r.id, doc: clone(r.doc), form: clone(r.form) };
  const d = r.doc, b = buat(f2, P2), x = apa === 'si' ? 0 : 2, k = kitOf(r), nama = (d.langkah[x] || {}).nama;
  if (!d.langkah[x]) return KC.toast('Langkah ini tiada dalam RPH.');
  d.langkah = d.langkah.map((l, i) => { const n = b.langkah[i]; return n && (i === x || lama && d.langkah.length === lama.langkah.length && same(isiL(l), isiL(lama.langkah[i]))) ? { ...n, nama: l.nama, minit: l.minit } : l; });
  if (lama) {
    const ikut = (o, l, n) => Object.keys(n).forEach(q => { if (!/^(langkah|kit|pk|pdpc|bbm)$/.test(q) && same(o[q], l[q])) o[q] = n[q]; });
    ikut(d, lama, b); if (pk) ikut(d.pk, lama.pk, b.pk);
  }
  /* materials: drop what only the old step used, add what the new one needs */
  const N = y => y.perkara.toLowerCase().trim(), A = new Set((lama ? lama.bbm : []).map(N)), B = new Set(b.bbm.map(N));
  if (lama && same(d.bbm, lama.bbm)) d.bbm = b.bbm;
  else { d.bbm = d.bbm.filter(y => !A.has(N(y)) || B.has(N(y))); const H = new Set(d.bbm.map(N)); d.bbm.push(...b.bbm.filter(y => !H.has(N(y)) && (!lama || !A.has(N(y))))); }
  r.form = f2; d.pdpc = P2;
  const p0 = lama ? lama.kit.pd || {} : {}, p1 = b.kit.pd, pd = { ...p1 };
  if (k.pd) Object.keys(p1).forEach(q => { if (q in p0 && same(p0[q], p1[q]) && k.pd[q] !== undefined) pd[q] = k.pd[q]; });
  k.pd = pd;
  const c = KC.bbm.cad(d, f2), U = d.langkah.map(l => l.nama);
  k.cadangan = k.ai ? [...c.filter(y => y.langkah === nama), ...k.cadangan.filter(y => y.langkah !== nama)].sort((p, q) => U.indexOf(p.langkah) - U.indexOf(q.langkah)) : c;
  save(); KC.rerender(true);
  KC.toast(apa === 'si' ? 'Set induksi ditukar: ' + KC.pdpc.nama(P2)[0] : 'Aktiviti ditukar: ' + (pk ? KC.pk.aktiviti(f2) : P2.aktN));
}

/* redraw only the textbook box, so a tap on another button is never lost */
function bukuBaru(f) {
  KC.buku.sync(f, guna(f));
  const el = $('#bukuBox'), h = KC.buku.kotak(f), op = $('#dskpOpen'), fk = document.activeElement?.id === 'rf-buku';
  if (el) { if (h) el.outerHTML = h; else el.remove(); } else if (h && op) (($('#rphNow')) || op).insertAdjacentHTML('afterend', h);
  if (fk) $('#rf-buku')?.focus({ preventScroll: true });
}
function readForm() {
  const g = id => $('#rf-' + id).value;
  const f = S().form;
  ['subjek', 'tahun', 'kelas', 'tarikh', 'mula', 'tempoh', 'murid', 'tema', 'tajuk', 'fokus', 'sk', 'sp', 'si', 'strategi', 'pbd', 'nota'].forEach(k => f[k] = g(k));
  const bk = $('#rf-buku'); if (bk) f.buku = bk.value;
  const gu = $('#rf-guru'); if (gu) S().guru = f.guru = gu.value.trim();
  f.tempoh = +f.tempoh || 60; f.murid = Math.max(1, +f.murid || 30);
  return f;
}
function addRec(form, doc, ai) {
  const s = S(); const rec = { id: uid(), at: Date.now(), form: clone(form), doc, ai };
  s.recs.push(rec); s.curId = rec.id; save(); return rec;
}
const STEPS = ['Membaca SK dan SP', 'Merangka objektif dan kriteria kejayaan', 'Menyusun langkah PdP bermasa', 'Menyemak BBM dan EMK', 'Melukis gambar BBM'];
function progress(step, done) {
  const p = $('#rphProg'); if (!p) return;
  p.innerHTML = `<div class="steps">${STEPS.map((t, i) => `<div class="${i < step || done ? 'ok' : i === step ? 'on' : ''}"><i></i>${t}</div>`).join('')}</div>${done ? '' : '<div class="row" style="margin-top:10px"><button class="btn sm" type="button" id="rphStop">Berhenti</button></div>'}`;
  const st = $('#rphStop'); if (st) st.onclick = () => gen && gen.ctl.abort();
}
function skeleton() {
  const w = $('#paperWrap'); if (!w) return;
  w.innerHTML = `<div class="paper gen"><div class="scan"></div><h4>RANCANGAN PENGAJARAN HARIAN</h4>${Array.from({ length: 16 }, (_, i) => `<div class="skel" style="width:${[92, 70, 84, 60, 95, 78][i % 6]}%"></div>`).join('')}</div>`;
}
async function runAI() {
  const f = readForm();
  if (!f.sk.trim() || !f.sp.trim()) { KC.toast('Isi Standard Kandungan dan Standard Pembelajaran dahulu.'); return; }
  if (gen) return;
  gen = { ctl: new AbortController() };
  const btn = $('#rphAi'); btn && (btn.disabled = true, btn.textContent = 'Menjana…');
  skeleton(); progress(0);
  let step = 0;
  const bump = n => { if (n > step) { step = n; progress(step); } };
  const tm = setTimeout(() => bump(1), 2500);
  try {
    const P = KC.pdpc.pilih(f, S().recs), d = await sampleFn.json(prompt(f, P), {
      modelTier: 'default', cache: false, signal: gen.ctl.signal,
      onText: ({ text }) => { bump(text.includes('"langkah"') ? (((text.match(/"nama"/g) || []).length >= 4) ? 3 : 2) : 1); }
    });
    lengkap(f); const b0 = KC.pk.is(f) ? { ...d, objektif: '-' } : d, doc = KC.pk.is(f) ? KC.pk.norm(d, f, norm(b0, f), flat, P) : norm(d, f);
    doc.pdpc = P;
    progress(4);
    try { doc.kit = padan(KC.pk.kit(KC.bbm.norm(await sampleFn.json(KC.bbm.prompt(f, doc), { modelTier: 'default', cache: false, signal: gen.ctl.signal }), f, doc), f, doc), f, doc); }
    catch (e) { if (e && e.code === 'cancelled') throw e; doc.kit = kitBaru(f, doc); }
    progress(5, true);
    addRec(f, doc, true);
    KC.toast('RPH dan Kit BBM siap. Buka tab Kit BBM untuk gambar.');
  } catch (e) {
    const c = e && e.code;
    if (c === 'not_granted' || c === 'sampling_disabled' || c === 'capability_disabled' || c === 'capability_removed' || c === 'not_declared') { sampleFn = null; lengkap(f); addRec(f, buat(f), false); }
    KC.toast(ERR[c] || 'Penjanaan terganggu. Cuba sekali lagi.');
  } finally { clearTimeout(tm); gen = null; KC.rerender(); requestAnimationFrame(() => $('#paper')?.classList.add('muncul')); }
}
function runTpl() {
  const f = readForm();
  if (!f.sk.trim() && !f.sp.trim() && !f.tajuk.trim()) { KC.toast('Isi sekurang-kurangnya SP atau tajuk.'); return; }
  lengkap(f); addRec(f, buat(f), false); KC.rerender();
  requestAnimationFrame(() => $('#paper')?.classList.add('muncul'));
  KC.toast('RPH dan Kit BBM siap. Sunting terus pada kertas.');
}

let editT, kitT;
async function runKit() {
  const r = curRec(); if (!r || !sampleFn || kitGen) return;
  kitGen = { ctl: new AbortController() }; KC.rerender(true);
  const g = $('.kit-gal'); g && g.classList.add('busy');
  try { r.doc.kit = padan(KC.pk.kit(KC.bbm.norm(await sampleFn.json(KC.bbm.prompt(r.form, r.doc), { modelTier: 'default', cache: false, signal: kitGen.ctl.signal }), r.form, r.doc), r.form, r.doc), r.form, r.doc); save(); KC.toast('Kit BBM baharu siap.'); }
  catch (e) { KC.toast(ERR[e && e.code] || 'Kit BBM tidak dapat dijana. Templat dikekalkan.'); }
  finally { kitGen = null; KC.rerender(true); }
}
function bind(el) {
  const form = $('#rphForm', el);
  form.onsubmit = e => { e.preventDefault(); runAI(); };
  form.oninput = e => {
    const was = KC.pk.is(S().form), f = readForm(), now = KC.pk.is(f);
    if (e.target.id === 'rf-subjek' && was !== now) { tukar(f, was, now); save(); KC.rerender(true); $('#rf-subjek')?.focus({ preventScroll: true }); return; }
    const id = e.target.id;
    if (id === 'rf-buku') { KC.buku.isiBorang(f); $('#rf-tajuk').value = f.tajuk; $('#rf-tema').value = f.tema; }
    if (/^rf-(buku|subjek|tahun|sp)$/.test(id)) bukuBaru(f);
    clearTimeout(editT); editT = setTimeout(save, 600);
  };
  $('#dskpOpen', el).onclick = () => KC.dskp.open(readForm(), usePick);
  const nw = $('#rphNow', el); if (nw) nw.onclick = () => sampleFn ? runAI() : runTpl();
  const tb = $('#rphTpl', el); if (tb) tb.onclick = runTpl;
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const s = S();
    if (b.dataset.open) { s.curId = b.dataset.open; const r = curRec(); s.form = clone(r.form); save(); KC.rerender(); }
    else if (b.dataset.dup) { const r = s.recs.find(x => x.id === b.dataset.dup); const n = clone(r); n.id = uid(); n.at = Date.now(); n.form.tarikh = KC.addDays(r.form.tarikh, 7); s.recs.push(n); s.curId = n.id; s.form = clone(n.form); save(); KC.rerender(); KC.toast('Disalin ke ' + fmtD(n.form.tarikh) + '.'); }
    else if (b.dataset.del) KC.confirm('Padam RPH ini?', 'Rekod akan dipadam daripada simpanan anda.', () => { s.recs = s.recs.filter(x => x.id !== b.dataset.del); if (s.curId === b.dataset.del) s.curId = s.recs[0]?.id || null; save(); KC.rerender(); }, 'Padam');
    else if (b.dataset.tukar) { const r = curRec(); r && tukarLangkah(r, b.dataset.tukar); }
    else if (b.dataset.pane) { pane = b.dataset.pane; KC.rerender(true); }
    else if (b.id === 'kxShow') { const r = curRec(); r && KC.bbm.prep(kitOf(r)).finally(() => KC.bbm.show(kitOf(r), r.form)); }
    else if (b.dataset.show) { const r = curRec(); r && KC.bbm.prep(kitOf(r)).finally(() => KC.bbm.show(kitOf(r), r.form, KC.bbm.sheets(kitOf(r), r.form)[+b.dataset.show].id)); }
    else if (b.dataset.png) { const r = curRec(); if (!r) return; const sh = KC.bbm.sheets(kitOf(r), r.form)[+b.dataset.png]; b.disabled = true; KC.bbm.prep(kitOf(r)).then(() => KC.bbm.png(KC.bbm.sheets(kitOf(r), r.form)[+b.dataset.png].svg, 2.5)).then(blob => KC.download(`BBM ${sh.t} ${r.form.tajuk || r.form.subjek}.png`.replace(/[\\/:*?"<>|]/g, ''), blob)).catch(() => KC.toast('Gambar tidak dapat dibina.')).finally(() => b.disabled = false); }
    else if (b.id === 'kxPrint') { const r = curRec(); r && KC.bbm.prep(kitOf(r)).finally(() => KC.download(fname(r, 'html'), htmlDoc(r))); }
    else if (b.id === 'kxAi') runKit();
    else if (b.dataset.fs != null) { const r = curRec(); r && fotoSearch(r, b.dataset.fs); }
    else if (b.dataset.fe != null) { const r = curRec(); if (!r) return; const it = itemAt(kitOf(r), b.dataset.fe); if (it.img === 'none') delete it.img; else it.img = 'none'; save(); KC.bbm.prep(kitOf(r)).finally(() => KC.rerender(true)); }
    else if (b.dataset.jump) { const j = b.dataset.jump, t = $('#sh-' + j) || (/roda|soalan/.test(j) && ($('#sh-roda') || $('#sh-soalan'))); t && t.scrollIntoView({ behavior: 'smooth', block: 'center' }); t && (t.classList.remove('ping'), void t.offsetWidth, t.classList.add('ping')); }
    else if (b.id === 'rxCopy') { const r = curRec(); r && KC.copy(plain(r)); }
    else if (b.id === 'rxHtml') { const r = curRec(); r && KC.bbm.prep(kitOf(r)).finally(() => KC.download(fname(r, 'html'), htmlDoc(r))); }
    else if (b.id === 'rxDocx') { const r = curRec(); if (!r) return; b.disabled = true; Promise.resolve().then(() => docx(r)).then(blob => KC.download(fname(r, 'docx'), blob)).catch(e => { console.error(e); KC.toast('Fail Word tidak dapat dibina. Cuba Muat turun HTML.'); }).finally(() => b.disabled = false); }
  };
  const kw = $('#kitWrap', el);
  if (kw) kw.addEventListener('change', async e => {
    const i = e.target.dataset && e.target.dataset.fu; if (i == null || !e.target.files[0]) return;
    const r = curRec(), it = itemAt(kitOf(r), i);
    try { it.img = await KC.bbm.upload(e.target.files[0]); save(); KC.toast('Foto dimuat naik. Foto disimpan dalam peranti ini sahaja.'); }
    catch (er) { KC.toast(er && er.code === 'quota' ? 'Storan peranti penuh. Padam beberapa foto atau RPH lama.' : 'Foto tidak dapat dibaca.'); }
    KC.rerender(true);
  });
  if (kw) kw.addEventListener('input', e => {
    const p = e.target.dataset && e.target.dataset.kf; if (!p) return;
    const r = curRec(), k = kitOf(r); KC.bbm.setF(k, p, e.target.value);
    clearTimeout(kitT); kitT = setTimeout(() => {
      save(); const sh = KC.bbm.sheets(k, r.form);
      sh.forEach(s => { const d = $('#sh-' + s.id + ' .sv', kw); if (d) d.innerHTML = svgFit(s.svg); });
    }, 350);
  });
  const p = $('#paper', el); if (!p) return;
  p.addEventListener('input', e => {
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    const r = curRec(); let v = e.target.innerText.replace(/\n$/, '');
    if (k[0] === 'b') { const [, i, j, n] = k.split('.'), c = r.doc.langkah[i].catatan, N = bbmSplit(c[j]); N[n] = v.replace(/\s*\n\s*/g, ' ').trim(); c[j] = 'BBM: ' + N.filter(Boolean).join(', '); clearTimeout(editT); editT = setTimeout(save, 700); return; }
    if (/^d\.langkah\.\d+\.(isi|catatan)\./.test(k)) v = v.replace(/\s*\n\s*/g, ' ');
    if (/\.minit$/.test(k)) v = Math.max(1, Math.round(num(v)) || 1);
    if (k === 'f.murid') v = Math.max(1, Math.round(num(v)) || 1);
    setPath(getRoot(r, k), k.slice(2), v);
    if (k[0] === 'f') { const fk = k.slice(2); if (fk in S().form) S().form[fk] = v; if (fk === 'guru') { S().guru = v; const g = $('#rf-guru'); if (g) g.value = v; } }
    clearTimeout(editT); editT = setTimeout(save, 700);
  });
  p.addEventListener('focusout', e => { const k = e.target.dataset && e.target.dataset.k; if (k && /\.minit$|f\.murid/.test(k)) { save(); KC.rerender(); } else if (k && k[0] === 'b') { save(); const s = e.target.nextElementSibling, r = curRec(), nm = e.target.innerText.trim(); if (/,|;/.test(nm) || !nm) KC.rerender(true); else if (s && r) { s.dataset.gb = `b|0|${nm}`; s.innerHTML = gambar(r, s.dataset.gb); } } });
  p.addEventListener('keydown', e => {
    const t = e.target, k = t.dataset && t.dataset.k; if (!k) return;
    if (t.classList.contains('gl')) return; // reflection space: free text, Enter makes a new line
    if (k[0] === 'b') { /* a BBM name: Enter adds another BBM, and its picture follows the name */
      if (e.key === 'Enter') { e.preventDefault(); const [, i, j, n] = k.split('.'), c = curRec().doc.langkah[i].catatan, N = bbmSplit(c[j]); N.splice(+n + 1, 0, 'Kad gambar'); c[j] = 'BBM: ' + N.join(', '); save(); KC.rerender(true); requestAnimationFrame(() => { const x = $(`[data-k="b.${i}.${j}.${Math.min(+n + 1, N.length - 1)}"]`); if (x) { x.focus(); getSelection().selectAllChildren(x); } }); }
      return;
    }
    const li = t.closest('[data-list] > li'), ul = li && li.parentElement;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!ul) { t.blur(); return; }
      const r = curRec(), lk = ul.dataset.list, arr = lk.slice(2).split('.').reduce((o, x) => o[isFinite(x) ? +x : x], getRoot(r, lk));
      const i = +k.split('.').pop(); arr.splice(i + 1, 0, ''); save(); KC.rerender();
      requestAnimationFrame(() => { const n = $(`[data-k="${lk}.${i + 1}"]`); n && n.focus(); });
    } else if (e.key === 'Backspace' && ul && t.innerText.trim() === '') {
      const r = curRec(), lk = ul.dataset.list, arr = lk.slice(2).split('.').reduce((o, x) => o[isFinite(x) ? +x : x], getRoot(r, lk));
      if (arr.length > 1) { e.preventDefault(); const i = +k.split('.').pop(); arr.splice(i, 1); save(); KC.rerender(); requestAnimationFrame(() => { const n = $(`[data-k="${lk}.${Math.max(0, i - 1)}"]`); if (n) { n.focus(); const sel = getSelection(); sel.selectAllChildren(n); sel.collapseToEnd(); } }); }
    }
  });
}

KC.views.rph = { key: KEY, render, blank, segar: () => { batal = null; }, buat, lengkap, docx: () => docx(curRec()), stats: () => { const s = S(); return { n: s.recs.length, last: [...s.recs].sort((a, b) => b.at - a.at)[0] }; } };
}

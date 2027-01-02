/* Kota Cikgu — Kit BBM: ready-to-print teaching-aid pictures + per-step BBM suggestions for each RPH */
{
const { esc } = KC;
const X = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMO = /\p{Extended_Pictographic}/u;
const FONT = "'Arial Rounded MT Bold','Nunito','Trebuchet MS',Arial,Helvetica,sans-serif";
const EF = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
const PAL = ['#ff9f87', '#ffc56b', '#8fd3b6', '#8cc8ef', '#c7a6ee', '#f49ac1', '#a7d676', '#ffb38a', '#7fd1d8', '#f7a1a1'];
const SOFT = c => c + '33';
const lc = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const strip = s => String(s || '').replace(/^\s*[\d.]+\s*/, '').replace(/\(\w+\)\s*/g, '').replace(/\n+/g, ' ').trim();

/* ---------- word → picture lexicon (for the built-in template) ---------- */
const LEX = [
  [/kerbau/, '🐃', 'kerbau'], [/lembu/, '🐄', 'lembu'], [/kambing/, '🐐', 'kambing'], [/ayam/, '🐔', 'ayam'], [/itik/, '🦆', 'itik'], [/ikan/, '🐟', 'ikan'], [/kucing/, '🐈', 'kucing'], [/arnab/, '🐇', 'arnab'], [/burung/, '🐦', 'burung'], [/gajah/, '🐘', 'gajah'], [/harimau/, '🐅', 'harimau'], [/monyet/, '🐒', 'monyet'], [/rama/, '🦋', 'rama-rama'], [/semut/, '🐜', 'semut'], [/lebah/, '🐝', 'lebah'], [/ulat/, '🐛', 'ulat'], [/katak/, '🐸', 'katak'], [/haiwan|binatang/, '🐾', 'haiwan'], [/ternak|penternak/, '👨‍🌾', 'penternak'],
  [/pokok|pohon/, '🌳', 'pokok'], [/bunga/, '🌺', 'bunga'], [/tumbuh|benih|tanam/, '🌱', 'anak benih'], [/padi/, '🌾', 'padi'], [/sawah/, '🌾', 'sawah'], [/rumput/, '🌿', 'rumput'], [/daun/, '🍃', 'daun'], [/buah|epal/, '🍎', 'buah'], [/pisang/, '🍌', 'pisang'], [/durian/, '🌰', 'durian'], [/sayur/, '🥬', 'sayur'],
  [/sungai/, '🏞️', 'sungai'], [/air\b/, '💧', 'air'], [/pantai/, '🏖️', 'pantai'], [/laut/, '🌊', 'laut'], [/pelangi/, '🌈', 'pelangi'], [/batu/, '🪨', 'batu'], [/tanah/, '🟫', 'tanah'], [/hutan/, '🌳', 'hutan'], [/hujan/, '🌧️', 'hujan'], [/matahari|siang/, '☀️', 'matahari'], [/bulan|malam/, '🌙', 'bulan'], [/bintang/, '⭐', 'bintang'], [/cuaca|awan/, '⛅', 'awan'], [/api/, '🔥', 'api'], [/angin/, '🌬️', 'angin'], [/bumi|planet|alam/, '🌏', 'bumi'], [/gunung|bukit/, '⛰️', 'gunung'], [/sampah|kitar/, '♻️', 'kitar semula'],
  [/sekolah/, '🏫', 'sekolah'], [/rumah|kampung/, '🏡', 'rumah'], [/kedai|pasar|jual|beli/, '🛒', 'pasar'], [/hospital|doktor|sakit/, '🏥', 'hospital'], [/masjid|solat|ibadah/, '🕌', 'masjid'], [/kapal terbang|pesawat/, '✈️', 'kapal terbang'], [/kereta/, '🚗', 'kereta'], [/jalan raya/, '🛣️', 'jalan raya'], [/lori/, '🚚', 'lori'], [/bas\b/, '🚌', 'bas'], [/basikal/, '🚲', 'basikal'], [/kapal\b/, '🚢', 'kapal'], [/bot\b|perahu/, '⛵', 'bot'], [/perpustakaan/, '📚', 'perpustakaan'], [/taman/, '🏞️', 'taman'], [/kebun/, '🪴', 'kebun'],
  [/keluarga|ibu|bapa|ayah/, '👨‍👩‍👧', 'keluarga'], [/kawan|rakan|sahabat/, '🧑‍🤝‍🧑', 'kawan'], [/guru|cikgu/, '🧑‍🏫', 'guru'], [/murid|pelajar/, '🧒', 'murid'], [/bomba/, '🚒', 'bomba'], [/polis/, '👮', 'polis'], [/petani/, '👨‍🌾', 'petani'], [/nelayan/, '🎣', 'nelayan'], [/tukul|tukang/, '🔨', 'tukul'], [/peraih|niaga|usahawan/, '🤝', 'peniaga'],
  [/makan|nasi|makanan/, '🍚', 'nasi'], [/roti/, '🍞', 'roti'], [/telur/, '🥚', 'telur'], [/kek\b/, '🍰', 'kek'], [/kelapa/, '🥥', 'kelapa'], [/mangga/, '🥭', 'mangga'], [/tembikai/, '🍉', 'tembikai'], [/jagung/, '🌽', 'jagung'], [/minum|susu/, '🥛', 'susu'], [/sihat|kesihatan|bersenam|sukan/, '🏃', 'bersenam'], [/bola/, '⚽', 'bola'], [/gigi/, '🦷', 'gigi'], [/tidur/, '😴', 'tidur'], [/bersih|mandi|tangan/, '🧼', 'sabun'], [/perasaan|gembira/, '😊', 'gembira'],
  [/buku|baca|bacaan|cerita/, '📖', 'buku'], [/tulis|menulis|pensel/, '✏️', 'pensel'], [/lukis|seni|warna/, '🎨', 'warna'], [/gunting/, '✂️', 'gunting'], [/berus/, '🖌️', 'berus'], [/piano/, '🎹', 'piano'], [/kompang|gendang/, '🥁', 'gendang'], [/robot/, '🤖', 'robot'], [/badminton/, '🏸', 'badminton'], [/gimnastik/, '🤸', 'gimnastik'], [/muzik|lagu|nyanyi/, '🎵', 'lagu'], [/komputer|digital|teknologi/, '💻', 'komputer'], [/telefon/, '📱', 'telefon'], [/surat|poskad/, '✉️', 'surat'], [/bendera|negara|malaysia|merdeka/, '🇲🇾', 'Malaysia'],
  [/nombor|angka|bilang/, '🔢', 'nombor'], [/tambah/, '➕', 'tambah'], [/tolak/, '➖', 'tolak'], [/darab/, '✖️', 'darab'], [/bahagi/, '➗', 'bahagi'], [/pecahan/, '🍕', 'pecahan'], [/wang|duit|ringgit|harga|simpan/, '💵', 'wang'], [/masa|jam|waktu/, '⏰', 'jam'], [/ukur|panjang|pembaris/, '📏', 'pembaris'], [/berat|timbang/, '⚖️', 'timbangan'], [/isi padu|cecair/, '🧪', 'bikar'], [/bentuk|segi|bulatan/, '🔺', 'bentuk'], [/data|graf|carta/, '📊', 'carta'],
  [/magnet/, '🧲', 'magnet'], [/cahaya|lampu/, '💡', 'lampu'], [/elektrik|bateri/, '🔋', 'bateri'], [/eksperimen|sains|kaji/, '🔬', 'mikroskop'], [/bunyi/, '🔔', 'loceng'], [/tubuh|badan|organ/, '🫀', 'organ'], [/mata\b|melihat/, '👀', 'mata'], [/telinga|dengar/, '👂', 'telinga'],
  [/sejarah|warisan|tokoh/, '🏛️', 'warisan'], [/kraf|tenun|batik/, '🧵', 'kraf'], [/raya|perayaan/, '🎉', 'perayaan'], [/nilai|baik|hormat/, '💛', 'nilai murni'], [/rajin|usaha|kejayaan/, '🏆', 'kejayaan']
];
const SUBJ = {
  'Bahasa Melayu': [['📖', 'buku'], ['✏️', 'pensel'], ['🏫', 'sekolah'], ['🧑‍🤝‍🧑', 'kawan'], ['🌳', 'pokok'], ['🏡', 'rumah']],
  'Bahasa Inggeris': [['📖', 'book'], ['✏️', 'pencil'], ['🏫', 'school'], ['🍎', 'apple'], ['🐈', 'cat'], ['☀️', 'sun']],
  'Matematik': [['🔢', 'nombor'], ['➕', 'tambah'], ['🍎', 'epal'], ['📏', 'pembaris'], ['⏰', 'jam'], ['💵', 'wang']],
  'Sains': [['🔬', 'mikroskop'], ['🌱', 'anak benih'], ['💧', 'air'], ['☀️', 'matahari'], ['🧲', 'magnet'], ['🐛', 'ulat']],
  'Pendidikan Islam': [['🕌', 'masjid'], ['📖', 'kitab'], ['🤲', 'berdoa'], ['🧼', 'bersuci'], ['🌙', 'bulan'], ['💛', 'akhlak']],
  'Pendidikan Moral': [['💛', 'kasih sayang'], ['🤝', 'kerjasama'], ['🧑‍🤝‍🧑', 'kawan'], ['👨‍👩‍👧', 'keluarga'], ['🙏', 'hormat'], ['🌏', 'alam']],
  'Sejarah': [['🏛️', 'warisan'], ['🇲🇾', 'Malaysia'], ['📜', 'dokumen'], ['👑', 'raja'], ['⛵', 'pelabuhan'], ['🧵', 'kraf']],
  'Pendidikan Jasmani': [['🏃', 'berlari'], ['⚽', 'bola'], ['🤸', 'gimnastik'], ['🏸', 'badminton'], ['💧', 'air'], ['⏱️', 'masa']],
  'Pendidikan Kesihatan': [['🍎', 'buah'], ['🦷', 'gigi'], ['🧼', 'sabun'], ['😴', 'tidur'], ['🏃', 'bersenam'], ['🥛', 'susu']],
  'Pendidikan Seni Visual': [['🎨', 'warna'], ['🖌️', 'berus'], ['✂️', 'gunting'], ['📐', 'garisan'], ['🧵', 'corak'], ['🖼️', 'lukisan']],
  'Pendidikan Muzik': [['🎵', 'not'], ['🥁', 'gendang'], ['🎹', 'piano'], ['🎤', 'nyanyi'], ['👏', 'tepuk'], ['🎶', 'irama']],
  'Reka Bentuk dan Teknologi': [['💻', 'komputer'], ['🔧', 'alat'], ['📐', 'lakaran'], ['🤖', 'robot'], ['💡', 'idea'], ['🔨', 'tukul']],
  'Bahasa Arab': [['📖', 'كتاب'], ['🏫', 'مدرسة'], ['✏️', 'قلم'], ['🏡', 'بيت'], ['🌙', 'قمر'], ['🍎', 'تفاح']]
};
const GEN = [['📖', 'buku'], ['✏️', 'pensel'], ['💡', 'idea'], ['🏫', 'sekolah'], ['⭐', 'bintang'], ['🧑‍🤝‍🧑', 'kawan']];
const STOP = new Set('dan yang untuk dengan dalam pada atau serta oleh ini itu ke dari daripada secara mengikut tentang bagi kepada adalah ialah dapat boleh murid perkara memahami mengenal pasti menggunakan membina menyatakan menerangkan mengetahui menulis membaca bertutur konteks pelbagai sesuatu tersebut melalui berdasarkan mendengar memberi respons cara'.split(' '));

/* BBM catalogue: how to use / prepare common teaching aids */
const CAT = [
  [/lampu suluh/, 'Maujud', 'Wakil murid menyuluh kadbod untuk mencari perkataan tersembunyi.', 'Guna lampu suluh telefon jika tiada lampu suluh.', ''],
  [/kad klu/, 'Grafik', 'Baca satu klu, beri masa 10 saat untuk meneka, kemudian baca klu seterusnya.', 'Cetak dan potong tiga kad klu, atau tayang satu demi satu dengan butang Tayang.', 'klu'],
  [/puzzle/, 'Grafik', 'Setiap kumpulan mencantum enam kepingan gambar dalam masa satu minit.', 'Cetak enam salinan, potong ikut garisan dan masukkan dalam sampul.', 'puzzle'],
  [/mitos|dua betul|tersilap/, 'Grafik', 'Tampal di papan putih; murid memilih jawapan dahulu, kemudian memberikan sebab.', 'Cetak dan potong. Simpan kunci jawapan di bahagian bawah untuk guru.', 'bs'],
  [/kad betul/, 'Grafik', 'Murid mengangkat kad serentak supaya guru dapat melihat jawapan seluruh kelas.', 'Cetak di atas kertas hijau dan merah, satu set bagi setiap murid.', 'bs'],
  [/ganjil|bisikan|rahsia|tanpa suara/, 'Grafik', 'Guna semasa set induksi; pastikan murid meneka sendiri sebelum jawapan dibuka.', 'Cetak pada kad manila dan potong ikut garisan.', 'siKad'],
  [/pantun pembuka/, 'Grafik', 'Tunjukkan dua baris pembayang dahulu, kemudian buka dua baris maksud.', 'Cetak A3 dan lipat bahagian maksud ke belakang.', 'pantun'],
  [/^tag nama/, 'Maujud', 'Guru memakai tag nama dan bercakap mengikut watak.', 'Cetak, laminasi dan ikat dengan reben atau pin baju.', 'tag'],
  [/^tag /, 'Maujud', 'Ketua kumpulan memakai tag semasa membentangkan hasil kumpulan.', 'Cetak enam tag, laminasi dan pasang pin baju.', 'tag'],
  [/kain penutup/, 'Maujud', 'Tutup semua kad gambar sebaik sahaja masa 30 saat tamat.', 'Guna sehelai kain gelap atau kertas mahjung.', ''],
  [/kad peranan/, 'Bercetak', 'Setiap ahli memegang satu kad supaya semua murid ada tugas.', 'Cetak enam set dan laminasi; boleh diguna semula setiap minggu.', 'peranan'],
  [/kad padan/, 'Bercetak', 'Setiap murid mendapat satu kad dan mencari pasangannya di dalam kelas.', 'Cetak tiga set, potong dan kocok kad sebelum kelas.', 'padan'],
  [/ayat gergasi/, 'Grafik', 'Setiap ahli memegang satu perkataan dan kumpulan berdiri mengikut susunan ayat.', 'Cetak A3 supaya besar, potong dan masukkan setiap ayat ke dalam satu sampul.', 'l2Kad'],
  [/kad (pakar|misi|situasi|arahan)/, 'Bercetak', 'Edar mengikut kumpulan; murid membaca kad dahulu sebelum berbincang.', 'Cetak dan potong; laminasi jika mahu diguna semula.', 'l2Kad'],
  [/dua pujian/, 'Bercetak', 'Kumpulan menulis dua pujian dan satu cadangan selepas setiap persembahan.', 'Cetak satu salinan bagi setiap kumpulan.', 'l2Kad'],
  [/pasport/, 'Bercetak', 'Kumpulan membawa pasport ke setiap misi dan mengumpul bintang.', 'Lipat sekeping A4 dan tulis Misi 1, 2 dan 3.', ''],
  [/kerusi panas/, 'Maujud', 'Murid yang duduk di kerusi menjawab sebagai watak dalam cerita.', 'Hias sebuah kerusi dengan reben atau kain merah.', ''],
  [/kanta/, 'Maujud', 'Kumpulan detektif menggunakan kanta semasa mencari jawapan dalam buku teks.', 'Gunting kadbod bentuk kanta dan lekat plastik lut sinar.', ''],
  [/alat muzik/, 'Maujud', 'Kumpulan mengiringi bacaan puisi dengan rentak perlahan.', 'Guna botol berisi beras, tin kosong atau kompang sekolah.', ''],
  [/token|pinggan/, 'Maujud', 'Kumpulan membeli makanan dengan token dan menyusunnya di atas pinggan sihat.', 'Cetak enam salinan; gunting token dan laminasi pinggan.', 'pinggan'],
  [/pasar mini/, 'Maujud', 'Susun gambar makanan seperti gerai supaya kumpulan boleh membeli-belah.', 'Guna meja dan kotak kasut; tampal gambar makanan dari kad gambar.', ''],
  [/tiket keluar/, 'Bercetak', 'Murid menjawab satu soalan sebelum keluar; guru mengasingkan tiket untuk merancang bimbingan.', 'Cetak satu helaian bagi empat orang murid dan potong.', 'tiket'],
  [/senarai semak/, 'Bercetak', 'Ketua menandakan setiap langkah yang dilakukan dengan betul.', 'Cetak satu salinan bagi setiap kumpulan.', ''],
  [/petikan/, 'Bercetak', 'Murid membaca petikan secara kelas, kumpulan dan individu.', 'Cetak petikan satu salinan seorang, atau tayang di papan putih.', ''],
  [/baju soalan/, 'Maujud', 'Gantung baju bernombor; murid mengambil soalan mengikut nombor pada roda.', 'Gunting kertas warna bentuk baju, tulis nombor dan soalan, sepit pada tali.', 'roda'],
  [/kotak/, 'Maujud', 'Murid mengeluarkan kad dari dalam kotak dan membacanya.', 'Balut kotak dengan kertas warna, tebuk lubang dan masukkan kad perkataan.', 'kata'],
  [/rakaman/, 'Audio', 'Mainkan rakaman dua kali; murid mendengar dan memberikan respons.', 'Uji pembesar suara sebelum kelas.', ''],
  [/kamus/, 'Bercetak', 'Murid mencari makna perkataan secara berkumpulan.', 'Pinjam kamus dari perpustakaan, satu bagi setiap kumpulan.', ''],
  [/kad (huruf|suku kata)/, 'Grafik', 'Imbas kad; murid menyebut bunyi huruf atau suku kata.', 'Cetak pada kad manila, laminasi dan potong.', 'kata'],
  [/kadbod|suluh/, 'Maujud', 'Tunjukkan di hadapan kelas untuk mencetus rasa ingin tahu murid.', 'Kadbod A3, kertas warna dan gam. Sediakan 30 minit lebih awal.', 'situasi'],
  [/^kad gambar/, 'Grafik', 'Edar kepada kumpulan; murid menamakan dan membina ayat berdasarkan gambar.', 'Cetak kad gambar, laminasi dan potong ikut garisan.', 'gambar'],
  [/gambar situasi|gambar|poster|slaid|video|tayangan/, 'Grafik', 'Tayang atau tampal di papan putih; murid memerhati dan menjawab soalan guru.', 'Cetak gambar situasi A4/A3 berwarna, atau guna butang Tayang di kelas.', 'situasi'],
  [/kad (peribahasa|pernyataan)/, 'Grafik', 'Edar kepada kumpulan; murid membaca, berbincang dan mengelaskan kad.', 'Cetak pada kad manila dan potong ikut garisan.', 'kata'],
  [/pelekat|bahan amali/, 'Maujud', 'Edar kepada setiap kumpulan sebelum aktiviti bermula.', 'Asingkan satu set bagi setiap kumpulan di dalam beg plastik.', ''],
  [/hasil kerja/, 'Maujud', 'Tampal di hadapan kelas semasa pembentangan.', 'Simpan gambar hasil kerja sebagai bukti PBD.', ''],
  [/tidak/, 'Grafik', 'Murid mengangkat kad sambil berkata TIDAK dengan tegas.', 'Cetak dan potong dari halaman Kad Situasi.', 'l2Kad'],
  [/kad (perkataan|imbasan|kata)/, 'Grafik', 'Imbas kad satu demi satu; murid membaca dan menggunakan perkataan dalam ayat.', 'Cetak pada kad manila, laminasi supaya boleh diguna semula.', 'kata'],
  [/roda/, 'Maujud', 'Wakil kumpulan memutar roda; kumpulan menjawab soalan mengikut nombor.', 'Cetak roda A3, lekat pada kadbod, pasang paksi dengan pin tekan dan anak panah kertas.', 'roda'],
  [/kad soalan|kad tugasan|soalan/, 'Bercetak', 'Edar satu kad bagi setiap pasangan atau kumpulan.', 'Cetak kad soalan dan potong ikut garisan.', 'soalan'],
  [/carta|peta|i-think|nota|mahjung/, 'Grafik', 'Bina peta i-Think bersama murid sebagai nota ringkas.', 'Cetak peta i-Think, atau lukis semula pada kertas mahjung.', 'nota'],
  [/lembaran kerja|lembaran|latihan/, 'Bercetak', 'Edar mengikut tahap murid: A bimbingan, B pengukuhan, C pengayaan.', 'Fotostat satu salinan seorang.', 'lk'],
  [/buku teks|buku/, 'Bercetak', 'Murid merujuk contoh dalam buku teks.', 'Tandakan halaman berkaitan dengan nota lekat.', ''],
  [/papan putih mini|pen marker|marker/, 'Maujud', 'Kumpulan menulis jawapan dan menunjukkannya serentak.', 'Satu set bagi setiap kumpulan, berserta pemadam.', ''],
  [/komputer|projektor|wordwall|quizizz|kuiz/, 'Digital', 'Paparkan kuiz; murid menjawab secara berkumpulan.', 'Uji sambungan projektor sebelum kelas.', ''],
  [/skrip|prop|watak/, 'Maujud', 'Kumpulan berlakon mengikut situasi yang diberi.', 'Cetak skrip ringkas; sediakan prop mudah.', 'gambar'],
  [/nota lekat/, 'Maujud', 'Murid menulis komen dan menampal pada hasil kumpulan lain.', 'Satu pek bagi setiap kumpulan.', '']
];
/* Langkah 2 activity: Pendidikan Kesihatan picks its own by topic */
const strat = (f, k) => k && k.pd && k.pd.aktN || (KC.pk.is(f) ? KC.pk.aktiviti(f) : f.strategi), roda = (f, k) => /^Roda soalan/.test(strat(f, k));
const catOf = s => CAT.find(c => c[0].test(String(s).toLowerCase()));

/* ---------- template kit (no Claude needed) ---------- */
const topicOf = f => KC.topik(f);
function tpl(f, d) {
  const topik = topicOf(f), t = lc(topik), text = [f.tajuk, f.tema, f.sp, f.sk, f.nota].join(' ').toLowerCase();
  const bahasa = /Bahasa/i.test(f.subjek), math = /Matematik/i.test(f.subjek);
  const seen = new Set(), pics = [];
  LEX.forEach(([re, e, w]) => { if (new RegExp('(^|[^\\p{L}])(?:' + re.source + ')', 'u').test(text) && !seen.has(e)) { seen.add(e); pics.push({ e, t: w }); } });
  (SUBJ[f.subjek] || (f.subjek === 'Alam dan Manusia' && SUBJ.Sains) || GEN).forEach(([e, w]) => { if (pics.length < 6 && !seen.has(e)) { seen.add(e); pics.push({ e, t: w, am: 1 }); } });
  const words = [];
  [f.tajuk, f.tema, strip(f.sp)].join(' ').split(/[^\p{L}-]+/u).map(w => w.toLowerCase()).forEach(w => { if (w.length > 3 && !STOP.has(w) && !words.includes(w)) words.push(w); });
  pics.forEach(p => { if (words.length < 8 && !words.includes(p.t)) words.push(p.t); });
  const soalan = [
    `Apakah maksud ${t}?`, `Berikan satu contoh ${t}.`, `Nyatakan dua perkara yang kamu tahu tentang ${t}.`,
    bahasa ? `Bina satu ayat tentang ${t}.` : math ? `Selesaikan satu contoh soalan ${t} di papan putih mini.` : `Terangkan apa yang berlaku dalam gambar situasi.`,
    `Di manakah kamu pernah melihat ${t}?`, `Mengapakah ${t} penting dalam kehidupan kita?`,
    'Betulkan kesalahan dalam contoh yang guru tunjukkan.', `Soalan bonus: cipta contoh ${t} kamu sendiri!`
  ];
  const kit = {
    situasi: { tajuk: f.tajuk || topik, emoji: pics.slice(0, 6).map(p => p.e), kapsyen: 'Perhatikan gambar ini dengan teliti.', soalan: 'Apakah yang kamu lihat dalam gambar ini?' },
    gambar: pics.slice(0, 6),
    kata: { tajuk: 'Kad Perkataan: ' + topik, item: words.slice(0, 8) },
    soalan,
    nota: { tajuk: topik, pusat: topik, isi: ['Maksud: ...', 'Contoh 1: ...', 'Contoh 2: ...', 'Ciri-ciri: ...', 'Cara / langkah: ...', 'Kaitan dengan kehidupan: ...'] },
    lk: {
      tajuk: topik, arahan: 'Baca setiap soalan dengan teliti dan jawab di ruang yang disediakan.',
      a: [`Lihat kad gambar 1. Tulis namanya: ________`, `Bulatkan contoh ${t} yang betul.`, `Salin perkataan: ${words[0] || topik}`],
      b: [`Nyatakan dua contoh ${t}.`, bahasa ? `Bina satu ayat menggunakan perkataan "${words[1] || words[0] || topik}".` : `Selesaikan: (guru isi soalan) ________`, `Lengkapkan peta i-Think tentang ${t}.`],
      c: [`Terangkan ${t} dengan perkataan kamu sendiri.`, `Cipta satu contoh baharu berkaitan ${t} dan lukis gambarnya.`]
    },
    cadangan: [], ai: false
  };
  kit.cadangan = cadFrom(d, f);
  return kit;
}
/* per-step suggestions from the RPH's own "BBM:" notes */
function cadFrom(d, f) {
  const out = [], have = new Set();
  (d?.langkah || []).forEach(l => (l.catatan || []).filter(c => /^\s*BBM\s*:/i.test(c)).forEach(c => c.replace(/^\s*BBM\s*:\s*/i, '').split(/,|;|\bdan\b(?=\s+(?:kad|carta|papan|pen|buku|peta|roda|gambar|nota|lembaran|kertas|prop|kuiz|slaid|video|petikan|skrip))/i).map(s => s.trim()).filter(Boolean).forEach(nama => {
    const k = nama.toLowerCase(); if (have.has(k)) return; have.add(k);
    const m = KC.pdpc.RABA[k] ? [0, 'Maujud', 'Masukkan ke dalam kotak misteri; murid meraba dan meneka tanpa melihat.', 'Bawa objek sebenar yang bersih dan selamat disentuh.', ''] : catOf(nama) || [0, 'Maujud', 'Guna semasa ' + l.nama.toLowerCase() + '.', 'Sediakan sebelum kelas bermula.', ''];
    out.push({ langkah: l.nama, nama: nama.charAt(0).toUpperCase() + nama.slice(1), jenis: m[1], guna: m[2], sedia: m[3], gambar: m[4] });
  })));
  if (!out.some(c => c.gambar === 'lk')) out.push({ langkah: 'Langkah 3', nama: 'Lembaran kerja terbeza', jenis: 'Bercetak', guna: 'Edar mengikut tahap murid: A bimbingan, B pengukuhan, C pengayaan.', sedia: 'Fotostat satu salinan seorang.', gambar: 'lk' });
  if (!out.some(c => c.gambar === 'nota')) out.push({ langkah: 'Penutup', nama: 'Peta i-Think rumusan', jenis: 'Grafik', guna: 'Murid melengkapkan peta bersama guru sebagai rumusan.', sedia: 'Cetak peta i-Think, atau lukis semula pada kertas mahjung.', gambar: 'nota' });
  return out;
}

/* ---------- Claude ---------- */
function prompt(f, d) {
  return `Anda guru pakar KSSR yang mereka Bahan Bantu Mengajar (BBM) untuk sekolah rendah Malaysia. Berdasarkan RPH di bawah, sediakan isi untuk KIT BBM yang akan dilukis automatik sebagai bahan bercetak. Gunakan Bahasa Melayu baku${/Inggeris/i.test(f.subjek) ? ' (isi kad, soalan dan lembaran kerja dalam Bahasa Inggeris kerana subjek BI)' : ''}, sesuai untuk murid Tahun ${f.tahun}.

RPH
Mata pelajaran: ${f.subjek} · Tahun ${f.tahun} · ${f.murid} murid
Tema: ${f.tema || '-'} · Tajuk: ${f.tajuk || '-'}
SK: ${f.sk}
SP: ${f.sp}
Objektif: ${d.objektif}
Set induksi: ${d.pdpc ? KC.pdpc.nama(d.pdpc)[0] : d.langkah[0].isi[0]}
Aktiviti Langkah 2: ${strat(f, { pd: d.pdpc })}
Langkah: ${d.langkah.map(l => `${l.nama} [${l.isi.join('; ')}] (${l.catatan.filter(c => /^BBM/i.test(c)).join('; ')})`).join(' | ')}

PERATURAN
- "cadangan": 5 hingga 8 BBM, sekurang-kurangnya satu bagi setiap langkah. "jenis" salah satu: Maujud, Grafik, Bercetak, Digital, Audio. "guna" = cara guna dalam kelas (satu ayat). "sedia" = bahan dan cara menyediakan (satu ayat). "gambar" = salah satu: situasi, gambar, kata, roda, soalan, nota, lk, atau "" jika tiada gambar.
- Semua "emoji" mesti SATU emoji Unicode standard yang benar-benar menggambarkan perkara itu.
- "situasi": gambar situasi untuk Set Induksi; 4 hingga 6 emoji yang membentuk satu adegan; kapsyen satu ayat; satu soalan pencetus.
- "gambar": tepat 6 kad gambar {e: emoji, t: perkataan 1-2 patah}. Pilih kata nama konkrit yang boleh difoto (haiwan, benda, tempat, makanan), kerana kad akan dicetak dengan foto sebenar.
- "kata": 6 hingga 8 kad perkataan pendek (1-3 patah) yang menjadi fokus pelajaran.
- "soalan": tepat 8 soalan pendek (maksimum 14 patah perkataan) untuk ${roda(f, { pd: d.pdpc }) ? 'roda soalan' : 'kad soalan'}, dari mudah ke mencabar; soalan 8 ialah soalan bonus.
- "nota": peta i-Think; "pusat" 1-3 patah; tepat 6 "isi", setiap satu maksimum 8 patah perkataan.
- "lk": lembaran kerja terbeza; "a" 3 soalan bimbingan, "b" 3 soalan pengukuhan, "c" 2 soalan pengayaan; setiap soalan lengkap dan boleh dijawab terus atas kertas, maksimum 22 patah perkataan.

Balas HANYA satu objek JSON:
{"cadangan":[{"langkah":"Set Induksi","nama":"...","jenis":"Grafik","guna":"...","sedia":"...","gambar":"situasi"}],"situasi":{"tajuk":"...","emoji":["🐃","🌾"],"kapsyen":"...","soalan":"..."},"gambar":[{"e":"🐃","t":"kerbau"}],"kata":{"tajuk":"...","item":["..."]},"soalan":["..."],"nota":{"tajuk":"...","pusat":"...","isi":["..."]},"lk":{"tajuk":"...","arahan":"...","a":["..."],"b":["..."],"c":["..."]}}`;
}
function norm(x, f, d) {
  if (!x || typeof x !== 'object') throw { code: 'invalid_json' };
  const base = tpl(f, d), S = v => String(v ?? '').trim(), A = v => Array.isArray(v) ? v.map(S).filter(Boolean) : [];
  const emo = e => { e = S(e); return EMO.test(e) ? [...new Intl.Segmenter().segment(e)][0].segment : '⭐'; };
  const k = { ...base, ai: true };
  if (Array.isArray(x.cadangan) && x.cadangan.length) k.cadangan = x.cadangan.map(c => ({ langkah: S(c.langkah), nama: S(c.nama), jenis: S(c.jenis) || 'Maujud', guna: S(c.guna), sedia: S(c.sedia), gambar: (KIND[S(c.gambar)] ? S(c.gambar) : '') || (catOf(S(c.nama)) || [])[4] || '' })).filter(c => c.nama);
  if (x.situasi) k.situasi = { tajuk: S(x.situasi.tajuk) || base.situasi.tajuk, emoji: A(x.situasi.emoji).map(emo).slice(0, 6), kapsyen: S(x.situasi.kapsyen), soalan: S(x.situasi.soalan) };
  if (!k.situasi.emoji.length) k.situasi.emoji = base.situasi.emoji;
  const g = (Array.isArray(x.gambar) ? x.gambar : []).map(p => ({ e: emo(p.e ?? p.emoji), t: S(p.t ?? p.label) })).filter(p => p.t);
  if (g.length >= 3) k.gambar = g.slice(0, 6);
  const kt = A(x.kata?.item); if (kt.length >= 3) k.kata = { tajuk: S(x.kata.tajuk) || base.kata.tajuk, item: kt.slice(0, 8) };
  const sq = A(x.soalan); if (sq.length >= 4) k.soalan = sq.slice(0, 10);
  const ni = A(x.nota?.isi); if (ni.length >= 3) k.nota = { tajuk: S(x.nota.tajuk) || base.nota.tajuk, pusat: S(x.nota.pusat) || base.nota.pusat, isi: ni.slice(0, 8) };
  if (x.lk && (A(x.lk.a).length || A(x.lk.b).length)) k.lk = { tajuk: S(x.lk.tajuk) || base.lk.tajuk, arahan: S(x.lk.arahan) || base.lk.arahan, a: A(x.lk.a).slice(0, 4), b: A(x.lk.b).slice(0, 4), c: A(x.lk.c).slice(0, 3) };
  return k;
}

/* ---------- real photos: bundled library, Wikimedia search, teacher's own uploads ---------- */
const PH = new Map();            // ref -> { src: dataURL|null, cr: credit, u: source page }
let LIBX = null, libP = null;    // bundled library index (img/bbm/index.json)
const ONLINE = () => !window.claude && navigator.onLine !== false; // the claude.ai viewer cannot reach other sites
const loadLib = () => libP || (libP = fetch('img/bbm/index.json').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(x => (LIBX = x)));
const wordRe = re => new RegExp('(^|[^\\p{L}])(?:' + re.source + ')', 'u');
function libKey(t) {
  if (!LIBX) return null;
  const w = String(t || '').toLowerCase().trim(); if (!w) return null;
  if (LIBX[w]) return w;
  for (const k of Object.keys(LIBX)) if (k.toLowerCase() === w) return k;
  for (const [re, , lab] of LEX) if (LIBX[lab] && wordRe(re).test(w)) return lab;
  return null;
}
/* which photo an item uses: its own choice, else the library, else a Wikipedia search on its word */
function refOf(it, word) {
  if (it.img) return it.img === 'none' ? null : it.img;
  if (it.ph) return LIBX && LIBX[it.ph] ? 'lib:' + it.ph : null; // photo named by the lesson bank
  if (it.x) return LIBX && LIBX[word] ? 'lib:' + word : null; // exact photo or none: never a near match
  const k = libKey(word); if (k) return 'lib:' + k;
  return ONLINE() && word ? 'q:' + String(word).toLowerCase().trim() : null;
}
const sitWord = k => k.situasi.q || k.situasi.tajuk;
function sitRef(k) {
  const s = k.situasi; if (s.img) return s.img === 'none' ? null : s.img;
  const r = refOf({ x: s.x, ph: s.ph }, sitWord(k)); if (r && (r.startsWith('lib:') || !k.gambar[0])) return r;
  const refs = k.gambar.map(g => refOf(g, g.t)).filter(Boolean);
  const wide = refs.find(x => { const e = x.startsWith('lib:') && LIBX[x.slice(4)]; return e && e.w >= e.h * 1.25; });
  return wide || refs[0] || r;
}
const photo = ref => { const p = ref && PH.get(ref); return p && p.src ? p : null; };
const ofItem = (k, i) => photo(i < 0 ? sitRef(k) : refOf(k.gambar[i], k.gambar[i].t));

const blobURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function shrink(blob, max = 640, q = .8) {
  const u = URL.createObjectURL(blob);
  try {
    const im = new Image(); im.src = u; await im.decode();
    const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  } finally { URL.revokeObjectURL(u); }
}
/* small IndexedDB cache for downloaded photos (falls back to memory when storage is blocked) */
const idb = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((ok, no) => { try { const r = indexedDB.open('kc-foto', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }));
  const tx = (mode, fn) => open().then(db => new Promise((ok, no) => { const t = db.transaction('f', mode), q = fn(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }));
  return { get: k => tx('readonly', s => s.get(k)).catch(() => null), set: (k, v) => tx('readwrite', s => s.put(v, k)).catch(() => null) };
})();
const WM = u => String(u || '').replace('://thumb.wikimedia.org/', '://upload.wikimedia.org/').split('?')[0];
const api = (host, p) => fetch(`https://${host}/w/api.php?` + new URLSearchParams({ ...p, format: 'json', formatversion: 2, origin: '*' })).then(r => r.ok ? r.json() : Promise.reject(r.status));
const clean = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); };
/* Wikimedia Commons file info: 500px thumbnail + author + licence */
async function fileInfo(titles) {
  if (!titles.length) return [];
  const d = await api('commons.wikimedia.org', { action: 'query', titles: titles.map(t => t.startsWith('File:') ? t : 'File:' + t).join('|'), prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: 500, iiextmetadatafilter: 'Artist|LicenseShortName' });
  return (d.query?.pages || []).filter(p => p.imageinfo).map(p => { const ii = p.imageinfo[0], m = ii.extmetadata || {}; return { title: p.title, url: WM(ii.thumburl || ii.url), u: ii.descriptionurl, cr: (clean(m.Artist?.value) || 'Wikimedia Commons') + ' · ' + (clean(m.LicenseShortName?.value) || 'Commons'), lic: m.LicenseShortName?.value || '' }; }).filter(x => !/fair use|non-free/i.test(x.lic));
}
/* search: lead photos of Malay Wikipedia articles first, then Wikimedia Commons files */
async function search(q, n = 12) {
  const [ms, cm] = await Promise.allSettled([
    api('ms.wikipedia.org', { action: 'query', generator: 'search', gsrsearch: q, gsrlimit: 6, prop: 'pageimages', piprop: 'name', pilicense: 'free' }),
    api('commons.wikimedia.org', { action: 'query', generator: 'search', gsrsearch: 'filetype:bitmap ' + q, gsrnamespace: 6, gsrlimit: n, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: 500, iiextmetadatafilter: 'Artist|LicenseShortName' })
  ]);
  if (ms.status === 'rejected' && cm.status === 'rejected') throw { code: 'net' };
  const lead = ms.status === 'fulfilled' ? (ms.value.query?.pages || []).sort((a, b) => a.index - b.index).map(p => p.pageimage).filter(Boolean) : [];
  const a = await fileInfo([...new Set(lead)]).catch(() => []);
  const order = new Map(lead.map((t, i) => ['File:' + t.replace(/_/g, ' '), i]));
  a.sort((x, y) => (order.get(x.title) ?? 99) - (order.get(y.title) ?? 99));
  const b = cm.status === 'fulfilled' ? (cm.value.query?.pages || []).sort((x, y) => x.index - y.index).filter(p => p.imageinfo).map(p => { const ii = p.imageinfo[0], m = ii.extmetadata || {}; return { title: p.title, url: WM(ii.thumburl || ii.url), u: ii.descriptionurl, cr: (clean(m.Artist?.value) || 'Wikimedia Commons') + ' · ' + (clean(m.LicenseShortName?.value) || 'Commons'), lic: m.LicenseShortName?.value || '' }; }).filter(x => !/fair use|non-free/i.test(x.lic)) : [];
  const seen = new Set(); return [...a, ...b].filter(x => !seen.has(x.title) && seen.add(x.title)).slice(0, n);
}
/* automatic pick: only the lead photo of the Malay Wikipedia article with exactly this title (high precision) */
async function exact(w) {
  const d = await api('ms.wikipedia.org', { action: 'query', titles: w.charAt(0).toUpperCase() + w.slice(1), redirects: 1, prop: 'pageimages', piprop: 'name', pilicense: 'free' });
  const pg = (d.query?.pages || [])[0];
  return pg && pg.pageimage ? (await fileInfo([pg.pageimage]))[0] || null : null;
}
async function resolve(ref) {
  if (PH.has(ref)) return false;
  PH.set(ref, { src: null, pending: true });
  let v = null;
  try {
    if (ref.startsWith('lib:')) { const e = LIBX[ref.slice(4)]; if (e) v = { src: await blobURL(await (await fetch('img/bbm/' + e.f)).blob()), cr: e.a + ' · ' + e.l, u: e.u }, e.h > e.w * 1.05 && TOP.add(v.src); }
    else if (ref.startsWith('up:')) { const s = localStorage.getItem('kc-foto-' + ref.slice(3)); if (s) v = { src: s, cr: 'Foto guru' }; }
    else if (ref.startsWith('wm:') || ref.startsWith('q:')) {
      v = await idb.get(ref);
      if (!v && ONLINE()) {
        let hit = null;
        if (ref.startsWith('wm:')) { const [url, cr, u] = ref.slice(3).split('\u0001'); hit = { url, cr, u }; }
        else hit = await exact(ref.slice(2));
        if (hit) { v = { src: await shrink(await (await fetch(hit.url)).blob()), cr: hit.cr, u: hit.u }; idb.set(ref, v); }
      }
    }
  } catch { v = null; }
  PH.set(ref, v || { src: null });
  return !!(v && v.src);
}
/* load every photo a kit needs; resolves true when something new arrived */
async function prep(k) {
  await loadLib();
  const refs = [sitRef(k), ...k.gambar.map(g => refOf(g, g.t))].filter(Boolean);
  const r = await Promise.all([...new Set(refs)].map(resolve));
  return r.some(Boolean);
}
async function upload(file) {
  const src = await shrink(file, 720, .78), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  try { localStorage.setItem('kc-foto-' + id, src); } catch { throw { code: 'quota' }; }
  PH.set('up:' + id, { src, cr: 'Foto guru' });
  return 'up:' + id;
}
const wmRef = hit => 'wm:' + [hit.url, hit.cr, hit.u].join('\u0001');
const credits = k => { const out = []; [-1, ...k.gambar.map((_, i) => i)].forEach(i => { const p = ofItem(k, i); if (p && p.cr && p.cr !== 'Foto guru') out.push([i < 0 ? 'Gambar situasi' : 'Kad ' + (i + 1) + ' (' + k.gambar[i].t + ')', p.cr, p.u]); }); return out; };
/* upright photos keep their top (heads, faces) when a card crops them */
const TOP = new Set();
const img = (src, x, y, w, h, clip) => `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMid${TOP.has(src) ? 'YMin' : 'YMid'} slice"${clip ? ` clip-path="url(#${clip})"` : ''}/>`;

/* ---------- SVG drawing ---------- */
let seq = 0;
const wrap = (s, maxW, fs) => {
  const cw = fs * .54, max = Math.max(4, Math.floor(maxW / cw)), out = []; let cur = '';
  String(s || '').split(/\s+/).forEach(w => { if (!w) return; if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
  if (cur) out.push(cur); return out;
};
const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" style="font-family:${(o.emoji ? EF : FONT).replace(/'/g, '&quot;')};font-size:${o.fs || 18}px;font-weight:${o.w || 400};fill:${o.c || '#2e1f2c'}" text-anchor="${o.a || 'start'}"${o.mid ? ' dominant-baseline="central"' : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${X(s)}</text>`;
const lines = (x, y, arr, o = {}) => arr.map((l, i) => tx(x, y + i * (o.lh || (o.fs || 18) * 1.3), l, o)).join('');
const svg = (w, h, body, bg = '#fff') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
const foot = (w, h, f, label) => tx(40, h - 26, `Kota Cikgu · ${f.subjek} Tahun ${f.tahun}${f.kelas ? ' ' + f.kelas : ''} · ${label}`, { fs: 13, c: '#9a8796' }) + tx(w - 40, h - 26, f.tajuk || '', { fs: 13, c: '#9a8796', a: 'end' });
const head = (w, title, sub, col = '#ff9f87') => `<rect x="40" y="36" width="${w - 80}" height="78" rx="22" fill="${SOFT(col)}"/><circle cx="84" cy="75" r="22" fill="${col}"/>${tx(84, 76, '★', { fs: 22, c: '#fff', a: 'middle', mid: true })}${tx(122, 70, title, { fs: 30, w: 700 })}${sub ? tx(122, 98, sub, { fs: 15, c: '#6f5a69' }) : ''}`;
const cut = (x, y, w, h, r = 22) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="#b9a9b4" stroke-width="1.5" stroke-dasharray="8 6"/>`;

function sSituasi(k, f) {
  const W = 1123, H = 794, id = 'g' + (++seq), s = k.situasi, em = s.emoji.length ? s.emoji : ['⭐'];
  const slot = [[560, 455, 230], [270, 500, 150], [860, 505, 150], [130, 600, 96], [995, 612, 96], [760, 230, 90]];
  const sky = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3fb"/><stop offset=".62" stop-color="#fff3df"/></linearGradient></defs>`;
  const ph = ofItem(k, -1);
  const scene = ph ? `<defs><clipPath id="${id}c"><rect x="40" y="130" width="${W - 80}" height="560" rx="28"/></clipPath><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs><rect x="40" y="130" width="${W - 80}" height="560" rx="28" fill="#e9e2e6"/>${img(ph.src, 40, 130, W - 80, 560, id + 'c')}<rect x="40" y="130" width="${W - 80}" height="560" rx="28" fill="url(#${id}s)"/>` + tx(W - 62, 672, 'Foto: ' + ph.cr, { fs: 12, c: '#fff', a: 'end' }) : `<rect x="40" y="130" width="${W - 80}" height="560" rx="28" fill="url(#${id})"/>
   <circle cx="960" cy="215" r="52" fill="#ffd77a"/><circle cx="960" cy="215" r="76" fill="#ffd77a" opacity=".25"/>
   <g fill="#fff" opacity=".9"><ellipse cx="250" cy="210" rx="70" ry="26"/><ellipse cx="300" cy="196" rx="48" ry="26"/><ellipse cx="560" cy="180" rx="60" ry="20"/></g>
   <path d="M40 560 Q 300 470 560 545 T ${W - 40} 520 V 662 Q ${W - 40} 690 ${W - 68} 690 H 68 Q 40 690 40 662 Z" fill="#b9e3a0"/>
   <path d="M40 615 Q 380 560 700 610 T ${W - 40} 600 V 662 Q ${W - 40} 690 ${W - 68} 690 H 68 Q 40 690 40 662 Z" fill="#9fd58a"/>
   ${em.slice(0, 6).map((e, i) => { const [x, y, z] = slot[i]; return `<ellipse cx="${x}" cy="${y + z * .46}" rx="${z * .42}" ry="${z * .08}" fill="#000" opacity=".08"/>` + tx(x, y, e, { fs: z, emoji: true, a: 'middle', mid: true }); }).join('')}`;
  const shadow = ph ? `<rect x="73" y="161" width="370" height="${44 + wrap(s.soalan, 330, 20).slice(0, 3).length * 26}" rx="22" fill="#000" opacity=".18"/>` : '';
  const q = wrap(s.soalan, 330, 20).slice(0, 3);
  const bubble = s.soalan ? `<rect x="70" y="158" width="370" height="${44 + q.length * 26}" rx="22" fill="#fff" stroke="#ff9f87" stroke-width="3"/><path d="M150 ${202 + q.length * 26} l20 26 l14 -26" fill="#fff" stroke="#ff9f87" stroke-width="3" stroke-linejoin="round"/><rect x="146" y="${196 + q.length * 26}" width="44" height="8" fill="#fff"/>${lines(92, 194, q, { fs: 20, w: 700, lh: 26 })}` : '';
  const cap = wrap(s.kapsyen, W - 160, 22).slice(0, 2);
  return svg(W, H, sky + head(W, 'Gambar Situasi', s.tajuk, '#8cc8ef') + scene + shadow + bubble + (cap.length ? lines(W / 2, cap.length > 1 ? 718 : 730, cap, { fs: cap.length > 1 ? 19 : 22, a: 'middle', lh: 24, w: 700 }) : '') + foot(W, H, f, 'Set Induksi'));
}
function sGambar(k, f) {
  const W = 794, H = 1123, cw = 330, ch = 276, gx = 47, gy = 146;
  const id = 'k' + (++seq);
  const cards = k.gambar.slice(0, 6).map((p, i) => {
    const x = gx + (i % 2) * (cw + 40), y = gy + Math.floor(i / 2) * (ch + 22), c = PAL[i % PAL.length], ph = ofItem(k, i);
    const pic = ph ? `<defs><clipPath id="${id}${i}"><rect x="${x}" y="${y}" width="${cw}" height="${ch - 40}" rx="20"/></clipPath></defs>` + img(ph.src, x, y, cw, ch - 60, id + i) : tx(x + cw / 2, y + 108, p.e, { fs: 140, emoji: true, a: 'middle', mid: true });
    return cut(x - 8, y - 8, cw + 16, ch + 16, 26) + `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="20" fill="${SOFT(c)}"/>` + pic + `<rect x="${x}" y="${y + ch - 70}" width="${cw}" height="70" rx="0" fill="${c}"/><rect x="${x}" y="${y + ch - 20}" width="${cw}" height="20" rx="0" fill="${c}"/><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="20" fill="none" stroke="${c}" stroke-width="4"/>` + tx(x + cw / 2, y + ch - 33, p.t, { fs: Math.min(36, 560 / Math.max(6, p.t.length)), w: 700, a: 'middle', mid: true, c: '#fff' });
  }).join('');
  const cr = k.gambar.slice(0, 6).map((g, i) => { const p = ofItem(k, i); return p && p.cr !== 'Foto guru' ? (i + 1) + ' ' + p.cr : ''; }).filter(Boolean);
  const crl = cr.length ? wrap('Foto: ' + cr.join(' · '), W - 90, 10.5).slice(0, 3) : [];
  return svg(W, H, head(W, 'Kad Gambar', 'Cetak, laminasi dan potong ikut garisan putus-putus', '#f49ac1') + cards + lines(40, 1042, crl, { fs: 10.5, c: '#9a8796', lh: 13 }) + foot(W, H, f, 'Kad gambar'));
}
function sKata(k, f) {
  const W = 1123, H = 794, items = k.kata.item.slice(0, 8), cols = 2, cw = 500, ch = 128, gx = 47, gy = 150;
  const cards = items.map((w, i) => {
    const x = gx + (i % cols) * (cw + 30), y = gy + Math.floor(i / cols) * (ch + 22), c = PAL[(i + 3) % PAL.length];
    return cut(x - 7, y - 7, cw + 14, ch + 14, 26) + `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="20" fill="#fff" stroke="${c}" stroke-width="8"/><circle cx="${x + 34}" cy="${y + 34}" r="12" fill="${c}"/>` + tx(x + cw / 2, y + ch / 2 + 2, w, { fs: Math.min(64, 820 / Math.max(5, w.length)), w: 700, a: 'middle', mid: true });
  }).join('');
  return svg(W, H, head(W, k.kata.tajuk || 'Kad Perkataan', 'Kad imbasan: cetak pada kad manila dan potong', '#ffc56b') + cards + foot(W, H, f, 'Kad perkataan'));
}
function wheel(n, R = 300, cx = 0, cy = 0, labels) {
  const seg = 360 / n, P = a => [cx + R * Math.cos((a - 90) * Math.PI / 180), cy + R * Math.sin((a - 90) * Math.PI / 180)];
  let g = '';
  for (let i = 0; i < n; i++) {
    const [x1, y1] = P(i * seg), [x2, y2] = P((i + 1) * seg), m = (i + .5) * seg, r2 = R * .66;
    const tx_ = cx + r2 * Math.cos((m - 90) * Math.PI / 180), ty = cy + r2 * Math.sin((m - 90) * Math.PI / 180);
    g += `<path d="M${cx} ${cy} L${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${PAL[i % PAL.length]}" stroke="#fff" stroke-width="6"/>` + tx(tx_.toFixed(1), ty.toFixed(1), labels ? labels[i] : i + 1, { fs: R * .26, w: 700, a: 'middle', mid: true, c: '#fff' });
  }
  return g + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2e1f2c" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${R * .16}" fill="#fff" stroke="#2e1f2c" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${R * .05}" fill="#2e1f2c"/>`;
}
function sRoda(k, f) {
  const W = 794, H = 1123, q = k.soalan.slice(0, 10), n = q.length, cx = W / 2, cy = 430, R = 270;
  const ptr = `<path d="M${cx - 26} ${cy - R - 42} H${cx + 26} L${cx} ${cy - R + 18} Z" fill="#2e1f2c" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`;
  const half = Math.ceil(n / 2);
  const list = q.map((s, i) => { const col = i < half ? 0 : 1, row = i % half, L = wrap(s, 300, 16).slice(0, 3); return `<circle cx="${62 + col * 352}" cy="${782 + row * 62}" r="14" fill="${PAL[i % PAL.length]}"/>` + tx(62 + col * 352, 783 + row * 62, i + 1, { fs: 14, w: 700, a: 'middle', mid: true, c: '#fff' }) + lines(86 + col * 352, 788 + row * 62 - (L.length - 1) * 9, L, { fs: 16, lh: 19 }); }).join('');
  return svg(W, H, head(W, 'Roda Soalan', 'Cetak A3, lekat pada kadbod, pasang anak panah dengan pin tekan', '#c7a6ee') + `<circle cx="${cx}" cy="${cy + 8}" r="${R + 8}" fill="#000" opacity=".06"/>` + wheel(n, R, cx, cy) + ptr + `<rect x="40" y="735" width="${W - 80}" height="${half * 62 + 22}" rx="22" fill="#faf5f8"/>` + tx(58, 756, 'SENARAI SOALAN', { fs: 13, w: 700, c: '#9a8796', ls: 2 }) + list + foot(W, H, f, 'Roda soalan'));
}
function sSoalan(k, f) {
  const W = 794, H = 1123, q = k.soalan.slice(0, 8), cw = 330, ch = 205, gx = 47, gy = 150;
  const cards = q.map((s, i) => {
    const x = gx + (i % 2) * (cw + 40), y = gy + Math.floor(i / 2) * (ch + 16), c = PAL[i % PAL.length], L = wrap(s, cw - 50, 21).slice(0, 5);
    return cut(x - 6, y - 6, cw + 12, ch + 12, 24) + `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="18" fill="${SOFT(c)}" stroke="${c}" stroke-width="3"/><circle cx="${x + 34}" cy="${y + 34}" r="20" fill="${c}"/>` + tx(x + 34, y + 35, i + 1, { fs: 20, w: 700, a: 'middle', mid: true, c: '#fff' }) + lines(x + 25, y + 90 + (4 - L.length) * 7, L, { fs: 21, w: 700, lh: 27 });
  }).join('');
  return svg(W, H, head(W, 'Kad Soalan', strat(f, k) + ' · potong ikut garisan', '#8fd3b6') + cards + foot(W, H, f, 'Kad soalan'));
}
function sNota(k, f) {
  const W = 1123, H = 794, n = k.nota, isi = n.isi.slice(0, 8), cx = W / 2, cy = 420, rx = 380, ry = 220;
  let g = '';
  isi.forEach((s, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / isi.length, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), c = PAL[i % PAL.length], L = wrap(s, 190, 17).slice(0, 4);
    g = `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="#d8c8d2" stroke-width="4"/>` + g;
    g += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="118" ry="${52 + L.length * 6}" fill="#fff"/><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="118" ry="${52 + L.length * 6}" fill="${SOFT(c)}" stroke="${c}" stroke-width="4"/>` + lines(x.toFixed(0), y - (L.length - 1) * 10 + 6, L, { fs: 17, w: 700, a: 'middle', lh: 20 });
  });
  const P = wrap(n.pusat, 180, 26).slice(0, 3);
  return svg(W, H, head(W, 'Peta i-Think: ' + (isi.length > 6 ? 'Peta Buih' : 'Peta Bulatan'), n.tajuk, '#a7d676') + g + `<circle cx="${cx}" cy="${cy}" r="118" fill="#2e1f2c"/><circle cx="${cx}" cy="${cy}" r="104" fill="none" stroke="#ffc56b" stroke-width="3" stroke-dasharray="6 7"/>` + lines(cx, cy - (P.length - 1) * 15 + 8, P, { fs: 26, w: 700, a: 'middle', c: '#fff', lh: 30 }) + foot(W, H, f, 'Nota ringkas'));
}
function sLK(k, f) {
  const W = 794, H = 1123, L = k.lk; let y = 250, body = '';
  body += head(W, 'Lembaran Kerja', L.tajuk, '#ffb38a');
  body += [['Nama', 40, 380], ['Kelas', 440, 160], ['Tarikh', 620, 134]].map(([t, x, w]) => tx(x, 152, t + ':', { fs: 15, w: 700 }) + `<line x1="${x + t.length * 9 + 12}" y1="156" x2="${x + w}" y2="156" stroke="#2e1f2c" stroke-width="1.4"/>`).join('');
  const ar = wrap(L.arahan, W - 110, 16); body += `<rect x="40" y="180" width="${W - 80}" height="${24 + ar.length * 20}" rx="14" fill="#faf5f8"/>` + lines(58, 202, ar, { fs: 16, c: '#6f5a69', lh: 20 }); y = 214 + ar.length * 20;
  let no = 0;
  const secs = [['A', 'Bimbingan', '★', L.a, 1, '#8fd3b6'], ['B', 'Pengukuhan', '★★', L.b, 1, '#8cc8ef'], ['C', 'Pengayaan', '★★★', L.c, 2, '#c7a6ee']];
  const need = secs.reduce((s, [, , , q, al]) => s + 52 + q.reduce((a, x) => a + wrap(x, W - 150, 17).length * 22 + al * 34 + 14, 0), 0);
  const sc = Math.min(1, (H - 150 - y) / need);
  secs.forEach(([b, n, st, qs, al, c]) => {
    if (!qs.length) return;
    body += `<rect x="40" y="${y}" width="${W - 80}" height="36" rx="12" fill="${SOFT(c)}"/><rect x="40" y="${y}" width="8" height="36" rx="4" fill="${c}"/>` + tx(62, y + 24, `Bahagian ${b}: ${n}`, { fs: 17, w: 700 }) + tx(W - 58, y + 25, st, { fs: 17, a: 'end', c: '#e3a83b' });
    y += 52 * sc;
    qs.forEach(q => {
      const Lq = wrap(q, W - 150, 17); no++;
      body += tx(52, y + 14, no + '.', { fs: 17, w: 700 }) + lines(82, y + 14, Lq, { fs: 17, lh: 22 }); y += Lq.length * 22 * sc + 6;
      for (let i = 0; i < al; i++) { y += 30 * sc; body += `<line x1="82" y1="${y.toFixed(0)}" x2="${W - 52}" y2="${y.toFixed(0)}" stroke="#cbbdc6" stroke-width="1.2" stroke-dasharray="2 5"/>`; }
      y += 14 * sc;
    });
    y += 6;
  });
  body += `<rect x="40" y="${H - 108}" width="${W - 80}" height="56" rx="16" fill="#faf5f8"/>` + tx(60, H - 74, `Markah: ____ / ${no}`, { fs: 17, w: 700 }) + tx(W - 250, H - 74, 'Perasaan saya:', { fs: 15, c: '#6f5a69', a: 'end' }) + tx(W - 60, H - 80, '😀  🙂  😐', { fs: 26, emoji: true, a: 'end', mid: true });
  return svg(W, H, body + foot(W, H, f, 'Lembaran kerja'));
}
function sTeks(k, f) {
  const W = 794, H = 1123, t = k.teks, ph = ofItem(k, -1), id = 't' + (++seq);
  let y = 190, b = head(W, t.baris ? t.tajuk : 'Petikan', t.baris ? 'Baca dengan sebutan dan intonasi yang betul' : 'Baca petikan dengan sebutan dan intonasi yang betul', '#8cc8ef');
  if (ph) { b += `<defs><clipPath id="${id}"><rect x="40" y="140" width="${W - 80}" height="380" rx="24"/></clipPath></defs>` + img(ph.src, 40, 140, W - 80, 380, id) + tx(W - 56, 508, ph.cr === 'Foto guru' ? '' : 'Foto: ' + ph.cr, { fs: 11, c: '#fff', a: 'end' }); y = 580; }
  if (t.baris) b += lines(W / 2, y + 30, t.baris, { fs: 30, lh: 58, a: 'middle', w: 700 });
  else { const L = wrap(t.p, W - 150, 25); b += tx(W / 2, y, t.tajuk, { fs: 32, w: 700, a: 'middle' }) + lines(64, y + 56, L, { fs: 25, lh: 42 }); }
  return svg(W, H, b + foot(W, H, f, t.baris ? t.tajuk : 'Petikan'));
}
/* ---------- sheets for the chosen set induksi and Langkah 2 activity (k.pd, from js/pdpc.js) ---------- */
/* biggest text that still fits a box */
const muat = (s, w, h, max, min = 13) => { for (let fs = max; fs > min; fs -= 1) { const L = wrap(s, w, fs); if (L.length * fs * 1.25 <= h && L.every(l => l.length * fs * .58 <= w)) return [fs, L]; } return [min, wrap(s, w, min)]; };
const tengah = (s, x, y, w, h, max, o = {}) => { const [fs, L] = muat(s, w - 28, h - 16, max); return lines(x + w / 2, y + h / 2 - (L.length - 1) * fs * .625 + fs * .35, L, { fs, lh: fs * 1.25, w: 700, a: 'middle', ...o }); };
const papar = (x, y, w, h, s, c, max, no) => cut(x - 6, y - 6, w + 12, h + 12, 24) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff" stroke="${c}" stroke-width="6"/>` + (no ? `<circle cx="${x + 36}" cy="${y + h / 2}" r="22" fill="${c}"/>` + tx(x + 36, y + h / 2 + 1, no, { fs: 22, w: 700, a: 'middle', mid: true, c: '#fff' }) + tengah(s, x + 56, y, w - 62, h, max) : tengah(s, x, y, w, h, max));
const kunci = (W, H, s) => { const L = wrap('Kunci jawapan (untuk guru): ' + s, W - 130, 14).slice(0, 3); return `<rect x="40" y="${H - 62 - L.length * 19}" width="${W - 80}" height="${L.length * 19 + 14}" rx="12" fill="#faf5f8"/>` + lines(58, H - 42 - L.length * 19, L, { fs: 14, lh: 19, c: '#6f5a69' }); };
const bsOf = k => k.pd.bs.map(l => { const [a, t, b] = l.split('|').map(s => s.trim()); return { ok: /^b/i.test(a), t: t || a, b: b || '' }; });
function sKlu(k, f) {
  const W = 794, H = 1123, q = k.pd.klu.slice(0, 3), ans = (k.gambar[k.pd.foto] || {}).t || '';
  return svg(W, H, head(W, 'Siapa Saya?', 'Buka satu klu, beri masa meneka, kemudian buka klu seterusnya', '#c7a6ee') + q.map((s, i) => { const y = 150 + i * 270, c = PAL[[4, 1, 2][i]]; return papar(47, y, 700, 236, s, c, 52) + `<rect x="47" y="${y}" width="120" height="44" rx="18" fill="${c}"/>` + tx(107, y + 23, 'Klu ' + (i + 1), { fs: 22, w: 700, a: 'middle', mid: true, c: '#fff' }); }).join('') + (ans ? kunci(W, H, ans) : '') + foot(W, H, f, 'Set Induksi'));
}
/* six interlocking pieces over one photo */
const GIGI = (() => {
  const t = (x1, y1, x2, y2, s) => { const dx = x2 - x1, dy = y2 - y1, P = (a, b) => `${(x1 + dx * a - dy * b * s).toFixed(1)} ${(y1 + dy * a + dx * b * s).toFixed(1)}`; return `M${x1} ${y1} L${P(.38, 0)} C${P(.44, .04)} ${P(.3, .22)} ${P(.5, .22)} C${P(.7, .22)} ${P(.56, .04)} ${P(.62, 0)} L${x2} ${y2}`; };
  return (x, y, w, h) => [1, 2].flatMap(i => [0, 1].map(j => t(x + w * i / 3, y + h * j / 2, x + w * i / 3, y + h * (j + 1) / 2, (i + j) % 2 ? 1 : -1))).concat([0, 1, 2].map(i => t(x + w * i / 3, y + h / 2, x + w * (i + 1) / 3, y + h / 2, i % 2 ? 1 : -1)));
})();
function puzel(k, x, y, w, h) {
  const g = k.gambar[k.pd.foto] || k.gambar[0], p = ofItem(k, k.gambar.indexOf(g)), id = 'pz' + (++seq);
  const pic = p ? `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/></clipPath></defs>${img(p.src, x, y, w, h, id)}` : bx(x, y, w, h, '#e4f2fb', 14) + tx(x + w / 2, y + h / 2, g.e || '⭐', { fs: h * .6, emoji: true, a: 'middle', mid: true });
  const L = GIGI(x, y, w, h).map(d => `<path d="${d}" fill="none" stroke="#fff" stroke-width="7"/><path d="${d}" fill="none" stroke="#2e1f2c" stroke-width="2" stroke-dasharray="9 6"/>`).join('');
  return pic + L + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="#2e1f2c" stroke-width="2" stroke-dasharray="9 6"/>`;
}
function sPuzzle(k, f) {
  const W = 1123, H = 794, g = k.gambar[k.pd.foto] || k.gambar[0], p = ofItem(k, k.gambar.indexOf(g));
  return svg(W, H, head(W, 'Cantum Gambar', 'Cetak enam salinan, potong ikut garisan dan masukkan dalam sampul', '#8cc8ef') + puzel(k, 161, 134, 800, 560) + (p && p.cr !== 'Foto guru' ? tx(961, 712, 'Foto: ' + p.cr, { fs: 10.5, c: '#9a8796', a: 'end' }) : '') + tx(161, 716, 'Jawapan (untuk guru): ' + g.t, { fs: 14, c: '#6f5a69' }) + foot(W, H, f, 'Set Induksi'));
}
function sBS(k, f) {
  const W = 794, H = 1123, B = bsOf(k).slice(0, 4), T = k.pd.bsT || 'Betul atau Salah?', m = /mitos/i.test(T), h = m ? 190 : B.length > 1 ? 232 : 330;
  const kad2 = (x, c, t, d) => cut(x - 6, 586, 352, 332, 24) + `<rect x="${x}" y="592" width="340" height="320" rx="22" fill="${c}"/>${d}` + tx(x + 170, 876, t, { fs: 46, w: 700, a: 'middle', c: '#fff' });
  return svg(W, H, head(W, T, m ? 'Murid mengangkat kad serentak, kemudian memberikan sebab' : B.length > 1 ? 'Tampal di papan putih; murid menunjukkan nombor dengan jari' : 'Tampal di papan putih; murid mencari dan membetulkan kesilapan', '#ffc56b') +
    B.map((b, i) => papar(47, 150 + i * (h + 24), 700, h, b.t, PAL[[1, 3, 4, 2][i]], B.length > 1 ? 40 : 58, B.length > 1 ? i + 1 : 0)).join('') +
    (B.length === 1 ? tx(47, 560, 'Ayat yang betul:', { fs: 26, w: 700 }) + [640, 730].map(y => `<path d="M47 ${y} H747" stroke="#8a7a86" stroke-width="2" stroke-dasharray="3 7"/>`).join('') : '') +
    (m ? kad2(47, '#4fae7b', 'BETUL', '<path d="M140 720 l54 58 l104 -116" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>') + kad2(407, '#e2695f', 'SALAH', '<path d="M517 670 l120 120 M637 670 l-120 120" stroke="#fff" stroke-width="30" stroke-linecap="round"/>') : '') +
    kunci(W, H, B.map((b, i) => B.length > 1 ? `(${i + 1}) ${b.ok ? 'Betul' : 'Salah'}${b.b ? ': ' + b.b : ''}` : b.b).join(' ')) + foot(W, H, f, 'Set Induksi'));
}
/* plain cards: 1-4 big ones, up to 8 small ones */
function kadPage(f, T, sub, A, col, label, no) {
  const W = 1123, H = 794, n = Math.min(8, A.length), cols = n > 1 ? 2 : 1, rows = Math.ceil(n / cols), h = (570 - (rows - 1) * 26) / rows, w = cols > 1 ? 500 : 1029;
  return svg(W, H, head(W, T, sub, col) + A.slice(0, 8).map((s, i) => papar(47 + (i % cols) * (w + 29), 142 + Math.floor(i / cols) * (h + 26), w, h, s, PAL[(i + 1) % PAL.length], rows > 3 ? 42 : 60, no && !/^TIDAK!/.test(s) ? i + 1 : 0)).join('') + foot(W, H, f, label));
}
const sSiKad = (k, f) => kadPage(f, k.pd.siT || 'Kad Set Induksi', 'Cetak pada kad manila dan potong ikut garisan', k.pd.siKad, '#ff9f87', 'Set Induksi');
function sL2Kad(k, f) {
  if (!k.pd.gg) return kadPage(f, k.pd.l2T || 'Kad Aktiviti', 'Cetak dan potong; edar mengikut kumpulan', k.pd.l2Kad.map(s => s.replace(/^\d+\.\s*/, '')), '#8fd3b6', 'Langkah 2', /pakar|misi|stesen|situasi/i.test(k.pd.l2T || ''));
  /* giant sentence: one word per card, one colour per sentence */
  const W = 794, H = 1123, S = k.pd.l2Kad.slice(0, 4).map(s => s.trim().split(/\s+/).slice(0, 12)), rows = S.reduce((a, s) => a + Math.ceil(s.length / 4), 0), ch = Math.min(118, (830 - S.length * 30) / rows - 14); let y = 168;
  const b = S.map((ws, j) => { const c = PAL[[1, 3, 2, 4][j]], top = y; const g = ws.map((w, i) => papar(47 + (i % 4) * 178, top + Math.floor(i / 4) * (ch + 14), 166, ch, w, c, 34)).join(''); y += Math.ceil(ws.length / 4) * (ch + 14) + 30; return tx(47, top - 10, 'Sampul ' + (j + 1), { fs: 14, w: 700, c: '#6f5a69' }) + g; }).join('');
  return svg(W, H, head(W, 'Ayat Gergasi', 'Cetak A3, potong dan masukkan setiap ayat ke dalam satu sampul', '#8fd3b6') + b + kunci(W, H, k.pd.l2Kad.join(' ')) + foot(W, H, f, 'Langkah 2'));
}
function sPantun(k, f) {
  const W = 794, H = 1123, L = k.pd.pt.slice(0, 4);
  return svg(W, H, head(W, 'Pantun Pembuka', 'Tunjuk pembayang dahulu; lipat bahagian maksud ke belakang', '#f49ac1') + [[160, 'Pembayang', L.slice(0, 2), '#8cc8ef'], [600, 'Maksud', L.slice(2), '#f49ac1']].map(([y, t, l, c]) => `<rect x="47" y="${y}" width="700" height="390" rx="28" fill="${SOFT(c)}" stroke="${c}" stroke-width="5"/>` + tx(W / 2, y + 62, t, { fs: 24, w: 700, a: 'middle', c: '#6f5a69' }) + l.map((s, i) => tengah(s, 60, y + 90 + i * 130, 674, 120, 40)).join('')).join('') + `<path d="M30 575 H764" stroke="#2e1f2c" stroke-width="2" stroke-dasharray="12 8"/>` + foot(W, H, f, 'Set Induksi'));
}
const NMT = ['#8fd3b6', '#8cc8ef', '#ffc56b', '#f49ac1'];
function sPeranan(k, f) {
  const W = 794, H = 1123;
  return svg(W, H, head(W, k.pd.perT || 'Kad Peranan Kumpulan', 'Setiap ahli memegang satu kad supaya semua murid ada tugas', '#a7d676') + k.pd.per.slice(0, 4).map((s, i) => { const m = s.match(/^([^:]{2,24}):\s*(.*)$/) || [0, 'Ahli ' + (i + 1), s], x = 47 + (i % 2) * 360, y = 150 + Math.floor(i / 2) * 452, c = NMT[i]; return cut(x - 6, y - 6, 352, 440, 26) + `<rect x="${x}" y="${y}" width="340" height="428" rx="22" fill="#fff" stroke="${c}" stroke-width="6"/><path d="M${x} ${y + 150} V${y + 22} a22 22 0 0 1 22 -22 H${x + 318} a22 22 0 0 1 22 22 V${y + 150} Z" fill="${c}"/>` + tengah(m[1], x, y + 12, 340, 130, 46) + tengah(m[2].charAt(0).toUpperCase() + m[2].slice(1), x, y + 158, 340, 262, 34); }).join('') + foot(W, H, f, 'Langkah 2'));
}
function sPadan(k, f) {
  const W = 794, H = 1123, P = k.pd.pad.slice(0, 8).map(s => { const i = s.lastIndexOf(' = '); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 3)]; }), h = Math.min(132, (880 - P.length * 20) / P.length);
  return svg(W, H, head(W, 'Kad Padan', 'Potong, kocok dan edar: setiap murid mencari pasangan kadnya', '#8cc8ef') + P.map(([a, b], i) => { const y = 150 + i * (h + 20); return papar(47, y, 420, h, a, '#8cc8ef', 28) + papar(497, y, 250, h, b, '#ffc56b', 34); }).join('') + foot(W, H, f, 'Langkah 2'));
}
function sTiket(k, f) {
  const W = 794, H = 1123, q = k.pd.tk;
  const t = i => { const x = 32 + (i % 2) * 374, y = 44 + Math.floor(i / 2) * 520, w = 356, h = 498, [fs, L] = muat(q, w - 44, 92, 21); return cut(x, y, w, h, 20) + `<path d="M${x + 4} ${y + 62} V${y + 24} a20 20 0 0 1 20 -20 H${x + w - 24} a20 20 0 0 1 20 20 V${y + 62} Z" fill="#ff9f87"/>` + tx(x + w / 2, y + 36, 'TIKET KELUAR', { fs: 22, w: 700, a: 'middle', mid: true, c: '#fff', ls: 2 }) + tx(x + 20, y + 96, 'Nama:', { fs: 15, w: 700 }) + `<path d="M${x + 72} ${y + 99} H${x + w - 20}" stroke="#2e1f2c" stroke-width="1.2"/>` + lines(x + 20, y + 134, L, { fs, w: 700, lh: fs * 1.25 }) + [0, 1, 2, 3].map(j => `<path d="M${x + 20} ${y + 262 + j * 38} H${x + w - 20}" stroke="#cbbdc6" stroke-width="1.3" stroke-dasharray="2 5"/>`).join('') + tx(x + w / 2, y + 412, 'Warnakan satu bulatan', { fs: 13, a: 'middle', c: '#6f5a69' }) + [['#4fae7b', 'Saya faham'], ['#e9b94a', 'Hampir faham'], ['#e2695f', 'Perlu bantuan']].map(([c, n], j) => `<circle cx="${x + 62 + j * 116}" cy="${y + 442}" r="17" fill="#fff" stroke="${c}" stroke-width="5"/>` + tx(x + 62 + j * 116, y + 480, n, { fs: 13, w: 700, a: 'middle' })).join(''); };
  return svg(W, H, [0, 1, 2, 3].map(t).join('') + foot(W, H, f, 'Penutup'));
}
function sTag(k, f) {
  const W = 794, H = 1123, g = k.pd.tag, m = k.pd.tagK; let y = 150, b = '';
  const tag = (x, y, w, h, s, c, sub) => cut(x - 6, y - 6, w + 12, h + 12, 26) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#fff" stroke="${c}" stroke-width="9"/><rect x="${x + w / 2 - 34}" y="${y + 16}" width="68" height="14" rx="7" fill="#e9e2e6" stroke="#b9a9b4"/>` + tengah(s, x + 10, y + 36, w - 20, h - (sub ? 84 : 50), 96) + (sub ? tx(x + w / 2, y + h - 30, sub, { fs: 18, a: 'middle', c: '#6f5a69' }) : '');
  if (g) { b += tag(47, y, 700, m ? 280 : 420, g, '#ff9f87', 'Tag nama guru'); y += m ? 316 : 460; }
  if (m) { const n = g ? 4 : 6, h = g ? 262 : 268; for (let i = 0; i < n; i++) b += tag(47 + (i % 2) * 362, y + Math.floor(i / 2) * (h + 26), 338, h, m, PAL[(i + 2) % PAL.length], 'Ketua kumpulan'); }
  return svg(W, H, head(W, 'Tag Nama', m ? 'Laminasi dan pasang pin baju; cetak mengikut bilangan kumpulan' : 'Guru memakai tag ini semasa set induksi', '#ffb38a') + b + foot(W, H, f, 'Tag nama'));
}
function sPinggan(k, f) {
  const W = 794, H = 1123, cx = W / 2, cy = 440, R = 268, T = (a, x, y) => a.map((s, i) => tx(x, y + i * 30, s, { fs: i ? 18 : 25, w: i ? 400 : 700, a: 'middle' })).join('');
  return svg(W, H, head(W, 'Pinggan Sihat dan Token', 'Lekatkan makanan pada bahagian yang betul: suku, suku, separuh', '#a7d676') + `<circle cx="${cx}" cy="${cy}" r="${R + 26}" fill="#fff" stroke="#b9a9b4" stroke-width="5"/><path d="M${cx} ${cy} V${cy - R} A${R} ${R} 0 0 0 ${cx - R} ${cy} Z" fill="#ffe2ad"/><path d="M${cx} ${cy} H${cx - R} A${R} ${R} 0 0 0 ${cx} ${cy + R} Z" fill="#f9c9bd"/><path d="M${cx} ${cy - R} A${R} ${R} 0 0 1 ${cx} ${cy + R} Z" fill="#cfeaba"/><path d="M${cx} ${cy - R} V${cy + R} M${cx - R} ${cy} H${cx}" stroke="#fff" stroke-width="9"/>` + T(['Suku', 'nasi, roti, mi'], cx - 112, cy - 110) + T(['Suku', 'ikan, ayam, telur'], cx - 112, cy + 96) + T(['Separuh', 'sayur-sayuran', 'dan buah-buahan'], cx + 126, cy - 24) +
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = 132 + (i % 4) * 177, y = 840 + Math.floor(i / 4) * 158; return `<circle cx="${x}" cy="${y}" r="72" fill="none" stroke="#b9a9b4" stroke-width="1.5" stroke-dasharray="8 6"/><circle cx="${x}" cy="${y}" r="62" fill="#ffc56b"/><circle cx="${x}" cy="${y}" r="50" fill="none" stroke="#fff" stroke-width="4"/>` + tx(x, y - 4, '1', { fs: 50, w: 700, a: 'middle', mid: true }) + tx(x, y + 32, 'token', { fs: 15, w: 700, a: 'middle' }); }).join('') + foot(W, H, f, 'Langkah 2'));
}
/* which extra sheets this kit has: id -> shown before (1) or after (2) the question page */
const ADA = { klu: k => k.klu?.length, puzzle: k => k.puz, bs: k => k.bs?.length, siKad: k => k.siKad?.length, pantun: k => k.pt?.length > 3, tag: k => k.tag || k.tagK, peranan: k => k.per?.length, padan: k => k.pad?.length, l2Kad: k => k.l2Kad?.length, tiket: k => !!k.tk, pinggan: k => k.pgn };
const ada = (k, id) => !ADA[id] || !!(k.pd && ADA[id](k.pd));
const namaKad = { siKad: k => k.pd.siT, l2Kad: k => k.pd.l2T, bs: k => k.pd.bsT, peranan: k => k.pd.perT };
const KIND = { klu: ['Kad klu "Siapa saya?"', 'Set Induksi', 'port', sKlu], puzzle: ['Puzzle gambar', 'Set Induksi', 'land', sPuzzle], bs: ['Kad betul / salah', 'Set Induksi', 'port', sBS], siKad: ['Kad set induksi', 'Set Induksi', 'land', sSiKad], pantun: ['Pantun pembuka', 'Set Induksi', 'port', sPantun], tag: ['Tag nama', 'watak dan ketua', 'port', sTag], peranan: ['Kad peranan', 'Langkah 2', 'port', sPeranan], padan: ['Kad padan', 'Langkah 2', 'port', sPadan], l2Kad: ['Kad aktiviti', 'Langkah 2', 'land', sL2Kad], tiket: ['Tiket keluar', 'Penutup', 'port', sTiket], pinggan: ['Pinggan sihat dan token', 'Langkah 2', 'port', sPinggan], teks: ['Petikan', 'Langkah 1', 'port', sTeks], situasi: ['Gambar situasi', 'Set Induksi', 'land', sSituasi], gambar: ['Kad gambar', '6 kad', 'port', sGambar], kata: ['Kad perkataan', 'kad imbasan', 'land', sKata], roda: ['Roda soalan', 'Langkah 2', 'port', sRoda], soalan: ['Kad soalan', 'Langkah 2', 'port', sSoalan], nota: ['Peta i-Think', 'nota ringkas', 'land', sNota], lk: ['Lembaran kerja', 'PdP terbeza', 'port', sLK] };
const idHelaian = (k, f) => ['situasi', 'klu', 'puzzle', 'bs', 'siKad', 'pantun', 'tag', 'teks', 'gambar', 'kata', roda(f, k) ? 'roda' : 'soalan', 'peranan', 'padan', 'l2Kad', 'pinggan', 'nota', 'tiket', 'lk'].filter(id => id === 'teks' ? k.teks : ada(k, id));
function sheets(k, f) {
  return idHelaian(k, f).map(id => { const [t, sub, o, fn] = KIND[id]; return { id, t: namaKad[id] && namaKad[id](k) || t, sub, o: id === 'l2Kad' && k.pd.gg ? 'port' : o, svg: fn(k, f) }; });
}

/* ---------- raster (PNG) ---------- */
async function png(svgText, scale = 2, type = 'image/png') {
  const img = new Image(), w = +svgText.match(/width="(\d+)"/)[1], h = +svgText.match(/height="(\d+)"/)[1];
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  await img.decode();
  const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('png')), type, .9));
}

/* ---------- printable kit (appended to the HTML RPH) ---------- */
function printPages(k, f) {
  const sh = sheets(k, f);
  const cad = `<div class="pg"><h4>LAMPIRAN: CADANGAN BAHAN BANTU MENGAJAR</h4><table class="cad"><tr><th>Langkah</th><th>BBM</th><th>Jenis</th><th>Cara guna</th><th>Cara sedia</th></tr>${k.cadangan.map(c => `<tr><td>${esc(c.langkah)}</td><td><b>${esc(c.nama)}</b>${c.gambar && KIND[c.gambar] ? `<br><small>Gambar: ${esc(KIND[c.gambar][0])}</small>` : ''}</td><td>${esc(c.jenis)}</td><td>${esc(c.guna)}</td><td>${esc(c.sedia)}</td></tr>`).join('')}</table></div>`;
  const cr = credits(k);
  const crd = cr.length ? `<p class="cap" style="margin-top:14px"><b>Kredit foto</b> (Wikimedia Commons, lesen bebas):<br>${cr.map(([w, c, u]) => `${esc(w)}: ${esc(c)}${u ? ' — ' + esc(u) : ''}`).join('<br>')}</p>` : '';
  return cad.replace('</table></div>', '</table>' + crd + '</div>') + sh.map((s, i) => `<div class="pg ${s.o}"><p class="cap">Lampiran BBM ${i + 1}: ${esc(s.t)}</p>${s.svg.replace(/width="\d+" height="\d+"/, 'width="100%"')}</div>`).join('');
}
/* ---------- small pictures for the RPH itself: one for every BBM named in "Catatan" ---------- */
const TW = 320, TH = 240, bx = (x, y, w, h, fill, r = 10, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const kad = (t, x, y, w, h, c, rot = 0) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">${bx(x, y, w, h, '#fff', 8, `stroke="${c}" stroke-width="5"`)}${tx(x + w / 2, y + h / 2 + 1, t, { fs: Math.min(h * .5, w * 1.55 / Math.max(3, String(t).length)), w: 700, a: 'middle', mid: true })}</g>`;
const kotakFoto = (k, i, x, y, w, h, rot = 0) => { const p = ofItem(k, i), g = i < 0 ? { e: k.situasi.emoji[0], t: '' } : k.gambar[i]; if (!g) return ''; const id = 'z' + (++seq), ih = h - 26; return `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">${bx(x, y, w, h, '#fff', 8, 'stroke="#d9cbd4" stroke-width="2"')}${p ? `<defs><clipPath id="${id}"><rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${ih - 6}" rx="5"/></clipPath></defs>${img(p.src, x + 6, y + 6, w - 12, ih - 6, id)}` : tx(x + w / 2, y + ih / 2 + 4, g.e || '⭐', { fs: ih * .7, emoji: true, a: 'middle', mid: true })}${tx(x + w / 2, y + h - 13, g.t, { fs: Math.min(15, w * 1.5 / Math.max(4, g.t.length)), w: 700, a: 'middle', mid: true })}</g>`; };
const kertas = (x, y, w, h, n, c = '#cbbdc6') => bx(x, y, w, h, '#fff', 4, 'stroke="#b9a9b4" stroke-width="2"') + Array.from({ length: n }, (_, i) => bx(x + 14, y + 18 + i * ((h - 30) / n), (w - 28) * (i % 3 === 2 ? .6 : 1), 4, c, 2)).join('');
const THUMB = [
  [/lampu suluh/, () => `<path d="M178 92 L306 20 V220 L178 148 Z" fill="#ffe9a3"/>` + bx(16, 96, 116, 48, '#3c4250', 12) + `<path d="M126 92 L182 68 V172 L126 148 Z" fill="#20242d"/>` + bx(56, 88, 34, 12, '#e2574c', 5)],
  [/kad klu/, 'klu'], [/puzzle/, k => ada(k, 'puzzle') ? puzel(k, 14, 12, 292, 216) : puzel({ ...k, pd: { foto: 0 } }, 14, 12, 292, 216)],
  [/mitos|dua betul|tersilap/, 'bs'], [/ganjil|bisikan|rahsia|tanpa suara/, 'siKad'], [/pantun pembuka/, 'pantun'], [/^tag /, 'tag'],
  [/kad betul/, () => bx(20, 34, 132, 172, '#4fae7b', 16) + bx(168, 34, 132, 172, '#e2695f', 16) + '<path d="M50 122 l28 32 l50 -64" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M202 88 l64 64 M266 88 l-64 64" stroke="#fff" stroke-width="17" stroke-linecap="round"/>'],
  [/token|pinggan/, 'pinggan'], [/tidak/, () => bx(20, 50, 280, 140, '#e2695f', 20) + tx(160, 122, 'TIDAK!', { fs: 66, w: 700, c: '#fff', a: 'middle', mid: true })], [/kad peranan/, 'peranan'], [/kad padan/, 'padan'], [/gergasi|dua pujian|kad (pakar|misi|situasi|arahan)/, 'l2Kad'], [/tiket/, 'tiket'],
  [/kain penutup/, k => kotakFoto(k, 0, 30, 20, 86, 84) + kotakFoto(k, 1, 118, 20, 86, 84) + kotakFoto(k, 2, 206, 20, 86, 84) + '<path d="M14 84 Q60 66 108 84 T206 84 T306 80 L300 222 Q258 206 214 222 T124 222 T22 220 Z" fill="#7a5ba6"/><path d="M70 92 Q62 150 74 214 M160 92 Q150 150 166 216 M248 90 Q240 150 254 212" stroke="#5f4488" stroke-width="5" fill="none"/>'],
  [/kerusi/, () => bx(92, 14, 136, 112, '#e2695f', 16) + bx(104, 26, 112, 88, '#f08a80', 10) + bx(80, 122, 160, 34, '#c94f46', 12) + bx(90, 154, 16, 74, '#8a5a34', 4) + bx(214, 154, 16, 74, '#8a5a34', 4) + tx(160, 72, '★', { fs: 54, c: '#ffe27a', a: 'middle', mid: true })],
  [/kanta/, () => '<path d="M196 158 L276 224" stroke="#8a5a34" stroke-width="26" stroke-linecap="round"/><circle cx="138" cy="102" r="82" fill="#d9eefb" stroke="#3c4250" stroke-width="16"/>' + tx(138, 104, 'Aa', { fs: 64, w: 700, a: 'middle', mid: true }) + '<path d="M90 62 Q110 40 138 40" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>'],
  [/alat muzik/, () => '<ellipse cx="116" cy="88" rx="82" ry="30" fill="#f5dfbd" stroke="#8a5a34" stroke-width="7"/><path d="M34 88 V160 Q116 214 198 160 V88 Q116 142 34 88 Z" fill="#c9702a"/><path d="M196 30 L140 78 M238 44 L158 92" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>' + bx(232, 96, 56, 112, '#8cc8ef', 16) + bx(246, 78, 28, 24, '#2f6fd0', 5) + bx(238, 150, 44, 50, '#f0d79a', 8)],
  [/pasport|senarai semak/, () => kertas(70, 12, 180, 214, 4) + [0, 1, 2].map(i => tx(226, 50 + i * 58, ['★', '★', '☆'][i], { fs: 34, c: '#e9b94a', a: 'middle', mid: true })).join('')],
  [/suluh|kadbod(?!.*carta)/, (k) => bx(14, 14, 292, 212, '#33373f', 8) + bx(14, 14, 292, 46, '#e9b94a', 8) + tx(160, 39, 'SULUH APA ITU?', { fs: 27, w: 700, a: 'middle', mid: true }) + `<path d="M84 186 L262 74 L296 168 Z" fill="#ffe9a3" opacity=".9"/><g transform="rotate(-24 62 186)">${bx(22, 172, 62, 30, '#d8a24a', 6)}<path d="M84 166 L106 156 V218 L84 208 Z" fill="#c98f34"/></g>` + tx(238, 134, k.kata.item[0], { fs: Math.min(34, 190 / Math.max(3, k.kata.item[0].length)), w: 700, a: 'middle', mid: true }) + tx(88, 92, '?', { fs: 42, w: 700, c: '#7f8794', a: 'middle', mid: true }) + tx(226, 206, '?', { fs: 30, w: 700, c: '#7f8794', a: 'middle', mid: true })],
  [/kotak/, k => kad(k.kata.item[0], 92, 22, 104, 62, '#ff9f87', -9) + kad(k.kata.item[1] || '?', 158, 34, 100, 58, '#8cc8ef', 12) + `<path d="M58 92 H262 L246 222 H74 Z" fill="#c7a6ee"/><path d="M48 76 H272 V104 H48 Z" fill="#a884d6"/><ellipse cx="160" cy="90" rx="70" ry="9" fill="#4a3361"/>` + tx(160, 164, '?', { fs: 84, w: 700, c: '#fff', a: 'middle', mid: true })],
  [/baju/, () => `<path d="M8 34 Q160 62 312 34" stroke="#8a7a86" stroke-width="3" fill="none"/><path d="M8 138 Q160 166 312 138" stroke="#8a7a86" stroke-width="3" fill="none"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = 18 + (i % 4) * 74, y = (i < 4 ? 42 : 146) + [0, 7, 7, 0][i % 4]; return `<g transform="translate(${x} ${y})"><path d="M14 4 L26 0 Q32 8 38 0 L50 4 L64 22 L52 32 L48 26 V70 H16 V26 L12 32 L0 22 Z" fill="${PAL[i]}"/>${bx(27, -8, 10, 14, '#c98f34', 2)}${tx(32, 46, i + 1, { fs: 28, w: 700, c: '#fff', a: 'middle', mid: true })}</g>`; }).join('')],
  [/roda/, k => `<path d="M124 190 L92 234 H112 L142 196 Z M196 190 L228 234 H208 L178 196 Z" fill="#c98f34"/>` + wheel(Math.max(4, Math.min(10, k.soalan.length)), 98, 160, 116) + '<path d="M144 2 H176 L160 34 Z" fill="#2e1f2c" stroke="#fff" stroke-width="2"/>'],
  [/burger/, () => `<path d="M70 84 Q160 -14 250 84 Z" fill="#e39a45"/>` + bx(70, 92, 180, 22, '#fff', 3, 'stroke="#ccc"') + bx(70, 118, 180, 22, '#fff', 3, 'stroke="#ccc"') + bx(64, 144, 192, 14, '#7cc24a', 7) + bx(68, 162, 184, 20, '#8a4b2a', 9) + bx(70, 188, 180, 30, '#e39a45', 14)],
  [/papan putih/, k => [0, 1, 2].map(i => bx(14 + i * 100, 58, 92, 122, '#fff', 8, `stroke="${PAL[i * 2]}" stroke-width="7"`) + bx(44 + i * 100, 48, 32, 14, '#6d7480', 4) + tx(60 + i * 100, 118, k.kata.item[i] || '', { fs: Math.min(22, 120 / Math.max(4, (k.kata.item[i] || '').length)), a: 'middle', mid: true, w: 700, c: '#3c5f9b' })).join('') + bx(110, 200, 92, 12, '#2f5fb3', 6) + bx(196, 199, 20, 14, '#1d3c73', 4)],
  [/marker|\bpen\b|pensel warna/, () => ['#e2574c', '#2f6fd0', '#3aa35c', '#2e1f2c'].map((c, i) => `<g transform="translate(${34 + i * 66} 24) rotate(${i * 4 - 6} 26 96)">${bx(0, 52, 50, 130, '#fff', 8, 'stroke="#c9c0c6" stroke-width="2"')}${bx(0, 0, 50, 62, c, 8)}${bx(0, 140, 50, 30, c, 4)}${bx(36, 8, 7, 44, '#fff', 3, 'opacity=".4"')}</g>`).join('')],
  [/mahj/, () => `<g transform="rotate(-16 160 120)">${bx(44, 62, 210, 40, '#fdfdfd', 20, 'stroke="#b9a9b4" stroke-width="2"')}${bx(58, 104, 214, 40, '#f4f4f4', 20, 'stroke="#b9a9b4" stroke-width="2"')}${bx(40, 146, 220, 44, '#fff', 22, 'stroke="#b9a9b4" stroke-width="2"')}<ellipse cx="252" cy="168" rx="12" ry="20" fill="#e9e2e6" stroke="#b9a9b4" stroke-width="2"/><ellipse cx="252" cy="168" rx="5" ry="9" fill="#b9a9b4"/></g>` + tx(160, 224, 'Kertas mahjung', { fs: 20, w: 700, a: 'middle' })],
  [/nota lekat/, () => [[40, 40, '#ffe27a', -5], [140, 30, '#f9b6cf', 4], [84, 118, '#a9dcf7', 3], [186, 112, '#c5e8a5', -4]].map(([x, y, c, r]) => `<g transform="rotate(${r} ${x + 46} ${y + 46})">${bx(x, y, 94, 94, c, 3)}${bx(x + 12, y + 24, 66, 4, '#0003', 2)}${bx(x + 12, y + 40, 70, 4, '#0003', 2)}${bx(x + 12, y + 56, 46, 4, '#0003', 2)}</g>`).join('')],
  [/kamus/, () => bx(84, 16, 156, 208, '#2f6fa8', 8) + bx(84, 16, 20, 208, '#1f4f7c', 8) + tx(172, 90, 'KAMUS', { fs: 32, w: 700, c: '#fff', a: 'middle' }) + tx(172, 122, 'A – Z', { fs: 24, c: '#ffe27a', w: 700, a: 'middle' }) + bx(118, 150, 108, 5, '#fff', 2, 'opacity=".6"')],
  [/buku (cerita|latihan)/, k => `<path d="M160 66 Q96 34 24 54 V204 Q96 184 160 212 Q224 184 296 204 V54 Q224 34 160 66 Z" fill="#fff" stroke="#8a7a86" stroke-width="4"/><path d="M160 66 V212" stroke="#8a7a86" stroke-width="3"/>` + kotakFoto(k, 0, 42, 70, 100, 92) + [0, 1, 2, 3, 4].map(i => bx(180, 80 + i * 20, i % 2 ? 78 : 96, 5, '#cbbdc6', 2)).join('')],
  [/buku teks|buku/, (k, f) => bx(88, 10, 158, 220, '#f39a4d', 8) + bx(88, 10, 16, 220, '#c9702a', 8) + bx(112, 26, 124, 62, '#fff', 6) + wrap(f.subjek, 122, 17).slice(0, 2).map((l, i, a) => tx(174, 62 - (a.length - 1) * 11 + i * 22, l, { fs: 17, w: 700, a: 'middle', mid: true })).join('') + kotakFoto(k, 0, 122, 98, 104, 88) + tx(174, 212, 'TAHUN ' + f.tahun, { fs: 20, w: 700, c: '#fff', a: 'middle', mid: true })],
  [/kad (huruf|suku kata)/, k => k.kata.item.slice(0, 6).map((w, i) => { const a = /\+|[\u0600-\u06ff]/.test(w) ? w.split(/\s/)[0] : w[0]; return kad(a, 20 + (i % 3) * 98, 24 + Math.floor(i / 3) * 102, 84, 86, PAL[i]); }).join('')],
  [/kad gambar|gambar bersiri/, k => kotakFoto(k, 0, 10, 46, 128, 128, -7) + kotakFoto(k, 2, 182, 46, 128, 128, 7) + kotakFoto(k, 1, 92, 62, 136, 140)],
  [/kad (perkataan|imbasan|kata|ucapan|peribahasa)/, k => k.kata.item.slice(0, 4).map((w, i) => kad(w, 50, 10 + i * 57, 220, 47, PAL[(i + 3) % PAL.length])).join('')],
  [/kad (soalan|tugasan|jawapan)|lembaran tugasan/, k => [0, 1, 2].map(i => `<g transform="rotate(${(i - 1) * 9} 160 200)">${bx(38 + i * 62, 42, 118, 158, '#fff', 10, `stroke="${PAL[i + 1]}" stroke-width="6"`)}${tx(97 + i * 62, 88, '?', { fs: 54, w: 700, c: PAL[i + 1], a: 'middle', mid: true })}${lines(97 + i * 62, 138, wrap(k.soalan[i] || '', 100, 11).slice(0, 4), { fs: 11, lh: 14, a: 'middle' })}</g>`).join('')],
  [/carta/, k => k.teks && k.teks.baris ? bx(20, 12, 280, 216, '#fffaf0', 8, 'stroke="#c98f34" stroke-width="7"') + lines(160, 62, k.teks.baris.slice(0, 5), { fs: 16, lh: 36, a: 'middle', w: 700 }) : bx(10, 10, 300, 220, '#33373f', 8) + (k.carta && k.carta.some(c => c[1]) ? k.carta.slice(0, 3).map(([q, a], i) => { const y = 24 + i * 68; return bx(22, y, 196, 54, '#a5d65c', 5) + lines(32, y + 23, wrap(q, 180, 13.5).slice(0, 2), { fs: 13.5, lh: 18, w: 700 }) + bx(226, y, 74, 54, '#ffc845', 5) + tx(263, y + 28, a, { fs: Math.min(18, 104 / Math.max(3, a.length)), w: 700, a: 'middle', mid: true }); }).join('') : k.kata.item.slice(0, 6).map((w, i) => { const x = 24 + (i % 2) * 140, y = 26 + Math.floor(i / 2) * 66; return bx(x, y, 130, 54, i % 2 ? '#ffc845' : '#a5d65c', 5) + tx(x + 65, y + 28, w, { fs: Math.min(20, 190 / Math.max(4, w.length)), w: 700, a: 'middle', mid: true }); }).join(''))],
  [/peta|i-think|nota/, 'nota'],
  [/petikan|\bteks\b/, k => k.teks ? 'teks' : kertas(84, 10, 152, 220, 10)],
  [/lembaran|latihan|kerja/, 'lk'],
  [/skrip/, () => kertas(64, 12, 150, 210, 9) + kertas(110, 22, 150, 210, 9)],
  [/prop|topeng/, () => [[88, '#ffc56b', 1], [226, '#8cc8ef', 0]].map(([x, c, s]) => `<path d="M${x - 62} 46 Q${x} 74 ${x + 62} 46 V130 Q${x + 50} 206 ${x} 206 Q${x - 50} 206 ${x - 62} 130 Z" fill="${c}"/><ellipse cx="${x - 26}" cy="104" rx="13" ry="9" fill="#2e1f2c"/><ellipse cx="${x + 26}" cy="104" rx="13" ry="9" fill="#2e1f2c"/><path d="M${x - 28} ${s ? 142 : 172} Q${x} ${s ? 186 : 130} ${x + 28} ${s ? 142 : 172}" stroke="#2e1f2c" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')],
  [/rakaman|audio|pembesar suara|radio/, () => bx(70, 24, 180, 192, '#3c4250', 18) + `<circle cx="160" cy="148" r="48" fill="#20242d"/><circle cx="160" cy="148" r="20" fill="#8cc8ef"/><circle cx="160" cy="62" r="20" fill="#20242d"/>` + tx(36, 84, '♪', { fs: 48, w: 700, c: '#ff9f87', a: 'middle' }) + tx(284, 132, '♫', { fs: 50, w: 700, c: '#c7a6ee', a: 'middle' })],
  [/gambar situasi|poster/, k => foto1(k)],
  [/komputer|projektor|kuiz|wordwall|quizizz/, k => bx(52, 24, 216, 146, '#2e1f2c', 10) + bx(62, 34, 196, 126, '#fff', 4) + lines(160, 62, wrap(k.soalan[0], 180, 14).slice(0, 2), { fs: 14, w: 700, lh: 18, a: 'middle' }) + [0, 1, 2, 3].map(i => bx(72 + (i % 2) * 90, 96 + Math.floor(i / 2) * 30, 84, 24, PAL[i], 5) + tx(114 + (i % 2) * 90, 109 + Math.floor(i / 2) * 30, 'ABCD'[i], { fs: 15, w: 700, c: '#fff', a: 'middle', mid: true })).join('') + '<path d="M28 178 H292 L306 204 H14 Z" fill="#8a8f9a"/>'],
  [/slaid|video|tayangan|animasi/, k => foto1(k) + '<circle cx="160" cy="120" r="34" fill="#000" opacity=".55"/><path d="M149 102 L180 120 L149 138 Z" fill="#fff"/>'],
  [/gambar|foto/, k => foto1(k)]
];
const foto1 = k => { const p = ofItem(k, -1), id = 'y' + (++seq); return p ? `<defs><clipPath id="${id}"><rect x="6" y="6" width="308" height="228" rx="10"/></clipPath></defs>${img(p.src, 6, 6, 308, 228, id)}` : bx(6, 6, 308, 228, '#e4f2fb', 10) + k.situasi.emoji.slice(0, 3).map((e, i) => tx([160, 72, 250][i], [112, 168, 168][i], e, { fs: [96, 62, 62][i], emoji: true, a: 'middle', mid: true })).join(''); };
function thumb(nama, k, f) {
  const n = String(nama).toLowerCase().trim(), i = k.gambar.findIndex(g => (g.ph || g.t).toLowerCase() === n); // a real object: show its photo
  if (i >= 0 && ofItem(k, i)) return { svg: svg(TW, TH, kotakFoto(k, i, 34, 8, 252, 224)) };
  const m = THUMB.find(t => t[0].test(n) && (typeof t[1] !== 'string' || ada(k, t[1]))); if (!m) return null;
  let b = typeof m[1] === 'string' ? m[1] : m[1](k, f);
  if (KIND[b]) return { svg: KIND[b][3](k, f), port: b === 'l2Kad' && k.pd.gg ? true : KIND[b][2] === 'port' };
  return { svg: svg(TW, TH, b) };
}
/* kit pictures that are real photos (library, search result or upload), for the "Isi Pelajaran" column */
const adaFoto = k => k.gambar.map((g, i) => i).filter(i => { const g = k.gambar[i]; if (g.am && !g.img) return false; /* general subject picture, not this lesson's */ const r = g.img === 'none' ? null : LIBX ? refOf(g, g.t) : 'x'; return r && !r.startsWith('q:'); });
const printCSS = '.pg{page-break-before:always;break-before:page;padding-top:10px}.pg svg{display:block;width:100%;height:auto;border:1px solid #ddd}.pg.land svg{max-height:640px}.cap{font-size:10pt;color:#666;margin:0 0 6px}.cad th{background:#000;color:#fff;font-weight:400}.cad td,.cad th{font-size:10pt}@media print{.pg svg{border:0}}';

/* ---------- classroom slideshow ---------- */
function slides(k, f) {
  const out = [{ id: 'situasi', t: 'Gambar situasi', html: `<div class="sl-svg">${sheets(k, f)[0].svg.replace(/width="\d+" height="\d+"/, '')}</div>` }];
  const D = k.pd || {}, st = (i, h, t = 'div') => `<${t} class="st" data-st="${i}">${h}</${t}>`, svgS = s => s.replace(/width="\d+" height="\d+"/, '');
  const L = (id, t, sub, body, cls = '') => out.push({ id, t, html: `<div class="sl-pd ${cls}"><h3>${esc(t)}</h3>${sub ? `<p>${esc(sub)}</p>` : ''}${body}</div>` });
  const fo = k.gambar[D.foto], fp = fo && ofItem(k, k.gambar.indexOf(fo)), jaw = fo ? `<div class="sl-ans">${fp ? `<img src="${fp.src}" alt="">` : `<span class="e">${esc(fo.e)}</span>`}<b>${esc(fo.t)}</b></div>` : '';
  if (ada(k, 'klu')) L('klu', 'Siapa saya?', 'Teka selepas setiap klu', `<ol>${D.klu.map((x, i) => st(i, `<b>${esc(x)}</b>`, 'li')).join('')}</ol>` + st(D.klu.length, jaw), 'sebelah');
  if (ada(k, 'puzzle')) out.push({ id: 'puzzle', t: 'Cantum gambar', html: `<div class="sl-svg">${svgS(svg(900, 640, puzel(k, 20, 20, 860, 600)))}</div>` });
  if (ada(k, 'bs')) { const B = bsOf(k); L('bs', D.bsT || 'Betul atau salah?', B.length > 1 ? 'Pilih jawapan dahulu, kemudian berikan sebab' : 'Cari kesilapan dalam ayat ini', `<ol>${B.map((b, i) => `<li><b>${esc(b.t)}</b></li>`).join('')}</ol>` + B.map((b, i) => st(i, `<span class="${b.ok ? 'ok' : 'no'}">${B.length > 1 ? (i + 1) + '. ' + (b.ok ? 'Betul' : 'Salah') : 'Pembetulan'}</span> ${esc(b.b)}`, 'p')).join('')); }
  if (ada(k, 'siKad')) { const rahsia = /tanpa suara|lukis|bisik/i.test(D.siT || ''); if (!rahsia) L('siKad', D.siT, '', `<div class="kd">${D.siKad.map((x, i) => /lima/i.test(D.siT || '') ? st(i, `<b>${esc(x)}</b>`) : `<div><b>${esc(x)}</b></div>`).join('')}</div>`); }
  if (ada(k, 'pantun')) L('pantun', 'Pantun pembuka', 'Teka dua baris maksud', `<div class="pt">${D.pt.slice(0, 2).map(x => `<b>${esc(x)}</b>`).join('')}${st(0, D.pt.slice(2, 4).map(x => `<b>${esc(x)}</b>`).join(''))}</div>`);
  if (k.teks) out.push({ id: 'teks', t: 'Petikan', html: `<div class="sl-svg port">${sTeks(k, f).replace(/width="\d+" height="\d+"/, '')}</div>` });
  k.gambar.forEach((p, i) => { const ph = ofItem(k, i); out.push({ id: i ? '' : 'gambar', t: 'Kad gambar ' + (i + 1), html: ph ? `<div class="sl-card photo" style="--c:${PAL[i % PAL.length]}"><img src="${ph.src}" alt="${esc(p.t)}"><b>${esc(p.t)}</b>${ph.cr !== 'Foto guru' ? `<small>Foto: ${esc(ph.cr)}</small>` : ''}</div>` : `<div class="sl-card" style="--c:${PAL[i % PAL.length]}"><span class="e">${esc(p.e)}</span><b>${esc(p.t)}</b></div>` }); });
  k.kata.item.forEach((w, i) => out.push({ id: i ? '' : 'kata', t: 'Kad perkataan ' + (i + 1), html: `<div class="sl-card word" style="--c:${PAL[(i + 3) % PAL.length]}"><b>${esc(w)}</b></div>` }));
  if (roda(f, k)) out.push({ id: 'roda', t: 'Roda soalan', roda: true, html: `<div class="sl-roda"><div class="wl"><div class="wh" id="whl"><svg viewBox="-310 -310 620 620">${wheel(k.soalan.length, 300)}</svg></div><i class="ptr"></i></div><div class="wq"><button class="btn pri" id="spin">Putar roda</button><div id="wans" class="wans"></div></div></div>` });
  else k.soalan.forEach((q, i) => out.push({ id: i ? '' : 'soalan', t: 'Soalan ' + (i + 1), html: `<div class="sl-card q" style="--c:${PAL[i % PAL.length]}"><span class="n">${i + 1}</span><b>${esc(q)}</b></div>` }));
  if (ada(k, 'peranan')) L('peranan', D.perT || 'Peranan saya', 'Pilih satu peranan bagi setiap ahli', `<ol>${D.per.map(x => `<li><b>${esc(x)}</b></li>`).join('')}</ol>`, 'kecil');
  if (ada(k, 'padan')) L('padan', 'Kad padan', 'Semak pasangan kad', `<ul class="pd2">${D.pad.map((x, i) => { const j = x.lastIndexOf(' = '); return `<li><span>${esc(x.slice(0, j))}</span>${st(i, esc(x.slice(j + 3)), 'b')}</li>`; }).join('')}</ul>`, 'kecil');
  if (ada(k, 'l2Kad')) { const T = D.l2T || 'Kad aktiviti'; if (D.gg) D.l2Kad.forEach((x, i) => { const w = x.split(/\s+/), a = w.map((v, j) => [v.replace(/[.?!]$/, '').toLowerCase(), (j * 7 + 3) % w.length + j / 99]).sort((p, q) => p[1] - q[1]); L(i ? '' : 'l2Kad', T + ' ' + (i + 1), 'Susun perkataan menjadi ayat yang betul', `<div class="kd kc2">${a.map(v => `<div><b>${esc(v[0])}</b></div>`).join('')}</div>` + st(0, esc(x), 'p')); }); else L('l2Kad', T, '', `<ol>${D.l2Kad.map(x => `<li><b>${esc(x.replace(/^\d+\.\s*/, ''))}</b></li>`).join('')}</ol>`, 'kecil'); }
  out.push({ id: 'nota', t: 'Peta i-Think', html: `<div class="sl-svg">${sNota(k, f).replace(/width="\d+" height="\d+"/, '')}</div>` });
  if (ada(k, 'tiket')) L('tiket', 'Tiket keluar', 'Jawab sebelum keluar dari kelas', `<div class="kd satu"><div><b>${esc(D.tk)}</b></div></div>`);
  out.push({ id: 'lk', t: 'Lembaran kerja', html: `<div class="sl-svg port">${sLK(k, f).replace(/width="\d+" height="\d+"/, '')}</div>` });
  return out;
}
function show(k, f, start = 0) {
  const S = slides(k, f); if (typeof start === 'string') start = Math.max(0, S.findIndex(s => s.id === ({ siKad: 'siKad', tag: 'situasi' }[start] || start)));
  let i = Math.max(0, Math.min(start, S.length - 1)), rot = 0;
  const el = document.createElement('div'); el.className = 'show'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Tayangan BBM');
  el.innerHTML = `<div class="sh-top"><span id="shT"></span><span class="mono" id="shN"></span><span class="sh-tm"><button class="btn sm" id="shM" aria-label="Pemasa: tekan untuk menukar masa">Pemasa</button><button class="btn sm pri" id="shG" hidden>Mula</button></span><button class="btn sm" id="shX" aria-label="Tutup">Tutup ✕</button></div><div class="sh-stage" id="shS"></div><div class="sh-nav"><button class="btn" id="shP" aria-label="Sebelum">←</button><div class="sh-dots" id="shD"></div><button class="btn" id="shF" aria-label="Seterusnya">→</button></div>`;
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
  const $ = s => el.querySelector(s);
  /* next: first open the hidden parts of this slide, then move on */
  const maju = () => { const h = $('#shS .st:not(.on)'); if (h) { h.classList.add('on'); tanda(); } else go(i + 1, 1); };
  const tanda = () => { $('#shF').textContent = $('#shS .st:not(.on)') ? 'Buka' : '→'; };
  /* classroom timer */
  const MASA = [30, 60, 180, 300, 480]; let mi = -1, baki = 0, tk = null;
  const jam = s => s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const henti = () => { clearInterval(tk); tk = null; $('#shG').textContent = 'Mula'; };
  const bunyi = () => { try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .35, .7].forEach(t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.25, c.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + t + .3); o.connect(g).connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + .3); }); setTimeout(() => c.close(), 1500); } catch { } };
  $('#shM').onclick = () => { henti(); mi = (mi + 1) % MASA.length; baki = MASA[mi]; $('#shM').textContent = jam(baki); $('#shM').classList.remove('habis'); $('#shG').hidden = false; };
  $('#shG').onclick = () => { if (tk) return henti(); if (!baki) baki = MASA[mi]; $('#shM').classList.remove('habis'); $('#shG').textContent = 'Henti'; const tamat = Date.now() + baki * 1000; tk = setInterval(() => { baki = Math.max(0, Math.round((tamat - Date.now()) / 1000)); $('#shM').textContent = baki ? jam(baki) : 'Masa tamat'; if (!baki) { henti(); $('#shM').classList.add('habis'); bunyi(); } }, 250); };
  const go = (n, dir = 1) => {
    i = (n + S.length) % S.length; const s = S[i];
    $('#shT').textContent = s.t; $('#shN').textContent = (i + 1) + ' / ' + S.length;
    $('#shS').innerHTML = `<div class="sh-sl" style="--d:${dir}">${s.html}</div>`;
    $('#shD').innerHTML = S.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('');
    if (s.roda) { rot = 0; $('#spin').onclick = spin; }
    tanda();
  };
  const spin = () => {
    const n = k.soalan.length, pick = Math.floor(Math.random() * n), seg = 360 / n, w = $('#whl'), b = $('#spin'), a = $('#wans');
    const target = 360 - (pick * seg + seg / 2) + (Math.random() - .5) * seg * .6;
    rot += 360 * 5 + ((target - rot % 360) + 360) % 360;
    b.disabled = true; a.classList.remove('on');
    w.style.transform = `rotate(${rot}deg)`;
    setTimeout(() => { a.innerHTML = `<span class="n" style="background:${PAL[pick % PAL.length]}">${pick + 1}</span><b>${esc(k.soalan[pick])}</b>`; a.classList.add('on'); b.disabled = false; b.textContent = 'Putar lagi'; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 4300);
  };
  const close = () => { clearInterval(tk); el.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || e.key === 'PageDown') maju(); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(i - 1, -1); };
  document.addEventListener('keydown', key);
  $('#shX').onclick = close; $('#shP').onclick = () => go(i - 1, -1); $('#shF').onclick = maju;
  let x0 = null; $('#shS').addEventListener('pointerdown', e => x0 = e.clientX); $('#shS').addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) e.clientX < x0 ? maju() : go(i - 1, -1); x0 = null; });
  try { el.requestFullscreen && el.requestFullscreen().catch(() => {}); } catch { }
  go(i); $('#shX').focus();
}

/* ---------- kit editor fields ---------- */
const FIELDS = [
  ['situasi.emoji', 'Gambar situasi: emoji adegan (satu baris satu emoji)'], ['situasi.soalan', 'Gambar situasi: soalan pencetus'], ['situasi.kapsyen', 'Gambar situasi: kapsyen'],
  ['gambar', 'Kad gambar (format: emoji perkataan, satu baris satu kad)'], ['kata.item', 'Kad perkataan (satu baris satu kad)'], ['soalan', 'Soalan roda / kad soalan (satu baris satu soalan)'],
  ['pd.klu', 'Siapa saya: tiga klu (satu baris satu klu)'], ['pd.bs', 'Kad betul / salah (format: B | ayat, atau S | ayat | pembetulan)'], ['pd.siKad', 'Kad set induksi (satu baris satu kad)'], ['pd.pt', 'Pantun pembuka (empat baris)'],
  ['pd.per', 'Kad peranan (format: Peranan: tugas)'], ['pd.pad', 'Kad padan (format: soalan = jawapan)'], ['pd.l2Kad', 'Kad aktiviti Langkah 2 (satu baris satu kad)'], ['pd.tk', 'Tiket keluar: soalan'],
  ['nota.pusat', 'Peta i-Think: tajuk tengah'], ['nota.isi', 'Peta i-Think: isi (satu baris satu buih)'],
  ['lk.a', 'Lembaran kerja A: bimbingan'], ['lk.b', 'Lembaran kerja B: pengukuhan'], ['lk.c', 'Lembaran kerja C: pengayaan']
];
const getF = (k, p) => { const v = p.split('.').reduce((o, x) => o?.[x], k); return p === 'gambar' ? k.gambar.map(g => g.e + ' ' + g.t).join('\n') : Array.isArray(v) ? v.join('\n') : (v || ''); };
const setF = (k, p, txt) => {
  const L = txt.split('\n').map(s => s.trim()).filter(Boolean);
  if (p === 'gambar') { const old = k.gambar; k.gambar = L.map(l => { const seg = [...new Intl.Segmenter().segment(l)][0]?.segment || ''; return EMO.test(seg) ? { e: seg, t: l.slice(seg.length).trim() || '...' } : { e: '⭐', t: l }; }).slice(0, 6).map((g, i) => old[i] && old[i].t === g.t ? { ...old[i], ...g } : g); return; }
  const ps = p.split('.'), o = ps.length > 1 ? k[ps[0]] : k, key = ps[ps.length - 1];
  o[key] = /pusat|soalan$|kapsyen|tk$/.test(p) && !Array.isArray(o[key]) ? txt.trim() : L;
};

KC.bbm = { segar: () => [...PH.keys()].forEach(r => r.startsWith('up:') && PH.delete(r)), bil: (k, f) => idHelaian(k, f).length, cad: cadFrom, tpl, prompt, norm, sheets, png, printPages, printCSS, show, FIELDS, getF, setF, KIND, PAL, prep, search, upload, wmRef, ofItem, sitRef, refOf, credits, ONLINE, loadLib, thumb, adaFoto, atas: src => TOP.has(src) };
}

/* Kota Cikgu — PdPc: bank set induksi, aktiviti kumpulan dan tiket keluar untuk semua RPH.
   Setiap teknik mengisi sendiri klu, soalan, jawapan dan BBM daripada topik pelajaran, jadi RPH dan Kit BBM sentiasa sepadan. */
{
const W = s => s.split('|'), cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s, AUTO = 'Ikut topik (disyorkan)';
const lc = s => s && !/^\p{Lu}\S* \p{Lu}|^(Malaysia|Hang|Tunku|Tun)\b/u.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const polos = s => s.replace(/\*/g, '').split(' → ')[0].trim();

/* ---------- "Siapa saya?" : tiga klu, daripada sukar kepada mudah ---------- */
const KLU = Object.fromEntries(`Malaysia=Saya sebuah negara di Asia Tenggara|Saya ada tiga belas negeri|Bendera saya bernama Jalur Gemilang
air=Saya tiada bentuk sendiri|Saya turun dari langit semasa hujan|Kamu meminum saya apabila dahaga
ais=Saya keras tetapi boleh hilang|Saya cair apabila terkena panas|Saya membuat minuman kamu sejuk
ambulans=Saya bergerak laju dengan bunyi siren|Saya ada katil di dalam|Saya membawa pesakit ke hospital
anak benih=Saya kecil dan hijau|Saya perlukan air dan cahaya matahari|Apabila besar, saya menjadi pokok
api=Saya panas dan bercahaya|Saya digunakan untuk memasak|Jangan bermain dengan saya, bahaya!
arnab=Telinga saya panjang|Saya suka melompat|Saya suka makan lobak merah
awan=Saya sentiasa berada di atas kamu|Saya putih dan gebu|Apabila saya gelap, hujan akan turun
ayam=Saya ada sayap tetapi tidak terbang jauh|Saya bertelur|Saya berkokok pada waktu pagi
badminton=Saya sejenis permainan|Dua orang atau empat orang bermain saya|Kamu memerlukan raket dan bulu tangkis
bas=Saya panjang dan ada banyak tempat duduk|Saya berhenti di hentian|Saya membawa ramai murid ke sekolah
basikal=Saya tidak memerlukan minyak|Saya ada dua roda|Kamu mengayuh saya dengan kaki
bateri=Saya kecil tetapi bertenaga|Saya ada tanda positif dan negatif|Tanpa saya, mainan kamu tidak bergerak
bersenam=Saya membuat kamu berpeluh|Saya dilakukan pada waktu pagi atau petang|Saya membuat badan kamu cergas
berus gigi=Saya ada bulu tetapi bukan haiwan|Saya bekerja pada waktu pagi dan malam|Kamu menggunakan saya bersama-sama ubat gigi
bola=Saya bulat|Saya suka bergolek|Kamu menendang saya di padang
bomba=Pakaian saya tebal dan kalis haba|Kenderaan saya berwarna merah|Saya memadamkan kebakaran
bot=Saya bergerak tanpa roda|Nelayan menggunakan saya|Saya terapung di atas air
buah=Saya ada banyak jenis|Saya ada vitamin|Saya tumbuh pada pokok dan sedap dimakan
buku=Saya ada banyak helaian|Saya disusun di rak perpustakaan|Kamu membaca saya
bulan=Bentuk saya nampak berubah-ubah|Saya kelihatan pada waktu malam|Orang yang rindu dikatakan seperti pungguk rindukan saya
bumi=Saya bulat dan sangat besar|Saya mengelilingi matahari|Semua manusia tinggal di atas saya
bunga=Saya ada kelopak|Lebah suka datang kepada saya|Saya berwarna-warni dan harum
burger=Saya ada beberapa lapisan|Ada daging di tengah-tengah saya|Saya sejenis makanan segera
burung=Badan saya ditutupi bulu pelepah|Saya membina sarang|Saya terbang di udara
cuci tangan=Saya dilakukan sebelum makan|Saya mengambil masa dua puluh saat|Saya memerlukan air dan sabun
daun=Saya ada urat tetapi bukan manusia|Kebanyakan saya berwarna hijau|Saya tumbuh pada ranting pokok
deodoran=Saya digunakan selepas mandi|Saya membantu apabila kamu mula membesar|Saya mengurangkan bau badan
dilarang merokok=Saya sebuah papan tanda|Saya ada bulatan merah|Saya melarang orang menghisap rokok di sini
durian=Kulit saya berduri|Bau saya kuat|Saya digelar raja buah
epal=Saya sejenis buah|Kulit saya merah atau hijau|Saya rangup apabila digigit
gajah=Telinga saya lebar|Hidung saya sangat panjang|Saya haiwan darat yang paling besar
gam=Saya ada di dalam kotak pensel kamu|Saya melekit|Saya melekatkan kertas
gendang=Saya ada kulit tetapi bukan haiwan|Saya mengeluarkan bunyi yang kuat|Kamu memukul saya dengan tangan
gula=Saya putih dan berbutir halus|Semut suka akan saya|Saya membuat minuman kamu manis
gula-gula=Saya dibalut dengan kertas berwarna|Saya manis|Jika makan saya terlalu banyak, gigi kamu rosak
gunting=Saya ada dua mata tetapi tidak melihat|Saya tajam, jadi guna dengan cermat|Saya memotong kertas
gunung=Saya sangat tinggi|Puncak saya sejuk|Pendaki suka memanjat saya
guru=Saya bekerja di sekolah|Saya menyemak buku kamu|Saya mengajar kamu setiap hari
harimau=Badan saya berbelang|Saya tinggal di dalam hutan|Saya ada pada jata negara Malaysia
hospital=Saya sebuah bangunan yang besar|Saya dibuka siang dan malam|Doktor merawat orang sakit di sini
hutan=Saya rumah kepada banyak haiwan|Saya ada banyak pokok besar|Gajah dan harimau tinggal di sini
ikan=Saya tiada kaki|Saya bernafas dengan insang|Saya berenang di dalam air
itik=Kaki saya berselaput|Saya suka berenang di kolam|Saya berbunyi kuek, kuek
jalan raya=Saya panjang dan berturap|Ada garisan putih pada badan saya|Kereta bergerak di atas saya
jam=Saya ada jarum tetapi tidak menjahit|Saya ada nombor satu hingga dua belas|Saya memberitahu kamu masa
kambing=Saya ada janggut|Saya makan rumput dan daun|Saya berbunyi mbek
kapal=Saya sangat besar dan berat|Saya berhenti di pelabuhan|Saya belayar di laut
kapal terbang=Saya ada sayap tetapi bukan burung|Saya berlepas dari lapangan terbang|Saya membawa penumpang di udara
katak=Saya hidup di darat dan di air|Saya suka melompat|Saya berbunyi apabila hujan turun
kebun=Petani bekerja di tempat ini|Tanah saya subur|Sayur dan buah ditanam di sini
kek=Saya dibuat daripada tepung, telur dan gula|Saya manis dan lembut|Ada lilin di atas saya pada hari jadi
kerbau=Kulit saya gelap dan tebal|Saya suka berkubang di dalam lumpur|Saya membantu petani membajak sawah
kereta=Saya ada empat roda dan stereng|Saya memerlukan minyak atau elektrik|Ayah memandu saya ke tempat kerja
kitar semula=Saya ada tiga anak panah|Tong saya berwarna biru, jingga dan coklat|Kertas dan tin lama boleh digunakan semula dengan bantuan saya
komputer=Saya ada skrin dan papan kekunci|Saya membantu kamu mencari maklumat|Kamu menggerakkan tetikus untuk menggunakan saya
kraf=Saya dihasilkan dengan tangan|Saya memerlukan kesabaran dan kreativiti|Labu sayong dan anyaman mengkuang ialah contoh saya
kucing=Saya ada misai|Saya suka mengejar tikus|Saya berbunyi miau
kuman=Saya sangat kecil|Kamu tidak dapat melihat saya tanpa mikroskop|Sabun boleh menghapuskan saya
label makanan=Saya ditampal pada bungkusan|Saya menunjukkan gula, garam dan lemak|Baca saya sebelum membeli makanan
lampu=Saya memerlukan elektrik|Saya digantung di siling|Saya menerangi bilik kamu pada waktu malam
laut=Air saya masin|Saya ada ombak|Ikan paus tinggal di dalam saya
lebah=Saya kecil dan boleh terbang|Saya hinggap pada bunga|Saya menghasilkan madu
lebam=Saya muncul pada kulit selepas kamu terhantuk|Warna saya biru keunguan|Tuam sejuk membantu saya hilang
lembu=Saya makan rumput|Saya berbunyi moo|Saya memberi kamu susu
lori=Saya kenderaan yang besar|Saya ada ruang di belakang|Saya membawa barang yang berat
luka=Saya berlaku apabila kulit kamu terkoyak|Kadang-kadang saya berdarah|Cuci saya dengan air bersih dan tampal plaster
magnet=Saya ada kutub utara dan kutub selatan|Saya boleh menarik tanpa tali|Paku besi melekat pada saya
mangga=Saya sejenis buah|Kulit saya hijau semasa muda dan kuning semasa masak|Isi saya manis dan ada biji besar di tengah
masjid=Saya ada kubah dan menara|Azan berkumandang dari saya|Orang Islam bersembahyang di sini
mata=Saya ada dua pada muka kamu|Saya dilindungi oleh bulu dan kelopak|Kamu melihat dengan saya
matahari=Saya sangat panas|Saya terbit di sebelah timur|Saya menerangi bumi pada waktu siang
mi segera=Saya ada di dalam bungkusan|Saya dimasak dengan cepat|Saya tinggi garam, jadi jangan makan selalu
mikroskop=Saya ada kanta|Saintis menggunakan saya|Saya membesarkan benda yang sangat kecil
minuman ringan=Saya bergas dan berbuih|Saya ada banyak gula|Minum air kosong lebih baik daripada minum saya
monyet=Saya pandai memanjat pokok|Ekor saya panjang|Saya suka makan pisang
murid=Saya memakai pakaian seragam|Saya membawa beg setiap pagi|Saya belajar di sekolah
nasi=Saya berasal daripada padi|Saya dimasak di dalam periuk|Rakyat Malaysia makan saya hampir setiap hari
nyamuk=Saya kecil dan bersayap|Saya bertelur di dalam air bertakung|Gigitan saya membuat kulit kamu gatal
padi=Saya hijau semasa muda dan kuning semasa masak|Saya semakin berisi semakin tunduk|Petani menanam saya di sawah
pelangi=Saya muncul selepas hujan|Saya ada tujuh warna|Saya melengkung di langit
pelitup muka=Saya ada tali di kiri dan di kanan|Kamu memakai saya apabila batuk|Saya menutup hidung dan mulut kamu
pembalut=Saya panjang dan boleh digulung|Saya ada di dalam peti pertolongan cemas|Saya membalut luka atau sendi yang cedera
pembaris=Saya lurus|Saya ada nombor dan garisan kecil|Kamu mengukur panjang dengan saya
pensel=Saya kurus dan panjang|Saya semakin pendek apabila diasah|Kamu menulis dengan saya
penternak=Saya bangun awal setiap pagi|Saya memberi haiwan makan|Saya menjaga kerbau, lembu atau ayam
perpustakaan=Saya sebuah tempat yang senyap|Saya ada banyak rak|Kamu meminjam buku di sini
petani=Saya memakai topi semasa bekerja|Saya bekerja di bawah cahaya matahari|Saya menanam padi dan sayur
peti pertolongan cemas=Saya sebuah kotak yang ada tanda khas|Saya perlu ada di rumah dan di sekolah|Ada plaster, pembalut dan antiseptik di dalam saya
piano=Saya ada kekunci hitam dan putih|Saya sejenis alat muzik|Jari kamu menekan saya untuk menghasilkan lagu
pisang=Saya sejenis buah|Kulit saya kuning apabila masak|Monyet suka makan saya
piza=Saya bulat dan nipis|Ada keju di atas saya|Saya dipotong kepada beberapa keping
plaster=Saya kecil dan melekat|Saya ada kain lembut di tengah|Saya menutup luka kecil
pokok=Saya ada akar dan batang|Saya memberi kamu udara yang segar|Burung membina sarang pada dahan saya
polis=Saya memakai pakaian seragam biru tua|Saya menangkap pencuri|Saya menjaga keselamatan awam
rama-rama=Dahulu saya seekor ulat|Sayap saya cantik dan berwarna-warni|Saya hinggap pada bunga
robot=Saya bekerja tanpa berasa penat|Saya dikawal oleh program komputer|Saya mesin yang boleh membantu manusia
rokok=Saya ada nikotin|Saya merosakkan paru-paru|Katakan TIDAK apabila orang menawarkan saya
roti=Saya dibuat daripada tepung|Saya lembut dan boleh disapu jem|Kamu makan saya semasa sarapan
rumah=Saya ada bumbung, pintu dan tingkap|Saya melindungi kamu daripada hujan|Kamu tinggal di sini bersama-sama keluarga
rumput=Saya hijau dan pendek|Saya tumbuh di padang|Lembu dan kerbau makan saya
sabun=Saya licin dan wangi|Saya mengeluarkan buih|Kamu menggunakan saya semasa mandi
salad=Saya ada pelbagai warna|Saya dibuat daripada sayur-sayuran|Saya makanan yang sihat
sawah=Saya luas dan berair|Petani bekerja di tempat ini|Padi ditanam di sini
sekolah=Saya ada loceng|Saya ada padang, kantin dan perpustakaan|Kamu belajar di sini
semut=Saya sangat kecil tetapi kuat|Saya berjalan di dalam barisan|Saya suka akan gula
sungai=Saya panjang dan berliku-liku|Saya mengalir dari gunung ke laut|Kamu boleh memancing ikan di sini
susu=Saya berwarna putih|Saya menguatkan tulang dan gigi|Saya berasal daripada lembu atau kambing
taman=Saya ada bunga dan pokok|Orang bersiar-siar di sini|Saya tempat untuk berehat bersama-sama keluarga
taman permainan=Saya tempat yang riuh pada waktu petang|Saya ada gelongsor dan buaian|Kanak-kanak suka bermain di sini
tanah=Cacing tinggal di dalam saya|Akar pokok mencengkam saya|Kamu menanam biji benih di dalam saya
telefon=Saya berdering|Saya menyimpan banyak nombor|Kamu bercakap dengan orang yang jauh melalui saya
telinga=Saya ada di kiri dan di kanan kepala kamu|Jangan masukkan benda tajam ke dalam saya|Kamu mendengar dengan saya
telur=Saya bujur dan mudah pecah|Ada bahagian kuning di dalam saya|Ayam menghasilkan saya
tembikai=Saya besar dan berat|Kulit saya hijau, isi saya merah|Saya berair dan ada biji hitam
termometer=Saya ada nombor|Doktor dan ibu menggunakan saya apabila kamu demam|Saya mengukur suhu badan
tukul=Kepala saya keras dan diperbuat daripada besi|Tukang kayu menggunakan saya|Saya mengetuk paku
ubat=Saya diambil mengikut arahan doktor|Saya bukan gula-gula|Saya membantu kamu sembuh
ulat=Saya lembut dan bergerak perlahan|Saya makan daun|Suatu hari nanti saya menjadi rama-rama
vaksin=Saya diberikan oleh doktor atau jururawat|Saya melindungi kamu sebelum kamu sakit|Kamu menerima saya melalui suntikan
warna=Saya ada di mana-mana|Merah, biru dan kuning ialah contoh saya|Kamu menggunakan saya untuk melukis
makanan tin=Saya boleh disimpan lama|Saya ada di dalam bekas logam|Sardin ialah contoh saya
sayur=Saya ada banyak jenis|Bayam dan sawi ialah contoh saya|Makan saya setiap hari supaya sihat
syampu=Saya cecair yang wangi|Saya berbuih di atas kepala|Kamu mencuci rambut dengan saya
gigi=Saya keras dan putih|Saya mengunyah makanan|Kamu memberus saya dua kali sehari
katil=Saya ada empat kaki tetapi tidak berjalan|Saya ada tilam dan bantal|Kamu tidur di atas saya
pakaian=Saya dibasuh dan dijemur|Saya ada banyak saiz dan warna|Kamu memakai saya setiap hari
kalendar=Saya ada dua belas bulan|Saya digantung pada dinding|Kamu melihat tarikh pada saya
surat=Saya dimasukkan ke dalam sampul|Saya ada setem|Posmen menghantar saya ke rumah kamu
cat=Saya cecair berwarna|Saya ada bau yang kuat|Saya digunakan untuk mewarnakan dinding
petrol=Saya cecair yang mudah terbakar|Bau saya kuat dan berbahaya jika dihidu|Kereta memerlukan saya untuk bergerak
pasar=Saya sibuk pada waktu pagi|Ada penjual dan pembeli di tempat ini|Ibu membeli ikan dan sayur di sini
doktor=Saya memakai kot putih|Saya menggunakan stetoskop|Saya merawat orang sakit
keluarga=Saya sekumpulan orang yang saling menyayangi|Ada ibu, bapa dan anak|Kami tinggal bersama-sama di rumah`.split('\n').map(l => { const i = l.indexOf('='); return [l.slice(0, i), W(l.slice(i + 1))]; }));
/* objek yang selamat diraba di dalam kotak misteri, dengan rasa sentuhannya */
const RABA = { buku: 'rata dan berhelaian', pensel: 'panjang dan kurus', bola: 'bulat dan licin', epal: 'bulat dan keras', sabun: 'licin dan wangi', 'berus gigi': 'panjang dan berbulu halus', daun: 'nipis dan berurat', pisang: 'panjang dan melengkung', mangga: 'bujur dan licin', roti: 'lembut dan ringan', bunga: 'lembut dan berkelopak', jam: 'keras dan bulat', plaster: 'kecil dan nipis', pembalut: 'lembut dan bergulung', sayur: 'berdaun dan segar', pembaris: 'lurus dan keras', syampu: 'sebotol cecair yang wangi', magnet: 'keras dan boleh menarik besi', 'pelitup muka': 'nipis dan bertali', bateri: 'kecil dan keras', padi: 'kasar dan berbulir', tanah: 'kasar dan berbutir', rumput: 'halus dan panjang' };

/* ---------- Pendidikan Kesihatan: [mitos, pembetulan, fakta] bagi setiap topik ---------- */
const MITOS = Object.fromEntries(`1:1.1.1=Telinga perlu dikorek dengan benda tajam supaya bersih|Benda tajam boleh mencederakan telinga, jadi minta bantuan ibu bapa untuk membersihkannya|Mata digunakan untuk melihat
1:4.1.3=Permainan video ialah keperluan|Permainan video ialah kehendak kerana kita masih boleh hidup tanpanya|Makanan, air dan pakaian ialah keperluan
1:8.1.3=Buli hanya berlaku apabila seseorang dipukul|Mengejek, mengancam dan memulaukan kawan juga buli|Mangsa buli boleh berasa sedih dan takut untuk ke sekolah
3:1.1.1=Anggota seksual boleh ditunjukkan kepada kawan baik|Anggota seksual ialah bahagian badan yang peribadi dan perlu dilindungi dengan pakaian|Kita perlu menyebut nama anggota seksual dengan betul dan sopan
4:1.1.3=Semua murid perempuan berasa sakit yang sama ketika haid|Simptom haid berbeza bagi setiap orang, dan ada yang tidak berasa sakit|Haid ialah tanda akil baligh bagi perempuan
4:1.1.4=Murid perempuan tidak boleh mandi atau membasuh rambut semasa haid|Mandi dan membasuh rambut penting untuk menjaga kebersihan semasa haid|Haid dan ihtilam ialah proses semula jadi
1:1.1=Kita tidak perlu mandi jika badan nampak bersih|Peluh dan kuman tidak selalu kelihatan, jadi kita perlu mandi dua kali sehari|Berus gigi tidak boleh dikongsi
1:2.1=Kita mesti merahsiakan sentuhan yang membuat kita tidak selesa|Kita mesti memberitahu orang dewasa yang dipercayai|Tubuh saya milik saya dan saya boleh berkata TIDAK
1:3.1=Ubat yang manis boleh dimakan seperti gula-gula|Ubat hanya diambil mengikut arahan doktor dengan bantuan orang dewasa|Ubat perlu disimpan di tempat yang tinggi
1:4.1=Orang yang kuat tidak boleh menangis|Semua orang ada perasaan dan boleh menangis apabila sedih|Makanan dan pakaian ialah keperluan
1:5.1=Kerja rumah hanya tugas ibu|Semua ahli keluarga perlu membantu mengikut kemampuan|Mendengar apabila orang lain bercakap tanda kita menghargainya
1:6.1=Kasih sayang hanya boleh ditunjukkan dengan hadiah|Kata-kata yang baik, hormat dan bantuan juga tanda kasih sayang|Ucapan terima kasih membuat orang lain berasa dihargai
1:7.1=Tangan yang nampak bersih tidak ada kuman|Kuman sangat kecil dan tidak dapat dilihat dengan mata kasar|Mencuci tangan dengan sabun membantu menghapuskan kuman
1:8.1=Buli hanya berlaku apabila seseorang dipukul|Mengejek, mengancam dan memulaukan kawan juga buli|Kita perlu memberitahu guru jika dibuli
1:9.1=Kita tidak perlu bersarapan kerana akan makan tengah hari|Sarapan memberi tenaga untuk belajar pada waktu pagi|Sayur dan buah membantu badan kekal sihat
1:10.1=Nombor 999 boleh dihubungi untuk bergurau|Panggilan palsu melambatkan bantuan kepada orang yang benar-benar memerlukannya|Semasa kecemasan kita perlu menyebut nama, tempat dan kejadian
2:1.1=Tidur lewat tidak memberi kesan kepada kanak-kanak|Kanak-kanak memerlukan tidur yang cukup supaya badan segar dan mudah menumpukan perhatian|Duduk tegak membantu menjaga tulang belakang
2:2.1=Asap rokok hanya berbahaya kepada orang yang merokok|Orang di sekeliling yang menyedut asap rokok juga boleh sakit|Kita boleh berkata TIDAK apabila ditawarkan rokok
2:3.1=Berasa cemburu bermakna kita jahat|Bimbang dan cemburu ialah perasaan biasa, yang penting ialah cara kita mengurusnya|Menarik nafas dalam-dalam membantu kita bertenang
2:6.1=Murid yang bermata merah boleh berkongsi tuala dengan kawan|Konjunktivitis mudah berjangkit, jadi tuala tidak boleh dikongsi|Mencuci tangan membantu mencegah penyakit tangan, kaki dan mulut
2:7.1=Orang yang kita kenali sentiasa boleh diikut|Kita mesti meminta kebenaran ibu bapa atau penjaga dahulu, walaupun kita mengenali orang itu|Kita perlu mengingati nombor telefon ibu atau bapa
2:8.1=Minuman manis lebih baik daripada air kosong selepas bermain|Air kosong ialah pilihan terbaik untuk menggantikan air yang hilang|Kita perlu makan mengikut waktu
2:9.1=Berlari di koridor sekolah selamat jika kita berkasut|Kita masih boleh tergelincir atau melanggar orang lain, jadi berjalanlah dengan tertib|Kita perlu memberitahu orang dewasa apabila berlaku kemalangan
3:1.1=Kawan baik boleh mengambil gambar kita semasa kita menukar pakaian|Tiada sesiapa boleh mengambil gambar bahagian badan peribadi kita|Kita perlu menukar pakaian di tempat yang tertutup
3:2.1=Merokok sebatang sehari tidak membahayakan kesihatan|Setiap batang rokok membahayakan kesihatan dan nikotin menyebabkan ketagihan|Perokok pasif menyedut asap rokok orang lain
3:3.1=Orang yang yakin diri tidak pernah membuat kesilapan|Semua orang membuat kesilapan dan orang yang yakin diri akan mencuba lagi|Latihan membantu kita menjadi lebih yakin
3:5.1=Orang yang menjerit paling kuat menyelesaikan konflik|Konflik selesai dengan bertenang, mendengar dan berbincang|Meminta maaf membantu memulihkan persahabatan
3:6.1=Nyamuk Aedes hanya membiak di dalam longkang yang kotor|Nyamuk Aedes biasanya membiak di dalam air jernih yang bertakung, seperti di dalam pasu dan baldi|Air bertakung perlu dibuang sekurang-kurangnya seminggu sekali
3:7.1=Jalan pintas yang sunyi ialah jalan paling selamat untuk pulang|Pilih jalan yang terang dan ramai orang, serta berjalan bersama-sama kawan|Sungai yang deras boleh membahayakan kita
3:8.1=Semua snek tidak baik untuk kesihatan|Ada snek yang berkhasiat, seperti buah, kacang dan susu|Keropok dan gula-gula perlu dikurangkan
3:9.1=Luka kecil tidak perlu dicuci|Luka perlu dicuci dengan air bersih supaya tidak dijangkiti kuman|Tuam sejuk membantu mengurangkan lebam
4:1.1=Semua murid mencapai akil baligh pada umur yang sama|Setiap orang membesar pada masa yang berbeza dan itu perkara biasa|Semasa akil baligh kita perlu lebih menjaga kebersihan diri
4:1.2=Mengejek ketinggian kawan tidak menyakitkan hati sesiapa|Ejekan boleh membuat kawan sedih dan hilang keyakinan|Setiap orang membesar pada masa yang berbeza
4:2.1=Minuman beralkohol sama seperti minuman ringan|Alkohol mengganggu pemikiran dan pergerakan serta menyebabkan ketagihan|Label membantu kita mengenal pasti kandungan minuman
4:3.1=Stres hanya dialami oleh orang dewasa|Kanak-kanak juga boleh berasa tertekan, contohnya kerana kerja sekolah yang banyak|Bercerita kepada orang yang dipercayai membantu mengurangkan stres
4:4.1=Ponteng sekolah sekali-sekala tidak salah|Ponteng ialah gejala sosial yang merugikan diri dan membimbangkan keluarga|Meluangkan masa bersama-sama keluarga membantu mencegah gejala sosial
4:6.1=Diabetes berjangkit apabila kita berkongsi makanan|Diabetes ialah penyakit tidak berjangkit, dan gula berlebihan boleh meningkatkan risikonya|Bersenam membantu mencegah penyakit jantung
4:7.1=Kawan dalam talian yang memberikan hadiah pasti baik hati|Hadiah dan pujian yang berlebihan ialah tanda pengantunan, jadi beritahu ibu bapa atau guru|Kita tidak boleh berkongsi alamat dengan orang yang tidak dikenali
4:8.1=Kita tidak perlu makan nasi langsung supaya sihat|Nasi memberi tenaga dan perlu diambil secukupnya|Buah dan sayur perlu dimakan setiap hari
4:9.1=Kaki yang terseliuh perlu terus diurut dengan kuat|Kaki yang terseliuh perlu direhatkan dan dituam sejuk kerana urutan kuat boleh memburukkan kecederaan|Tuam sejuk membantu mengurangkan bengkak
5:1.1=Haid ialah sejenis penyakit|Haid ialah proses semula jadi yang menunjukkan tubuh perempuan sedang matang|Bayi membesar di dalam uterus ibu
5:1.2=Bergurau tentang tubuh orang lain ialah perkara biasa|Gurauan seperti itu tidak sopan dan boleh menyakiti orang lain|Kita perlu menutup kandungan Internet yang tidak sesuai
5:2.1=Menghidu gam tidak berbahaya kerana gam ada di sekolah|Menghidu gam dengan sengaja merosakkan otak, paru-paru dan hati|Cat perlu digunakan di tempat yang mempunyai pengudaraan yang baik
5:3.1=Keluarga yang bahagia tidak pernah berselisih faham|Semua keluarga boleh berselisih faham, yang penting ialah berbincang dengan tenang|Kita boleh meminta bantuan guru bimbingan dan kaunseling
5:4.1=Penderaan berlaku kerana kesalahan mangsa|Penderaan bukan kesalahan mangsa, dan mangsa boleh mendapatkan bantuan melalui Talian Kasih 15999|Mengabaikan makan minum anak ialah satu bentuk penderaan
5:5.1=Kawan yang baik sentiasa bersetuju dengan semua perbuatan kita|Kawan yang baik menegur apabila kita membuat kesilapan|Jujur dan saling membantu ialah ciri persahabatan yang sihat
5:6.1=Cacar air tidak berjangkit jika lepuhnya kecil|Cacar air mudah berjangkit walaupun lepuhnya kecil|Imunisasi membantu mencegah campak, beguk dan rubella
5:7.1=Kita mesti mengikut semua ajakan kawan supaya tidak ditinggalkan|Kita boleh menolak ajakan yang tidak baik dengan tegas dan sopan|Kawan yang rajin boleh mempengaruhi kita untuk belajar
5:8.1=Label makanan hanya hiasan pada bungkusan|Label menunjukkan nutrien, gula, garam dan tarikh luput makanan|Protein membantu membina badan
5:9.1=Kulit yang melecur perlu disapu ubat gigi|Kulit yang melecur perlu disejukkan dengan air paip yang mengalir, kerana ubat gigi boleh memburukkan luka|Luka melecet perlu dicuci dengan air bersih
6:1.1=Perubahan badan semasa remaja hanya berlaku kepada perempuan|Hormon menyebabkan perubahan fizikal pada lelaki dan perempuan|Kebersihan diri perlu lebih dijaga semasa remaja
6:1.2=Remaja tidak dapat mengawal perasaan mereka|Perasaan boleh diurus dengan berfikir dahulu dan bercerita kepada orang yang dipercayai|Berkata TIDAK dengan jelas dan sopan ialah sikap asertif
6:2.1=Mencuba dadah sekali sahaja tidak menyebabkan masalah|Sekali mencuba pun boleh membahayakan nyawa dan membawa kepada ketagihan|Pengaruh kawan ialah satu punca penyalahgunaan dadah
6:4.1=Remaja tidak perlu membantu kerja rumah kerana sibuk belajar|Remaja boleh mengatur masa untuk belajar dan membantu keluarga|Kakak dan abang menjadi teladan kepada adik
6:5.1=Semua tekanan tidak baik untuk kita|Tekanan positif, seperti persaingan yang sihat, mendorong kita berusaha|Tekanan negatif boleh memaksa seseorang berbuat perkara yang salah
6:6.1=HIV berjangkit melalui bersalaman|HIV tidak berjangkit melalui bersalaman, berkongsi makanan atau gigitan nyamuk|Makanan yang dihinggapi lalat boleh menyebabkan cirit-birit
6:7.1=Semua perkara yang dilakukan oleh ramai orang boleh diikut|Kita perlu menilai sama ada pengaruh itu baik atau tidak sebelum mengikutnya|Gotong-royong ialah pengaruh baik dalam komuniti
6:8.1=Makanan di dalam tin sentiasa lebih sihat daripada makanan segar|Makanan segar lebih baik kerana banyak makanan diproses tinggi garam, gula atau lemak|Nuget dan mi segera ialah makanan yang diproses
6:9.1=Peti pertolongan cemas hanya diperlukan di hospital|Peti pertolongan cemas perlu ada di rumah, sekolah dan kenderaan|Sarung tangan melindungi kita daripada jangkitan`.split('\n').map(l => { const i = l.indexOf('='); return [l.slice(0, i), W(l.slice(i + 1))]; }));

/* ---------- apa yang setiap teknik tahu tentang pelajaran ini ---------- */
/* a whole standard used as a title becomes a short phrase */
const pendek = s => { let t = String(s).replace(/\s+/g, ' ').replace(/[\s.;:,]+$/, ''); if (t.length > 70) t = t.split(/[;:(]|\. /)[0].trim(); if (t.length > 90) t = t.slice(0, 90).replace(/\s+\S*$/, '').replace(/\s+(dan|atau|yang|dalam|untuk|dengan|di|ke|and|or|the|of|in|to)$/i, ''); return t.replace(/[\s.;:,]+$/, ''); };
const jenis = f => KC.pk.is(f) ? 'pk' : KC.bm.is(f) ? 'bm' : 'am';
const buang = l => l.replace(/\s*\([^)]*\)\s*$/, '').trim();
function ctx(f) {
  const j = jenis(f), yr = +f.tahun || 1;
  if (j === 'pk') {
    const b = KC.pk.bank(f), foto = KC.pk.pics(b.g).map(x => [x.t, x.t]);
    return { j, yr, b, n: b.tp, tajuk: b.tp, foto, kata: b.k.split(', '), w: b.w, m: MITOS[yr + ':' + (KC.std(f.sp).filter(x => x.code).map(x => x.code).join() || '-')] || MITOS[b.id ? b.id.split(',')[0] : ''], s2: [b.s[1], b.j[1]], bk: KC.buku.of(f), sit: b.sit,
      tanya: () => [b.s[1], b.j[1]], so: [...b.s, ...b.sit], rasa: /emosi|perasaan|stres/.test(b.tp) };
  }
  if (j === 'bm') {
    const L = KC.bm.isi(f), g = L.top && L.top[0], t = L.t, foto = L.gambar.slice(0, 6);
    const tanya = i => {
      const [lab, ph] = foto[i] || foto[0];
      if (/bunyi/.test(L.n)) return ['Bolehkah kamu mengajuk bunyinya?', (lab.match(/\(([^)]+)\)/) || [0, lab])[1]];
      if (/sopan/.test(L.n)) return ['Apakah ucapan yang sopan untuk gambar ini?', lab];
      if (KHAS.test(L.n)) return [`Apakah huruf pertama dan huruf terakhir bagi perkataan "${ph}"?`, `${ph[0]} dan ${ph.slice(-1)}`];
      if (!L.nahu) return [`Pada pendapat kamu, apakah kaitan ${lc(ph)} dengan tajuk "${t.tajuk}"?`, 'murid memberikan pendapat dan satu sebab'];
      const x = L.top.find(q => q.g.some(y => y === lab || y.startsWith(lab + '='))) || g, l = buang(lab);
      if (!x.ayat) return i < 2 || l === ph ? [`Apakah contoh ${x.n} yang kamu tahu?`, x.k.slice(0, 3).join(', ')] : [`Apakah ${x.n} yang sesuai untuk gambar ini?`, l.replace(/[?!]$/, '')];
      if (/songsang/.test(x.n)) return ['Bolehkah kamu membina satu ayat songsang tentang gambar ini?', (x.y.find(y => y.toLowerCase().includes(ph.toLowerCase())) || x.y[0]).split(' → ')[1]];
      if (/peluasan/.test(x.n)) return [`Bolehkah kamu meluaskan ayat tentang ${ph}?`, (x.y.find(y => y.toLowerCase().includes(ph.toLowerCase())) || x.y[0]).split(' → ')[1]];
      return [`Bolehkah kamu membina satu ${/aktif/.test(x.n) ? 'ayat aktif' : /pola/.test(x.n) ? 'ayat mengikut pola FN + FK, FN + FN atau FN + FA' : /jenis/.test(x.n) ? 'ayat penyata, ayat tanya atau ayat seruan' : x.n} tentang gambar ini?`, /[?!]$|^(Jangan|Sila|Jemput)/.test(l) && !/^(Wah|Amboi|Syabas|Oh)!$/.test(l) ? l : polos(x.y.find(y => y.toLowerCase().includes(ph.toLowerCase())) || x.y[0])];
    };
    return { j, yr, L, g, nahu: !!L.nahu, n: L.n, tajuk: t.tajuk, foto, kata: L.kata, kosa: t.kosa, pt: t.pt, b: t.b, bk: t.bk, teks: L.teks, tanya, so: L.soalan, nFoto: t.bk ? t.bk.foto.filter(x => KC.bm.HAVE.has(x)).length : 6, s2: [L.si[2], L.si[4]], si: L.si, ayat: L.ayatT || [] };
  }
  const k = KC.bbm.tpl(f, null), t = pendek(KC.topik(f)), foto = k.gambar.filter(g => !g.am).map(g => [g.t, g.t]);
  return { j, yr, n: lc(t), tajuk: t, foto, kata: k.kata.item, so: k.soalan, tanya: () => [`Apakah kaitan gambar ini dengan ${lc(t)}?`, 'murid menyatakan kaitan berdasarkan pengalaman sendiri'], mp: f.subjek };
}
/* foto yang paling dekat dengan topik: bagi tatabahasa, dua foto pertama ialah foto tema */
const pilihFoto = (c, ok) => { const a = c.foto.map((x, i) => i).filter(i => ok(c.foto[i][1])); return c.nahu ? a.find(i => i > 1) ?? a[0] : a[0]; };
const adaFoto = c => c.foto.length && pilihFoto(c, x => KLU[x] || KC.bm.HAVE.has(x)) != null;
const sb = c => c.j === 'pk' ? `Guru memainkan peranan sebagai ${c.w} dan` : 'Guru';
const kait = c => 'Guru mengaitkan jawapan murid dengan ' + (c.j === 'pk' ? 'isi pelajaran' : c.nahu ? `pelajaran hari ini, iaitu ${c.n}` : `tajuk "${c.tajuk}"`);
const GANJIL = [[/adjektif|penguat/, 'menulis'], [/kerja|awalan/, 'kucing'], [/nama khas/, 'sungai'], [/nama am/, 'berlari'], [/majmuk|ganda/, 'pokok'], [/dasar|tunggal/, 'membaca'], [/imbuhan|akhiran|apitan|sisipan/, 'meja'], [/./, 'pensel']];
const LAKON = { 'kata kerja aktif': 'membaca|menulis|berlari|memasak|tidur|menangis', 'kata kerja pasif': 'membaca|menulis|memasak|mengangkat|menyapu|menendang', 'kata berimbuhan awalan': 'membaca|berlari|menulis|berenang|menyapu|menangis', 'ayat tunggal': 'membaca|menulis|berlari|memasak|tidur|menyapu', 'ayat aktif dan ayat pasif': 'membaca|memasak|menulis|menendang|menyapu|menanam', 'kata adjektif perasaan': 'gembira|sedih|marah|takut|malu|bangga' };
const RASA = 'gembira|sedih|marah|takut|malu|bimbang', KHAS = /jawi|bunyi|imlak|mekanis|abjad|mengedit|kamus|sopan/;

/* ---------- set induksi ----------
   setiap satu memulangkan { t tajuk, so [2 soalan], ja [2 jawapan], ak aktiviti, bbm [[nama, jumlah]], kp, kb, pd bahan Kit, tutup ayat semakan semula dalam Penutup } */
const SI = {
  watak: { n: 'Tetamu istimewa', ok: c => c.j === 'pk', f: c => ({ t: c.b.jd, so: c.b.s, ja: c.b.j, ak: [`Guru masuk ke kelas sebagai ${c.w} dan memakai tag nama`, `Murid ditayangkan satu slaid yang mengandungi dua gambar: ${c.foto[0][0]} dan ${c.foto[1][0]}`, `"Tetamu" bertanya soalan dan murid menjawab secara lisan`, 'Murid memberikan sebab bagi jawapan mereka', kait(c)], bbm: [[`Tag nama ${cap(c.w)}`, '1']], pd: { tag: cap(c.w) } }) },
  mitos: { n: 'Mitos atau fakta?', ok: c => !!c.m, f: c => ({ t: 'Mitos atau fakta?', so: [`Betulkah pernyataan ini: "${c.m[0]}"?`, c.s2[0]], ja: ['Mitos. ' + c.m[1], c.s2[1]],
    ak: ['Setiap murid mendapat satu kad Betul / Salah', `${sb(c)} membacakan dua pernyataan satu demi satu`, 'Murid berfikir selama lima saat, kemudian mengangkat kad serentak', 'Dua orang murid yang berbeza pendapat menerangkan sebab masing-masing', 'Guru mendedahkan jawapan sebenar dan mengaitkannya dengan isi pelajaran'], bbm: [['Kad pernyataan mitos dan fakta'.replace(' dan ', ' / '), '1 set'], ['Kad Betul / Salah', 'n']], pd: { bs: ['B | ' + c.m[2], 'S | ' + c.m[0] + ' | ' + c.m[1]], bsT: 'Mitos atau Fakta?' }, kb: 'Menilai dan memberikan sebab' }) },
  duabetul: { n: 'Dua betul, satu salah', ok: c => c.j === 'pk' ? !!c.m && !!c.b.id : c.nahu && !!c.g.s && !c.g.y.some(y => / → |\(F/.test(y)), f: c => {
    const pk = c.j === 'pk', s = pk ? c.m[0] : c.g.s[0], r = pk ? c.m[1] : c.g.s[1], B = pk ? [c.m[2], KENYATAAN[c.b.id.split(',')[0]] || c.b.isi.find(x => /\b(ialah|menyebabkan|memberi|membantu|membuat|merosakkan|berlaku|melindungi)\b/.test(x) && x.length < 90) || c.b.isi[0]] : c.g.y.slice(0, 2).map(polos), L = B.slice(), no = hash(s) % 3; L.splice(no, 0, s);
    return { t: 'Dua betul, satu salah', so: [`${pk ? 'Pernyataan' : 'Ayat'} manakah yang salah?`, pk ? c.s2[0] : 'Bagaimanakah cara membetulkan ayat itu?'], ja: [`${pk ? 'Pernyataan' : 'Ayat'} ${no + 1}: "${s}"`, pk ? c.s2[1] : r],
      ak: [`Murid melihat tiga ${pk ? 'pernyataan' : 'ayat'} pada paparan: ${L.map((x, i) => `(${i + 1}) ${x}`).join(pk ? '; ' : ' ')}`, 'Murid berbincang dengan rakan sebelah selama satu minit', 'Murid menunjukkan nombor pilihan dengan jari serentak', `Wakil murid membetulkan ${pk ? 'pernyataan' : 'ayat'} yang salah dan memberikan sebab`, pk ? `Guru mengesahkan jawapan: ${r}` : kait(c)], bbm: [[pk ? 'Kad pernyataan mitos / fakta' : 'Kad ayat "Dua betul satu salah"', '1 set']], pd: { bs: L.map((x, i) => i === no ? 'S | ' + x + ' | ' + r : 'B | ' + x), bsT: 'Dua Betul, Satu Salah' }, kb: 'Menilai dan memberikan sebab' }; } },
  silap: { n: 'Cikgu tersilap', ok: c => c.nahu || c.n === 'mengedit penulisan', f: c => {
    const [s, r] = c.nahu ? c.g.s : ['siti suka makan nasik di kantin', 'Siti suka makan nasi di kantin.'];
    return { t: 'Cikgu tersilap!', so: ['Apakah kesilapan dalam ayat yang ditulis oleh cikgu?', c.nahu ? `Bagaimanakah ayat yang betul?` : 'Mengapakah kita perlu menyemak tulisan kita?'], ja: [c.nahu ? `"${s}" ialah ayat yang salah` : 'huruf besar, ejaan "nasik" dan noktah', c.nahu ? r : 'supaya ayat betul dan mudah difahami'],
      ak: [`Guru menampal ayat "${s}" di papan putih dan membacanya dengan yakin`, 'Murid menjadi "cikgu kecil" dan mencari kesilapan bersama-sama rakan sebelah', 'Murid mengangkat tangan dan membulatkan kesilapan di papan putih', `Murid membetulkan ayat: "${r}"`, kait(c)], bbm: [['Kad ayat "Cikgu tersilap"', '1']], pd: { bs: ['S | ' + s + ' | ' + r], bsT: 'Cikgu Tersilap!' }, kb: 'Menganalisis dan membetulkan kesilapan' }; } },
  ganjil: { n: 'Cari yang ganjil', ok: c => c.nahu && (!c.g.ayat || (!!c.g.x && !/pola|jenis/.test(c.g.n))), f: c => {
    const x = c.g.ayat ? c.g.x : GANJIL.find(q => q[0].test(c.g.n))[1], A = c.g.ayat ? c.g.y.slice(0, 3).map(polos) : c.g.k.slice(0, 3), K = [...A.slice(0, 2), x, A[2]];
    return { t: 'Cari yang ganjil', so: ['Kad manakah yang tidak sama kumpulan dengan kad lain?', 'Mengapakah kad itu berbeza?'], ja: [`"${x}"`, `kerana tiga kad lain ialah ${c.g.n}`],
      ak: [`Murid melihat empat kad di papan putih: ${K.map(q => `"${q}"`).join(', ')}`, 'Murid berfikir sendiri selama 30 saat, kemudian berbincang dengan rakan sebelah', 'Murid bergerak atau menunjuk ke arah kad yang ganjil', 'Murid menerangkan persamaan tiga kad yang lain', kait(c)], bbm: [['Kad "Cari yang ganjil"', '4']], pd: { siT: 'Cari yang Ganjil', siKad: K }, kb: 'Membanding dan mengelaskan' }; } },
  suluh: { n: 'Suluh apa itu?', ok: c => c.j === 'bm' && !KHAS.test(c.n), f: c => { const K = c.kata.slice(0, 3);
    return { t: 'Suluh apa itu?', so: ['Apakah perkataan yang muncul apabila disuluh?', c.nahu ? (c.g.ayat ? 'Apakah jenis ayat yang boleh dibina dengan perkataan ini?' : 'Perkataan-perkataan ini tergolong dalam kata apa?') : 'Apakah kaitan perkataan-perkataan ini?'], ja: [K.join(', '), c.nahu ? c.n : `berkaitan dengan tajuk "${c.tajuk}"`],
      ak: ['Murid ditunjukkan satu kadbod gelap yang diberi nama "Suluh apa itu?"', 'Murid meneka perkara yang tersembunyi di sebalik kadbod', 'Wakil murid menyuluh ke kiri, ke kanan, ke atas atau ke bawah untuk mencari perkataan', 'Murid membaca setiap perkataan yang ditemukan dengan kuat', kait(c)], bbm: [['Kadbod "Suluh apa itu?"', '1'], ['Lampu suluh', '1']], pd: {} }; } },
  siapa: { n: 'Siapa saya? (tiga klu)', ok: c => pilihFoto(c, x => KLU[x]) != null, f: c => {
    const i = pilihFoto(c, x => KLU[x]), [lab, ph] = c.foto[i], K = KLU[ph], q = c.tanya(i);
    return { t: 'Siapa saya?', so: ['Siapakah atau apakah saya?', q[0]], ja: [ph, q[1]], ak: [`${sb(c)} membacakan tiga klu satu demi satu: ${K.map((x, n) => `(${n + 1}) ${x}`).join('; ')}`, 'Murid menulis atau melukis tekaan selepas setiap klu tanpa menyebutnya', 'Murid menunjukkan tekaan serentak selepas klu ketiga', `Guru membuka gambar ${ph} dan murid menyatakan klu yang paling membantu`, kait(c)], bbm: [['Kad klu "Siapa saya?"', '3'], ['Papan putih mini', 'n6']], pd: { klu: K, foto: i }, kb: 'Membuat inferens' }; } },
  cantum: { n: 'Cantum gambar (puzzle)', ok: adaFoto, f: c => { const i = pilihFoto(c, x => KLU[x] || KC.bm.HAVE.has(x)), [lab, ph] = c.foto[i], q = c.tanya(i);
    return { t: 'Cantum gambar', so: ['Apakah gambar yang kamu cantumkan?', q[0]], ja: [ph, q[1]], ak: ['Setiap kumpulan mendapat satu sampul yang mengandungi enam kepingan gambar', 'Murid meneka gambar berdasarkan satu kepingan sahaja', 'Murid mencantumkan semua kepingan dalam masa satu minit', 'Kumpulan yang siap menyebut nama gambar serentak', kait(c)], bbm: [['Puzzle gambar', '6 set']], pd: { foto: i, puz: 1 }, kp: 'Visual ruang, interpersonal', kb: 'Mencantum dan membuat ramalan' }; } },
  kotak: { n: 'Kotak misteri', ok: c => pilihFoto(c, x => RABA[x]) != null || (c.j === 'bm' && !KHAS.test(c.n)), f: c => { const i = pilihFoto(c, x => RABA[x]);
    if (i == null) return { t: 'Kotak misteri', so: ['Apakah perkataan pada kad yang kamu keluarkan?', c.nahu ? 'Perkataan-perkataan ini digunakan dalam pelajaran apa?' : 'Apakah kaitan perkataan-perkataan ini?'], ja: [c.kata.slice(0, 3).join(', '), c.nahu ? c.n : `berkaitan dengan tajuk "${c.tajuk}"`], ak: ['Murid mengedarkan kotak misteri sambil muzik dimainkan', 'Apabila muzik berhenti, murid yang memegang kotak mengeluarkan satu kad', 'Murid membaca perkataan pada kad dan menggunakannya dalam satu ayat lisan', 'Murid meneka tajuk pelajaran berdasarkan semua kad', kait(c)], bbm: [['Kotak misteri', '1'], ['Kad perkataan', '8']], pd: {} };
    const ph = c.foto[i][1], q = c.tanya(i);
    return { t: 'Kotak misteri', so: ['Apakah yang kamu rasa apabila menyentuh objek di dalam kotak?', q[0]], ja: [`${RABA[ph]} (${ph})`, q[1]], ak: [`Guru meletakkan satu objek sebenar (${ph}) di dalam kotak misteri tanpa memberitahu murid`, 'Dua orang murid meraba objek tanpa melihat dan menyatakan rasa sentuhannya', 'Murid lain meneka objek berdasarkan perkataan yang disebut', 'Guru mengeluarkan objek itu dan menunjukkannya kepada kelas', kait(c)], bbm: [['Kotak misteri', '1'], [cap(ph), '1']], pd: {}, kp: 'Kinestetik, verbal linguistik', kb: 'Membuat inferens' }; } },
  ingat: { n: 'Ingat 30 saat', ok: c => c.foto.length >= 5 && !KHAS.test(c.n), f: c => { const A = c.foto.slice(0, 6).map(x => buang(x[0]) === x[0] || !c.nahu ? x[0] : x[1]);
    return { t: 'Ingat 30 saat', so: ['Apakah gambar yang kamu ingat?', c.j === 'pk' ? c.s2[0] : c.nahu ? c.tanya(2)[0].replace('gambar ini', `gambar ${c.foto[2][1]}`) : 'Apakah tajuk yang sesuai untuk semua gambar ini?'], ja: [A.join(', '), c.j === 'pk' ? c.s2[1] : c.nahu ? c.tanya(2)[1] : c.tajuk],
      ak: ['Murid memerhati enam kad gambar selama 30 saat', 'Guru menutup semua kad dengan sehelai kain', 'Murid menyenaraikan gambar yang diingati bersama-sama rakan sebelah', 'Kain dibuka dan pasangan menyemak jawapan mereka', kait(c)], bbm: [['Kad gambar', '6'], ['Kain penutup', '1']], pd: {}, kp: 'Visual ruang, interpersonal', kb: 'Mengingat dan mengaitkan' }; } },
  lima: { n: 'Lima perkataan, satu tajuk', ok: c => !c.nahu && !KHAS.test(c.n) && c.j !== 'am' && c.kata.length >= 5, f: c => { const K = (c.j === 'bm' ? c.kosa : c.kata).slice(0, 5);
    return { t: 'Lima perkataan, satu tajuk', so: ['Apakah tajuk yang sesuai untuk semua perkataan ini?', c.j === 'pk' ? c.s2[0] : 'Perkataan manakah yang paling membantu kamu meneka?'], ja: [c.tajuk, c.j === 'pk' ? c.s2[1] : 'murid memilih satu perkataan dan memberikan sebab'],
      ak: [`Guru membuka kad perkataan satu demi satu: ${K.join(', ')}`, 'Murid menulis tekaan tajuk selepas kad ketiga', 'Murid boleh mengubah tekaan selepas kad kelima', 'Murid menerangkan sebab bagi tekaan mereka', kait(c)], bbm: [['Kad perkataan', '5'], ['Papan putih mini', 'n6']], pd: { siT: 'Lima Perkataan, Satu Tajuk', siKad: K }, kb: 'Menghubung kait dan membuat ramalan' }; } },
  bisu: { n: 'Lakon tanpa suara', ok: c => c.rasa || !!LAKON[c.g && c.g.n], f: c => { const K = W(c.rasa ? RASA : LAKON[c.g.n]), rasa = c.rasa || /perasaan/.test(c.n);
    return { t: 'Lakon tanpa suara', so: [rasa ? 'Apakah perasaan yang dilakonkan oleh kawan kamu?' : 'Apakah perbuatan yang dilakonkan oleh kawan kamu?', c.rasa ? c.s2[0] : c.g.ayat ? `Bolehkah kamu membina satu ${/aktif/.test(c.g.n) ? 'ayat aktif' : c.g.n} tentang lakonan itu?` : 'Perkataan-perkataan ini tergolong dalam kata apa?'], ja: [K.slice(0, 3).join(', '), c.rasa ? c.s2[1] : c.g.ayat ? `Ali sedang ${K[0]} buku` : c.g.n === 'kata kerja pasif' ? 'kata kerja, yang boleh ditukar kepada bentuk di-' : c.n],
      ak: ['Seorang murid mengambil satu kad dan membacanya dalam hati', `Murid itu melakonkan ${rasa ? 'perasaan' : 'perbuatan'} pada kad tanpa mengeluarkan suara selama 30 saat`, 'Murid lain meneka dengan menjawab dalam ayat yang lengkap', 'Dua atau tiga orang murid lain mengambil giliran', kait(c)], bbm: [['Kad lakon tanpa suara', '6']], pd: { siT: 'Lakon Tanpa Suara', siKad: K }, kp: 'Kinestetik, interpersonal', kb: 'Membuat inferens' }; } },
  lukis: { n: 'Lukis dan teka', ok: c => c.n === 'peribahasa' || c.n === 'kata majmuk kiasan', f: c => { const P = c.nahu ? ['kaki ayam', 'tidak memakai kasut atau selipar'] : [...c.b].sort((a, b) => a[0].length - b[0].length)[0];
    return { t: 'Lukis dan teka', so: [`Apakah ${c.nahu ? 'kata majmuk kiasan' : 'peribahasa'} yang dilukis oleh kawan kamu?`, 'Apakah maksudnya yang sebenar?'], ja: [P[0], P[1]], ak: [`Seorang murid mengambil kad "${P[0]}" tanpa menunjukkannya kepada kelas`, 'Murid itu melukis di papan putih dalam masa 30 saat tanpa bercakap atau menulis huruf', 'Kumpulan meneka berdasarkan lukisan', 'Murid membezakan maksud sebenar dengan gambar yang dilukis', kait(c)], bbm: [['Kad peribahasa rahsia', '3'], ['Pen marker', '2']], pd: { siT: 'Lukis dan Teka', siKad: (c.nahu ? ['kaki ayam', 'kambing hitam', 'durian runtuh'] : c.b.slice(0, 4).map(x => x[0])) }, kp: 'Visual ruang, verbal linguistik', kb: 'Menterjemah gambar kepada makna' }; } },
  bisik: { n: 'Bisik berantai', ok: c => c.j === 'bm' && !c.nahu && /imlak|mendengar|bertutur/.test(c.n) && c.ayat.length, f: c => { const a = [...c.ayat].sort((x, y) => x.length - y.length)[0];
    return { t: 'Bisik berantai', so: ['Apakah ayat yang dibisikkan?', 'Mengapakah ada ayat yang berubah apabila sampai kepada murid terakhir?'], ja: [a, 'kerana ada murid yang tidak mendengar dengan teliti'], ak: ['Murid berdiri dalam enam barisan', `Guru membisikkan ayat "${a}" kepada murid pertama setiap barisan`, 'Murid membisikkan ayat itu kepada murid di belakang, sekali sahaja', 'Murid terakhir menyebut ayat yang didengar dengan kuat', 'Murid membandingkan ayat dengan ayat asal dan guru mengaitkannya dengan kepentingan mendengar dengan teliti'], bbm: [['Kad ayat bisikan', '1']], pd: { siT: 'Bisik Berantai', siKad: c.ayat.slice(0, 4) }, kp: 'Interpersonal, verbal linguistik', kb: 'Membanding' }; } },
  ramal: { n: 'Ramal cerita', ok: c => c.j === 'bm' && !c.nahu && /petikan|pemahaman|maklumat|penulisan|cerita/.test(c.n), f: c => { const F = c.nFoto ? c.foto.slice(0, Math.min(2, c.nFoto)).map(x => x[0]).join(', ') : 'murid menamakan orang, tempat dan benda dalam gambar';
    return { t: 'Ramal cerita', so: ['Apakah yang kamu lihat dalam gambar ini?', `Pada ramalan kamu, apakah yang akan diceritakan dalam "${c.tajuk}"?`], ja: [F, 'murid menyatakan ramalan sendiri berserta sebab'], ak: [c.bk ? `Murid memerhati gambar dan tajuk pada ${c.bk.ref} selama 30 saat, kemudian menutup buku` : `Murid memerhati gambar situasi dan tajuk "${c.tajuk}" selama 30 saat`, 'Murid menyatakan perkara yang dilihat kepada rakan sebelah', 'Murid menulis satu ramalan pada nota lekat', 'Tiga ramalan ditampal di papan putih untuk disemak semula pada akhir pelajaran', `Guru mengaitkan ramalan murid dengan tajuk "${c.tajuk}"`], bbm: [c.bk ? ['Buku teks', ''] : ['Gambar situasi', '1'], ['Nota lekat', 'n']], pd: {}, kb: 'Membuat ramalan', tutup: 'Murid menyemak semula ramalan yang ditulis semasa set induksi' }; } },
  pantun: { n: 'Pantun pembuka', ok: c => c.j === 'bm' && !c.nahu && !!c.pt && !KHAS.test(c.n), f: c => { const e = i => c.pt[i].replace(/[,;.]$/, '').split(' ').pop();
    return { t: 'Pantun pembuka', so: ['Apakah pesanan dalam pantun ini?', 'Perkataan akhir manakah yang berima?'], ja: [c.pt.slice(2).join(' ').replace(/[,;.]$/, '').replace(/;/g, ','), `${e(0)} dan ${e(2)}, ${e(1)} dan ${e(3)}`], ak: ['Guru melafazkan dua baris pembayang dengan gaya yang menarik', 'Murid meneka dua baris maksud bersama-sama rakan sebelah', 'Guru menunjukkan pantun yang lengkap dan murid melafazkannya beramai-ramai', 'Murid menyatakan pesanan dalam pantun', kait(c)], bbm: [['Kad pantun pembuka', '1']], pd: { pt: c.pt }, kp: 'Muzik, verbal linguistik', kb: 'Membuat ramalan' }; } },
  tahu: { n: 'Saya tahu, saya ingin tahu', ok: c => c.j === 'am', f: c => ({ t: 'Saya tahu, saya ingin tahu', so: [`Apakah yang kamu sudah tahu tentang ${c.n}?`, `Apakah yang kamu ingin tahu tentang ${c.n}?`], ja: ['murid menyatakan pengetahuan atau pengalaman sendiri', 'murid mengemukakan satu soalan'], ak: [`Guru menulis tajuk "${c.tajuk}" di tengah papan putih`, 'Murid menulis satu perkara yang diketahui pada nota lekat', 'Murid menampal nota pada ruang "Saya tahu" atau "Saya ingin tahu"', 'Guru membaca beberapa nota dan membetulkan salah faham', 'Guru memilih satu soalan murid sebagai soalan utama pelajaran'], bbm: [['Nota lekat', 'n'], ['Carta "Tahu / Ingin tahu"', '1']], pd: {}, kb: 'Menghubung kait pengetahuan sedia ada', tutup: 'Murid menjawab semula soalan pada ruang "Saya ingin tahu"' }) },
  khas: { n: 'Khas untuk kemahiran ini', ok: c => c.j === 'bm' && !c.nahu && KHAS.test(c.n), f: c => { const s = c.si, a = Object.entries(AKKHAS).find(([k]) => c.n.includes(k))[1];
    return { t: s[0], so: [s[1], s[2]], ja: [s[3], s[4]], ak: [...a, `Guru mengaitkan set induksi dengan kemahiran hari ini, iaitu ${c.n}`], bbm: s[5].split(', ').map(x => [x, /huruf|perkataan/i.test(x) ? '1 set' : '1']), pd: {} }; } }
};
const KENYATAAN = { '1:5.1': 'Setiap ahli keluarga ada peranan masing-masing', '1:6.1': 'Menghormati ibu bapa ialah tanda kasih sayang', '1:9.1': 'Makanan berkhasiat memberi tenaga kepada badan', '2:8.1': 'Makanan manis yang berlebihan boleh merosakkan gigi', '3:9.1': 'Calar dan lebam ialah kecederaan ringan', '4:4.1': 'Merokok dan membuli ialah gejala sosial', '4:1.2': 'Kata-kata semangat membuat kawan berasa dihargai', '5:5.1': 'Persahabatan yang sihat perlukan rasa hormat', '5:7.1': 'Belajar bersama-sama ialah pengaruh positif', '5:8.1': 'Karbohidrat memberi tenaga kepada badan', '6:9.1': 'Antiseptik membantu membunuh kuman pada luka', '5:1.2': 'Kita perlu berpakaian sopan mengikut tempat', '4:8.1': 'Ikan dan telur membekalkan protein', '3:1.1': 'Anggota seksual ialah bahagian badan yang peribadi', '2:9.1': 'Terhiris dan melecur boleh berlaku di rumah' };
const AKKHAS = {
  jawi: ['Murid ditunjukkan kad huruf jawi yang sebahagiannya ditutup', 'Kad dibuka sedikit demi sedikit dan murid meneka hurufnya', 'Murid menyatakan tempat mereka pernah melihat tulisan jawi'],
  bunyi: ['Murid memejamkan mata dan mendengar tiga bunyi', 'Murid mengangkat tangan dan meneka sumber setiap bunyi', 'Murid mengajuk bunyi itu beramai-ramai'],
  imlak: ['Guru menyebut satu perkataan dua kali tanpa menunjukkan kadnya', 'Murid menulis perkataan di udara dengan jari', 'Kad dibuka dan murid menyemak ejaan bersama-sama'],
  mekanis: ['Guru menulis satu huruf di udara dan murid meneka hurufnya', 'Murid membuat senaman jari: genggam, buka dan gerakkan jari', 'Murid menunjukkan cara duduk dan cara memegang pensel yang betul'],
  abjad: ['Murid menyanyikan lagu abjad sambil menepuk tangan', 'Guru berhenti secara tiba-tiba dan murid menyebut huruf yang seterusnya', 'Murid menyebut suku kata pertama pada kad yang ditunjukkan'],
  mengedit: ['Murid melihat satu ayat yang mengandungi tiga kesalahan', 'Murid berlumba mencari kesalahan bersama-sama rakan sebelah', 'Wakil murid membulatkan kesalahan di papan putih'],
  kamus: ['Setiap kumpulan mendapat satu kamus dan satu perkataan', 'Kumpulan mencari perkataan itu secepat yang mungkin', 'Kumpulan terpantas berkongsi cara mereka mencarinya'],
  sopan: ['Guru menyambut murid di pintu dengan salam dan senyuman', 'Dua orang murid melakonkan situasi bertemu guru pada waktu pagi', 'Murid membandingkan ucapan yang sopan dengan ucapan yang kurang sopan']
};
const IKUT_SI = [[/^pk$/, 'mitos|siapa|watak|duabetul|cantum|bisu|kotak|lima|ingat'], [/^am$/, 'tahu|siapa|cantum|kotak|ingat']];
const SI_BM = [['peribahasa', 'lukis|siapa|lima|cantum'], [/imlak/, 'bisik|khas'], [/mengedit/, 'silap|khas'], [/jawi|bunyi|mekanis|abjad|kamus|sopan/, 'khas'], [/mendengar/, 'bisik|siapa|lima|kotak'], [/bertutur/, 'kotak|siapa|ingat|bisik|cantum'], [/petikan|pemahaman|maklumat/, 'ramal|siapa|lima|cantum|pantun|suluh'], [/penulisan/, 'ramal|ingat|cantum|lima'], [/cerita/, 'ramal|kotak|siapa|pantun'], [/^pantun/, 'pantun|lima|cantum'], [/syair|sajak|lagu|gurindam|seloka/, 'pantun|lima|siapa|cantum'], [/./, 'siapa|ingat|cantum|lima|kotak']];

/* ---------- aktiviti kumpulan (Langkah 2) ----------
   { n nama, ok, f: c => ({ isi, ak, bbm, kaedah, nilai, pd }) } */
const M = c => Math.max(4, Math.round((c.minit || 15) * .55)), ttg = c => c.nahu ? c.n : c.j === 'am' ? c.n : `"${c.tajuk}"`;
const teks = c => c.bk ? `buku teks muka surat ${c.bk.ms}` : 'petikan', soal = c => c.nahu ? 'Soalan mengandungi ' + c.n : 'Soalan berkaitan ' + (KHAS.test(c.n) || c.n === 'peribahasa' ? c.n : ttg(c));
const TUGAS4 = ['Ketua: memastikan semua ahli bercakap dan bekerja', 'Pencatat: menulis jawapan kumpulan dengan kemas', 'Penjaga masa: mengingatkan baki masa kepada kumpulan', 'Pembentang: menerangkan jawapan kepada kelas'], BAHAGI = 'Ahli kumpulan memilih kad peranan: ketua, pencatat, penjaga masa dan pembentang';
const KP4 = ['Kad peranan kumpulan', '6 set'], PAPAN = ['Papan putih mini', '6'], PEN = ['Pen marker', '6'], MAH = ['Kertas mahjung', '6'];
const KEPING = { 'mencatat maklumat penting': 1, 'membaca dan memahami petikan': 1, 'menjawab soalan pemahaman': 1 };
const AKT = {
  roda: { n: 'Roda soalan', ok: c => c.so.length >= 6, f: c => ({ isi: ['Roda soalan', soal(c)], ak: ['Murid dibahagikan kepada enam kumpulan dan setiap kumpulan mendapat satu papan putih mini', 'Wakil kumpulan memutarkan roda dan mengambil baju soalan mengikut nombor', 'Semua kumpulan berbincang dan menulis jawapan dalam masa satu minit', 'Setiap kumpulan mengangkat papan putih mini serentak', 'Kumpulan yang memutarkan roda menerangkan sebab bagi jawapan mereka', 'Guru membetulkan kesilapan dan memberikan peneguhan positif'], bbm: [PAPAN, ['Roda soalan', '1'], ['Baju soalan', '8']], pd: {} }) },
  kipas: { n: 'Kipas kad soalan (Fan-N-Pick)', ok: c => c.so.length >= 6, f: c => ({ isi: ['Kipas kad soalan', soal(c)], ak: ['Murid duduk dalam kumpulan berempat dan setiap ahli mendapat satu kad peranan', 'Murid 1 mengipaskan lapan kad soalan dan berkata "Pilih satu kad"', 'Murid 2 memilih kad dan membacakan soalan dengan jelas', 'Murid 3 menjawab soalan dalam ayat yang lengkap', 'Murid 4 menyemak jawapan dan memberikan pujian atau bantuan', 'Peranan bertukar mengikut arah jam sehingga semua kad dijawab'], bbm: [['Kad soalan', '6 set'], KP4], pd: { per: ['Murid 1: mengipaskan kad dan berkata "Pilih satu kad"', 'Murid 2: memilih satu kad dan membacakan soalan', 'Murid 3: menjawab dalam ayat yang lengkap', 'Murid 4: menyemak jawapan, memuji atau membantu'] }, nilai: 'Bergilir-gilir, menghargai pendapat rakan' }) },
  padan: { n: 'Cari pasangan kad', ok: c => pasangan(c).length >= 5, f: c => { const P = pasangan(c); return { isi: ['Cari pasangan kad', `${P.length} pasang kad: ${P[0][0]} ↔ ${P[0][1]}`], ak: ['Setiap murid mendapat satu kad soalan atau kad jawapan', 'Murid bergerak di dalam kelas dan membaca kad masing-masing kepada rakan', 'Murid mencari pasangan kad yang sepadan dalam masa tiga minit', 'Pasangan berdiri bersama-sama dan menerangkan sebab kad mereka sepadan', 'Kad dikumpulkan, dikocok dan aktiviti diulang sekali lagi dengan kad yang berbeza', 'Guru membincangkan pasangan kad yang selalu tersilap'], bbm: [['Kad padan', '3 set']], pd: { pad: P.map(x => x.join(' = ')) }, kp: 'Kinestetik, interpersonal', kb: 'Memadankan dan memberikan sebab', nilai: 'Kerjasama, sabar' }; } },
  gergasi: { n: 'Ayat gergasi', ok: c => gergasi(c).length >= 3, f: c => { const A = gergasi(c); return { isi: ['Ayat gergasi', `Contoh: ${A[0].split(' ').join(' / ')}`], ak: ['Murid dibahagikan kepada enam kumpulan dan setiap kumpulan mendapat satu sampul kad perkataan', 'Setiap ahli memegang satu atau dua kad perkataan', 'Ahli kumpulan berdiri mengikut susunan supaya menjadi ayat yang betul', 'Kumpulan membaca ayat mereka dengan kuat dan rakan lain menyemak susunannya', c.nahu ? `Kumpulan menunjukkan ${c.g.ayat ? 'ciri-ciri ' : ''}${c.n} dalam ayat tersebut` : 'Kumpulan menambah satu perkataan supaya ayat menjadi lebih menarik', 'Kumpulan bertukar sampul dan mencuba ayat yang lain'], bbm: [['Kad ayat gergasi', '6 sampul'], PAPAN], pd: { l2T: 'Ayat Gergasi', l2Kad: A, gg: 1 }, kp: 'Kinestetik, interpersonal', kb: 'Menyusun dan menganalisis' }; } },
  detektif: { n: 'Detektif bahasa', ok: c => c.n === 'mengedit penulisan' || (c.nahu && !!c.bk), f: c => { const E = c.n === 'mengedit penulisan'; return { isi: ['Detektif bahasa', E ? 'Misi: cari dan betulkan kesalahan' : `Misi: cari ${c.n} di ${teks(c)}`], ak: ['Murid dibahagikan kepada enam kumpulan detektif', BAHAGI, E ? 'Kumpulan membaca kad kes yang mengandungi ayat yang salah' : `Kumpulan mencari sebanyak mungkin ${c.n} di ${teks(c)}`, E ? 'Kumpulan membulatkan kesalahan dan menulis ayat yang betul' : `Pencatat menulis setiap ${c.g.ayat ? 'ayat' : 'perkataan'} yang ditemukan di papan putih mini`, `Kumpulan mempunyai masa ${M(c)} minit untuk menyelesaikan misi`, 'Pembentang menerangkan bukti dan kumpulan lain mengesahkan jawapan'], bbm: [[E ? 'Kad soalan' : 'Kanta pembesar kertas', '6'], PAPAN, KP4], pd: { per: TUGAS4 }, kb: 'Menganalisis', nilai: 'Kerjasama, teliti' }; } },
  empat: { n: 'Empat peranan pembaca', ok: c => !!KEPING[c.n], f: c => ({ isi: ['Empat peranan pembaca', 'Peramal, penyoal, penjelas dan perumus'], ak: [`Murid duduk dalam kumpulan berempat dan membuka ${teks(c)}`, 'Setiap ahli mendapat satu kad peranan: peramal, penyoal, penjelas atau perumus', 'Guru menunjukkan contoh setiap peranan dengan satu perenggan atau bahagian', `Kumpulan membaca bahagian seterusnya dan menjalankan peranan masing-masing dalam masa ${M(c)} minit`, 'Ahli bertukar peranan bagi bahagian yang berikutnya', 'Perumus setiap kumpulan berkongsi satu ayat rumusan dengan kelas'], bbm: [['Kad peranan pembaca', '6 set'], [c.bk ? 'Buku teks' : 'Petikan', '']], pd: { per: ['Peramal: "Saya rasa selepas ini …"', 'Penyoal: "Siapa? Di mana? Mengapa?"', 'Penjelas: "Perkataan ini bermaksud …"', 'Perumus: "Isi pentingnya ialah …"'], perT: 'Empat Peranan Pembaca' }, kb: 'Meramal, menyoal dan merumus', nilai: 'Kerjasama, bertanggungjawab' }) },
  pakar: { n: 'Kumpulan pakar (Jigsaw)', ok: c => !!KEPING[c.n] || c.j === 'am', f: c => { const K = c.j === 'am' ? [`Pakar 1: maksud ${c.n}`, `Pakar 2: contoh ${c.n}`, `Pakar 3: kepentingan atau kegunaan ${c.n}`, `Pakar 4: kaitan ${c.n} dengan kehidupan`] : ['Pakar 1: siapa dan di mana', 'Pakar 2: apa yang berlaku', 'Pakar 3: mengapa dan bagaimana', 'Pakar 4: perkataan baharu dan pengajaran']; return { isi: ['Kumpulan pakar', ...K], ak: ['Murid duduk dalam kumpulan asal berempat dan setiap ahli memilih satu nombor pakar', `Murid yang bernombor sama berkumpul dan mengkaji bahagian mereka dalam ${c.j === 'am' ? 'buku teks' : teks(c)}`, 'Kumpulan pakar bersetuju tentang dua isi yang paling penting', 'Pakar kembali ke kumpulan asal dan mengajar rakan masing-masing', 'Kumpulan asal melengkapkan satu peta i-Think yang mengandungi semua bahagian', 'Guru bertanya secara rawak supaya setiap murid bertanggungjawab'], bbm: [['Kad pakar', '6 set'], MAH, PEN], pd: { l2T: 'Kad Pakar', l2Kad: K }, kb: 'Menganalisis dan mengajar rakan', nilai: 'Bertanggungjawab, kerjasama' }; } },
  merantau: { n: 'Tiga merantau, satu tinggal', ok: c => !KHAS.test(c.n), f: c => ({ isi: ['Tiga merantau, satu tinggal', `Hasil: ${/penulisan/.test(c.n) ? 'kerangka karangan' : 'peta i-Think tentang ' + ttg(c)}`], ak: [`Setiap kumpulan berempat menghasilkan ${/penulisan/.test(c.n) ? 'kerangka karangan' : `peta i-Think tentang ${ttg(c)}`} di atas kertas mahjung dalam masa ${M(c)} minit`, 'Seorang ahli tinggal sebagai penerang di meja kumpulan', 'Tiga ahli lain merantau ke kumpulan berikutnya untuk mendengar penerangan', 'Perantau mencatat satu idea baharu pada nota lekat', 'Perantau pulang dan kumpulan menambah baik hasil kerja mereka', 'Guru memilih satu idea terbaik untuk dikongsi dengan kelas'], bbm: [MAH, PEN, ['Nota lekat', 'n']], pd: {}, kb: 'Menilai dan menambah baik', nilai: 'Menghargai pendapat, kerjasama' }) },
  larian: { n: 'Larian maklumat', ok: c => c.j === 'bm' && !/jawi|bunyi|abjad/.test(c.n), f: c => { const I = /imlak|mekanis/.test(c.n); return { isi: ['Larian maklumat', I ? 'Baca, ingat, sampaikan dan tulis' : soal(c)], ak: [`${I ? 'Kad perkataan' : 'Kad soalan'} ditampal di empat penjuru kelas`, 'Murid bekerja berpasangan: seorang pelari dan seorang pencatat', `Pelari berjalan pantas ke kad, membaca dan mengingati ${I ? 'perkataan' : 'soalan'}`, `Pelari kembali dan menyampaikannya, pencatat menulis ${I ? 'dengan ejaan yang betul' : 'soalan dan jawapannya'}`, 'Peranan bertukar selepas dua kad', 'Pasangan bertukar jawapan dengan pasangan lain untuk disemak'], bbm: [[I ? 'Kad perkataan' : 'Kad soalan', '8'], PAPAN], pd: {}, kp: 'Kinestetik, verbal linguistik', kb: 'Mengingat dan menyampaikan', nilai: 'Kerjasama, jujur' }; } },
  kerusi: { n: 'Kerusi panas', ok: c => /cerita|petikan/.test(c.n), f: c => ({ isi: ['Kerusi panas', `Watak daripada "${c.tajuk}"`], ak: ['Setiap kumpulan memilih satu watak atau orang yang terlibat dalam bahan bacaan', 'Kumpulan menyediakan tiga soalan: siapa, mengapa dan bagaimana', 'Seorang murid duduk di "kerusi panas" dan menjadi watak tersebut', 'Kumpulan lain bertanya dan murid menjawab sebagai watak itu', 'Ahli kumpulan boleh membantu apabila murid meminta "bantuan rakan"', 'Kelas menentukan jawapan yang selari dengan bahan bacaan'], bbm: [['Kerusi panas', '1'], ['Topeng atau tag watak', '6'], ['Kad soalan', '1 set']], pd: {}, kb: 'Membuat inferens', nilai: 'Berani, menghormati rakan' }) },
  pentas: { n: 'Pentas puisi', ok: c => /pantun|syair|seloka|sajak|lagu|gurindam/.test(c.n), f: c => ({ isi: ['Pentas puisi', `Persembahan ${c.n} secara koir`], ak: ['Murid dibahagikan kepada enam kumpulan', `Setiap kumpulan memilih cara mempersembahkan ${c.n}: bergilir baris, berbalas atau beramai-ramai`, 'Kumpulan menentukan nada, jeda dan gerakan bagi setiap baris', `Kumpulan berlatih dalam masa ${M(c)} minit dengan iringan tepukan atau alat mudah`, 'Kumpulan membuat persembahan dan rakan menilai dengan kad "dua pujian, satu cadangan"', 'Guru memberikan maklum balas tentang sebutan, intonasi dan gaya'], bbm: [[`Carta ${c.n}`, '1'], ['Kad "Dua pujian satu cadangan"', '6'], ['Alat muzik mudah', '6']], pd: { l2T: 'Dua Pujian, Satu Cadangan', l2Kad: ['Saya suka …', 'Saya juga suka …', 'Lebih baik jika …'] }, kp: 'Muzik, kinestetik, interpersonal', kb: 'Mencipta dan menilai', nilai: 'Yakin diri, menghargai rakan' }) },
  bulatan: { n: 'Bulatan dalam, bulatan luar', ok: c => /bertutur|sopan|mendengar/.test(c.n) || /Inggeris|Arab|Cina|Tamil/.test(c.mp || ''), f: c => ({ isi: ['Bulatan dalam, bulatan luar', soal(c)], ak: ['Murid membentuk dua bulatan yang berhadapan', 'Murid di bulatan dalam bertanya satu soalan pada kad', 'Murid di bulatan luar menjawab dalam ayat yang lengkap', 'Pasangan bertukar peranan selepas 30 saat', 'Bulatan luar bergerak satu langkah ke kanan dan murid mendapat rakan baharu', 'Beberapa orang murid berkongsi jawapan menarik yang didengar'], bbm: [['Kad soalan', '18']], pd: {}, kp: 'Interpersonal, verbal linguistik', nilai: 'Hormat, yakin diri' }) },
  tps: { n: 'Think-Pair-Share', ok: () => true, f: c => ({ isi: ['Fikir, pasang, kongsi (Think-Pair-Share)', soal(c)], ak: ['Setiap pasangan mendapat satu kad soalan', 'Fikir: murid menulis idea sendiri selama satu minit tanpa bercakap', 'Pasang: murid membandingkan jawapan dengan rakan dan memilih jawapan terbaik', 'Kongsi: pasangan bergabung menjadi kumpulan berempat dan menyemak jawapan', 'Guru memilih kumpulan secara rawak untuk berkongsi dengan kelas', 'Guru membetulkan salah faham dan memberikan peneguhan positif'], bbm: [['Kad soalan', '18'], PAPAN], pd: {} }) },
  galeri: { n: 'Gallery Walk', ok: () => true, f: c => ({ isi: ['Jelajah galeri (Gallery Walk)', `Hasil: poster tentang ${ttg(c)}`], ak: ['Murid dibahagikan kepada enam kumpulan', BAHAGI, `Kumpulan menghasilkan poster tentang ${ttg(c)} dengan sekurang-kurangnya tiga isi dan satu gambar dalam masa ${M(c)} minit`, 'Poster ditampal di sekeliling kelas', 'Kumpulan bergerak dan menampal nota lekat: satu pujian dan satu soalan', 'Pembentang menjawab satu soalan yang diterima'], bbm: [MAH, PEN, ['Kad gambar', '1 set'], ['Nota lekat', 'n'], KP4], pd: { per: TUGAS4 }, kp: 'Visual ruang, interpersonal', kb: 'Mencipta dan menilai', nilai: 'Kerjasama, menghargai hasil rakan' }) },
  round: { n: 'Round Robin', ok: () => true, f: c => ({ isi: ['Pusingan meja (Round Robin)', soal(c)], ak: ['Murid duduk dalam kumpulan berempat dan setiap kumpulan mendapat sehelai kertas', `Guru memberikan satu tugasan tentang ${ttg(c)}`, 'Setiap ahli menulis satu jawapan, kemudian menghantar kertas mengikut arah jam', 'Ahli yang memerlukan bantuan boleh bertanya kepada rakan di sebelah', 'Selepas tiga pusingan, kumpulan memilih dua jawapan terbaik', 'Wakil kumpulan membacakan jawapan dan guru memberikan maklum balas'], bbm: [['Lembaran tugasan kumpulan', '6'], ['Kad soalan', '1 set']], pd: {}, nilai: 'Bergilir-gilir, kerjasama' }) },
  lakon: { n: 'Main peranan', ok: () => true, f: c => ({ isi: ['Main peranan', c.n === 'peribahasa' ? 'Lakonkan peribahasa dan maksudnya' : `Situasi berkaitan ${ttg(c)}`], ak: ['Murid dibahagikan kepada enam kumpulan dan setiap kumpulan mendapat satu kad situasi', 'Guru dan dua orang murid menunjukkan satu contoh lakonan ringkas', `Kumpulan membahagikan watak dan berlatih dialog dalam masa ${M(c)} minit`, 'Kumpulan mempersembahkan lakonan selama satu minit', c.n === 'peribahasa' ? 'Penonton meneka peribahasa yang dilakonkan dan menyatakan maksudnya' : 'Penonton menyatakan mesej dan satu kekuatan lakonan', 'Guru mengaitkan lakonan dengan isi pelajaran'], bbm: [['Skrip ringkas', '6'], ['Prop ringkas', '1 set']], pd: {}, kp: 'Kinestetik, interpersonal', nilai: 'Yakin diri, kerjasama' }) },
  stesen: { n: 'Stesen pembelajaran', ok: () => true, f: c => ({ isi: ['Stesen pembelajaran', 'Stesen 1: Baca', 'Stesen 2: Bina', 'Stesen 3: Uji'], ak: ['Kelas disusun kepada tiga stesen dan murid bergerak dalam kumpulan', `Stesen 1 (Baca): murid membaca kad perkataan dan contoh tentang ${ttg(c)}`, `Stesen 2 (Bina): murid membina satu contoh menggunakan kad gambar`, 'Stesen 3 (Uji): murid menjawab kad soalan dan menyemak jawapan rakan', `Kumpulan bertukar stesen setiap ${Math.max(3, Math.round((c.minit || 15) / 4))} minit apabila guru memberikan isyarat`, 'Guru menunggu di Stesen 2 untuk membimbing murid yang memerlukan bantuan'], bbm: [['Kad perkataan', '1 set'], ['Kad gambar', '1 set'], ['Kad soalan', '1 set'], ['Lembaran rekod', 'n']], pd: {}, kp: 'Kinestetik, interpersonal', nilai: 'Berdisiplin, kerjasama' }) },
  kuiz: { n: 'Kuiz digital', ok: () => true, f: c => ({ isi: ['Kuiz digital', soal(c)], ak: ['Guru memaparkan kuiz digital di hadapan kelas', 'Kumpulan berbincang selama 20 saat bagi setiap soalan', 'Semua kumpulan menunjukkan jawapan pada papan putih mini serentak', 'Kumpulan yang menjawab dengan betul menerangkan sebabnya', 'Guru menerangkan semula soalan yang banyak dijawab salah', 'Kumpulan terbaik dan kumpulan paling bersemangat diberikan peneguhan positif'], bbm: [['Komputer riba / projektor', '1'], ['Kuiz digital', '1'], PAPAN], pd: {} }) },
  cerita: { n: 'Bercerita & soal jawab', ok: () => true, f: c => ({ isi: ['Bercerita dan soal jawab', soal(c)], ak: ['Murid duduk dalam separuh bulatan', `Guru bercerita tentang ${ttg(c)} dengan suara dan mimik muka mengikut watak`, 'Guru berhenti pada bahagian penting dan murid meramal peristiwa seterusnya', 'Kumpulan menyusun kad gambar mengikut urutan cerita', 'Setiap ahli menceritakan semula satu kad kepada kumpulan', 'Satu kumpulan bercerita semula di hadapan kelas'], bbm: [['Buku cerita', '1'], ['Kad gambar', '6 set']], pd: {}, kb: 'Menyusun dan meramal', nilai: 'Mendengar dengan hormat' }) }
};
const IKUT_AKT = [[/jawi|bunyi|abjad/, 'padan|stesen|roda'], [/imlak/, 'larian|round'], [/mekanis/, 'stesen|larian'], [/kamus/, 'larian|round'], [/sopan/, 'lakon|bulatan'], [/peribahasa/, 'padan|lakon|kipas'], [/mengedit/, 'detektif|kipas|larian'], [/pantun|syair|sajak|lagu|gurindam|seloka/, 'pentas|galeri'], [/penulisan/, 'merantau|round|galeri'], [/maklumat/, 'pakar|empat|larian|merantau'], [/pemahaman/, 'empat|kipas|larian|roda'], [/petikan/, 'empat|pakar|kipas|kerusi|roda'], [/cerita/, 'kerusi|lakon|cerita'], [/mendengar/, 'kipas|cerita|bulatan'], [/bertutur/, 'bulatan|kipas|lakon|tps'], [/membina ayat/, 'gergasi|roda|round']];
const IKUT_AM = [[/Matematik/, 'kipas|roda|round|stesen'], [/Sains|Alam|Reka/, 'stesen|pakar|merantau|galeri'], [/Jasmani|Muzik/, 'stesen|round'], [/Visual/, 'galeri|stesen'], [/Moral/, 'lakon|galeri|tps'], [/Islam|Sejarah/, 'pakar|galeri|kipas'], [/Inggeris|Arab|Cina|Tamil/, 'bulatan|kipas|roda'], [/./, 'pakar|galeri|kipas|roda']];

/* soalan ↔ jawapan untuk kad padan */
const isiKosong = y => { const m = y.match(/\*([^*]+)\*/); return m ? [y.replace(/\*[^*]+\*/, '___').replace(/\*/g, ''), m[1]] : null; };
function pasangan(c) {
  const L = c.L; if (!L) return [];
  if (c.nahu) { const P = [...L.top.flatMap(g => g.i.map(x => [x[0], x[1]])), ...L.top.flatMap(g => g.y.map(isiKosong).filter(Boolean))], u = new Set(); return P.filter(p => !u.has(p[1].toLowerCase()) && u.add(p[1].toLowerCase())).slice(0, 8); }
  if (c.n === 'peribahasa') { const P = [...c.b, ...KC.bm.PERI], u = new Set(); return P.filter(p => !u.has(p[1]) && !u.has(p[0]) && u.add(p[1]) && u.add(p[0])).slice(0, 6); }
  if (/jawi/.test(c.n)) return c.kata.map(x => x.split(' '));
  if (/bunyi/.test(c.n)) return c.foto.map(([l]) => [buang(l), (l.match(/\(([^)]+)\)/) || [])[1]]);
  if (/abjad/.test(c.n)) return c.kata.map(x => [x, x.replace(/ \+ /g, '')]);
  return c.foto.filter(x => KLU[x[1]]).map(x => [KLU[x[1]][2], x[0]]);
}
const gergasi = c => { const A = c.nahu ? c.L.top.flatMap(g => g.y.map(y => polos(y).replace(/\s*\(F.*$/, ''))) : /membina ayat/.test(c.n) ? c.ayat : []; return [...new Set(A)].filter(x => { const n = x.split(' ').length; return n >= 3 && n <= 7; }).slice(0, 6); };

/* ---------- tiket keluar: satu soalan yang menguji kriteria kejayaan ---------- */
function tiket(c) {
  if (c.j === 'pk') return `Nyatakan satu ${c.b.fk}.`;
  if (c.j === 'am') return `Tulis satu perkara yang kamu faham dan satu soalan yang masih ada tentang ${c.n}.`;
  const g = c.g, n = c.n, K = c.kata;
  if (c.nahu) {
    if (!g.ayat) return /dasar|tunggal/.test(g.n) ? `Tulis dua contoh ${g.n} dan satu ayat.` : `Bina satu ayat menggunakan "${g.k[3]}".`;
    return /aktif/.test(g.n) ? 'Tulis satu ayat aktif, kemudian tukarkannya kepada ayat pasif.' : /pola/.test(g.n) ? 'Tulis satu ayat mengikut pola FN + FK.' : /peluasan/.test(g.n) ? 'Luaskan ayat ini: Kerbau makan.' : /jenis/.test(g.n) ? 'Tulis satu ayat tanya dan satu ayat penyata.' : /songsang/.test(g.n) ? 'Tulis satu ayat susunan songsang.' : `Tulis satu ${g.n} tentang ${lc(c.foto[0][0])}.`;
  }
  const P = [[/jawi/, 'Tulis satu huruf jawi dan namanya.'], [/bunyi/, 'Lukis satu benda dan sebut bunyinya.'], [/imlak/, 'Tulis satu perkataan yang paling sukar dengan ejaan yang betul.'], [/mekanis/, `Salin perkataan "${K[0]}" dengan tulisan yang paling kemas.`], [/abjad/, 'Tulis satu perkataan yang bermula dengan suku kata "bu".'], [/peribahasa/, 'Tulis satu peribahasa dan maksudnya.'], [/mengedit/, 'Betulkan ayat ini: ali pergi ke sekola'], [/penulisan/, 'Tulis ayat permulaan yang paling menarik untuk karangan kamu.'], [/maklumat/, 'Tulis tiga kata kunci daripada teks hari ini.'], [/pemahaman/, 'Tulis satu soalan tentang bahan bacaan berserta jawapannya.'], [/membina/, `Bina satu ayat menggunakan "${K[2]}".`], [/cerita/, 'Tulis satu peristiwa yang paling kamu suka dan sebabnya.'], [/kamus/, 'Tulis satu perkataan baharu dan maknanya.'], [/sopan/, 'Tulis ucapan yang sesuai apabila kamu menerima bantuan.'], [/mendengar/, 'Tulis satu maklumat yang kamu dengar hari ini.'], [/bertutur/, 'Tulis satu pendapat kamu dan satu sebab.'], [/pantun|syair|sajak|lagu|gurindam|seloka/, `Tulis satu pengajaran ${n} hari ini.`], [/./, 'Tulis satu isi penting dan satu perkataan baharu yang kamu pelajari.']];
  return P.find(p => p[0].test(n))[1];
}

/* ---------- pilih teknik: ikut topik, dan tidak mengulang teknik RPH yang terbaharu ---------- */
const byN = (T, n) => Object.keys(T).find(k => T[k].n === n);
const senaraiSI = c => { const a = c.j === 'bm' ? (c.nahu ? (c.g.ayat ? 'silap|ganjil|duabetul|suluh|bisu|cantum|siapa' : 'suluh|siapa|ganjil|silap|bisu|lukis|kotak|duabetul|cantum') : SI_BM.find(x => typeof x[0] === 'string' ? x[0] === c.n : x[0].test(c.n))[1]) : IKUT_SI.find(x => x[0].test(c.j))[1]; const L = W(a).filter(k => SI[k].ok(c)), R = L.filter(k => c.nahu || c.j !== 'bm' || !(/siapa|cantum|kotak/.test(k) && !c.nFoto || k === 'ingat' && c.nFoto < 4)); return R.length ? R : L; };
const semuaSI = c => { const a = senaraiSI(c); return [...a, ...Object.keys(SI).filter(k => !a.includes(k) && SI[k].ok(c))]; };
const senaraiAkt = c => W(c.j === 'am' ? IKUT_AM.find(x => x[0].test(c.mp))[1] : c.nahu ? (c.g.ayat ? 'gergasi|kipas|roda|detektif|merantau' : 'roda|padan|kipas|gergasi|detektif') : (IKUT_AKT.find(x => x[0].test(c.n)) || [0, 'kipas|roda'])[1]).filter(k => AKT[k].ok(c));
const semuaAkt = c => { const a = senaraiAkt(c); return [...a, ...Object.keys(AKT).filter(k => !a.includes(k) && AKT[k].ok(c))]; };
const giliran = (L, f, guna, n) => { const q = L.slice(0, n), s = hash(f.sp + f.tahun + f.tajuk) % q.length, r = [...q.slice(s), ...q.slice(0, s)]; return r.find(k => !guna.includes(k)) || r.sort((a, b) => guna.indexOf(b) - guna.indexOf(a))[0]; };
/* pelajaran lepas bagi kelas yang sama: satu soalan sebenar untuk imbas kembali */
function lepas(f, recs) {
  const r = recs.filter(x => x.form.subjek === f.subjek && String(x.form.tahun) === String(f.tahun) && x.form.kelas === f.kelas && x.form.tarikh < f.tarikh && x.form.tajuk !== f.tajuk).sort((a, b) => b.form.tarikh.localeCompare(a.form.tarikh))[0];
  const q = r && r.doc.kit && (r.doc.kit.soalan || []).find(s => /\?$|^(Nyatakan|Berikan|Isi tempat|Betulkan)/.test(s) && !/bonus|gambar|petikan ini|bahan ini|\.\.\./i.test(s));
  return q ? { t: r.form.tajuk, q } : null;
}
function pilih(f, recs = []) {
  const c = ctx(f), R = recs.filter(r => r.form.subjek === f.subjek && r.doc.pdpc).sort((a, b) => b.at - a.at), s = semuaSI(c);
  const si0 = byN(SI, f.si), P = { si: s.includes(si0) ? si0 : giliran(senaraiSI(c), f, R.slice(0, 3).map(r => r.doc.pdpc.si), 5), lalu: lepas(f, recs) };
  if (c.j !== 'pk') { const a0 = byN(AKT, f.strategi); P.akt = a0 && AKT[a0].ok(c) ? a0 : giliran(senaraiAkt(c), f, R.slice(0, 2).map(r => r.doc.pdpc.akt), 4); P.aktN = AKT[P.akt].n; }
  return P;
}

/* ---------- langkah siap untuk templat ---------- */
const jumlah = (j, n) => j === 'n' ? String(n) : j === 'n6' ? '6' : j;
const namaBBM = (x, c) => x === 'Buku teks' && c.bk ? c.bk.bbm : x;
const bahan = (o, c, f) => { const n = +f.murid || 30; return o.bbm.map(([a, j]) => [namaBBM(a, c), jumlah(j, n)]); };
const titik = s => /[.?!"”]$/.test(s) ? s : s + '.';
function setInduksi(f, P) {
  const c = ctx(f), o = SI[P.si].f(c), ak = o.ak.slice(), B = bahan(o, c, f);
  if (P.lalu) ak.unshift(`Imbas kembali "${P.lalu.t}": murid menjawab soalan "${P.lalu.q}" di papan putih mini atau secara lisan`);
  const kp = o.kp || 'Verbal linguistik, interpersonal', kb = o.kb || 'Menghubung kait pengalaman', nama = B.map(x => x[0]).join(', '), J = o.ja.map(x => x.replace(/\.$/, ''));
  if (c.j === 'pk') return { bbm: B, isi: [o.t, 'Soalan:', ...o.so.map((x, i) => `${i + 1}. ${x}`), 'Jangkaan Jawapan:', ...J.map((x, i) => `${i + 1}. ${titik(cap(x))}`)], aktiviti: ak.map(titik), catatan: ['Strategi: Berpusatkan guru dan murid', `BBM: Slaid Canva, ${nama}`, 'Kecerdasan Pelbagai: ' + kp, 'KBAT: ' + kb] };
  return { bbm: B, isi: [o.t, `Soalan guru: (i) ${o.so[0]} (ii) ${o.so[1]}`, `Jangkaan jawapan: (i) ${J[0]} (ii) ${J[1]}`], aktiviti: ak, catatan: ['BBM: ' + nama, 'KP: ' + kp, 'KB: ' + kb] };
}
function aktiviti(f, P, minit) {
  const c = { ...ctx(f), minit }, o = AKT[P.akt].f(c), B = bahan(o, c, f);
  return { bbm: B, isi: o.isi, aktiviti: o.ak, catatan: ['BBM: ' + B.map(x => x[0]).join(', '), 'KB: ' + (o.kb || 'Memproses maklumat'), 'Kaedah: Pembelajaran Koperatif', 'KP: ' + (o.kp || 'Interpersonal, verbal linguistik'), 'Nilai Murni: ' + (o.nilai || 'Kerjasama, kerajinan')] };
}
function penutup(f, P) {
  const c = ctx(f), o = SI[P.si].f(c);
  return { tiket: tiket(c), aktiviti: [...(o.tutup ? [o.tutup] : []), 'Murid dan guru merumuskan isi pelajaran berpandukan kriteria kejayaan', `Tiket keluar: setiap murid menjawab "${tiket(c)}"`, 'Murid menandakan tahap kefahaman: hijau (faham), kuning (kurang pasti) atau merah (perlu bantuan)', 'Guru mengumpulkan tiket untuk mengenal pasti murid yang perlu dibimbing pada kelas seterusnya'] };
}
/* bahan Kit BBM yang sepadan dengan teknik yang dipilih */
function kit(f, P) {
  const c = ctx(f), o = SI[P.si].f(c), a = P.akt ? AKT[P.akt].f(c) : null;
  const l = a ? a.pd : KC.pk.kadL2(f); if (l.per === 1) l.per = TUGAS4;
  return { ...(o.pd || {}), ...l, ...(c.j === 'pk' ? {} : { tk: tiket(c) }), siN: o.t, aktN: c.j === 'pk' ? KC.pk.aktiviti(f) : P.aktN };
}
/* teknik seterusnya untuk butang "Set induksi lain" dan "Aktiviti lain" */
function seterusnya(f, apa, kini) { const c = ctx(f), L = apa === 'si' ? semuaSI(c) : semuaAkt(c), T = apa === 'si' ? SI : AKT; return T[L[(L.indexOf(kini) + 1) % L.length]].n; }
const namaSI = f => { try { return [AUTO, ...semuaSI(ctx(f)).map(k => SI[k].n)]; } catch { return [AUTO]; } };
const namaAkt = f => { try { return [AUTO, ...semuaAkt(ctx(f)).map(k => AKT[k].n)]; } catch { return [AUTO]; } };
/* arahan untuk penjanaan dengan Claude */
function arah(f, P) {
  const s = setInduksi(f, P), a = P.akt ? aktiviti(f, P, 15) : null;
  return `- Set induksi ringkas, mengejutkan dan terus berkait dengan objektif. Guna teknik ini dan kekalkan nama BBMnya supaya sepadan dengan Kit BBM: "${SI[P.si].n}".
  isi: ${JSON.stringify(s.isi)}
  aktiviti: ${JSON.stringify(s.aktiviti)}
  catatan: ${JSON.stringify(s.catatan)}
- Langkah 1 mengikut urutan "saya buat, kita buat, kamu buat": guru menunjukkan satu contoh sambil menerangkan sebabnya, murid mencuba bersama-sama guru, kemudian murid mencuba sendiri. Akhiri dengan semakan kefahaman semua murid serentak (papan putih mini atau ibu jari).
${a ? `- Langkah 2 menggunakan "${P.aktN}" dengan peranan setiap ahli, had masa dan hasil yang jelas. Rangka: ${JSON.stringify(a.aktiviti)}; BBM: ${a.bbm.map(x => x[0]).join(', ')}.\n` : ''}- Penutup menyemak semula kriteria kejayaan dan menggunakan tiket keluar: "${tiket(ctx(f))}".`;
}
KC.pdpc = { AUTO, pilih, setInduksi, aktiviti, penutup, kit, seterusnya, namaSI, namaAkt, arah, tiket: f => tiket(ctx(f)), nama: P => [SI[P.si].n, P.aktN], KLU, RABA, MITOS, SI, AKT, ctx };
}

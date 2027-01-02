/* Kota Cikgu — Praktikum: reads a "buku pengurusan sekolah" (PDF or photos) on this device and works out which page belongs where.
   Text pages are read directly; scanned pages go through OCR. Nothing is uploaded. */
{
const LIB = new URL('js/lib/', document.baseURI).href;
const skrip = {}, muat = f => skrip[f] || (skrip[f] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB + f; s.onload = ok; s.onerror = () => { delete skrip[f]; no(new Error('skrip ' + f)); }; document.head.appendChild(s); }));
async function pdfjs() { await muat('pdf.min.js'); const L = window.pdfjsLib; L.GlobalWorkerOptions.workerSrc = LIB + 'pdf.worker.min.js'; return L; }

/* ---------- where a heading belongs ---------- */
/* k: file item, g: group shown to the teacher, on: ticked by default, t: pages may continue, no: heading must not contain */
const GOL = [
  { g: 'isi', re: /^(isi )?kandungan\b|^senarai kandungan/ },
  { g: 'peta', k: 'B01', on: 1, cap: 'Peta lokasi', re: /\bpeta\b(?! minda)|lokasi sekolah|peta (ke )?sekolah/ },
  { g: 'pelan', k: 'B01', on: 1, cap: 'Pelan sekolah', re: /\bpelan (induk |lantai |lokasi |aras |bangunan |kawasan |tapak |susun ?atur |kedudukan )*(sekolah|bangunan|lantai|kawasan|lokasi|blok|aras|tapak)|susun ?atur sekolah|plan sekolah/, no: /strategik|tindakan|operasi|kebakaran|pembangunan|taktikal/ },
  { g: 'pelanX', k: 'B01', cap: 'Pelan keselamatan', re: /pelan (kebakaran|keselamatan|kecemasan|tindakan kecemasan)/ },
  { g: 'takwimKoku', k: 'E01', on: 1, t: 1, re: /(takwim|kalend[ae]r).{0,45}(ko-?kurikulum|ko-? ?akademik|unit beruniform|perjumpaan|sukan|kejohanan)|(tarikh|jadual|rancangan).{0,25}ko-?kurikulum|^tarikh ?- ?tarikh aktiviti ko/, no: /jawatankuasa|carta|guru penasihat|agihan waktu/ },
  { g: 'takwimUnit', k: 'B04', t: 1, re: /(takwim|kalend[ae]r).{0,30}(hem\b|hal ehwal|kurikulum|panitia|peperiksaan|pentaksiran|mssd|bimbingan)|aktiviti.{0,12}hal ehwal murid/ },
  { g: 'takwim', k: 'B04', on: 1, t: 1, re: /\btakwim\b|^(januari|februari|mac|april|mei|jun|julai|ogos|september|oktober|november|disember)( 20\d\d)?( minggu| hari| tarikh| isnin| ahad|$)|kalend[ae]r|cuti (umum|perayaan|persekolahan|sekolah|am\b|penggal)|hari kelepasan|penggal persekolahan (bagi|sesi|tahun|\d)|cuti dan hari/, no: /jawatankuasa|bertugas|tugasan/ },
  { g: 'guruLain', re: /guru (kelas|bertugas|penasihat|besar|ganti|tingkatan|pelatih)|bertugas|tugasan guru|penilai|pencerapan|pemantau|guru teknikal|guru rumah|pegawai yang (di)?nilai|semakan/ },
  { g: 'staf', k: 'B05', on: 1, t: 1, re: /senarai (nama )?(semua )?(guru|staf|kakitangan|warga|tenaga|anggota kumpulan|akp|pegawai|pekerja)|(guru|staf) (dan|&) (staf|kakitangan|akp)|nama (guru|staf) (dan|&|sk|smk|sekolah)|(direktori|maklumat|data) (guru|staf)|staf sokongan|guru akademik dan/, no: /jawatankuasa|penyelaras|analisis/ },
  { g: 'staf2', k: 'B05', t: 1, re: /analisis guru|guru mengikut opsyen/ },
  { g: 'carta', k: 'B02', on: 1, re: /carta (organisasi|pengurusan|fungsi|induk|pentadbir)|organisasi (pengurusan|pentadbiran|sekolah)/, no: /kurikulum|hal ehwal|\bhem\b|carta fungsi|bidang tugas|panitia|pra ?sekolah|ppki|pss|koperasi/ },
  { g: 'cartaUnit', k: 'B02', re: /carta/, no: /carta fungsi|carta alir|gantt|pemarkahan/ },
  { g: 'jkInduk', k: 'B02', t: 1, re: /(jawatan ?kuasa|jkk?|majlis|ahli)( induk)?( pengurusan)?( dan| \/| &)? ?(induk|pentadbiran|pengurusan (sekolah|dan pentadbiran|pentadbiran|tertinggi|utama))|senarai jawatan ?kuasa|pentadbir sekolah/, no: /kurikulum|hal ehwal|\bhem\b|kantin|aset|kewangan|sukan|beruniform|kelab|disiplin/ },
  { g: 'peraturan', k: 'B06', on: 1, t: 1, re: /(peraturan|undang-? ?undang|tatatertib|disiplin|etika|larangan|sahsiah)( -? ?(peraturan|am|umum|dan|disiplin|tatatertib))* ?(am |umum )?(sekolah|murid|pelajar|kelas|pakaian|asrama|di sekolah)|^(peraturan|disiplin|etika pakaian|pakaian (seragam|murid|sekolah))\b|waktu (persekolahan|belajar|operasi sekolah)|ketetapan asas (pentadbiran|hal ehwal)|dasar pelaksanaan unit hem|prosedur (kehadiran|surat amaran)/, no: /jawatan ?kuasa|lembaga|jabatan|bidang tugas|etika kerja|pekeliling|carta|unit disiplin|setiausaha/ },
  { g: 'jk', re: /jawatan ?kuasa|\bj\/?kuasa\b|\bajk\b|^ahli |majlis|lembaga|penyelaras|bidang ?tugas|senarai tugas|panitia|badan (kebajikan|muafakat)|\bpibg\b/ },
  { g: 'profil', k: 'B03', re: /(profil|sejarah|latar belakang|maklumat|lencana|logo|lagu|moto|piagam|matlamat|objektif|hala tuju|visi|misi|cogan kata|bendera)( (am|asas|dan|&|,|maksud|lambang|visi|misi|moto|pelanggan|logo))* ?(sekolah|sk\b|smk\b|kpm|pelanggan)|^(visi|misi|moto|piagam pelanggan|lencana|lagu sekolah|sejarah)\b|visi.{0,8}misi/, no: /jawatan ?kuasa|hal ehwal|carta/ },
  { g: 'lain', re: /falsafah|rukun negara|ikrar|ucapan|kata ?-? ?alu|amanat|kata aluan|surat|penurunan kuasa|analisis|swot|sasaran|program|prosedur|pekeliling|dasar|ketetapan|pengurusan|pengoperasian|bibliografi|singkatan|lampiran|borang|pelan |laporan|carta alir|rancangan|senarai|jadual|kejohanan|tov|pentaksiran|perhimpunan|kumpulan guru/ }
];
const BLN = 'januari|februari|mac|april|mei|jun|julai|ogos|september|oktober|november|disember';
/* table headings and month names carry on from the page before */
const SAMB = new RegExp(`^(bil\\.?|nama|tarikh|minggu|hari|bulan|ming|no\\.?|jwtn|perkara|aktiviti|unit|jumlah|ahad|isnin|selasa|rabu|khamis|jumaat|sabtu|${BLN}|jan|feb|apr|jul|og|sep|okt|nov|dis|catatan|\\d|\\(|[ivx]+\\.|[a-z]\\)|•|▪|➢|-)\\b|^[\\d(•▪➢✓-]`);
const kem = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/\u200c|\u00ad/g, '').replace(/ehwa\b/g, 'ehwal').replace(/jawatan kuasa/g, 'jawatankuasa').replace(/\bko-kurikulum/g, 'kokurikulum').replace(/\s+/g, ' ').trim();
/* strip "1.3.5 ", "K ", "BAB 2 :", "3.11 " before a heading */
const buangNo = s => s.replace(/^(bab|bahagian|lampiran|unit)\s+[\divxa-z]{1,4}\s*[:.\-–]?\s*/i, '').replace(/^\d+(\.\d+)*[.)]?\s+(?=\D)/, '').replace(/^[A-Z]{1,2}[.)]?\s+(?=[A-Z]{3})/, '').trim();

/* text that repeats at the same height on many pages is a running header or footer */
function ulangan(P) {
  const n = {}; P.forEach(p => new Set((p.L || []).filter(l => l.y < .13 || l.y > .9).map(l => kem(l.s).replace(/\d+$/, '').trim())).forEach(k => { if (k) n[k] = (n[k] || 0) + 1; }));
  const min = Math.max(4, P.length * .12); return new Set(Object.keys(n).filter(k => n[k] >= min && !/carta|takwim|senarai|peraturan|pelan|kalend/.test(k)));
}
function tajuk(p, U) { // heading candidates of a page, best first
  const L = (p.L || []).filter(l => { const k = kem(l.s); return k.length > 2 && !/^[\divxlc]+$/.test(k) && !U.has(k.replace(/\d+$/, '').trim()); });
  if (!L.length) return { H: [], L };
  const zs = L.map(l => l.z).sort((a, b) => a - b), md = zs[zs.length >> 1] || 10, mx = Math.max(...zs), H = [];
  L.forEach((l, i) => {
    if (l.y > .62 && l.z < md * 1.3) return; const s = buangNo(l.s), a = s.replace(/[^A-Za-zÀ-ÿ]/g, ''), up = a && a.replace(/[^A-Z]/g, '').length / a.length > .8;
    if (s.length > 110 || a.length < 3 || (!up && s.length > 72)) return; let w = (i < 2 ? 3 : i < 5 ? 2 : i < 9 ? 1 : 0) + (up ? 1.2 : 0) + (l.z > md * 1.18 ? 1.6 : 0) + (l.z >= mx * .98 && mx > md * 1.1 ? 1 : 0) + (/^\d+(\.\d+)+\s/.test(l.s) ? 1.4 : 0);
    if (!up && l.z <= md * 1.05 && !/^\d+(\.\d+)+\s/.test(l.s)) w -= i < 2 && s.length < 60 && s.split(' ').filter(q => /^[A-Z&/(\d]/.test(q)).length >= s.split(' ').length * .7 ? .8 : 1.6; H.push({ s, k: kem(s), w, i, up, y: l.y });
    /* headings broken over two lines */
    const nx = L[i + 1]; if (nx && Math.abs(nx.z - l.z) < l.z * .25 && s.length < 60) H.push({ s: s + ' ' + nx.s, k: kem(s + ' ' + nx.s), w: w - .25, i, up, y: l.y });
  });
  return { H: H.sort((a, b) => b.w - a.w), L };
}
function klas(P) {
  const U = ulangan(P); let lalu = null, jauh = 0;
  P.forEach((p, n) => {
    const { H, L } = tajuk(p, U), teks = L.map(l => kem(l.s)).join(' '); p.sek = null; p.tj = ''; p.smb = 0;
    if (!L.length) { /* picture page: keep the run only if the page before was a long calendar */ p.sek = null; p.kosong = 1; if (lalu && lalu.t && p.gagal && jauh < 3) { p.sek = lalu; p.smb = 1; jauh++; } return; }
    const isi = L.filter(l => /\s\.{0,}\s?([\divxl]{1,4}(\s?[-–]\s?\d{1,3})?)$/.test(l.s) && l.s.length > 8).length;
    if (n < 15 && (/kandungan/.test(teks.slice(0, 400)) || H.some(h => GOL[0].re.test(h.k))) && isi >= 5) { p.sek = GOL[0]; p.tj = 'Isi kandungan'; lalu = null; return; }
    let best = null;
    for (const h of H) { if (h.w < 1.8) break; if (best && h.w < best.w - .9) break; const q = GOL.findIndex((g, i) => i && g.re.test(h.k) && !(g.no && g.no.test(h.k))); if (q > 0) { const s = h.w + (GOL[q].k ? .6 : 0) + (GOL[q].g === 'lain' ? -1 : 0); if (!best || s > best.s) best = { s, w: h.w, g: GOL[q], h }; } }
    const f = L[0], awal = kem(buangNo(f.s)), sam = SAMB.test(kem(f.s)) || SAMB.test(awal);
    /* chapter divider: a few words only */
    if (teks.length < 90 && best && !['peta', 'pelan', 'carta', 'cartaUnit', 'takwim', 'pelanX'].includes(best.g.g)) { if (!p.gambar) best = null; }
    /* same letterhead as the page before: still the same calendar or list */
    const sb = P[n - 1], serupa = lalu && lalu.t && p.ocr && sb && sb.L && sb.L[0] && kem(sb.L[0].s).slice(0, 18) === kem(L[0].s).slice(0, 18) && kem(L[0].s).length > 11;
    if (serupa && (!best || (best.g !== lalu && best.h.i > 0 && !best.g.k))) best = null, p.smb = 1;
    if (p.smb) { p.sek = lalu; jauh++; return; }
    if (best && !(sam && lalu && lalu.t && best.h.i > (new RegExp('^(' + BLN + ')\\b').test(awal) ? 0 : 2) && best.g !== lalu)) { p.sek = best.g; p.tj = best.h.s; lalu = best.g; jauh = 0; return; }
    if (lalu && lalu.t && (sam || !H.some(h => h.w > 4.2 && h.i < 3)) && jauh < 30 && (teks.length > 180 || p.gambar)) { p.sek = lalu; p.smb = 1; jauh++; return; }
    lalu = null; jauh = 0;
  });
  /* sideways scans inside a run */
  P.forEach((p, n) => { if (!p.ocr || (p.sek && p.sek.k)) return; let a = n - 1, b = n + 1; while (a >= 0 && !(P[a].sek && P[a].sek.k) && n - a < 4) a--; while (b < P.length && !(P[b].sek && P[b].sek.k) && b - n < 4) b++; const A = P[a], B = P[b]; if (A && B && A.sek && B.sek && A.sek === B.sek && A.sek.t && (p.gagal || p.rot === A.rot)) { p.sek = A.sek; p.smb = 1; } });
  /* one calendar is enough when the book has both an overview and a long monthly one: keep both, but cap */
  const pilih = {}; P.forEach(p => { const g = p.sek; if (!g || !g.k) return; const c = pilih[g.g] = (pilih[g.g] || 0) + 1; p.pilih = !!g.on && c <= ({ carta: 2, peta: 2, pelan: 3, staf: 12, peraturan: 12, takwim: 30, takwimKoku: 6 }[g.g] || 20); });
  return P;
}
/* school name, address, headmaster */
function maklumat(P) {
  const nm = {}, al = {}; let gb = '', visi = '', misi = '';
  const T = s => s.toLowerCase().replace(/(^|[\s(\/'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Bin|Binti|Bt|Bte|A\/l|A\/p|Dan)\b/gi, m => m.toLowerCase());
  P.forEach((p, n) => (p.L || []).forEach((l, i) => {
    const s = l.s.replace(/\s+/g, ' ').trim(); let m = s.match(/\b(SEKOLAH (?:JENIS )?(?:KEBANGSAAN|MENENGAH KEBANGSAAN|RENDAH AGAMA|MENENGAH)(?: \((?:C|T|ASLI|AGAMA)\))?(?: (?:[A-Z][A-Z0-9'’.\/@()-]*|\(?\d{1,2}\)?(?![\d\/,]))){1,6})/i);
    if (m) { let v = m[1].replace(/[,.;:(]+$/, '').replace(/\s+(sesi|tahun|jalan|kg|kampung|telah|ini|adalah|ialah|yang|dan|untuk|akan|dengan|di|pada|kod|no|nama|buku|sebagai|telefon|gred|mula|berkenaan|\d{5}|\d{4})\b.*$/i, '').trim(); if (v.split(' ').length > 2) { const k = v.toUpperCase().replace(/’/g, "'"); nm[k] = (nm[k] || 0) + 1 + (n < 3 ? 2 : 0) + (/^[A-Z\s\d'().-]+$/.test(v) ? .5 : 0); } }
    m = s.match(/^(.*?)\b(\d{5})\b[\s,]*([A-Za-z][A-Za-z .,]{2,40})/); if (m && n < 20 && !/tarikh|rm|\d{6}/i.test(s)) { const up = (p.L[i - 1] || {}).s || '', d = m[1].trim(), jln = /jalan|jln|kampung|kg\.?|lorong|taman|felda|batu|peti|bandar|mukim|simpang/i; let v = s; if (!jln.test(d) && jln.test(up) && up.length < 70) v = up.trim().replace(/,$/, '') + ', ' + s; v = v.replace(/^.*?(alamat\s*:?\s*)/i, '').replace(/[\s,.]*(\btel|no\.? ?tel|telefon|e-?ma?[ie]l|faks|\S+@).*$/i, '').replace(/^sekolah [^,]+,\s*/i, '').trim(); if (v.length < 120) al[v] = (al[v] || 0) + (jln.test(v) ? 3 : 1) + (n < 4 ? 1 : 0); }
    if (!gb && (m = s.match(/(?:guru besar|pengetua)\s*[:\-–]\s*((?:tn\.?|tuan|puan|pn\.?|en\.?|encik|cik|dr\.?|hj\.?|haji|hjh)?\.? ?[A-Z][A-Za-z'’@.\/ ]{6,60})$/i)) && !/penolong|sekolah|bil|nama/i.test(m[1])) gb = m[1].trim();
  }));
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  /* the longest name that most of the mentions share */
  const nama = () => { const pf = {}; for (const [k, c] of Object.entries(nm)) { const w = k.split(' '); for (let i = 3; i <= w.length; i++) { const q = w.slice(0, i).join(' '); pf[q] = (pf[q] || 0) + c; } } const a = Object.entries(pf).sort((a, b) => b[1] - a[1])[0]; if (!a) return ''; let b = a; for (;;) { const n = Object.entries(pf).filter(([k]) => k.startsWith(b[0] + ' ') && k.split(' ').length === b[0].split(' ').length + 1).sort((x, y) => y[1] - x[1])[0]; if (!n || n[1] < a[1] * .45) return b[0]; b = n; } };
  const L = P.flatMap(p => (p.L || []).map(l => l.s)), sk = nama(), rg = sk.replace(/^SEKOLAH JENIS KEBANGSAAN/, 'SJK').replace(/^SEKOLAH MENENGAH KEBANGSAAN/, 'SMK').replace(/^SEKOLAH KEBANGSAAN/, 'SK').replace(/^SEKOLAH MENENGAH/, 'SM').replace(/^SEKOLAH RENDAH AGAMA/, 'SRA').split(' ');
  return { sekolah: sk ? T(sk) : '', ringkas: sk ? [rg[0], T(rg.slice(1).join(' '))].join(' ') : '', alamat: top(al) ? T(top(al)).replace(/\s*,\s*/g, ', ') : '', gb: gb ? T(gb) : '' };
}

/* ---------- reading ---------- */
function baris(tc, vp) { // pdf text items → lines {s, z, y, x, w, I:[{s,x,y,w,h}]}
  const M = vp.transform, I = []; for (const t of tc.items) { if (!t.str || !t.str.trim()) continue; const a = M[0] * t.transform[4] + M[2] * t.transform[5] + M[4], b = M[1] * t.transform[4] + M[3] * t.transform[5] + M[5], h = Math.hypot(t.transform[2], t.transform[3]) || t.height || 10; I.push({ s: t.str, x: a / vp.width, y: b / vp.height, w: t.width / vp.width, h: h / vp.height, z: h }); }
  I.sort((a, b) => a.y - b.y || a.x - b.x); const L = [];
  for (const t of I) { const l = L.find((q, i) => i >= L.length - 6 && Math.abs(q.y - t.y) < Math.min(q.h, t.h) * .55); if (l) { l.I.push(t); l.z = Math.max(l.z, t.z); } else L.push({ y: t.y, h: t.h, z: t.z, I: [t] }); }
  return L.map(l => { l.I.sort((a, b) => a.x - b.x); let s = '', e = null; l.M = []; for (const t of l.I) { if (e != null && (t.x - e > t.h * .18 || /\s$/.test(s) === false && t.x - e > .004)) s += ' '; l.M.push([s.length, t]); s += t.str || t.s; e = t.x + t.w; } return { s: s.replace(/\s+/g, ' ').trim(), r: s, M: l.M, y: l.y, x: l.I[0].x, z: l.z }; }).filter(l => l.s);
}
const KP = /\d{6}\s?[-–]?\s?\d{2}\s?[-–]?\s?\d{4}(?!\d)/g, HP = /(?<!\d)(?:\+?6)?01\d\s?[-–]?\s?\d{3,4}\s?\d{3,4}(?!\d)/g;
/* boxes (0–1) that cover identity card and mobile numbers */
function rahsia(L) {
  const B = []; for (const l of L) for (const re of [KP, HP]) for (const m of l.r.matchAll(re)) { const a = m.index, b = a + m[0].length; for (const [o, t] of l.M) { const e = o + t.s.length; if (e <= a || o >= b) continue; const p = Math.max(0, a - o) / t.s.length, q = Math.min(t.s.length, b - o) / t.s.length; B.push([t.x + t.w * p - .002, t.y - t.h * 1.02, t.w * (q - p) + .004, t.h * 1.32]); } }
  return B;
}
let ocrP = null, ocrN = 0;
async function ocrMula() {
  return ocrP || (ocrP = (async () => {
    await muat('tesseract.min.js'); const r = await fetch(LIB + 'ocr-msa.json'); if (!r.ok) throw new Error('ocr'); const d = await r.json(), data = Uint8Array.from(atob(d.gz), c => c.charCodeAt(0));
    const n = (navigator.hardwareConcurrency || 2) >= 4 && innerWidth > 700 ? 2 : 1, W = await Promise.all(Array.from({ length: n }, () => window.Tesseract.createWorker([{ code: 'msa', data: data.slice() }], 1, { workerPath: LIB + 'ocr-worker.min.js', corePath: LIB + 'ocr-core.wasm.js', cacheMethod: 'none', errorHandler: () => { } })));
    return W;
  })().catch(e => { ocrP = null; throw e; }));
}
const ocrTamat = async () => { const p = ocrP; ocrP = null; if (p) try { (await p).forEach(w => w.terminate()); } catch { } };
function putar(c, r, top = 1) { const o = document.createElement('canvas'), sw = r % 180, w = sw ? c.height : c.width, h = sw ? c.width : c.height; o.width = w; o.height = Math.round(h * top); const g = o.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); if (r === 90) { g.translate(w, 0); g.rotate(Math.PI / 2); } else if (r === 270) { g.translate(0, h); g.rotate(-Math.PI / 2); } else if (r === 180) { g.translate(w, h); g.rotate(Math.PI); } g.drawImage(c, 0, 0); return o; }
const barisOcr = (d, W, H) => (d.lines || []).filter(l => l.confidence > 35 && l.text.replace(/[^A-Za-z]/g, '').length > 2).map(l => { const s = l.text.trim(); let r = ''; const M = (l.words || []).map(w => { if (r) r += ' '; const o = r.length; r += w.text; return [o, { s: w.text, x: w.bbox.x0 / W, y: w.bbox.y1 / H, w: (w.bbox.x1 - w.bbox.x0) / W, h: (w.bbox.y1 - w.bbox.y0) / H }]; }); return { s: s.replace(/\s+/g, ' '), r, M, y: l.bbox.y0 / H, x: l.bbox.x0 / W, z: (l.bbox.y1 - l.bbox.y0) * 842 / H, c: l.confidence }; });
async function ocrHalaman(w, c) { // heading strip first; sideways pages are turned
  let best = null; for (const r of [0, 90, 270]) { const top = .5, k = putar(c, r, top), { data } = await w.recognize(k), L = barisOcr(data, k.width, k.height / top), ok = L.filter(l => l.c > 62 && /[A-Za-z]{4,}/.test(l.s)), sk = ok.reduce((a, l) => a + l.s.replace(/[^A-Za-z]/g, '').length * l.c / 100, 0); if (!best || sk > best.sk * 1.3) best = { sk, L, r }; if (sk > 90) break; }
  if (best.sk > 30) return best;
  /* drawings and charts: look for a heading anywhere on the page, in each direction */
  for (const r of [0, 90, 270]) { const k = putar(c, r), { data } = await w.recognize(k), L = barisOcr(data, k.width, k.height).filter(l => l.c > 45), q = L.find(l => { const h = kem(buangNo(l.s)); return h.length < 70 && GOL.slice(1, 11).some(g => ['peta', 'pelan', 'carta', 'takwim', 'staf', 'peraturan'].includes(g.g) && g.re.test(h) && !(g.no && g.no.test(h))); }); if (q) return { L: [{ ...q, y: .02, z: 30 }, ...L.filter(l => l !== q)], r, sk: 50 }; }
  return best.sk > 12 ? best : { L: [], r: 0, sk: best.sk };
}
/* files → pages. prog({tahap, n, jum}); batal() → true stops the OCR and keeps what was read */
async function baca(files, prog = () => { }, batal = () => false) {
  const P = [], tutup = [];
  for (const f of files) {
    if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
      const J = await pdfjs(), doc = await J.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; tutup.push(doc);
      for (let i = 1; i <= doc.numPages; i++) { if (i % 3 === 1) prog({ tahap: 'baca', n: i, jum: doc.numPages }); const pg = await doc.getPage(i), vp = pg.getViewport({ scale: 1 }); let L = []; try { L = baris(await pg.getTextContent(), vp); } catch { } P.push({ i: P.length, doc, n: i, w: vp.width, h: vp.height, L, rot: 0 }); pg.cleanup(); if (batal()) break; }
    } else { const u = URL.createObjectURL(f), im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('gambar')); im.src = u; }); P.push({ i: P.length, im, n: P.length + 1, w: im.naturalWidth, h: im.naturalHeight, L: [], rot: 0 }); }
  }
  const U = ulangan(P), perlu = P.filter(p => p.L.filter(l => !U.has(kem(l.s).replace(/\d+$/, '').trim())).map(l => l.s).join('').replace(/[^A-Za-z]/g, '').length < 12); perlu.forEach(p => { p.gambar = 1; });
  if (perlu.length && !batal()) {
    try {
      prog({ tahap: 'mulaocr', n: 0, jum: perlu.length }); const W = await ocrMula(); let q = 0, siap = 0;
      await Promise.all(W.map(async w => { while (q < perlu.length && !batal()) { const p = perlu[q++]; try { const c = await lukisHal(p, 1240, 0), o = await ocrHalaman(w, c); p.L = o.L; p.rot = o.r; p.ocr = 1; if (!o.L.length) p.gagal = 1; c.width = 0; } catch (e) { p.gagal = 1; } prog({ tahap: 'ocr', n: ++siap, jum: perlu.length }); } }));
    } catch (e) { console.error(e); P.ocrGagal = 1; }
  }
  klas(P); P.info = maklumat(P); P.tutup = () => { tutup.forEach(d => d.destroy()); P.forEach(p => { if (p.im) URL.revokeObjectURL(p.im.src); }); ocrTamat(); };
  return P;
}
/* one page → canvas whose long side is max px */
async function lukisHal(p, max, rot = p.rot) {
  const c = document.createElement('canvas'), k = max / Math.max(p.w, p.h); c.width = Math.round(p.w * k); c.height = Math.round(p.h * k); const g = c.getContext('2d', { willReadFrequently: false }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  if (p.im) g.drawImage(p.im, 0, 0, c.width, c.height); else { const pg = await p.doc.getPage(p.n); await pg.render({ canvasContext: g, viewport: pg.getViewport({ scale: k }), background: '#fff' }).promise; pg.cleanup(); }
  return rot ? putar(c, rot) : c;
}
/* trims white margins; returns a canvas */
function pangkas(c) {
  const w = 260, h = Math.round(c.height * w / c.width), t = document.createElement('canvas'); t.width = w; t.height = h; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i] < 232 || d[i + 1] < 232 || d[i + 2] < 232) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  if (x1 - x0 < 20 || y1 - y0 < 20) return c; const s = c.width / w, m = 3; x0 = Math.max(0, x0 - m) * s; y0 = Math.max(0, y0 - m) * s; x1 = Math.min(w, x1 + m + 1) * s; y1 = Math.min(h, y1 + m + 1) * s; if ((x1 - x0) * (y1 - y0) > c.width * c.height * .94) return c;
  const o = document.createElement('canvas'); o.width = Math.round(x1 - x0); o.height = Math.round(y1 - y0); o.getContext('2d').drawImage(c, -x0, -y0); return o;
}
/* final picture for the file: private numbers covered, margins trimmed, landscape turned to fill the sheet */
async function siapkan(p, { tutup = true, max = 1700 } = {}) {
  let c = await lukisHal(p, max), kotak = 0;
  if (tutup) { let L = p.L; if (p.ocr && p.sek && p.sek.k === 'B05') { try { const [w] = await ocrMula(); const { data } = await w.recognize(c); L = barisOcr(data, c.width, c.height); } catch { } } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#d9dbe0'; for (const [x, y, w, h] of rahsia(L)) { g.fillRect(x * c.width, y * c.height, w * c.width, h * c.height); kotak++; } }
  c = pangkas(c); if (c.width > c.height * 1.18) c = putar(c, 270); return { c, kotak };
}
KC.buku2 = { ocrMula, ocrTamat, baca, klas, maklumat, lukisHal, siapkan, pangkas, putar, rahsia, GOL, pdfjs, muat };
}

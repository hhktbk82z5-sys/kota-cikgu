/* Kota Cikgu — Rekod PBD: reads a class list (PDF or photo) on this device and returns the pupils' names, class by class.
   Nothing is uploaded. Identity card numbers, birth dates and the rest of the list are never kept. */
{
const B2 = () => KC.buku2;
const KEP = /^(name|nama)\b(?!.*(guru|sekolah|kelas|ibu|bapa|penjaga|waris|fail|kokurikulum|:))/i;
const KAKI = /^(jumlah|bilangan|(lelaki|perempuan)\s*[:=\d]|disediakan|disemak|disahkan|tandatangan|tarikh|guru|nota\b|catatan|muka ?surat|page\b|dicetak|cetakan|laporan|sekolah|kelas\b|sesi\b|tahun \d|total|dijana|generated|enrolmen|ringkasan|keturunan|agama\b.*\d)/i;
const BUKAN = /^(nama|name|bil|no|murid|pelajar|jantina|kaum|agama|catatan|penuh|pengenalan|kad|lelaki|perempuan|melayu|cina|india|islam|buddha|hindu|kristian|warganegara)$/i;
const SAMB = /^(BIN|BINTI|BT|BTE|B\.|BTE?\.|A\/L|A\/P|ANAK)\b/;
const huruf = s => s.replace(/[^\p{L}]/gu, '').length;

/* one name as it should be stored: capitals, no numbering, no identity card, no gender or race column */
function bersih(t) {
  let s = String(t ?? '').normalize('NFC').toUpperCase().replace(/[’‘`´]/g, "'").replace(/^\s*[\[(|]?\s*\d{1,3}\s*[.):\]|]?\s+(?=\p{L})/u, '');
  s = s.replace(/\d{6}\s?[-–]?\s?\d{2}\s?[-–]?\s?\d{4}.*$/, '').replace(/\d[\d\s\/.:–-]*/g, ' ').replace(/[^\p{L}\s'\/.@()\-]/gu, ' ').replace(/\bA\s*\/\s*([LP])\b/g, 'A/$1').replace(/\s+/g, ' ');
  s = s.replace(/^[\s.\-\/)(']+|[\s\-\/(']+$/g, '');
  for (let p; p !== s;) { p = s; s = s.replace(/\s+(LELAKI|PEREMPUAN|WARGANEGARA|BUMIPUTERA)$/, ''); }
  return s.replace(/\(\s*\)/g, '').trim();
}
const nama = s => huruf(s) >= 3 && !KAKI.test(s) && !s.split(' ').every(w => BUKAN.test(w));

/* ---------- pieces of text with positions (any unit, same on both axes) ---------- */
function pecah(s, x, y, w, h) { // "1    ALI BIN ABU     L" drawn as one string
  const P = s.split(/(\s{3,})/), out = []; if (P.length < 2) return [{ s: s.trim(), x, y, w, h }]; let o = 0;
  for (const p of P) { if (p.trim()) out.push({ s: p.trim(), x: x + w * o / s.length, y, w: w * p.length / s.length, h }); o += p.length; } return out;
}
async function dariPdf(pg) {
  const vp = pg.getViewport({ scale: 1 }), M = vp.transform, I = [], tc = await pg.getTextContent();
  for (const t of tc.items) { if (!t.str || !t.str.trim()) continue; const a = t.transform, h = Math.hypot(a[2], a[3]) || t.height || 10; I.push(...pecah(t.str, M[0] * a[4] + M[2] * a[5] + M[4], M[1] * a[4] + M[3] * a[5] + M[5], t.width, h)); }
  return { I, w: vp.width, h: vp.height };
}
/* rub out the ruled lines of a table: letters touching them are misread. Dark = darker than its surroundings, so shadows do not matter */
function buangGaris(c) {
  const g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, I = g.getImageData(0, 0, W, H), d = I.data, n = W * H, v = new Uint8Array(n), S = new Float64Array((W + 1) * (H + 1)), gelap = new Uint8Array(n), R = 20;
  for (let i = 0; i < n; i++) v[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10;
  for (let y = 0; y < H; y++) { let r = 0; for (let x = 0; x < W; x++) { r += v[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + r; } }
  for (let y = 0; y < H; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1); for (let x = 0; x < W; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1), m = (S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]) / ((y1 - y0) * (x1 - x0)); const i = y * W + x; gelap[i] = v[i] < m * .86 ? 1 : 0; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = Math.min(255, v[i] / m * 262); } }
  const putih = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) { const i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; } }, min = Math.round(Math.max(W, H) / 36);
  for (let y = 0; y < H; y++) for (let x = 0, a = -1; x <= W; x++) { if (x < W && gelap[y * W + x]) { if (a < 0) a = x; } else if (a >= 0) { if (x - a >= min) for (let q = a; q < x; q++) { putih(q, y - 1); putih(q, y); putih(q, y + 1); } a = -1; } }
  for (let x = 0; x < W; x++) for (let y = 0, a = -1; y <= H; y++) { if (y < H && gelap[y * W + x]) { if (a < 0) a = y; } else if (a >= 0) { if (y - a >= min) for (let q = a; q < y; q++) { putih(x - 1, q); putih(x, q); putih(x + 1, q); } a = -1; } }
  g.putImageData(I, 0, 0); return c;
}
function condong(c, m) { const k = document.createElement('canvas'), g = k.getContext('2d'); k.width = c.width; k.height = c.height; g.fillStyle = '#fff'; g.fillRect(0, 0, k.width, k.height); g.translate(k.width / 2, k.height / 2); g.rotate(-Math.atan(m)); g.drawImage(c, -c.width / 2, -c.height / 2); return k; }
/* tilt of a photo: text lines and rules fall into the fewest rows at the right angle */
function senget(c) {
  const W = Math.min(900, c.width), H = Math.round(c.height * W / c.width), k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, P = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const v = (a, b) => d[((y + b) * W + x + a) * 4 + 1]; if (v(0, 0) < (v(0, -2) + v(0, 2)) / 2 * .86) P.push(x, y); }
  let m = 0, mx = 0; for (let a = -8; a <= 8; a += .2) { const t = Math.tan(a * Math.PI / 180), B = new Float64Array(H + 300); for (let i = 0; i < P.length; i += 2) { const q = Math.round(P[i + 1] - P[i] * t + 140); if (q >= 0) B[q]++; } let s = 0; for (const b of B) s += b * b; if (s > mx) { mx = s; m = t; } } return m;
}
const tengah = A => [...A].sort((a, b) => a - b)[A.length >> 1];
async function dariOcr(w, c) {
  let best = null;
  for (const r of [0, 90, 270]) {
    const asal = r ? B2().putar(c, r) : c, I = []; const mula = senget(asal); let k = condong(asal, mula), { data } = await w.recognize(buangGaris(k));
    const sudut = D => tengah((D.lines || []).filter(l => l.baseline && l.baseline.x1 - l.baseline.x0 > k.width * .12 && l.confidence > 50).map(l => (l.baseline.y1 - l.baseline.y0) / (l.baseline.x1 - l.baseline.x0))) || 0;
    const m0 = sudut(data); if (Math.abs(m0) > .006 && Math.abs(m0) < .3) { k = condong(asal, mula + m0); ({ data } = await w.recognize(buangGaris(k))); }
    (data.lines || []).forEach(l => (l.words || []).forEach(q => { const s = q.text.replace(/[|\[\]{}_~—]/g, '').trim(); if (q.confidence > 25 && /[\p{L}\d@]/u.test(s)) I.push({ s, x: q.bbox.x0, y: q.bbox.y1, w: q.bbox.x1 - q.bbox.x0, h: Math.max(8, q.bbox.y1 - q.bbox.y0), c: q.confidence }); }));
    const mr = sudut(data), th = tengah(I.map(t => t.h)) || 20; I.forEach(t => { t.y -= mr * t.x; if (t.h > th * 1.5 || t.h < th * .6) t.h = th; });
    const sk = I.reduce((a, t) => a + (t.c > 60 ? huruf(t.s) : 0), 0); if (!best || sk > best.sk * 1.3) best = { sk, I, w: k.width, h: k.height, ocr: 1, k, mr }; if (sk > 200) break;
  }
  await lajurNama(w, best, th0(best)); best.k = null; return best;
}
const th0 = H => tengah(H.I.map(t => t.h)) || 20;
/* second look: the name column on its own. Read across the whole table, names on two lines get mixed up with their neighbours */
async function lajurNama(w, H, th) {
  const K = kepala(baris(H)); if (!K) return; const y0 = Math.round(K.y + th * .5), tinggi = H.h - y0; if (tinggi < th * 3) return;
  try {
    await w.setParameters({ tessedit_pageseg_mode: '6' });
    for (const n of K.K) {
      const kanan = H.I.filter(t => t.y > y0 && t.x > n.x1 && t.x < n.b + th * 4 && /\d{4}|^(L|P|LELAKI|PEREMPUAN)$/.test(t.s)).map(t => t.x).sort((a, b) => a - b), kiri = H.I.filter(t => t.y > y0 && /^\d{1,3}[.)]?$/.test(t.s) && t.x + t.w < n.x && t.x + t.w > n.a - th * 2).map(t => t.x + t.w).sort((a, b) => a - b);
      const a = Math.round(Math.max(n.ki, kiri.length ? kiri[Math.floor(kiri.length * .9)] : 0) + th * .3), b = Math.round(Math.min(n.b, H.w, kanan.length ? kanan[Math.floor(kanan.length * .1)] : 1e9) - th * .4); if (b - a < th * 6) continue;
      const c = document.createElement('canvas'), pad = Math.round(th * 1.5); c.width = b - a + pad * 2; c.height = tinggi + pad * 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(H.k, a, y0, b - a, tinggi, pad, pad, b - a, tinggi);
      const { data } = await w.recognize(c), N = []; (data.lines || []).forEach(l => (l.words || []).forEach(q => { const s = q.text.replace(/[|\[\]{}_~—]/g, '').trim(); if (q.confidence > 25 && /[\p{L}@]/u.test(s)) N.push({ s, x: q.bbox.x0 - pad + a, y: l.bbox.y1 - pad + y0 - H.mr * (q.bbox.x0 - pad + a), w: q.bbox.x1 - q.bbox.x0, h: th, c: q.confidence }); })); c.width = 0;
      const L = H.I.filter(t => t.y > y0 && t.x + t.w / 2 > a && t.x + t.w / 2 < b), h = A => A.reduce((s, t) => s + huruf(t.s), 0); if (h(N) > h(L) * .7) { const S = new Set(L); H.I = H.I.filter(t => !S.has(t)).concat(N); }
    }
  } finally { await w.setParameters({ tessedit_pageseg_mode: '3' }); }
}
function baris(H) {
  const L = []; H.I.sort((a, b) => a.y - b.y || a.x - b.x);
  for (const t of H.I) { const l = L.findLast ? L.findLast(q => Math.abs(q.y - t.y) < Math.min(q.h, t.h) * .5) : [...L].reverse().find(q => Math.abs(q.y - t.y) < Math.min(q.h, t.h) * .5); if (l) l.I.push(t); else L.push({ y: t.y, h: t.h, I: [t] }); }
  const g = H.ocr ? 1.15 : .62;
  L.forEach(l => { l.I.sort((a, b) => a.x - b.x); l.S = sel(l.I, g); l.t = l.S.map(c => c.s).join('   '); }); return L;
}
/* neighbouring pieces → table cells */
function sel(I, g) {
  const S = []; for (const t of I) { const c = S[S.length - 1]; if (c && t.x - c.x1 <= t.h * g) { c.s += (t.x - c.x1 > t.h * .12 ? ' ' : '') + t.s; c.x1 = Math.max(c.x1, t.x + t.w); } else S.push({ s: t.s, x: t.x, x1: t.x + t.w }); }
  S.forEach(c => { c.m = (c.x + c.x1) / 2; }); return S;
}

/* ---------- which class is this page? ---------- */
const HENTI = /^(SESI|TAHUN|GURU|SEKOLAH|SK|SJKC?|SJKT|BAGI|DAN|JUMLAH|TARIKH|BILANGAN|BIL|MURID|PELAJAR|NAMA|KELAS|ALIRAN|PENGGAL|UNTUK|DI)$/;
function kelasDari(L) {
  for (const re of [/\b(?:kelas|class)\s*[:=\-–]?\s*(?:tahun\s*)?([1-6])(?!\d)\s*[-–:]?\s*((?:[\p{L}'’]+ ?){0,3})/iu, /\btahun\s*[:=\-–]?\s*([1-6])(?!\d)\s*[-–:]?\s*((?:[\p{L}'’]+ ?){1,3})/iu]) for (const l of L) {
    const m = l.t.match(re); if (!m) continue; const w = []; for (const q of m[2].trim().toUpperCase().split(' ')) { if (!q || HENTI.test(q)) break; w.push(q); }
    if (w.length) return { tahun: m[1], nama: m[1] + ' ' + w.join(' ') };
  }
  const t = L.map(l => l.t.match(/\b(?:kelas|tahun)\s*[:=\-–]?\s*([1-6])(?!\d)/i)).find(Boolean); return t ? { tahun: t[1], nama: '' } : null;
}

/* ---------- the table ---------- */
function kepala(L) {
  for (let i = 0; i < L.length; i++) {
    const N = L[i].S.filter(c => KEP.test(c.s) && c.s.length < 40); if (!N.length) continue;
    const h = L[i].h, D = L.filter(q => q === L[i] || (Math.abs(q.y - L[i].y) < h * 1.7 && !/:/.test(q.t))).flatMap(q => q.S); if (N.length === 1 && D.length === 1 && N[0].s.length > 12) continue;
    return { y: L[i].y, h, K: N.map(n => { const sb = L[i].S.filter(c => c.x1 <= n.x && c !== n), ki = sb.length ? sb : D.filter(c => c.x1 <= n.x && c !== n), ka = D.filter(c => c.x >= n.x1 && c !== n); return { a: ki.length ? Math.max(...ki.map(c => c.m)) : -1e9, b: ka.length ? Math.min(...ka.map(c => c.x)) : 1e9, x: n.x, x1: n.x1, ki: ki.length ? Math.max(...ki.map(c => c.x1)) : 0 }; }) };
  }
  return null;
}
/* the column of 1, 2, 3 … that stands left of the names */
function nombor(L, a, b, ocr) {
  const C = []; L.forEach(l => l.S.forEach(c => { const m = c.s.match(/^(\d{1,3})\s*[.):]?$/); if (m && c.m > a && c.m < b) C.push({ y: l.y, n: +m[1], x: c.m, h: l.h }); }));
  const G = []; C.sort((p, q) => p.x - q.x).forEach(c => { const g = G[G.length - 1]; if (g && c.x - g[g.length - 1].x < c.h * 1.2) g.push(c); else G.push([c]); }); G.forEach(g => g.sort((p, q) => p.y - q.y));
  /* no usable numbering (a scan often loses it): the identity card column marks the rows just as well */
  const nilai = A => A.reduce((s, q, i) => s + (i && q.n === A[i - 1].n + 1 ? 1 : 0), 0); const A = G.sort((p, q) => nilai(q) - nilai(p) || q.length - p.length)[0] || [], K = L.filter(l => /\d{6}\s?[-–]?\s?\d{2}\s?[-–]?\s?\d{4}/.test(l.t)).map(l => ({ y: l.y, n: 0 }));
  if (ocr) { // in a photo any one column may have gaps, so every column that marks a row helps
    const J = L.filter(l => l.S.some(c => /^(L|P|LELAKI|PEREMPUAN)$/.test(c.s))).map(l => ({ y: l.y, n: 0 })), h = L[0] ? L[0].h : 18, U = []; [...(nilai(A) >= (A.length - 1) * .5 ? A : []), ...K, ...J].forEach(q => { if (!U.some(u => Math.abs(u.y - q.y) < h * 1.1)) U.push(q); }); return U.sort((p, q) => p.y - q.y);
  }
  return K.length > A.length * 1.1 && K.length > 2 ? K : nilai(A) >= (A.length - 1) * .6 ? A : [];
}
/* F: pieces of names in one column; A: row numbers. Long names run over two or three lines, and the number may sit beside any of them */
function susun(F, A, h) {
  const R = []; if (A.length >= 2 && A.length >= F.length * .3) {
    const tol = h * .45, W = A.map(a => ({ n: a.n, y: a.y, f: F.filter(f => Math.abs(f.y - a.y) <= tol) })), antara = (p, q) => F.filter(f => f.y > p + tol && f.y < q - tol);
    const awal = antara(-1e9, W[0].y); for (let y = W[0].y, i = awal.length - 1; i >= 0 && y - awal[i].y <= h * 1.7; i--) { W[0].f.unshift(awal[i]); y = awal[i].y; }
    for (let i = 0; i < W.length; i++) {
      const o = antara(W[i].y, W[i + 1] ? W[i + 1].y : 1e9); if (!o.length) continue;
      if (!W[i + 1]) { let y = W[i].y; for (const f of o) { if (f.y - y > h * 1.7) break; W[i].f.push(f); y = f.y; } continue; }
      const Y = [W[i].y, ...o.map(f => f.y), W[i + 1].y]; let c = 0, mx = -1; for (let j = 1; j < Y.length; j++) if (Y[j] - Y[j - 1] >= mx - h * .05) { mx = Math.max(mx, Y[j] - Y[j - 1]); c = j - 1; }
      W[i].f.push(...o.slice(0, c)); W[i + 1].f.unshift(...o.slice(c));
    }
    W.forEach(w => R.push({ n: w.n, s: w.f.sort((a, b) => a.y - b.y).map(f => f.s).join(' ') })); return R;
  }
  const d = F.slice(1).map((f, i) => f.y - F[i].y).sort((a, b) => a - b), md = d[d.length >> 1] || 0;
  F.forEach((f, i) => { const p = R[R.length - 1], j = i && f.y - F[i - 1].y; if (p && !f.no && (SAMB.test(f.s) || /\s(BIN|BINTI|BT|A\/L|A\/P|ANAK|@)$/.test(p.s) || (j < md * .75 && j < h * 1.6))) p.s += ' ' + f.s; else R.push({ n: f.no, s: f.s }); }); return R;
}
function jadual(H, L, lalu) {
  let K = kepala(L), mula = K ? K.y + K.h * .4 : -1e9; if (!K && lalu && Math.abs(lalu.w - H.w) < 2) K = lalu;
  const out = []; let D = L.filter(l => l.y > mula);
  if (K) {
    K.w = H.w; const akhir = D.findIndex((l, i) => i > 2 && KAKI.test(l.t.trim()) && !/^\d/.test(l.t)); if (akhir > 0) D = D.slice(0, akhir);
    K.K.forEach((k, i) => {
      const F = []; D.forEach(l => { const I = l.I.filter(t => { const m = t.x + t.w / 2; return m > k.a && m < k.b; }); const c = sel(I, H.ocr ? 1.6 : 1.3).find(q => huruf(q.s) >= 2); if (!c) return; const no = c.s.match(/^\s*(\d{1,3})\s*[.):]?\s+\p{L}/u), s = bersih(c.s); if (huruf(s) >= 2 && !KAKI.test(s)) F.push({ y: l.y, h: l.h, s, no: no ? +no[1] : 0 }); });
      const hh = F.length ? F.map(f => f.h).sort((a, b) => a - b)[F.length >> 1] : 10, pra = i ? K.K[i - 1].b : -1e9; out.push(...susun(F, F.filter(f => f.no).length > F.length * .6 ? [] : nombor(D, pra === 1e9 ? -1e9 : pra - 1, k.x + hh * 3, H.ocr), hh));
    });
    for (let i = out.length - 2; i >= 0; i--) if (/\s(BIN|BINTI|BT|A\/L|A\/P|ANAK|@)$/.test(out[i].s)) out[i].s += ' ' + out.splice(i + 1, 1)[0].s;   // nobody's name ends there
    const baik = out.map(r => ({ ...r, s: bersih(r.s) })).filter(r => nama(r.s)); if (baik.length) return { R: baik, K };
  }
  /* no heading row: numbered lines, lines with an identity card, or names with bin / binti */
  const C = []; L.forEach(l => { const no = /^\s*\d{1,3}\s*[.):]?\s/.test(l.t + ' '), ic = /\d{6}\s?[-–]?\s?\d{2}\s?[-–]?\s?\d{4}/.test(l.t); const c = l.S.map(q => ({ ...q, k: bersih(q.s) })).filter(q => nama(q.k) && !/:/.test(q.s)).sort((a, b) => huruf(b.k) - huruf(a.k))[0]; if (c && (no || ic || /\s(BIN|BINTI|BT|A\/L|A\/P)\s/.test(c.k + ' '))) C.push({ y: l.y, h: l.h, s: c.k, x: c.x, no: no ? +l.t.match(/\d+/)[0] : 0 }); });
  return { R: susun(C, [], C[0] ? C[0].h : 10).filter(r => nama(r.s)), K: null };
}

/* ---------- files → [{nama, tahun, murid: [name]}] ---------- */
async function baca(files, prog = () => { }, batal = () => false) {
  const G = [], tutup = []; let kini = null, lalu = null, nL = 0, guna = 0, gagal = 0, W = null;
  const tambah = H => {
    const L = baris(H), { R, K } = jadual(H, L, lalu); if (K) lalu = K; if (!R.length) { gagal++; return; }
    const kl = kelasDari(L), ulang = R[0].n === 1 && nL > 4;
    if (!kini || (kl && kl.nama && kl.nama !== kini.nama && (kini.nama || ulang)) || (ulang && !(kl && kl.nama && kl.nama === kini.nama))) { kini = { nama: '', tahun: '', murid: [] }; G.push(kini); }
    if (kl) { kini.nama = kini.nama || kl.nama; kini.tahun = kini.tahun || kl.tahun; }
    R.forEach(r => { if (!kini.murid.includes(r.s)) kini.murid.push(r.s); }); nL = R[R.length - 1].n || kini.murid.length;
  };
  const ocr = async c => { if (!W) { prog({ tahap: 'mulaocr' }); W = await B2().ocrMula(); } guna = 1; prog({ tahap: 'ocr' }); const H = await dariOcr(W[0], c); c.width = 0; tambah(H); };
  try {
    for (const f of files) {
      lalu = null; nL = 0;
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
        const J = await B2().pdfjs(), doc = await J.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; tutup.push(doc);
        for (let i = 1; i <= doc.numPages && !batal(); i++) {
          prog({ tahap: 'baca', n: i, jum: doc.numPages }); const pg = await doc.getPage(i), H = await dariPdf(pg), v = pg.getViewport({ scale: 1 });
          if (H.I.reduce((a, t) => a + huruf(t.s), 0) > 30) tambah(H); else await ocr(await B2().lukisHal({ doc, n: i, w: v.width, h: v.height }, 2300, 0)); pg.cleanup();
        }
      } else if (/^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name)) {
        const u = URL.createObjectURL(f), im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('gambar')); im.src = u; });
        try { await ocr(await B2().lukisHal({ im, w: im.naturalWidth, h: im.naturalHeight }, 2300, 0)); } finally { URL.revokeObjectURL(u); }
      }
    }
  } finally { tutup.forEach(d => d.destroy()); if (W) B2().ocrTamat(); }
  return { G: G.filter(g => g.murid.length), ocr: !!guna, gagal };
}
KC.pbdBaca = { baca, bersih, nama };
}

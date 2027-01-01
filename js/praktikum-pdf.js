/* Kota Cikgu — Praktikum: page layout. One drawing model → SVG preview on screen and a real PDF file, so both always match.
   Units are PDF points on A4 (595 × 842), y measured from the top. */
{
const { esc } = KC;
const W = 595, H = 842, MX = 36, TOP = 108, BOT = 798, BW = W - MX * 2;
/* advance widths per 1000 em for WinAnsi 32–255: Helvetica, Helvetica Bold, Oswald SemiBold (subset embedded below, SIL OFL) */
const FNT = {"w":{"H":[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,0,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,537,333,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,549,611,556,556,556,556,500,556,500],"B":[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,0,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,552,400,549,333,333,333,576,556,333,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,549,611,611,611,611,611,556,611,556],"O":[250,247,340,524,486,982,578,161,329,314,418,442,227,320,232,411,543,384,506,506,515,502,531,428,516,530,261,270,393,436,393,483,940,538,574,553,573,438,425,572,600,290,339,552,433,695,554,576,552,576,583,505,438,578,522,704,508,490,430,334,411,321,469,363,301,449,493,456,490,460,313,489,495,257,261,493,264,737,493,471,492,491,370,413,342,490,413,595,431,436,382,358,257,367,474,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,198,198,397,386,454,558,1047,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,890,0,0,0,0,0,0,0,0,215,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,438,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,460,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]},"ttf":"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"};
const TEMA = {
  hijau: { n: 'Hijau', d: '#0b4f33', m: '#0f6b41', o: '#a3b866', l: '#e4f6b4', y: '#ffc914', k: '#f2e6bd', g1: '#c9d52f', g2: '#4f9a2f' },
  biru: { n: 'Biru', d: '#123f6b', m: '#1c5c94', o: '#7fb0d6', l: '#d9ecfa', y: '#ffd14a', k: '#f3e7c4', g1: '#8fd0ee', g2: '#2f79b8' },
  ungu: { n: 'Ungu', d: '#4a2a63', m: '#6a3f8a', o: '#b79ad0', l: '#eee1f7', y: '#ffd15c', k: '#f6e3ea', g1: '#f0b3cf', g2: '#9a62b8' },
  merah: { n: 'Merah jambu', d: '#7a2748', m: '#a33a63', o: '#dd9db5', l: '#fbe3ea', y: '#ffd978', k: '#f8e9d3', g1: '#f7c3a8', g2: '#d1638a' }
};

/* ---------- text ---------- */
const X1252 = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '™': 153, 'Š': 138, 'š': 154, 'Ž': 142, 'ž': 158 };
const SUB = { '−': '-', '→': '-', '✓': '/', '✔': '/', '≥': '>=', '≤': '<=', '\u00a0': ' ', '\u2002': ' ', '\u2003': ' ', '\t': '  ', '●': '•', '▪': '•', '‑': '-' };
const clean = s => String(s ?? '').normalize('NFC').replace(/[\u200b-\u200f\ufe0f\r]/g, '').replace(/./gsu, ch => {
  if (ch === '\n') return ch; if (SUB[ch] != null) return SUB[ch];
  const c = ch.codePointAt(0); return (c >= 32 && c < 127) || (c >= 160 && c < 256) || X1252[ch] ? ch : '';
});
const code = ch => X1252[ch] || ch.charCodeAt(0);
const tw = (s, f, z) => { let w = 0; for (const ch of s) w += FNT.w[f][code(ch) - 32] || 0; return w * z / 1000; };
function wrap(s, f, z, w) {
  const out = [];
  for (const par of clean(s).split('\n')) {
    let cur = '';
    for (let wd of par.split(/ +/)) {
      if (tw(cur ? cur + ' ' + wd : wd, f, z) <= w) { cur = cur ? cur + ' ' + wd : wd; continue; }
      if (cur) out.push({ s: cur }); cur = '';
      while (tw(wd, f, z) > w && wd.length > 1) { let n = wd.length - 1; while (n > 1 && tw(wd.slice(0, n), f, z) > w) n--; out.push({ s: wd.slice(0, n) }); wd = wd.slice(n); }
      cur = wd;
    }
    out.push({ s: cur, e: 1 });
  }
  return out;
}

/* ---------- document builder ---------- */
function Doc(o) { // o: {tema, nama, tel, sek, avatar}
  const C = TEMA[o.tema] || TEMA.hijau, pages = [];
  let P = null, y = TOP, head = null;
  const add = op => P.ops.push(op);
  const D = {
    C, pages,
    get y() { return y; }, set y(v) { y = v; },
    rect: (x, yy, w, h, fill, st, lw = .8) => add({ t: 'r', x, y: yy, w, h, fill, st, lw }),
    poly: (pts, fill, st, lw) => add({ t: 'p', pts, fill, st, lw }),
    circ: (cx, cy, r, fill, st, lw = .8) => add({ t: 'c', cx, cy, r, fill, st, lw }),
    text: (s, x, yy, p = {}) => { s = clean(s); if (s.trim()) add({ t: 't', s, x, y: yy, f: p.f || 'H', z: p.z || 11, c: p.c || '#111111', a: p.a || 'l', ws: p.ws || 0, rot: p.rot || 0 }); },
    img: (id, x, yy, w, h, round) => add({ t: 'i', id, x, y: yy, w, h, round }),
    /* fitted heading: shrinks, then wraps */
    big(s, x, yy, w, z, p = {}) { let L; for (; z > 10; z -= 1) { L = wrap(s, p.f || 'O', z, w); if (L.length <= (p.max || 2)) break; } L.forEach((l, i) => D.text(l.s, x, yy + i * z * (p.lh || 1.18), { ...p, f: p.f || 'O', z })); return { z, n: L.length, h: L.length * z * (p.lh || 1.18) }; },
    raw(bg) { P = { bg, ops: [] }; pages.push(P); return P; },
    page() { // content page with ribbon + footer
      D.raw('isi'); y = TOP; const [kod, tajuk] = head;
      D.rect(0, 74, W, 22, C.l);
      D.poly([[432, 32], [W - 14, 32], [W - 26, 74], [432, 74]], C.o);
      D.poly([[0, 20], [422, 20], [444, 51], [422, 82], [0, 82]], C.d);
      for (const i of [0, 1, 2]) { const x = 10 + i * 20; D.poly([[x, 38], [x + 11, 38], [x + 24, 51], [x + 11, 64], [x, 64], [x + 13, 51]], C.o); }
      const t = tajuk.toUpperCase(), one = tw(t, 'O', 27) <= 326;
      if (one) D.text(t, 88, 61, { f: 'O', z: 27, c: C.y }); else { let z = 21, L; for (; z > 11; z--) { L = wrap(t, 'O', z, 326); if (L.length <= 2) break; } L.forEach((l, i) => D.text(l.s, 88, 51 + (L.length === 1 ? z * .36 : i * z * 1.14 - z * .22), { f: 'O', z, c: C.y })); }
      D.text(kod, 502, 63, { f: 'O', z: 27, c: '#ffffff', a: 'c' });
      D.rect(0, 812, W, 30, C.d);
      D.circ(52, 812, 18, C.d); if (o.avatar) { D.img(o.avatar, 37, 795, 30, 30, 1); } else D.circ(52, 810, 11, C.o);
      D.text(o.nama, 76, 830, { z: 8.5, c: '#ffffff' });
      if (o.tel) { D.circ(262, 827, 5, null, '#ffffff', .8); D.rect(260.4, 824, 3.2, 6, '#ffffff'); D.text(o.tel, 272, 830, { z: 8.5, c: '#ffffff' }); }
      if (o.sek) { const sw = tw(clean(o.sek), 'H', 8.5), sx = W - 30 - sw; D.circ(sx - 9, 825, 3.4, '#e8402a'); D.poly([[sx - 12, 826.5], [sx - 6, 826.5], [sx - 9, 832]], '#e8402a'); D.text(o.sek, sx, 830, { z: 8.5, c: '#ffffff' }); }
    },
    start(kod, tajuk) { head = [kod, tajuk]; D.page(); },
    need(h) { if (y + h > BOT) D.page(); },
    gap(h) { y += h; },
    h(s, p = {}) { D.need(40); y += p.bf ?? 8; const L = wrap(s, 'B', p.z || 12, BW); L.forEach(l => { D.text(l.s, MX, y + 11, { f: 'B', z: p.z || 12, c: p.c || C.d }); y += (p.z || 12) * 1.35; }); y += 3; },
    /* flowing paragraph; justified like the sample file */
    p(s, p = {}) {
      const z = p.z || 11, lh = z * (p.lh || 1.5), x = MX + (p.ind || 0), w = BW - (p.ind || 0), f = p.f || 'H';
      wrap(s, f, z, w).forEach((l, i) => {
        D.need(lh); if (!i && p.mark) D.text(p.mark, x - 6, y + z, { z, a: 'r', f });
        const n = l.s.split(' ').length - 1, ws = !l.e && n > 2 && p.just !== 0 ? (w - tw(l.s, f, z)) / n : 0;
        D.text(l.s, x, y + z, { z, f, ws: ws > z * .9 ? 0 : ws }); y += lh;
      });
      y += p.af ?? 6;
    },
    /* free text: blank line = new paragraph, "- x" / "1. x" = list, "## x" or an ALL CAPS line = heading */
    teks(s, p = {}) {
      for (const raw of String(s || '').replace(/\r/g, '').split('\n')) {
        const l = raw.trim(); if (!l) { y += 4; continue; }
        const m = l.match(/^([-•*]|\d+(?:\.\d+)*[.)]?|\([a-z\d]+\)|[a-z]\))\s+(.+)$/i), lama = /^\d/.test(l) && /^\d+$/.test((m || [])[1] || '') ;
        if (/^##\s/.test(l) || (l.length < 70 && /[A-Z]{3}/.test(l) && l === l.toUpperCase() && !/[.!?]$/.test(l))) D.h(l.replace(/^##\s*/, ''));
        else if (m && !lama) D.p(m[2], { ...p, ind: 24 + (m[1].length > 3 ? 8 : 0), mark: /[-•*]/.test(m[1]) ? '•' : m[1], af: 3 });
        else D.p(l, p);
      }
    },
    /* table. cols: [{t, w, a}]; row: [cell] or {full}. cell: string | {s, b, fill, c, a, img:[w,h,id], z} */
    table(cols, rows, p = {}) {
      const x0 = p.x ?? MX, tot = p.w || BW, sw = cols.reduce((a, c) => a + c.w, 0), ws = cols.map(c => c.w / sw * tot), z = p.z || 10, lh = z * 1.28, pd = p.pd ?? 5;
      const xs = ws.map((_, i) => x0 + ws.slice(0, i).reduce((a, b) => a + b, 0));
      const hz = p.hz || z, hL = cols.map((c, i) => wrap(c.t || '', 'B', hz, ws[i] - 5)), hh = p.nohead ? 0 : Math.max(...hL.map(l => l.length)) * lh + pd * 2;
      const headRow = () => { if (p.nohead) return; cols.forEach((c, i) => { D.rect(xs[i], y, ws[i], hh, p.hf || C.m, '#000000'); hL[i].forEach((l, j) => D.text(l.s, xs[i] + ws[i] / 2, y + (hh - hL[i].length * lh) / 2 + lh * j + z * .95, { f: 'B', z: hz, a: 'c', c: p.hc || '#ffffff' })); }); y += hh; };
      if (y + hh + 30 > BOT) D.page(); headRow();
      for (const r of rows) {
        if (r.full != null) { const L = wrap(r.full, 'B', z + 1, tot - 16), h = L.length * lh + pd * 2 + 3; if (y + h > BOT) { D.page(); headRow(); } D.rect(x0, y, tot, h, r.fill || '#ffd24d', '#000000'); L.forEach((l, j) => D.text(l.s, x0 + tot / 2, y + pd + lh * j + z + 1.5, { f: 'B', z: z + 1, a: 'c' })); y += h; continue; }
        const cs = cols.map((c, i) => { let v = r[i]; if (v == null || typeof v !== 'object') v = { s: v ?? '' }; const f = v.b ? 'B' : 'H', zz = v.z || z, L = v.s === '' ? [] : wrap(v.s, f, zz, ws[i] - 10); const sub = v.sub ? wrap(v.sub, 'H', zz - 2, ws[i] - 10) : []; let im = null; if (v.img) { const k = Math.min((ws[i] - 14) / v.img[0], (p.imgH || 84) / v.img[1]); im = [v.img[0] * k, v.img[1] * k, v.img[2]]; } return { ...v, f, zz, L, sub, im, a: v.a || c.a || 'l' }; });
        const hOf = c => c.L.length * c.zz * 1.28 + c.sub.length * (c.zz - 2) * 1.3 + (c.im ? c.im[1] + 6 : 0);
        let h = Math.max(p.min || 0, ...cs.map(c => hOf(c) + pd * 2));
        const draw = h => { cs.forEach((c, i) => {
          D.rect(xs[i], y, ws[i], h, c.fill || '#ffffff', '#000000');
          const ch = hOf(c); let yy = y + (p.mid !== 0 && !c.top ? Math.max(pd, (h - ch) / 2) : pd); const tx = c.a === 'c' ? xs[i] + ws[i] / 2 : xs[i] + 5;
          c.L.forEach(l => { D.text(l.s, tx, yy + c.zz * .95, { f: c.f, z: c.zz, a: c.a, c: c.c }); yy += c.zz * 1.28; });
          c.sub.forEach(l => { D.text(l.s, tx, yy + (c.zz - 2) * .95, { f: 'H', z: c.zz - 2, a: c.a }); yy += (c.zz - 2) * 1.3; });
          if (c.im) D.img(c.im[2], xs[i] + (ws[i] - c.im[0]) / 2, yy + 3, c.im[0], c.im[1]);
        }); y += h; };
        if (y + h <= BOT) { draw(h); continue; }
        const room = BOT - TOP - hh;
        if (h <= room && (h < 170 || BOT - y < 90)) { D.page(); headRow(); draw(h); continue; }
        /* long text row: carry the remaining lines to the next page */
        const all = cs.map(c => c.L); let first = true;
        while (all.some(l => l.length)) {
          if (!first) { D.page(); headRow(); } const av = BOT - y; if (av < 60) { first = false; continue; }
          cs.forEach((c, i) => { const n = Math.max(1, Math.floor((av - pd * 2 - (c.im ? c.im[1] + 6 : 0)) / (c.zz * 1.28))); c.L = all[i].splice(0, n); c.top = 1; });
          if (all.some(l => l.length)) { const im = cs.map(c => c.im); cs.forEach(c => c.im = null); draw(av); cs.forEach((c, i) => c.im = im[i]); } else draw(Math.min(av, Math.max(...cs.map(c => hOf(c) + pd * 2)))); first = false;
        }
      }
      y += p.af ?? 10;
    },
    photos(list, cap) { // [{w,h,id,cap}] two per row
      if (!list.length) return; if (cap) D.h(cap); const w = (BW - 14) / 2, bh = 168;
      for (let i = 0; i < list.length; i += 2) { D.need(bh + 22); list.slice(i, i + 2).forEach((g, j) => { const x = MX + j * (w + 14), k = Math.min(w / g.w, bh / g.h), iw = g.w * k, ih = g.h * k; D.rect(x, y, w, bh, '#ffffff', C.o); D.img(g.id, x + (w - iw) / 2, y + (bh - ih) / 2, iw, ih); if (g.cap) D.text(wrap(g.cap, 'H', 9, w)[0].s, x + w / 2, y + bh + 12, { z: 9, a: 'c' }); }); y += bh + 20; }
    },
    lamp(g, t) { // one scanned page, as large as it fits
      const k0 = head[1]; if (t) head[1] = t; D.page(); head[1] = k0; const k = Math.min((W - 40) / g.w, (BOT - TOP + 2) / g.h), iw = g.w * k, ih = g.h * k;
      D.img(g.id, (W - iw) / 2, TOP - 4 + Math.max(0, (BOT - TOP - ih) / 2) * .4, iw, ih); y = BOT;
    },
    qr(url, x, yy, s) { let q; try { q = qrcode(0, 'M'); q.addData(url); q.make(); } catch { return; } const n = q.getModuleCount(), m = s / n; D.rect(x - 6, yy - 6, s + 12, s + 12, '#ffffff'); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) { let e = c; while (e < n && q.isDark(r, e)) e++; D.rect(x + c * m, yy + r * m, (e - c) * m + .05, m + .05, '#000000'); c = e; } },
    kulit(hd, t) { D.raw('kulit'); D.text(hd, 458, 384, { f: 'O', z: 34, a: 'c', c: '#ffffff' }); const L = t.toUpperCase().split(' '); let z = 42; while (L.some(l => tw(l, 'O', z) > 236)) z--; const n = L.length, y0 = 450; L.forEach((l, i) => D.text(l, 458, y0 + i * z * 1.3 - (n > 2 ? 10 : 0), { f: 'O', z, a: 'c', c: C.y })); },
    kandungan(t, rows) { D.raw('kand'); D.text('KANDUNGAN', W / 2, 232, { f: 'O', z: 60, a: 'c', c: C.m }); const b = D.big(t.toUpperCase(), W / 2, 278, 440, 29, { a: 'c', c: C.g2 }); let yy = 278 + b.h + 6; const x = 62, w1 = 104, w2 = W - 124 - w1 - 4; const hd = (s, xx, w) => { D.rect(xx, yy, w, 40, C.d); D.text(s, xx + w / 2, yy + 26, { f: 'B', z: 17, a: 'c', c: '#ffffff' }); }; hd('BIL', x, w1); hd('PERKARA', x + w1 + 4, w2); yy += 44; const rh = Math.min(42, (770 - yy) / Math.max(1, rows.length)); rows.forEach(([k, n]) => { D.rect(x, yy, w1, rh - 4, C.l); D.text(k, x + w1 / 2, yy + rh / 2 + 4, { f: 'B', z: 16, a: 'c' }); D.rect(x + w1 + 4, yy, w2, rh - 4, '#ffffff'); let z = 13.5, L; for (; z > 8; z -= .5) { L = wrap(n.toUpperCase(), 'B', z, w2 - 18); if (L.length <= 2) break; } L.forEach((l, i) => D.text(l.s, x + w1 + 13, yy + (rh - 4) / 2 + z * .36 + (i - (L.length - 1) / 2) * z * 1.12, { f: 'B', z })); yy += rh; }); },
    bagi(kod, t) { D.raw('bagi'); let z = 66, L; for (; z > 24; z -= 2) { L = wrap(t.toUpperCase(), 'O', z, 400); if (L.length <= 6 && t.toUpperCase().split(/\s+/).every(w => tw(clean(w), 'O', z) <= 400)) break; } const h = L.length * z * 1.24, y0 = Math.max(250, 400 - h / 2); D.text(kod, W / 2, y0 - 22, { f: 'O', z: 46, a: 'c', c: C.d }); L.forEach((l, i) => D.text(l.s, W / 2, y0 + z * .9 + i * z * 1.24, { f: 'O', z, a: 'c', c: C.m })); }
  };
  return D;
}

/* ---------- page backgrounds (drawn once per theme, shared by every page) ---------- */
const bgCache = {};
function waves(C, kind) {
  const r = KC.seeded(7); let ring = '';
  if (kind === 'kulit') { ring = `<circle cx="458" cy="438" r="176" fill="${C.m}"/>`; for (let i = 0; i < 46; i++) { const R = 184 + r() * 20, a = r() * 6.28, l = .25 + r() * 1.5, x = q => (458 + R * Math.cos(q)).toFixed(1), yy = q => (438 + R * Math.sin(q)).toFixed(1); ring += `<path d="M${x(a)} ${yy(a)}A${R} ${R} 0 0 1 ${x(a + l)} ${yy(a + l)}" fill="none" stroke="${C.m}" stroke-width="${(.8 + r() * 5).toFixed(1)}" stroke-linecap="round"/>`; } }
  const g = (id, a, b, x = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const star = []; if (kind !== 'kulit' && kind !== 'kand') for (let j = -1; j < 10; j++) for (let i = -1; i < 7; i++) { const cx = i * 104 + (j % 2 ? 52 : 0), cy = j * 92; let d = ''; for (const R of [46, 27]) for (const o of [0, .785]) { d += Array.from({ length: 4 }, (_, k) => `${k ? 'L' : 'M'}${(cx + R * Math.cos(o + k * 1.571)).toFixed(1)} ${(cy + R * Math.sin(o + k * 1.571)).toFixed(1)}`).join('') + 'Z'; } star.push(d); }
  const pat = star.length ? `<path d="${star.join('')}" fill="none" stroke="#efe3cf" stroke-width="1" opacity=".75"/>` : '';
  const deco = kind === 'isi' ? '' : `
   <path d="M-10 150C10 70 60 20 130 -10L90 -10C40 15 5 60 -10 110Z" fill="url(#a)"/><path d="M-10 185C25 90 75 35 160 -10L134 -10C66 24 20 78 -10 152Z" fill="url(#b)" opacity=".9"/>
   <path d="M330 -10C420 5 470 60 520 110C545 150 570 180 605 196L605 -10Z" fill="url(#c)"/><path d="M360 -10C455 10 505 62 541 112C530 62 490 15 440 -10Z" fill="url(#a)"/><path d="M455 -10C505 25 520 70 541 118C556 160 580 190 605 205L605 90C560 70 530 30 522 -10Z" fill="${C.d}"/>
   <path d="M-10 555C10 690 60 745 150 742C260 738 330 770 352 852L-10 852Z" fill="url(#b)"/><path d="M-10 610C25 720 85 765 170 758C250 752 300 790 318 852L-10 852Z" fill="${C.d}"/>
   <path d="M44 690C110 760 200 745 290 716C360 694 420 706 452 745C400 722 345 730 290 752C200 788 100 790 44 690Z" fill="url(#a)"/><path d="M290 752C350 728 420 716 470 770C440 760 400 758 360 772Z" fill="${C.g1}" opacity=".35"/>
   <path d="M378 852C470 812 560 740 605 600L605 690C585 760 540 815 470 852Z" fill="url(#b)"/><path d="M352 852C480 815 570 730 605 640L605 668C575 760 500 820 400 852Z" fill="url(#a)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595 842" width="1190" height="1684"><defs>${g('a', C.g1, C.g2)}${g('b', C.g2, C.m)}${g('c', C.m, C.d)}</defs>${pat}${deco}${ring}</svg>`;
}
const load = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const toJpeg = (c, q) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
async function bg(kind, tema, foto) {
  const key = [kind, tema, kind === 'kulit' || kind === 'kand' ? foto && foto.id : ''].join('|');
  if (bgCache[key]) return bgCache[key];
  return bgCache[key] = (async () => {
    const C = TEMA[tema] || TEMA.hijau, c = document.createElement('canvas'); c.width = 1190; c.height = 1684; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1190, 1684);
    if (kind === 'kulit' || kind === 'kand') {
      if (foto) { try { const im = await load(foto.url), k = Math.max(1190 / im.naturalWidth, 1684 / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.globalAlpha = .3; g.drawImage(im, (1190 - w) / 2, (1684 - h) / 2, w, h); g.globalAlpha = 1; } catch { } }
      else { const gr = g.createLinearGradient(0, 0, 0, 1684); gr.addColorStop(0, C.l); gr.addColorStop(.55, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, 1190, 1684); }
    }
    const im = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(waves(C, kind))); g.drawImage(im, 0, 0, 1190, 1684);
    const b = await toJpeg(c, kind === 'isi' ? .8 : .86); return { id: key, w: 1190, h: 1684, blob: b, url: URL.createObjectURL(b) };
  })();
}

/* ---------- SVG preview ---------- */
const f2 = n => +n.toFixed(2);
function svg(pg, img) { // img(id) → {url}
  let clip = 0; const uidp = 'q' + Math.random().toString(36).slice(2, 7), b = img('bg:' + pg.bg);
  const st = o => `fill="${o.fill || 'none'}"${o.st ? ` stroke="${o.st}" stroke-width="${o.lw}"` : ''}`;
  return `<svg class="pk-pg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img">${b ? `<image href="${b.url}" width="${W}" height="${H}"/>` : '<rect width="595" height="842" fill="#fff"/>'}${pg.ops.map(o => {
    if (o.t === 'r') return `<rect x="${f2(o.x)}" y="${f2(o.y)}" width="${f2(o.w)}" height="${f2(o.h)}" ${st(o)}/>`;
    if (o.t === 'p') return `<polygon points="${o.pts.map(p => p.map(f2).join(',')).join(' ')}" ${st(o)}/>`;
    if (o.t === 'c') return `<circle cx="${f2(o.cx)}" cy="${f2(o.cy)}" r="${f2(o.r)}" ${st(o)}/>`;
    if (o.t === 'i') { const m = img(o.id); if (!m) return ''; const id = uidp + clip++; return o.round ? `<clipPath id="${id}"><circle cx="${f2(o.x + o.w / 2)}" cy="${f2(o.y + o.h / 2)}" r="${f2(o.w / 2)}"/></clipPath><image href="${m.url}" x="${f2(o.x)}" y="${f2(o.y)}" width="${f2(o.w)}" height="${f2(o.h)}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id})"/>` : `<image href="${m.url}" x="${f2(o.x)}" y="${f2(o.y)}" width="${f2(o.w)}" height="${f2(o.h)}"/>`; }
    return `<text x="${f2(o.x)}" y="${f2(o.y)}" style="font-size:${f2(o.z)}px;fill:${o.c}" class="f${o.f}"${o.a !== 'l' ? ` text-anchor="${o.a === 'c' ? 'middle' : 'end'}"` : ''}${o.ws ? ` word-spacing="${f2(o.ws)}"` : ''}${o.rot ? ` transform="rotate(${o.rot} ${f2(o.x)} ${f2(o.y)})"` : ''}>${esc(o.s)}</text>`;
  }).join('')}</svg>`;
}

/* ---------- PDF writer ---------- */
const enc1 = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const deflate = async u => { if (typeof CompressionStream === 'undefined') return null; try { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); } catch { return null; } };
const col = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
const str = s => '(' + [...s].map(ch => { const c = code(ch); return c === 40 || c === 41 || c === 92 ? '\\' + ch : c < 127 ? ch : '\\' + c.toString(8).padStart(3, '0'); }).join('') + ')';
async function pdf(pages, img, meta = {}, prog) {
  const objs = []; const put = (d, s) => { objs.push([d, s]); return objs.length; }; const stream = async (d, u, zip = true) => { const z = zip ? await deflate(u) : null; return put(d + (z ? '/Filter/FlateDecode' : '') + `/Length ${(z || u).length}>>`, z || u); };
  const ttf = b64(FNT.ttf), ff = await stream(`<</Length1 ${ttf.length}`, ttf);
  const fd = put(`<</Type/FontDescriptor/FontName/KCOSWD+Oswald-SemiBold/Flags 32/FontBBox[-48 -196 1013 1071]/ItalicAngle 0/Ascent 1193/Descent -289/CapHeight 810/StemV 120/FontFile2 ${ff} 0 R>>`);
  const F = { H: put('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'), B: put('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'), O: put(`<</Type/Font/Subtype/TrueType/BaseFont/KCOSWD+Oswald-SemiBold/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 255/Widths[${FNT.w.O.join(' ')}]/FontDescriptor ${fd} 0 R>>`) };
  const ims = {}, im = async id => { if (ims[id]) return ims[id]; const m = img(id); if (!m) return null; const u = new Uint8Array(await m.blob.arrayBuffer()); return ims[id] = put(`<</Type/XObject/Subtype/Image/Width ${m.w}/Height ${m.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${u.length}>>`, u); };
  const kids = [], tree = put(''); const n2 = n => n.toFixed(2);
  for (const [pi, pg] of pages.entries()) {
    prog && prog(pi + 1, pages.length); let s = ''; const used = {};
    const paint = o => (o.fill ? col(o.fill) + ' rg ' : '') + (o.st ? col(o.st) + ` RG ${o.lw} w ` : ''), end = o => o.fill && o.st ? 'B\n' : o.fill ? 'f\n' : 'S\n';
    const circ = (cx, cy, r) => { const k = r * .5523, Y = H - cy; return `${n2(cx + r)} ${n2(Y)} m ${n2(cx + r)} ${n2(Y + k)} ${n2(cx + k)} ${n2(Y + r)} ${n2(cx)} ${n2(Y + r)} c ${n2(cx - k)} ${n2(Y + r)} ${n2(cx - r)} ${n2(Y + k)} ${n2(cx - r)} ${n2(Y)} c ${n2(cx - r)} ${n2(Y - k)} ${n2(cx - k)} ${n2(Y - r)} ${n2(cx)} ${n2(Y - r)} c ${n2(cx + k)} ${n2(Y - r)} ${n2(cx + r)} ${n2(Y - k)} ${n2(cx + r)} ${n2(Y)} c h `; };
    const draw = async (id, x, y, w, h) => { const n = await im(id); if (!n) return ''; used[n] = 1; return `q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(H - y - h)} cm /I${n} Do Q\n`; };
    s += await draw('bg:' + pg.bg, 0, 0, W, H);
    for (const o of pg.ops) {
      if (o.t === 'r') s += paint(o) + `${n2(o.x)} ${n2(H - o.y - o.h)} ${n2(o.w)} ${n2(o.h)} re ` + end(o);
      else if (o.t === 'p') s += paint(o) + o.pts.map((p, i) => `${n2(p[0])} ${n2(H - p[1])} ${i ? 'l' : 'm'} `).join('') + 'h ' + end(o);
      else if (o.t === 'c') s += paint(o) + circ(o.cx, o.cy, o.r) + end(o);
      else if (o.t === 'i') {
        const m = img(o.id); if (!m) continue;
        if (o.round) { const k = Math.max(o.w / m.w, o.h / m.h); s += 'q ' + circ(o.x + o.w / 2, o.y + o.h / 2, o.w / 2) + 'W n\n' + await draw(o.id, o.x + (o.w - m.w * k) / 2, o.y, m.w * k, m.h * k) + 'Q\n'; }
        else s += await draw(o.id, o.x, o.y, o.w, o.h);
      } else {
        const w = tw(o.s, o.f, o.z), dx = o.a === 'c' ? -w / 2 : o.a === 'r' ? -w : 0, r = -o.rot * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
        s += `BT /${o.f} ${n2(o.z)} Tf ${col(o.c)} rg ${n2(o.ws)} Tw ${cs.toFixed(4)} ${sn.toFixed(4)} ${(-sn).toFixed(4)} ${cs.toFixed(4)} ${n2(o.x + dx * cs)} ${n2(H - o.y + dx * sn)} Tm ${str(o.s)} Tj ET\n`;
      }
    }
    const c = await stream('<<', enc1(s));
    kids.push(put(`<</Type/Page/Parent ${tree} 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${c} 0 R/Resources<</Font<</H ${F.H} 0 R/B ${F.B} 0 R/O ${F.O} 0 R>>/XObject<<${Object.keys(used).map(n => `/I${n} ${n} 0 R`).join('')}>>>>>>`));
  }
  objs[tree - 1][0] = `<</Type/Pages/Count ${kids.length}/Kids[${kids.map(k => k + ' 0 R').join(' ')}]>>`;
  const cat = put(`<</Type/Catalog/Pages ${tree} 0 R/Lang(ms-MY)>>`), inf = put(`<</Title${str(clean(meta.title || 'Fail Praktikum'))}/Creator(Kota Cikgu)>>`);
  const out = []; let off = 0; const w = x => { const u = typeof x === 'string' ? enc1(x) : x; out.push(u); off += u.length; };
  w('%PDF-1.5\n%\xe2\xe3\xcf\xd3\n'); const at = [];
  objs.forEach(([d, s], i) => { at.push(off); w(`${i + 1} 0 obj\n${d}\n`); if (s) { w('stream\n'); w(s); w('\nendstream\n'); } w('endobj\n'); });
  const x0 = off; w(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + at.map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${objs.length + 1}/Root ${cat} 0 R/Info ${inf} 0 R>>\nstartxref\n${x0}\n%%EOF`);
  return new Blob(out, { type: 'application/pdf' });
}

/* ---------- Word (text documents: journals) ---------- */
function docx(blocks) { // blocks: {h}|{p}|{ctr}|{table:[[k,v]]}|{br}
  const X = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const R = (t, b, z = 22) => `<w:r><w:rPr>${b ? '<w:b/>' : ''}<w:sz w:val="${z}"/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const P = (r, jc, bf = 0, af = 120, ind = 0) => `<w:p><w:pPr><w:spacing w:before="${bf}" w:after="${af}" w:line="360" w:lineRule="auto"/>${ind ? `<w:ind w:left="${ind}" w:hanging="360"/>` : ''}${jc ? `<w:jc w:val="${jc}"/>` : ''}</w:pPr>${r}</w:p>`;
  const body = blocks.map(b => b.br ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : b.ctr ? P(R(b.ctr, 1, 26), 'center', 0, 200) : b.h ? P(R(b.h, 1, 24), '', 200, 80) : b.table ? `<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`).join('')}</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="2600"/><w:gridCol w:w="7038"/></w:tblGrid>${b.table.map(([k, v]) => `<w:tr><w:tc><w:tcPr><w:tcW w:w="2600" w:type="dxa"/></w:tcPr>${P(R(k, 1), '', 40, 40)}</w:tc><w:tc><w:tcPr><w:tcW w:w="7038" w:type="dxa"/></w:tcPr>${P(R(v), '', 40, 40)}</w:tc></w:tr>`).join('')}</w:tbl>` : String(b.p).split('\n').filter(l => l.trim()).map(l => /^(\(?[a-z\d]{1,2}[.)]|[-•])\s/i.test(l.trim()) ? P(R(l.trim()), 'both', 0, 60, 720) : P(R(l.trim()), 'both')).join('')).join('');
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', XH = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', OR = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  return KC.zip([
    ['[Content_Types].xml', `${XH}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${CT}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${CT}styles+xml"/></Types>`],
    ['_rels/.rels', `${XH}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${OR}/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${XH}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${OR}/styles" Target="styles.xml"/></Relationships>`],
    ['word/document.xml', `${XH}<w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ['word/styles.xml', `${XH}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="22"/><w:lang w:val="ms-MY"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`]
  ]);
}
/* screen copy of the heading font */
try { const ff = new FontFace('KCOswald', b64(FNT.ttf).buffer, { weight: '600' }); ff.load().then(x => document.fonts.add(x)).catch(() => { }); } catch { }
KC.pakej = { Doc, TEMA, bg, svg, pdf, docx, wrap, tw, clean, load, toJpeg, W, H, MX, BW, TOP, BOT, get qr() { return window.qrcode; } };
}

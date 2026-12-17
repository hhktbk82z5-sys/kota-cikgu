/* Kota Cikgu — Meja FCPO: daily plan, price ladder, sizing, risk guard, journal */
{
const { $, $$, esc, num, fmt, RM, uid, today, parseD, fmtD, fmtDs, store, seeded, addDays } = KC;
const KEY = 'fcpo';
const PT = 25; // RM per point per contract (25 tonnes x RM1)
const SETUPS = ['Breakout 15 minit', 'Pullback EMA20', 'Pantulan pivot', 'Fade julat', 'Breakout berita'];
const SESI = ['Pagi', 'Petang', 'Malam'];
const PLAY = {
  'Breakout 15 minit': ['Tandakan tinggi & rendah 15 minit pertama sesi pagi', 'Masuk bila lilin 5 minit tutup melepasi julat dengan volum naik', 'Henti di tengah julat', 'Sasaran 1.5–2R atau aras pivot seterusnya'],
  'Pullback EMA20': ['Aliran jelas pada carta 15 minit (EMA20 condong)', 'Tunggu harga menyentuh EMA20 dan lilin penolakan', 'Henti di bawah/atas swing terakhir', 'Sasaran tinggi/rendah terdahulu'],
  'Pantulan pivot': ['Harga menghampiri S1/R1 dengan momentum perlahan', 'Masuk selepas lilin pin bar atau engulfing di aras', 'Henti 8–12 mata di luar aras', 'Sasaran pivot tengah (P)'],
  'Fade julat': ['Hari tiada data besar, julat semalam sempit', 'Jual dekat tinggi julat, beli dekat rendah julat', 'Henti di luar julat', 'Keluar di tengah julat; batal jika breakout bervolum'],
  'Breakout berita': ['Hanya selepas data MPOB / kargo dikeluarkan', 'Jangan masuk 5 minit pertama selepas data', 'Masuk ikut arah lilin 5 minit kedua', 'Saiz separuh; henti ketat']
};
const CHECK = [
  ['dce', 'Dalian palm olein & minyak kacang soya', 'Penutupan sesi malam Dalian'],
  ['cbot', 'CBOT soyoil & minyak mentah Brent', 'Arah semalaman pasaran minyak sayuran dan tenaga'],
  ['myr', 'USD/MYR', 'Ringgit lemah biasanya menyokong harga FCPO'],
  ['kargo', 'Data eksport kargo (ITS / AmSpec)', 'Dikeluarkan 10hb, 15hb, 20hb, 25hb dan akhir bulan'],
  ['mpob', 'Kalendar data MPOB bulanan', 'Stok, pengeluaran dan eksport, sekitar 10hb'],
  ['aras', 'Tandakan pivot, julat semalam dan aras bulat', 'Lihat tangga harga di atas'],
  ['had', 'Tetapkan had rugi harian dan bilangan dagangan', 'Peraturan risiko di bawah'],
  ['emosi', 'Tidur cukup, fokus, tiada dendam rugi semalam', 'Jika tidak, kecilkan saiz atau rehat']
];

function sampleTrades() {
  const rnd = seeded(4127), out = [];
  let d = '2026-10-26', px = 4080;
  for (let i = 0; i < 24; i++) {
    d = addDays(d, rnd() < .5 ? 1 : 2); while ([0, 6].includes(parseD(d).getDay())) d = addDays(d, 1);
    if (d > today()) break;
    px += Math.round((rnd() - .47) * 40);
    const dir = rnd() < .55 ? 'Beli' : 'Jual', s = dir === 'Beli' ? 1 : -1;
    const risk = 12 + Math.round(rnd() * 14), win = rnd() < .56;
    const move = win ? Math.round(risk * (1.1 + rnd() * 1.2)) : -risk - Math.round(rnd() * 3);
    const ct = rnd() < .3 ? 2 : 1;
    out.push({ id: uid(), date: d, dir, ct, entry: px, stop: px - s * risk, exit: px + s * move, setup: SETUPS[Math.floor(rnd() * SETUPS.length)], sess: SESI[rnd() < .6 ? 0 : rnd() < .8 ? 1 : 2], fee: 30 * ct, note: win ? 'Ikut pelan' : (rnd() < .5 ? 'Masuk awal sebelum pengesahan' : 'Henti kena, setup sah') });
  }
  return out;
}
const def = () => ({
  _contoh: true,
  plan: { kontrak: 'FCPO Feb 2027 (bulan ketiga)', bias: 'Neutral', H: 4168, L: 4102, C: 4141, scenA: 'Jika tutup 15 minit di atas 4,168 dengan volum, cari beli pullback ke R1.', scenB: 'Jika gagal di R1 dan jatuh bawah P, sasaran S1 4,108.', batal: 'Tiada dagangan jika Dalian bergerak lebih 2% sebelum dibuka.' },
  mac: { dce: 0.8, cbot: -0.3, brent: 1.1, usd: 0.2, eksport: 4.5 },
  chk: { date: today(), on: { dce: true, cbot: true, myr: true, aras: true } },
  size: { modal: 60000, risk: 1, entry: 4150, stop: 4128, target: 4190, fee: 30, margin: 6000 },
  rules: { maxLoss: 1500, maxTrades: 3, maxConsec: 2 },
  trades: sampleTrades()
});
const blank = () => ({ plan: { kontrak: '', bias: 'Neutral', H: '', L: '', C: '', scenA: '', scenB: '', batal: '' }, mac: { dce: 0, cbot: 0, brent: 0, usd: 0, eksport: 0 }, chk: { date: today(), on: {} }, size: { modal: '', risk: 1, entry: '', stop: '', target: '', fee: 30, margin: 6000 }, rules: { maxLoss: 1000, maxTrades: 3, maxConsec: 2 }, trades: [] });
store.reg(KEY, def);
const S = () => store.get(KEY);
const save = () => { delete S()._contoh; store.save(KEY); };

const pnl = t => (num(t.exit) - num(t.entry)) * (t.dir === 'Jual' ? -1 : 1) * PT * num(t.ct) - num(t.fee);
const rmul = t => { const r = Math.abs(num(t.entry) - num(t.stop)); return r ? (num(t.exit) - num(t.entry)) * (t.dir === 'Jual' ? -1 : 1) / r : 0; };
function stats(tr) {
  const w = tr.filter(t => pnl(t) > 0), l = tr.filter(t => pnl(t) <= 0);
  const gw = w.reduce((a, t) => a + pnl(t), 0), gl = -l.reduce((a, t) => a + pnl(t), 0);
  let eq = 0, peak = 0, dd = 0; const curve = [...tr].sort((a, b) => a.date.localeCompare(b.date)).map(t => { eq += pnl(t); peak = Math.max(peak, eq); dd = Math.max(dd, peak - eq); return { d: t.date, eq }; });
  return { n: tr.length, win: tr.length ? w.length / tr.length * 100 : 0, net: gw - gl, avgW: w.length ? gw / w.length : 0, avgL: l.length ? gl / l.length : 0, pf: gl ? gw / gl : (gw ? Infinity : 0), exp: tr.length ? (gw - gl) / tr.length : 0, expR: tr.length ? tr.reduce((a, t) => a + rmul(t), 0) / tr.length : 0, dd, curve };
}
function pivots(p) { const H = num(p.H), L = num(p.L), C = num(p.C); if (!H || !L || !C) return null; const P = (H + L + C) / 3; return { R2: P + (H - L), R1: 2 * P - L, P, S1: 2 * P - H, S2: P - (H - L), H, L, C }; }
function sizing(z) {
  const riskPts = Math.abs(num(z.entry) - num(z.stop)), rewPts = Math.abs(num(z.target) - num(z.entry));
  const perCt = riskPts * PT + num(z.fee), budget = num(z.modal) * num(z.risk) / 100;
  const ct = perCt > 0 ? Math.floor(budget / perCt) : 0;
  return { riskPts, rewPts, perCt, budget, ct, risk: ct * perCt, reward: ct * (rewPts * PT - num(z.fee)), rr: riskPts ? rewPts / riskPts : 0, margin: ct * num(z.margin), long: num(z.target) >= num(z.entry) };
}
function sessionNow() {
  const t = KC.myt(), m = t.mins, wd = t.wd;
  const S1 = [630, 750], S2 = [870, 1080], S3 = [1260, 1410];
  const night = wd >= 1 && wd <= 4;
  if (wd === 0 || wd === 6) return { open: false, txt: 'Pasaran ditutup · hujung minggu', t };
  const list = [[S1, 'pagi'], [S2, 'petang']].concat(night ? [[S3, 'malam (T+1)']] : []);
  for (const [[a, b], n] of list) if (m >= a && m < b) return { open: true, txt: `Sesi ${n} dibuka · tutup dalam ${b - m} min`, t };
  const nx = list.find(([[a]]) => m < a);
  return { open: false, txt: nx ? `Ditutup · sesi ${nx[1]} buka dalam ${Math.floor((nx[0][0] - m) / 60)}j ${(nx[0][0] - m) % 60}m` : 'Ditutup · sambung esok 10:30', t, night };
}

/* ---------- real market data ---------- */
const MK = () => KC.mk.fcpo;
const myDate = ts => new Date(ts * 1000 + 11 * 3600e3).toISOString().slice(0, 10); // MYT; FCPO trading day opens with the 21:00 night session
function lastFull() { // last completed session's H/L/C (for pivots)
  const m = MK(); if (!m) return null; const q = m.q, d = myDate(q.time), at = m.at || '';
  const done = at.slice(0, 10) > d || (at.slice(0, 10) === d && +at.slice(11, 13) >= 18); // night session (21:00) already belongs to the next trading day
  if (done) return { H: q.high, L: q.low, C: q.close, d };
  let p = KC.parseD(d); do { p.setDate(p.getDate() - 1); } while (p.getDay() % 6 === 0);
  return q['close[1]'] != null ? { H: q['high[1]'], L: q['low[1]'], C: q['close[1]'], d: KC.ymd(p) } : null;
}
const liveCurve = m => m.curve.filter(c => c.c != null && ((c.oi || 0) >= 20 || (c.v || 0) > 0)); // drop untraded far months (stale prices)
KC.liveCurve = liveCurve;
const actC = () => { const m = MK(); return m && m.curve.find(c => c.k === m.active); };
const macroChg = sym => { const m = MK(), x = m && m.macro.find(z => z.sym === sym); if (!x || x.rows.length < 2) return null; const r = x.rows, n = r.length; return { x, v: r[n - 1][4], ch: (r[n - 1][4] / r[n - 2][4] - 1) * 100, rows: r }; };
function fillReal(s, quiet) {
  const lf = lastFull(), a = actC(); if (!lf) return false;
  Object.assign(s.plan, { H: lf.H, L: lf.L, C: lf.C, kontrak: a ? a.k + ' · ' + a.m + ' (kontrak aktif)' : s.plan.kontrak, src: lf.d });
  const c = macroChg('ZL=F'), b = macroChg('BZ=F'), u = macroChg('MYR=X');
  if (c) s.mac.cbot = +c.ch.toFixed(2); if (b) s.mac.brent = +b.ch.toFixed(2); if (u) s.mac.usd = +u.ch.toFixed(2);
  if (!quiet) KC.toast('Diisi daripada data sebenar sesi ' + KC.fmtDs(lf.d) + '.');
  return true;
}
const spark = (rows, W = 160, H = 40) => { const c = rows.slice(-60).map(r => r[4]), lo = Math.min(...c), hi = Math.max(...c), sp = hi - lo || 1; const pts = c.map((v, i) => `${(i / (c.length - 1) * W).toFixed(1)},${(H - 3 - (v - lo) / sp * (H - 6)).toFixed(1)}`).join(' '); const up = c[c.length - 1] >= c[0]; return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="spark"><polyline points="${pts}" fill="none" stroke="${up ? 'var(--up)' : 'var(--dn)'}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`; };
const rangeBar = (n, lo, hi, v) => { const p = hi > lo ? Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)) : 50; return `<div class="rbar"><span class="xs mut">${n}</span><span class="mono xs">${fmt(lo, 0)}</span><div class="tr"><i style="left:${p}%"></i></div><span class="mono xs">${fmt(hi, 0)}</span></div>`; };
function quote() {
  const m = MK();
  if (!m) return `<div class="card rv"><div class="empty">${KC.mk.ready ? 'Data pasaran FCPO tidak dapat dimuatkan.' : 'Memuatkan harga FCPO sebenar…'}</div></div>`;
  const q = m.q, a = actC(), up = q.change_abs >= 0, rec = q['Recommend.All'];
  const recT = rec > .5 ? 'Beli kuat' : rec > .1 ? 'Beli' : rec < -.5 ? 'Jual kuat' : rec < -.1 ? 'Jual' : 'Neutral';
  const t = (n, v, d = 0, c = '') => `<div><div class="l">${n}</div><div class="v mono ${c}">${v == null ? '—' : fmt(v, d)}</div></div>`;
  return `<div class="quote card rv">
   <div class="q-main"><div class="eyebrow">FCPO · ${esc(a ? a.k + ' · ' + a.m : 'kontrak aktif')} · RM/tan</div>
    <div class="q-px"><span class="big mono" data-count="${q.close}" data-f="int">${fmt(q.close, 0)}</span><span class="mono ${up ? 'up' : 'dn'}">${up ? '▲' : '▼'} ${fmt(Math.abs(q.change_abs), 0)} (${up ? '+' : ''}${fmt(q.change, 2)}%)</span></div>
    <div class="xs mut">Sesi ${esc(KC.fmtD(myDate(q.time)))} · ${esc(m.src)} · dikemas kini ${esc(KC.asOf(m.at))}</div>
    <div class="res" style="margin-top:18px">${t('Buka', q.open)}${t('Tinggi', q.high)}${t('Rendah', q.low)}${t('Tutup sesi lepas', q['close[1]'])}${t('Volum', q.volume)}${t('Kontrak terbuka', q.open_interest)}</div></div>
   <div class="q-side">
    <div class="eyebrow">Kedudukan dalam julat</div>
    ${rangeBar('Hari ini', q.low, q.high, q.close)}${rangeBar('1 bulan', q['Low.1M'], q['High.1M'], q.close)}${rangeBar('3 bulan', q['Low.3M'], q['High.3M'], q.close)}${rangeBar('52 minggu', q.price_52_week_low, q.price_52_week_high, q.close)}
    <div class="eyebrow" style="margin-top:18px">Teknikal harian</div>
    <div class="res tight">${t('RSI 14', q.RSI, 1, q.RSI > 70 ? 'dn' : q.RSI < 30 ? 'up' : '')}${t('ATR 14', q.ATR, 0)}${t('ADX', q.ADX, 1)}${t('EMA20', q.EMA20, 0, q.close > q.EMA20 ? 'up' : 'dn')}${t('EMA50', q.EMA50, 0, q.close > q.EMA50 ? 'up' : 'dn')}${t('EMA200', q.EMA200, 0, q.close > q.EMA200 ? 'up' : 'dn')}</div>
    <div class="row between" style="margin-top:14px"><span class="xs mut">Penarafan teknikal TradingView</span><span class="chip ${rec > .1 ? 'ok' : rec < -.1 ? 'no' : 'wait'}">${recT} · ${fmt(rec, 2)}</span></div>
   </div></div>`;
}
function market() {
  const m = MK(); if (!m) return '<div class="empty">Data pasaran belum tersedia.</div>';
  const q = m.q, pm = [['R2', q['Pivot.M.Classic.R2']], ['R1', q['Pivot.M.Classic.R1']], ['P', q['Pivot.M.Classic.Middle']], ['S1', q['Pivot.M.Classic.S1']], ['S2', q['Pivot.M.Classic.S2']]];
  const perf = [['Minggu', q['Perf.W']], ['1 bulan', q['Perf.1M']], ['3 bulan', q['Perf.3M']], ['6 bulan', q['Perf.6M']], ['Tahun ini', q['Perf.YTD']], ['1 tahun', q['Perf.Y']]];
  const mac = [['ZL=F', 'Minyak soya CBOT', 'USc/lb', 2], ['BZ=F', 'Minyak mentah Brent', 'USD/tong', 2], ['MYR=X', 'USD/MYR', 'ringgit', 4]].map(([k, n, u, d]) => { const c = macroChg(k); return c ? `<div class="card mac"><div class="row between"><span class="eyebrow">${n}</span><span class="mono xs ${c.ch >= 0 ? 'up' : 'dn'}">${c.ch >= 0 ? '+' : ''}${fmt(c.ch, 2)}%</span></div><div class="v mono">${fmt(c.v, d)} <span class="xs dim">${u}</span></div>${spark(c.rows)}<div class="xs dim">60 sesi · ${esc(KC.fmtDs(c.rows[c.rows.length - 1][0]))}</div></div>` : ''; }).join('');
  const h = (KC.mk.hist && KC.mk.hist.rows) || [];
  return `<div class="card"><div class="row between"><h3 style="margin:0">Struktur hadapan (forward curve)</h3><span class="xs dim">Harga penyelesaian setiap bulan kontrak · bar = kontrak terbuka</span></div><div class="fig" id="fCurve" style="min-height:300px;margin-top:12px"></div>
    <div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>Kontrak</th><th>Bulan</th><th class="r">Harga</th><th class="r">Ubah</th><th class="r">Tinggi</th><th class="r">Rendah</th><th class="r">Volum</th><th class="r">OI</th></tr></thead><tbody>${liveCurve(m).map(c => `<tr class="${c.k === m.active ? 'hl' : ''}"><td class="mono">${esc(c.k)}${c.k === m.active ? ' <span class="chip ok">aktif</span>' : ''}</td><td>${esc(c.m)}</td><td class="r mono">${c.c == null ? '—' : fmt(c.c, 0)}</td><td class="r mono ${c.chg >= 0 ? 'up' : 'dn'}">${c.chg == null ? '—' : (c.chg >= 0 ? '+' : '') + fmt(c.chg, 2) + '%'}</td><td class="r mono">${c.h == null ? '—' : fmt(c.h, 0)}</td><td class="r mono">${c.l == null ? '—' : fmt(c.l, 0)}</td><td class="r mono">${fmt(c.v || 0, 0)}</td><td class="r mono">${fmt(c.oi || 0, 0)}</td></tr>`).join('')}</tbody></table></div></div>
   <div class="g3" style="margin-top:18px">${mac}</div>
   <div class="g2" style="margin-top:18px">
    <div class="card"><h3>Prestasi FCPO</h3><div class="bars">${perf.map(([n, v]) => `<div class="bar" style="grid-template-columns:6em minmax(0,1fr) 5em"><span>${n}</span><div class="tr"><i style="width:${Math.min(100, Math.abs(v || 0) * 5)}%;--c:${v >= 0 ? 'var(--up)' : 'var(--dn)'}"></i></div><span class="mono xs r ${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '+' : ''}${fmt(v, 2)}%</span></div>`).join('')}</div></div>
    <div class="card"><h3>Pivot bulanan (klasik)</h3><p class="sub">Aras jangka sederhana daripada julat bulan lepas.</p><div class="scroll"><table class="t"><tbody>${pm.map(([n, v]) => `<tr><td><b>${n}</b></td><td class="r mono">${fmt(v, 0)}</td><td class="r mono ${v < q.close ? 'up' : 'dn'}">${fmt(v - q.close, 0)} mata</td></tr>`).join('')}</tbody></table></div></div></div>
   <div class="card" style="margin-top:18px"><div class="row between"><h3 style="margin:0">Rekod harian FCPO</h3><span class="xs dim">${h.length} sesi dikumpul · bertambah setiap kali data dikemas kini</span></div>
    <div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>Tarikh</th><th class="r">Buka</th><th class="r">Tinggi</th><th class="r">Rendah</th><th class="r">Tutup</th><th class="r">Julat</th><th class="r">Volum</th></tr></thead><tbody>${[...h].reverse().slice(0, 30).map(r => `<tr><td>${esc(KC.fmtD(r[0]))}</td><td class="r mono">${fmt(r[1], 0)}</td><td class="r mono">${fmt(r[2], 0)}</td><td class="r mono">${fmt(r[3], 0)}</td><td class="r mono">${fmt(r[4], 0)}</td><td class="r mono">${fmt(r[2] - r[3], 0)}</td><td class="r mono">${fmt(r[5], 0)}</td></tr>`).join('')}</tbody></table></div></div>
   <p class="note" style="margin-top:14px">Harga tertunda kira-kira 15 minit, untuk perancangan sahaja. Dalian dan data kargo tiada sumber percuma, jadi isi secara manual dalam Pelan harian.</p>`;
}
function curve(box) {
  const m = MK(); if (!m || box.clientWidth < 80) return;
  const c = liveCurve(m), W = box.clientWidth, H = box.clientHeight, ml = 56, mr = 16, mt = 18, mb = 34;
  const lo = Math.min(...c.map(x => x.c)), hi = Math.max(...c.map(x => x.c)), pad = (hi - lo) * .12 || 20, omax = Math.max(...c.map(x => x.oi || 0)) || 1;
  const x = i => ml + (i + .5) * (W - ml - mr) / c.length, y = v => mt + (hi + pad - v) / (hi - lo + 2 * pad) * (H - mt - mb), bw = Math.max(4, (W - ml - mr) / c.length * .5);
  let g = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="cvg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".35"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>`;
  for (let i = 0; i <= 3; i++) { const v = lo - pad + (hi - lo + 2 * pad) * i / 3; g += `<line x1="${ml}" x2="${W - mr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${ml - 8}" y="${y(v) + 4}" text-anchor="end" class="mono">${fmt(v, 0)}</text>`; }
  c.forEach((k, i) => { const hh = (k.oi || 0) / omax * (H - mt - mb) * .45; g += `<rect x="${x(i) - bw / 2}" y="${H - mb - hh}" width="${bw}" height="${hh}" rx="2" fill="var(--ink)" opacity="${k.k === m.active ? .35 : .1}"/>`; });
  const pts = c.map((k, i) => `${x(i).toFixed(1)},${y(k.c).toFixed(1)}`);
  g += `<polygon points="${x(0)},${H - mb} ${pts.join(' ')} ${x(c.length - 1)},${H - mb}" fill="url(#cvg)"/><path class="ln" style="--len:${W * 2}" d="M${pts.join(' L')}" fill="none" stroke="var(--acc)" stroke-width="2.2"/>`;
  const step = Math.ceil(c.length / (W < 560 ? 5 : 12));
  c.forEach((k, i) => { const a = k.k === m.active; g += `<circle cx="${x(i)}" cy="${y(k.c)}" r="${a ? 6 : 3}" fill="${a ? 'var(--acc)' : 'var(--bg)'}" stroke="var(--acc)" stroke-width="1.5"/>`; if (a) g += `<text x="${x(i)}" y="${y(k.c) - 12}" text-anchor="middle" class="mono" style="fill:var(--ink);font-weight:600">${fmt(k.c, 0)}</text>`; if (i % step === 0 || a) g += `<text x="${x(i)}" y="${H - 12}" text-anchor="middle" style="font-size:11px${a ? ';fill:var(--acc)' : ''}">${esc(k.m.replace(' 20', " '"))}</text>`; });
  box.innerHTML = g + '</svg>';
}

let tab = 'pasaran';
function render(el) {
  const s = S(), pv = pivots(s.plan), z = sizing(s.size), st = stats(s.trades), sn = sessionNow();
  if (s.chk.date !== today()) { s.chk = { date: today(), on: {} }; }
  if (s._contoh && MK() && s.plan.src !== (lastFull() || {}).d) { fillReal(s, true); return render(el); }
  const mac = s.mac, score = num(mac.dce) * .4 + num(mac.cbot) * .25 + num(mac.brent) * .15 + num(mac.usd) * .5 + num(mac.eksport) * .04;
  const td = s.trades.filter(t => t.date === today()), tdP = td.reduce((a, t) => a + pnl(t), 0);
  let consec = 0; for (const t of [...td].reverse()) { if (pnl(t) <= 0) consec++; else break; }
  const stop = (s.rules.maxLoss && -tdP >= num(s.rules.maxLoss)) || td.length >= num(s.rules.maxTrades) || consec >= num(s.rules.maxConsec);
  const mon = today().slice(0, 7), mT = s.trades.filter(t => t.date.startsWith(mon)), mS = stats(mT);
  const done = CHECK.filter(c => s.chk.on[c[0]]).length;
  el.innerHTML = `
  <header class="hero-s rv"><div class="row between" style="align-items:flex-end"><div><div class="eyebrow">04 — Meja FCPO · Bursa Malaysia Derivatives</div>
   <h1 class="display">Rancang dagangan.<br><em>Dagang pelan.</em></h1>
   <p class="lede">Niaga hadapan minyak sawit mentah. 1 kontrak = 25 tan · 1 mata = RM25 · had harga harian ±10%.</p></div>
   <div style="text-align:right"><div class="live ${sn.open ? 'on' : ''}"><i></i><b id="fSess">${esc(sn.txt)}</b></div><div class="xs dim" id="fClock" style="margin-top:6px">Waktu Malaysia ${KC.pad(sn.t.h)}:${KC.pad(sn.t.m)}</div></div></div></header>
  ${quote()}
  <div class="g4 rv" style="margin-top:18px">
   <div class="card kpi"><div class="l">P/L bersih bulan ini${s._contoh ? ' · contoh' : ''}</div><div class="v ${mS.net >= 0 ? 'up' : 'dn'}" data-count="${mS.net}" data-f="rm0">0</div><div class="d">${mS.n} dagangan · keseluruhan ${RM(st.net, 0)}</div></div>
   <div class="card kpi"><div class="l">Kadar menang</div><div class="v" data-count="${st.win}" data-f="pct">0</div><div class="d">Purata menang ${RM(st.avgW, 0)} · rugi ${RM(st.avgL, 0)}</div></div>
   <div class="card kpi"><div class="l">Jangkaan / dagangan</div><div class="v ${st.expR >= 0 ? 'up' : 'dn'}">${st.expR >= 0 ? '+' : ''}${fmt(st.expR, 2)}R</div><div class="d">${RM(st.exp, 0)} selepas fi</div></div>
   <div class="card kpi"><div class="l">Faktor untung · DD maks</div><div class="v">${st.pf === Infinity ? '∞' : fmt(st.pf, 2)}</div><div class="d dn">Susutan maksimum ${RM(st.dd, 0)}</div></div>
  </div>

  <div class="card rv" style="margin-top:18px">
   <div class="row between"><h3 style="margin:0">Sesi hari ini (MYT)</h3><span class="chip ${stop ? 'no' : 'ok'}">${stop ? 'BERHENTI: had risiko harian dicapai' : 'Boleh berdagang ikut pelan'}</span></div>
   <div class="sess" id="fTl" style="margin-top:14px"></div>
   <div class="row xs mut" style="margin-top:10px;gap:18px"><span>Hari ini: <b class="mono ${tdP >= 0 ? 'up' : 'dn'}">${RM(tdP, 0)}</b> / had −${RM(num(s.rules.maxLoss), 0).slice(3)}</span><span>Dagangan ${td.length}/${s.rules.maxTrades}</span><span>Rugi berturut ${consec}/${s.rules.maxConsec}</span></div>
  </div>

  <div class="tabs rv" style="margin-top:22px" role="tablist">${[['pasaran', 'Pasaran'], ['pelan', 'Pelan harian'], ['saiz', 'Saiz posisi'], ['jurnal', 'Jurnal & prestasi'], ['buku', 'Buku setup'], ['risiko', 'Peraturan risiko']].map(([k, n]) => `<button role="tab" class="${tab === k ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
  <div id="fBody" class="rv">${body(s, pv, z, st, score, done)}</div>`;
  bind(el); draw();
}

function body(s, pv, z, st, score, done) {
  const p = s.plan, inp = (g, k, v, ph = '', t = 'text') => `<input class="in" data-g="${g}" data-k="${k}" ${t === 'num' ? 'inputmode="decimal"' : ''} value="${esc(v)}" placeholder="${esc(ph)}">`;
  if (tab === 'pasaran') return market();
  if (tab === 'pelan') return `<div class="split" style="grid-template-columns:minmax(0,6fr) minmax(0,5fr)">
   <div class="card"><div class="row between"><h3 style="margin:0">Tangga harga</h3><span class="xs dim">Pivot klasik daripada H/L/C ${p.src ? 'sesi ' + esc(fmtDs(p.src)) : 'semalam'} + posisi dirancang</span></div><div class="fig ladder" id="fLad" style="margin-top:12px"></div></div>
   <div class="stack">
    <div class="card"><h3>Pelan hari ini · ${esc(fmtD(today()))}</h3>
     <div class="form">
      <label class="fld full"><span>Kontrak</span>${inp('plan', 'kontrak', p.kontrak, 'FCPO bulan ketiga')}</label>
      <div class="fld full"><span>Bias</span><div class="seg" id="fBias">${['Bearish', 'Neutral', 'Bullish'].map(b => `<button type="button" class="${p.bias === b ? 'on' : ''}">${b}</button>`).join('')}</div></div>
      <div class="fld full"><button type="button" class="btn sm" id="fReal" ${MK() ? '' : 'disabled'}>Isi daripada data sebenar (sesi lengkap terakhir + CBOT, Brent, USD/MYR)</button></div>
      <label class="fld"><span>Tinggi semalam</span>${inp('plan', 'H', p.H, '4168', 'num')}</label>
      <label class="fld"><span>Rendah semalam</span>${inp('plan', 'L', p.L, '4102', 'num')}</label>
      <label class="fld"><span>Tutup / penyelesaian</span>${inp('plan', 'C', p.C, '4141', 'num')}</label>
      <div class="fld"><span>Pivot (P)</span><div class="in mono" style="display:flex;align-items:center">${pv ? fmt(pv.P, 0) : '—'}</div></div>
      <label class="fld full"><span>Senario A</span><textarea class="in" rows="2" data-g="plan" data-k="scenA">${esc(p.scenA)}</textarea></label>
      <label class="fld full"><span>Senario B</span><textarea class="in" rows="2" data-g="plan" data-k="scenB">${esc(p.scenB)}</textarea></label>
      <label class="fld full"><span>Batal pelan jika</span>${inp('plan', 'batal', p.batal)}</label>
     </div></div>
   </div></div>
   <div class="g2" style="margin-top:18px">
    <div class="card"><div class="row between"><h3 style="margin:0">Semakan pra-pasaran</h3><span class="chip ${done === CHECK.length ? 'ok' : 'wait'}">${done}/${CHECK.length}</span></div>
     <div class="chk" style="margin-top:14px">${CHECK.map(([k, t, d]) => `<label><input type="checkbox" data-chk="${k}" ${s.chk.on[k] ? 'checked' : ''}><span><b style="font-weight:500">${t}</b><br><span class="s">${d}</span></span></label>`).join('')}</div></div>
    <div class="card"><h3>Faktor luar (perubahan % semalaman)</h3><p class="sub">CBOT, Brent dan USD/MYR diisi daripada Yahoo Finance (perubahan harian sebenar); Dalian dan kargo isi sendiri. Skor ialah panduan kasar, bukan isyarat.</p>
     <div class="form">
      <label class="fld"><span>Dalian palm olein %</span>${inp('mac', 'dce', s.mac.dce, '0.8', 'num')}</label>
      <label class="fld"><span>CBOT soyoil %</span>${inp('mac', 'cbot', s.mac.cbot, '-0.3', 'num')}</label>
      <label class="fld"><span>Brent %</span>${inp('mac', 'brent', s.mac.brent, '1.1', 'num')}</label>
      <label class="fld"><span>USD/MYR % (+ ringgit lemah)</span>${inp('mac', 'usd', s.mac.usd, '0.2', 'num')}</label>
      <label class="fld full"><span>Eksport kargo bulan ke bulan %</span>${inp('mac', 'eksport', s.mac.eksport, '4.5', 'num')}</label>
     </div>
     <div style="margin-top:16px"><div class="row between xs mut"><span>Condong turun</span><b class="mono ${score > .2 ? 'up' : score < -.2 ? 'dn' : ''}">${score >= 0 ? '+' : ''}${fmt(score, 2)}</b><span>Condong naik</span></div>
      <div style="position:relative;height:12px;border-radius:12px;margin-top:6px;background:linear-gradient(90deg,var(--coral),#2a2420 50%,var(--up))"><i style="position:absolute;top:-5px;width:4px;height:22px;border-radius:3px;background:#fff;left:calc(${Math.max(0, Math.min(100, 50 + score / 2 * 50))}% - 2px);transition:left .8s var(--ease)"></i></div></div>
    </div></div>`;
  if (tab === 'saiz') { const zz = s.size; return `<div class="split">
   <div class="card"><h3>Input</h3><div class="form">
    <label class="fld"><span>Modal akaun (RM)</span>${inp('size', 'modal', zz.modal, '60000', 'num')}</label>
    <label class="fld"><span>Risiko setiap dagangan %</span>${inp('size', 'risk', zz.risk, '1', 'num')}</label>
    <label class="fld"><span>Harga masuk</span>${inp('size', 'entry', zz.entry, '4150', 'num')}</label>
    <label class="fld"><span>Harga henti</span>${inp('size', 'stop', zz.stop, '4128', 'num')}</label>
    <label class="fld"><span>Harga sasaran</span>${inp('size', 'target', zz.target, '4190', 'num')}</label>
    <label class="fld"><span>Fi pergi balik / kontrak (RM)</span>${inp('size', 'fee', zz.fee, '30', 'num')}</label>
    <label class="fld full"><span>Margin awal / kontrak (RM) · semak kadar semasa Bursa</span>${inp('size', 'margin', zz.margin, '6000', 'num')}</label>
   </div></div>
   <div class="card"><div class="xs mut">Bilangan kontrak dibenarkan</div><div class="big ${z.ct ? 'lime' : 'dn'}" id="zCt">${z.ct}</div>
    <p class="mut sm" style="margin:8px 0 16px">${z.long ? 'Beli' : 'Jual'} · risiko ${fmt(z.riskPts, 0)} mata (${RM(z.perCt, 0)} / kontrak termasuk fi) · bajet risiko ${RM(z.budget, 0)}</p>
    <div class="res"><div><div class="l">Risiko sebenar</div><div class="v dn">${RM(z.risk, 0)}</div></div><div><div class="l">Ganjaran pada sasaran</div><div class="v up">${RM(z.reward, 0)}</div></div><div><div class="l">Nisbah R:R</div><div class="v">1 : ${fmt(z.rr, 2)}</div></div><div><div class="l">Margin diperlukan</div><div class="v">${RM(z.margin, 0)}</div></div><div><div class="l">% modal dalam margin</div><div class="v">${fmt(num(zz.modal) ? z.margin / num(zz.modal) * 100 : 0, 1)}%</div></div><div><div class="l">Kadar menang pulang modal</div><div class="v">${fmt(z.rr ? 100 / (1 + z.rr) : 0, 0)}%</div></div></div>
    ${z.rr && z.rr < 1.5 ? '<p class="note" style="margin-top:12px;color:var(--gold)">R:R bawah 1.5. Pertimbang sasaran lebih jauh atau henti lebih ketat.</p>' : ''}
    ${z.ct === 0 && z.perCt ? '<p class="note" style="margin-top:12px;color:var(--coral)">Risiko satu kontrak melebihi bajet. Kecilkan jarak henti atau langkau dagangan ini.</p>' : ''}
    <button class="btn" style="margin-top:16px" id="zToJ">Rekod sebagai dagangan</button>
   </div></div>`; }
  if (tab === 'jurnal') {
    const by = (k, list) => list.map(n => { const tr = s.trades.filter(t => t[k] === n); return [n, tr.reduce((a, t) => a + pnl(t), 0), tr.length, tr.length ? tr.filter(t => pnl(t) > 0).length / tr.length * 100 : 0]; }).filter(x => x[2]);
    const bs = by('setup', SETUPS), bss = by('sess', SESI), mx = Math.max(1, ...bs.concat(bss).map(x => Math.abs(x[1])));
    const bars = arr => arr.map(([n, v, c, w]) => `<div class="bar" style="grid-template-columns:minmax(0,9em) minmax(0,1fr) auto"><span>${esc(n)} <span class="dim">· ${c}</span></span><div class="tr"><i style="width:${Math.abs(v) / mx * 100}%;--c:${v >= 0 ? 'var(--up)' : 'var(--coral)'}"></i></div><span class="mono xs nw ${v >= 0 ? 'up' : 'dn'}">${RM(v, 0)} · ${fmt(w, 0)}%</span></div>`).join('');
    const tr = [...s.trades].sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="card"><div class="row between"><h3 style="margin:0">Lengkung ekuiti</h3><span class="xs dim">P/L kumulatif selepas fi · ${st.n} dagangan</span></div><div class="fig draw" id="fEq" style="min-height:260px;margin-top:10px"></div></div>
    <div class="g2" style="margin-top:18px"><div class="card"><h3>Ikut setup</h3><div class="bars">${bars(bs) || '<div class="empty">Tiada data</div>'}</div></div><div class="card"><h3>Ikut sesi</h3><div class="bars">${bars(bss) || '<div class="empty">Tiada data</div>'}</div></div></div>
    <div class="card" style="margin-top:18px"><h3>Tambah dagangan</h3>
     <form class="form" id="tForm" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
      <label class="fld"><span>Tarikh</span><input class="in" type="date" name="date" value="${today()}"></label>
      <label class="fld"><span>Arah</span><select class="in" name="dir"><option>Beli</option><option>Jual</option></select></label>
      <label class="fld"><span>Kontrak</span><input class="in" name="ct" inputmode="numeric" value="${sizing(s.size).ct || 1}"></label>
      <label class="fld"><span>Harga masuk</span><input class="in" name="entry" inputmode="decimal" value="${esc(s.size.entry)}"></label>
      <label class="fld"><span>Harga henti</span><input class="in" name="stop" inputmode="decimal" value="${esc(s.size.stop)}"></label>
      <label class="fld"><span>Harga keluar</span><input class="in" name="exit" inputmode="decimal" required></label>
      <label class="fld"><span>Setup</span><select class="in" name="setup">${SETUPS.map(x => `<option>${x}</option>`).join('')}</select></label>
      <label class="fld"><span>Sesi</span><select class="in" name="sess">${SESI.map(x => `<option>${x}</option>`).join('')}</select></label>
      <label class="fld"><span>Jumlah fi (RM)</span><input class="in" name="fee" inputmode="decimal" value="${num(s.size.fee) || 0}"></label>
      <label class="fld" style="grid-column:span 2"><span>Catatan pelaksanaan</span><input class="in" name="note" placeholder="Ikut pelan? Emosi?"></label>
      <div class="fld" style="justify-content:flex-end"><span id="tPrev" class="mono xs">P/L: —</span><button class="btn pri">Kira dan simpan</button></div>
     </form></div>
    <div class="card" style="margin-top:18px"><div class="row between"><h3 style="margin:0">Log dagangan</h3><button class="btn sm" id="tCsv">Eksport CSV</button></div>
     <div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>Tarikh</th><th>Arah</th><th class="r">Kt</th><th class="r">Masuk</th><th class="r">Keluar</th><th class="r">R</th><th class="r">P/L bersih</th><th>Setup</th><th>Sesi</th><th>Catatan</th><th></th></tr></thead>
     <tbody>${tr.map(t => `<tr><td class="nw">${esc(fmtDs(t.date))}</td><td><span class="chip ${t.dir === 'Beli' ? 'ok' : 'no'}">${esc(t.dir)}</span></td><td class="r mono">${esc(t.ct)}</td><td class="r mono">${fmt(num(t.entry), 0)}</td><td class="r mono">${fmt(num(t.exit), 0)}</td><td class="r mono ${rmul(t) >= 0 ? 'up' : 'dn'}">${fmt(rmul(t), 1)}</td><td class="r mono nw ${pnl(t) >= 0 ? 'up' : 'dn'}">${RM(pnl(t), 0)}</td><td class="nw">${esc(t.setup)}</td><td>${esc(t.sess)}</td><td class="mut xs">${esc(t.note)}</td><td><button class="btn sm dang" data-del="${t.id}" aria-label="Padam">✕</button></td></tr>`).join('') || `<tr><td colspan="11"><div class="empty">Belum ada dagangan.</div></td></tr>`}</tbody></table></div></div>`;
  }
  if (tab === 'buku') return `<div class="g3">${SETUPS.map(n => { const tr = s.trades.filter(t => t.setup === n), ss = stats(tr); return `<div class="card"><div class="row between"><h3 style="margin:0">${n}</h3><span class="chip ${ss.net >= 0 ? 'ok' : 'no'}">${tr.length ? fmt(ss.win, 0) + '% menang' : 'tiada data'}</span></div><ol style="margin:14px 0 0;padding-left:1.2em;color:var(--mut)">${PLAY[n].map(x => `<li style="margin-bottom:6px">${x}</li>`).join('')}</ol><div class="sep"></div><div class="row between xs"><span class="mut">${tr.length} dagangan</span><span class="mono ${ss.net >= 0 ? 'up' : 'dn'}">${RM(ss.net, 0)} · ${ss.expR >= 0 ? '+' : ''}${fmt(ss.expR, 2)}R</span></div></div>`; }).join('')}</div>`;
  return `<div class="g2"><div class="card"><h3>Had harian</h3><div class="form">
    <label class="fld"><span>Had rugi harian (RM)</span>${inp('rules', 'maxLoss', s.rules.maxLoss, '1500', 'num')}</label>
    <label class="fld"><span>Dagangan maksimum sehari</span>${inp('rules', 'maxTrades', s.rules.maxTrades, '3', 'num')}</label>
    <label class="fld"><span>Berhenti selepas rugi berturut</span>${inp('rules', 'maxConsec', s.rules.maxConsec, '2', 'num')}</label></div>
    <p class="note" style="margin-top:12px">Status di bahagian Sesi hari ini bertukar merah sebaik salah satu had dicapai.</p></div>
   <div class="card"><h3>Prinsip pedagang profesional</h3><ul style="margin:0;padding-left:1.2em;color:var(--mut)">
    <li>Risiko 0.5–1% modal setiap dagangan; jangan tambah posisi yang rugi.</li><li>Pelan ditulis sebelum 10:30. Tiada pelan, tiada dagangan.</li><li>Elakkan bulan hampir matang; dagangan aktif biasanya pada bulan ketiga.</li><li>Kecilkan saiz pada hari data MPOB dan kargo.</li><li>Semak jurnal setiap Jumaat: setup mana memberi jangkaan positif.</li><li>Pastikan margin akaun cukup untuk pergerakan had harian.</li></ul>
    <p class="note" style="margin-top:12px">Alat latihan dan perancangan peribadi; bukan nasihat pelaburan.</p></div></div>`;
}

function timeline() {
  const el = $('#fTl'); if (!el) return;
  const a = 9 * 60, b = 24 * 60, x = m => (m - a) / (b - a) * 100, sn = sessionNow();
  const seg = [[630, 750, 'Pagi'], [870, 1080, 'Petang'], [1260, 1410, 'Malam']];
  el.innerHTML = seg.map(([s, e, n], i) => `<i class="${i === 2 ? 'n' : ''}" style="left:${x(s)}%;width:${x(e) - x(s)}%" title="${n}"></i>`).join('') + [9, 12, 15, 18, 21, 24].map(h => `<span style="left:${Math.min(97, Math.max(3, x(h * 60)))}%">${h === 24 ? '00' : h}:00</span>`).join('') + (sn.t.mins >= a ? `<b style="left:${x(sn.t.mins)}%"></b>` : '');
  const ss = $('#fSess'); if (ss) { ss.textContent = sn.txt; ss.parentElement.classList.toggle('on', sn.open); }
  const c = $('#fClock'); if (c) c.textContent = `Waktu Malaysia ${KC.pad(sn.t.h)}:${KC.pad(sn.t.m)}`;
}
let roL, roE, roC;
function draw() {
  timeline();
  const lad = $('#fLad');
  if (lad) { roL && roL.disconnect(); roL = new ResizeObserver(() => ladder(lad)); roL.observe(lad); }
  const cv = $('#fCurve');
  if (cv) { roC && roC.disconnect(); roC = new ResizeObserver(() => curve(cv)); roC.observe(cv); }
  const eq = $('#fEq');
  if (eq) { roE && roE.disconnect(); roE = new ResizeObserver(() => equity(eq)); roE.observe(eq); }
}
function ladder(box) {
  if (box.clientWidth < 80) return;
  const s = S(), pv = pivots(s.plan), z = s.size, W = box.clientWidth, H = Math.max(420, box.clientHeight);
  const lv = [];
  if (pv) [['R2', pv.R2, 'var(--mut)'], ['R1', pv.R1, 'var(--mut)'], ['P', pv.P, 'var(--teal)'], ['S1', pv.S1, 'var(--mut)'], ['S2', pv.S2, 'var(--mut)'], ['Tutup', pv.C, 'var(--gold)']].forEach(x => lv.push(x));
  const E = num(z.entry), St = num(z.stop), T = num(z.target);
  const all = lv.map(x => x[1]).concat([E, St, T].filter(Boolean));
  if (!all.length) { box.innerHTML = '<div class="empty" style="position:absolute;inset:0;display:grid;place-items:center">Isi tinggi, rendah dan tutup semalam.</div>'; return; }
  let lo = Math.min(...all), hi = Math.max(...all); const pad = (hi - lo) * .12 || 10; lo -= pad; hi += pad;
  const top = 16, bot = H - 16, y = v => top + (hi - v) / (hi - lo) * (bot - top), xl = 56, xr = W - 78;
  const narrow = W < 420;
  let g = `<svg viewBox="0 0 ${W} ${H}" aria-label="Tangga harga">`;
  // price ticks
  const step = [5, 10, 20, 25, 50, 100].find(s2 => (hi - lo) / s2 <= 10) || 100;
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) g += `<line x1="${xl}" x2="${xr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/>`;
  if (E && St) { const y1 = y(Math.max(E, St)), y2 = y(Math.min(E, St)); g += `<rect x="${xl}" y="${y1}" width="${xr - xl}" height="${y2 - y1}" fill="var(--coral)" opacity=".16"><animate attributeName="opacity" from="0" to=".16" dur=".8s"/></rect>`; }
  if (E && T) { const y1 = y(Math.max(E, T)), y2 = y(Math.min(E, T)); g += `<rect x="${xl}" y="${y1}" width="${xr - xl}" height="${y2 - y1}" fill="var(--up)" opacity=".12"><animate attributeName="opacity" from="0" to=".12" dur=".8s"/></rect>`; }
  const used = [], usedR = [];
  const rlab = yy => { let t = yy; while (usedR.some(u => Math.abs(u - t) < 15)) t += 15; usedR.push(t); return t; };
  const lab = (yy) => { let t = yy; while (used.some(u => Math.abs(u - t) < 15)) t += 15; used.push(t); return t; };
  lv.forEach(([n, v, c]) => { const yy = y(v), ty = lab(yy); g += `<line x1="${xl}" x2="${xr}" y1="${yy}" y2="${yy}" stroke="${c}" stroke-width="1.5" stroke-dasharray="${n === 'Tutup' ? '2 4' : '6 5'}"/><text x="${xl - 8}" y="${ty + 4}" text-anchor="end" style="fill:${c};font-weight:600">${n}</text><text x="${xr + 8}" y="${rlab(yy) + 4}" class="mono" style="fill:${c}">${fmt(v, 0)}</text>`; });
  [['Masuk', E, 'var(--lime)'], ['Henti', St, 'var(--coral)'], ['Sasaran', T, 'var(--up)']].forEach(([n, v, c]) => { if (!v) return; const yy = y(v); g += `<line x1="${xl}" x2="${xr}" y1="${yy}" y2="${yy}" stroke="${c}" stroke-width="2.5"/><rect x="${xl + 8}" y="${yy - 11}" rx="6" width="${narrow ? 92 : 118}" height="22" fill="${c}"/><text x="${xl + 16}" y="${yy + 4}" style="fill:#150903;font-weight:700">${n} ${fmt(v, 0)}</text>`; });
  const zz = sizing(z);
  if (zz.rr) g += `<text x="${xr - 6}" y="${top + 14}" text-anchor="end" style="font-size:13px;fill:var(--ink);font-weight:600;paint-order:stroke;stroke:var(--pan);stroke-width:4px">R:R 1 : ${fmt(zz.rr, 2)} · ${zz.ct} kontrak</text>`;
  box.innerHTML = g + '</svg>';
}
function equity(box) {
  if (box.clientWidth < 80) return;
  const st = stats(S().trades), c = st.curve, W = box.clientWidth, H = box.clientHeight;
  if (c.length < 2) { box.innerHTML = '<div class="empty" style="position:absolute;inset:0;display:grid;place-items:center">Rekod sekurang-kurangnya dua dagangan.</div>'; return; }
  const ml = 64, mr = 16, mt = 14, mb = 28, vals = c.map(p => p.eq).concat(0), lo = Math.min(...vals), hi = Math.max(...vals), sp = hi - lo || 1;
  const x = i => ml + i / (c.length - 1) * (W - ml - mr), y = v => mt + (hi - v) / sp * (H - mt - mb);
  const pts = c.map((p, i) => `${x(i).toFixed(1)},${y(p.eq).toFixed(1)}`).join(' ');
  let g = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="eqg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--lime)" stop-opacity=".35"/><stop offset="1" stop-color="var(--lime)" stop-opacity="0"/></linearGradient></defs>`;
  [hi, (hi + lo) / 2, lo].forEach(v => g += `<line x1="${ml}" x2="${W - mr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${ml - 8}" y="${y(v) + 4}" text-anchor="end" class="mono">${fmt(v, 0)}</text>`);
  g += `<line x1="${ml}" x2="${W - mr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line2)" stroke-dasharray="4 4"/>`;
  g += `<polygon points="${x(0)},${y(Math.min(0, lo))} ${pts} ${x(c.length - 1)},${y(Math.min(0, lo))}" fill="url(#eqg)"/>`;
  g += `<path class="ln" style="--len:${Math.ceil(W * 3)}" d="M${pts.replace(/ /g, ' L')}" fill="none" stroke="var(--lime)" stroke-width="2.5" stroke-linejoin="round"/>`;
  const last = c[c.length - 1];
  g += `<circle cx="${x(c.length - 1)}" cy="${y(last.eq)}" r="5" fill="var(--lime)"/>`;
  const step = W < 520 ? Math.ceil(c.length / 3) : Math.ceil(c.length / 6);
  c.forEach((p, i) => { if (i % step === 0) g += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(fmtDs(p.d))}</text>`; });
  box.innerHTML = g + '</svg>';
}

let iT;
function bind(el) {
  const s = S();
  $$('[data-tab]', el).forEach(b => b.onclick = () => { tab = b.dataset.tab; KC.rerender(true); });
  el.oninput = e => {
    const t = e.target; if (!t.dataset.g) return;
    const g = s[t.dataset.g]; g[t.dataset.k] = t.tagName === 'TEXTAREA' || ['kontrak', 'batal'].includes(t.dataset.k) ? t.value : (t.value === '' ? '' : num(t.value));
    save(); clearTimeout(iT);
    iT = setTimeout(() => { if (['plan', 'size'].includes(t.dataset.g) && !['scenA', 'scenB', 'batal', 'kontrak'].includes(t.dataset.k)) { const id = t.dataset.g + t.dataset.k, pos = t.selectionStart; KC.rerender(true); const n = $(`[data-g="${t.dataset.g}"][data-k="${t.dataset.k}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { } } } }, 700);
  };
  el.onchange = e => {
    const t = e.target;
    if (t.dataset.chk) { s.chk.on[t.dataset.chk] = t.checked; s.chk.date = today(); save(); KC.rerender(true); }
    else if (t.dataset.g === 'mac' || t.dataset.g === 'rules') KC.rerender(true);
  };
  const bias = $('#fBias', el); if (bias) bias.onclick = e => { const b = e.target.closest('button'); if (!b) return; s.plan.bias = b.textContent; save(); KC.rerender(true); };
  const fr = $('#fReal', el); if (fr) fr.onclick = () => { if (fillReal(s)) { save(); KC.rerender(true); } };
  const zt = $('#zToJ', el); if (zt) zt.onclick = () => { tab = 'jurnal'; KC.rerender(true); $('#tForm [name=exit]')?.focus(); };
  const f = $('#tForm', el);
  if (f) {
    const prev = () => { const d = Object.fromEntries(new FormData(f)); const p = d.exit ? pnl(d) : null; $('#tPrev').innerHTML = p == null ? 'P/L: —' : `P/L: <b class="${p >= 0 ? 'up' : 'dn'}">${RM(p, 0)}</b> · ${fmt(rmul(d), 2)}R`; };
    f.oninput = prev;
    f.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); ['ct', 'entry', 'stop', 'exit', 'fee'].forEach(k => d[k] = num(d[k])); d.fee = d.fee; d.id = uid(); if (!d.entry || !d.exit) { KC.toast('Isi harga masuk dan keluar.'); return; } s.trades.push(d); save(); KC.rerender(true); KC.toast('Dagangan disimpan: ' + RM(pnl(d), 0)); };
  }
  el.onclick = e => {
    const b = e.target.closest('[data-del]'); if (b) { KC.confirm('Padam dagangan?', 'Rekod ini akan dibuang daripada jurnal.', () => { s.trades = s.trades.filter(t => t.id !== b.dataset.del); save(); KC.rerender(true); }, 'Padam'); return; }
    if (e.target.id === 'tCsv') KC.download('jurnal-fcpo.csv', KC.csv([['Tarikh', 'Arah', 'Kontrak', 'Masuk', 'Henti', 'Keluar', 'Fi', 'P/L bersih', 'R', 'Setup', 'Sesi', 'Catatan'], ...s.trades.map(t => [t.date, t.dir, t.ct, t.entry, t.stop, t.exit, t.fee, pnl(t).toFixed(2), rmul(t).toFixed(2), t.setup, t.sess, t.note])]));
  };
}

KC.views.fcpo = { key: KEY, render, blank, tick: timeline, stats: () => { const s = S(), mon = today().slice(0, 7); return { all: stats(s.trades), mon: stats(s.trades.filter(t => t.date.startsWith(mon))), sess: sessionNow(), q: MK() && MK().q, act: actC() }; } };
}

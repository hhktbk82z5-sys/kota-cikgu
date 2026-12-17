/* Kota Cikgu — Meja Saham: technical radar on practice or pasted data */
{
const { $, $$, esc, num, fmt, RM, uid, today, parseD, ymd, fmtD, fmtDs, store } = KC;
const KEY = 'saham';

const def = () => ({ _contoh: true, sel: '1155.KL', wl: [], plan: { modal: 20000, risk: 1, kos: .15 } });
const blank = () => ({ sel: '', wl: [], plan: { modal: 20000, risk: 1, kos: .15 } });
store.reg(KEY, def);
const S = () => { const s = store.get(KEY); if (s.wl.some(w => w.sim)) s.wl = s.wl.filter(w => !w.sim); return s; };
const save = () => { delete S()._contoh; store.save(KEY); };

/* indicators */
function ema(arr, n) { const k = 2 / (n + 1), out = []; arr.forEach((v, i) => out.push(i ? v * k + out[i - 1] * (1 - k) : v)); return out; }
function rsi(cl, n = 14) {
  const out = Array(cl.length).fill(null); let g = 0, l = 0;
  for (let i = 1; i < cl.length; i++) {
    const ch = cl[i] - cl[i - 1], up = Math.max(ch, 0), dn = Math.max(-ch, 0);
    if (i <= n) { g += up / n; l += dn / n; if (i === n) out[i] = l ? 100 - 100 / (1 + g / l) : 100; }
    else { g = (g * (n - 1) + up) / n; l = (l * (n - 1) + dn) / n; out[i] = l ? 100 - 100 / (1 + g / l) : 100; }
  }
  return out;
}
const wk = s => { const d = parseD(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
function calc(rows) {
  const C = rows.map(r => r[4]), E = ema(C, 25);
  const wkeys = [], wclose = {}; rows.forEach(r => { const k = wk(r[0]); if (!(k in wclose)) wkeys.push(k); wclose[k] = r[4]; });
  const wr = rsi(wkeys.map(k => wclose[k])), wmap = {}; wkeys.forEach((k, i) => wmap[k] = wr[i]);
  return rows.map((r, i) => {
    const prev = rows.slice(Math.max(0, i - 20), i);
    const res = prev.length ? Math.max(...prev.map(x => x[2])) : r[2], sup = prev.length ? Math.min(...prev.map(x => x[3])) : r[3];
    const av = prev.length ? prev.reduce((a, x) => a + x[5], 0) / prev.length : r[5];
    return { ema: E[i], rsiW: wmap[wk(r[0])], vrel: av ? r[5] / av : 0, res, sup };
  });
}
function checks(r, k) {
  return [
    ['Penutupan melepasi paras tertinggi 20 sesi terdahulu', r[4] > k.res, fmt(r[4], 3) + ' vs ' + fmt(k.res, 3)],
    ['Harga menyentuh EMA25 dan tutup di atas', r[3] <= k.ema * 1.005 && r[4] > k.ema, 'Rendah ' + fmt(r[3], 3) + ' · EMA ' + fmt(k.ema, 3)],
    ['RSI mingguan antara 60 hingga 80', k.rsiW != null && k.rsiW >= 60 && k.rsiW <= 80, k.rsiW == null ? 'data belum cukup' : fmt(k.rsiW, 1)],
    ['Volum sekurang-kurangnya 1.5× purata 20 hari', k.vrel >= 1.5, fmt(k.vrel, 2) + '×']
  ];
}
const FIB = [.382, .5, .618];

let tab = 'radar', idx = null, fibOn = [true, true, true], scr = 'Semua', sec = 'Semua sektor', cache = {};
let realC = null, realAt = null;
const real = () => {
  const m = KC.mk.saham; if (!m) return [];
  if (realAt !== m.at) { realAt = m.at; realC = m.list.filter(x => x.rows.length > 40).map(x => ({ id: x.sym, name: x.short, code: x.sym === '^KLSE' ? 'FBMKLCI' : x.sym.replace('.KL', ''), sec: x.sec, rows: x.rows, real: true, hi52: x.hi52, lo52: x.lo52, full: x.name })); }
  return realC;
};
const all = () => real().concat(S().wl);
const cur = () => { const s = S(), L = all(); return L.find(w => w.id === s.sel) || L.find(w => w.id === '1155.KL') || L[0]; };
const label = w => w.real ? w.name + ' · ' + w.code : w.name;
const chg = w => { const r = w.rows, n = r.length; return n > 1 ? (r[n - 1][4] / r[n - 2][4] - 1) * 100 : 0; };
const p3 = v => fmt(v, v >= 100 ? 2 : 3);
const K = w => { if (!w) return []; const key = w.id + ':' + w.rows.length + ':' + (w.rows[w.rows.length - 1] || [])[0]; if (!cache[key]) cache[key] = calc(w.rows); return cache[key]; };

function render(el) {
  const s = S(), w = cur();
  const mk = KC.mk.saham, L = all();
  const sel = `<select class="in" id="sSel" style="width:auto;max-width:100%">${[...new Set(real().map(x => x.sec))].map(g => `<optgroup label="${esc(g)}">${real().filter(x => x.sec === g).map(x => `<option value="${esc(x.id)}" ${w && x.id === w.id ? 'selected' : ''}>${esc(label(x))}</option>`).join('')}</optgroup>`).join('')}${s.wl.length ? `<optgroup label="Kaunter anda (CSV)">${s.wl.map(x => `<option value="${esc(x.id)}" ${w && x.id === w.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : ''}</select>`;
  el.innerHTML = `
  <header class="hero-s rv"><div class="eyebrow">03 — Meja saham · Bursa Malaysia</div>
   <h1 class="display">Baca pasaran.<br><em>Bukan khabar angin.</em></h1>
   <div class="row" style="gap:10px;margin-top:18px">${mk ? `<span class="chip ok live-dot">Data sebenar</span><span class="chip">${esc(mk.src)}</span><span class="chip">Setakat ${esc(KC.asOf(mk.at))}</span>` : KC.mk.ready ? '<span class="chip no">Data pasaran tidak dapat dimuatkan</span>' : '<span class="chip wait">Memuatkan data pasaran…</span>'}</div></header>
  ${mk ? `<div class="tape rv" aria-label="Harga terkini"><div class="tape-in">${[0, 1].map(k => real().map(x => { const c = chg(x); return `<button data-pick="${esc(x.id)}" ${k ? 'aria-hidden="true" tabindex="-1"' : ''}><b>${esc(x.code)}</b><span class="mono">${p3(x.rows[x.rows.length - 1][4])}</span><span class="mono ${c >= 0 ? 'up' : 'dn'}">${c >= 0 ? '▲' : '▼'} ${fmt(Math.abs(c), 2)}%</span></button>`; }).join('')).join('')}</div></div>` : ''}
  ${w ? `<div class="card rv">
   <div class="row between"><div><div class="eyebrow">${esc(w.real ? w.sec + ' · ' + w.code : 'Kaunter anda · CSV')}</div><h2 style="margin:6px 0 0">${esc(w.real ? w.full || w.name : w.name)}</h2><div class="xs mut" style="margin-top:6px">${w.rows.length} sesi · data terakhir ${esc(fmtD(w.rows[w.rows.length - 1][0]))}${w.real && w.hi52 ? ` · julat 52 minggu ${p3(w.lo52)} – ${p3(w.hi52)}` : ''}</div></div>
    ${sel}</div>
   <div class="fig" id="sChart" style="min-height:clamp(320px,42vw,460px);margin-top:14px;touch-action:pan-y"></div>
   <div class="row" style="margin-top:8px;gap:14px"><span class="sm mut">Fibonacci</span>${FIB.map((f, i) => `<label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" data-fib="${i}" ${fibOn[i] ? 'checked' : ''}><span class="mono sm">${fmt(f * 100, 1)}%</span></label>`).join('')}<span class="xs dim" style="margin-left:auto">Gerak jari / tetikus atas carta atau guna gelangsar</span></div>
   <input type="range" id="sRange" min="0" max="0" value="0" aria-label="Pilih lilin" style="margin-top:6px">
   <div class="mono sm" id="sRead" style="margin-top:6px"></div>
  </div>` : `<div class="card rv"><div class="empty">${KC.mk.ready ? 'Tiada kaunter. Tambah data di tab Data kaunter.' : 'Memuatkan harga sebenar Bursa…'}</div></div>`}
  <div class="tabs rv" style="margin-top:28px">${[['radar', 'Radar teknikal'], ['pelan', 'Pelan & risiko'], ['data', 'Data kaunter'], ['akademi', 'Akademi']].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
  <div id="sBody" class="rv"></div>`;
  if (w) { const n = Math.min(110, w.rows.length); if (idx == null || idx >= w.rows.length) idx = w.rows.length - 1; const rg = $('#sRange', el); rg.min = w.rows.length - n; rg.max = w.rows.length - 1; rg.value = idx; }
  bodyR(); bind(el);
  if (w) { roC && roC.disconnect(); roC = new ResizeObserver(drawChart); roC.observe($('#sChart', el)); }
}
let roC;
function bodyR() {
  const b = $('#sBody'); if (!b) return;
  const s = S(), w = cur();
  if (tab === 'radar') {
    if (!w) { b.innerHTML = ''; return; }
    const ks = K(w), r = w.rows[idx], k = ks[idx], ch = checks(r, k), pass = ch.filter(c => c[1]).length;
    const scrRows = all().map(x => { const kk = K(x), i = x.rows.length - 1, c = checks(x.rows[i], kk[i]); return { x, c, sc: c.filter(z => z[1]).length, last: x.rows[i], chg: (x.rows[i][4] / x.rows[i - 1][4] - 1) * 100 }; })
      .filter(o => (sec === 'Semua sektor' || o.x.sec === sec) && o.x.rows.length > 1).filter(o => scr === 'Semua' || (scr === 'Lulus 3+' && o.sc >= 3) || (scr === 'Breakout' && o.c[0][1]) || (scr === 'Pullback EMA' && o.c[1][1]));
    b.innerHTML = `<div class="g4">
     <div class="card kpi"><div class="l">EMA25 harian</div><div class="v">${fmt(k.ema, 3)}</div><div class="d ${r[4] > k.ema ? 'up' : 'dn'}">Harga ${r[4] > k.ema ? 'di atas' : 'di bawah'} ${fmt(Math.abs(r[4] / k.ema - 1) * 100, 1)}%</div></div>
     <div class="card kpi"><div class="l">RSI14 mingguan</div><div class="v">${k.rsiW == null ? '—' : fmt(k.rsiW, 1)}</div><div class="d">${k.rsiW == null ? 'perlu 15 minggu data' : k.rsiW > 70 ? 'kuat, hampir terlebih beli' : k.rsiW < 40 ? 'lemah' : 'neutral ke kuat'}</div></div>
     <div class="card kpi"><div class="l">Volum relatif 20 hari</div><div class="v">${fmt(k.vrel, 2)}×</div><div class="d">${fmt(r[5], 0)} unit</div></div>
     <div class="card kpi"><div class="l">Rintangan · sokongan 20 hari</div><div class="v">${fmt(k.res, 3)}</div><div class="d">Sokongan ${fmt(k.sup, 3)}</div></div></div>
    <div class="g2" style="margin-top:18px">
     <div class="card"><div class="row between"><h3 style="margin:0">Semakan setup · ${esc(fmtDs(r[0]))}</h3><span class="chip ${pass >= 3 ? 'ok' : pass >= 2 ? 'wait' : 'no'}">${pass}/4 lulus</span></div>
      <div class="scroll" style="margin-top:10px"><table class="t"><thead><tr><th>Ujian</th><th>Bacaan</th><th class="r">Status</th></tr></thead><tbody>${ch.map(c => `<tr><td>${c[0]}</td><td class="mono xs mut nw">${esc(c[2])}</td><td class="r"><span class="chip ${c[1] ? 'ok' : 'no'}">${c[1] ? 'Lulus' : 'Belum'}</span></td></tr>`).join('')}</tbody></table></div></div>
     <div class="card"><h3>Julat harga & Fibonacci</h3><p class="sub">Sokongan ${fmt(k.sup, 3)} · rintangan ${fmt(k.res, 3)} · julat tinggi–rendah 20 sesi terdahulu</p>
      <div class="scroll"><table class="t"><thead><tr><th>Anjakan</th><th class="r">Harga</th><th class="r">Jarak dari tutup</th></tr></thead><tbody>${FIB.map(f => { const p = k.res - (k.res - k.sup) * f; return `<tr><td class="mono">${fmt(f * 100, 1)}%</td><td class="r mono">${fmt(p, 3)}</td><td class="r mono ${p < r[4] ? 'up' : 'dn'}">${fmt((p / r[4] - 1) * 100, 1)}%</td></tr>`; }).join('')}</tbody></table></div></div></div>
    <div class="card" style="margin-top:18px"><div class="row between"><h3 style="margin:0">Saringan pelbagai kaunter</h3><div class="row" style="gap:8px"><select class="in" id="sSec" style="width:auto">${['Semua sektor', ...new Set(all().map(x => x.sec).filter(Boolean))].map(x => `<option ${x === sec ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><div class="seg" id="sScr">${['Semua', 'Lulus 3+', 'Breakout', 'Pullback EMA'].map(x => `<button class="${scr === x ? 'on' : ''}">${x}</button>`).join('')}</div></div></div>
     <div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>Kaunter</th><th class="r">Tutup</th><th class="r">Ubah</th><th>Breakout</th><th>EMA</th><th>RSI-M</th><th>Volum</th><th class="r">Skor</th></tr></thead><tbody>${scrRows.map(o => `<tr style="cursor:pointer" data-pick="${esc(o.x.id)}"><td><b>${esc(o.x.name)}</b> <span class="xs dim">${esc(o.x.code || 'CSV')}</span></td><td class="r mono">${p3(o.last[4])}</td><td class="r mono ${o.chg >= 0 ? 'up' : 'dn'}">${o.chg >= 0 ? '+' : ''}${fmt(o.chg, 1)}%</td>${o.c.map(c => `<td><span class="chip ${c[1] ? 'ok' : 'no'}">${c[1] ? '✓' : '–'}</span></td>`).join('')}<td class="r mono">${o.sc}/4</td></tr>`).join('') || '<tr><td colspan="8"><div class="empty">Tiada kaunter sepadan. Tambah sejarah harga di Data kaunter atau ubah saringan.</div></td></tr>'}</tbody></table></div></div>`;
  } else if (tab === 'pelan') {
    const p = s.plan, k = w ? K(w)[idx] : null, r = w ? w.rows[idx] : null;
    p.entry = p.entry || (r ? r[4] : ''); p.stop = p.stop || (k ? +(Math.min(k.ema, k.sup)).toFixed(3) : ''); p.target = p.target || (k ? +(k.res + (k.res - k.sup) * .618).toFixed(3) : '');
    const risk = num(p.modal) * num(p.risk) / 100, per = num(p.entry) - num(p.stop), cost = num(p.kos) / 100 * num(p.entry) * 2;
    const units = per > 0 ? Math.floor(risk / (per + cost) / 100) * 100 : 0, lots = units / 100, need = units * num(p.entry), rew = units * (num(p.target) - num(p.entry) - cost), rr = per > 0 ? (num(p.target) - num(p.entry)) / per : 0;
    const f = (k2, l, ph) => `<label class="fld"><span>${l}</span><input class="in" inputmode="decimal" data-p="${k2}" value="${esc(p[k2])}" placeholder="${ph}"></label>`;
    b.innerHTML = `<div class="split"><div class="card"><h3>Pelan kemasukan</h3><div class="form">${f('modal', 'Modal (RM)', '20000')}${f('risk', 'Risiko %', '1')}${f('entry', 'Harga masuk', '1.50')}${f('stop', 'Harga henti', '1.44')}${f('target', 'Harga sasaran', '1.66')}${f('kos', 'Kos urus niaga % sehala (anggaran)', '0.15')}</div><button class="btn sm" id="pFill" style="margin-top:14px">Isi daripada lilin dipilih</button></div>
     <div class="card"><div class="xs mut">Saiz dibenarkan</div><div class="big ${lots ? 'lime' : 'dn'}">${fmt(lots, 0)} lot</div><p class="mut sm" style="margin:8px 0 16px">${fmt(units, 0)} unit · 1 lot = 100 unit · bajet risiko ${RM(risk, 0)}</p>
      <div class="res"><div><div class="l">Modal diperlukan</div><div class="v">${RM(need, 0)}</div></div><div><div class="l">Risiko jika henti</div><div class="v dn">${RM(units * (per + cost), 0)}</div></div><div><div class="l">Ganjaran pada sasaran</div><div class="v up">${RM(rew, 0)}</div></div><div><div class="l">R:R</div><div class="v">1 : ${fmt(rr, 2)}</div></div></div>
      ${need > num(p.modal) ? '<p class="note" style="margin-top:12px;color:var(--gold)">Modal tidak cukup untuk saiz penuh; saiz terhad oleh modal, bukan risiko.</p>' : ''}<p class="note" style="margin-top:12px">Kos sebenar bergantung pada broker (brokeraj, yuran penjelasan, duti setem).</p></div></div>`;
  } else if (tab === 'data') {
    b.innerHTML = `<div class="split"><div class="card"><h3>Tambah kaunter</h3><p class="sub">Tampal CSV harian: Tarikh, Buka, Tinggi, Rendah, Tutup, Volum (eksport dari TradingView / Yahoo). Sekurang-kurangnya 30 baris.</p>
      <div class="form"><label class="fld full"><span>Nama kaunter</span><input class="in" id="dName" placeholder="cth. 5225 IHH"></label>
      <label class="fld full"><span>Data CSV</span><textarea class="in mono" id="dCsv" rows="8" style="font-size:13px" placeholder="Date,Open,High,Low,Close,Volume&#10;2026-11-02,1.50,1.53,1.49,1.52,184300"></textarea></label>
      <label class="fld full"><span>Atau pilih fail .csv</span><input class="in" type="file" id="dFile" accept=".csv,text/csv,text/plain"></label></div>
      <button class="btn pri" id="dAdd" style="margin-top:14px">Tambah kaunter</button></div>
     <div class="card"><h3>Sumber data sebenar</h3>${KC.mk.saham ? `<p class="sub">${real().length} kaunter Bursa daripada ${esc(KC.mk.saham.src)}. Harga harian (buka, tinggi, rendah, tutup, volum), dikemas kini setakat ${esc(KC.asOf(KC.mk.saham.at))}. Sesi hari dagangan semasa mungkin belum muktamad.</p>` : '<p class="sub">Data pasaran belum dimuatkan.</p>'}
      <div class="sep"></div><h3>Kaunter anda</h3>${s.wl.map(x => `<div class="rec"><div><b>${esc(x.name)}</b><div class="xs mut">${x.rows.length} sesi · hingga ${esc(fmtD(x.rows[x.rows.length - 1][0]))}</div></div><button class="btn sm dang" data-rm="${esc(x.id)}">Padam</button></div>`).join('') || '<div class="empty">Belum ada. Tampal CSV kaunter lain di sebelah.</div>'}</div></div>`;
  } else {
    const A = [['EMA25', 'Purata bergerak eksponen 25 hari memberi berat lebih pada harga terkini. Harga yang kembali menyentuh EMA25 dalam aliran naik dan tutup di atasnya ialah setup pullback klasik.'], ['RSI mingguan', 'RSI 14 pada carta mingguan mengukur momentum jangka sederhana. Zon 60–80 bermaksud aliran kuat tetapi belum melampau.'], ['Volum relatif', 'Volum hari ini dibahagi purata 20 hari. 1.5× atau lebih menandakan minat luar biasa yang menyokong breakout.'], ['Rintangan 20 hari', 'Tinggi tertinggi 20 sesi terdahulu. Penutupan di atasnya ialah breakout; tanpa volum ia mudah gagal.'], ['Fibonacci', 'Aras 38.2%, 50% dan 61.8% daripada julat 20 sesi sering menjadi zon pullback untuk masuk semula dalam aliran.'], ['Saiz posisi', 'Tentukan risiko RM dahulu (0.5–1% modal), kemudian bilangan lot = risiko ÷ (masuk − henti). Saiz ikut henti, bukan ikut perasaan.']];
    b.innerHTML = `<div class="g3">${A.map(([h, t]) => `<div class="card"><h3>${h}</h3><p class="mut">${t}</p></div>`).join('')}</div>`;
  }
  bindBody(b);
}
function readout() {
  const w = cur(), el = $('#sRead'); if (!w || !el) return;
  const r = w.rows[idx], k = K(w)[idx], prev = w.rows[idx - 1], chg = prev ? (r[4] / prev[4] - 1) * 100 : 0;
  el.innerHTML = `${esc(fmtD(r[0]))} · O ${fmt(r[1], 3)} H ${fmt(r[2], 3)} L ${fmt(r[3], 3)} C <b class="${chg >= 0 ? 'up' : 'dn'}">${fmt(r[4], 3)} (${chg >= 0 ? '+' : ''}${fmt(chg, 2)}%)</b> · Vol ${fmt(r[5], 0)} · EMA25 ${fmt(k.ema, 3)}`;
  const rg = $('#sRange'); if (rg) { rg.value = idx; rg.style.setProperty('--p', ((idx - +rg.min) / Math.max(1, +rg.max - +rg.min) * 100).toFixed(1) + '%'); }
}
function drawChart() {
  const box = $('#sChart'), w = cur(); if (!box || !w || box.clientWidth < 80) return;
  const W = box.clientWidth, H = box.clientHeight, ks = K(w), n = Math.min(W < 520 ? 60 : 110, w.rows.length), a = w.rows.length - n;
  const rows = w.rows.slice(a), kk = ks.slice(a);
  const ml = 8, mr = 58, mt = 12, ph = H * .72, vt = ph + 18, vh = H - vt - 4;
  const lo = Math.min(...rows.map(r => r[3]), ...kk.map(k => k.ema)), hi = Math.max(...rows.map(r => r[2]), ...kk.map(k => k.ema)), pad = (hi - lo) * .06;
  const y = v => mt + (hi + pad - v) / (hi - lo + 2 * pad) * (ph - mt), cw = (W - ml - mr) / n, x = i => ml + cw * (i + .5);
  const vmax = Math.max(...rows.map(r => r[5]));
  let g = `<svg viewBox="0 0 ${W} ${H}" id="sSvg">`;
  for (let i = 0; i <= 4; i++) { const v = lo - pad + (hi - lo + 2 * pad) * i / 4; g += `<line x1="${ml}" x2="${W - mr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${W - mr + 8}" y="${y(v) + 4}" class="mono">${fmt(v, 3)}</text>`; }
  const k0 = ks[idx];
  FIB.forEach((f, i) => { if (!fibOn[i]) return; const p = k0.res - (k0.res - k0.sup) * f; g += `<line x1="${ml}" x2="${W - mr}" y1="${y(p)}" y2="${y(p)}" stroke="var(--lime)" stroke-dasharray="5 5" opacity=".7"/><text x="${ml + 4}" y="${y(p) - 4}" class="mono" style="fill:var(--lime);font-size:11px;paint-order:stroke;stroke:var(--pan);stroke-width:4px">${fmt(f * 100, 1)}% ${fmt(p, 3)}</text>`; });
  rows.forEach((r, i) => {
    const up = r[4] >= r[1], c = up ? 'var(--up)' : 'var(--dn)', bw = Math.max(1.5, cw * .62);
    g += `<line x1="${x(i)}" x2="${x(i)}" y1="${y(r[2])}" y2="${y(r[3])}" stroke="${c}"/><rect x="${x(i) - bw / 2}" y="${y(Math.max(r[1], r[4]))}" width="${bw}" height="${Math.max(1, Math.abs(y(r[1]) - y(r[4])))}" fill="${c}" rx="1"/>`;
    const vhh = r[5] / vmax * vh; g += `<rect x="${x(i) - bw / 2}" y="${vt + vh - vhh}" width="${bw}" height="${vhh}" fill="${c}" opacity=".55"/>`;
  });
  g += `<path class="ln" style="--len:${W * 2}" d="${kk.map((k, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(k.ema).toFixed(1)).join('')}" fill="none" stroke="var(--gold)" stroke-width="1.8"/>`;
  const si = idx - a;
  if (si >= 0) g += `<line x1="${x(si)}" x2="${x(si)}" y1="${mt}" y2="${H}" stroke="var(--ink)" opacity=".35" stroke-dasharray="3 3"/><circle cx="${x(si)}" cy="${y(rows[si][4])}" r="4.5" fill="var(--ink)"/>`;
  g += `<text x="${ml + 4}" y="${H - 6}" style="font-size:11px">${esc(fmtDs(rows[0][0]))}</text><text x="${W - mr - 4}" y="${H - 6}" text-anchor="end" style="font-size:11px">${esc(fmtDs(rows[rows.length - 1][0]))}</text><text x="${W - mr - 4}" y="${mt + 12}" text-anchor="end" style="fill:var(--gold);font-size:12px">EMA25</text></svg>`;
  box.innerHTML = g;
  box.onpointermove = e => { const rc = box.getBoundingClientRect(), i = Math.floor((e.clientX - rc.left - ml) / cw); if (i >= 0 && i < n && a + i !== idx) { idx = a + i; drawChart(); readout(); if (tab === 'radar') bodyR(); } };
  readout();
}
function bind(el) {
  $$('[data-tab]', el).forEach(b => b.onclick = () => { tab = b.dataset.tab; $$('[data-tab]', el).forEach(x => x.classList.toggle('on', x === b)); bodyR(); });
  const sel = $('#sSel', el); if (sel) sel.onchange = () => { S().sel = sel.value; idx = null; save(); KC.rerender(true); };
  const rg = $('#sRange', el); if (rg) rg.oninput = () => { idx = +rg.value; drawChart(); if (tab === 'radar') bodyR(); };
  $$('[data-fib]', el).forEach(c => c.onchange = () => { fibOn[+c.dataset.fib] = c.checked; drawChart(); });
}
function parseRows(text) {
  const rows = KC.parseCSV(text.trim()); if (!rows.length) return [];
  const head = rows[0].map(h => h.toLowerCase().trim());
  const has = head.some(h => /date|tarikh|time/.test(h));
  const ix = n => { const i = head.findIndex(h => n.test(h)); return i; };
  const map = has ? [ix(/date|tarikh|time/), ix(/^open|buka/), ix(/^high|tinggi/), ix(/^low|rendah/), ix(/^close|tutup|^adj/), ix(/vol/)] : [0, 1, 2, 3, 4, 5];
  const toDate = v => { v = String(v).trim(); if (/^\d{10}$/.test(v)) return ymd(new Date(+v * 1000)); let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return m[1] + '-' + KC.pad(+m[2]) + '-' + KC.pad(+m[3]); m = v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/); if (m) return m[3] + '-' + KC.pad(+m[2]) + '-' + KC.pad(+m[1]); const d = new Date(v); return isNaN(d) ? null : ymd(d); };
  return rows.slice(has ? 1 : 0).map(r => [toDate(r[map[0]]), num(r[map[1]]), num(r[map[2]]), num(r[map[3]]), num(r[map[4]]), map[5] >= 0 ? num(r[map[5]]) : 0]).filter(r => r[0] && r[4] > 0).sort((a, b) => a[0].localeCompare(b[0]));
}
function bindBody(b) {
  const s = S();
  const se = $('#sSec', b); if (se) se.onchange = () => { sec = se.value; bodyR(); };
  const sc = $('#sScr', b); if (sc) sc.onclick = e => { const x = e.target.closest('button'); if (x) { scr = x.textContent; bodyR(); } };
  $$('[data-pick]', b.closest('.view') || b).forEach(tr => tr.onclick = () => { s.sel = tr.dataset.pick; idx = null; save(); KC.rerender(true); scrollTo({ top: 0, behavior: KC.reduce ? 'auto' : 'smooth' }); });
  let pt; $$('[data-p]', b).forEach(i => i.oninput = () => { s.plan[i.dataset.p] = num(i.value); save(); clearTimeout(pt); pt = setTimeout(() => { const k = i.dataset.p, pos = i.selectionStart; bodyR(); const n = $(`[data-p="${k}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch { } } }, 650); });
  const pf = $('#pFill', b); if (pf) pf.onclick = () => { const w = cur(); if (!w) return; const k = K(w)[idx], r = w.rows[idx]; Object.assign(s.plan, { entry: r[4], stop: +Math.min(k.ema, k.sup).toFixed(3), target: +(k.res + (k.res - k.sup) * .618).toFixed(3) }); save(); bodyR(); };
  const f = $('#dFile', b); if (f) f.onchange = async () => { const file = f.files[0]; if (!file) return; $('#dCsv').value = await file.text(); if (!$('#dName').value) $('#dName').value = file.name.replace(/\.[^.]+$/, ''); };
  const add = $('#dAdd', b); if (add) add.onclick = () => {
    const name = $('#dName').value.trim(), rows = parseRows($('#dCsv').value);
    if (!name) { KC.toast('Beri nama kaunter.'); return; }
    if (rows.length < 30) { KC.toast('Hanya ' + rows.length + ' baris sah ditemui. Perlu sekurang-kurangnya 30.'); return; }
    const id = uid(); s.wl.push({ id, name, sec: 'Kaunter anda', rows: rows.slice(-500) }); s.sel = id; idx = null; tab = 'radar'; save(); KC.rerender(true); KC.toast(name + ' ditambah (' + Math.min(400, rows.length) + ' sesi).');
  };
  $$('[data-rm]', b).forEach(x => x.onclick = () => KC.confirm('Padam kaunter?', 'Data harga kaunter ini akan dibuang.', () => { s.wl = s.wl.filter(w => w.id !== x.dataset.rm); if (s.sel === x.dataset.rm) s.sel = '1155.KL'; idx = null; save(); KC.rerender(true); }, 'Padam'));
}

KC.views.saham = { key: KEY, render, blank, stats: () => { const L = all().filter(x => x.rows.length > 30); return { n: L.length, real: !!KC.mk.saham, at: KC.mk.saham && KC.mk.saham.at, idx: real().find(x => x.id === '^KLSE'), hits: L.filter(x => x.id !== '^KLSE').map(x => { const kk = K(x), i = x.rows.length - 1; return { name: x.name, code: x.code, sc: checks(x.rows[i], kk[i]).filter(c => c[1]).length, c: x.rows[i][4], chg: chg(x) }; }) }; } };
}

/* Kota Cikgu — Kewangan saya: monthly pulse, categories, bills, savings pots, bank import */
{
const { $, $$, esc, num, fmt, RM, uid, today, parseD, ymd, fmtD, fmtDs, store, seeded, BULAN, BLN } = KC;
const KEY = 'kewangan';
const OUT = ['Makanan', 'Pengangkutan', 'Rumah', 'Utiliti & bil', 'Ansuran kereta', 'Keluarga', 'Pendidikan', 'Kesihatan', 'Hiburan', 'Simpanan & pelaburan', 'Lain-lain'];
const IN = ['Gaji', 'Elaun', 'Sampingan', 'Lain-lain'];
const COL = { 'Makanan': '#ffa98a', 'Pengangkutan': '#e7d3bd', 'Rumah': '#f0d39a', 'Utiliti & bil': '#a9c4f0', 'Ansuran kereta': '#f7b9a1', 'Keluarga': '#d9b8f2', 'Pendidikan': '#bfdcae', 'Kesihatan': '#f2a39a', 'Hiburan': '#f2dd9c', 'Simpanan & pelaburan': '#a6dcc0', 'Lain-lain': '#b3aab4' };
const ym = d => d.slice(0, 7);
const addM = (m, n) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1); return d.getFullYear() + '-' + KC.pad(d.getMonth() + 1); };
const mName = m => { const [y, mo] = m.split('-').map(Number); return BULAN[mo - 1] + ' ' + y; };

function sample() {
  const r = seeded(2207), tx = [], now = today(), m0 = addM(ym(now), -5);
  const T = (date, type, cat, amt, note) => { if (date <= now) tx.push({ id: uid(), date, type, cat, amt: Math.round(amt * 100) / 100, note }); };
  for (let k = 0; k < 6; k++) {
    const m = addM(m0, k), d = n => m + '-' + KC.pad(n);
    T(d(1), 'out', 'Rumah', 900, 'Sewa rumah'); T(d(5), 'out', 'Ansuran kereta', 650, 'Ansuran Myvi');
    T(d(12), 'out', 'Utiliti & bil', 129, 'Internet fiber'); T(d(15), 'out', 'Utiliti & bil', 95 + r() * 60, 'TNB'); T(d(20), 'out', 'Utiliti & bil', 58, 'Pelan telefon');
    for (let i = 0; i < 14; i++) T(d(1 + Math.floor(r() * 27)), 'out', 'Makanan', 12 + r() * 55, ['Kedai runcit', 'Makan tengah hari', 'Pasar malam', 'Mydin', 'Kafe sekolah'][Math.floor(r() * 5)]);
    for (let i = 0; i < 4; i++) T(d(2 + i * 7), 'out', 'Pengangkutan', 55 + r() * 20, 'Minyak RON95');
    T(d(8 + Math.floor(r() * 10)), 'out', 'Hiburan', 40 + r() * 90, ['Wayang', 'Langganan strim', 'Makan luar'][Math.floor(r() * 3)]);
    if (r() < .6) T(d(9 + Math.floor(r() * 10)), 'out', 'Pendidikan', 60 + r() * 120, 'Bahan bantu mengajar');
    if (r() < .4) T(d(14 + Math.floor(r() * 10)), 'out', 'Kesihatan', 30 + r() * 80, 'Klinik');
    T(d(26), 'out', 'Keluarga', 300, 'Kiriman kepada ibu'); T(d(26), 'out', 'Simpanan & pelaburan', 500, 'ASB');
    T(d(25), 'in', 'Gaji', 4350, 'Gaji bersih'); if (r() < .5) T(d(18), 'in', 'Sampingan', 200 + Math.round(r() * 300), 'Kelas tuisyen');
  }
  return tx;
}
const def = () => ({
  _contoh: true, month: addM(ym(today()), -1), tx: sample(),
  budget: { 'Makanan': 650, 'Pengangkutan': 280, 'Rumah': 900, 'Utiliti & bil': 320, 'Ansuran kereta': 650, 'Keluarga': 300, 'Pendidikan': 150, 'Kesihatan': 100, 'Hiburan': 150, 'Simpanan & pelaburan': 500, 'Lain-lain': 100 },
  bills: [['Sewa rumah', 900, 1], ['Ansuran kereta', 650, 5], ['Internet fiber', 129, 12], ['TNB', 140, 15], ['Pelan telefon', 58, 20], ['Takaful', 150, 28]].map(([name, amt, day]) => ({ id: uid(), name, amt, day, paid: {} })),
  goals: [{ id: uid(), name: 'Dana kecemasan', target: 15000, saved: 6200 }, { id: uid(), name: 'Tabung kahwin', target: 38000, saved: 9500 }, { id: uid(), name: 'Umrah', target: 12000, saved: 2100 }]
});
const blank = () => ({ month: ym(today()), tx: [], budget: {}, bills: [], goals: [] });
store.reg(KEY, def);
const S = () => store.get(KEY);
const save = () => { delete S()._contoh; store.save(KEY); };
function sum(m) { const tx = S().tx.filter(t => ym(t.date) === m); const i = tx.filter(t => t.type === 'in').reduce((a, t) => a + num(t.amt), 0), o = tx.filter(t => t.type === 'out').reduce((a, t) => a + num(t.amt), 0); const sv = tx.filter(t => t.cat === 'Simpanan & pelaburan').reduce((a, t) => a + num(t.amt), 0); return { i, o, b: i - o, sv, n: tx.length, tx }; }
const guess = d => { const s = d.toUpperCase(); if (/GAJI|SALARY|ANM|JANM|PAYROLL/.test(s)) return ['in', 'Gaji']; if (/PETRONAS|SHELL|PETRON|CALTEX|BHP|GRAB|TOLL|TNG|TOUCH|PARKING|MRT|LRT/.test(s)) return ['out', 'Pengangkutan']; if (/TNB|UNIFI|MAXIS|CELCOM|DIGI|UMOBILE|AIR |SYABAS|ASTRO|INDAH/.test(s)) return ['out', 'Utiliti & bil']; if (/MYDIN|LOTUS|AEON|TESCO|GIANT|99 SPEED|FAMILYMART|7-ELEVEN|KFC|MCD|RESTORAN|FOOD|MAMAK|NASI|KOPI|ZUS|TEALIVE/.test(s)) return ['out', 'Makanan']; if (/CLINIC|KLINIK|FARMASI|PHARM|HOSPITAL/.test(s)) return ['out', 'Kesihatan']; if (/ASB|ASNB|TABUNG HAJI|TH |INVEST|ROBO|STASH/.test(s)) return ['out', 'Simpanan & pelaburan']; if (/NETFLIX|SPOTIFY|GSC|TGV|SHOPEE|LAZADA/.test(s)) return ['out', 'Hiburan']; return [null, 'Lain-lain']; };

let tab = 'ikhtisar', q = '', pend = [];
function render(el) {
  const s = S(), m = s.month || ym(today()), cur = sum(m), prev = sum(addM(m, -1));
  const byCat = OUT.map(c => [c, cur.tx.filter(t => t.type === 'out' && t.cat === c).reduce((a, t) => a + num(t.amt), 0), num(s.budget[c])]).filter(x => x[1] || x[2]).sort((a, b) => b[1] - a[1]);
  const mx = Math.max(1, ...byCat.map(x => Math.max(x[1], x[2])));
  const rate = cur.i ? (cur.sv + Math.max(0, cur.b)) / cur.i * 100 : 0;
  const top = byCat[0];
  el.innerHTML = `
  <div class="head rv"><div><div class="eyebrow">05 — Kewangan</div><h1>Setiap ringgit <em>ada tugas.</em></h1><p>${top && cur.o ? `Bulan ini ${esc(top[0].toLowerCase())} mengambil ${fmt(top[1] / cur.o * 100, 0)}% perbelanjaan.` : 'Kewangan keluarga, kelas dan pasaran dalam satu bandar.'} ${s._contoh ? '<span class="chip wait" style="margin-left:6px">Data contoh</span>' : ''}</p></div>
   <div class="row"><div class="seg"><button id="mPrev" aria-label="Bulan lepas">‹</button><button class="on" style="min-width:150px">${esc(mName(m))}</button><button id="mNext" aria-label="Bulan depan">›</button></div><button class="btn pri" id="kAddTx">+ Catat transaksi</button></div></div>
  <div class="g4 rv">
   <div class="card kpi"><div class="l">Pendapatan bersih</div><div class="v up" data-count="${cur.i}" data-f="rm">0</div><div class="d">${delta(cur.i, prev.i)} berbanding bulan lepas</div></div>
   <div class="card kpi"><div class="l">Perbelanjaan</div><div class="v" data-count="${cur.o}" data-f="rm">0</div><div class="d">${cur.tx.filter(t => t.type === 'out').length} transaksi · ${delta(cur.o, prev.o)}</div></div>
   <div class="card kpi"><div class="l">Baki pendapatan</div><div class="v ${cur.b >= 0 ? 'lime' : 'dn'}" data-count="${cur.b}" data-f="rm">0</div><div class="d">Selepas semua perbelanjaan</div></div>
   <div class="card kpi"><div class="l">Kadar simpanan</div><div class="v" data-count="${rate}" data-f="pct">0</div><div class="d">Simpanan ${RM(cur.sv, 0)} + baki</div></div>
  </div>
  <div class="tabs rv" style="margin-top:22px">${[['ikhtisar', 'Ikhtisar'], ['transaksi', 'Transaksi'], ['bajet', 'Bajet & bil'], ['tabung', 'Tabung'], ['import', 'Import penyata']].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>
  <div class="rv">${body(s, m, cur, byCat, mx)}</div>`;
  bind(el, m);
  const f = $('#kTrend'); if (f) { roT && roT.disconnect(); roT = new ResizeObserver(() => trend(f, m)); roT.observe(f); }
}
let roT;
const delta = (a, b) => { if (!b) return '—'; const d = (a / b - 1) * 100; return (d >= 0 ? '+' : '') + fmt(d, 0) + '%'; };
const txRow = t => `<tr><td class="nw">${esc(fmtDs(t.date))}</td><td>${esc(t.note || '')}<div class="xs dim">${esc(t.cat)}</div></td><td class="r mono nw ${t.type === 'in' ? 'up' : ''}">${t.type === 'in' ? '+' : '−'}${fmt(num(t.amt))}</td><td class="r"><button class="btn sm dang" data-dtx="${t.id}" aria-label="Padam">✕</button></td></tr>`;
function body(s, m, cur, byCat, mx) {
  if (tab === 'ikhtisar') {
    const recent = [...cur.tx].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    return `<div class="split" style="grid-template-columns:minmax(0,6fr) minmax(0,5fr)">
     <div class="card"><h3>Ke mana wang saya pergi?</h3><p class="sub">Perbelanjaan ikut kategori · garis putih = bajet</p>
      <div class="bars">${byCat.map(([c, v, b]) => `<div class="bar" style="grid-template-columns:minmax(0,10em) minmax(0,1fr) 7.5em"><span>${esc(c)}</span><div class="tr"><i style="width:${v / mx * 100}%;--c:${b && v > b ? 'var(--coral)' : COL[c]}"></i>${b ? `<b style="left:${Math.min(99.5, b / mx * 100)}%"></b>` : ''}</div><span class="mono xs nw" style="text-align:right">${RM(v, 0)}${b ? `<span class="dim"> / ${fmt(b, 0)}</span>` : ''}</span></div>`).join('') || '<div class="empty">Catat transaksi pertama untuk melihat pecahan bulan ini.</div>'}</div></div>
     <div class="stack"><div class="card"><h3>Corak enam bulan</h3><div class="fig" id="kTrend" style="min-height:230px"></div><div class="row xs mut" style="gap:16px;margin-top:6px"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--up)"></i> Masuk</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--lime)"></i> Keluar</span></div></div>
      <div class="card"><h3>Transaksi terkini</h3>${recent.length ? `<div class="scroll"><table class="t"><tbody>${recent.map(txRow).join('')}</tbody></table></div>` : '<div class="empty">Belum ada transaksi untuk pilihan ini.</div>'}</div></div></div>`;
  }
  if (tab === 'transaksi') {
    const list = s.tx.filter(t => ym(t.date) === m && (!q || (t.note + ' ' + t.cat).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="card"><div class="row between"><input class="in" id="kQ" placeholder="Cari transaksi…" value="${esc(q)}" style="max-width:320px"><button class="btn sm" id="kCsv">Eksport CSV</button></div>
     <div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>Tarikh</th><th>Butiran</th><th class="r">Amaun (RM)</th><th></th></tr></thead><tbody>${list.map(txRow).join('') || '<tr><td colspan="4"><div class="empty">Tiada transaksi.</div></td></tr>'}</tbody></table></div></div>`;
  }
  if (tab === 'bajet') {
    const tot = OUT.reduce((a, c) => a + num(s.budget[c]), 0);
    return `<div class="g2"><div class="card"><div class="row between"><h3 style="margin:0">Bajet bulanan</h3><span class="mono sm">${RM(tot, 0)}</span></div>
      <div class="form" style="margin-top:14px">${OUT.map(c => `<label class="fld"><span>${esc(c)}</span><input class="in" inputmode="decimal" data-bud="${esc(c)}" value="${esc(s.budget[c] ?? '')}" placeholder="0"></label>`).join('')}</div></div>
     <div class="card"><h3>Bil bulanan · ${esc(mName(m))}</h3><p class="sub">Tanda bila sudah dibayar</p>
      ${s.bills.sort((a, b) => a.day - b.day).map(b => `<div class="rec"><label class="row" style="gap:12px;cursor:pointer"><input type="checkbox" data-bill="${b.id}" ${b.paid[m] ? 'checked' : ''}><span><b style="${b.paid[m] ? 'text-decoration:line-through;color:var(--mut)' : ''}">${esc(b.name)}</b><div class="xs mut">Setiap ${b.day} hb</div></span></label><div class="row" style="gap:8px"><span class="mono nw">${RM(num(b.amt), 0)}</span><button class="btn sm dang" data-dbill="${b.id}" aria-label="Padam">✕</button></div></div>`).join('') || '<div class="empty">Tiada bil.</div>'}
      <form class="row" id="billF" style="margin-top:14px;gap:8px"><input class="in" name="name" placeholder="Nama bil" style="flex:2" required><input class="in" name="amt" inputmode="decimal" placeholder="RM" style="flex:1"><input class="in" name="day" inputmode="numeric" placeholder="Hari" style="flex:1"><button class="btn">Tambah</button></form></div></div>`;
  }
  if (tab === 'tabung') return `<div class="g3">${s.goals.map(g => { const p = num(g.target) ? Math.min(100, num(g.saved) / num(g.target) * 100) : 0; return `<div class="card"><div class="row between"><h3 style="margin:0">${esc(g.name)}</h3><button class="btn sm dang" data-dgoal="${g.id}" aria-label="Padam">✕</button></div><div class="row" style="gap:16px;margin-top:14px"><div class="ring" style="--p:${p.toFixed(1)}"><div>${fmt(p, 0)}%</div></div><div><div class="mono" style="font-size:20px;font-weight:600">${RM(num(g.saved), 0)}</div><div class="xs mut">daripada ${RM(num(g.target), 0)}</div></div></div><form class="row" data-gadd="${g.id}" style="margin-top:14px;gap:8px"><input class="in" name="amt" inputmode="decimal" placeholder="Tambah RM" style="flex:1"><button class="btn sm">Simpan</button></form></div>`; }).join('')}
    <div class="card"><h3>Tabung baharu</h3><form class="form" id="goalF" style="grid-template-columns:minmax(0,1fr)"><label class="fld"><span>Nama</span><input class="in" name="name" required></label><label class="fld"><span>Sasaran (RM)</span><input class="in" name="target" inputmode="decimal" required></label><button class="btn pri">Cipta tabung</button></form></div></div>`;
  return `<div class="split"><div class="card"><h3>Import penyata bank</h3><p class="sub">Tampal teks atau CSV daripada penyata (Maybank2u, CIMB Clicks, BSN dll). Setiap baris: tarikh, butiran, amaun (negatif = keluar) atau lajur Debit/Kredit.</p>
     <textarea class="in mono" id="impT" rows="9" style="font-size:13px" placeholder="02/12/2026, PETRONAS SERI KEMBANGAN, -62.40&#10;03/12/2026, MYDIN USJ, -48.90&#10;25/12/2026, GAJI JANM, 4350.00"></textarea>
     <div class="row" style="margin-top:12px"><input class="in" type="file" id="impF" accept=".csv,.txt,text/plain,text/csv" style="flex:1"><button class="btn" id="impP">Semak</button></div></div>
    <div class="card"><div class="row between"><h3 style="margin:0">Pratonton</h3>${pend.length ? `<button class="btn pri sm" id="impGo">Import ${pend.length} transaksi</button>` : ''}</div>
     ${pend.length ? `<p class="sub" style="margin-top:8px">Masuk ${RM(pend.filter(p => p.type === 'in').reduce((a, p) => a + p.amt, 0))} · Keluar ${RM(pend.filter(p => p.type === 'out').reduce((a, p) => a + p.amt, 0))}</p><div class="scroll"><table class="t"><thead><tr><th>Tarikh</th><th>Butiran</th><th>Kategori</th><th class="r">RM</th></tr></thead><tbody>${pend.map((p, i) => `<tr><td class="nw">${esc(fmtDs(p.date))}</td><td class="xs">${esc(p.note)}</td><td><select class="in" data-pc="${i}" style="min-height:36px;padding:4px 30px 4px 10px;font-size:14px">${(p.type === 'in' ? IN : OUT).map(c => `<option ${c === p.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></td><td class="r mono nw ${p.type === 'in' ? 'up' : ''}">${p.type === 'in' ? '+' : '−'}${fmt(p.amt)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty" style="margin-top:12px">Tekan Semak untuk melihat transaksi sebelum direkodkan.</div>'}</div></div>`;
}
function trend(box, m) {
  if (box.clientWidth < 80) return;
  const W = box.clientWidth, H = box.clientHeight, ms = Array.from({ length: 6 }, (_, i) => addM(m, i - 5)), d = ms.map(sum);
  const mx = Math.max(1, ...d.map(x => Math.max(x.i, x.o))), ml = 44, mb = 24, mt = 18, gw = (W - ml) / 6, bw = Math.min(22, gw * .3);
  const y = v => mt + (1 - v / mx) * (H - mt - mb);
  let g = `<svg viewBox="0 0 ${W} ${H}">`;
  [0, .5, 1].forEach(f => g += `<line x1="${ml}" x2="${W}" y1="${y(mx * f)}" y2="${y(mx * f)}" stroke="var(--line)"/><text x="${ml - 6}" y="${y(mx * f) + 4}" text-anchor="end" class="mono" style="font-size:11px">${fmt(mx * f / 1000, 1)}k</text>`);
  d.forEach((x, i) => { const cx = ml + gw * (i + .5); g += `<rect x="${cx - bw - 2}" y="${y(x.i)}" width="${bw}" height="${H - mb - y(x.i)}" rx="4" fill="var(--up)" opacity=".8"/><rect x="${cx + 2}" y="${y(x.o)}" width="${bw}" height="${H - mb - y(x.o)}" rx="4" fill="var(--lime)" ${ms[i] === m ? '' : 'opacity=".55"'}/><text x="${cx}" y="${H - 6}" text-anchor="middle" style="${ms[i] === m ? 'fill:var(--ink);font-weight:600' : ''}">${BLN[+ms[i].slice(5) - 1]}</text>`; });
  box.innerHTML = g + '</svg>';
}
function parseImport(text) {
  const rows = KC.parseCSV(text.trim()); if (!rows.length) return [];
  const head = rows[0].map(h => h.toLowerCase()); const hasHead = head.some(h => /tarikh|date|butiran|desc|amaun|amount|debit|kredit|credit/.test(h));
  const ix = re => head.findIndex(h => re.test(h));
  const iD = hasHead ? ix(/tarikh|date/) : 0, iN = hasHead ? ix(/butiran|desc|keterangan|particular/) : 1, iA = hasHead ? ix(/amaun|amount/) : 2, iDr = hasHead ? ix(/debit|keluar|withdraw/) : -1, iCr = hasHead ? ix(/kredit|credit|masuk|deposit/) : -1;
  const toD = v => { v = String(v || '').trim(); let mm = v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/); if (mm) { const y = mm[3].length === 2 ? '20' + mm[3] : mm[3]; return y + '-' + KC.pad(+mm[2]) + '-' + KC.pad(+mm[1]); } mm = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (mm) return mm[1] + '-' + KC.pad(+mm[2]) + '-' + KC.pad(+mm[3]); const d = new Date(v); return isNaN(d) ? null : ymd(d); };
  return rows.slice(hasHead ? 1 : 0).map(r => {
    const date = toD(r[iD]); if (!date) return null;
    let amt; if (iDr >= 0 || iCr >= 0) { const dr = num(r[iDr]), cr = num(r[iCr]); amt = cr ? Math.abs(cr) : -Math.abs(dr); } else { const raw = String(r[iA] ?? r[r.length - 1]); amt = num(raw); if (/DR|-$/.test(raw.toUpperCase().trim()) && amt > 0) amt = -amt; }
    if (!amt) return null;
    const note = String(r[iN >= 0 ? iN : 1] || '').trim().slice(0, 80), [t, cat] = guess(note), type = amt > 0 ? 'in' : 'out';
    return { date, note, amt: Math.abs(amt), type, cat: t === type ? cat : (type === 'in' ? 'Lain-lain' : (cat === 'Gaji' ? 'Lain-lain' : cat)) };
  }).filter(Boolean);
}
function txModal() {
  KC.modal({ title: 'Catat transaksi', body: `<form class="form" id="txF"><div class="fld full"><span>Jenis</span><div class="seg" id="txT"><button type="button" class="on" data-v="out">Perbelanjaan</button><button type="button" data-v="in">Pendapatan</button></div></div>
   <label class="fld"><span>Amaun (RM)</span><input class="in" name="amt" inputmode="decimal" required></label><label class="fld"><span>Tarikh</span><input class="in" type="date" name="date" value="${today()}"></label>
   <label class="fld full"><span>Kategori</span><select class="in" name="cat">${OUT.map(c => `<option>${esc(c)}</option>`).join('')}</select></label><label class="fld full"><span>Butiran</span><input class="in" name="note" placeholder="cth. Makan tengah hari"></label></form>`,
    onOpen: b => { let type = 'out'; $('#txT', b).onclick = e => { const x = e.target.closest('button'); if (!x) return; type = x.dataset.v; $$('#txT button', b).forEach(y => y.classList.toggle('on', y === x)); $('[name=cat]', b).innerHTML = (type === 'in' ? IN : OUT).map(c => `<option>${esc(c)}</option>`).join(''); }; b.dataset.type = 'out'; $('#txT', b).addEventListener('click', () => b.dataset.type = type); },
    actions: [{ label: 'Batal' }, { label: 'Simpan', pri: true, fn: b => { const f = Object.fromEntries(new FormData($('#txF', b))); const amt = num(f.amt); if (!amt) { KC.toast('Masukkan amaun.'); return false; } const type = $('#txT .on', b).dataset.v; S().tx.push({ id: uid(), date: f.date || today(), type, cat: f.cat, amt, note: f.note }); S().month = ym(f.date || today()); save(); KC.rerender(true); KC.toast('Transaksi disimpan.'); } }] });
}
function bind(el, m) {
  const s = S();
  $$('[data-tab]', el).forEach(b => b.onclick = () => { tab = b.dataset.tab; KC.rerender(true); });
  $('#mPrev', el).onclick = () => { s.month = addM(m, -1); KC.rerender(true); };
  $('#mNext', el).onclick = () => { s.month = addM(m, 1); KC.rerender(true); };
  $('#kAddTx', el).onclick = txModal;
  el.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.dtx) { s.tx = s.tx.filter(x => x.id !== t.dataset.dtx); save(); KC.rerender(true); KC.toast('Transaksi dipadam.'); }
    if (t.dataset.dbill) { s.bills = s.bills.filter(x => x.id !== t.dataset.dbill); save(); KC.rerender(true); }
    if (t.dataset.dgoal) KC.confirm('Padam tabung?', 'Rekod tabung ini akan dibuang.', () => { s.goals = s.goals.filter(x => x.id !== t.dataset.dgoal); save(); KC.rerender(true); }, 'Padam');
    if (t.id === 'kCsv') KC.download('transaksi-' + m + '.csv', KC.csv([['Tarikh', 'Jenis', 'Kategori', 'Amaun', 'Butiran'], ...s.tx.filter(x => ym(x.date) === m).map(x => [x.date, x.type === 'in' ? 'Masuk' : 'Keluar', x.cat, x.amt, x.note])]));
    if (t.id === 'impP') { pend = parseImport($('#impT').value); if (!pend.length) KC.toast('Tiada baris sah. Pastikan ada tarikh dan amaun.'); KC.rerender(true); }
    if (t.id === 'impGo') { pend.forEach(p => s.tx.push({ id: uid(), ...p })); KC.toast(pend.length + ' transaksi diimport.'); s.month = ym(pend[0].date); pend = []; save(); tab = 'ikhtisar'; KC.rerender(true); }
  };
  el.onchange = e => {
    const t = e.target;
    if (t.dataset.bill) { const b = s.bills.find(x => x.id === t.dataset.bill); b.paid[m] = t.checked; save(); KC.rerender(true); }
    if (t.dataset.bud) { s.budget[t.dataset.bud] = num(t.value); save(); }
    if (t.dataset.pc != null && pend[+t.dataset.pc]) pend[+t.dataset.pc].cat = t.value;
    if (t.id === 'impF' && t.files[0]) t.files[0].text().then(x => { $('#impT').value = x; });
  };
  el.onsubmit = e => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f));
    if (f.id === 'billF') { s.bills.push({ id: uid(), name: d.name, amt: num(d.amt), day: Math.min(31, Math.max(1, num(d.day) || 1)), paid: {} }); }
    else if (f.id === 'goalF') { s.goals.push({ id: uid(), name: d.name, target: num(d.target), saved: 0 }); }
    else if (f.dataset.gadd) { const g = s.goals.find(x => x.id === f.dataset.gadd); g.saved = num(g.saved) + num(d.amt); KC.toast(RM(num(d.amt), 0) + ' ditambah ke ' + g.name + '.'); }
    else return;
    save(); KC.rerender(true);
  };
  const qi = $('#kQ', el); if (qi) qi.oninput = () => { q = qi.value; const pos = qi.selectionStart; KC.rerender(true); const n = $('#kQ'); n.focus(); n.setSelectionRange(pos, pos); };
}

KC.views.kewangan = { key: KEY, render, blank, stats: () => { const m = ym(today()); return sum(m); } };
}

/* Kota Cikgu — Perancangan Kahwin: a live spreadsheet of bookings and money spent */
{
const { $, $$, esc, num, fmt, RM, uid, today, parseD, fmtD, fmtDs, store, clone } = KC;
const KEY = 'kahwin';
const KAT = ['Nikah', 'Hantaran', 'Pakaian & andam', 'Majlis & dewan', 'Katering', 'Pelamin & dekor', 'Fotografi & video', 'Kad & cenderahati', 'Persembahan', 'Bulan madu', 'Lain-lain'];
const STATUS = ['Belum mula', 'Survey', 'Ditempah', 'Deposit', 'Selesai'];
const OLEH = ['Saya', 'Pasangan', 'Berdua', 'Keluarga'];
const COLS = [
  { k: 'kat', h: 'Kategori', t: 'sel', o: KAT, w: 150 },
  { k: 'item', h: 'Perkara', t: 'txt', w: 220 },
  { k: 'vendor', h: 'Vendor', t: 'txt', w: 170 },
  { k: 'status', h: 'Status', t: 'sel', o: STATUS, w: 120 },
  { k: 'bajet', h: 'Bajet (RM)', t: 'num', w: 110 },
  { k: 'kos', h: 'Kos sebenar (RM)', t: 'num', w: 130 },
  { k: 'bayar', h: 'Dibayar (RM)', t: 'num', w: 120 },
  { k: 'baki', h: 'Baki (RM)', t: 'calc', w: 110, f: r => (num(r.kos) || num(r.bajet)) - num(r.bayar), fx: i => `=IF(F${i}>0,F${i},E${i})-G${i}` },
  { k: 'tarikh', h: 'Tarikh bayar', t: 'date', w: 130 },
  { k: 'oleh', h: 'Dibayar oleh', t: 'sel', o: OLEH, w: 120 },
  { k: 'nota', h: 'Catatan', t: 'txt', w: 220 }
];
const L = i => String.fromCharCode(65 + i);
const R = (kat, item, vendor, status, bajet, kos, bayar, tarikh, oleh, nota) => ({ id: uid(), kat, item, vendor, status, bajet, kos, bayar, tarikh, oleh, nota });
const def = () => ({
  _contoh: true,
  meta: { nikah: '2027-06-12', sanding: '2027-06-13', pax: 800, sasaran: 38000, nama: 'Majlis kami' },
  tab: { simpanan: 9500, saya: 900, pasangan: 700 },
  rows: [
    R('Nikah', 'Kursus pra-perkahwinan (berdua)', 'Pejabat agama daerah', 'Selesai', 400, 400, 400, '2026-08-16', 'Berdua', 'Sijil sudah diterima'),
    R('Nikah', 'Pendaftaran & borang nikah', 'Pejabat agama daerah', 'Ditempah', 150, 120, 0, '2027-04-10', 'Saya', 'Ujian HIV bulan Mac'),
    R('Nikah', 'Mas kahwin', '', 'Belum mula', 300, '', 0, '2027-06-12', 'Saya', 'Ikut kadar negeri'),
    R('Hantaran', 'Wang hantaran', '', 'Survey', 12000, 12000, 4000, '2027-05-01', 'Saya', 'Bayar ansuran dari tabung'),
    R('Hantaran', 'Cincin tunang & nikah', 'Kedai emas Jalan TAR', 'Selesai', 2500, 2380, 2380, '2026-10-05', 'Saya', ''),
    R('Hantaran', 'Dulang & gubahan (7 dulang)', 'Butik Hantaran Seri', 'Deposit', 900, 850, 300, '2027-05-20', 'Pasangan', ''),
    R('Pakaian & andam', 'Baju nikah (putih)', 'Butik Nur Ayu', 'Deposit', 1500, 1650, 500, '2027-04-30', 'Pasangan', 'Fitting 2x'),
    R('Pakaian & andam', 'Baju sanding & sampin', 'Butik Nur Ayu', 'Ditempah', 1800, 1800, 0, '2027-05-15', 'Berdua', ''),
    R('Pakaian & andam', 'Mak andam (2 hari)', 'Kak Ros Andam', 'Deposit', 1800, 1700, 500, '2027-06-01', 'Pasangan', ''),
    R('Majlis & dewan', 'Sewa dewan orang ramai', 'Dewan MPKj', 'Deposit', 1500, 1300, 500, '2027-05-10', 'Keluarga', 'Deposit dikembalikan selepas majlis'),
    R('Katering', 'Katering 800 pax (nasi minyak)', 'Katering Pak Long', 'Deposit', 9600, 9200, 3000, '2027-06-05', 'Keluarga', 'RM11.50 seorang'),
    R('Katering', 'Kek pengantin', 'Kek Lily', 'Belum mula', 350, '', 0, '', 'Berdua', ''),
    R('Pelamin & dekor', 'Pelamin & dekorasi dewan', 'Seri Pelamin', 'Survey', 3500, '', 0, '', 'Berdua', '3 sebut harga'),
    R('Pelamin & dekor', 'Bilik pengantin', '', 'Belum mula', 400, '', 0, '', 'Pasangan', ''),
    R('Fotografi & video', 'Jurugambar & video 2 hari', 'Lensa Kita Studio', 'Deposit', 2800, 2600, 800, '2027-06-08', 'Saya', 'Termasuk album'),
    R('Kad & cenderahati', 'Kad jemputan digital', 'Kad Digital MY', 'Selesai', 120, 99, 99, '2026-11-20', 'Saya', ''),
    R('Kad & cenderahati', 'Doorgift 800 unit', '', 'Survey', 1600, '', 0, '', 'Berdua', 'Cari pembekal pukal'),
    R('Persembahan', 'Kompang & PA system', 'Kumpulan Kompang Taman', 'Ditempah', 700, 650, 0, '2027-06-10', 'Keluarga', ''),
    R('Bulan madu', 'Bulan madu Langkawi 3H2M', '', 'Belum mula', 2500, '', 0, '', 'Berdua', ''),
    R('Lain-lain', 'Khemah & kerusi tambahan', '', 'Belum mula', 800, '', 0, '', 'Keluarga', '')
  ]
});
const blank = () => ({ meta: { nikah: '', sanding: '', pax: 0, sasaran: 0, nama: '' }, tab: { simpanan: 0, saya: 0, pasangan: 0 }, rows: [] });
store.reg(KEY, def);
const S = () => store.get(KEY);
const save = () => { delete S()._contoh; store.save(KEY); };

/* sheet state (not persisted) */
let sel = { r: 0, c: 1 }, editing = null, sort = null, filt = { status: '', kat: '', q: '' }, undo = [], redo = [];
const snap = () => { undo.push(JSON.stringify(S().rows)); if (undo.length > 80) undo.shift(); redo = []; };
const view = () => {
  let rows = S().rows.map((r, i) => ({ r, i }));
  const q = filt.q.toLowerCase();
  rows = rows.filter(({ r }) => (!filt.status || r.status === filt.status) && (!filt.kat || r.kat === filt.kat) && (!q || [r.item, r.vendor, r.nota, r.kat].join(' ').toLowerCase().includes(q)));
  if (sort) { const c = COLS[sort.c]; rows.sort((a, b) => { const va = c.t === 'calc' ? c.f(a.r) : a.r[c.k], vb = c.t === 'calc' ? c.f(b.r) : b.r[c.k]; const x = (c.t === 'num' || c.t === 'calc') ? num(va) - num(vb) : String(va || '').localeCompare(String(vb || '')); return x * sort.d; }); }
  return rows;
};
const disp = (c, r) => {
  const v = c.t === 'calc' ? c.f(r) : r[c.k];
  if (c.t === 'num' || c.t === 'calc') return v === '' || v == null ? '' : fmt(num(v), 2);
  if (c.k === 'status') return v ? `<span class="st st-${STATUS.indexOf(v)}">${esc(v)}</span>` : '';
  if (c.t === 'date') return v ? esc(fmtDs(v) + ' ' + String(v).slice(2, 4)) : '';
  return esc(v);
};

function totals(rows) {
  const t = { bajet: 0, kos: 0, bayar: 0, baki: 0, done: 0, n: rows.length, kat: {} };
  rows.forEach(r => {
    const eff = num(r.kos) || num(r.bajet);
    t.bajet += num(r.bajet); t.kos += eff; t.bayar += num(r.bayar); t.baki += eff - num(r.bayar);
    if (r.status === 'Selesai') t.done++;
    const k = t.kat[r.kat] = t.kat[r.kat] || { b: 0, k: 0, p: 0 }; k.b += num(r.bajet); k.k += eff; k.p += num(r.bayar);
  });
  return t;
}

function render(el) {
  const s = S(), m = s.meta, t = totals(s.rows);
  const days = m.nikah ? Math.ceil((parseD(m.nikah) - parseD(today())) / 864e5) : null;
  const target = num(m.sasaran) || t.kos;
  const pct = target ? Math.min(100, t.bayar / target * 100) : 0;
  const upcoming = s.rows.filter(r => r.tarikh && r.tarikh >= today() && (num(r.kos) || num(r.bajet)) - num(r.bayar) > 0).sort((a, b) => a.tarikh.localeCompare(b.tarikh)).slice(0, 5);
  const kats = Object.entries(t.kat).sort((a, b) => b[1].k - a[1].k);
  const maxK = Math.max(1, ...kats.map(([, v]) => Math.max(v.k, v.b)));
  const months = days != null && days > 0 ? Math.max(1, Math.ceil(days / 30.44)) : 0;
  const need = Math.max(0, t.baki - num(s.tab.simpanan));
  const perMonth = months ? need / months : 0;
  const contrib = num(s.tab.saya) + num(s.tab.pasangan);
  el.innerHTML = `
  <div class="head rv"><div><div class="eyebrow">07 — Perancangan kahwin</div><h1>Hari bahagia, <em>bajet terkawal.</em></h1><p>Hamparan tempahan dan perbelanjaan majlis. Klik sel untuk pilih, taip terus untuk tulis, Enter untuk sunting, anak panah untuk bergerak. Baki dikira sendiri.</p></div>
   <div class="row">${s._contoh ? '<span class="chip wait">Data contoh</span>' : ''}<span class="chip info">${t.n} perkara</span></div></div>

  <div class="g4 rv">
   <div class="card kpi"><div class="l">Hari ke akad nikah</div><div class="v">${days == null ? '—' : `<span data-count="${Math.max(0, days)}">0</span>`}</div><div class="d">${m.nikah ? esc(fmtD(m.nikah)) : 'Tetapkan tarikh di bawah'}</div></div>
   <div class="card kpi"><div class="l">Jumlah kos (sebenar/bajet)</div><div class="v" data-count="${t.kos}" data-f="rm0">0</div><div class="d">Bajet asal ${RM(t.bajet, 0)}</div></div>
   <div class="card kpi"><div class="l">Sudah dibayar</div><div class="v up" data-count="${t.bayar}" data-f="rm0">0</div><div class="d">${fmt(t.kos ? t.bayar / t.kos * 100 : 0, 0)}% daripada kos</div></div>
   <div class="card kpi"><div class="l">Baki perlu dibayar</div><div class="v gold" data-count="${t.baki}" data-f="rm0">0</div><div class="d">${t.done}/${t.n} perkara selesai</div></div>
  </div>

  <div class="card rv" style="margin-top:18px;padding:0">
   <div class="row between" style="padding:14px 16px;gap:10px">
    <div class="row" style="gap:8px">
     <button class="btn sm pri" id="kAdd">+ Baris</button>
     <button class="btn sm" id="kDel">Padam baris</button>
     <button class="btn sm" id="kUndo" title="Ctrl+Z">Buat asal</button>
     <button class="btn sm" id="kRedo" title="Ctrl+Y">Buat semula</button>
    </div>
    <div class="row" style="gap:8px">
     <input class="in" id="kQ" placeholder="Cari…" value="${esc(filt.q)}" style="width:150px;min-height:38px;padding:6px 12px">
     <select class="in" id="kFs" style="width:auto;min-height:38px;padding:6px 34px 6px 12px"><option value="">Semua status</option>${STATUS.map(x => `<option ${filt.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
     <select class="in" id="kFk" style="width:auto;min-height:38px;padding:6px 34px 6px 12px"><option value="">Semua kategori</option>${KAT.map(x => `<option ${filt.kat === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
     <button class="btn sm" id="kTsv" title="Tampal terus ke Google Sheets">Salin ke Google Sheets</button>
     <button class="btn sm" id="kCsv">CSV</button>
    </div>
   </div>
   <div class="sheet" style="border-radius:0;border-left:0;border-right:0;border-bottom:0">
    <div class="fbar"><div class="addr" id="kAddr">A1</div><div class="fx">fx</div><input id="kFx" aria-label="Isi sel" spellcheck="false"></div>
    <div class="grid" id="kGrid" tabindex="0"></div>
   </div>
  </div>

  <div class="g3 rv" style="margin-top:18px">
   <div class="card"><h3>Ikut kategori</h3><p class="sub">Kos berbanding bajet · garis putih = bajet</p>
    <div class="bars">${kats.map(([k, v]) => `<div class="bar"><span>${esc(k)}</span><div class="tr"><i style="width:${v.k / maxK * 100}%;--c:${v.k > v.b && v.b ? 'var(--coral)' : 'var(--lime)'}"></i><b style="left:${Math.min(99.5, v.b / maxK * 100)}%"></b></div><span class="mono xs nw">${RM(v.k, 0)}</span></div>`).join('') || '<div class="empty">Tiada data</div>'}</div>
   </div>
   <div class="card"><h3>Bayaran akan datang</h3><p class="sub">Baki tertunggak mengikut tarikh</p>
    ${upcoming.length ? upcoming.map(r => { const d = Math.ceil((parseD(r.tarikh) - parseD(today())) / 864e5); return `<div class="rec"><div><b>${esc(r.item)}</b><div class="xs mut">${esc(fmtD(r.tarikh))} · ${d} hari lagi · ${esc(r.oleh)}</div></div><span class="mono gold nw">${RM((num(r.kos) || num(r.bajet)) - num(r.bayar), 0)}</span></div>`; }).join('') : '<div class="empty">Tiada bayaran tertunggak bertarikh.</div>'}
   </div>
   <div class="card"><h3>Tabung berdua</h3><p class="sub">Cukupkah simpanan sebelum hari nikah?</p>
    <div class="row" style="gap:16px;align-items:center;margin-bottom:14px">
     <div class="ring" style="--p:${pct.toFixed(1)}"><div>${fmt(pct, 0)}%<small>dibayar</small></div></div>
     <div><div class="xs mut">Perlu disimpan sebulan</div><div class="mono" style="font-size:22px;font-weight:600">${RM(perMonth, 0)}</div><div class="xs ${contrib >= perMonth ? 'up' : 'dn'}">Caruman berdua ${RM(contrib, 0)} · ${contrib >= perMonth ? 'mencukupi' : 'kurang ' + RM(perMonth - contrib, 0)}</div></div>
    </div>
    <div class="form">
     <label class="fld"><span>Tarikh nikah</span><input class="in" type="date" id="km-nikah" value="${esc(m.nikah)}"></label>
     <label class="fld"><span>Sasaran keseluruhan (RM)</span><input class="in" inputmode="decimal" id="km-sasaran" value="${esc(m.sasaran)}"></label>
     <label class="fld"><span>Simpanan terkumpul (RM)</span><input class="in" inputmode="decimal" id="kt-simpanan" value="${esc(s.tab.simpanan)}"></label>
     <label class="fld"><span>Jemputan (pax)</span><input class="in" inputmode="numeric" id="km-pax" value="${esc(m.pax)}"></label>
     <label class="fld"><span>Simpanan bulanan saya</span><input class="in" inputmode="decimal" id="kt-saya" value="${esc(s.tab.saya)}"></label>
     <label class="fld"><span>Simpanan bulanan pasangan</span><input class="in" inputmode="decimal" id="kt-pasangan" value="${esc(s.tab.pasangan)}"></label>
    </div>
    <p class="note" style="margin-top:10px">${months ? months + ' bulan lagi · baki selepas simpanan ' + RM(need, 0) : 'Tetapkan tarikh nikah untuk kiraan bulanan.'}${num(m.pax) ? ' · kos seorang tetamu ≈ ' + RM(t.kos / num(m.pax)) : ''}</p>
   </div>
  </div>`;
  drawGrid();
  bind(el);
}

function drawGrid() {
  const g = $('#kGrid'); if (!g) return;
  const rows = view(), t = totals(rows.map(x => x.r));
  sel.r = Math.max(0, Math.min(sel.r, rows.length - 1)); sel.c = Math.max(0, Math.min(sel.c, COLS.length - 1));
  g.innerHTML = `<table><thead><tr><th class="rn"></th>${COLS.map((c, i) => `<th style="min-width:${c.w}px">${L(i)}</th>`).join('')}</tr>
  <tr><th class="rn">1</th>${COLS.map((c, i) => `<th data-sort="${i}">${esc(c.h)}${sort && sort.c === i ? (sort.d > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(({ r }, ri) => `<tr class="${ri === sel.r ? 'selrow' : ''}"><td class="rn">${ri + 2}</td>${COLS.map((c, ci) => `<td data-r="${ri}" data-c="${ci}" class="${c.t === 'num' || c.t === 'calc' ? 'n' : ''} ${c.t === 'calc' ? 'calc' : ''} ${ri === sel.r && ci === sel.c ? 'sel' : ''}">${disp(c, r)}</td>`).join('')}</tr>`).join('')}
  ${rows.length ? '' : `<tr><td class="rn">2</td><td colspan="${COLS.length}" style="color:var(--mut)">Tiada baris. Tekan + Baris untuk mula.</td></tr>`}</tbody>
  <tfoot><tr><td class="rn">Σ</td><td colspan="4" style="color:var(--mut)">Jumlah (${rows.length} baris)</td><td class="n">${fmt(t.bajet)}</td><td class="n">${fmt(rows.reduce((a, x) => a + num(x.r.kos), 0))}</td><td class="n up">${fmt(t.bayar)}</td><td class="n gold">${fmt(t.baki)}</td><td colspan="3"></td></tr></tfoot></table>`;
  updBar();
}
function cellEl(r, c) { return $(`#kGrid td[data-r="${r}"][data-c="${c}"]`); }
function updBar() {
  const rows = view(), x = rows[sel.r], c = COLS[sel.c];
  $('#kAddr').textContent = L(sel.c) + (sel.r + 2);
  const fx = $('#kFx');
  if (!x) { fx.value = ''; fx.disabled = true; return; }
  fx.disabled = c.t === 'calc';
  fx.value = c.t === 'calc' ? c.fx(sel.r + 2) : (x.r[c.k] ?? '');
}
function select(r, c, scroll = true) {
  const rows = view(); if (!rows.length) return;
  r = Math.max(0, Math.min(r, rows.length - 1)); c = Math.max(0, Math.min(c, COLS.length - 1));
  $$('#kGrid td.sel').forEach(e => e.classList.remove('sel')); $$('#kGrid tr.selrow').forEach(e => e.classList.remove('selrow'));
  sel = { r, c };
  const td = cellEl(r, c); if (td) { td.classList.add('sel'); td.parentElement.classList.add('selrow'); scroll && td.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  updBar();
}
function setCell(r, c, val, flash = true) {
  const rows = view(), x = rows[r], col = COLS[c]; if (!x || col.t === 'calc') return;
  if (col.t === 'num') val = val === '' ? '' : num(val);
  if (String(x.r[col.k] ?? '') === String(val)) return;
  snap(); x.r[col.k] = val; save();
  re(); select(r, c, false);
  if (flash) { const td = cellEl(r, c); td && td.classList.add('flash'); }
  focusGrid();
}
function re() { const g = $('#kGrid'), sl = g ? g.scrollLeft : 0, st = g ? g.scrollTop : 0, y = scrollY; KC.rerender(true); const n = $('#kGrid'); if (n) { n.scrollLeft = sl; n.scrollTop = st; } scrollTo(0, y); }
const focusGrid = () => $('#kGrid')?.focus({ preventScroll: true });
function edit(seed) {
  const rows = view(), x = rows[sel.r], col = COLS[sel.c]; if (!x || col.t === 'calc') return;
  const td = cellEl(sel.r, sel.c); if (!td) return;
  editing = { r: sel.r, c: sel.c };
  let inp;
  if (col.t === 'sel') { inp = document.createElement('select'); inp.innerHTML = '<option value=""></option>' + col.o.map(o => `<option ${x.r[col.k] === o ? 'selected' : ''}>${esc(o)}</option>`).join(''); }
  else { inp = document.createElement('input'); inp.type = col.t === 'date' ? 'date' : 'text'; if (col.t === 'num') inp.inputMode = 'decimal'; inp.value = seed != null ? seed : (x.r[col.k] ?? ''); }
  td.appendChild(inp); inp.focus();
  if (col.t === 'sel' && inp.showPicker) { try { inp.showPicker(); } catch { } }
  let done = false;
  const commit = (move) => { if (done) return; done = true; const v = inp.value; editing = null; inp.remove(); setCell(sel.r, sel.c, v); if (move) select(sel.r + move[0], sel.c + move[1]); };
  const cancel = () => { if (done) return; done = true; editing = null; inp.remove(); focusGrid(); };
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); commit([1, 0]); }
    else if (e.key === 'Tab') { e.preventDefault(); commit([0, e.shiftKey ? -1 : 1]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
    e.stopPropagation();
  });
  inp.addEventListener('blur', () => commit());
  if (col.t === 'sel') inp.addEventListener('change', () => commit());
}
function addRow() {
  snap(); const s = S(); const r = R(filt.kat || 'Lain-lain', '', '', filt.status || 'Belum mula', '', '', '', '', 'Berdua', '');
  s.rows.push(r); save(); filt.q = ''; sort = null;
  re(); const rows = view(); select(rows.findIndex(x => x.r === r), 1); edit();
}
function delRow() {
  const rows = view(), x = rows[sel.r]; if (!x) return;
  snap(); S().rows.splice(x.i, 1); save(); re(); select(sel.r, sel.c); KC.toast('Baris dipadam. Ctrl+Z untuk buat asal.');
}
function doUndo(back = true) {
  const from = back ? undo : redo, to = back ? redo : undo; if (!from.length) return;
  to.push(JSON.stringify(S().rows)); S().rows = JSON.parse(from.pop()); save(); re(); select(sel.r, sel.c);
}
function tsv(rows) { return [COLS.map(c => c.h), ...rows.map(({ r }) => COLS.map(c => c.t === 'calc' ? c.f(r) : (r[c.k] ?? '')))].map(a => a.map(v => String(v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n'); }

function bind(el) {
  const g = $('#kGrid', el);
  g.addEventListener('mousedown', e => { const td = e.target.closest('td[data-c]'); if (!td || editing) return; select(+td.dataset.r, +td.dataset.c, false); });
  g.addEventListener('dblclick', e => { const td = e.target.closest('td[data-c]'); if (td) edit(); });
  g.addEventListener('click', e => {
    const th = e.target.closest('th[data-sort]');
    if (th) { const c = +th.dataset.sort; sort = sort && sort.c === c ? (sort.d > 0 ? { c, d: -1 } : null) : { c, d: 1 }; drawGrid(); return; }
    const td = e.target.closest('td[data-c]'); if (td && matchMedia('(pointer:coarse)').matches && !editing) edit();
  });
  g.addEventListener('keydown', e => {
    if (editing) return;
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    if (mod && k.toLowerCase() === 'z') { e.preventDefault(); doUndo(!e.shiftKey); return; }
    if (mod && k.toLowerCase() === 'y') { e.preventDefault(); doUndo(false); return; }
    if (mod && k.toLowerCase() === 'c') { const x = view()[sel.r]; if (x) { const c = COLS[sel.c]; KC.copy(String(c.t === 'calc' ? c.f(x.r) : x.r[c.k] ?? '')); } e.preventDefault(); return; }
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k];
    if (mv) { e.preventDefault(); select(sel.r + mv[0], sel.c + mv[1]); return; }
    if (k === 'Tab') { e.preventDefault(); select(sel.r, sel.c + (e.shiftKey ? -1 : 1)); return; }
    if (k === 'Enter' || k === 'F2') { e.preventDefault(); edit(); return; }
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); setCell(sel.r, sel.c, ''); return; }
    if (k.length === 1 && !mod && !e.altKey) { const c = COLS[sel.c]; if (c.t === 'txt' || c.t === 'num') { e.preventDefault(); edit(k); } else if (c.t !== 'calc') { e.preventDefault(); edit(); } }
  });
  g.addEventListener('paste', e => {
    if (editing) return;
    const text = (e.clipboardData || window.clipboardData).getData('text'); if (!text) return;
    e.preventDefault();
    const grid = text.replace(/\r/g, '').split('\n').filter((l, i, a) => l !== '' || i < a.length - 1).map(l => l.split('\t'));
    snap();
    const s = S(); let rows = view();
    grid.forEach((line, i) => {
      let x = rows[sel.r + i];
      if (!x) { const r = R('Lain-lain', '', '', 'Belum mula', '', '', '', '', 'Berdua', ''); s.rows.push(r); x = { r }; }
      line.forEach((v, j) => { const c = COLS[sel.c + j]; if (!c || c.t === 'calc') return; let val = v.trim(); if (c.t === 'num') val = val === '' ? '' : num(val); if (c.t === 'sel' && val && !c.o.includes(val)) { const hit = c.o.find(o => o.toLowerCase().startsWith(val.toLowerCase())); val = hit || (c.k === 'kat' ? 'Lain-lain' : c.o[0]); } x.r[c.k] = val; });
    });
    save(); re(); select(sel.r, sel.c); KC.toast(grid.length + ' baris ditampal.');
  });
  const fx = $('#kFx', el);
  fx.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); setCell(sel.r, sel.c, fx.value); } if (e.key === 'Escape') { updBar(); focusGrid(); } });
  fx.addEventListener('change', () => setCell(sel.r, sel.c, fx.value));
  $('#kAdd', el).onclick = addRow; $('#kDel', el).onclick = delRow;
  $('#kUndo', el).onclick = () => doUndo(true); $('#kRedo', el).onclick = () => doUndo(false);
  $('#kQ', el).oninput = e => { filt.q = e.target.value; drawGrid(); };
  $('#kFs', el).onchange = e => { filt.status = e.target.value; drawGrid(); };
  $('#kFk', el).onchange = e => { filt.kat = e.target.value; drawGrid(); };
  $('#kTsv', el).onclick = () => KC.copy(tsv(view()));
  $('#kCsv', el).onclick = () => { const rows = view(); KC.download('perancangan-kahwin.csv', KC.csv([COLS.map(c => c.h), ...rows.map(({ r }) => COLS.map(c => c.t === 'calc' ? c.f(r).toFixed(2) : r[c.k] ?? ''))])); };
  let mt;
  $$('[id^="km-"],[id^="kt-"]', el).forEach(inp => inp.addEventListener('change', () => {
    const s = S(), [g2, k] = inp.id.split('-');
    (g2 === 'km' ? s.meta : s.tab)[k] = inp.type === 'date' ? inp.value : num(inp.value);
    save(); clearTimeout(mt); mt = setTimeout(re, 50);
  }));
}

KC.views.kahwin = { key: KEY, render, blank, segar: () => { undo = []; redo = []; editing = null; sel = { r: 0, c: 1 }; }, stats: () => { const s = S(), t = totals(s.rows); return { ...t, nikah: s.meta.nikah }; } };
}

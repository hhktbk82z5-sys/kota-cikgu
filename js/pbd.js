/* Kota Cikgu — Rekod PBD: class lists (read from a PDF), TP1–TP6 per pupil per SP, one table to print or keep as PDF */
{
const { $, $$, esc, fmt, uid, today, fmtD, fmtDs, store, clone } = KC;
const KEY = 'pbd', PK = KC.pakej, B = KC.pbdBaca, DS = KC.dskp;
/* 0 = TD. [label, colour on screen, tint on paper, ink on paper] */
const TP = [['TD', '#b9abb6', '#eceaee', '#5c5563'], ['TP1', '#f497a8', '#fbdfe4', '#a32c46'], ['TP2', '#ffb08f', '#fde5d8', '#a04a1f'], ['TP3', '#f3cf8a', '#fbf0d0', '#7d5a0c'], ['TP4', '#93dcb6', '#dcf3e6', '#1f6b45'], ['TP5', '#9fd8ef', '#dbeefa', '#1f5a86'], ['TP6', '#c5b4fa', '#e9e3fc', '#5a3ea6']];
const MAKNA = ['', 'Sangat terhad', 'Terhad', 'Memuaskan', 'Baik', 'Sangat baik', 'Cemerlang'];   // DSKP Bahasa Melayu only
const CONTOH = ['Adam', 'Aina', 'Arjun', 'Balqis', 'Chong Wei', 'Danish', 'Farah', 'Haziq', 'Iman', 'Kavitha', 'Mei Ling', 'Zara'];
const blank = () => ({ kelas: [], rek: [], guru: '', sekolah: '', akhir: null });
const def = () => {
  const m = CONTOH.map((n, i) => ({ id: 'c' + i, n: n.toUpperCase() + ' (CONTOH)' })), r = (sp, t, d, tp) => ({ id: 'r' + sp + d, k: 'ck', s: 'bm', v: '2', sp, t, d: KC.addDays(today(), d), at: 1, tp: Object.fromEntries(tp.map((x, i) => ['c' + i, x]).filter(x => x[1] != null)) });
  return { ...blank(), _contoh: true, kelas: [{ id: 'ck', nama: '2 CONTOH', tahun: '2', at: 1, murid: m }], rek: [
    r('1.1.1', 'Mendengar, mengecam, memahami dan menyebut dengan betul dan tepat', -20, [4, 5, 3, 4, 5, 2, 4, 3, 6, 4, 5, 3]), r('2.1.1', 'Membaca dengan sebutan yang betul dan intonasi yang sesuai', -13, [4, 5, 3, 5, 5, 3, 4, 3, 6, 4, 5, 0]), r('3.1.1', 'Menulis secara mekanis', -6, [5, 5, 3, 4, 6, 3, 4, 4, 6, 4, 5, 3])
  ], akhir: { k: 'ck', s: 'bm', sp: '5.1.1' } };
};
store.reg(KEY, def);
const S = () => { const s = store.get(KEY), b = blank(); for (const k in b) if (s[k] === undefined) s[k] = b[k]; return s; };
const save = () => { if (!S()._contoh) store.save(KEY); };       // trying things out on the sample is never saved
const mula = () => { if (S()._contoh) { store.data[KEY] = blank(); sel = null; } return S(); };   // first real class: the sample goes away

/* ---------- DSKP ---------- */
const J = {}, gagalJ = {};
const subOf = id => DS.SUB.find(s => s.id === id), subsOf = k => DS.SUB.filter(s => (s.y || '123456').includes(k.tahun));
function spList(id, v) { // [{sk, skt, L: [{id, c, t}]}] or null while loading
  const sub = subOf(id), f = sub.k || sub.id, d = J[f];
  if (!d) { if (!gagalJ[f] && !J['?' + f]) { J['?' + f] = 1; DS.load(f).then(x => { J[f] = x; }, () => { gagalJ[f] = 1; }).finally(() => { delete J['?' + f]; if ($('#v-pbd.on')) KC.rerender(true); }); } return null; }
  const n = {}; return DS.units(d, sub, v).flatMap(u => u.sk.map(sk => ({ sk: DS.code(sk[0]), skt: sk[1], u: u.t, L: sk[2].map(sp => { const c = DS.code(sp[0]); n[c] = (n[c] || 0) + 1; return { id: c + (n[c] > 1 ? '~' + n[c] : ''), c, t: sp[1] }; }) })));
}
const versi = (id, th) => { const sub = subOf(id), d = J[sub.k || sub.id]; return d && th === '1' && d.d['1b'] && d.d['1'] && sub.g !== 1 ? ['1b', '1'] : null; };
const rata = t => String(t).replace(/\s*\n\s*/g, ' ').trim(), kod = sp => String(sp).replace(/~\d+$/, '');
const ringkas = (t, n) => { t = rata(String(t).split('\n')[0]).replace(/[;:.,]\s*$/, ''); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + '…'; };

/* ---------- selection ---------- */
let tab = 'isi', sel = null, imp = null, bukaK = null;
const kelasOf = id => S().kelas.find(k => k.id === id);
function pilihan() {
  const s = S(), a = sel || { ...(s.akhir || {}), d: today() }; if (!s.kelas.length) return sel = null;
  if (!kelasOf(a.k)) a.k = s.kelas[0].id; const k = kelasOf(a.k), L = subsOf(k); if (!L.some(x => x.id === a.s)) { a.s = L[0].id; a.sp = a.sk = ''; }
  const V = versi(a.s, k.tahun); if (V ? !V.includes(a.v) : a.v !== k.tahun) { a.v = V ? V[0] : k.tahun; }
  a.d = a.d || today(); return sel = a;
}
const rekKini = a => S().rek.find(r => r.k === a.k && r.s === a.s && r.v === a.v && r.sp === a.sp && r.d === a.d);
const rekKelas = a => S().rek.filter(r => r.k === a.k && r.s === a.s && r.v === a.v);
/* latest TP per pupil per SP; TD counts only when there is no TP yet */
function terkini(L) {
  const o = {}; [...L].sort((a, b) => a.d.localeCompare(b.d) || a.at - b.at).forEach(r => { const x = o[r.sp] = o[r.sp] || { sp: r.sp, t: r.t, d: r.d, tp: {} }; x.d = r.d; for (const m in r.tp) if (r.tp[m] || !x.tp[m]) x.tp[m] = { v: r.tp[m], d: r.d }; });
  return Object.values(o).sort((a, b) => kod(a.sp).localeCompare(kod(b.sp), 'ms', { numeric: true }));
}
const purata = A => { const L = A.filter(v => v > 0); return L.length ? L.reduce((a, b) => a + b, 0) / L.length : null; };
function ringkasan(a) {
  const k = kelasOf(a.k), T = terkini(rekKelas(a)), bil = [0, 0, 0, 0, 0, 0, 0]; let n = 0;
  const M = k.murid.map(m => ({ m, sel: T.map(x => x.tp[m.id] || null) })); M.forEach(r => { r.p = purata(r.sel.map(c => c ? c.v : 0)); r.sel.forEach(c => { if (c) { bil[c.v]++; n++; } }); });
  return { k, T, M, bil, n, p: purata(M.flatMap(r => r.sel.map(c => c ? c.v : 0))) };
}

/* ---------- views ---------- */
const pil = (v, x = '') => `<span class="pb-t t${v}" ${x}>${TP[v][0]}</span>`;
const opt = (v, l, c) => `<option value="${esc(v)}" ${v === c ? 'selected' : ''}>${esc(l)}</option>`;
const letak = (besar, t, h) => `<label class="pr-drop ${besar ? '' : 'kecil'}" data-drop><input type="file" id="pbFail" accept="application/pdf,.pdf,image/*" multiple><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 8h26l12 12v36H14z M40 8v12h12 M22 30h22 M22 38h22 M22 46h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg><span><b>${t}</b><small>${h}</small></span><i class="btn sm ${besar ? 'pri' : ''}">Pilih fail</i></label>`;
const medan = a => {
  const s = S(), k = kelasOf(a.k), V = versi(a.s, k.tahun);
  return `<label class="fld"><span>Kelas</span><select class="in" id="pbK">${s.kelas.map(x => opt(x.id, x.nama, a.k)).join('')}</select></label>
   <label class="fld"><span>Subjek</span><select class="in" id="pbS">${subsOf(k).map(x => opt(x.id, x.n, a.s)).join('')}</select></label>${V ? `<label class="fld"><span>Kurikulum</span><select class="in" id="pbV">${opt('1b', 'Kurikulum 2027', a.v)}${opt('1', 'KSSR (Semakan 2017)', a.v)}</select></label>` : ''}`;
};
const kosong = () => `<div class="pr-mula2 rv">${letak(true, 'Letak senarai nama kelas di sini', 'PDF atau gambar senarai. Nama murid akan muncul sendiri.')}<div class="card pr-lang"><span class="eyebrow">Tiga langkah</span>${['Masukkan senarai nama kelas', 'Pilih SP, kemudian tekan TP setiap murid', 'Cetak atau simpan rekod sebagai PDF'].map((t, i) => `<div class="pr-st"><i>${i + 1}</i><span>${t}</span></div>`).join('')}<div class="row" style="margin-top:16px"><button class="btn sm" data-a="taip">Taip atau tampal nama</button></div></div></div>`;

function isiView(a) {
  const k = kelasOf(a.k), L = spList(a.s, a.v), gagal = gagalJ[subOf(a.s).k || a.s]; let grup = L || [];
  if (L && a.sk && !L.some(x => x.sk === a.sk)) a.sk = ''; if (L && a.sp && !L.some(x => x.L.some(p => p.id === a.sp))) a.sp = '';
  if (a.sk) grup = grup.filter(x => x.sk === a.sk); const ada = new Set(rekKelas(a).map(r => r.sp)), sp = a.sp && L && L.flatMap(x => x.L).find(p => p.id === a.sp);
  const kat = `<div class="card rv pb-med">${medan(a)}<label class="fld"><span>Standard kandungan</span><select class="in" id="pbSK" ${L ? '' : 'disabled'}><option value="">${L ? 'Semua SK' : gagal ? 'DSKP tidak dapat dimuatkan' : 'Memuatkan…'}</option>${(L || []).map(x => opt(x.sk, x.sk + ' ' + ringkas(x.skt, 70), a.sk)).join('')}</select></label>
   <label class="fld"><span>Tarikh</span><input class="in" type="date" id="pbD" value="${esc(a.d)}"></label>
   <label class="fld lebar"><span>Standard pembelajaran</span><select class="in" id="pbSP" ${L ? '' : 'disabled'}><option value="">Pilih SP</option>${grup.map(x => `<optgroup label="${esc(x.sk + ' ' + ringkas(x.skt, 60))}">${x.L.map(p => opt(p.id, (ada.has(p.id) ? '✓ ' : '') + p.c + ' ' + ringkas(p.t, 90), a.sp)).join('')}</optgroup>`).join('')}</select></label></div>`;
  if (gagal) return kat + '<div class="empty rv" style="margin-top:18px">DSKP tidak dapat dimuatkan. Semak internet, kemudian cuba lagi.<br><br><button class="btn sm" data-a="dskp">Cuba lagi</button></div>';
  if (!sp) return kat + `<div class="empty rv" style="margin-top:18px">Pilih SP di atas. Senarai ${k.murid.length} murid ${esc(k.nama)} akan keluar di sini.</div>`;
  if (!k.murid.length) return kat + `<div class="empty rv" style="margin-top:18px">${esc(k.nama)} belum ada murid.<br><br><button class="btn sm" data-a="bukak" data-id="${k.id}">Tambah murid</button></div>`;
  const r = rekKini(a), lain = rekKelas(a).filter(x => x.sp === a.sp && x.d !== a.d).sort((x, y) => y.d.localeCompare(x.d)), lalu = terkini(lain.filter(x => x.d < a.d))[0], n = r ? k.murid.filter(m => r.tp[m.id] != null).length : 0;
  return kat + `<div class="card rv pb-sen"><div class="row between pb-sp"><div><span class="eyebrow">${esc(subOf(a.s).n)} · SP ${esc(sp.c)}</span><p dir="auto">${esc(sp.t)}</p></div>${lain.length ? `<div class="row">${lain.slice(0, 4).map(x => `<button class="btn sm" data-tarikh="${x.d}">${esc(fmtDs(x.d))}</button>`).join('')}</div>` : ''}</div>
   ${k.murid.map((m, i) => { const v = r ? r.tp[m.id] : null, p = lalu && lalu.tp[m.id]; return `<div class="pb-r" data-m="${esc(m.id)}"><i>${i + 1}</i><div><b>${esc(m.n)}</b>${p ? `<small>${esc(fmtDs(p.d))}: ${TP[p.v][0]}</small>` : ''}</div><div class="pb-b" role="group" aria-label="TP untuk ${esc(m.n)}">${[1, 2, 3, 4, 5, 6, 0].map(t => `<button class="pb-t t${t} ${v === t ? 'on' : ''}" data-t="${t}" aria-pressed="${v === t}">${TP[t][0]}</button>`).join('')}</div></div>`; }).join('')}</div>
   <div class="pb-bar"><span><b id="pbN">${n}/${k.murid.length}</b> <i>murid ditanda</i><small id="pbSv">${S()._contoh ? 'Data contoh, tidak disimpan' : n ? 'Disimpan sendiri' : 'Tekan TP di sebelah nama'}</small></span><div class="row"><select class="in" id="pbAll" aria-label="Tanda semua murid yang belum"><option value="">Tanda yang belum…</option>${[1, 2, 3, 4, 5, 6, 0].map(t => `<option value="${t}">Semua ${TP[t][0]}</option>`).join('')}</select><button class="btn pri" data-tab="rekod">Lihat rekod</button></div></div>`;
}
function rekodView(a) {
  const R = ringkasan(a), sub = subOf(a.s);
  return `<div class="card rv pb-med">${medan(a)}</div>
  ${!R.T.length ? `<div class="empty rv" style="margin-top:18px">Belum ada rekod ${esc(sub.n)} untuk ${esc(R.k.nama)}.<br><br><button class="btn sm pri" data-tab="isi">Isi rekod</button></div>` : `
  <div class="g4 rv pb-kpi">${[['Murid', R.k.murid.length], ['SP direkod', R.T.length], ['Jumlah rekod', R.n], ['Purata TP', R.p == null ? '—' : fmt(R.p, 1)]].map(([l, v]) => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('')}</div>
  <div class="row between rv pb-al"><div class="row pb-bil">${[1, 2, 3, 4, 5, 6, 0].map(t => `<span class="pb-t t${t} kad">${TP[t][0]}: ${R.bil[t]}</span>`).join('')}</div><div class="row"><button class="btn" data-a="cetak">Cetak</button><button class="btn pri" data-a="pdf">Simpan PDF</button></div></div>
  <div class="card rv pb-jad"><div class="scroll"><table><thead><tr><th class="b">Bil</th><th class="n">Nama murid</th>${R.T.map(x => `<th><button data-sp="${esc(x.sp)}" data-d="${x.d}" title="${esc(rata(x.t))}"><b>${esc(kod(x.sp))}</b><span dir="auto">${esc(ringkas(x.t, 52))}</span></button></th>`).join('')}<th>Purata TP</th></tr></thead>
   <tbody>${R.M.map((r, i) => `<tr><td class="b">${i + 1}</td><td class="n">${esc(r.m.n)}</td>${r.sel.map(c => c ? `<td class="s t${c.v}"><b>${TP[c.v][0]}</b><small>${+c.d.slice(8)}/${+c.d.slice(5, 7)}</small></td>` : '<td class="s">–</td>').join('')}<td class="p">${r.p == null ? '–' : fmt(r.p, 1)}</td></tr>`).join('')}</tbody></table></div></div>
  <p class="note rv" style="margin-top:12px">Jadual memaparkan TP terkini bagi setiap SP. TD (tidak ditaksir) tidak dikira dalam purata. Tekan kepala lajur untuk menyunting rekod itu.</p>`}`;
}
function kelasView() {
  if (imp) return impView(); const s = S(), k = bukaK && kelasOf(bukaK);
  if (k) return `<div class="card rv"><div class="row between"><button class="btn sm" data-a="tutupk">‹ Semua kelas</button><div class="row"><button class="btn sm" data-a="az">Susun A–Z</button><button class="btn sm ghost dang" data-a="xkelas">Padam kelas</button></div></div>
   <div class="form" style="margin:20px 0"><label class="fld"><span>Nama kelas</span><input class="in" id="kN" value="${esc(k.nama)}"></label><label class="fld"><span>Tahun</span><select class="in" id="kT">${'123456'.split('').map(t => opt(t, 'Tahun ' + t, k.tahun)).join('')}</select></label></div>
   <div class="pb-ed">${k.murid.map((m, i) => `<div data-m="${esc(m.id)}"><i>${i + 1}</i><input class="in" value="${esc(m.n)}" aria-label="Nama murid ${i + 1}"><button class="btn sm ghost dang" data-a="xmurid" aria-label="Buang ${esc(m.n)}">×</button></div>`).join('')}</div>
   <div class="row" style="margin-top:16px"><input class="in" id="mBaru" placeholder="Nama murid baharu" style="flex:1 1 220px;width:auto"><button class="btn pri" data-a="tmurid">Tambah murid</button></div></div>`;
  return `<div class="pr-mula2 rv">${letak(!s.kelas.length || s._contoh, 'Letak senarai nama kelas di sini', 'PDF atau gambar senarai. Nama murid akan muncul sendiri.')}
   <div class="card"><h3 style="margin-bottom:16px">Untuk cetakan</h3><div class="stack"><label class="fld"><span>Nama guru</span><input class="in" id="gN" value="${esc(s.guru)}" placeholder="${esc(profil().guru || 'Nama penuh guru')}"></label><label class="fld"><span>Sekolah</span><input class="in" id="gS" value="${esc(s.sekolah)}" placeholder="${esc(profil().sekolah || 'Nama sekolah')}"></label></div><div class="row" style="margin-top:18px"><button class="btn sm" data-a="taip">Taip atau tampal nama</button></div></div></div>
   <div class="pb-kls">${s.kelas.map(x => { const n = s.rek.filter(r => r.k === x.id).length; return `<button class="card rv" data-a="bukak" data-id="${esc(x.id)}"><span class="eyebrow">Tahun ${esc(x.tahun)}</span><h3>${esc(x.nama)}</h3><p class="mut">${x.murid.length} murid · ${n} rekod</p></button>`; }).join('')}</div>`;
}
function impView() {
  if (imp.tahap !== 'semak') return `<div class="card rv pb-baca"><span class="eyebrow">Membaca senarai</span><h2 id="pbH">${impTeks()}</h2><p class="mut">Fail dibaca dalam peranti ini sahaja. Nombor kad pengenalan tidak disimpan.</p><div class="row" style="margin-top:18px"><button class="btn" data-a="batalimp">Batal</button></div></div>`;
  const s = S(), ada = s._contoh ? [] : s.kelas;
  return `<div class="rv"><div class="row between" style="margin-bottom:16px"><div><h2>${imp.taip ? 'Masukkan nama murid' : 'Semak nama murid'}</h2><p class="mut" style="margin-top:8px">${imp.taip ? 'Satu nama pada satu baris. Boleh tampal terus daripada Excel atau WhatsApp.' : imp.ocr ? 'Senarai ini dibaca daripada gambar, jadi semak ejaan sebelum menyimpan. Satu nama pada satu baris.' : 'Betulkan jika perlu, kemudian simpan. Satu nama pada satu baris.'}</p></div><div class="row"><button class="btn" data-a="batalimp">Batal</button><button class="btn pri" data-a="simpanimp">Simpan kelas</button></div></div>
   ${imp.G.map((g, i) => `<div class="card pb-g" data-g="${i}"><div class="form"><label class="fld"><span>Nama kelas</span><input class="in" data-f="nama" value="${esc(g.nama)}" placeholder="cth. 2 Zamrud"></label><label class="fld"><span>Tahun</span><select class="in" data-f="tahun"><option value="">Pilih tahun</option>${'123456'.split('').map(t => opt(t, 'Tahun ' + t, g.tahun)).join('')}</select></label>${ada.length ? `<label class="fld full"><span>Simpan sebagai</span><select class="in" data-f="ke"><option value="">Kelas baharu</option>${ada.map(k => opt(k.id, 'Kemas kini ' + k.nama, g.ke)).join('')}</select></label>` : ''}</div>
    <label class="fld" style="margin-top:16px"><span data-bil>${baris(g.teks).length} nama</span><textarea class="in" data-f="teks" rows="${Math.min(40, Math.max(8, baris(g.teks).length + 1))}" spellcheck="false">${esc(g.teks)}</textarea></label></div>`).join('')}</div>`;
}
const baris = t => [...new Set(String(t).split('\n').map(B.bersih).filter(B.nama))];
const impTeks = () => imp.tahap === 'baca' && imp.jum ? `Muka surat ${imp.n} daripada ${imp.jum}` : imp.tahap === 'mulaocr' ? 'Menyediakan pembaca gambar…' : imp.tahap === 'ocr' ? 'Membaca gambar senarai…' : 'Membuka fail…';
/* teacher and school: typed here, else what Praktikum already knows */
function profil() { const p = store.get('praktikum'), x = p && !p._contoh && p.profil || {}; return { guru: x.nama || '', sekolah: x.sekolah || '' }; }

function render(el) {
  const s = S(), a = pilihan(), n = s.kelas.reduce((t, k) => t + k.murid.length, 0); if (!a && tab !== 'kelas') tab = imp ? 'kelas' : tab;
  const badan = tab === 'kelas' ? kelasView() : !a ? kosong() : tab === 'rekod' ? rekodView(a) : isiView(a);
  el.innerHTML = `<div class="head rv"><div><div class="eyebrow">02 — Rekod PBD</div><h1>Setiap murid, <em>ada tahapnya.</em></h1><p>${n && !s._contoh ? `${s.kelas.length} kelas, ${n} murid, ${s.rek.length} rekod pentaksiran.` : 'Masukkan senarai nama kelas, tanda TP1 hingga TP6, kemudian cetak rekodnya.'}</p></div>${s._contoh ? '<div class="row"><span class="chip wait">Data contoh</span><button class="btn sm pri" data-tab="kelas">Masukkan kelas saya</button></div>' : ''}</div>
  <div class="tabs rv" role="tablist">${[['isi', 'Isi rekod'], ['rekod', 'Rekod TP'], ['kelas', 'Kelas & nama murid']].map(([k, l]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>${badan}`;
  el.onclick = klik; el.onchange = tukar; el.oninput = taip;
  el.ondragover = e => { const d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('atas'); } }; el.ondragleave = e => { const d = e.target.closest('[data-drop]'); d && d.classList.remove('atas'); };
  el.ondrop = e => { if (e.target.closest('[data-drop]') && e.dataTransfer.files.length) { e.preventDefault(); bacaFail(e.dataTransfer.files); } };
}

/* ---------- marking ---------- */
function tanda(a, L) { // L: [[pupil id, 0–6 or null]]
  const s = S(); let r = rekKini(a); const sp = (spList(a.s, a.v) || []).flatMap(x => x.L).find(p => p.id === a.sp);
  if (!r) { r = { id: uid(), k: a.k, s: a.s, v: a.v, sp: a.sp, t: sp ? sp.t : '', d: a.d, at: 0, tp: {} }; s.rek.push(r); }
  L.forEach(([m, v]) => { if (v == null) delete r.tp[m]; else r.tp[m] = v; }); r.at = Date.now();
  if (!Object.keys(r.tp).length) s.rek = s.rek.filter(x => x !== r); s.akhir = { k: a.k, s: a.s, v: a.v, sk: a.sk || '', sp: a.sp }; save(); return r;
}
function lukisTanda(a) {
  const r = rekKini(a), k = kelasOf(a.k); $$('#v-pbd .pb-r').forEach(el => { const v = r ? r.tp[el.dataset.m] : null; $$('[data-t]', el).forEach(b => { const on = v === +b.dataset.t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); });
  const n = r ? k.murid.filter(m => r.tp[m.id] != null).length : 0; $('#pbN').textContent = `${n}/${k.murid.length}`; if (!S()._contoh) $('#pbSv').textContent = n ? 'Disimpan sendiri' : 'Tekan TP di sebelah nama';
}

/* ---------- class lists ---------- */
async function bacaFail(files) {
  const L = [...files]; if (!L.length || (imp && imp.tahap !== 'semak')) return; tab = 'kelas'; bukaK = null; const b = imp = { tahap: 'buka' }; KC.rerender(true); scrollTo({ top: 0 });
  let R; try { R = await B.baca(L, q => { if (imp !== b) return; Object.assign(b, q); const h = $('#pbH'); if (h) h.textContent = impTeks(); }, () => imp !== b); }
  catch (e) { if (imp !== b) return; console.warn('senarai', e && e.name); imp = null; KC.rerender(true); KC.toast(e && e.name === 'PasswordException' ? 'PDF ini berkunci dengan kata laluan. Buka kuncinya dahulu.' : 'Fail ini tidak dapat dibaca. Cuba PDF atau gambar lain.', 5000); return; }
  if (imp !== b) return;
  if (!R.G.length) { imp = null; KC.rerender(true); return KC.modal({ title: 'Nama murid tidak dijumpai', body: '<p class="mut">Pastikan fail itu senarai nama kelas. Jika ia gambar, ambil semula dengan terang dan lurus. Cikgu juga boleh tampal nama terus.</p>', actions: [{ label: 'Tutup' }, { label: 'Tampal nama', pri: true, fn: () => mulaTaip() }] }); }
  const s = S(), sama = g => !s._contoh && s.kelas.find(k => k.nama.toUpperCase().replace(/\s/g, '') === g.nama.toUpperCase().replace(/\s/g, ''));
  imp = { tahap: 'semak', ocr: R.ocr, G: R.G.map(g => ({ nama: g.nama, tahun: g.tahun, ke: (sama(g) || {}).id || '', teks: g.murid.join('\n') })) }; KC.rerender(true); scrollTo({ top: 0 });
}
function mulaTaip() { tab = 'kelas'; bukaK = null; imp = { tahap: 'semak', taip: 1, G: [{ nama: '', tahun: '', ke: '', teks: '' }] }; KC.rerender(true); scrollTo({ top: 0 }); }
function simpanImp() {
  for (const g of imp.G) { if (!baris(g.teks).length) return KC.toast(`Belum ada nama murid${g.nama ? ' untuk ' + g.nama : ''}.`); if (!g.ke && !g.nama.trim()) return KC.toast('Tulis nama kelas dahulu.'), $('#v-pbd [data-f=nama]').focus(); if (!g.ke && !g.tahun) return KC.toast('Pilih tahun untuk ' + g.nama + '.'); }
  const s = mula(); let id, kekal = 0;
  imp.G.forEach(g => {
    const N = baris(g.teks); let k = g.ke && kelasOf(g.ke);
    if (!k) { k = { id: uid(), nama: g.nama.trim(), tahun: g.tahun, murid: N.map(n => ({ id: uid(), n })) }; s.kelas.push(k); }
    else { const lama = [...k.murid], L = N.map(n => { const i = lama.findIndex(m => m.n === n); return i < 0 ? { id: uid(), n } : lama.splice(i, 1)[0]; }); kekal += lama.length; k.murid = [...L, ...lama]; if (g.nama.trim()) k.nama = g.nama.trim(); if (g.tahun) k.tahun = g.tahun; }
    k.at = Date.now(); id = id || k.id;
  });
  const n = imp.G.reduce((t, g) => t + baris(g.teks).length, 0); imp = null; sel = { ...(sel || {}), k: id, d: today() }; tab = 'isi'; save(); KC.rerender(true); scrollTo({ top: 0 });
  KC.toast(`${n} murid dimasukkan.${kekal ? ` ${kekal} nama yang tiada dalam senarai baharu dikekalkan.` : ''}`, 4500);
}

/* ---------- events ---------- */
function klik(e) {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, a = sel;
  if (d.tab) { tab = d.tab; if (tab !== 'kelas' && imp && imp.tahap === 'semak' && !imp.taip) { tab = 'kelas'; return KC.toast('Simpan atau batalkan senarai ini dahulu.'); } if (tab !== 'kelas') imp = null; bukaK = null; KC.rerender(true); if (d.tab === 'rekod') scrollTo({ top: 0 }); return; }
  if (d.t != null) { const m = b.closest('[data-m]').dataset.m, r = rekKini(a), v = +d.t; tanda(a, [[m, r && r.tp[m] === v ? null : v]]); return lukisTanda(a); }
  if (d.tarikh) { a.d = d.tarikh; return KC.rerender(true); }
  if (d.sp) { a.sp = d.sp; a.sk = ''; a.d = d.d; tab = 'isi'; KC.rerender(true); return scrollTo({ top: 0 }); }
  const s = S(), k = bukaK && kelasOf(bukaK);
  ({
    taip: mulaTaip, batalimp() { imp = null; KC.rerender(true); }, simpanimp: simpanImp, dskp() { const q = subOf(a.s); delete gagalJ[q.k || q.id]; KC.rerender(true); },
    bukak() { tab = 'kelas'; imp = null; bukaK = d.id; KC.rerender(true); scrollTo({ top: 0 }); }, tutupk() { bukaK = null; KC.rerender(true); },
    az() { k.murid.sort((x, y) => x.n.localeCompare(y.n, 'ms')); k.at = Date.now(); save(); KC.rerender(true); },
    xkelas() { const n = s.rek.filter(r => r.k === k.id).length; KC.confirm('Padam kelas ' + k.nama + '?', `${k.murid.length} nama murid${n ? ` dan ${n} rekod PBD` : ''} akan dipadam.`, () => { s.kelas = s.kelas.filter(x => x !== k); s.rek = s.rek.filter(r => r.k !== k.id); bukaK = null; sel = null; save(); KC.rerender(true); }, 'Padam'); },
    xmurid() { const id = b.closest('[data-m]').dataset.m, m = k.murid.find(x => x.id === id), n = s.rek.filter(r => r.tp[id] != null).length, go = () => { k.murid = k.murid.filter(x => x.id !== id); s.rek.forEach(r => { delete r.tp[id]; }); s.rek = s.rek.filter(r => Object.keys(r.tp).length); k.at = Date.now(); save(); KC.rerender(true); }; n ? KC.confirm('Buang murid ini?', `${m.n} mempunyai ${n} rekod TP. Rekod itu akan dipadam juga.`, go, 'Buang') : go(); },
    tmurid() { const q = $('#mBaru'), L = baris(q.value); if (!L.length) return KC.toast('Tulis nama murid dahulu.'); L.forEach(n => k.murid.push({ id: uid(), n })); k.at = Date.now(); save(); KC.rerender(true); $('#mBaru').focus(); },
    cetak: () => cetak(a), pdf: () => simpanPdf(a)
  }[d.a] || (() => { }))();
}
function tukar(e) {
  const t = e.target, a = sel, s = S(); if (t.id === 'pbFail') { const f = [...t.files]; t.value = ''; return bacaFail(f); }
  const g = t.closest('[data-g]'); if (g) { const q = imp.G[+g.dataset.g]; q[t.dataset.f] = t.value; if (t.dataset.f === 'ke') { const k = kelasOf(t.value); if (k) { q.nama = k.nama; q.tahun = k.tahun; } KC.rerender(true); } return; }
  if (t.id === 'pbK') { a.k = t.value; } else if (t.id === 'pbS') { a.s = t.value; a.sk = a.sp = ''; a.v = null; } else if (t.id === 'pbV') { a.v = t.value; a.sk = a.sp = ''; }
  else if (t.id === 'pbSK') { a.sk = t.value; const G = a.sk && spList(a.s, a.v).find(x => x.sk === a.sk); if (G && !G.L.some(p => p.id === a.sp)) a.sp = G.L.length === 1 ? G.L[0].id : ''; }
  else if (t.id === 'pbSP') a.sp = t.value;
  else if (t.id === 'pbD') {
    const r = a.sp && rekKini(a), baru = t.value || today(); if (baru === a.d) return; const pergi = () => { a.d = baru; KC.rerender(true); };
    if (r && !s.rek.some(x => x !== r && x.k === r.k && x.s === r.s && x.v === r.v && x.sp === r.sp && x.d === baru)) { t.value = a.d; return KC.modal({ title: 'Tukar tarikh', body: `<p class="mut">SP ini sudah ada rekod pada ${esc(fmtD(a.d))}.</p>`, actions: [{ label: 'Betulkan tarikh rekod itu', fn: () => { r.d = baru; r.at = Date.now(); save(); pergi(); } }, { label: 'Mula rekod baharu', pri: true, fn: pergi }] }); } return pergi();
  }
  else if (t.id === 'pbAll') { if (t.value === '') return; const r = rekKini(a), v = +t.value, L = kelasOf(a.k).murid.filter(m => !r || r.tp[m.id] == null); t.value = ''; if (!L.length) return KC.toast('Semua murid sudah ditanda.'); tanda(a, L.map(m => [m.id, v])); lukisTanda(a); return KC.toast(`${L.length} murid ditanda ${TP[v][0]}.`); }
  else if (bukaK && t.closest('.pb-ed')) { const k = kelasOf(bukaK), m = k.murid.find(x => x.id === t.closest('[data-m]').dataset.m), n = B.bersih(t.value); if (n) { m.n = n; k.at = Date.now(); save(); } t.value = m.n; return; }
  else if (t.id === 'kN' || t.id === 'kT') { const k = kelasOf(bukaK), v = t.value.trim(); if (v) { k[t.id === 'kN' ? 'nama' : 'tahun'] = v; k.at = Date.now(); save(); } else t.value = k.nama; return; }
  else if (t.id === 'gN' || t.id === 'gS') { s[t.id === 'gN' ? 'guru' : 'sekolah'] = t.value.trim(); save(); return; }
  else return; KC.rerender(true);
}
function taip(e) { const t = e.target, g = t.closest('[data-g]'); if (!g) return; imp.G[+g.dataset.g][t.dataset.f] = t.value; if (t.dataset.f === 'teks') $('[data-bil]', g).textContent = baris(t.value).length + ' nama'; }

/* ---------- paper: one drawing for the printer and for the PDF ---------- */
function helaian(a) {
  const R = ringkasan(a), s = S(), pr = profil(), sub = subOf(a.s), guru = s.guru || pr.guru, sek = s.sekolah || pr.sekolah, W = PK.W, H = PK.H, X = 36, LW = W - 72, CAP = Math.ceil(R.T.length / Math.ceil(R.T.length / 7)) || 1, C = '#2b2230', G = '#cfc8d2';
  const pages = []; let pg, y; const t = (q, x, yy, z, o = {}) => pg.ops.push({ t: 't', s: PK.clean(q), x, y: yy, f: o.b ? 'B' : 'H', z, a: o.a || 'l', c: o.c || C, ws: 0, rot: 0 }), r = (x, yy, w, h, fill, st, lw = .6) => pg.ops.push({ t: 'r', x, y: yy, w, h, fill, st, lw });
  const muat = (q, f, z, w, n = 2) => { let L; for (; z > 5; z -= .25) { L = PK.wrap(q, f, z, w).map(l => l.s); if (L.length <= n) break; } return { L: L.slice(0, n), z }; };
  const ket = (a.s === 'bm' ? MAKNA.slice(1).map((m, i) => `TP${i + 1} ${m.toLowerCase()}`).join(', ') + '. ' : '') + 'TD tidak ditaksir dan tidak dikira dalam purata. Jadual menunjukkan TP terkini bagi setiap SP.', KT = PK.wrap(ket, 'H', 7.5, LW), SPL = R.T.map(q => PK.wrap(rata(q.t) || ' ', 'H', 8.5, LW - 44));
  const bawah = 148 + KT.length * 10 + SPL.reduce((n, L) => n + L.length * 11 + 3, 0);   // room for everything under the table, so a small class stays on one sheet
  const baru = (judul = true) => {
    pg = { ops: [] }; pages.push(pg); y = 40; r(0, 0, W, 10, '#f3a0c4'); r(0, 0, W * .5, 10, '#ffa98a'); if (!judul) { y = 46; return; }
    t('REKOD PENTAKSIRAN BILIK DARJAH (PBD)', X, y + 8, 15, { b: 1 }); if (sek) t(sek, X, y + 22, 9.5, { c: '#6b6070' }); y += sek ? 38 : 24;
    const I = [['Kelas', R.k.nama], ['Subjek', sub.n], ['Tahun', R.k.tahun], ...(guru ? [['Guru', guru]] : []), ['Setakat', fmtD(R.T.reduce((m, x) => x.d > m ? x.d : m, ''))]]; let x = X;
    I.forEach(([l, v]) => { const w = Math.max(PK.tw(PK.clean(l), 'H', 7), PK.tw(PK.clean(v), 'B', 9.5)) + 20; if (x + w > X + LW + 20) { x = X; y += 26; } t(l, x, y, 7, { c: '#857a8a' }); t(v, x, y + 11, 9.5, { b: 1 }); x += w; }); y += 24;
  };
  for (let c0 = 0; c0 < R.T.length; c0 += CAP) {
    const T = R.T.slice(c0, c0 + CAP), bw = 24, pw = 46, sw = Math.min(74, (LW - bw - pw - (T.length > 4 ? 156 : 210)) / T.length), nw = LW - bw - pw - sw * T.length, hh = 50, xs = X + bw + nw;
    const kep = () => { r(X, y, LW, hh, C); t('Bil', X + bw / 2, y + hh / 2 + 3, 8, { b: 1, a: 'c', c: '#ffffff' }); t('Nama murid', X + bw + 6, y + hh / 2 + 3, 8, { b: 1, c: '#ffffff' }); T.forEach((q, i) => { const cx = xs + sw * (i + .5), m = muat(ringkas(q.t, 60), 'H', 6, sw - 6, 4); t(kod(q.sp), cx, y + 12, 8.5, { b: 1, a: 'c', c: '#ffffff' }); m.L.forEach((l, j) => t(l, cx, y + 21 + j * (m.z + 1), m.z, { a: 'c', c: '#e6dce6' })); }); const px = X + LW - pw / 2; t('Purata', px, y + hh / 2, 8, { b: 1, a: 'c', c: '#ffffff' }); t('TP', px, y + hh / 2 + 10, 8, { b: 1, a: 'c', c: '#ffffff' }); y += hh; };
    baru(); kep(); const n = R.M.length, ruang = H - y - 44, muatS = (ruang - bawah) / n, rh = R.T.length <= CAP && muatS >= 13.5 ? Math.min(19, muatS) : Math.max(14, Math.min(19, ruang / n)), z = Math.min(8.5, rh * .52);
    R.M.forEach((q, i) => {
      if (y + rh > H - 38) { baru(); kep(); }
      const b = y + rh / 2 + z * .36; if (i % 2) r(X, y, xs - X, rh, '#f8f6f9'); t(i + 1, X + bw / 2, b, z, { a: 'c', c: '#6b6070' });
      let m = muat(q.m.n, 'H', z, nw - 10, 1); if (m.z < 6.6) m = muat(q.m.n, 'H', Math.min(6.2, rh * .43), nw - 10, 2); m.L.forEach((l, j) => t(l, X + bw + 6, m.L.length > 1 ? y + rh / 2 - .8 + j * m.z * 1.06 : b, m.z));
      T.forEach((_, j) => { const c = q.sel[c0 + j], cx = xs + sw * j; if (c) { r(cx, y, sw, rh, TP[c.v][2]); t(TP[c.v][0], cx + sw / 2, b, z, { b: 1, a: 'c', c: TP[c.v][3] }); } else t('-', cx + sw / 2, b, z, { a: 'c', c: '#a59ca9' }); });
      t(q.p == null ? '-' : fmt(q.p, 1), X + LW - pw / 2, b, z, { b: 1, a: 'c' });
      r(X, y, LW, rh, null, G, .5); [X + bw, ...T.map((_, j) => xs + sw * j), X + LW - pw].forEach(v => r(v - .25, y, .5, rh, G)); y += rh;
    });
  }
  /* summary, legend, the SP in full, signatures */
  const perlu = h => { if (y + h > H - 36) baru(false); }; y += 16; perlu(44); t('Ringkasan', X, y + 6, 10, { b: 1 }); y += 13; let x = X; [1, 2, 3, 4, 5, 6, 0].forEach(v => { r(x, y, 58, 17, TP[v][2]); t(`${TP[v][0]}: ${R.bil[v]}`, x + 29, y + 11.5, 8.5, { b: 1, a: 'c', c: TP[v][3] }); x += 62; }); t(`Purata kelas: ${R.p == null ? '-' : fmt(R.p, 1)}`, x + 6, y + 12, 9, { b: 1 }); y += 28;
  KT.forEach(l => { perlu(10); t(l.s, X, y, 7.5, { c: '#6b6070' }); y += 10; });
  y += 8; perlu(28); t('Standard pembelajaran', X, y + 4, 10, { b: 1 }); y += 16;
  R.T.forEach((q, qi) => { const L = SPL[qi]; perlu(Math.min(L.length, 6) * 11 + 3); t(kod(q.sp), X, y, 8.5, { b: 1 }); L.forEach((l, i) => { if (i) perlu(11); t(l.s, X + 44, y, 8.5); y += 11; }); y += 3; });
  perlu(74); y += 44; [['Disediakan oleh', guru], ['Disemak oleh', '']].forEach(([l, v], i) => { const sx = X + i * (LW / 2 + 10), w = LW / 2 - 30; r(sx, y, w, .7, '#8b8190'); t(l, sx, y + 11, 8, { c: '#6b6070' }); if (v) t(v, sx, y + 22, 8.5, { b: 1 }); });
  pages.forEach((p, i) => { pg = p; t(`${R.k.nama} · ${sub.n}`, X, H - 16, 7, { c: '#857a8a' }); t(`${i + 1} / ${pages.length}`, X + LW, H - 16, 7, { a: 'r', c: '#857a8a' }); }); return pages;
}
const namaF = a => `Rekod PBD ${kelasOf(a.k).nama} ${subOf(a.s).n}`.replace(/[\\/:*?"<>|]/g, '');
async function simpanPdf(a, cetakNanti) {
  try { const b = await PK.pdf(helaian(a), () => null, { title: namaF(a) }); if (await KC.download(namaF(a) + '.pdf', b)) KC.toast(cetakNanti ? 'PDF disimpan. Buka fail itu, kemudian cetak.' : 'PDF disimpan.', cetakNanti ? 5000 : 2600); }
  catch (e) { console.error(e); KC.toast('PDF tidak dapat dibina. Cuba sekali lagi.'); }
}
/* straight to the printer; inside the Claude viewer printing is blocked, so the PDF is offered instead */
function cetak(a) {
  if (window.claude) return simpanPdf(a, true); const P = helaian(a); let k = $('#cetakan'); if (!k) { k = document.createElement('div'); k.id = 'cetakan'; document.body.append(k); }
  k.innerHTML = `<style>@page{size:A4 portrait;margin:0}#cetakan svg{max-height:296mm}</style>` + P.map(p => PK.svg(p, () => null)).join(''); const t0 = document.title; let mula = false;
  addEventListener('beforeprint', () => { mula = true; }, { once: true }); addEventListener('afterprint', () => { document.title = t0; }, { once: true });
  document.title = namaF(a); try { window.print(); } catch { } setTimeout(() => { if (!mula) { document.title = t0; simpanPdf(a, true); } }, 1500);
}

KC.views.pbd = { key: KEY, render, blank, contoh: def, helaian: () => helaian(pilihan()), segar: () => { sel = imp = bukaK = null; }, stats: () => { const s = S(), L = [...s.rek].sort((a, b) => b.d.localeCompare(a.d) || b.at - a.at)[0]; return { kelas: s.kelas.length, murid: s.kelas.reduce((t, k) => t + k.murid.length, 0), n: s.rek.length, akhir: L && { kelas: (kelasOf(L.k) || {}).nama, sp: kod(L.sp), sub: subOf(L.s).n } }; } };
}

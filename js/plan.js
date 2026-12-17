/* Kota Cikgu — Perancang: three-column task board with drag, filters and due dates */
{
const { $, $$, esc, num, uid, today, parseD, addDays, fmtD, fmtDs, store } = KC;
const KEY = 'perancang';
const COLS = [['todo', 'Dirancang'], ['doing', 'Sedang dibuat'], ['done', 'Selesai']];
const PRI = ['Tinggi', 'Sederhana', 'Rendah'];
const TAG = ['Sekolah', 'Peribadi', 'Kahwin', 'Dagangan', 'Kewangan'];
const T = (t, col, pri, d, tag, note = '') => ({ id: uid(), t, col, pri, due: addDays(today(), d), tag, note, at: Date.now() });
const def = () => ({ _contoh: true, tasks: [
  T('Siapkan RPH BM Tahun 2 minggu depan', 'doing', 'Tinggi', 0, 'Sekolah', 'Guna Bilik RPH'),
  T('Semak buku latihan 2 Zamrud', 'todo', 'Tinggi', 0, 'Sekolah'),
  T('Kemas kini PBD Penulisan dalam sistem', 'todo', 'Sederhana', 2, 'Sekolah'),
  T('Cetak lembaran kerja ayat majmuk (36 salinan)', 'todo', 'Sederhana', 1, 'Sekolah'),
  T('Mesyuarat panitia BM', 'todo', 'Rendah', 4, 'Sekolah', 'Bilik mesyuarat, 2.30 petang'),
  T('Bandingkan 3 sebut harga pelamin', 'doing', 'Sederhana', 3, 'Kahwin'),
  T('Bayar deposit jurugambar', 'done', 'Tinggi', -2, 'Kahwin'),
  T('Tulis pelan FCPO esok sebelum 10:30', 'todo', 'Tinggi', 0, 'Dagangan'),
  T('Semak jurnal dagangan mingguan', 'todo', 'Sederhana', 1, 'Dagangan'),
  T('Bayar bil internet', 'done', 'Sederhana', -1, 'Kewangan'),
  T('Hantar kiriman wang kepada ibu', 'todo', 'Sederhana', -1, 'Kewangan')
] });
const blank = () => ({ tasks: [] });
store.reg(KEY, def);
const S = () => store.get(KEY);
const save = () => { delete S()._contoh; store.save(KEY); };
let view = 'Minggu ini', pri = 'Semua', tag = 'Semua', dragId = null;

function visible(t) {
  const d = t.due || '', td = today();
  if (view === 'Hari ini' && !(d <= td && (t.col !== 'done' || d === td))) return false;
  if (view === 'Minggu ini' && d && d > addDays(td, 7)) return false;
  if (view === 'Lewat' && !(d && d < td && t.col !== 'done')) return false;
  if (pri !== 'Semua' && t.pri !== pri) return false;
  if (tag !== 'Semua' && t.tag !== tag) return false;
  return true;
}
const dueTxt = d => { if (!d) return ''; const n = Math.round((parseD(d) - parseD(today())) / 864e5); return n === 0 ? 'Hari ini' : n === 1 ? 'Esok' : n === -1 ? 'Semalam' : n < 0 ? `Lewat ${-n} hari` : fmtDs(d); };
function card(t) {
  const late = t.due && t.due < today() && t.col !== 'done';
  return `<div class="task" draggable="true" data-id="${t.id}"><div class="row between" style="gap:8px;align-items:flex-start"><div class="t">${esc(t.t)}</div></div>${t.note ? `<div class="xs mut" style="margin-top:4px">${esc(t.note)}</div>` : ''}
   <div class="m"><span class="chip ${t.pri === 'Tinggi' ? 'no' : t.pri === 'Sederhana' ? 'wait' : ''}">${esc(t.pri)}</span><span class="chip info">${esc(t.tag)}</span>${t.due ? `<span class="xs ${late ? 'dn' : 'dim'}">${esc(dueTxt(t.due))}</span>` : ''}
   <span class="acts">${t.col !== 'todo' ? `<button data-mv="-1" aria-label="Alih ke kiri">‹</button>` : ''}${t.col !== 'done' ? `<button data-mv="1" aria-label="Alih ke kanan">›</button>` : ''}<button data-ed aria-label="Sunting">✎</button></span></div></div>`;
}
function render(el) {
  const s = S(), vis = s.tasks.filter(visible), all = s.tasks;
  const done = all.filter(t => t.col === 'done').length, pct = all.length ? done / all.length * 100 : 0;
  const late = all.filter(t => t.due && t.due < today() && t.col !== 'done').length, tdy = all.filter(t => t.due === today() && t.col !== 'done').length;
  const sel = (id, arr, v) => `<select class="in" id="${id}" style="width:auto">${arr.map(x => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('')}</select>`;
  el.innerHTML = `
  <div class="head rv"><div><div class="eyebrow">02 — Perancang</div><h1>Satu papan. <em>Semua tugasan.</em></h1><p>${tdy ? `${tdy} tugasan perlu siap hari ini` : 'Tiada tugasan wajib hari ini'}${late ? `, ${late} sudah lewat` : ''}. Seret kad antara lajur atau guna anak panah.</p></div>
   <div class="row" style="gap:16px"><div class="ring" style="--p:${pct.toFixed(1)};width:86px;height:86px"><div style="width:66px;height:66px;font-size:16px">${Math.round(pct)}%<small>siap</small></div></div><button class="btn pri" id="pAdd">+ Tugasan baharu</button></div></div>
  <div class="row rv" style="margin-bottom:18px;gap:14px">
   <label class="fld"><span>Paparan</span>${sel('pView', ['Hari ini', 'Minggu ini', 'Lewat', 'Semua'], view)}</label>
   <label class="fld"><span>Keutamaan</span>${sel('pPri', ['Semua', ...PRI], pri)}</label>
   <label class="fld"><span>Kategori</span>${sel('pTag', ['Semua', ...TAG], tag)}</label>
   ${s._contoh ? '<span class="chip wait" style="align-self:flex-end;margin-bottom:12px">Data contoh</span>' : ''}
  </div>
  <div class="board rv">${COLS.map(([k, n], i) => { const list = vis.filter(t => t.col === k).sort((a, b) => PRI.indexOf(a.pri) - PRI.indexOf(b.pri) || (a.due || '9').localeCompare(b.due || '9')); return `<div class="col c${i + 1}" data-col="${k}"><h3>${n} <span class="chip">${list.length}</span></h3>${list.map(card).join('') || '<div class="xs dim" style="padding:12px 2px">Tiada tugasan.</div>'}</div>`; }).join('')}</div>`;
  bind(el);
}
function editor(t) {
  const isNew = !t; t = t || { t: '', note: '', pri: 'Sederhana', tag: 'Sekolah', due: today(), col: 'todo' };
  KC.modal({ title: isNew ? 'Tugasan baharu' : 'Sunting tugasan', body: `<form class="form" id="tF"><label class="fld full"><span>Tugasan</span><input class="in" name="t" value="${esc(t.t)}" required></label><label class="fld full"><span>Nota</span><input class="in" name="note" value="${esc(t.note)}"></label>
   <label class="fld"><span>Keutamaan</span><select class="in" name="pri">${PRI.map(x => `<option ${x === t.pri ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label class="fld"><span>Kategori</span><select class="in" name="tag">${TAG.map(x => `<option ${x === t.tag ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
   <label class="fld"><span>Tarikh akhir</span><input class="in" type="date" name="due" value="${esc(t.due)}"></label><label class="fld"><span>Lajur</span><select class="in" name="col">${COLS.map(([k, n]) => `<option value="${k}" ${k === t.col ? 'selected' : ''}>${n}</option>`).join('')}</select></label></form>`,
    actions: [...(isNew ? [] : [{ label: 'Padam', dang: true, fn: () => { S().tasks = S().tasks.filter(x => x.id !== t.id); save(); KC.rerender(true); } }]), { label: 'Batal' }, { label: 'Simpan', pri: true, fn: b => { const d = Object.fromEntries(new FormData($('#tF', b))); if (!d.t.trim()) { KC.toast('Tulis nama tugasan.'); return false; } if (isNew) S().tasks.push({ id: uid(), at: Date.now(), ...d }); else Object.assign(t, d); save(); KC.rerender(true); } }] });
}
function move(id, col) { const t = S().tasks.find(x => x.id === id); if (!t || t.col === col) return; t.col = col; save(); KC.rerender(true); if (col === 'done') KC.toast('Syabas! "' + t.t.slice(0, 40) + '" selesai.'); }
function bind(el) {
  $('#pAdd', el).onclick = () => editor();
  $('#pView', el).onchange = e => { view = e.target.value; KC.rerender(true); };
  $('#pPri', el).onchange = e => { pri = e.target.value; KC.rerender(true); };
  $('#pTag', el).onchange = e => { tag = e.target.value; KC.rerender(true); };
  el.onclick = e => {
    const b = e.target.closest('button'), c = e.target.closest('.task'); if (!b || !c) return;
    const t = S().tasks.find(x => x.id === c.dataset.id);
    if (b.dataset.mv) { const i = COLS.findIndex(x => x[0] === t.col) + +b.dataset.mv; move(t.id, COLS[i][0]); }
    else if ('ed' in b.dataset) editor(t);
  };
  $$('.task', el).forEach(c => {
    c.ondragstart = e => { dragId = c.dataset.id; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch { } };
    c.ondragend = () => { c.classList.remove('drag'); $$('.col', el).forEach(x => x.classList.remove('over')); };
  });
  $$('.col', el).forEach(col => {
    col.ondragover = e => { e.preventDefault(); col.classList.add('over'); };
    col.ondragleave = e => { if (!col.contains(e.relatedTarget)) col.classList.remove('over'); };
    col.ondrop = e => { e.preventDefault(); col.classList.remove('over'); if (dragId) move(dragId, col.dataset.col); dragId = null; };
  });
}
KC.views.perancang = { key: KEY, render, blank, stats: () => { const t = S().tasks; return { n: t.length, today: t.filter(x => x.due <= today() && x.col !== 'done').length, done: t.filter(x => x.col === 'done').length }; } };
}

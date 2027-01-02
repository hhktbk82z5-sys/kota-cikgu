/* Kota Cikgu — sandaran: one file that holds every module, and the way back in.
   The same file works in the Claude version, on the website and in the installed app, so it also moves data between them.
   Nothing is sent anywhere: the file is built and read inside this browser. */
{
const { $, $$, esc, clone, store, today, fmtD, uid, pad } = KC;
const APP = 'kota-cikgu', BILA = 'kc-sandaran-bila', FOTO = 'kc-foto-', LS = 'kotacikgu:', WEB = 'https://hhktbk82z5-sys.github.io/kota-cikgu/';
const n = a => Array.isArray(a) ? a.length : 0;
const MOD = {
  rph: ['Bilik RPH', d => n(d.recs) + ' RPH', d => n(d.recs)],
  pbd: ['Rekod PBD', d => `${n(d.kelas)} kelas, ${n(d.rek)} rekod`, d => n(d.kelas)],
  praktikum: ['Praktikum', d => `${Object.keys(d.item || {}).length + Object.values(d.lamp || {}).filter(n).length} perkara, ${n(d.jurnal)} jurnal`, d => beza(d, store.defs.praktikum())],
  perancang: ['Perancang', d => n(d.tasks) + ' tugasan', d => n(d.tasks)],
  saham: ['Meja Saham', d => n(d.wl) ? n(d.wl) + ' kaunter anda' : 'tetapan', () => 1],
  fcpo: ['Meja FCPO', d => n(d.trades) + ' dagangan', () => 1],
  kewangan: ['Kewangan', d => n(d.tx) + ' transaksi', d => n(d.tx) + n(d.bills) + n(d.goals) + Object.keys(d.budget || {}).length],
  kahwin: ['Kahwin', d => n(d.rows) + ' perkara', d => n(d.rows) || (d.meta && (d.meta.nikah || d.meta.sanding || d.meta.nama))]
};
const beza = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
/* the teacher's own data? samples do not count, except a Praktikum sample that was edited and saved */
const isi = (k, d) => !!d && (!d._contoh || (k === 'praktikum' && !!store.own[k])) && !!MOD[k][2](d);
const ganti = k => { const d = store.get(k); return !isi(k, d) || !!d._contoh; };   // nothing of value here: safe to replace
const gambarP = () => KC.views.praktikum.gambar;
const MB = b => b < 1e5 ? 'kurang 0.1 MB' : KC.fmt(b / 1e6, 1) + ' MB';
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, keys: () => { try { return Object.keys(localStorage); } catch { return []; } } };
const sambung = () => Promise.race([store.sambung || Promise.resolve(), new Promise(r => setTimeout(r, 12000))]);
const bila = () => { const t = ls.get(BILA); return /^\d{4}-\d{2}-\d{2}$/.test(t || '') ? t : null; };
const diam = () => $('#toast').classList.remove('on');
const status = () => { const el = $('#sdBila'); if (el) el.textContent = bila() ? 'Sandaran terakhir: ' + fmtD(bila()) : 'Belum pernah disandarkan pada peranti ini'; };

/* ---------- save ---------- */
async function simpan() {
  KC.toast('Mengumpul data…', 12000); await sambung();
  const P = Object.keys(MOD).filter(k => !store.gagal[k] && isi(k, store.get(k))), G = P.includes('praktikum') ? await gambarP().ambil() : [], berat = G.reduce((a, g) => a + g.blob.size, 0) * 4 / 3;
  diam();
  const claude = !!window.claude, amaran = Object.keys(MOD).filter(k => store.gagal[k]).map(k => MOD[k][0]);
  if (!P.length) return KC.modal({ title: 'Belum ada data untuk disandarkan', body: `<p class="mut">${amaran.length ? esc(amaran.join(', ')) + ' tidak dapat dibaca daripada akaun sekarang. Muat semula halaman dan cuba lagi.' : 'Semua modul masih kosong atau menunjukkan data contoh. Data contoh tidak dimasukkan ke dalam sandaran.'}</p>`, actions: [{ label: 'Tutup', pri: true }] });
  KC.modal({
    title: 'Simpan sandaran',
    body: `<p class="mut">Satu fail untuk semua modul di bawah. Data contoh tidak dimasukkan.</p>
    <ul class="sd-l">${P.map(k => `<li><b>${MOD[k][0]}</b><span>${esc(MOD[k][1](store.get(k)))}</span></li>`).join('')}</ul>
    ${G.length ? `<label class="sd-c"><input type="checkbox" id="sdGb" checked><span>Masukkan ${G.length} gambar Praktikum (${MB(berat)})</span></label>` : ''}
    ${amaran.length ? `<p class="sd-a">${esc(amaran.join(', '))} tidak dapat dibaca daripada akaun sekarang, jadi tidak dimasukkan. Muat semula halaman dan cuba lagi.</p>` : ''}
    ${claude && !store.db ? '<p class="sd-a">Simpanan akaun tidak dapat dicapai sekarang. Fail ini hanya mengandungi data yang ada di peranti ini.</p>' : ''}
    <p class="xs dim">Fail ini mengandungi maklumat peribadi cikgu. Simpan di tempat sendiri, contohnya Google Drive, dan jangan kongsi.</p>`,
    actions: [{ label: 'Batal' }, { label: 'Simpan fail', pri: true, fn: b => { tulis(P, $('#sdGb', b) && $('#sdGb', b).checked ? G : []); } }]
  });
}
const b64 = async blob => { const u = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
async function bina(P, G) {
  const foto = {}; ls.keys().filter(k => k.startsWith(FOTO)).forEach(k => { foto[k.slice(FOTO.length)] = ls.get(k); });
  const head = JSON.stringify({ app: APP, v: 1, masa: new Date().toISOString(), modul: Object.fromEntries(P.map(k => [k, store.get(k)])), foto });
  const parts = [head.slice(0, -1), ',"gambar":{'];      // pieces, so many pictures never become one huge string
  for (let i = 0; i < G.length; i++) parts.push((i ? ',' : '') + JSON.stringify(G[i].id) + ':' + JSON.stringify({ w: G[i].w, h: G[i].h, d: await b64(G[i].blob) }));
  parts.push('}}'); return new Blob(parts, { type: 'application/json' });
}
async function tulis(P, G) {
  KC.toast('Membina fail sandaran…', 60000);
  let b; try { b = await bina(P, G); } catch { return KC.toast('Fail sandaran tidak dapat dibina. Cuba tanpa gambar.'); }
  const d = new Date(), ok = await KC.download(`Sandaran Kota Cikgu ${today()} ${pad(d.getHours())}${pad(d.getMinutes())}.json`, b); if (!ok) return;
  try { localStorage.setItem(BILA, today()); } catch { } status(); KC.toast('Fail sandaran disimpan.');
  if (window.claude) KC.modal({ title: 'Pindah ke laman web', body: `<p class="mut">Untuk guna data ini di laman web atau apl telefon:</p><ol class="sd-o"><li>Buka <a href="${WEB}" target="_blank" rel="noopener">laman web Kota Cikgu</a>.</li><li>Tekan <b>Data</b>, kemudian <b>Pulihkan sandaran</b>.</li><li>Pilih fail yang baru disimpan.</li></ol>`, actions: [{ label: 'Faham', pri: true }] });
}

/* ---------- restore ---------- */
const selamat = id => /^[\w-]{1,64}$/.test(id);
/* keep the shape every module expects, whatever the file holds */
function bentuk(k, d) {
  const b = k === 'praktikum' ? store.defs[k]() : KC.views[k].blank(), o = { ...b, ...d };
  for (const q in b) if (Array.isArray(b[q]) ? !Array.isArray(o[q]) : obj(b[q]) && !obj(o[q])) o[q] = b[q];
  for (const q in o) if (Array.isArray(o[q])) o[q] = o[q].filter(x => x != null).map(x => obj(x) && 'id' in x && !selamat(String(x.id)) ? { ...x, id: uid() } : x);
  if (k === 'rph') o.recs = o.recs.filter(r => obj(r) && obj(r.form) && obj(r.doc) && Array.isArray(r.doc.langkah));
  return o;
}
/* both sides kept: lists joined by id, settings on this device win */
function gabung(k, sini, fail) {
  const o = clone(sini), id = x => obj(x) ? String(x.id ?? JSON.stringify(x)) : JSON.stringify(x);
  for (const q in fail) {
    const a = o[q], b = fail[q];
    if (Array.isArray(a) && Array.isArray(b)) { const m = new Map(a.map((x, i) => [id(x), i])); b.forEach(x => { const i = m.get(id(x)); if (i == null) a.push(x); else if (obj(x) && +x.at > +a[i].at) a[i] = x; }); }
    else if (obj(a) && obj(b) && k === 'kewangan') o[q] = { ...b, ...a };
    else if (a == null || a === '') o[q] = b;
  }
  return o;
}
function baca(t) {
  let d; try { d = JSON.parse(t); } catch { return null; }
  if (!obj(d)) return null;
  if (d.app === 'kota-cikgu-praktikum' && obj(d.data)) d = { app: APP, modul: { praktikum: d.data }, gambar: d.gambar };   // older file from the Praktikum module
  if (d.app !== APP || !obj(d.modul)) return null;
  const modul = {}; for (const k in MOD) if (obj(d.modul[k])) { const m = bentuk(k, d.modul[k]); if (MOD[k][2](m)) modul[k] = m; }
  const foto = Object.entries(obj(d.foto) ? d.foto : {}).filter(([i, s]) => selamat(i) && typeof s === 'string' && /^data:image\/[\w+.-]+;base64,[\w+/=]+$/.test(s));
  const gambar = Object.entries(obj(d.gambar) ? d.gambar : {}).filter(([i, g]) => selamat(i) && obj(g) && typeof g.d === 'string');
  return { masa: typeof d.masa === 'string' ? d.masa : '', modul, foto, gambar };
}
async function pulih(f) {
  if (!f) return; KC.toast('Membaca fail…', 20000);
  let F = null; try { F = baca(await f.text()); } catch { }
  if (!F) return KC.toast('Ini bukan fail sandaran Kota Cikgu.', 4000);
  await sambung(); diam();
  const P = Object.keys(F.modul); if (!P.length) return KC.toast('Fail sandaran ini tiada data.', 4000);
  const t = new Date(F.masa), baris = P.map(k => {
    const sini = store.get(k), sama = !ganti(k) && !beza(bentuk(k, sini), F.modul[k]), baru = ganti(k), g = k === 'praktikum' && F.gambar.length ? `, ${F.gambar.length} gambar` : '';
    const L = baru || sama ? [['ganti', sama ? 'Pulihkan semula' : 'Masukkan'], ['kekal', 'Jangan sentuh']] : k === 'praktikum' ? [['kekal', 'Kekalkan yang di sini'], ['ganti', 'Ganti dengan fail']] : [['gabung', 'Gabungkan kedua-duanya'], ['ganti', 'Ganti dengan fail'], ['kekal', 'Kekalkan yang di sini']];
    return `<li><div><b>${MOD[k][0]}</b><span>Dalam fail: ${esc(MOD[k][1](F.modul[k]))}${g}</span><span>Di sini: ${baru ? 'belum ada data' : sama ? 'sama seperti fail' : esc(MOD[k][1](sini))}</span></div><select class="in" data-m="${k}" aria-label="Tindakan untuk ${MOD[k][0]}">${L.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></li>`;
  }).join('');
  KC.modal({
    title: 'Pulihkan sandaran',
    body: `<p class="mut">${isNaN(t) ? '' : `Fail disimpan pada ${esc(fmtD(KC.ymd(t)))}, ${pad(t.getHours())}:${pad(t.getMinutes())}. `}Modul yang tiada dalam fail tidak disentuh.</p><ul class="sd-l sd-p">${baris}</ul>`,
    actions: [{ label: 'Batal' }, { label: 'Pulihkan', pri: true, fn: b => { const c = {}; $$('[data-m]', b).forEach(s => { if (s.value !== 'kekal') c[s.dataset.m] = s.value; }); if (!Object.keys(c).length) { KC.toast('Tiada modul dipilih.'); return false; } laksana(F, c); } }]
  });
}
const blob = d => new Blob([Uint8Array.from(atob(d), c => c.charCodeAt(0))], { type: 'image/jpeg' });
/* write one module everywhere it lives; throws when the device has no room for it */
function letak(k, d, own = true) {
  if (!own) { try { localStorage.removeItem(LS + k); } catch { } } else if (!window.claude) localStorage.setItem(LS + k, JSON.stringify(d));
  store.data[k] = d; if (own || store.db) store.save(k); store.own[k] = own; if (!own) store.local[k] = false;
}
async function laksana(F, c) {
  KC.toast('Memulihkan…', 60000);
  const K = Object.keys(c), lama = K.map(k => [k, clone(store.get(k)), !!store.own[k]]), tukarGb = c.praktikum && F.gambar.length;
  let gbLama = null, fotoBaru = [], sudah = new Set();      // undo touches only what was really written
  const undur = async () => {
    fotoBaru.forEach(i => { try { localStorage.removeItem(FOTO + i); } catch { } });
    lama.filter(x => sudah.has(x[0])).forEach(([k, d, own]) => { try { letak(k, d, own); } catch { } });
    if (gbLama) await gambarP().ganti(gbLama).catch(() => { });
    segar(K);
  };
  try {
    const baru = K.map(k => [k, c[k] === 'gabung' ? gabung(k, store.get(k), F.modul[k]) : clone(F.modul[k])]);
    if (tukarGb) { const g = F.gambar.map(([id, x]) => ({ id, w: +x.w || 1, h: +x.h || 1, blob: blob(x.d) })); gbLama = await gambarP().ambil(); await gambarP().ganti(g); }
    if (c.rph) for (const [i, s] of F.foto) if (ls.get(FOTO + i) == null) { fotoBaru.push(i); localStorage.setItem(FOTO + i, s); }
    /* small ones first */
    baru.sort((a, b) => JSON.stringify(a[1]).length - JSON.stringify(b[1]).length).forEach(([k, d]) => { if (d._contoh && k !== 'praktikum') delete d._contoh; sudah.add(k); letak(k, d); });
  } catch (e) {
    await undur(); diam();
    return KC.modal({ title: 'Sandaran tidak dapat dipulihkan', body: '<p class="mut">Ruang simpanan pelayar tidak cukup atau fail rosak. Tiada apa-apa yang diubah: data asal di sini kekal.</p>', actions: [{ label: 'Tutup', pri: true }] });
  }
  const ok = (await Promise.all(K.map(k => store.hantar(k)))).every(Boolean);
  segar(K); KC.toast('Sandaran dipulihkan.');
  KC.modal({
    title: 'Sandaran dipulihkan',
    body: `<ul class="sd-l">${K.map(k => `<li><b>${MOD[k][0]}</b><span>${esc(MOD[k][1](store.get(k)))}</span></li>`).join('')}</ul>${ok ? '' : '<p class="sd-a">Data sudah ada di peranti ini tetapi belum sampai ke akaun. Jangan tutup halaman dahulu, dan semak tanda simpanan di bahagian atas.</p>'}<p class="mut">Jika tersalah fail, tekan Batalkan sekarang untuk kembali seperti tadi.</p>`,
    actions: [{ label: 'Batalkan', fn: () => { undur().then(() => KC.toast('Dikembalikan seperti sebelum dipulihkan.')); } }, { label: 'Selesai', pri: true }]
  });
}
function segar(K) { K.forEach(k => KC.views[k].segar && KC.views[k].segar()); KC.bbm.segar(); KC.rerender(true); }

/* ---------- entry points ---------- */
const pilih = document.createElement('input'); pilih.type = 'file'; pilih.accept = '.json,application/json'; pilih.hidden = true; pilih.id = 'sdFail'; document.body.append(pilih);
pilih.onchange = () => { const f = pilih.files[0]; pilih.value = ''; pulih(f); };
KC.sandaran = { simpan, pilih: () => pilih.click(), pulih, status };
status();
}

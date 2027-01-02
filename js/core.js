/* Kota Cikgu — core: utilities, storage (db + local), router helpers, UI bits */
{
const KC = window.KC = { views: {}, cap: {} };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { if (typeof v === 'number') return isFinite(v) ? v : 0; const n = parseFloat(String(v ?? '').replace(/,/g, '').replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; };
const fmt = (n, d = 2) => Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: d, maximumFractionDigits: d });
const RM = (n, d = 2) => (n < 0 ? '−RM ' : 'RM ') + fmt(Math.abs(n), d);
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-5);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const parseD = s => { const [y, m, d] = String(s || today()).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
const BLN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
const fmtD = s => { const d = parseD(s); return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
const fmtDs = s => { const d = parseD(s); return d.getDate() + ' ' + BLN[d.getMonth()]; };
const clone = o => JSON.parse(JSON.stringify(o));
const seeded = seed => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
Object.assign(KC, { $, $$, esc, num, fmt, RM, uid, pad, ymd, today, parseD, addDays, HARI, BULAN, BLN, fmtD, fmtDs, clone, seeded, reduce });

/* capability access: null when not inside a Claude viewer */
KC.use = name => {
  try { return window.claude && window.claude.use ? Promise.resolve(window.claude.use(name)).catch(() => null) : Promise.resolve(null); }
  catch { return Promise.resolve(null); }
};

/* ---------- storage: one private doc per module, local copy for speed ---------- */
const LS = 'kotacikgu:';
const syncEl = () => $('#sync');
function badge(state, text) {
  const el = syncEl(); if (!el) return;
  el.className = 'sync ' + (state || '');
  el.querySelector('b').textContent = text;
}
const store = KC.store = {
  data: {}, defs: {}, local: {}, db: null, id: null, t: {}, busy: {}, dirty: {}, own: {}, gagal: {}, ready: false,   // own: really saved by the teacher; gagal: account copy could not be read
  reg(k, def) { this.defs[k] = def; },
  get(k) {
    if (!(k in this.data)) {
      let v = null;
      try { const raw = localStorage.getItem(LS + k); if (raw) { v = JSON.parse(raw); this.local[k] = this.own[k] = true; } } catch { }
      this.data[k] = v ?? this.defs[k]();
    }
    return this.data[k];
  },
  set(k, v) { this.data[k] = v; this.save(k); },
  save(k) {
    try { localStorage.setItem(LS + k, JSON.stringify(this.data[k])); this.local[k] = true; }
    catch { if (!window.claude) KC.toast('Perubahan tidak dapat disimpan: ruang pelayar penuh. Simpan sandaran (menu Data), kemudian padam rekod lama.', 7000); }
    this.dirty[k] = this.own[k] = true;
    clearTimeout(this.t[k]);
    if (this.db) { badge('busy', 'Menyimpan…'); this.t[k] = setTimeout(() => this.flush(k), 900); }
    else badge('', 'Disimpan di peranti');
  },
  ref(k) { return this.db.collection('data/users/' + this.id).doc(k); },
  async flush(k, retry) {
    if (!this.db || !this.dirty[k]) return;
    if (this.busy[k]) { clearTimeout(this.t[k]); this.t[k] = setTimeout(() => this.flush(k), 600); return; }
    this.dirty[k] = false; this.busy[k] = true;
    try {
      await this.ref(k).set({ v: 1, at: Date.now(), data: clone(this.data[k]) });
      badge('ok', 'Disimpan'); return true;
    } catch (e) {
      const c = e && e.code;
      if (c === 'unavailable' && !retry) { this.dirty[k] = true; this.busy[k] = false; setTimeout(() => this.flush(k, true), 1200 + Math.random() * 800); return; }
      if (c === 'quota_exceeded') KC.toast('Ruang simpanan penuh. Padam rekod lama untuk terus menyimpan.');
      if (c === 'invalid_argument' || c === 'revoked' || c === 'not_granted') { this.db = null; badge('', 'Disimpan di peranti'); }
      else badge('err', 'Gagal simpan');
    } finally { this.busy[k] = false; }
  },
  /* save now and say whether it really arrived */
  async hantar(k) {
    if (!this.db) return !!this.local[k];
    clearTimeout(this.t[k]);
    for (let i = 0; this.busy[k] && i < 100; i++) await new Promise(r => setTimeout(r, 100));
    clearTimeout(this.t[k]); this.dirty[k] = true; return await this.flush(k) === true;
  },
  async connect(keys) {
    badge('busy', 'Menyambung…');
    const timer = setTimeout(() => { if (!this.ready) badge('', 'Disimpan di peranti'); }, 10000);
    const [db, user] = await Promise.all([KC.use('db'), KC.use('user')]);
    let id = null;
    try { id = user ? await user.id() : null; } catch { }
    if (!db || !id) { clearTimeout(timer); badge('', 'Disimpan di peranti'); return; }
    this.db = db; this.id = id;
    let changed = [];
    await Promise.all(keys.map(async k => {
      try {
        const s = await this.ref(k).get();
        if (s.exists) { const d = s.data(); if (d && d.data) { this.data[k] = clone(d.data); this.own[k] = true; try { localStorage.setItem(LS + k, JSON.stringify(this.data[k])); } catch { } changed.push(k); } }
        else if (this.local[k]) { this.dirty[k] = true; this.flush(k); }
      } catch (e) { this.gagal[k] = true; /* keep local */ }
    }));
    clearTimeout(timer); this.ready = true;
    badge('ok', 'Disegerak');
    if (changed.length) KC.refresh(changed);
  }
};

/* ---------- UI helpers ---------- */
let toastT;
KC.toast = (msg, ms = 2600) => {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms);
};
KC.modal = ({ title, body = '', actions = [], onOpen }) => {
  const m = $('#modal'), b = $('#mbox'); b.className = 'box'; b.onclick = b.oninput = b.onchange = null;
  b.innerHTML = `<h2 style="margin-bottom:12px">${esc(title)}</h2><div class="mb">${body}</div><div class="row" style="justify-content:flex-end;margin-top:20px">${actions.map((a, i) => `<button class="btn ${a.pri ? 'pri' : ''} ${a.dang ? 'dang' : ''}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div>`;
  m.classList.add('on');
  const close = () => m.classList.remove('on');
  $$('[data-i]', b).forEach(btn => btn.onclick = () => { const a = actions[+btn.dataset.i]; if (!a.fn || a.fn(b) !== false) close(); });
  m.onclick = e => { if (e.target === m) close(); };
  onOpen && onOpen(b);
  setTimeout(() => (b.querySelector('input,select,textarea') || b.querySelector('.btn'))?.focus({ preventScroll: !b.querySelector('input,select,textarea') }), 60);
  return close;
};
/* "1.2.3 teks\n(i) ...\n1.2.4 teks" → [{code, text}] */
KC.std = s => { const out = []; String(s || '').split('\n').forEach(l => { const m = l.match(/^\s*([PKA]?\d+(?:\.\d+)+)\s+(.*)$/); if (m) out.push({ code: m[1], text: m[2].trim() }); else if (l.trim()) { if (out.length) out[out.length - 1].text += ' ' + l.trim(); else out.push({ code: '', text: l.trim() }); } }); return out; };
/* short lesson topic: the title, else a short SP, else the focus / SK */
const NAMA = /^(Malaysia|Melayu|Melaka|Tuhan|Allah|Islam|RM\d*|[A-Z]{2,}.*)$/;
const kecil = t => t.split(' ').map(w => NAMA.test(w) ? w : w.toLowerCase()).join(' ');
KC.topik = f => { const au = f.auto || {}; if (f.tajuk && f.tajuk === au.tajuk && !/Sejarah|Islam/.test(f.subjek)) return kecil(f.tajuk); const a = KC.std(f.sp)[0], b = KC.std(f.sk)[0], ok = x => x && x.text.length <= 60 && x.text.replace(/[.;]\s*$/, ''); return String(f.tajuk || (f.dskp && f.dskp.top) || ok(a) || (f.fokus && f.fokus === au.fokus ? kecil(f.fokus) : f.fokus) || ok(b) || (a || b || {}).text || 'topik hari ini').trim(); };
KC.confirm = (title, text, fn, label = 'Ya, teruskan') => KC.modal({ title, body: `<p class="mut">${esc(text)}</p>`, actions: [{ label: 'Batal' }, { label, pri: true, fn }] });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').classList.remove('on'); });

/* count-up for figures */
KC.count = (el, to, f = v => fmt(v, 0), ms = 900) => {
  if (!el) return;
  if (reduce) { el.textContent = f(to); return; }
  const from = 0, t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = f(from + (to - from) * e); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
KC.countAll = (root, quiet) => $$('[data-count]', root).forEach(el => {
  const v = +el.dataset.count, kind = el.dataset.f || 'n';
  const f = kind === 'rm' ? x => RM(x) : kind === 'rm0' ? x => RM(x, 0) : kind === 'pct' ? x => fmt(x, 0) + '%' : kind === 'd1' ? x => fmt(x, 1) : kind === 'd2' ? x => fmt(x, 2) : x => fmt(x, 0);
  if (quiet) el.textContent = f(v); else KC.count(el, v, f);
});
/* stagger reveal */
KC.reveal = root => $$('.rv', root).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14)));

/* spotlight on cards */
document.addEventListener('pointermove', e => {
  const c = e.target.closest && e.target.closest('.card'); if (!c) return;
  const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });

/* downloads + clipboard */
KC.download = async (filename, data) => {
  const d = await KC.use('downloads');
  if (!d && !window.claude) { // standalone site / installed app: plain browser download
    try { const blob = data instanceof Blob ? data : new Blob([data], { type: 'text/plain;charset=utf-8' }), u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true; }
    catch { KC.toast('Fail tidak dapat disimpan.'); return false; }
  }
  if (!d) { KC.toast('Muat turun tidak tersedia di paparan ini. Guna butang Salin.'); return false; }
  try { await d.save({ filename, data }); return true; }
  catch (e) { if (e && e.code !== 'declined') KC.toast('Fail tidak dapat disimpan (' + (e.code || 'ralat') + ').'); return false; }
};
KC.copy = async text => {
  try { await navigator.clipboard.writeText(text); KC.toast('Disalin ke papan klip.'); }
  catch { KC.toast('Salinan disekat oleh pelayar.'); }
};
/* simple CSV */
KC.csv = rows => rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\n');
KC.parseCSV = text => {
  const out = []; let row = [], cur = '', q = false;
  const sep = text.includes('\t') && !text.split('\n')[0].includes(',') ? '\t' : (text.split('\n')[0].split(';').length > text.split('\n')[0].split(',').length ? ';' : ',');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); out.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); out.push(row); }
  return out.filter(r => r.some(v => String(v).trim() !== ''));
};

/* time in Kuala Lumpur, for market clocks */
KC.myt = () => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hour12: false }).formatToParts(new Date());
  const g = t => (p.find(x => x.type === t) || {}).value;
  const h = +g('hour') % 24, m = +g('minute'), s = +g('second');
  return { h, m, s, mins: h * 60 + m, wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')) };
};
KC.refresh = keys => { (KC.onRefresh || (() => { }))(keys); };
}

/* ---------- real market data (fetched into data/*.json by tools/fetch_market.py) ---------- */
{
const KC = window.KC;
const load = n => fetch('data/' + n + '.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
KC.mk = { saham: null, fcpo: null, hist: null, ready: false };
KC.mkReady = Promise.all([load('saham'), load('fcpo'), load('fcpo_hist')]).then(([a, b, c]) => { Object.assign(KC.mk, { saham: a, fcpo: b, hist: c, ready: true }); return KC.mk; });
/* "4 Dis 2026, 13:19 MYT" from an ISO string with +08:00 */
KC.asOf = iso => { if (!iso) return '—'; const d = iso.slice(0, 10), t = iso.slice(11, 16); return KC.fmtD(d).replace(/ (\d{4})$/, ' $1') + ', ' + t + ' MYT'; };
}

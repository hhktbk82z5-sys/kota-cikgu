/* Kota Cikgu — DSKP Tahun 1–6: tap Subjek → Tahun → SK → SP (data in data/dskp/*.json) */
{
const { esc } = KC;
/* k: data file, y: years taught, g: PJPK half */
const SUB = [
  { id: 'bm', n: 'Bahasa Melayu', e: '📖' }, { id: 'bi', n: 'Bahasa Inggeris', e: '🔤' }, { id: 'mt', n: 'Matematik', e: '➗' },
  { id: 'sn', n: 'Sains', e: '🔬' }, { id: 'am', n: 'Alam dan Manusia', e: '🌏', y: '1' }, { id: 'pi', n: 'Pendidikan Islam', e: '🕌' },
  { id: 'pm', n: 'Pendidikan Moral', e: '🤝' }, { id: 'sj', n: 'Sejarah', e: '🏛️', y: '456' }, { id: 'rb', n: 'Reka Bentuk dan Teknologi', e: '🛠️', y: '456' },
  { id: 'pj', n: 'Pendidikan Jasmani', e: '🏃', k: 'pj', g: 0 }, { id: 'pk', n: 'Pendidikan Kesihatan', e: '🩺', k: 'pj', g: 1 },
  { id: 'sv', n: 'Pendidikan Seni Visual', e: '🎨' }, { id: 'mz', n: 'Pendidikan Muzik', e: '🎵' },
  { id: 'ba', n: 'Bahasa Arab', e: '🌙' }, { id: 'bc', n: 'Bahasa Cina SK', e: '🏮' }, { id: 'bt', n: 'Bahasa Tamil SK', e: '🪔' }
];
const LAMA = ['sn', 'sv', 'mz'];           // merged into Alam dan Manusia for Tahun 1 from 2027
const BAHASA = ['bm', 'bi', 'ba', 'bc', 'bt'];
const cache = {};
const load = k => cache[k] || (cache[k] = fetch(`data/dskp/${k}.json`).then(r => { if (!r.ok) throw r.status; return r.json(); }).catch(e => { delete cache[k]; throw e; }));
const subOf = id => SUB.find(s => s.id === id);
const code = c => c.replace(/#.*/, '');
/* Tahun 1 has two curricula; '1b' is the 2027 one */
const verKey = (J, y, lama, g) => y === '1' && J.d['1b'] && !lama && g !== 1 ? '1b' : y;
function units(J, sub, vk) {
  const u = (J.d[vk] || { u: [] }).u.map((x, i) => ({ i, no: x[0], t: x[1], sk: x[2] }));
  if (sub.g == null) return u;
  return u.filter(x => /^Pendidikan Kesihatan/.test(x.t) === !!sub.g).map(x => ({ ...x, t: x.t.replace(/^Pendidikan (Kesihatan|Jasmani) · /, '') }));
}
/* "stem\n(i) a\n(ii) b" → {stem, items} so a teacher can take only (ii) */
const MARK = /^(\([a-z0-9]{1,5}\)|[ivx]{1,5}[.)]|[a-h][.)]|[–•])\s*/i;
function split(t) {
  const L = t.split('\n'), i = L.findIndex(l => MARK.test(l));
  return i < 0 || L.length - i < 2 ? { stem: t, items: [] } : { stem: L.slice(0, i).join('\n'), items: L.slice(i) };
}
const textOf = (t, its) => { const p = split(t); return its && its.length && its.length < p.items.length ? [p.stem, ...its.map(j => p.items[j])].filter(Boolean).join('\n') : t; };
const oneLine = t => t.replace(/\s*\n\s*/g, ' ');

/* short lesson title taken from the SK (never for language subjects: the textbook decides) */
function titleOf(sub, u, sk) {
  if (BAHASA.includes(sub.id)) return '';
  const b = sk[1].split('\n').filter(l => /^–/.test(l)).map(l => l.slice(1).trim());
  const t = b.length ? b.join(', ') : sk[1].replace(/\n/g, ' ').replace(/[.:]\s*$/, '');
  if (t.length <= 64) return t;
  return sub.k === 'pj' ? '' : (u.t.length <= 64 ? u.t : '');
}

function open(f, onPick) {
  const st = { step: 0, sub: null, y: null, lama: false, J: null, cur: null, sel: new Map(), q: '' };
  const old = f.dskp, cs = SUB.find(s => s.n === f.subjek);
  let box, close = () => {};
  const U = () => units(st.J, st.sub, verKey(st.J, st.y, st.lama, st.sub.g));
  const years = s => '123456'.split('').filter(y => (s.y || '123456').includes(y));
  const rows = () => U().flatMap(u => u.sk.flatMap((sk, a) => sk[2].map((sp, b) => ({ key: `${u.i}.${a}.${b}`, u, sk, sp, a }))));

  const crumbs = () => {
    const c = [['Subjek', st.sub && st.sub.n], ['Tahun', st.y && 'Tahun ' + st.y], ['SK', st.cur && st.step === 3 ? 'SK ' + code(st.cur.sk[0]) : null], ['SP', null]];
    return `<ol class="dk-cr">${c.map(([a, b], i) => `<li><button type="button" data-go="${i}" ${i > st.step || (i === 3) ? 'disabled' : ''} class="${i === st.step ? 'on' : i < st.step ? 'ok' : ''}"><i>${i + 1}</i><span>${esc(i < st.step && b ? b : a)}</span></button></li>`).join('')}</ol>`;
  };
  const note = () => {
    const J = st.J, L = [];
    if (st.y === '1') {
      if (J.d['1b'] && J.d['1'] && st.sub.g !== 1) L.push(`<div class="seg dk-ver"><button type="button" data-ver="0" class="${st.lama ? '' : 'on'}">Kurikulum 2027</button><button type="button" data-ver="1" class="${st.lama ? 'on' : ''}">KSSR (Semakan 2017)</button></div>`);
      else if (LAMA.includes(st.sub.id)) L.push(`<p class="dk-n">Mulai 2027, ${esc(st.sub.n)} Tahun 1 diajar dalam <b>Alam dan Manusia</b>. Di bawah ialah DSKP KSSR (Semakan 2017).</p>`);
      else if (st.sub.id !== 'am') L.push('<p class="dk-n">Dokumen Kurikulum 2027 untuk subjek ini belum ada di sini. Di bawah ialah DSKP KSSR (Semakan 2017).</p>');
    }
    if (st.sub.id === 'pi') L.push('<p class="dk-n">DSKP asal dalam tulisan Jawi. Teks Rumi ini ditransliterasi oleh Kota Cikgu, jadi semak ejaan sebelum dicetak.</p>');
    return L.join('');
  };
  const skBtn = (u, sk, a) => {
    const n = sk[2].filter((_, b) => st.sel.has(`${u.i}.${a}.${b}`)).length;
    return `<button type="button" class="dk-sk" data-sk="${u.i}.${a}"><b>${esc(code(sk[0]))}</b><span dir="auto">${esc(sk[1])}</span><em class="${n ? 'on' : ''}">${n ? n + ' dipilih' : sk[2].length + ' SP'}</em></button>`;
  };
  const spRow = r => {
    const on = st.sel.has(r.key), its = on ? st.sel.get(r.key) : null, p = split(r.sp[1]);
    return `<div class="dk-sp ${on ? 'on' : ''}"><button type="button" role="checkbox" aria-checked="${on}" data-sp="${r.key}"><i></i><b>${esc(code(r.sp[0]))}</b><span dir="auto">${esc(on && p.items.length ? p.stem || 'Pilih bahagian:' : r.sp[1])}</span></button>${on && p.items.length ? `<div class="dk-it"><button type="button" data-it="${r.key}|*" class="${its ? '' : 'on'}">Semua</button>${p.items.map((t, j) => `<button type="button" dir="auto" data-it="${r.key}|${j}" class="${its && its.includes(j) ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>` : ''}</div>`;
  };
  const listSK = () => {
    const q = st.q.trim().toLowerCase();
    if (q) {
      const w = q.split(/\s+/), hit = rows().filter(r => { const s = (code(r.sp[0]) + ' ' + r.sp[1] + ' ' + r.sk[1]).toLowerCase(); return w.every(x => s.includes(x)); });
      return hit.length ? `<p class="dk-n">${hit.length} SP dijumpai${hit.length > 60 ? ', 60 pertama dipaparkan' : ''}</p>` + hit.slice(0, 60).map(spRow).join('') : '<div class="empty">Tiada SP yang sepadan. Cuba perkataan lain.</div>';
    }
    return U().map(u => `<section>${u.t || u.no ? `<h3 class="dk-u" dir="auto">${u.no && !/[PKA]/.test(u.no) ? u.no + '.0 ' : ''}${esc(u.t)}</h3>` : ''}${u.sk.map((sk, a) => skBtn(u, sk, a)).join('')}</section>`).join('');
  };
  const foot = () => { const n = st.sel.size; return `<span class="mut">${n ? `<b>${n} SP</b> dipilih` : 'Belum ada SP dipilih'}</span><div class="row"><button type="button" class="btn" data-x="tutup">Tutup</button>${st.step >= 2 ? `<button type="button" class="btn pri" data-x="guna" ${n ? '' : 'disabled'}>Guna SP ini</button>` : ''}</div>`; };
  const body = () => {
    if (st.step === 0) return `<div class="dk-g">${SUB.map(s => `<button type="button" class="dk-s ${(st.sub || cs) === s ? 'on' : ''}" data-sub="${s.id}"><i>${s.e}</i><span>${esc(s.n)}</span></button>`).join('')}</div>`;
    if (st.step === 1) { const ok = years(st.sub); return `<div class="dk-y">${'123456'.split('').map(y => `<button type="button" data-y="${y}" ${ok.includes(y) ? '' : 'disabled'} class="${st.y === y ? 'on' : ''}"><small>Tahun</small>${y}</button>`).join('')}</div>${st.sub.y ? `<p class="dk-n">${esc(st.sub.n)} ${st.sub.id === 'am' ? 'hanya untuk Tahun 1 (Kurikulum 2027).' : 'bermula di Tahun 4.'}</p>` : ''}`; }
    if (!st.J) return `<div class="empty">${st.err ? 'DSKP tidak dapat dimuatkan. Semak internet, kemudian cuba lagi.<br><br><button type="button" class="btn sm" data-x="lagi">Cuba lagi</button>' : 'Memuatkan DSKP…'}</div>`;
    if (st.step === 2) return `${note()}<input class="in" id="dkq" type="search" placeholder="Cari perkataan atau kod, cth. ${st.sub.id === 'mt' ? 'pecahan' : st.sub.id === 'bi' ? 'listen' : st.sub.id === 'sn' ? 'magnet' : '1.2'}" value="${esc(st.q)}" aria-label="Cari SP"><div id="dkl">${listSK()}</div>`;
    const { u, sk, a } = st.cur;
    return `<div class="dk-h"><span class="eyebrow" dir="auto">${esc(u.t)}</span><p dir="auto"><b>${esc(code(sk[0]))}</b> ${esc(sk[1])}</p></div><p class="dk-n">Tekan SP yang hendak diajar. Boleh pilih lebih daripada satu.</p>${sk[2].map((sp, b) => spRow({ key: `${u.i}.${a}.${b}`, sp })).join('')}<button type="button" class="btn sm dk-back" data-go="2">‹ SK lain</button>`;
  };
  const draw = top => {
    const r = box.querySelector('.dk'); if (!r) return;
    const sc = r.querySelector('.dk-b'), y = sc ? sc.scrollTop : 0;
    r.innerHTML = `${crumbs()}<div class="dk-b">${body()}</div><div class="dk-f">${foot()}</div>`;
    r.querySelector('.dk-b').scrollTop = top ? 0 : y;
    const q = r.querySelector('#dkq');
    if (q) q.oninput = () => { st.q = q.value; r.querySelector('#dkl').innerHTML = listSK(); };
  };
  const fetchJ = async () => {
    const k = st.sub.k || st.sub.id; st.J = null; st.err = false; draw(true);
    try { const J = await load(k); if ((st.sub.k || st.sub.id) !== k) return; st.J = J; } catch { st.err = true; }
    draw(true);
  };
  const reset = () => { st.sel.clear(); st.cur = null; st.q = ''; };
  const use = () => {
    const pick = rows().filter(r => st.sel.has(r.key)); if (!pick.length) return;
    const sks = pick.filter((r, i) => pick.findIndex(x => x.sk === r.sk) === i);
    const top = pick.flatMap(r => { const v = st.sel.get(r.key), p = split(r.sp[1]); return v && v.length < p.items.length ? v.map(j => p.items[j].replace(MARK, '').replace(/[.;,]\s*$/, '')) : []; }).join(', ');
    onPick({
      subjek: st.sub.n, tahun: st.y,
      sk: sks.map(r => code(r.sk[0]) + ' ' + r.sk[1]).join('\n'),
      sp: pick.map(r => code(r.sp[0]) + ' ' + textOf(r.sp[1], st.sel.get(r.key))).join('\n'),
      tajuk: titleOf(st.sub, pick[0].u, pick[0].sk), fokus: oneLine(pick[0].u.t || ''),
      dskp: { s: st.sub.id, y: st.y, lama: st.lama, n: pick.length, top: top.length <= 60 ? top : '', sel: pick.map(r => [r.key, r.sp[0], st.sel.get(r.key)]) }
    });
    close();
  };
  const click = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.sub) { const s = subOf(d.sub); if (s !== st.sub) { reset(); st.sub = s; st.J = null; st.lama = false; if (st.y && !years(s).includes(st.y)) st.y = null; } st.step = 1; draw(true); if (years(s).length === 1) { st.y = years(s)[0]; st.step = 2; fetchJ(); } }
    else if (d.y) { if (d.y !== st.y) { reset(); st.y = d.y; st.lama = false; } st.step = 2; if (st.J) draw(true); else fetchJ(); }
    else if (d.go != null) { st.step = +d.go; if (st.step >= 2 && !st.J) fetchJ(); else draw(true); }
    else if (d.ver != null) { st.lama = d.ver === '1'; reset(); draw(true); }
    else if (d.sk) { const [i, a] = d.sk.split('.').map(Number), u = U().find(x => x.i === i); st.cur = { u, sk: u.sk[a], a }; st.step = 3; draw(true); }
    else if (d.sp) { st.sel.has(d.sp) ? st.sel.delete(d.sp) : st.sel.set(d.sp, null); draw(); }
    else if (d.it) {
      const [k, j] = d.it.split('|'); let v = st.sel.get(k);
      if (j === '*') v = null; else { v = v ? [...v] : []; const n = +j; v = v.includes(n) ? v.filter(x => x !== n) : [...v, n].sort((a, c) => a - c); if (!v.length) v = null; }
      st.sel.set(k, v); draw();
    }
    else if (d.x === 'tutup') close();
    else if (d.x === 'lagi') fetchJ();
    else if (d.x === 'guna') use();
  };
  close = KC.modal({ title: 'Pilih dari DSKP', body: '<div class="dk"></div>', onOpen: b => { box = b; b.classList.add('dkbox'); b.querySelector('.dk').onclick = click; draw(true); } });
  /* reopen where the teacher left off */
  if (old && cs && old.s === cs.id && String(f.tahun) === String(old.y)) {
    Object.assign(st, { sub: cs, y: String(old.y), lama: !!old.lama, step: 2 });
    fetchJ().then(() => { if (!st.J || st.sub !== cs || st.y !== String(old.y) || st.sel.size) return; const R = new Map(rows().map(r => [r.key, r])); (old.sel || []).forEach(([k, c, it]) => { const r = R.get(k); if (r && r.sp[0] === c) st.sel.set(k, it || null); }); draw(true); });
  }
}
KC.dskp = { units, code, titleOf, open, SUB, load, split, textOf };
}

/* Kota Cikgu — Utama: launch-style home. Glowing copper object, editorial type, live summaries of every module */
{
const { $, $$, esc, fmt, RM, today, parseD, fmtD, HARI } = KC;
let orb = null;

function greet() { const h = KC.myt().h; return h < 12 ? 'Selamat pagi' : h < 15 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'; }
const pct = (a, b) => (a / b - 1) * 100;

/* little generative artworks for each module card */
function artRph() {
  return `<div style="position:absolute;inset:0;background:radial-gradient(70% 70% at 75% 25%,rgba(243,160,196,.5),transparent 70%),radial-gradient(60% 60% at 10% 100%,rgba(255,211,161,.35),transparent 70%),#2c1e2a">
   <div style="position:absolute;left:12%;top:16%;width:min(330px,62%);aspect-ratio:.72;background:#f4efe8;border-radius:4px;transform:rotate(-6deg);box-shadow:0 30px 60px -20px #000;padding:7% 8%">
    <div style="height:7px;width:60%;margin:0 auto 10px;background:#241622;border-radius:2px"></div>
    ${[90, 70, 80, 55, 75].map(w => `<div style="height:4px;width:${w}%;background:#c9c1b8;border-radius:2px;margin:6px 0"></div>`).join('')}
    <div style="margin-top:12px;border:1px solid #241622">${[0, 1, 2, 3].map(i => `<div style="display:grid;grid-template-columns:1fr 3fr;border-top:${i ? '1px solid #241622' : '0'}">${i ? '' : ''}<div style="height:${i ? 16 : 9}px;background:${i ? 'transparent' : '#241622'};border-right:1px solid #241622"></div><div style="height:${i ? 16 : 9}px;background:${i ? 'transparent' : '#241622'}"></div></div>`).join('')}</div>
   </div>
   <div style="position:absolute;right:9%;top:22%;width:min(210px,34%);aspect-ratio:.72;background:#e8e1d8;border-radius:4px;transform:rotate(7deg);box-shadow:0 30px 60px -20px #000;opacity:.9"></div>
  </div>`;
}
function artPbd() {
  const c = ['#f497a8', '#ffb08f', '#f3cf8a', '#93dcb6', '#9fd8ef', '#c5b4fa'], v = [4, 3, 5, 2, 4, 5, 3, 4];
  return `<div style="position:absolute;inset:0;background:radial-gradient(70% 60% at 85% 10%,rgba(159,216,239,.38),transparent 70%),radial-gradient(70% 60% at 0% 100%,rgba(197,180,250,.42),transparent 70%),#271925;padding:20% 8% 0;display:grid;gap:12px;align-content:start">${v.map((k, i) => `<div style="display:grid;grid-template-columns:38% 1fr;gap:14px;align-items:center"><div style="width:${[88, 72, 100, 80, 66, 94, 76, 86][i]}%;height:7px;border-radius:7px;background:rgba(255,235,248,.26)"></div><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">${c.map((q, j) => `<i style="height:22px;border-radius:7px;border:1.5px solid ${q}66;${j === k ? `background:${q}` : ''}"></i>`).join('')}</div></div>`).join('')}</div>`;
}
function artPrak(pr) {
  const p = pr && pr.n ? pr.siap / pr.n * 100 : 0, kad = (l, r, x) => `<div style="position:absolute;left:${l}%;top:13%;width:min(230px,58%);aspect-ratio:.71;border-radius:4px;transform:rotate(${r}deg);overflow:hidden;${x}">`, pita = (x, y, r, c) => `<rect x="${x}" y="${y}" width="34" height="9" transform="rotate(${r} ${x + 17} ${y + 4})" fill="${c}" opacity=".9"/>`;
  return `<div style="position:absolute;inset:0;background:radial-gradient(70% 70% at 80% 20%,rgba(255,210,63,.3),transparent 70%),radial-gradient(60% 60% at 0% 100%,rgba(87,184,165,.34),transparent 70%),#2a1c22">
   ${kad(33, 9, 'background:#57b8a5;opacity:.8')}</div>${kad(25, 3, 'background:#ffd23f')}</div>
   ${kad(17, -4, 'background:#c9a577;box-shadow:0 30px 60px -20px #000')}
    <div style="position:absolute;inset:0 0 37%;background:radial-gradient(circle,rgba(255,255,255,.3) 1.6px,transparent 2px) 0 0/11px 11px,#e4572e"></div>
    <div style="position:absolute;left:12%;top:8%;width:76%;padding:3.5% 3.5% 11%;background:#fff;transform:rotate(-3deg);box-shadow:0 8px 18px -6px rgba(0,0,0,.5)"><img src="img/praktikum/kelas.jpg" alt="" loading="lazy" style="display:block;width:100%;aspect-ratio:1.38;object-fit:cover"></div>
    <svg viewBox="0 0 142 200" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M12 138l9-2 8 2 12-3 9 2 14-2 11 3 12-3 13 2 11-2 10 3 10-1 1 12-2 10 2 12-1 12-10 1-12-2-11 2-14-1-12 2-13-2-12 2-11-2-12 1-11-2-2-12 2-11-2-12z" fill="#fffdf6"/><path d="M14 152H128M14 164H128M14 176H128" stroke="#3c6eaa" stroke-opacity=".25"/>${pita(12, 15, -38, '#ffd23f')}${pita(98, 12, 34, '#57b8a5')}</svg>
    <b style="position:absolute;left:13%;bottom:13%;color:#22303c;font:400 clamp(16px,2vw,26px)/1 KCMarker,cursive;transform:rotate(-2deg)">Fail A–G</b></div>
   <div style="position:absolute;right:7%;bottom:8%;width:64px;height:64px;border-radius:50%;background:conic-gradient(#ffd23f ${p}%,rgba(255,235,248,.16) 0);display:grid;place-items:center"><div class="mono" style="width:50px;height:50px;border-radius:50%;background:#2a1c22;display:grid;place-items:center;font-size:13px">${fmt(p, 0)}%</div></div></div>`;
}
function artPlan(pl) {
  const cols = [['Untuk dibuat', 4, 'var(--gold)'], ['Sedang', 2, 'var(--acc)'], ['Selesai', 3, 'var(--up)']];
  return `<div style="position:absolute;inset:0;background:radial-gradient(80% 70% at 20% 100%,rgba(184,166,242,.5),transparent),radial-gradient(60% 50% at 100% 0%,rgba(159,216,239,.22),transparent),#271925;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:22% 9% 8%">${cols.map(([n, k, c], j) => `<div style="border-top:2px solid ${c};padding-top:8px">${Array.from({ length: k }, (_, i) => `<div style="height:${26 + (i * 7 + j * 5) % 18}px;border-radius:8px;background:rgba(255,240,228,${.05 + (i % 2) * .03});border:1px solid rgba(255,235,248,.136);margin-bottom:7px"></div>`).join('')}</div>`).join('')}</div>`;
}
function candles(rows, W = 600, H = 320, n = 70) {
  const r = rows.slice(-n), lo = Math.min(...r.map(x => x[3])), hi = Math.max(...r.map(x => x[2])), y = v => 14 + (hi - v) / (hi - lo || 1) * (H - 28), cw = W / r.length;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="position:absolute;inset:12% 6% 10%;width:88%;height:78%">${r.map((x, i) => { const up = x[4] >= x[1], c = up ? '#93dcb6' : '#f497a8'; return `<line x1="${(i + .5) * cw}" x2="${(i + .5) * cw}" y1="${y(x[2])}" y2="${y(x[3])}" stroke="${c}" stroke-width="1" vector-effect="non-scaling-stroke"/><rect x="${(i + .2) * cw}" width="${cw * .6}" y="${y(Math.max(x[1], x[4]))}" height="${Math.max(1, Math.abs(y(x[1]) - y(x[4])))}" fill="${c}"/>`; }).join('')}</svg>`;
}
function artSaham() {
  const m = KC.mk.saham, k = m && m.list.find(x => x.sym === '^KLSE');
  return `<div style="position:absolute;inset:0;background:radial-gradient(70% 70% at 85% 15%,rgba(243,160,196,.42),transparent),radial-gradient(60% 60% at 0% 100%,rgba(147,220,182,.2),transparent),#241622">${k ? candles(k.rows) : ''}</div>`;
}
function artFcpo() {
  const m = KC.mk.fcpo; let svg = '';
  if (m) {
    const c = KC.liveCurve ? KC.liveCurve(m) : m.curve, lo = Math.min(...c.map(x => x.c)), hi = Math.max(...c.map(x => x.c)), W = 600, H = 300;
    const pts = c.map((x, i) => `${(i / (c.length - 1) * W).toFixed(1)},${(30 + (hi - x.c) / (hi - lo || 1) * (H - 60)).toFixed(1)}`).join(' ');
    svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="position:absolute;inset:18% 6% 12%;width:88%;height:70%"><defs><linearGradient id="hcv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffa98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffa98a" stop-opacity="0"/></linearGradient></defs><polygon points="0,${H} ${pts} ${W},${H}" fill="url(#hcv)"/><polyline points="${pts}" fill="none" stroke="#ffd9b0" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
  }
  return `<div style="position:absolute;inset:0;background:radial-gradient(70% 80% at 50% 110%,rgba(255,169,138,.6),transparent),radial-gradient(50% 50% at 100% 0%,rgba(255,211,161,.3),transparent),#251723">${svg}<div style="position:absolute;right:7%;top:16%;font:800 clamp(60px,9vw,130px)/.8 var(--disp);font-stretch:70%;color:transparent;-webkit-text-stroke:1px rgba(255,235,248,.306)">CPO</div></div>`;
}
function artKew(kw) {
  const p = kw && kw.i ? Math.max(0, Math.min(100, kw.o / kw.i * 100)) : 62;
  return `<div style="position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(60% 60% at 50% 50%,rgba(184,166,242,.4),transparent),radial-gradient(50% 50% at 0% 0%,rgba(243,160,196,.25),transparent),#251723"><div style="width:58%;aspect-ratio:1;border-radius:50%;background:conic-gradient(from -90deg,#ffd3a1,#ffa98a ${p * .35}%,#f3a0c4 ${p * .7}%,#b8a6f2 ${p}%,rgba(255,235,248,.12) 0);display:grid;place-items:center;box-shadow:0 0 90px -15px rgba(243,160,196,.7)"><div style="width:82%;aspect-ratio:1;border-radius:50%;background:#251723;display:grid;place-items:center;text-align:center"><div><div class="eyebrow">Dibelanja</div><div class="mono" style="font-size:28px;margin-top:4px">${fmt(p, 0)}%</div></div></div></div></div>`;
}
function artKahwin() {
  const st = ['#40303c', 'rgba(243,207,138,.35)', 'rgba(255,169,138,.35)', 'rgba(200,170,255,.3)', 'rgba(147,220,182,.35)'];
  return `<div style="position:absolute;inset:0;background:radial-gradient(70% 60% at 80% 0%,rgba(243,160,196,.45),transparent),radial-gradient(60% 60% at 0% 100%,rgba(159,216,239,.2),transparent),#251723;padding:16% 7% 6%"><div style="display:grid;grid-template-columns:28px repeat(6,1fr);gap:1px;background:rgba(255,235,248,.119);border:1px solid rgba(255,235,248,.170);border-radius:8px;overflow:hidden">${Array.from({ length: 63 }, (_, i) => { const c = i % 7, r = Math.floor(i / 7); return `<div style="height:22px;background:${c === 0 || r === 0 ? '#2e202c' : c === 3 ? st[(r * 3) % 5] : '#251723'}"></div>`; }).join('')}</div></div>`;
}

function render(el) {
  orb && orb.stop(); orb = null;
  const V = KC.views, get = k => { try { return V[k].stats(); } catch (e) { return null; } };
  const rph = get('rph'), pb = get('pbd'), pr = get('praktikum'), pl = get('perancang'), sh = get('saham'), fc = get('fcpo'), kw = get('kewangan'), kh = get('kahwin');
  const days = kh && kh.nikah ? Math.ceil((parseD(kh.nikah) - parseD(today())) / 864e5) : null;
  const ms = KC.mk.saham, kl = ms && ms.list.find(x => x.sym === '^KLSE'), klr = kl && kl.rows, klc = klr ? pct(klr[klr.length - 1][4], klr[klr.length - 2][4]) : 0;
  const fq = fc && fc.q;
  const hits = sh ? sh.hits.filter(x => x.sc >= 3) : [];
  const movers = sh ? [...sh.hits].sort((a, b) => Math.abs(b.chg) - Math.abs(a.chg)).slice(0, 6) : [];
  const d = new Date();
  const M = [
    { go: 'rph', n: 'Bilik RPH', art: artRph(), big: `${rph ? rph.n : 0} RPH`, sub: rph && rph.last ? `Terakhir: ${esc(rph.last.form.subjek)} T${esc(rph.last.form.tahun)}` : 'SK + SP → RPH lengkap', wide: 1 },
    { go: 'pbd', n: 'Rekod PBD', art: artPbd(), big: pb ? `${pb.murid} murid` : '—', sub: pb && pb.akhir ? `Terakhir: ${esc(pb.akhir.kelas || '')} · SP ${esc(pb.akhir.sp)}` : 'TP1 hingga TP6, sedia cetak' },
    { go: 'praktikum', n: 'Praktikum', art: artPrak(pr), big: pr ? `${pr.siap}/${pr.n}` : '—', sub: pr && pr.w ? `Minggu ${pr.w.n}/${pr.W} · ${pr.jurnal} jurnal` : 'Fail A–G dan jurnal mingguan' },
    { go: 'perancang', n: 'Perancang', art: artPlan(pl), big: `${pl ? pl.today : 0} hari ini`, sub: pl ? `${pl.done}/${pl.n} selesai` : '' },
    { go: 'saham', n: 'Meja Saham', art: artSaham(), big: kl ? fmt(klr[klr.length - 1][4], 2) : '—', bigc: klc >= 0 ? 'up' : 'dn', sub: kl ? `FBM KLCI ${klc >= 0 ? '+' : ''}${fmt(klc, 2)}% · ${hits.length} setup kuat` : 'Memuatkan data Bursa…' },
    { go: 'fcpo', n: 'Meja FCPO', art: artFcpo(), big: fq ? 'RM ' + fmt(fq.close, 0) : '—', bigc: fq ? (fq.change >= 0 ? 'up' : 'dn') : '', sub: fq ? `${fq.change >= 0 ? '+' : ''}${fmt(fq.change, 2)}% · ${esc(fc.act ? fc.act.m : '')} · ${esc(fc.sess.txt)}` : 'Memuatkan harga FCPO…' },
    { go: 'kewangan', n: 'Kewangan', art: artKew(kw), big: kw ? RM(kw.b, 0) : '—', bigc: kw && kw.b < 0 ? 'dn' : '', sub: kw ? `Baki bulan ini · belanja ${RM(kw.o, 0)}` : '' },
    { go: 'kahwin', n: 'Perancangan Kahwin', art: artKahwin(), big: days != null && days >= 0 ? `${days} hari` : (kh ? `${fmt(kh.kos ? kh.bayar / kh.kos * 100 : 0, 0)}%` : '—'), sub: kh ? `${RM(kh.bayar, 0)} dibayar daripada ${RM(kh.kos, 0)}` : '', w2: 1 }
  ];
  const fig = (v, cls = '') => `<b class="${cls}">${v}</b>`;
  el.innerHTML = `
  <section class="h-hero">
   <div class="top-l eyebrow rv"><span>Ruang kerja guru · Edisi 2027</span><span class="hide-sm">${esc(HARI[d.getDay()])}, ${esc(fmtD(today()))}</span></div>
   <h1 class="h-title" aria-label="Kota Cikgu, dikuasakan AI"><span class="ln"><span style="--d:0">Kota</span></span><span class="ln"><span style="--d:1">Cikgu</span></span><span class="ln"><em style="--d:2;display:inline-block;animation:upin 1.3s var(--ease) both;animation-delay:.5s">dikuasakan AI.</em></span></h1>
   <div class="orb" id="orb" aria-hidden="true"></div>
   <div class="h-foot rv">
    <div><div class="eyebrow">${greet()}, Cikgu</div><p class="mut" style="margin-top:8px;max-width:34ch">RPH, rekod PBD, praktikum, tugasan, pasaran, kewangan dan majlis kahwin. Satu tempat, tersusun.</p></div>
    <div class="c"><span class="cue eyebrow">Tatal<i></i></span></div>
    <div class="r">${kl ? `<div class="eyebrow">FBM KLCI · data sebenar</div><div class="mono" style="font-size:22px;margin-top:6px">${fmt(klr[klr.length - 1][4], 2)} <span class="${klc >= 0 ? 'up' : 'dn'}" style="font-size:14px">${klc >= 0 ? '▲' : '▼'} ${fmt(Math.abs(klc), 2)}%</span></div>` : '<div class="eyebrow">Memuatkan pasaran…</div>'}${fq ? `<div class="mono xs mut" style="margin-top:4px">FCPO RM ${fmt(fq.close, 0)} <span class="${fq.change >= 0 ? 'up' : 'dn'}">${fq.change >= 0 ? '+' : ''}${fmt(fq.change, 2)}%</span></div>` : ''}</div>
   </div>
  </section>

  <section class="manifest">
   <div class="rv"><div class="eyebrow">Konsep</div><p style="margin-top:12px">Dibina untuk seorang guru yang juga merancang hidup: kelas, pasaran dan keluarga.</p></div>
   <h2 class="rv">Bukan sekadar <em>buku rekod.</em></h2>
   <div class="r rv"><div class="eyebrow">AI · data sebenar</div><p style="margin-top:12px">RPH ditulis AI daripada SK & SP. Harga Bursa dan FCPO daripada pasaran sebenar.</p></div>
  </section>

  <div class="row between rv" style="align-items:flex-end;margin-bottom:22px"><div><div class="eyebrow">Modul</div><h2 style="margin-top:10px;font-size:clamp(30px,4vw,54px);text-transform:uppercase;font-stretch:78%">Lapan bilik. <em style="color:var(--acc);text-transform:none">Satu kota.</em></h2></div><span class="eyebrow">08 modul</span></div>
  <div class="mods">${M.map((x, i) => `<a class="mod rv${x.wide ? ' wide' : x.w2 ? ' w2' : ''}" href="#${x.go}"><span class="num">0${i + 1}</span><span class="go" aria-hidden="true">↗</span><div class="art">${x.art}</div><div class="meta"><h3>${x.n}</h3><div class="stat"><span class="xs mut">${x.sub}</span><b class="${x.bigc || ''}">${x.big}</b></div></div></a>`).join('')}</div>

  <section class="band">
   <div class="eyebrow rv">Hari ini · ${esc(HARI[d.getDay()])}, ${esc(fmtD(today()))}</div>
   <p class="word rv" aria-hidden="true">tersusun<em>.</em></p>
   <div class="grid4 rv">
    <div><span class="eyebrow">Tugasan hari ini</span>${fig(pl ? pl.today : 0)}<p>${pl ? `${pl.done} daripada ${pl.n} selesai` : ''}</p></div>
    <div><span class="eyebrow">RPH disimpan</span>${fig(rph ? rph.n : 0)}<p>${rph && rph.last ? esc(rph.last.form.subjek) + ' · ' + esc(KC.fmtDs(rph.last.form.tarikh)) : 'Belum ada'}</p></div>
    <div><span class="eyebrow">Baki bulan ini</span>${fig(kw ? RM(kw.b, 0) : '—', kw && kw.b < 0 ? 'dn' : '')}<p>${kw ? 'Belanja ' + RM(kw.o, 0) : ''}</p></div>
    <div><span class="eyebrow">Ke hari nikah</span>${fig(days != null && days >= 0 ? days + ' hari' : '—')}<p>${kh && kh.nikah ? esc(fmtD(kh.nikah)) : 'Tetapkan tarikh'}</p></div>
   </div>
  </section>

  <div class="row between rv" style="align-items:flex-end;margin-bottom:22px"><div><div class="eyebrow">Denyut pasaran · data sebenar</div><h2 style="margin-top:10px;font-size:clamp(30px,4vw,54px);text-transform:uppercase;font-stretch:78%">Bursa <em style="color:var(--acc);text-transform:none">hari ini.</em></h2></div>${ms ? `<span class="eyebrow">Setakat ${esc(KC.asOf(ms.at))}</span>` : ''}</div>
  <div class="pulse">
   <a class="card rv" href="#saham" style="text-decoration:none;color:inherit"><div class="row between"><span class="eyebrow">Penggerak terbesar · ${movers.length} kaunter</span><span class="eyebrow">Yahoo Finance</span></div>
    <div class="scroll" style="margin-top:10px"><table class="t"><tbody>${movers.map(x => `<tr><td><b>${esc(x.name)}</b> <span class="xs dim">${esc(x.code || '')}</span></td><td class="r mono">${fmt(x.c, x.c >= 100 ? 2 : 3)}</td><td class="r mono ${x.chg >= 0 ? 'up' : 'dn'}">${x.chg >= 0 ? '+' : ''}${fmt(x.chg, 2)}%</td></tr>`).join('') || '<tr><td><div class="empty">Memuatkan…</div></td></tr>'}</tbody></table></div></a>
   <a class="card rv" href="#fcpo" style="text-decoration:none;color:inherit">${fq ? `<div class="row between"><span class="eyebrow">FCPO · ${esc(fc.act ? fc.act.k : 'aktif')}</span><span class="eyebrow">TradingView</span></div>
    <div class="big" style="margin-top:18px">${fmt(fq.close, 0)}</div><div class="mono ${fq.change >= 0 ? 'up' : 'dn'}" style="margin-top:8px">${fq.change_abs >= 0 ? '+' : ''}${fmt(fq.change_abs, 0)} mata · ${fq.change >= 0 ? '+' : ''}${fmt(fq.change, 2)}%</div>
    <div class="res" style="margin-top:20px;grid-template-columns:repeat(3,minmax(0,1fr))"><div><div class="l">Tinggi</div><div class="v">${fmt(fq.high, 0)}</div></div><div><div class="l">Rendah</div><div class="v">${fmt(fq.low, 0)}</div></div><div><div class="l">Volum</div><div class="v">${fmt(fq.volume, 0)}</div></div></div>` : '<div class="empty">Memuatkan FCPO…</div>'}</a>
  </div>

  <div class="foot-w rv" aria-hidden="true">Kota Cikgu</div>
  <div class="foot-m eyebrow"><span>© ${d.getFullYear()} Kota Cikgu</span><span>Data disimpan peribadi pada akaun anda</span><span>Harga pasaran untuk perancangan, bukan nasihat pelaburan</span></div>`;
  const host = $('#orb', el); if (host) orb = KC.orb(host);
}
KC.views.bandar = { key: null, render, tick: () => { } };
}

/* Kota Cikgu — router and boot */
{
const { $, $$, store } = KC;
const ROUTES = ['bandar', 'rph', 'pbd', 'praktikum', 'perancang', 'saham', 'fcpo', 'kewangan', 'kahwin'];
const NUM = { bandar: '00', rph: '01', pbd: '02', praktikum: '03', perancang: '04', saham: '05', fcpo: '06', kewangan: '07', kahwin: '08' };
const NAMES = { bandar: 'Utama', rph: 'Bilik RPH', pbd: 'Rekod PBD', praktikum: 'Praktikum', perancang: 'Perancang', saham: 'Meja Saham', fcpo: 'Meja FCPO', kewangan: 'Kewangan', kahwin: 'Perancangan Kahwin' };
let cur = null;

function movePill() {
  const a = $('#links a.on'), p = $('#pill'); if (!a || !p) return;
  p.style.width = a.offsetWidth + 'px';
  p.style.transform = `translateX(${a.offsetLeft}px)`;
}
function show(r, force, quiet) {
  if (!ROUTES.includes(r)) r = 'bandar';
  document.body.dataset.route = r;
  $$('#links a, #ov a').forEach(a => a.classList.toggle('on', a.dataset.r === r));
  menu(false);
  movePill();
  const a = $('#links a.on'); a && a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: KC.reduce ? 'auto' : 'smooth' });
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + r));
  const el = $('#v-' + r), view = KC.views[r];
  if (view) {
    try { view.render(el); } catch (e) { console.error(e); el.innerHTML = '<div class="empty">Modul ini menghadapi ralat. Cuba muat semula.</div>'; }
    el.classList.toggle('q', !!quiet);
    KC.reveal(el); KC.countAll(el, quiet); observe(el);
  }
  if (cur !== r && !force) window.scrollTo({ top: 0, behavior: 'auto' });
  cur = r;
  document.title = 'Kota Cikgu · ' + NAMES[r];
  const ix = $('#idx'); if (ix) ix.textContent = NUM[r] + ' — ' + NAMES[r];
  onScroll();
}
/* scroll-triggered reveals */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
function observe(el) { $$('.rv', el).forEach(x => { if (el.classList.contains('q') || !io) x.classList.add('seen'); else if (!x.classList.contains('seen')) io.observe(x); }); }
/* top bar + scroll rail */
const top = $('#top'), rail = $('#rail');
function onScroll() { const h = document.documentElement.scrollHeight - innerHeight; rail && rail.style.setProperty('--s', h > 0 ? (scrollY / h).toFixed(4) : 0); top && top.classList.toggle('solid', scrollY > 30); document.body.classList.toggle('at-home', cur === 'bandar' && scrollY < innerHeight * .8); }
addEventListener('scroll', onScroll, { passive: true });
/* full-screen menu */
const bg = $('#burger'), ov = $('#ov');
function menu(on) { document.body.classList.toggle('menu-on', on); bg && bg.setAttribute('aria-expanded', on); ov && ov.setAttribute('aria-hidden', !on); }
if (bg) bg.onclick = () => menu(!document.body.classList.contains('menu-on'));
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
if (ov) ov.onclick = e => { const a = e.target.closest('a'); if (a && a.dataset.r === cur) { e.preventDefault(); menu(false); } };
KC.go = r => { if (location.hash.slice(1) === r) show(r); else location.hash = r; };
KC.rerender = quiet => show(cur, true, quiet === true);
KC.onRefresh = keys => { const v = KC.views[cur]; if (!v || cur === 'bandar' || keys.includes(v.key)) KC.rerender(); };
addEventListener('hashchange', () => show(location.hash.slice(1)));
addEventListener('resize', movePill);

/* Data menu */
const btn = $('#menuBtn'), dd = $('#dd');
btn.onclick = e => { e.stopPropagation(); const on = dd.classList.toggle('on'); btn.setAttribute('aria-expanded', on); };
document.addEventListener('click', e => { if (!dd.contains(e.target)) { dd.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); } });
dd.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  dd.classList.remove('on'); btn.setAttribute('aria-expanded', 'false');
  if (b.dataset.act === 'simpan') return KC.sandaran.simpan();
  if (b.dataset.act === 'pulih') return KC.sandaran.pilih();
  const v = KC.views[cur];
  if (!v || !v.key) { KC.toast('Pilih satu modul dahulu (cth. RPH atau Kahwin).'); return; }
  if (b.dataset.act === 'sample') KC.confirm('Muat data contoh?', 'Data ' + NAMES[cur] + ' sekarang akan diganti dengan contoh.', () => { store.set(v.key, (v.contoh || store.defs[v.key])()); KC.rerender(); KC.toast('Contoh dimuatkan.'); }, 'Muat contoh');
  else KC.confirm('Kosongkan modul?', 'Semua data ' + NAMES[cur] + ' akan dipadam daripada simpanan anda.', () => { store.set(v.key, v.blank()); KC.rerender(); KC.toast('Modul dikosongkan.'); }, 'Kosongkan');
};

if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
show(location.hash.slice(1) || 'bandar');
KC.mkReady.then(() => { if (['saham', 'fcpo', 'bandar'].includes(cur)) KC.rerender(true); });
store.sambung = store.connect(Object.values(KC.views).map(v => v.key).filter(Boolean));

/* keep live clocks ticking */
setInterval(() => { const v = KC.views[cur]; v && v.tick && v.tick(); }, 15000);
}

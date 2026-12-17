/* Kota Cikgu — PWA: service worker, install button, offline notice.
   Inside the claude.ai viewer service workers are not allowed, so all of this quietly does nothing there. */
{
const { $ } = KC;
const top = (() => { try { return window.top === window; } catch { return false; } })();
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
KC.pwa = { standalone, top };
if (standalone) document.documentElement.classList.add('app');

if (top && 'serviceWorker' in navigator && window.isSecureContext && !window.claude) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w && w.addEventListener('statechange', () => { if (w.state === 'activated' && navigator.serviceWorker.controller) KC.toast('Versi baharu Kota Cikgu dipasang. Muat semula untuk guna.'); });
      });
    }).catch(() => {});
  });
}

/* install button in the Data menu */
const dd = $('#dd'), btn = document.createElement('button');
btn.dataset.act = 'install'; btn.hidden = true; btn.textContent = 'Pasang sebagai aplikasi';
dd && dd.prepend(btn);
let ask = null;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (top && !standalone && !window.claude && ios) btn.hidden = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; btn.hidden = false; });
addEventListener('appinstalled', () => { ask = null; btn.hidden = true; KC.toast('Kota Cikgu dipasang. Buka dari skrin utama anda.'); });
btn.addEventListener('click', async e => {
  e.stopPropagation(); dd.classList.remove('on');
  if (ask) { ask.prompt(); try { await ask.userChoice; } catch { } ask = null; btn.hidden = true; return; }
  KC.modal({ title: 'Pasang di iPhone / iPad', body: '<ol style="margin:0;padding-left:1.2em;line-height:1.9"><li>Buka laman ini dalam <b>Safari</b>.</li><li>Tekan butang <b>Kongsi</b> (petak dengan anak panah ke atas).</li><li>Pilih <b>Tambah ke Skrin Utama</b>, kemudian <b>Tambah</b>.</li></ol>', actions: [{ label: 'Faham', pri: true }] });
}, true);

/* offline / online */
const net = () => { if (!navigator.onLine) KC.toast('Anda di luar talian. Kerja tetap disimpan di peranti ini.'); };
addEventListener('offline', net);
addEventListener('online', () => KC.toast('Kembali dalam talian.'));
}

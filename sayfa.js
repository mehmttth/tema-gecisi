// Yalnız bu tanıtım sayfası için. Projene gerekmez.
import { temaGecisi } from './tema-gecisi.js';

const kok = document.documentElement;
const dugme = document.querySelector('#tema');
const yaz = () => dugme.setAttribute('aria-pressed', kok.dataset.theme === 'dark');
yaz();
dugme.addEventListener('click', () => {
  const yeni = kok.dataset.theme === 'dark' ? 'light' : 'dark';
  temaGecisi(() => { kok.dataset.theme = yeni; yaz(); });
});

for (const f of document.querySelectorAll('figure')) {
  const kod = f.querySelector('code');
  const ad = f.dataset.ad;
  // Gösterilen kod dosyanın kendisidir, ikisi ayrı düşemez.
  if (ad.includes('.')) kod.textContent = (await (await fetch(ad)).text()).trim();
  const ust = document.createElement('figcaption');
  ust.innerHTML = `${ad}<button type="button">Kopyala</button>`;
  f.prepend(ust);
  const b = ust.querySelector('button');
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(kod.textContent); b.textContent = 'Kopyalandı'; } catch { getSelection().selectAllChildren(kod); b.textContent = 'Seçildi, Ctrl C'; }
    setTimeout(() => { b.textContent = 'Kopyala'; }, 1800);
  });
}

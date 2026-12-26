# Tema geçişi

Açık ve koyu tema arasında kavisli geçiş. Yeni tema kenardan ince bir dilim olarak girer, şişip kavise döner, sayfa bulanıktan netleşir.

Canlı: https://mehmttth.github.io/tema-gecisi/

## Kullanım

`tema-gecisi.css` ve `tema-gecisi.js` dosyalarını projene ekle. CSS'teki `--zemin` yerine kendi zemin değişkenini yaz.

```js
import { temaGecisi } from './tema-gecisi.js';

const kok = document.documentElement;

dugme.addEventListener('click', () => {
  const yeni = kok.dataset.theme === 'dark' ? 'light' : 'dark';
  temaGecisi(() => { kok.dataset.theme = yeni; });
});
```

Seçenekler: `{ from: 'left' | 'right', duration: 620 }`

React'te durum değiştiriyorsan `flushSync` içinde yap: `temaGecisi(() => flushSync(() => setTema(yeni)))`.

Bağımlılığı yok. Tarayıcının View Transitions özelliğini kullanır; desteklenmiyorsa ya da kullanıcı hareketi azaltmışsa tema doğrudan değişir.

`index.html`, `sayfa.css` ve `sayfa.js` yalnız tanıtım sayfası içindir.

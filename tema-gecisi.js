const PAY = 24; // CSS'teki dolgu ile aynı
let sira = 0;

/**
 * temaGecisi(() => { document.documentElement.dataset.theme = 'dark'; });
 * from: 'left' | 'right', duration: ms
 */
export async function temaGecisi(degistir, { from = 'left', duration = 620 } = {}) {
  // Desteklemeyen tarayıcıda ve hareketi azaltmış kullanıcıda tema doğrudan değişir.
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await degistir();
    return;
  }
  const no = ++sira;
  const kok = document.documentElement;

  // Kırpma gölgeyi de keser. Boş bir öğeye ad verip gölgeyi onun geçiş katmanında çiziyoruz.
  let golge = document.querySelector('.tema-golge');
  if (!golge) {
    golge = document.createElement('i');
    golge.className = 'tema-golge';
    document.body.append(golge);
  }
  kok.dataset.temaGecisi = '';
  const gecis = document.startViewTransition(() => degistir());

  // Geçiş sürerken tıklamalar düğmeye ulaşmaz; geçişi bitirip tıklamayı yerine iletiyoruz.
  const kes = new AbortController();
  kok.addEventListener('click', e => {
    if (e.target !== kok) return;
    gecis.skipTransition();
    gecis.finished.then(() => document.elementFromPoint(e.clientX, e.clientY)?.closest('a, button, input, label, summary')?.click());
  }, { signal: kes.signal });

  const canli = [];
  const oyna = (kareler, secenek) => canli.push(kok.animate(kareler, secenek));
  try {
    await gecis.ready;
    const [w, h] = [innerWidth, innerHeight];
    // Kavis: üst köşe dar, alt köşe geniş. Dilim inceyken CSS ikisini birlikte küçültür,
    // düz kenarın şişerek kavise dönmesi oradan gelir.
    const [ust, alt] = [h * 0.41, h * 0.59];
    const sag = from === 'right';
    const kose = sag ? `${ust}px 0 0 ${alt}px` : `0 ${ust}px ${alt}px 0`;
    const kirp = x => (sag
      ? `inset(${PAY}px 0 ${PAY}px ${x + PAY}px round ${kose})`
      : `inset(${PAY}px ${x + PAY}px ${PAY}px 0 round ${kose})`);

    const ayar = { duration, easing: 'cubic-bezier(.4, .1, .45, .95)', fill: 'both' };
    const yeni = { ...ayar, pseudoElement: '::view-transition-new(root)' };
    oyna({ clipPath: [kirp(w), kirp(-alt)] }, yeni);
    oyna({ filter: ['blur(7px)', 'blur(5px)', 'blur(0)'], offset: [0, 0.45, 1] }, { ...yeni, duration: duration * 1.2, easing: 'linear' });

    // Gölge aynı biçimde, aynı hızla kayar; kavis tam biçimini alınca belirir.
    const boy = w + alt;
    const tam = alt / boy;
    const kat = { ...ayar, pseudoElement: '::view-transition-group(tema-golge)' };
    const sabit = { width: `${boy}px`, height: `${h}px`, borderRadius: kose };
    const yer = x => `translateX(${sag ? w - x : x - boy}px)`;
    oyna([{ ...sabit, transform: yer(0) }, { ...sabit, transform: yer(boy) }], kat);
    oyna({ opacity: [0, 0, 1, 1], offset: [0, tam, Math.min(tam + 0.15, 1), 1] }, kat);

    await Promise.race([gecis.finished, Promise.all(canli.map(c => c.finished))]);
  } catch {
    // Araya başka geçiş girdi; tema yine de değişti.
  } finally {
    kes.abort();
    gecis.skipTransition();
    for (const c of canli) c.cancel();
    if (no === sira) { // arka arkaya basılırsa temizliği yalnız sonuncu yapar
      golge.remove();
      delete kok.dataset.temaGecisi;
    }
  }
}

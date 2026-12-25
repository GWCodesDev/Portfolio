// Respeita quem desligou animações no aparelho e oferece um botão para ligar só neste site.
(() => {
  const raiz = document.documentElement, pede = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let liga = null; try { liga = localStorage.getItem('gw-movimento'); } catch { /* sem armazenamento */ }
  if (pede && liga !== '1') raiz.classList.add('calmo');
  if (!pede || window !== top) return;
  addEventListener('DOMContentLoaded', () => {
    const lugares = [...document.querySelectorAll('[data-mov]')].filter(l => l.dataset.mov !== 'ligar' || raiz.classList.contains('calmo')); for (const l of lugares.length ? lugares : [document.body]) {
    const b = document.createElement('button'); b.className = 'liga-mov'; b.textContent = raiz.classList.contains('calmo') ? 'Ligar animações' : 'Desligar animações';
    b.onclick = () => { try { localStorage.setItem('gw-movimento', raiz.classList.contains('calmo') ? '1' : '0'); sessionStorage.removeItem('viu-abertura'); } catch { /* ok */ } scrollTo(0, 0); location.reload(); };
    l.append(b); }
  });
})();

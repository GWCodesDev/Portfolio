// Respeita quem desligou animações no aparelho e oferece um botão para ligar só neste site.
(() => {
  const raiz = document.documentElement, pede = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let liga = null; try { liga = localStorage.getItem('gw-movimento'); } catch { /* sem armazenamento */ }
  if (pede && liga !== '1') raiz.classList.add('calmo');
  if (!pede || window !== top) return;
  addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button'); b.className = 'liga-mov'; b.textContent = raiz.classList.contains('calmo') ? 'Ligar animações' : 'Desligar animações';
    b.onclick = () => { try { localStorage.setItem('gw-movimento', raiz.classList.contains('calmo') ? '1' : '0'); sessionStorage.removeItem('viu-abertura'); } catch { /* ok */ } scrollTo(0, 0); location.reload(); };
    (document.querySelector('[data-mov]') || document.body).append(b);
  });
})();

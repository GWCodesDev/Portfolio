// Conta as visitas no Google Analytics, só depois que a pessoa aceita. Quem recusa não carrega nada do Google.
(() => {
  const ID = 'G-LW41KSKDR1', raiz = document.documentElement, CHAVE = 'gw-cookies';
  if (window !== top) return;
  const lido = () => { try { return localStorage.getItem(CHAVE); } catch { return '0'; } };
  const avisa = v => { raiz.classList.toggle('avisa', v); dispatchEvent(new Event('gw-aviso')); };
  function conta() {
    if (location.hostname !== 'gwcodes.com.br' || window.dataLayer) return;
    window.dataLayer = []; function gtag() { dataLayer.push(arguments); }
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false }); gtag('js', new Date());
    const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${ID}`; document.head.append(s);
  }
  function limpa() { for (const c of document.cookie.split('; ')) { const n = c.split('=')[0]; if (n.startsWith('_ga')) for (const d of ['', `;domain=${location.hostname}`, `;domain=.${location.hostname}`]) document.cookie = `${n}=;max-age=0;path=/${d}`; } }
  function escolhe(v) {
    const antes = lido(); try { localStorage.setItem(CHAVE, v); } catch { /* sem armazenamento */ }
    if (v === '1') conta(); else { window[`ga-disable-${ID}`] = true; limpa(); }
    avisa(false); if (v === '0' && antes === '1') location.reload();
  }
  if (lido() === '1') conta(); else if (lido() === '0') limpa(); else if (lido() === null) raiz.classList.add('avisa');
  addEventListener('DOMContentLoaded', () => {
    for (const b of document.querySelectorAll('[data-cookies]')) b.addEventListener('click', () => escolhe(b.dataset.cookies));
    const e = document.querySelector('#escolha'); if (e) { const mostra = () => { e.textContent = { 1: 'Você aceitou.', 0: 'Você recusou.' }[lido()] || 'Você ainda não escolheu.'; }; mostra(); addEventListener('gw-aviso', mostra); }
  });
})();

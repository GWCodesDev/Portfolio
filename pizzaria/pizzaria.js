import { SABORES, TAMANHOS, preco, reais, miniatura, adianta, criarPizza } from '../assets/pizza.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calmo = document.documentElement.classList.contains('calmo');
const BORDAS = [['Tradicional', 0], ['Com requeijão', 9], ['Com cheddar', 10]], MODOS = [['Entregar', 8], ['Vou buscar', 0]], PAGA = ['Pix', 'Cartão', 'Dinheiro'], ZOOM = [.84, .93, 1];
const q = new URLSearchParams(location.search).get('s')?.split('-').map(Number).filter(n => SABORES[n]) || [];
const p = { s: [q[0] ?? 0, q[1] ?? 1], tam: 1, borda: 0, modo: 0, paga: 0 }; let metade = 0, enviado = false;
const pizza = criarPizza($('#pizza'), { calmo, sabores: p.s, fatias: 8 }); pizza.fatias(8, ZOOM[1]);

const opcoes = (n, l) => { $(`#${n}`).innerHTML = l.map((t, i) => `<label><input type="radio" name="${n}" value="${i}" ${i === p[n] ? 'checked' : ''}><span>${t}</span></label>`).join(''); };
opcoes('tam', TAMANHOS.map(t => `${t[0]}<small>${t[1]} pedaços</small>`)); opcoes('borda', BORDAS.map(b => `${b[0]}${b[1] ? `<small>mais ${reais(b[1])}</small>` : ''}`)); opcoes('modo', MODOS.map(m => `${m[0]}<small>${m[1] ? `taxa de ${reais(m[1])}` : 'sem taxa'}</small>`)); opcoes('paga', PAGA);
$('#sabores').innerHTML = SABORES.map((s, i) => `<button type="button" data-s="${i}"><canvas width="144" height="144" aria-hidden="true"></canvas><span><b>${s.nome}</b><small>${s.tem}</small></span><i></i></button>`).join(''); $$('#sabores canvas').forEach((c, i) => miniatura(c, i).catch(() => {})); $('#sabores').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) adianta(+b.dataset.s); });

const total = () => preco(...p.s, p.tam) + BORDAS[p.borda][1] + MODOS[p.modo][1], curto = i => SABORES[i].nome.toLowerCase(), inteira = () => p.s[0] === p.s[1];
function texto() {
  const nome = $('#nome').value.trim(), rua = $('#rua').value.trim(), ref = $('#ref').value.trim(), troco = $('#troco').value.replace(/\D/g, '');
  return [`Oi! Quero fazer um pedido.`, '', `1 pizza ${TAMANHOS[p.tam][0].toLowerCase()} (${TAMANHOS[p.tam][1]} pedaços)`, inteira() ? `Inteira de ${curto(p.s[0])}` : `Meia ${curto(p.s[0])}, meia ${curto(p.s[1])}`, `Borda ${BORDAS[p.borda][0].toLowerCase()}`, '', p.modo ? 'Vou buscar na pizzaria' : `Entregar em: ${rua || '...'}${ref ? `\nReferência: ${ref}` : ''}`, `Nome: ${nome || '...'}`, `Pagamento: ${PAGA[p.paga].toLowerCase()}${p.paga === 2 && troco ? `, troco para ${reais(+troco)}` : ''}`, '', `Total: ${reais(total())}`].join('\n');
}
function pinta() {
  $('#n0').textContent = curto(p.s[0]); $('#n1').textContent = curto(p.s[1]);
  $$('.metades button').forEach((b, h) => { b.textContent = h ? 'Segunda metade' : 'Primeira metade'; b.setAttribute('aria-pressed', h === metade); });
  $$('#sabores button').forEach((b, i) => { b.setAttribute('aria-pressed', i === p.s[metade]); b.querySelector('i').textContent = reais(Math.round(SABORES[i].preco * TAMANHOS[p.tam][2])); });
  $('#total').textContent = reais(total()); $('#resumo').textContent = `${TAMANHOS[p.tam][0]}${p.modo ? ', para buscar' : ', com a entrega'}. Vale o preço da metade mais cara.`;
  $$('.so-entrega').forEach(e => { e.hidden = !!p.modo; }); $('.troco').hidden = p.paga !== 2; conversa();
}
function conversa(resposta) { const c = $('#conversa'); c.replaceChildren(); const a = document.createElement('div'); a.className = `balao${resposta ? ' chega' : ''}`; a.textContent = texto(); c.append(a); if (resposta) { const r = document.createElement('div'); r.className = 'balao chega'; r.textContent = resposta; c.append(r); } }
function mexeu() { if (enviado) { enviado = false; pizza.abrir(false); $('#botao').textContent = 'Fazer o pedido'; } pinta(); }

$('.metades').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { metade = +b.dataset.h; pinta(); } });
$('#sabores').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = +b.dataset.s; if (p.s[metade] !== n) { p.s[metade] = n; pizza.poe(metade, n); } mexeu(); });
$('#form').addEventListener('change', e => { if (e.target.type !== 'radio') return; p[e.target.name] = +e.target.value; if (e.target.name === 'tam') pizza.fatias(TAMANHOS[p.tam][1], ZOOM[p.tam]); mexeu(); });
$('#form').addEventListener('input', e => { if (e.target.type !== 'text') return; const er = e.target.parentElement.querySelector('.erro'); if (er && e.target.value.trim()) er.hidden = true; if (e.target.id === 'troco') e.target.value = e.target.value.replace(/\D/g, ''); mexeu(); });
let perto = false; new IntersectionObserver(es => { perto = es.some(e => e.isIntersecting); if (!enviado) $('#botao').textContent = perto ? 'Fazer o pedido' : 'Continuar'; }, { rootMargin: '0px 0px -45% 0px' }).observe($('#entrega'));
$('#form').addEventListener('submit', e => {
  e.preventDefault(); if (enviado) { enviado = false; pizza.abrir(false); scrollTo({ top: 0, behavior: calmo ? 'instant' : 'smooth' }); pinta(); return; }
  if (!perto) return $('#entrega').scrollIntoView({ behavior: calmo ? 'instant' : 'smooth' });
  const ruim = ['#nome', ...(p.modo ? [] : ['#rua'])].filter(k => { const v = $(k).value.trim().length < 3; $(k).parentElement.querySelector('.erro').hidden = !v; return v; }); if (ruim.length) return $(ruim[0]).focus();
  enviado = true; pizza.abrir(true); conversa(p.modo ? 'Recebemos! Pode buscar em 30 minutos.' : 'Recebemos! A entrega leva de 40 a 55 minutos.'); $('#botao').textContent = 'Montar outra'; if (innerWidth <= 860) $('.zap').scrollIntoView({ behavior: calmo ? 'instant' : 'smooth', block: 'center' });
});
pinta();

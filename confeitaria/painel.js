import { TAMANHOS, ESTADOS, achar, foto, real, esc, chave, deChave, diaLongo, ler, gravar, limpar, aoMudar, valor } from './dados.js';
const $ = s => document.querySelector(s), ACAO = ['Começar o preparo', 'Marcar como pronto', 'Confirmar a retirada'];
let dia, vistos = null;
const dias = l => [...new Set(l.map(p => p.dia))].sort();
function pintar(novo) {
  const l = ler(), ds = dias(l); if (!ds.includes(dia)) dia = ds[0];
  $('#dias').innerHTML = ds.map(d => { const n = l.filter(p => p.dia === d && p.estado < 3).length; return `<button data-dia="${d}" aria-pressed="${d === dia}">${deChave(d).toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}<b>${deChave(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')}</b>${n} ${n === 1 ? 'pedido' : 'pedidos'}</button>`; }).join('');
  const h = l.filter(p => p.dia === dia).sort((a, b) => parseInt(a.hora) - parseInt(b.hora) || a.n - b.n), t = diaLongo(dia);
  $('#titulo').textContent = `Retiradas de ${t}`;
  $('#lista').innerHTML = h.map(p => { const b = achar(p.bolo); return `<li class="${p.meu ? 'meu' : ''} ${p.n === novo ? 'chegou' : ''}"><img src="${foto(b, 200, 200)}" alt=""><div class="h">${p.hora}</div><div><h3>${b.nome}, ${TAMANHOS[p.tam].peso}</h3><p>${[p.massa && `Massa ${p.massa.toLowerCase()}`, p.recheio && `recheio de ${p.recheio.toLowerCase()}`].filter(Boolean).join(', ')}</p>${p.texto ? `<p>Escrever <q>${esc(p.texto)}</q></p>` : ''}<p>${esc(p.quem)}${p.fone ? `, ${esc(p.fone)}` : ''}, ${p.n}, ${real(valor(p))}</p></div><div class="fim"><span class="e${p.estado}">${ESTADOS[p.estado]}</span>${p.estado < 3 ? `<button class="bt" data-n="${p.n}">${ACAO[p.estado]}</button>` : ''}</div></li>`; }).join('');
  const faz = h.filter(p => p.estado < 2), g = {}; faz.forEach(p => { const k = `${achar(p.bolo).nome}, ${TAMANHOS[p.tam].peso}`; g[k] = (g[k] || 0) + 1; });
  $('#cozinha').innerHTML = Object.entries(g).map(([k, n]) => `<li><span>${k}</span><b>${n}</b></li>`).join('') || '<li>Nada para fazer neste dia.</li>';
  $('#soma').textContent = faz.length ? `${faz.length} ${faz.length === 1 ? 'bolo' : 'bolos'}, ${faz.reduce((s, p) => s + TAMANHOS[p.tam].kg, 0).toLocaleString('pt-BR')} kg no total.` : '';
}
function conferir() {
  const l = ler(), m = l.find(p => p.meu && !p.visto);
  if (m) { m.visto = true; gravar(l); dia = m.dia; pintar(m.n); const a = $('#novo'); a.innerHTML = `<b>Novo pedido</b>${achar(m.bolo).nome}, ${TAMANHOS[m.tam].peso}. Retirada ${deChave(m.dia).toLocaleDateString('pt-BR', { weekday: 'long' })}, ${m.hora}.`; setTimeout(() => a.classList.add('on'), 300); setTimeout(() => a.classList.remove('on'), 6500); $('.meu')?.scrollIntoView({ block: 'center' }); }
  else pintar();
}
$('#dias').addEventListener('click', e => { const b = e.target.closest('[data-dia]'); if (b) { dia = b.dataset.dia; pintar(); $(`[data-dia="${dia}"]`).focus(); } });
$('#lista').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const l = ler(); l.find(p => p.n === +b.dataset.n).estado++; gravar(l); pintar(); $(`[data-n="${b.dataset.n}"]`)?.focus({ preventScroll: true }); });
$('#zerar').addEventListener('click', () => { limpar(); dia = null; pintar(); });
aoMudar(conferir); conferir();

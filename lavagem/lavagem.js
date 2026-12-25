import { criar } from '../assets/espuma.js';
const $ = s => document.querySelector(s), calmo = document.documentElement.classList.contains('calmo'), abre = $('.abre');

/* ---------- espuma ---------- */
function limpou() { abre.classList.add('limpo'); $('#titulo').textContent = 'Brilho de volta'; $('#texto').textContent = 'Agora escolha o dia, a hora e o tipo de lavagem.'; $('#tudo').hidden = true; $('#ir').hidden = $('#sujar').hidden = false; }
const zona = () => { const a = abre.getBoundingClientRect(), b = $('#fala').getBoundingClientRect(); return [(b.left - a.left - 14) / a.width, (b.top - a.top - 10) / a.height, (b.right - a.left - (a.width > 820 ? 40 : 0)) / a.width, (b.bottom - a.top + 10) / a.height]; };
const z = zona(); let esp = null;
criar($('#tela'), { calmo, zona: z, foco: [.5, .6], limpou }).then(e => { esp = e; abre.classList.add('tem'); }).catch(() => limpou()); // sem WebGL a foto do carro aparece direto
new ResizeObserver(() => { if (!abre.classList.contains('limpo')) zona().forEach((v, i) => { z[i] = v; }); }).observe(abre);
$('#tudo').onclick = () => (esp ? esp.limpar().then(() => $('#ir').focus({ preventScroll: true })) : limpou());
$('#sujar').onclick = () => { if (!esp) return; abre.classList.remove('limpo'); $('#titulo').textContent = 'Passe a mão na espuma'; $('#texto').textContent = 'Tem um carro limpo aí embaixo.'; $('#tudo').hidden = false; $('#ir').hidden = $('#sujar').hidden = true; esp.sujar(); };

/* ---------- agenda ---------- */
const F = id => `https://images.unsplash.com/photo-${id}?w=1000&q=74&auto=format`, esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const TAM = [['Moto', .6], ['Carro', 1], ['SUV', 1.25], ['Caminhonete', 1.4]];
const SERV = [
  ['Por fora', 'Lataria, vidros e rodas', 50, 40, '1565689876697-e467b6c54da2', 'Roda vermelha sendo escovada com espuma'],
  ['Completa', 'Por fora, painel, bancos e tapetes', 90, 90, '1771491237218-cbd4a707497e', 'Mão com luva limpando o painel de um carro com pincel'],
  ['Polimento', 'Tira riscos leves e devolve o brilho', 320, 240, '1780558852670-3f49298ecc1f', 'Politriz passando no capô de um carro escuro'],
];
const ESPERA = ['Volto depois', 'Espero na loja'], HORAS = [8, 9, 10, 11, 13, 14, 15, 16, 17], FECHA = 18;
const FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
// reservas de exemplo que já ocupam a loja, em rodízio pelos dias
const OCUPA = [[[9, 'Marta', 'HB20 branco'], [14, 'Seu Jorge', 'Strada prata']], [[8, 'Bianca', 'Fox vermelho'], [11, 'Téo', 'Civic preto']], [[10, 'Priscila', 'Renegade cinza'], [15, 'Davi', 'Gol branco']], [[13, 'Lara', 'Corolla prata']], [[16, 'Nando', 'Uno azul']]];
let tam = 1, serv = 0, hora = null, espera = 0;
const agora = new Date(), dois = n => String(n).padStart(2, '0'), DIAS = [];
for (let i = 0; DIAS.length < 12; i++) { const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i); if (d.getDay() && !FERIADOS.includes(`${dois(d.getMonth() + 1)}-${dois(d.getDate())}`)) DIAS.push({ d, i, cheio: i ? OCUPA[(d.getDate() + d.getMonth()) % OCUPA.length] : [] }); }
let dia = DIAS[0];
const real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }), preco = (s = serv) => Math.round(SERV[s][2] * TAM[tam][1] / 5) * 5, rel = m => `${Math.floor(m / 60)}h${m % 60 ? dois(m % 60) : ''}`, dura = m => (m < 60 ? `${m} min` : rel(m)), fim = () => rel(hora * 60 + SERV[serv][3]);
const longo = q => `${q.i === 0 ? 'hoje, ' : q.i === 1 ? 'amanhã, ' : ''}${q.d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}`;
// o serviço precisa caber antes de fechar, sem bater com outra reserva, e hoje só vale hora que ainda não passou
const cabe = (h, q = dia) => { const f = h + SERV[serv][3] / 60; return f <= FECHA && !q.cheio.some(([b]) => h < b + 1 && f > b) && (q.i || h > agora.getHours()); };
const opcao = (n, i, sel, dentro, off) => `<label><input type="radio" name="${n}" value="${i}" ${sel ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${dentro}</span></label>`;
const curto = (d, o) => d.toLocaleDateString('pt-BR', o).replace('.', '');
function pintaDias() { if (!HORAS.some(h => cabe(h))) dia = DIAS.find(q => HORAS.some(h => cabe(h, q))); $('#dias').innerHTML = DIAS.map((q, i) => opcao('dia', i, q === dia, `${q.i === 0 ? 'hoje' : q.i === 1 ? 'amanhã' : curto(q.d, { weekday: 'short' })}<b>${q.d.getDate()}</b>${curto(q.d, { month: 'short' })}`, !HORAS.some(h => cabe(h, q)))).join(''); }
function pintaHoras() { if (hora === null || !cabe(hora)) hora = HORAS.find(h => cabe(h)); $('#horas').innerHTML = HORAS.map(h => opcao('hora', h, h === hora, `${h}h`, !cabe(h))).join(''); }
function soma() {
  $('#valor').textContent = real(preco()); $('#pronto').textContent = `${longo(dia)}, das ${hora}h às ${fim()}`;
  const m = $('#modelo').value.trim(), p = $('#placa').value.trim();
  $('#ficha').innerHTML = `<b>${curto(dia.d, { weekday: 'long' })}, ${dia.d.getDate()} de ${curto(dia.d, { month: 'long' })}, ${hora}h</b><span>${TAM[tam][0]}, ${SERV[serv][0].toLowerCase()}. Pronto às ${fim()}.</span>${m || p ? `<span>${esc([m, p].filter(Boolean).join(', '))}</span>` : ''}`;
}
$('#tamanhos').innerHTML = TAM.map((t, i) => opcao('tam', i, i === tam, t[0])).join(''); $('#espera').innerHTML = ESPERA.map((t, i) => opcao('espera', i, i === espera, t)).join('');
$('#servicos').innerHTML = SERV.map((s, i) => opcao('serv', i, i === serv, `<b>${s[0]}</b><small>${s[1]}, ${dura(s[3])}</small><i>${real(preco(i))}</i>`)).join('');
pintaDias(); pintaHoras(); soma();
$('#form').addEventListener('change', e => {
  const n = e.target.name, v = +e.target.value;
  if (n === 'tam') { tam = v; SERV.forEach((_, i) => { $(`#servicos label:nth-child(${i + 1}) i`).textContent = real(preco(i)); }); }
  if (n === 'serv') { serv = v; const f = $('#foto'); f.style.opacity = 0; const i = new Image(); i.onload = () => { if (serv === v) { f.src = i.src; f.alt = SERV[v][5]; f.style.opacity = 1; } }; i.onerror = () => { f.style.opacity = 1; }; i.src = F(SERV[v][4]); const r = $('#dias').scrollLeft; pintaDias(); $('#dias').scrollLeft = r; pintaHoras(); }
  if (n === 'dia') { dia = DIAS[v]; pintaHoras(); } if (n === 'hora') hora = v; if (n === 'espera') espera = v; soma();
});
/* dados do cliente: máscara enquanto digita e aviso ao lado do campo */
const so = t => t.replace(/\D/g, '').slice(0, 11), CERTO = { nome: v => v.trim().length > 1, whats: v => so(v).length >= 10, modelo: v => v.trim().length > 1, placa: v => /^[A-Z]{3}\d[A-Z\d]\d{2}$/.test(v) };
const confere = (k, avisa) => { const c = $(`#${k}`), ok = CERTO[k](c.value); if (ok || avisa) { $(`#e-${k}`).hidden = ok; c.setAttribute('aria-invalid', !ok); } return ok; };
$('#whats').addEventListener('input', e => { const n = so(e.target.value), c = n.length > 10 ? 7 : 6; e.target.value = n.length < 3 ? n : `(${n.slice(0, 2)}) ${n.slice(2, c)}${n.length > c ? `-${n.slice(c)}` : ''}`; });
$('#placa').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z\d]/g, '').slice(0, 7); });
Object.keys(CERTO).forEach(k => { $(`#${k}`).addEventListener('input', () => { confere(k); soma(); }); $(`#${k}`).addEventListener('blur', e => { if (e.target.value) confere(k, true); }); });

$('#form').addEventListener('submit', e => {
  e.preventDefault(); const ruim = Object.keys(CERTO).filter(k => !confere(k, true)); if (ruim.length) return $(`#${ruim[0]}`).focus();
  const v = k => esc($(`#${k}`).value.trim()), minha = { h: hora }, linhas = [...dia.cheio.map(([h, q, c]) => ({ h, q, c })), minha].sort((a, b) => a.h - b.h), r = $('#recibo');
  r.innerHTML = `<div class="ok"><h2>Horário reservado</h2><p>${v('nome')}, esperamos você ${longo(dia)}, às ${hora}h.</p><p>${ESPERA[espera] === 'Volto depois' ? `Pode voltar às ${fim()} para buscar.` : `Fica pronto às ${fim()}.`} O valor é ${real(preco())}, pago na loja.</p><button class="botao" id="outra">Fazer outra reserva</button><p class="nota">É uma demonstração. Em um site de verdade, a reserva cairia na agenda da loja e você receberia o aviso no WhatsApp.</p></div>
  <div class="loja"><h3>O que a loja recebe</h3><p>${longo(dia)}</p><ol>${linhas.map(l => (l === minha ? `<li class="nova"><b>${hora}h</b><div><strong>${v('modelo')}</strong><em>${v('placa')}</em><dl>${[['Cliente', v('nome')], ['WhatsApp', v('whats')], ['Serviço', `${SERV[serv][0]}, ${TAM[tam][0].toLowerCase()}`], ['Entrega', `${fim()}, ${espera ? 'cliente espera na loja' : 'cliente volta depois'}`], ['Recado', v('recado')], ['Receber', real(preco())]].filter(x => x[1]).map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl></div></li>` : `<li><b>${l.h}h</b><div><strong>${l.c}</strong><small>${l.q}, por fora</small></div></li>`)).join('')}</ol></div>`;
  $('#agenda').classList.add('feito'); r.hidden = false; $('#agenda').scrollIntoView({ behavior: 'instant' }); r.focus({ preventScroll: true });
  $('#outra').onclick = () => { r.hidden = true; $('#agenda').classList.remove('feito'); $('#agenda').scrollIntoView({ behavior: 'instant' }); $('#nome').focus({ preventScroll: true }); };
});

import { BOLOS, TAMANHOS, HORARIOS, ESTADOS, achar, foto, real, esc, abre, primeiroDia, proximos, chave, deChave, diaLongo, ler, gravar, aoMudar, valor, tamPara } from './dados.js';

const tela = document.querySelector('#tela'), $ = s => tela.querySelector(s), calmo = document.documentElement.classList.contains('calmo');
const meu = () => ler().find(p => p.meu);
const maiusc = t => t[0].toUpperCase() + t.slice(1);

/* ---------- vitrine ---------- */
const festa = { n: 20, tipo: '' }; // o que a pessoa já contou vale na loja inteira
const TIPOS = [['', 'Todos', 'red-velvet'], ['chocolate', 'Chocolate', 'chocolate-da-casa'], ['fruta', 'Com frutas', 'framboesa-com-chantilly'], ['creme', 'Cremosos', 'cenoura-com-nozes']];
const ESCORRE = 'M0 0H1440V34C1428 34 1424 58 1410 58S1392 40 1376 40 1356 96 1338 96 1318 46 1300 46 1284 70 1268 70 1250 38 1228 38 1206 118 1186 118 1166 52 1148 52 1130 76 1114 76 1096 40 1072 40 1050 84 1030 84 1010 44 990 44 972 62 954 62 936 36 912 36 890 104 868 104 848 48 830 48 812 72 796 72 778 40 754 40 732 90 712 90 692 46 674 46 656 64 640 64 622 38 598 38 576 112 554 112 534 50 516 50 498 74 482 74 464 40 440 40 418 86 398 86 378 44 360 44 342 62 326 62 308 36 284 36 262 100 242 100 222 48 204 48 186 70 170 70 152 40 130 40 108 92 88 92 68 46 50 46 34 64 20 64 10 40 0 40Z';
const cartoes = () => { const t = tamPara(festa.n), l = BOLOS.filter(b => !festa.tipo || b.tipo.includes(festa.tipo)); return l.map((b, i) => `<li><a href="#/bolo/${b.id}"><img src="${foto(b, 900, 900)}" alt="" ${i > 3 ? 'loading="lazy"' : ''} data-foto="${b.id}"><span><b>${b.nome}</b>${TAMANHOS[t].peso}, ${real(b.precos[t])}</span></a></li>`).join(''); };
function vitrine() {
  document.title = 'Nena Bolos | Encomenda de bolos'; const d = proximos(1)[0], capa = achar('naked-de-morango');
  tela.innerHTML = `
  <section class="capa"><div class="diz"><h1>Bolo para <span><output id="quantos">${festa.n}</output> pessoas</span></h1>
      <input type="range" id="gente" min="5" max="40" value="${festa.n}" aria-label="Quantas pessoas vão comer bolo">
      <p id="conta" aria-live="polite"></p><a class="bt claro" href="#/" data-ir="bolos">Escolher o sabor</a><p class="prazo">A próxima retirada é ${diaLongo(chave(d))}.</p></div>
    <div class="prato"><img id="capa-img" src="${foto(capa, 1400)}" alt="Bolo com morangos frescos por cima"></div></section>
  <svg class="escorre" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="${ESCORRE}"/></svg>
  <section class="bolos" id="bolos"><div class="topo-b"><h2>Qual é o sabor?</h2><div class="tipos" role="group" aria-label="Tipo de bolo">${TIPOS.map(([k, n, id]) => `<button data-tipo="${k}" aria-pressed="${k === festa.tipo}"><img src="${foto(achar(id), 200, 200)}" alt="">${n}</button>`).join('')}</div></div><ul class="grade ${festa.tipo ? 'filtrada' : ''}" id="grade">${cartoes()}</ul></section>
  <section class="como" id="encomendar"><div><h2>Como encomendar</h2><dl>
    <div><dt>Peça até as 18h</dt><dd>Assim dá tempo de fazer o seu bolo para o dia seguinte. Aos domingos e feriados a gente fecha.</dd></div>
    <div><dt>Diga quantas pessoas vão</dt><dd>Contamos 100 gramas por pessoa e já sugerimos o tamanho.</dd></div>
    <div><dt>Retire no horário marcado</dt><dd>O bolo sai da geladeira pouco antes de você chegar. Leve em lugar plano, no chão do carro.</dd></div></dl></div><img src="${foto({ foto: '1670843840225-2ffcaf483c01' }, 1300)}" alt="Mãos alisando a cobertura de um bolo com a espátula" loading="lazy"></section>`;
  const conta = () => { const k = tamPara(festa.n), min = Math.min(...BOLOS.map(b => b.precos[k])); $('#quantos').textContent = festa.n; $('#conta').textContent = `${TAMANHOS[k].peso} dá conta. A partir de ${real(min)}.`; $('#gente').style.setProperty('--p', `${(festa.n - 5) / 35 * 100}%`); $('#capa-img').style.setProperty('--z', 1 + (festa.n - 5) / 35 * .22); };
  conta(); $('#gente').addEventListener('input', e => { const de = tamPara(festa.n); festa.n = +e.target.value; conta(); if (de !== tamPara(festa.n)) $('#grade').innerHTML = cartoes(); });
  $('.tipos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; festa.tipo = b.dataset.tipo; tela.querySelectorAll('.tipos button').forEach(q => q.setAttribute('aria-pressed', q === b)); const g = $('#grade'), troca = () => { g.classList.toggle('filtrada', !!festa.tipo); g.innerHTML = cartoes(); }; if (document.startViewTransition && !calmo && !document.hidden) document.startViewTransition(troca); else troca(); });
}

/* ---------- página do bolo ---------- */
function pagina(b) {
  document.title = `${b.nome} | Nena Bolos`; let dia = null, mes;
  const ini = proximos(1)[0]; mes = new Date(ini.getFullYear(), ini.getMonth(), 1);
  const lista = (n, t, l) => l ? `<fieldset class="fichas"><legend>${t}</legend><div>${l.map((x, i) => `<label><input type="radio" name="${n}" value="${x}" ${i ? '' : 'checked'}><span>${x}</span></label>`).join('')}</div></fieldset>` : '';
  const inicial = tamPara(festa.n);
  tela.innerHTML = `<a class="volta" href="#/" data-ir="bolos">Voltar aos bolos</a>
  <article class="bolo"><figure><img src="${foto(b, 1300)}" alt="${b.nome}" data-foto="${b.id}"><figcaption id="plaquinha" aria-hidden="true"></figcaption></figure>
  <div><h1>${b.nome}</h1><p class="desc">${b.desc}${b.aviso ? ` <b>${b.aviso}</b>` : ''}</p>
  <form novalidate>
    <fieldset class="tamanhos"><legend>Tamanho</legend><div>${TAMANHOS.map(t => `<label><input type="radio" name="tam" value="${t.id}" ${t.id === inicial ? 'checked' : ''}><span><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="${[20, 28, 38][t.id]}"/></svg><b>${t.peso}</b>${t.serve}<strong>${real(b.precos[t.id])}</strong></span></label>`).join('')}</div></fieldset>
    ${lista('massa', 'Massa', b.massas)}${lista('recheio', 'Recheio', b.recheios)}
    <div><label class="rotulo" for="texto">Escrever no bolo</label><input type="text" id="texto" name="texto" maxlength="24" autocomplete="off" placeholder="Parabéns, Clara"><p class="ajuda">Opcional, até 24 letras. Aparece na foto enquanto você escreve.</p></div>
    <fieldset><legend>Dia da retirada</legend><div id="cal"></div><p class="erro" id="erro-dia" hidden>Escolha o dia da retirada.</p></fieldset>
    <fieldset class="fichas"><legend>Horário</legend><div>${HORARIOS.map((h, i) => `<label><input type="radio" name="hora" value="${h}" ${i ? '' : 'checked'}><span>${h}</span></label>`).join('')}</div></fieldset>
    <div class="dupla"><div><label class="rotulo" for="quem">Quem vai retirar</label><input type="text" id="quem" name="quem" maxlength="40" autocomplete="name"><p class="erro" id="erro-quem" hidden>Escreva o nome.</p></div><div><label class="rotulo" for="fone">WhatsApp</label><input type="tel" id="fone" name="fone" inputmode="numeric" maxlength="15" autocomplete="tel-national" placeholder="(00) 00000-0000"><p class="erro" id="erro-fone" hidden>Coloque o número com o DDD.</p></div></div>
    <div class="fecha"><div><span id="resumo"></span><strong id="total"></strong></div><button class="bt" type="submit">Fazer a encomenda</button><p class="ajuda">Demonstração: nada é cobrado e o pedido fica só neste navegador.</p></div>
  </form></div></article>`;
  const f = $('form');
  const cal = () => {
    const limite = new Date(ini.getFullYear(), ini.getMonth() + 3, 1), ant = mes <= new Date(ini.getFullYear(), ini.getMonth(), 1), prox = new Date(mes.getFullYear(), mes.getMonth() + 1, 1) >= limite, vazio = mes.getDay(), n = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
    const seta = d => `<svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${d}"/></svg>`;
    $('#cal').innerHTML = `<div class="cal-topo"><button type="button" data-m="-1" aria-label="Mês anterior" ${ant ? 'disabled' : ''}>${seta('M10 2L2 10l8 8')}</button><b>${maiusc(mes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }))}</b><button type="button" data-m="1" aria-label="Próximo mês" ${prox ? 'disabled' : ''}>${seta('M2 2l8 8-8 8')}</button></div>
    <div class="cal">${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(d => `<small>${d}</small>`).join('')}${'<i></i>'.repeat(vazio)}${Array.from({ length: n }, (_, i) => { const d = new Date(mes.getFullYear(), mes.getMonth(), i + 1), c = chave(d); return `<button type="button" data-d="${c}" aria-label="${diaLongo(c)}" aria-pressed="${c === dia}" ${abre(d) ? '' : 'disabled'}>${i + 1}</button>`; }).join('')}</div>`;
  };
  const soma = () => { const t = +f.tam.value; $('#total').textContent = real(b.precos[t]); $('#resumo').textContent = `${TAMANHOS[t].peso}${dia ? `, ${deChave(dia).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}` : ''}`; };
  cal(); soma(); f.addEventListener('change', soma);
  const placa = $('#plaquinha'); f.texto.addEventListener('input', () => { const v = f.texto.value.trim(); if (v) placa.textContent = v; placa.classList.toggle('on', !!v); });
  const digitos = () => f.fone.value.replace(/\D/g, '').slice(0, 11);
  f.fone.addEventListener('input', () => { const n = digitos(), c = n.length > 10 ? 7 : 6; f.fone.value = n.length < 3 ? n : `(${n.slice(0, 2)}) ${n.slice(2, c)}${n.length > c ? `-${n.slice(c)}` : ''}`; if (n.length > 9) $('#erro-fone').hidden = true; }); f.quem.addEventListener('input', () => { if (f.quem.value.trim()) $('#erro-quem').hidden = true; });
  $('#cal').addEventListener('click', e => { const m = e.target.closest('[data-m]'), d = e.target.closest('[data-d]'); if (m) { mes = new Date(mes.getFullYear(), mes.getMonth() + +m.dataset.m, 1); cal(); ($(`[data-m="${m.dataset.m}"]:not(:disabled)`) || $('[data-m]:not(:disabled)'))?.focus(); } if (d) { dia = d.dataset.d; $('#erro-dia').hidden = true; cal(); soma(); $(`[data-d="${dia}"]`).focus(); } });
  f.addEventListener('submit', e => {
    e.preventDefault(); if (!dia) { $('#erro-dia').hidden = false; $('#cal').scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); return; }
    const semNome = f.quem.value.trim().length < 2, semFone = digitos().length < 10; $('#erro-quem').hidden = !semNome; $('#erro-fone').hidden = !semFone; if (semNome || semFone) { (semNome ? f.quem : f.fone).focus(); return; }
    const l = ler().filter(p => !p.meu); l.push({ n: Math.max(1045, ...l.map(p => p.n)) + 1, meu: true, visto: false, quem: f.quem.value.trim(), fone: f.fone.value, bolo: b.id, tam: +f.tam.value, massa: f.massa?.value, recheio: f.recheio?.value, texto: f.texto.value.trim(), dia, hora: f.hora.value, estado: 0 });
    gravar(l); location.hash = '#/pedido';
  });
}

/* ---------- acompanhamento ---------- */
function pedido() {
  const p = meu(); if (!p) { location.hash = '#/'; return; }
  document.title = `Pedido ${p.n} | Nena Bolos`; const b = achar(p.bolo);
  const t = [['Pedido recebido.', `Seu ${b.nome.toLowerCase()} está na agenda de ${diaLongo(p.dia)}.`], ['Seu bolo está sendo feito.', 'A cozinha já começou o preparo.'], ['Pode vir buscar.', `Seu bolo está pronto. A retirada é das ${p.hora}.`], ['Bom apetite!', 'O bolo foi retirado.']][p.estado];
  tela.innerHTML = `<section class="pedido"><div aria-live="polite"><h1>${t[0]}</h1><p class="sub">${t[1]}</p>
    <ol class="passos">${ESTADOS.map((s, i) => `<li class="${i <= p.estado ? 'ok' : ''} ${i === p.estado ? 'agora' : ''}">${s}</li>`).join('')}</ol>
    <div class="lado"><p>Agora veja como a confeitaria recebeu. Mude o andamento no painel e esta página se atualiza sozinha.</p><a class="bt" href="painel.html" target="painel-nena">Abrir o painel em outra aba</a></div></div>
    <aside class="recibo"><img src="${foto(b, 880, 660)}" alt="${b.nome}"><dl>${[['Pedido', p.n], ['Retira', p.quem && esc(p.quem)], ['Bolo', b.nome], ['Tamanho', TAMANHOS[p.tam].peso], ['Massa', p.massa], ['Recheio', p.recheio], ['Escrito', p.texto && esc(p.texto)], ['Retirada', `${deChave(p.dia).toLocaleDateString('pt-BR')}, ${p.hora}`], ['Total', real(valor(p))]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></aside></section>`;
}

/* ---------- navegação ---------- */
function pintar() {
  const [, r, id] = location.hash.split('/'), b = r === 'bolo' && achar(id);
  document.body.dataset.na = b ? 'bolo' : r === 'pedido' ? 'pedido' : 'vitrine'; if (b) pagina(b); else if (r === 'pedido') pedido(); else vitrine();
  document.querySelector('#nav-pedido').hidden = !meu();
}
let atual = location.hash, rolagem = 0, irPara = null;
addEventListener('hashchange', () => {
  const de = atual, para = location.hash; atual = para; const id = (para.match(/bolo\/(.+)/) || de.match(/bolo\/(.+)/) || [])[1], eraVitrine = !/bolo|pedido/.test(de), vaiVitrine = !/bolo|pedido/.test(para);
  const marca = () => { const i = id && tela.querySelector(`[data-foto="${id}"]`); if (i) i.style.viewTransitionName = 'foto'; };
  const troca = () => { pintar(); scrollTo({ top: vaiVitrine && !irPara && /bolo/.test(de) ? rolagem : 0, behavior: 'instant' }); if (irPara) document.getElementById(irPara)?.scrollIntoView({ behavior: 'instant' }); irPara = null; marca(); };
  if (eraVitrine) marca(); if (document.startViewTransition && !calmo && id && !document.hidden) document.startViewTransition(troca).finished.finally(() => tela.querySelectorAll('[data-foto]').forEach(i => { i.style.viewTransitionName = ''; })); else troca();
  tela.focus({ preventScroll: true });
});
addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (a.hash.startsWith('#/bolo')) rolagem = scrollY; if (a.dataset.ir) { const naVitrine = !/bolo|pedido/.test(location.hash); if (naVitrine) { e.preventDefault(); document.getElementById(a.dataset.ir).scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' }); } else if (!a.classList.contains('volta')) irPara = a.dataset.ir; } });
history.scrollRestoration = 'manual'; aoMudar(() => { if (/pedido/.test(location.hash)) pedido(); }); pintar();

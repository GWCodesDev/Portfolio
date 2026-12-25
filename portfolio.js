import { DURACAO, CORES, ESTILOS, desenhar, prepararLogo, guardarLogo, lerLogo } from './assets/vinheta.js';
import { SABORES, preco, reais, miniatura, adianta, criarPizza } from './assets/pizza.js';
import { criar as criarEspuma } from './assets/espuma.js';
import { criar, amostrar, espalhar, foto, lum, clarear, liso } from './assets/pontos.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement, calmo = raiz.classList.contains('calmo');
const espera = ms => new Promise(r => setTimeout(r, ms)), lim = x => Math.min(1, Math.max(0, x)), suave = x => x * x * (3 - 2 * x), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const guarda = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { /* sem armazenamento */ } return null; };
const vai = id => $(id).scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
let nome = guarda('gw-nome') || '', servico = 0, est, caixa, visto, movs, serie = [310, 480, 190, 640, 420, 760, 380, 540, 900, 610, 720, 480];

const WHATS = '69999047076'; // número com DDD, só dígitos, ex.: 69999999999. Vazio esconde o botão.

/* ---------- formas de cada parte da página ---------- */
const UN = id => `https://images.unsplash.com/photo-${id}?w=1400&q=72&auto=format`;
const FOTOS = { inicio: 'assets/img/gabriel_retrato_notebook.jpg', sobre: 'assets/img/gabriel_retrato_perfil.jpg', bolo: UN('1568827999250-3f6afff96e66') };
const imgs = {}, carrega = k => (imgs[k] ??= new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = FOTOS[k]; }));
const VERDES = { verde: [[.92, .98, .95], [.2, .83, .6]], azul: [[.92, .95, 1], [.35, .6, 1]], rosa: [[1, .93, .94], [1, .42, .55]], laranja: [[1, .96, .9], [1, .58, .25]], branco: [[1, 1, 1], [.72, .78, .75]] };
let tinta = 'verde';
const corTexto = () => { const [a, b] = VERDES[tinta], k = Math.random() < .3 ? 1 : 0, l = .7 + Math.random() * .3; return (k ? b : a).map(v => v * l); };
const largo = () => pt.W > 900, beira = () => Math.min(80, Math.max(20, pt.W * .05));
function escreve(x, W, H, txt, cx, cy, lw, lh) {
  const p = txt.trim().split(/\s+/), ls = p.length < 2 || (txt.length < 11 && largo()) ? [p.join(' ')] : quebra(p, largo() ? 2 : Math.min(3, p.length)); x.font = '800 semi-expanded 100px Archivo, Arial, sans-serif'; try { x.letterSpacing = '-4px'; } catch { /* antigo */ }
  const m = Math.max(...ls.map(l => x.measureText(l).width)), px = Math.min(lw / m * 100, lh / ls.length / .96); x.font = `800 semi-expanded ${px}px Archivo, Arial, sans-serif`; try { x.letterSpacing = `${-px * .04}px`; } catch { /* antigo */ } x.textAlign = 'center'; x.fillStyle = '#fff'; ls.forEach((l, i) => x.fillText(l, cx, cy + (i - (ls.length - 1) / 2) * px * .96 + px * .35));
}
function quebra(p, n) { let b = null; (function r(i, l) { if (l.length === n - 1) { const f = [...l, p.slice(i).join(' ')], m = Math.max(...f.map(s => s.length)); if (!b || m < b.m) b = { m, f }; return; } for (let j = i + 1; j < p.length; j++) r(j, [...l, p.slice(i, j).join(' ')]); })(0, []); return b.f; }
const texto = (t, cy = .46, alt = .5) => amostrar(pt.N, pt.W, pt.H, (x, W, H) => escreve(x, W, H, t, W / 2, H * cy, W * (largo() ? .84 : .9), H * alt), { cor: corTexto });
// caixa da foto: lado direito no computador, metade de cima no celular; as bordas se desfazem no escuro
const moldura = lado => (largo() ? (lado === 'e' ? [0, 0, pt.W * .6, pt.H] : [pt.W * .4, 0, pt.W * .6, pt.H]) : [0, 0, pt.W, pt.H * .56]);
const mascara = lado => (u, v) => (largo() ? (lado === 'e' ? 1 - liso(.38, .58, u) : liso(.4, .62, u)) * (1 - liso(.8, .97, v)) : 1 - liso(.38, .56, v));
async function daFoto(k, { lado, fx = .5, fy = .5, peso, g = .62, desenha } = {}) { const i = await carrega(k), b = moldura(lado), m = mascara(lado), p = peso || ((r, v, a) => Math.max(0, lum(r, v, a) - .03) ** .8); return amostrar(pt.N, pt.W, pt.H, x => (desenha ? desenha(x, i, ...b) : foto(x, i, ...b, fx, fy)), { peso: (r, v, a, s, t) => p(r, v, a) * m(s, t), cor: clarear(g) }); }
// "Sobre mim": ROSTO é a altura da cabeça na tela (computador, celular); menor deixa a foto mais longe. O fundo da foto se estende até as beiras
const ROSTO = [.46, .235];
function retrato(x, i, bx, by, bw, bh) {
  const L = largo(), cab = i.height * .345, k = Math.min(pt.H * ROSTO[L ? 0 : 1] / cab, bw / i.width * .85), w = i.width * k, h = i.height * k, X = bx + bw * (L ? .465 : .5) - w * .465, Y = Math.min(by, by + pt.H * (L ? .17 : .105) - i.height * .215 * k), dir = bx + bw - X - w, baixo = by + bh - Y - h;
  if (X > bx) x.drawImage(i, 0, 0, 6, i.height, bx, Y, X - bx + 1, h); if (dir > 0) x.drawImage(i, i.width - 6, 0, 6, i.height, X + w - 1, Y, dir + 1, h);
  x.drawImage(i, X, Y, w, h); if (baixo > 0) x.drawImage(i, 0, i.height - 6, i.width, 6, X, Y + h - 1, w, baixo + 1);
}
// a foto de verdade entra por cima dos pontos, no mesmo lugar, quando eles terminam de formar o rosto
const nitido = $('#nitido'); let temFoto = false;
async function revela() {
  const i = await carrega('sobre'), [bx, by, bw, bh] = moldura('e'), q = Math.min(devicePixelRatio || 1, 2), L = largo(), x = nitido.getContext('2d'); nitido.width = bw * q; nitido.height = bh * q; nitido.style.width = `${bw}px`; nitido.style.height = `${bh}px`; x.scale(q, q); retrato(x, i, bx, by, bw, bh);
  x.globalCompositeOperation = 'destination-in'; const corta = (g, ps) => { ps.forEach(([o, a]) => g.addColorStop(o, `rgba(0,0,0,${a})`)); x.fillStyle = g; x.fillRect(0, 0, bw, bh); };
  corta(x.createLinearGradient(0, 0, 0, bh), L ? [[0, 1], [.74, 1], [.97, 0]] : [[0, 1], [.66, 1], [.98, 0]]); if (L) corta(x.createLinearGradient(0, 0, bw, 0), [[0, 1], [.7, 1], [.97, 0]]);
  const r = pt.H * ROSTO[L ? 0 : 1] * (L ? 1.5 : 1.9); x.save(); x.translate(bw * (L ? .5 : .53), bh * (L ? .56 : .62)); x.scale(.86, 1.12); const g = x.createRadialGradient(0, 0, r * .5, 0, 0, r); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(-bw * 2, -bh * 2, bw * 4, bh * 4); x.restore(); temFoto = true; pede();
}
const topoH1 = () => $('h1').getBoundingClientRect().top - $('#inicio').getBoundingClientRect().top;
let topoUsado = 0; const relogio = (x, h) => { topoUsado = topoH1(); const L = largo(), px = L ? Math.min(pt.W * .148, pt.H * .3) : pt.W * .27; x.font = `800 semi-expanded ${px}px Archivo, Arial, sans-serif`; try { x.letterSpacing = `${-px * .06}px`; } catch { /* antigo */ } x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(h, beira() - px * .05, L ? Math.min(pt.H * .47, topoH1() - 34) : topoH1() - 16); };
const FORMAS = {
  async inicio(h = '22:47') {
    const i = await carrega('inicio'), L = largo(), hx = L ? pt.H * 1.02 : pt.H * .56, w = hx * i.width / i.height, n1 = Math.floor(pt.N * .3);
    const a = amostrar(n1, pt.W, pt.H, x => relogio(x, h), { cor: corTexto }), b = amostrar(pt.N - n1, pt.W, pt.H, x => x.drawImage(i, pt.W - w * (L ? 1 : .94), 0, w, hx), { peso: (r, g, z, u, v) => Math.max(0, lum(r, g, z) - .05) ** .62 * (L ? 1 - liso(.84, .98, v) : 1 - liso(.36, .52, v)), cor: clarear(.6) });
    const f = new Float32Array(pt.N * 5); let p = 0, q = 0; for (let k = 0; k < pt.N; k++) { const vemA = p < n1 && (q >= pt.N - n1 || a[p * 5 + 1] < b[q * 5 + 1]); f.set(vemA ? a.subarray(p * 5, ++p * 5) : b.subarray(q * 5, ++q * 5), k * 5); } return f;
  },
  sobre: () => daFoto('sobre', { lado: 'e', g: .74, peso: (r, g, b) => Math.max(0, lum(r, g, b) - .025) ** 1.1, desenha: retrato }),
  nexus: () => amostrar(pt.N, pt.W, pt.H, (x, W, H) => { const L = largo(), x0 = L ? W * .52 : beira(), x1 = W - beira(), y1 = L ? H * .43 : H * .31, alt = L ? H * .3 : H * .18, n = serie.length, l = (x1 - x0) / n; serie.forEach((v, i) => { x.fillStyle = i === n - 1 ? '#ffffff' : '#34d399'; const a = Math.max(6, v / 1050 * alt); x.fillRect(x0 + i * l, y1 - a, l * .72, a); }); }, { cor: (r, g, b) => { const l = .45 + Math.random() * .55; return [r * l, g * l, b * l]; } }),
  bolo: () => daFoto('bolo', { fx: .5, fy: .5, g: .8 }),
  poeira: () => espalhar(pt.N, pt.W, pt.H),
  final: () => { const s = $('#contato').getBoundingClientRect(), y = Math.min($('#chamada').getBoundingClientRect().top, $('#contato .lado').getBoundingClientRect().top) - s.top - (s.height < pt.H * 1.2 ? Math.max(0, s.height - pt.H) : 0), a = 78, alt = Math.max(pt.H * .1, y - 22 - a); return texto(raiz.dataset.modo === 'recrutador' ? 'GWCodes' : nome || 'SITE', (a + alt / 2) / pt.H, alt / pt.H * .94); },
  servico: () => amostrar(pt.N, pt.W, pt.H, (x, W, H) => {
    const L = largo(), s = L ? Math.min(W * .42, H * .74) : W * .7, X = L ? W - beira() - s : (W - s) / 2, Y = L ? H * .15 : H * .1, h = s * .72, B = (a, b, c, d, cor) => { x.fillStyle = cor; x.fillRect(X + a * s, Y + b * h, c * s, d * h); }, v = '#34d399', c = '#dfeee7', e = '#3f5f54', m = (a, b, cc, d, cor, t = .008) => { B(a, b, cc, t * 1.39, cor); B(a, b + d - t * 1.39, cc, t * 1.39, cor); B(a, b, t, d, cor); B(a + cc - t, b, t, d, cor); };
    m(0, 0, 1, 1, c, .012); B(0, .1, 1, .012, c);
    if (servico === 0) { B(.06, .2, .4, .09, c); B(.06, .32, .3, .09, c); B(.06, .47, .22, .08, v); m(.54, .2, .4, .36, e); B(.6, .34, .28, .22, e); B(.06, .7, .26, .2, e); B(.37, .7, .26, .2, e); B(.68, .7, .26, .2, e); }
    if (servico === 1) { m(.06, .2, .42, .68, c); B(.14, .32, .26, .44, e); B(.55, .22, .36, .08, c); B(.55, .35, .28, .035, e); B(.55, .41, .32, .035, e); B(.55, .52, .2, .11, c); B(.55, .72, .39, .16, v); }
    if (servico === 2) { B(0, .1, .2, .89, '#24382f'); for (let i = 0; i < 5; i++) B(.04, .2 + i * .12, .12, .04, i ? e : v); [.3, .45, .38, .6, .52, .75].forEach((a, i) => B(.27 + i * .11, .56 - a * .5, .07, a * .5, i === 5 ? v : c)); for (let i = 0; i < 4; i++) { B(.27, .64 + i * .085, .3, .035, e); B(.66, .64 + i * .085, .12, .035, e); B(.84, .64 + i * .085, .1, .035, v); } }
  }, { cor: (r, g, b) => { const l = .6 + Math.random() * .4; return [r * l, g * l, b * l]; } }),
};

/* ---------- tela de pontos ---------- */
let pt = null; try { pt = criar($('#luz'), { calmo }); } catch { /* sem WebGL */ } if (!pt) { raiz.classList.add('semgl'); pt = { N: 0, W: innerWidth, H: innerHeight, nulo: true }; }
const marcas = $$('[data-forma]').map(el => ({ el, f: el.dataset.forma, luz: +(el.dataset.luz || 1), tam: ['bolo', 'sobre'].includes(el.dataset.forma) ? 1.4 : 1 })), bufs = {}; const letra = Promise.all([document.fonts.load('800 semi-expanded 100px Archivo', 'Aã2').catch(() => {}), new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('DOMContentLoaded', r)))]), indo = new Set(); let alvoRefaz = ''; let vazio, extraA, extraB, meta = 0, dono = null, sujo = true;
const pede = () => { sujo = true; if (calmo) acorda(); };
async function monta(k, arg) { if (pt.nulo) return; try { await letra; const f = await FORMAS[k](arg); const nova = !bufs[k]; bufs[k] = pt.guardar(f, bufs[k]); pede(); if (nova && !calmo && !dono && estado()[1].f === k) { dono = 'refaz'; alvoRefaz = k; pt.par[2] = pt.par[3] = null; pt.liga(2, vazio); pt.liga(3, bufs[k]); pt.m = 0; pt.o = 1; await anima('m', 1, 700); if (dono === 'refaz') { pt.o = 0; dono = null; } } } catch { /* foto não carregou: ficam pontos soltos */ } }
function anima(chave, para, ms) { return new Promise(r => { const de = pt[chave], t0 = performance.now(); if (calmo) { pt[chave] = para; pede(); return r(); } const id = (anima[chave] = {}); (function q(n) { if (anima[chave] !== id) return r(); const x = lim((n - t0) / ms); pt[chave] = de + (para - de) * x; if (x < 1) requestAnimationFrame(q); else r(); })(t0); }); }
// com as animações desligadas, a tela só é pintada quando algo muda
let acordado = false; function acorda() { if (!acordado && !pt.nulo) { acordado = true; requestAnimationFrame(quadroP); } }
// troca o desenho de uma parte sem corte: sai do antigo e chega no novo
async function refaz(k) { if (pt.nulo || !bufs[k]) return; if (calmo || dono) return monta(k); const f = await FORMAS[k](); dono = 'refaz'; alvoRefaz = k; const velho = bufs[k]; pt.liga(2, velho); extraB = pt.guardar(f, extraB); pt.liga(3, extraB); pt.m = 0; pt.o = 1; await anima('m', 1, 700); if (dono !== 'refaz') { bufs[k] = pt.guardar(f, velho); return; } bufs[k] = pt.guardar(f, velho); pt.par[2] = null; pt.o = 0; pt.m = 1; dono = null; }
const fila = {}; async function troca(k) { if (fila[k]) { fila[k] = 2; return; } do { fila[k] = 1; try { await refaz(k); } catch { /* imagem não veio */ } } while (fila[k] === 2); fila[k] = 0; }
let ultima = null;
async function mostraTexto(t) { // o que a pessoa digita vira pontos na hora
  if (pt.nulo) return; const f = texto(t), era = dono === 'texto' && ultima; dono = 'texto'; if (era) { const a = extraA; extraA = extraB; extraB = a; } extraB = pt.guardar(f, extraB); pt.par[3] = null; pt.liga(3, extraB); if (extraA && era) { pt.par[2] = null; pt.liga(2, extraA); pt.m = 0; anima('m', 1, 420); } else { pt.par[2] = null; pt.liga(2, extraB); pt.m = 1; } ultima = t; if (pt.o < 1) anima('o', 1, 650); pede();
}
function soltaTexto() { if (dono !== 'texto') return; ultima = null; anima('o', 0, 800).then(() => { if (dono === 'texto' && !ultima) dono = null; }); }
// a troca é medida pela altura da primeira parte, não pela do desenho: no topo da página o começo fica sempre inteiro, com ou sem a barra do navegador
const inicio = $('#inicio'); function estado() { let i = 0; const H = Math.min(pt.H, inicio.offsetHeight || pt.H) - 3; /* 3 px de folga: a altura das partes pode ter fração de pixel */ marcas.forEach((m, j) => { if (m.el.offsetHeight && m.el.getBoundingClientRect().top < H) i = j; }); let a = i - 1; while (a >= 0 && !marcas[a].el.offsetHeight) a--; const k = a < 0 ? 1 : lim((H - marcas[i].el.getBoundingClientRect().top) / (H * .92)); return [marcas[Math.max(0, a)], marcas[i], k]; }
// parte mais alta que a tela: a forma escurece enquanto o texto passa por cima
const sobra = m => { const r = m.el.getBoundingClientRect(); return (r.height > pt.H * 1.2 && ['nexus', 'servico', 'final'].includes(m.f)) || (m.f === 'sobre' && !largo()) ? 1 - .84 * lim(-r.top / (pt.H * .22)) : 1; };
function quadroP(n) {
  if (!calmo) requestAnimationFrame(quadroP); else acordado = false; if (document.hidden || $('#app').open || $('#palco').open) return;
  const [a, b, k] = estado(); if (dono === 'refaz' && b.f !== alvoRefaz) { dono = null; pt.o = 0; } for (const q of [b, a]) if (!bufs[q.f] && !indo.has(q.f)) { indo.add(q.f); monta(q.f); } pt.liga(0, bufs[a.f] || vazio); pt.liga(1, bufs[b.f] || vazio); if (!pt.par[2]) pt.liga(2, vazio); if (!pt.par[3]) pt.liga(3, vazio); pt.k = calmo ? Math.round(k) : k; const alvoVe = temFoto && bufs.sobre ? suave((b.f === 'sobre' ? lim((k - .8) / .2) : a.f === 'sobre' ? 1 - lim(k / .22) : 0) * (largo() ? 1 : lim(1 + $('#sobre').getBoundingClientRect().top / (pt.H * .3)))) * (1 - pt.o) : 0, veAnt = nitido.ve || 0, ve = Math.abs(alvoVe - veAnt) < .004 ? alvoVe : veAnt + (alvoVe - veAnt) * .22; if (ve !== alvoVe) pede(); if (nitido.ve !== ve) { nitido.ve = ve; nitido.style.opacity = ve; nitido.style.visibility = ve ? 'visible' : 'hidden'; } const la = a.luz * sobra(a), l = la + (b.luz * sobra(b) - la) * k; pt.luz = l + (1 - l) * (dono === 'texto' ? pt.o : 0); pt.luz *= 1 - .85 * ve; if (calmo && a !== b) pt.luz *= suave(lim(Math.abs(k * 2 - 1) * 1.5)); const gr0 = a.tam + (b.tam - a.tam) * k, base = pt.tam; pt.tam = base * (gr0 + (1 - gr0) * pt.o); pt.pintar(n); pt.tam = base; pt.ajusta();
}
if (!pt.nulo) {
  vazio = pt.guardar(espalhar(pt.N, pt.W, pt.H)); revela().catch(() => {});
  if (calmo) { addEventListener('scroll', acorda, { passive: true }); pede(); } else requestAnimationFrame(quadroP);
  let parado; addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; pt.alvo = [e.clientX - pt.W / 2, e.clientY - pt.H / 2]; pt.toqueAlvo = calmo ? 0 : 1; clearTimeout(parado); parado = setTimeout(() => { pt.toqueAlvo = 0; }, 700); }, { passive: true }); document.addEventListener('pointerleave', () => { pt.toqueAlvo = 0; });
  addEventListener('pointerdown', e => { if (!calmo && !e.target.closest('dialog,.doca')) bate(e.clientX, e.clientY); });
  let tw, lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { if (innerWidth === lw && (innerHeight === lh || matchMedia('(pointer:coarse)').matches)) return; clearTimeout(tw); tw = setTimeout(async () => { lw = innerWidth; lh = innerHeight; pt.medir(); for (const k of [...new Set(marcas.map(m => m.f))]) await monta(k); revela().catch(() => {}); pede(); }, 250); });
  addEventListener('contextmenu', () => { pt.toqueAlvo = 0; });
  // no celular, o navegador pode abrir a página com uma altura e ajustar logo depois: parado no topo, confere se as horas ainda estão acima do título
  let tc; const confere = () => { clearTimeout(tc); tc = setTimeout(async () => {
    if (scrollY > 5 || !matchMedia('(pointer:coarse)').matches || innerWidth !== lw || !bufs.inicio) return; const H = pt.H; pt.medir();
    if (Math.abs(pt.H - H) > 2) { for (const k of new Set(['inicio', ...marcas.map(m => m.f)])) if (bufs[k]) await monta(k); revela().catch(() => {}); } else if (Math.abs(topoH1() - topoUsado) > 2) troca('inicio'); pede();
  }, 160); };
  new ResizeObserver(confere).observe(inicio); for (const e of ['resize', 'load', 'scroll']) addEventListener(e, confere, { passive: true });
}
function bate(x, y) { if (pt.nulo || calmo) return; pt.centro = [x - pt.W / 2, y - pt.H / 2]; pt.onda = .001; anima('onda', 1, 1300).then(() => { pt.onda = 0; }); }

/* ---------- abertura ---------- */
async function abertura() {
  if (pt.nulo || calmo) return; const vivo = () => dono === 'filme'; dono = 'filme'; ultima = null;
  const hora = h => amostrar(pt.N, pt.W, pt.H, (x, W, H) => { x.font = '800 semi-expanded 100px Archivo, Arial, sans-serif'; try { x.letterSpacing = '-6px'; } catch { /* antigo */ } const m = x.measureText(h).width, px = Math.min(W * .88 / m * 100, H * .62); x.font = `800 semi-expanded ${px}px Archivo, Arial, sans-serif`; try { x.letterSpacing = `${-px * .06}px`; } catch { /* antigo */ } x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(h, W / 2, H * (largo() ? .5 : .38)); }, { cor: corTexto });
  const a = hora('22:46'), b = hora('22:47'); raiz.classList.add('filme'); pt.par[2] = null; pt.liga(2, vazio); extraB = pt.guardar(a, extraB); pt.par[3] = null; pt.liga(3, extraB); pt.o = 1; pt.m = 0;
  await anima('m', 1, 1100); await espera(450); if (!vivo()) return;
  extraA = pt.guardar(a, extraA); pt.par[2] = null; pt.liga(2, extraA); extraB = pt.guardar(b, extraB); pt.par[3] = null; pt.liga(3, extraB); pt.m = 0; await anima('m', 1, 520); await espera(420); if (!vivo()) return;
  await anima('o', 0, 1300); if (vivo()) dono = null;
}
(async () => {
  if (pt.nulo) return; await letra; const estreia = !guarda('viu-abertura') && scrollY < 50 && !calmo; if (estreia) { guarda('viu-abertura', '1'); abertura(); }
  setTimeout(() => Object.keys(FOTOS).forEach(k => carrega(k).catch(() => {})), estreia ? 1200 : 0); if (estreia) await espera(3300); for (const k of new Set(marcas.map(m => m.f))) { if (!indo.has(k)) { indo.add(k); await monta(k); } await espera(40); }
})();

/* ---------- cliente ou recrutador ---------- */
function modo(m) { raiz.dataset.modo = m; guarda('gw-modo', m); $$('.modo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); veste(); }
$('.modo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; modo(b.dataset.m); if (bufs.final) monta('final'); if (bufs.inicio) troca('inicio'); bate(e.clientX, e.clientY); if (b.dataset.m === 'recrutador') diz(null, ['Gabriel William, fullstack. Engenharia de Software.', 'React, TypeScript, Node.js, Express, PHP, PostgreSQL, MongoDB.', 'Os textos agora mostram como cada projeto foi feito.'], '<a href="https://github.com/GWCodesDev">GitHub</a><a href="https://www.linkedin.com/in/gwcodes/">LinkedIn</a><button data-c="nexus">Começar pelo Nexus</button>'); else cala(); });
function veste() {
  const r = raiz.dataset.modo === 'recrutador'; $('#chamada').textContent = r ? 'Quer me ver no seu time?' : nome ? `Vamos colocar ${nome} no ar?` : 'Vamos colocar o seu negócio no ar?'; if ($('#recado').textContent) recado();
  $('#cmd').placeholder = r ? 'digite um comando' : innerWidth < 520 ? 'Nome do seu negócio' : 'Escreva o nome do seu negócio'; $('#mail').href = `mailto:gabrielgwcodes@gmail.com${nome && !r ? `?subject=${encodeURIComponent(`Site para ${nome}`)}` : ''}`;
}
modo(guarda('gw-modo') === 'recrutador' ? 'recrutador' : 'cliente');

/* ---------- vinheta em tela cheia ---------- */
const palco = $('#palco'), gr = $('#grande'), gx = gr.getContext('2d'), VERSOES = [['pontos', 'tinta'], ['cortes', 'tomate'], ['fatias', 'papel'], ['cortina', 'mata'], ['contorno', 'ceu'], ['rolo', 'gema'], ['cortina', 'tomate'], ['cortes', 'papel']]; let ver = -1, corre = 0;
function toca() {
  if (!palco.open) palco.showModal(); ver = (ver + 1) % VERSOES.length; const [estilo, cor] = VERSOES[ver], id = ++corre, op = { nome: nome || 'Sua marca', estilo, cor }; $('#barra').classList.add('espera'); palco.style.background = CORES[cor].a; $('#levar').href = `vinheta/?nome=${encodeURIComponent(op.nome)}&estilo=${estilo}&cor=${cor}`;
  const mede = () => { const k = Math.min(devicePixelRatio, 2); gr.width = innerWidth * k; gr.height = innerHeight * k; }; mede(); const t0 = performance.now();
  (function q(n) { if (id !== corre || !palco.open) return; if (gr.width !== Math.floor(innerWidth * Math.min(devicePixelRatio, 2))) mede(); const t = calmo ? DURACAO : (n - t0) / 1000; desenhar(gx, gr.width, gr.height, t, op); if (t > 2.9) $('#barra').classList.remove('espera'); if (t < DURACAO) requestAnimationFrame(q); })(t0);
}
$('#denovo').addEventListener('click', toca); $('#fechar').addEventListener('click', () => palco.close()); palco.addEventListener('close', () => { corre++; });

/* ---------- projeto aberto dentro do portfólio ---------- */
const app = $('#app'); function abre(url, t) { $('#app-t').textContent = t; $('#app-fora').href = url; app.classList.add('espera'); $('#app-q').src = url; $('#app-q').title = t; app.showModal(); }
document.addEventListener('click', e => { const b = e.target.closest('[data-abre]'); if (b) abre(b.dataset.abre, b.dataset.t); }); $('#app-x').addEventListener('click', () => app.close()); $('#app-q').addEventListener('load', () => app.classList.remove('espera')); app.addEventListener('close', () => { $('#app-q').src = 'about:blank'; });

/* ---------- terminal ---------- */
const saida = $('#saida'), cmd = $('#cmd'); let yFala = 0;
function diz(eco, linhas, botoes) { saida.innerHTML = `${eco ? `<p>gw&gt; ${esc(eco)}</p>` : ''}${[].concat(linhas).map(l => `<p>${esc(l)}</p>`).join('')}${botoes ? `<div class="bs">${botoes}</div>` : ''}`; saida.hidden = false; yFala = scrollY; }
function cala() { saida.hidden = true; }
const BOT = (...c) => c.map(k => `<button data-c="${k}">${k}</button>`).join('');
const vaiDiz = (id, t) => () => { vai(id); return t; };
const COMANDOS = {
  projetos: vaiDiz('#nexus', 'Nexus ERP, Nena Bolos, Meia Volta, Enxágue e Vinheta.'), nexus: vaiDiz('#nexus', 'Nexus ERP: clique em vender.'), bolos: vaiDiz('#confeitaria', 'Nena Bolos: loja e painel.'), lavagem: vaiDiz('#lavagem', 'Enxágue: passe o mouse na espuma.'), pizza: vaiDiz('#pizzaria', 'Meia Volta: monte a pizza meio a meio.'), sobre: vaiDiz('#sobre', 'Gabriel William, Engenharia de Software, Rondônia.'), contato: vaiDiz('#contato', null),
  skills: () => 'React, TypeScript, JavaScript, Node.js, Express, PHP, APIs, PostgreSQL, SQL, MongoDB e UI/UX.',
  cor: a => { const k = Object.keys(VERDES); tinta = VERDES[a] ? a : k[(k.indexOf(tinta) + 1) % k.length]; const s = VERDES[tinta][1]; raiz.style.setProperty('--sinal', `rgb(${s.map(v => Math.round(v * 255))})`); ['inicio', 'final'].forEach(f => (estado()[1].f === f ? troca(f) : monta(f))); return `Cor ${tinta}. Também tem ${k.filter(x => x !== tinta).join(', ')}.`; },
  explodir: () => { if (calmo) return 'Este comando precisa das animações ligadas. O botão fica no começo e no fim da página.'; if (pt.nulo) return 'Seu navegador está sem WebGL.'; dono = 'boom'; pt.par[2] = null; pt.liga(2, vazio); pt.par[3] = null; pt.liga(3, vazio); pt.m = 1; bate(pt.W / 2, pt.H / 2); anima('o', 1, 700).then(() => espera(700)).then(() => dono === 'boom' && anima('o', 0, 1300)).then(() => { if (dono === 'boom') dono = null; }); return 'Calma, eu monto de novo.'; },
  'raio-x': () => { const on = raiz.classList.toggle('raiox'); if (on) $$('section').forEach(s => { s.dataset.rx = `${s.id || 'ao-vivo'} ${s.offsetWidth}x${s.offsetHeight}`; }); return on ? 'Raio-x ligado. Role para ver como a página é montada.' : 'Raio-x desligado.'; },
  noite: () => { scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); setTimeout(abertura, 600); return 'Voltando para as 22:47.'; },
  vinheta: () => { toca(); return 'Vinheta tocando.'; }, sudo: () => 'Boa tentativa. Aqui quem manda é o cliente.', recrutador: () => { modo('recrutador'); return 'Agora os textos mostram como cada projeto foi feito.'; }, cliente: () => { modo('cliente'); return 'Modo cliente.'; }, limpar: () => null,
  ajuda: () => 'Digite ou toque em um comando. Qualquer outra palavra vira desenho na tela.',
};
const APELIDO = { help: 'ajuda', comandos: 'ajuda', projects: 'projetos', about: 'sobre', contact: 'contato', clear: 'limpar', raiox: 'raio-x', color: 'cor', lava: 'lavagem', nena: 'bolos', site: 'contato' };
function roda(txt, botao) {
  const t = txt.trim(); if (!t) return; const [p, ...r] = t.toLowerCase().split(/\s+/), c = Object.hasOwn(APELIDO, p) ? APELIDO[p] : p;
  if ((botao || raiz.dataset.modo === 'recrutador') && Object.hasOwn(COMANDOS, c) && (!r.length || c === 'cor' || c === 'sudo')) { soltaTexto(); const s = COMANDOS[c](r.join(' ')); if (s == null) return cala(); return diz(raiz.dataset.modo === 'recrutador' ? t : null, s, c === 'ajuda' ? BOT('projetos', 'skills', 'cor', 'explodir', 'raio-x', 'noite', 'vinheta', 'contato') : ''); }
  nome = t; guarda('gw-nome', nome); veste(); marca.value = nome; reinicia_v(); monta('final'); mostraTexto(nome); diz(null, `${nome} já está na tela. Imagina no site.`, '<button data-c="vinheta">Tocar a vinheta</button><button data-c="contato">Quero esse site</button><button data-c="limpar">Voltar</button>'); raiz.classList.add('digitando'); if (pt.nulo) toca();
}
let tecla; cmd.addEventListener('input', () => { const v = cmd.value.trim(); clearTimeout(tecla); cala(); raiz.classList.toggle('digitando', !!v); if (v) tecla = setTimeout(() => mostraTexto(v), 90); else soltaTexto(); });
const volta = () => { clearTimeout(tecla); raiz.classList.remove('digitando'); soltaTexto(); };
$('#linha').addEventListener('submit', e => { e.preventDefault(); clearTimeout(tecla); const v = cmd.value; cmd.value = ''; if (!v.trim()) return cmd.focus(); raiz.classList.remove('digitando'); roda(v); if (matchMedia('(pointer:coarse)').matches) cmd.blur(); });
$('#ajuda').addEventListener('click', () => (saida.hidden ? roda('ajuda', true) : cala()));
saida.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { volta(); roda(b.dataset.c, true); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !app.open && !palco.open) { cmd.value = ''; volta(); cala(); } if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); cmd.focus(); } });
addEventListener('scroll', () => { if (Math.abs(scrollY - yFala) > innerHeight * .5 && !saida.hidden && !saida.contains(document.activeElement)) { yFala = scrollY; if (ultima) volta(); cala(); } if (dono === 'filme' && scrollY > 80) { dono = null; anima('o', 0, 500); } }, { passive: true });

/* ---------- nexus ---------- */
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), BASE = [['Teclado sem fio', 189.9, 12], ['Mouse óptico', 79.9, 5], ['Monitor 24 polegadas', 849, 3], ['Cabo HDMI 2 m', 34.9, 20]];
function reinicia() { est = BASE.map(b => b[2]); caixa = visto = 1240; serie = [310, 480, 190, 640, 420, 760, 380, 540, 900, 610, 720, 480]; movs = [['Venda no balcão', 760], ['Recebimento de cliente', 480]]; pintaNexus(); }
function pintaNexus(novo) {
  if (!$('#prods').children.length) $('#prods').innerHTML = BASE.map((b, i) => `<li><div><b>${b[0]}</b><small>${brl(b[1])}</small></div><div class="est"><span></span><i></i></div><button data-i="${i}" aria-label="Vender ${b[0]}">Vender</button></li>`).join('');
  $$('#prods li').forEach((l, i) => { const e = l.querySelector('.est'), b = l.querySelector('button'); e.style.setProperty('--q', est[i] / BASE[i][2]); e.classList.toggle('pouco', est[i] <= 2); e.firstChild.textContent = `${est[i]} no estoque`; b.disabled = !est[i]; b.textContent = est[i] ? 'Vender' : 'Esgotado'; });
  $('#mov').innerHTML = movs.slice(0, 4).map(([n, v], i) => `<li class="${novo && !i ? 'novo' : ''}"><span>${n}</span><b>+ ${brl(v)}</b></li>`).join(''); conta();
}
function conta() { const de = visto, ate = caixa, t0 = performance.now(); if (calmo || de === ate) { visto = ate; $('#total').textContent = brl(ate); return; } (function q(n) { if (caixa !== ate) return; const k = suave(lim((n - t0) / 450)); visto = de + (ate - de) * k; $('#total').textContent = brl(visto); if (k < 1) requestAnimationFrame(q); })(t0); }
$('#prods').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const i = +b.dataset.i, [n, v] = BASE[i]; if (!est[i]) return; est[i]--; const lote = est;
  const fecha = () => { if (lote !== est) return; caixa = +(caixa + v).toFixed(2); movs.unshift([n, v]); serie = [...serie.slice(1), v + 160]; pintaNexus(true); troca('nexus'); }; pintaNexus();
  if (calmo) return fecha(); const a = b.getBoundingClientRect(), z = $('#total').getBoundingClientRect(), f = document.createElement('div'); f.className = 'voa'; f.textContent = brl(v); document.body.append(f);
  await f.animate([{ transform: `translate(${a.left + 10}px,${a.top}px)` }, { transform: `translate(${(a.left + z.left) / 2}px,${Math.min(a.top, z.top) - 40}px) rotate(-5deg)`, offset: .5 }, { transform: `translate(${z.left}px,${z.top + 10}px) scale(.9)` }], { duration: 620, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.catch(() => {}); f.remove(); fecha();
});
$('#repor').addEventListener('click', () => { reinicia(); troca('nexus'); }); reinicia();

/* ---------- loja e painel ao vivo ---------- */
const quadros = $$('.quadro'), ajusta = () => quadros.forEach(q => { const k = q.clientWidth / q.dataset.l; if (!k) return; q.style.height = `${q.dataset.a * k}px`; const f = q.querySelector('iframe'); if (f) f.style.transform = `scale(${k})`; });
new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting) || !$('#dupla').offsetWidth) return; o.disconnect(); quadros.forEach(q => { q.innerHTML = `<iframe src="${q.dataset.src}" title="${q.dataset.t}" width="${q.dataset.l}" height="${q.dataset.a}" inert></iframe><button><span>Clique para usar</span></button>`; q.querySelector('button').onclick = e => { const f = q.querySelector('iframe'); f.inert = false; e.currentTarget.remove(); f.focus(); }; }); ajusta(); }, { rootMargin: '700px' }).observe($('.ao-vivo'));
addEventListener('resize', ajusta); ajusta();

/* ---------- serviços ---------- */
const SERV = [
  ['Site da empresa', 'O que você faz, onde fica e um botão para chamar. Feito para o celular, que é de onde o cliente vem.', '<button class="botao vazio" data-abre="lavagem/" data-t="Enxágue">Ver um exemplo: lava-rápido</button>'],
  ['Página de vendas', 'Um objetivo só: a pessoa entende o que você vende, escolhe e pede.', '<button class="botao vazio" data-abre="confeitaria/" data-t="Nena Bolos">Ver um exemplo: confeitaria</button>'],
  ['Sistema sob medida', 'Quando a planilha não dá mais conta. Pedidos, estoque, clientes e caixa no mesmo lugar.', '<a class="botao vazio" href="#nexus">Ver um exemplo: Nexus</a>'],
];
$('#ops').innerHTML = SERV.map((s, i) => `<button role="tab" id="op${i}" aria-controls="resp">${s[0]}</button>`).join('');
function escolhe(i, foco) { const mudou = servico !== i; servico = i; $$('#ops button').forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; if (foco && i === j) b.focus(); }); $('#resp').setAttribute('aria-labelledby', `op${i}`); $('#resp').innerHTML = `<p>${SERV[i][1]}</p><div class="acoes"><a class="botao cheio" href="#contato">Quero um assim</a>${SERV[i][2]}</div>`; if (mudou) troca('servico'); }
$('#ops').addEventListener('click', e => { const i = $$('#ops button').indexOf(e.target); if (i >= 0) escolhe(i); });
$('#ops').addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); escolhe(($$('#ops button').indexOf(document.activeElement) + d + 3) % 3, true); } });
escolhe(0);

/* ---------- lava-rápido: a espuma ao vivo ---------- */
{
  const jan = $('#janela'), z = [0, 0, 0, 0], mede = () => { if (jan.classList.contains('limpo')) return; const a = jan.getBoundingClientRect(), b = $('#fala').getBoundingClientRect(); [(b.left - a.left - 14) / a.width, (b.top - a.top - 8) / a.height, (b.right - a.left) / a.width, (b.bottom - a.top + 8) / a.height].forEach((v, i) => { z[i] = v; }); };
  const limpou = () => { jan.classList.add('limpo'); $('#fala-t').textContent = 'Brilho de volta'; $('#enxagua').textContent = 'Sujar de novo'; }; let esp = null;
  new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); mede(); criarEspuma($('#espuma'), { calmo, zona: z, foco: [.5, .55], limpou }).then(e => { esp = e; jan.classList.add('tem'); }).catch(limpou); }, { rootMargin: '900px' }).observe(jan);
  new ResizeObserver(mede).observe(jan); $('.modo').addEventListener('click', () => requestAnimationFrame(mede));
  $('#enxagua').addEventListener('click', () => { if (!esp) return; if (jan.classList.contains('limpo')) { jan.classList.remove('limpo'); $('#fala-t').textContent = 'Passe a mão na espuma'; $('#enxagua').textContent = 'Enxaguar tudo'; esp.sujar(); } else esp.limpar(); });
}

/* ---------- sobre mim: números e trajetória ---------- */
// repositórios próprios e públicos, direto do GitHub; sem resposta, fica o número escrito no HTML
new IntersectionObserver(async (es, o) => {
  if (!es.some(e => e.isIntersecting)) return; o.disconnect(); const b = $('#repos'); let n = 0; try { n = +sessionStorage.getItem('gw-repos'); } catch { /* sem armazenamento */ }
  if (!n) try { const r = await fetch('https://api.github.com/search/repositories?q=user:GWCodesDev&per_page=1', { signal: AbortSignal.timeout(5000), referrerPolicy: 'no-referrer' }); if (r.ok) n = (await r.json()).total_count; sessionStorage.setItem('gw-repos', n); } catch { /* sem resposta */ }
  if (n > 0) { const fim = b.textContent === b.dataset.n; b.dataset.n = n; if (fim) b.textContent = n; }
}, { rootMargin: '900px' }).observe($('#nums'));
{
  const bs = $$('#fases button'), ps = [...$('#fase').children], fase = n => { bs.forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.classList.toggle('foi', i < n); }); ps.forEach((d, i) => { d.hidden = i !== n; }); $('#fases').style.setProperty('--ate', n / (bs.length - 1)); }; bs.forEach((b, i) => b.addEventListener('click', () => fase(i))); fase(3);
  if (!calmo) new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); const t0 = performance.now(), bn = $$('#nums b'); (function q(n) { const e = 1 - (1 - Math.min(1, Math.max(0, (n - t0) / 1300))) ** 4; bn.forEach(b => { b.textContent = Math.round(b.dataset.n * e); }); if (e < 1) requestAnimationFrame(q); })(t0); }, { threshold: .6 }).observe($('#nums'));
}

/* ---------- pizza meio a meio ---------- */
{
  const s = [0, 1], sec = $('#pizzaria'); let pz = null;
  const conta = () => { const n = i => SABORES[i].nome.toLowerCase(); $('#pz-nome').textContent = s[0] === s[1] ? `Inteira de ${n(s[0])}` : `Meia ${n(s[0])}, meia ${n(s[1])}`; $('#pz-preco').textContent = reais(preco(...s, 1)); $('#pz-abre').dataset.abre = `pizzaria/?s=${s.join('-')}`; $$('#pz-s button').forEach(b => b.setAttribute('aria-pressed', s[+b.dataset.h] === +b.dataset.n)); };
  $('#pz-s').innerHTML = ['Primeira metade', 'Segunda metade'].map((t, h) => `<div role="group" aria-label="${t}"><b>${t}</b><div>${SABORES.map((q, n) => `<button data-h="${h}" data-n="${n}" aria-label="${q.nome}" title="${q.nome}"><canvas width="144" height="144"></canvas></button>`).join('')}</div></div>`).join(''); conta();
  $('#pz-s').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const h = +b.dataset.h, n = +b.dataset.n; if (s[h] === n) return; s[h] = n; pz?.poe(h, n); conta(); });
  new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); pz = criarPizza($('#pizza'), { calmo, sabores: s }); $$('#pz-s canvas').forEach(c => miniatura(c, +c.parentElement.dataset.n).catch(() => {})); }, { rootMargin: '1600px' }).observe(sec);
  $('#pz-s').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b) adianta(+b.dataset.n); });
  new IntersectionObserver(es => raiz.classList.toggle('claro', es.some(e => e.isIntersecting)), { rootMargin: '-5% 0px -88% 0px' }).observe(sec); // cabeçalho escuro sobre o amarelo
}

/* ---------- vinheta ao vivo: nome ou logo ---------- */
const marca = $('#marca'), mini = $('#mini'), mx = mini.getContext('2d'), EXEMPLOS = ['GW Codes', 'Nena Bolos', 'Meia Volta', 'Enxágue']; let vv = 0, vt = 0, vVe = false, vRoda = false, vEspera, logo = null, vFixo = '', vMini = 0;
const nomeV = () => nome || EXEMPLOS[vv % EXEMPLOS.length], opV = () => { const [e, c] = VERSOES[vv]; return { nome: nomeV(), estilo: vFixo || e, cor: logo ? 'logo' : c, logo }; };
$('#estilos').innerHTML = Object.entries(ESTILOS).map(([k, n]) => `<button data-e="${k}"><canvas width="256" height="144" aria-hidden="true"></canvas>${n}</button>`).join(''); const minis = $$('#estilos canvas').map(c => [c.parentElement.dataset.e, c.getContext('2d')]);
const pintaMinis = t => minis.forEach(([e, c]) => desenhar(c, 256, 144, t, { ...opV(), estilo: e }));
function reinicia_v() { const { estilo, cor } = opV(); $('#fazer').href = `vinheta/?nome=${encodeURIComponent(nome || 'Sua marca')}&estilo=${estilo}&cor=${logo ? 'tinta' : cor}`; $$('#estilos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === estilo)); if (WHATS) $('#contratar').href = `https://wa.me/55${WHATS}?text=${encodeURIComponent(`Oi, Gabriel! Vi as animações no seu site e quero uma para ${nome ? `a marca ${nome}` : 'a minha marca'}. Gostei do estilo ${ESTILOS[estilo]}.`)}`; vt = performance.now(); if (calmo) { desenhaV(DURACAO); pintaMinis(DURACAO); } }
function desenhaV(t) { desenhar(mx, mini.width, mini.height, Math.min(t, DURACAO), opV()); }
function quadroV(n) { if (!vVe) { vRoda = false; return; } const t = (n - vt) / 1000; if (t > DURACAO + 1.2) { vv = (vv + 1) % VERSOES.length; reinicia_v(); } else if (t >= 0 && !app.open && !palco.open) { desenhaV(t); if (n - vMini > 60) { vMini = n; pintaMinis((n / 1000) % (DURACAO + .8)); } } requestAnimationFrame(quadroV); }
marca.value = nome; marca.addEventListener('input', () => { clearTimeout(vEspera); vEspera = setTimeout(() => { nome = marca.value.trim(); guarda('gw-nome', nome); veste(); reinicia_v(); monta('final'); }, 220); });
$('#estilos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { vFixo = b.dataset.e; reinicia_v(); } });
function usaLogo(l) { logo = l; guardarLogo(l); $('#sem-logo').hidden = !l; $('#logo-t').textContent = l ? 'Trocar a logo' : 'Colocar minha logo'; reinicia_v(); }
async function recebeLogo(f) { if (!f) return; const av = $('#logo-av'); if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(f.type) || f.size > 15e6) { av.textContent = 'Use uma imagem PNG, JPG, SVG ou WebP de até 15 MB.'; return; } const u = URL.createObjectURL(f); try { usaLogo(await prepararLogo(u)); av.textContent = 'Pronto. A logo fica só no seu aparelho.'; } catch { av.textContent = 'Não consegui ler essa imagem. Tente um PNG com fundo transparente.'; } URL.revokeObjectURL(u); }
$('#logo').addEventListener('change', e => { recebeLogo(e.target.files[0]); e.target.value = ''; }); $('#sem-logo').addEventListener('click', () => { $('#logo-av').textContent = ''; usaLogo(null); $('#logo').focus(); });
$('#vinheta').addEventListener('dragover', e => e.preventDefault()); $('#vinheta').addEventListener('drop', e => { e.preventDefault(); recebeLogo(e.dataTransfer.files[0]); });
letra.then(async () => { const l = await lerLogo(); if (l) usaLogo(l); else reinicia_v(); });
new IntersectionObserver(es => { vVe = es.some(e => e.isIntersecting); if (vVe && calmo) reinicia_v(); if (vVe && !calmo && !vRoda) { vRoda = true; vt = performance.now(); requestAnimationFrame(quadroV); } }, { threshold: .25 }).observe(mini);

/* ---------- menu, contato e rodapé ---------- */
const menu = $('#menu'), bMenu = $('#abre-menu'), fechaMenu = () => { menu.classList.remove('aberto'); bMenu.setAttribute('aria-expanded', 'false'); };
bMenu.addEventListener('click', () => bMenu.setAttribute('aria-expanded', menu.classList.toggle('aberto'))); menu.addEventListener('click', e => { if (e.target.closest('a,button')) fechaMenu(); });
document.addEventListener('click', e => { if (!e.target.closest('header')) fechaMenu(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechaMenu(); bMenu.focus(); } });
const junta = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0]), marcados = k => $$(`#pede [data-${k}][aria-pressed=true]`).map(b => b.dataset[k]);
function recado() { const o = marcados('o'), m = `Oi, Gabriel! Vi o seu site e ${o.length ? `preciso de ${junta(o)}` : 'quero conversar sobre um projeto'}.${nome ? ` Meu negócio se chama ${nome}.` : ''}${marcados('q').map(q => ` ${q}`).join('')}`; $('#recado').textContent = m; $('#zap').href = `https://wa.me/55${WHATS}?text=${encodeURIComponent(m)}`; }
$('#pede').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.getAttribute('aria-pressed') !== 'true'; if (b.dataset.q) $$('#pede [data-q]').forEach(q => q.setAttribute('aria-pressed', false)); b.setAttribute('aria-pressed', v); recado(); }); recado();
new IntersectionObserver(es => raiz.classList.toggle('no-fim', es.some(e => e.isIntersecting))).observe($('footer .criado'));

// Motor das vinhetas: cada quadro depende só do tempo, então dá para tocar, arrastar e gravar igual.
export const DURACAO = 4.4;
export const CORES = {
  tinta: { nome: 'Preto', a: '#0c0c0c', b: '#f4f2ee', c: '#e8402a' },
  papel: { nome: 'Branco', a: '#f4f2ee', b: '#111111', c: '#2f55d4' },
  tomate: { nome: 'Vermelho', a: '#d92f21', b: '#fff6ea', c: '#1b1110' },
  gema: { nome: 'Amarelo', a: '#f6bd27', b: '#1a1408', c: '#d5401f' },
  mata: { nome: 'Verde', a: '#0f4a35', b: '#f3ecd6', c: '#f08a5d' },
  ceu: { nome: 'Azul', a: '#2347c5', b: '#ffffff', c: '#ffd257' },
};
export const ESTILOS = { pontos: 'Pontos', cortes: 'Cortes', cortina: 'Cortina', fatias: 'Fatias', rolo: 'Rolo', contorno: 'Contorno' };

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), fase = (t, a, d) => lim((t - a) / d);
const sai = x => 1 - (1 - x) ** 4, expo = x => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)), meio = x => (x < .5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);

function fonte(x, px) { x.font = `800 semi-expanded ${px}px Archivo, Arial, sans-serif`; try { x.letterSpacing = `${-px * .035}px`; } catch { /* navegador antigo */ } }
function linhas(nome, retrato) {
  const p = nome.split(/\s+/); if (p.length === 1) return p; if (retrato) return p.length > 4 ? junta(p, 4) : p;
  return nome.length > 13 ? junta(p, nome.length > 30 ? 3 : 2) : [nome];
}
function junta(p, n) { let melhor = null; (function r(i, l) { if (l.length === n - 1) { const f = [...l, p.slice(i).join(' ')]; if (!f[n - 1]) return; const m = Math.max(...f.map(s => s.length)); if (!melhor || m < melhor.m) melhor = { m, f }; return; } for (let j = i + 1; j < p.length; j++) r(j, [...l, p.slice(i, j).join(' ')]); })(0, []); return melhor ? melhor.f : [p.join(' ')]; }

function bloco(x, w, h, nome) {
  const ls = linhas(nome, h > w); fonte(x, 100); const larg = Math.max(...ls.map(l => x.measureText(l).width));
  const px = Math.min((w * .84 / larg) * 100, (h * .62) / (ls.length * .94)); fonte(x, px); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  const passo = px * .94, topo = h / 2 - (passo * ls.length) / 2 + px * .8;
  return { px, passo, altura: passo * ls.length, itens: ls.map((l, i) => ({ txt: l, larg: x.measureText(l).width, x: (w - x.measureText(l).width) / 2, y: topo + i * passo })) };
}
const escreve = (x, b, dy = 0, jeito = 'fillText') => b.itens.forEach(l => x[jeito](l.txt, l.x, l.y + dy));
const fundo = (x, w, h, c) => { x.fillStyle = c; x.fillRect(0, 0, w, h); };

const DESENHO = {
  cortes(x, w, h, t, nome, c) {
    const b = bloco(x, w, h, nome), n = 8, d = .21, i = Math.floor(t / d);
    if (i < n) {
      const pares = [[c.a, c.b], [c.c, c.a], [c.b, c.a], [c.a, c.c]], [f, l] = pares[i % 4], letras = [...nome.replace(/\s/g, '')], k = (t - i * d) / d; fundo(x, w, h, f); x.fillStyle = l;
      x.save(); x.translate(w / 2, h / 2); x.scale(1 + k * .07, 1 + k * .07); x.textAlign = 'center';
      if (i % 2) { const px = Math.max(w, h) * (.9 + (i % 3) * .35); fonte(x, px); x.fillText(letras[(i * 3) % letras.length], ((i % 3) - 1) * w * .16, px * .36); }
      else { const p = nome.split(/\s+/), s = p[(i / 2) % p.length]; fonte(x, 100); const px = 100 * (w * 1.5 / x.measureText(s).width); fonte(x, Math.min(px, h * 1.3)); x.fillText(s, (i % 4 ? 1 : -1) * w * .12, Math.min(px, h * 1.3) * .36); }
      x.restore(); return;
    }
    const e = expo(fase(t, n * d, .8)); fundo(x, w, h, c.a); x.save(); x.translate(w / 2, h / 2); const s = 1.5 - .5 * e; x.scale(s, s); x.translate(-w / 2, -h / 2); x.fillStyle = c.b; bloco(x, w, h, nome); escreve(x, b); x.restore();
    const r = 1 - expo(fase(t, n * d, .55)); if (r > .002) { x.fillStyle = c.c; x.fillRect(0, 0, w, h * r * .5); x.fillRect(0, h - h * r * .5, w, h * r * .5); }
  },
  cortina(x, w, h, t, nome, c) {
    fundo(x, w, h, c.b);[[c.c, 0], [c.b, .13], [c.a, .26]].forEach(([cor, at]) => { x.fillStyle = cor; x.fillRect(0, h * (1 - meio(fase(t, at, .85))), w, h); });
    const b = bloco(x, w, h, nome); x.fillStyle = c.b; let n = 0;
    b.itens.forEach(l => { x.save(); x.beginPath(); x.rect(0, l.y - b.px * .98, w, b.px * 1.24); x.clip(); for (let i = 0, at = l.x; i < l.txt.length; i++) { const e = expo(fase(t, .8 + n++ * .035, .95)), at2 = l.x + x.measureText(l.txt.slice(0, i)).width; x.save(); x.translate(at2, l.y + (1 - e) * b.px * 1.3); x.rotate((1 - e) * .12); x.fillText(l.txt[i], 0, 0); x.restore(); at = at2; } x.restore(); });
  },
  rolo(x, w, h, t, nome, c) {
    fundo(x, w, h, c.a); const b = bloco(x, w, h, nome), p = b.altura + b.passo * .16, anda = (1 - sai(fase(t, 0, 2.3))) * p * 18, q = Math.ceil(h / p / 2) + 1, foge = meio(fase(t, 2.35, .75)); x.lineWidth = Math.max(1.5, b.px * .012); x.lineJoin = 'round';
    for (let i = -q; i <= q; i++) { const id = i - Math.floor(anda / p), y = i * p + (anda % p), centro = id === 0 && anda < p * .5; const fim = i === 0 && anda < p; if (fim) { x.fillStyle = c.b; escreve(x, b, y); } else { x.strokeStyle = (((id % 3) + 3) % 3) === 1 ? c.c : c.b; x.globalAlpha = 1 - foge; escreve(x, b, y + Math.sign(y) * foge * h * .4, 'strokeText'); x.globalAlpha = 1; } void centro; }
  },
  contorno(x, w, h, t, nome, c) {
    fundo(x, w, h, c.a); const b = bloco(x, w, h, nome), k = meio(fase(t, .05, 1.7)), L = b.px * 7; x.lineWidth = Math.max(2, b.px * .018); x.lineJoin = 'round'; x.strokeStyle = c.b; x.setLineDash(k < 1 ? [L * k, L] : []); if (k > 0) escreve(x, b, 0, 'strokeText'); x.setLineDash([]);
    const m = meio(fase(t, 1.55, .85)); if (m > 0) { const v = h * .35, f = -v + (w + v * 2) * m; x.save(); x.beginPath(); x.moveTo(-v, 0); x.lineTo(f + v, 0); x.lineTo(f, h); x.lineTo(-v, h); x.clip(); x.fillStyle = c.b; escreve(x, b); x.restore(); if (m < 1) { x.fillStyle = c.c; x.beginPath(); x.moveTo(f + v, 0); x.lineTo(f + v + w * .035, 0); x.lineTo(f + w * .035, h); x.lineTo(f, h); x.fill(); } }
  },
};

/* ---------- logo enviada pela pessoa: fica só no aparelho dela ---------- */
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const hex = c => c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), luz = ([r, g, b]) => (r * .3 + g * .59 + b * .11) / 255;
let serie = 0;
export async function prepararLogo(url) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('imagem')); i.src = url; });
  const iw = img.naturalWidth || 800, ih = img.naturalHeight || 800, k = Math.min(900 / Math.max(iw, ih), iw < 900 && /svg/.test(url.slice(0, 40)) ? 9 : 1.6), c = tela(iw * k, ih * k), x = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height; x.drawImage(img, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H), p = d.data, cantos = [0, W - 1, (H - 1) * W, H * W - 1].map(i => [p[i * 4], p[i * 4 + 1], p[i * 4 + 2], p[i * 4 + 3]]), dist = (i, q) => Math.abs(p[i] - q[0]) + Math.abs(p[i + 1] - q[1]) + Math.abs(p[i + 2] - q[2]);
  // fundo liso (como um JPG branco): apaga a partir das bordas, sem tocar no que está dentro do desenho
  if (cantos.every(q => q[3] > 240 && dist(0, q) < 40)) {
    const f = cantos[0], visto = new Uint8Array(W * H), pilha = []; for (let i = 0; i < W; i++) pilha.push(i, (H - 1) * W + i); for (let i = 0; i < H; i++) pilha.push(i * W, i * W + W - 1);
    while (pilha.length) { const n = pilha.pop(); if (visto[n]) continue; visto[n] = 1; const q = dist(n * 4, f); if (q > 150) continue; p[n * 4 + 3] = q < 60 ? 0 : (q - 60) / 90 * 255; if (q < 110) { const u = n % W; if (u) pilha.push(n - 1); if (u < W - 1) pilha.push(n + 1); if (n >= W) pilha.push(n - W); if (n < W * (H - 1)) pilha.push(n + W); } }
    x.putImageData(d, 0, 0);
  }
  let a = W, b = H, e = -1, g = -1, soma = [0, 0, 0], n = 0; const potes = {};
  for (let i = 0; i < W * H; i++) { const o = i * 4; if (p[o + 3] < 60) continue; const u = i % W, t = (i - u) / W; if (u < a) a = u; if (u > e) e = u; if (t < b) b = t; if (t > g) g = t; const q = [p[o], p[o + 1], p[o + 2]]; soma = soma.map((s, j) => s + q[j]); n++; const viva = Math.max(...q) - Math.min(...q); if (viva > 50) { const z = q.map(s => s >> 5).join(); (potes[z] ??= [0, 0, 0, 0]).forEach((_, j, l) => { l[j] += j < 3 ? q[j] : 1; }); } }
  if (n < 80) throw Error('vazia');
  const corte = tela(e - a + 1, g - b + 1); corte.getContext('2d').drawImage(c, a, b, corte.width, corte.height, 0, 0, corte.width, corte.height);
  const media = soma.map(s => s / n), forte = Object.values(potes).sort((q, r) => r[3] - q[3])[0], viva = forte && forte[3] > n * .02 ? forte.slice(0, 3).map(s => s / forte[3]) : null, claro = luz(media) > .55;
  return { id: ++serie, c: corte, w: corte.width, h: corte.height, media, cores: { nome: 'Cores da logo', a: claro ? '#0d0d0f' : '#ffffff', b: claro ? '#ffffff' : '#0d0d0f', c: viva ? `#${hex(viva)}` : claro ? '#8d8d95' : '#0d0d0f' } };
}
export const guardarLogo = l => { try { if (l) sessionStorage.setItem('gw-logo', l.c.toDataURL('image/png')); else sessionStorage.removeItem('gw-logo'); } catch { /* grande demais: vale só nesta página */ } };
export const lerLogo = async () => { try { const u = sessionStorage.getItem('gw-logo'); return u?.startsWith('data:image/png') ? await prepararLogo(u) : null; } catch { return null; } };

const memo = new Map(), lembra = (k, f) => { if (memo.has(k)) { const v = memo.get(k); memo.delete(k); memo.set(k, v); return v; } const v = f(); memo.set(k, v); if (memo.size > 26) memo.delete(memo.keys().next().value); return v; };
const tinge = (l, cor) => lembra(`t${l.id}${cor}`, () => { const c = tela(l.w, l.h), x = c.getContext('2d'); x.drawImage(l.c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, l.w, l.h); return c; });
// se a logo some no fundo escolhido, ela entra em uma cor só
const naCor = (l, c) => (Math.abs(luz(l.media) - luz(rgb(c.a))) < .22 ? tinge(l, c.b) : l.c);
const caixa = (w, h, l) => { const k = Math.min(w * (h > w ? .74 : .6) / l.w, h * .56 / l.h); return { w: l.w * k, h: l.h * k, x: (w - l.w * k) / 2, y: (h - l.h * k) / 2 }; };
const linha = (l, cor) => lembra(`l${l.id}${cor}`, () => { const m = Math.ceil(Math.max(l.w, l.h) * .008) + 1, c = tela(l.w + m * 2, l.h + m * 2), x = c.getContext('2d'), s = tinge(l, cor); for (let i = 0; i < 16; i++) x.drawImage(s, m + Math.cos(i / 8 * Math.PI) * m, m + Math.sin(i / 8 * Math.PI) * m); x.globalCompositeOperation = 'destination-out'; x.drawImage(s, m, m); c.m = m; return c; });

const LOGO = {
  cortes(x, w, h, t, l, c) {
    const b = caixa(w, h, l), n = 8, d = .21, i = Math.floor(t / d);
    if (i < n) { const [f, q] = [[c.a, c.b], [c.c, c.a], [c.b, c.a], [c.a, c.c]][i % 4], k = (t - i * d) / d, z = (i % 2 ? 3.4 : 2) * (1 + k * .07) * Math.min(w / b.w, h / b.h) * .7; fundo(x, w, h, f); x.drawImage(tinge(l, q === f ? c.b : q), w / 2 - b.w * z / 2 + ((i % 3) - 1) * w * .2, h / 2 - b.h * z / 2 + ((i % 4) - 1.5) * h * .12, b.w * z, b.h * z); return; }
    const s = 1.5 - .5 * expo(fase(t, n * d, .8)), r = 1 - expo(fase(t, n * d, .55)); fundo(x, w, h, c.a); x.drawImage(naCor(l, c), w / 2 - b.w * s / 2, h / 2 - b.h * s / 2, b.w * s, b.h * s); if (r > .002) { x.fillStyle = c.c; x.fillRect(0, 0, w, h * r * .5); x.fillRect(0, h - h * r * .5, w, h * r * .5); }
  },
  cortina(x, w, h, t, l, c) {
    fundo(x, w, h, c.b);[[c.c, 0], [c.b, .13], [c.a, .26]].forEach(([cor, at]) => { x.fillStyle = cor; x.fillRect(0, h * (1 - meio(fase(t, at, .85))), w, h); });
    const b = caixa(w, h, l), img = naCor(l, c), n = 9; x.save(); x.beginPath(); x.rect(0, b.y, w, b.h); x.clip(); for (let i = 0; i < n; i++) { const e = expo(fase(t, .8 + i * .05, .95)); x.drawImage(img, img.width * i / n, 0, img.width / n, img.height, b.x + b.w * i / n, b.y + (1 - e) * b.h * 1.05, b.w / n + .6, b.h); } x.restore();
  },
  rolo(x, w, h, t, l, c) {
    fundo(x, w, h, c.a); const b = caixa(w, h, l), p = b.h * 1.22, anda = (1 - sai(fase(t, 0, 2.3))) * p * 18, q = Math.ceil(h / p / 2) + 1, foge = meio(fase(t, 2.35, .75));
    for (let i = -q; i <= q; i++) { const id = i - Math.floor(anda / p), y = i * p + (anda % p); if (i === 0 && anda < p) x.drawImage(naCor(l, c), b.x, b.y + y, b.w, b.h); else { x.globalAlpha = (1 - foge) * .9; x.drawImage(tinge(l, ((id % 3) + 3) % 3 === 1 ? c.c : c.b), b.x, b.y + y + Math.sign(y) * foge * h * .4, b.w, b.h); x.globalAlpha = 1; } }
  },
  contorno(x, w, h, t, l, c) {
    fundo(x, w, h, c.a); const b = caixa(w, h, l), g = linha(l, c.b), e = b.w / l.w, k = meio(fase(t, .05, 1.7)), m = meio(fase(t, 1.55, .85)), R = Math.hypot(w, h);
    if (k > 0 && m < 1) { x.save(); x.beginPath(); x.moveTo(w / 2, h / 2); x.arc(w / 2, h / 2, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); x.closePath(); x.clip(); x.drawImage(g, b.x - g.m * e, b.y - g.m * e, g.width * e, g.height * e); x.restore(); }
    if (m > 0) { const v = h * .35, f = -v + (w + v * 2) * m; x.save(); x.beginPath(); x.moveTo(-v, 0); x.lineTo(f + v, 0); x.lineTo(f, h); x.lineTo(-v, h); x.clip(); fundo(x, w, h, c.a); x.drawImage(naCor(l, c), b.x, b.y, b.w, b.h); x.restore(); if (m < 1) { x.fillStyle = c.c; x.beginPath(); x.moveTo(f + v, 0); x.lineTo(f + v + w * .035, 0); x.lineTo(f + w * .035, h); x.lineTo(f, h); x.fill(); } }
  },
};

/* a arte pronta em um quadro transparente: serve para texto e para logo */
const arte = (w, h, nome, l, c) => lembra(`a${w}x${h}${l ? l.id : nome}${c.a}${c.b}`, () => { const q = tela(w, h), x = q.getContext('2d'); if (l) { const b = caixa(w, h, l); x.drawImage(naCor(l, c), b.x, b.y, b.w, b.h); } else { const b = bloco(x, w, h, nome); x.fillStyle = c.b; escreve(x, b); } return q; });
const acaso = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const graos = (w, h, nome, l, c) => lembra(`g${w}x${h}${l ? l.id : nome}${c.a}${c.b}`, () => {
  const lw = w < 400 ? 110 : 300, lh = Math.round(lw * h / w), q = tela(lw, lh), x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(arte(w, h, nome, l, c), 0, 0, lw, lh); const p = x.getImageData(0, 0, lw, lh).data, s = [], k = w / lw;
  for (let i = 0; i < lw * lh; i++) if (p[i * 4 + 3] > 110) { const u = i % lw, a = acaso(i), b = acaso(i + 9999), an = a * 6.283, r = (.25 + b) * Math.max(w, h) * .62; s.push([u * k, (i - u) / lw * k, w / 2 + Math.cos(an) * r, h / 2 + Math.sin(an) * r, u / lw * .55 + b * .35, `rgb(${p[i * 4]},${p[i * 4 + 1]},${p[i * 4 + 2]})`, acaso(i + 77)]); }
  const max = w < 400 ? 1500 : 11000; if (s.length > max) { const f = s.length / max; const r = []; for (let i = 0; i < max; i++) r.push(s[Math.floor(i * f)]); r.k = k * Math.sqrt(f); return r; } s.k = k; return s;
});
const LIVRE = {
  pontos(x, w, h, t, nome, l, c) {
    fundo(x, w, h, c.a); const g = graos(w, h, nome, l, c), fica = meio(fase(t, 2.1, .5));
    if (fica < 1) { const base = g.k * 1.08; let ult = ''; for (const [X, Y, sx, sy, at, cor, z] of g) { const e = meio(fase(t, at, 1.35)), gira = (1 - e) * (1.5 + z), dx = sx - w / 2, dy = sy - h / 2, ox = w / 2 + dx * Math.cos(gira) - dy * Math.sin(gira), oy = h / 2 + dx * Math.sin(gira) + dy * Math.cos(gira), q = base * (e < 1 ? .55 + e * .45 : 1), tom = z > .82 && e < .9 ? c.c : cor; if (tom !== ult) { x.fillStyle = tom; ult = tom; } x.fillRect(ox + (X - ox) * e, oy + (Y - oy) * e, q, q); } }
    if (fica > 0) { x.globalAlpha = fica; x.drawImage(arte(w, h, nome, l, c), 0, 0); x.globalAlpha = 1; }
    const b = fase(t, 2.5, .9); if (b > 0 && b < 1) { const f = tela(w, h), y = f.getContext('2d'); y.drawImage(arte(w, h, nome, l, c), 0, 0); y.globalCompositeOperation = 'source-in'; const u = -w * .3 + w * 1.6 * meio(b), gr = y.createLinearGradient(u - w * .12, 0, u + w * .12, h * .25); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, c.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); y.fillStyle = gr; y.fillRect(0, 0, w, h); x.drawImage(f, 0, 0); }
  },
  fatias(x, w, h, t, nome, l, c) {
    fundo(x, w, h, c.a); const a = arte(w, h, nome, l, c), n = 18, f = h / n;
    for (let i = 0; i < n; i++) { const e = expo(fase(t, .15 + acaso(i + 3) * .7, 1.1)), lado = i % 2 ? 1 : -1; if (e <= 0) continue; const ec = expo(fase(t, .05 + acaso(i + 3) * .7, .8)); if (ec < .995) { x.fillStyle = i % 3 ? c.c : c.b; const y = i * f, larg = w * (1 - ec); x.fillRect(lado > 0 ? w - larg : 0, y, larg, f + .7); } x.drawImage(a, 0, i * f, w, f, lado * (1 - e) * w * 1.05, i * f, w, f + .5); }
    const g = t - 2.15; if (g > 0 && g < .26) { const s = Math.floor(g / .065); fundo(x, w, h, s % 2 ? c.c : c.a); for (let i = 0; i < n; i++) x.drawImage(a, 0, i * f, w, f, (acaso(i + s * 31) - .5) * w * .09, i * f, w, f + .5); }
  },
};

export function desenhar(ctx, w, h, t, { nome, estilo, cor, logo }) {
  const c = cor === 'logo' ? logo?.cores || CORES.tinta : CORES[cor], n = (nome || '').trim() || 'Sua marca', q = lim(t, 0, DURACAO);
  ctx.save(); ctx.globalAlpha = 1; if (LIVRE[estilo]) LIVRE[estilo](ctx, w, h, q, n, logo, c); else if (logo) LOGO[estilo](ctx, w, h, q, logo, c); else DESENHO[estilo](ctx, w, h, q, n, c); ctx.restore();
}
document.fonts?.addEventListener?.('loadingdone', () => memo.clear());

/* trilha curta feita por síntese, sincronizada com cada estilo */
export async function trilha(estilo) {
  const sr = 44100, o = new OfflineAudioContext(2, sr * DURACAO, sr), saida = o.createDynamicsCompressor(); saida.connect(o.destination);
  const ruido = o.createBuffer(1, sr, sr), r = ruido.getChannelData(0); for (let i = 0; i < sr; i++) r[i] = Math.random() * 2 - 1;
  const grave = (t, f = 120, v = .9, d = .7) => { const s = o.createOscillator(), g = o.createGain(); s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(34, t + d * .6); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(g).connect(saida); s.start(t); s.stop(t + d); };
  const sopro = (t, d, de, ate, v = .3) => { const s = o.createBufferSource(), f = o.createBiquadFilter(), g = o.createGain(); s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + d); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(saida); s.start(t); s.stop(t + d); };
  const clique = (t, v = .3) => { const s = o.createBufferSource(), f = o.createBiquadFilter(), g = o.createGain(); s.buffer = ruido; f.type = 'highpass'; f.frequency.value = 2200; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f).connect(g).connect(saida); s.start(t); s.stop(t + .06); };
  const acorde = (t, notas, v = .09) => notas.forEach(n => { const s = o.createOscillator(), g = o.createGain(), f = o.createBiquadFilter(); s.type = 'triangle'; s.frequency.value = n; f.type = 'lowpass'; f.frequency.value = 1500; g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + 2); s.connect(f).connect(g).connect(saida); s.start(t); s.stop(t + 2.05); });
  if (estilo === 'cortes') { for (let i = 0; i < 8; i++) { grave(i * .21, i % 2 ? 150 : 95, .55, .18); clique(i * .21, .35); } grave(1.68, 140, 1, 1.1); acorde(1.7, [146.8, 220, 293.7]); }
  if (estilo === 'cortina') { sopro(0, 1, 300, 3000, .35); grave(.95, 90, .7, .9); acorde(1, [196, 246.9, 293.7, 392], .07); }
  if (estilo === 'rolo') { for (let k = 17; k > 0; k--) clique(2.3 * (1 - (k / 18) ** .25), .32); grave(2.2, 130, .9, .9); acorde(2.25, [174.6, 220, 261.6]); }
  if (estilo === 'contorno') { sopro(.05, 1.6, 900, 2600, .1); sopro(1.5, .8, 400, 5000, .35); grave(2.1, 100, .7, .9); acorde(2.15, [164.8, 246.9, 329.6]); }
  if (estilo === 'pontos') { sopro(0, 1.9, 250, 4200, .22); for (let i = 0; i < 26; i++) clique(.2 + i * .062, .05 + i * .004); grave(2.1, 110, .8, 1); acorde(2.12, [220, 277.2, 329.6, 440], .07); }
  if (estilo === 'fatias') { for (let i = 0; i < 12; i++) clique(.15 + i * .07, .28); sopro(.1, 1, 600, 3500, .2); for (let i = 0; i < 4; i++) clique(2.15 + i * .065, .5); grave(2.42, 125, 1, 1); acorde(2.44, [130.8, 196, 261.6], .1); }
  return o.startRendering();
}

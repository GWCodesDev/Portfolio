// Pizza meio a meio montada com fotos reais: cada metade é recortada de uma foto vista de cima.
// c = centro x, centro y e raio da pizza dentro da foto, em fração da largura.
export const SABORES = [
  { id: 'cogumelo', nome: 'Cogumelo', tem: 'Cogumelo fresco, milho e ervilha', preco: 60, foto: '1635832801146-102d3bb7f88e', c: [.498, .411, .254] },
  { id: 'margherita', nome: 'Margherita', tem: 'Tomate, muçarela fresca e manjericão', preco: 56, foto: '1627626775846-122b778965ae', c: [.553, .775, .335] },
  { id: 'queijos', nome: 'Quatro queijos', tem: 'Muçarela, provolone, parmesão e gorgonzola', preco: 64, foto: '1732223229355-95a1433404bf', c: [.498, .733, .345] },
  { id: 'horta', nome: 'Da horta', tem: 'Pimentão, milho, azeitona e cebola', preco: 54, foto: '1552539618-7eec9b4d1796', c: [.49, .5, .372] },
  { id: 'frango', nome: 'Frango com cebola', tem: 'Frango, cebola e pimentão', preco: 60, foto: '1734769484424-36b99dd84818', c: [.492, .315, .25] },
  { id: 'rucula', nome: 'Rúcula', tem: 'Rúcula, muçarela e molho escuro', preco: 62, foto: '1662805525084-79fd48e09e0b', c: [.41, .35, .27] },
];
export const TAMANHOS = [['Média', 6, .8], ['Grande', 8, 1], ['Gigante', 12, 1.35]];
export const preco = (a, b, tam) => Math.round(Math.max(SABORES[a].preco, SABORES[b].preco) * TAMANHOS[tam][2]);
export const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

const D = 900, discos = {}, url = (s, w) => `https://images.unsplash.com/photo-${s.foto}?w=${Math.round(w)}&q=78&auto=format`;
// recorta a pizza da foto em um disco de 900 px
const disco = n => (discos[n] ??= new Promise((ok, no) => {
  const s = SABORES[n], i = new Image(); i.crossOrigin = 'anonymous'; i.onerror = () => { delete discos[n]; no(); }; i.src = url(s, Math.min(1700, D / 2 / s.c[2]));
  i.onload = () => { const c = document.createElement('canvas'), x = c.getContext('2d'), [cx, cy, r] = s.c.map(v => v * i.width); c.width = c.height = D; x.beginPath(); x.arc(D / 2, D / 2, D / 2 - 1, 0, 7); x.clip(); x.drawImage(i, cx - r, cy - r, r * 2, r * 2, 0, 0, D, D); ok(c); };
}));
export const miniatura = (tela, n) => new Promise((ok, no) => { const s = SABORES[n], i = new Image(); i.onerror = no; i.onload = () => { const [cx, cy, r] = s.c.map(v => v * i.width), x = tela.getContext('2d'); tela.width = tela.height = 144; x.beginPath(); x.arc(72, 72, 72, 0, 7); x.clip(); x.drawImage(i, cx - r, cy - r, r * 2, r * 2, 0, 0, 144, 144); ok(); }; i.src = url(s, 72 / s.c[2]); });
export const adianta = n => disco(n).catch(() => {}); // busca a foto antes do clique

export function criarPizza(tela, { calmo, sabores = [0, 1], fatias = 8 } = {}) {
  const x = tela.getContext('2d'), sai = k => 1 - (1 - k) ** 4, TAU = Math.PI * 2;
  let L = 0, giro = -.35, vel = 0, visto = false, roda = 0, ant = 0, puxa = null, aponta = -1, abre = 0, abreAlvo = 0, escala = 1, escalaAlvo = 1;
  const metades = sabores.map(n => ({ n, velho: null, img: null, k: 0, pedido: n })), solta = Array(12).fill(0);
  function medir() { const d = Math.min(devicePixelRatio || 1, 2), l = Math.round(Math.min(tela.clientWidth, tela.clientHeight) * d); if (l && l !== L) { L = tela.width = tela.height = l; pinta(); } }
  function pinta() {
    if (!L) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, L, L); const R = L * .43 * escala; x.translate(L / 2, L / 2);
    x.save(); x.shadowColor = 'rgba(40,16,0,.42)'; x.shadowBlur = L * .035; x.shadowOffsetY = L * .018; x.fillStyle = '#8a4a16'; x.globalAlpha = Math.min(1, metades[0].k + metades[1].k); if (metades.every(m => m.img && (m.k > .98 || m.velho)) && abre < .02) { x.beginPath(); x.arc(0, 0, R * .985, 0, TAU); x.fill(); } x.restore();
    x.rotate(giro); const passo = TAU / fatias;
    for (let i = 0; i < fatias; i++) {
      const m = metades[i < fatias / 2 ? 0 : 1], meio = (i + .5) * passo, normal = i < fatias / 2 ? Math.PI / 2 : -Math.PI / 2, e = sai(m.k), fora = (solta[i] * .1 + abre * .13) * R;
      const corta = (img, dx, dy, alfa) => { if (!img || alfa <= 0) return; x.save(); x.globalAlpha = alfa; x.translate(dx + Math.cos(meio) * fora, dy + Math.sin(meio) * fora); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R + 2, i * passo, (i + 1) * passo); x.closePath(); x.clip(); x.drawImage(img, -R, -R, R * 2, R * 2); x.restore(); };
      if (m.k < 1) corta(m.velho, 0, 0, 1); corta(m.img, Math.cos(normal) * (1 - e) * R * .9, Math.sin(normal) * (1 - e) * R * .9, Math.min(1, m.k * 2.2));
    }
    if (metades.every(m => !m.img)) return; x.lineCap = 'round'; for (let i = 0; i < fatias; i++) { const a = i * passo; x.strokeStyle = 'rgba(70,24,4,.5)'; x.lineWidth = Math.max(1, L * .0035); if (abre < .3) { x.globalAlpha = 1 - abre * 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * R * .97, Math.sin(a) * R * .97); x.stroke(); } } x.globalAlpha = 1;
  }
  function quadro(n) {
    if (!visto) { roda = 0; return; } const dt = Math.min(50, n - ant) / 1000; ant = n;
    if (!puxa) { giro += (vel + .06) * dt; vel *= .955; } metades.forEach(m => { if (m.img && m.k < 1) m.k = Math.min(1, m.k + dt / .75); }); for (let i = 0; i < 12; i++) solta[i] += ((i === aponta ? 1 : 0) - solta[i]) * .16; abre += (abreAlvo - abre) * .09; escala += (escalaAlvo - escala) * .12;
    pinta(); roda = requestAnimationFrame(quadro);
  }
  async function poe(h, n) { const m = metades[h]; m.pedido = n; let img; try { img = await disco(n); } catch { return; } if (m.pedido !== n) return; m.velho = m.img; m.n = n; m.img = img; m.k = calmo ? 1 : 0; if (calmo) pinta(); }
  const angulo = e => { const b = tela.getBoundingClientRect(); return [Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2), Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) / (Math.min(b.width, b.height) * .43 * escala)]; };
  tela.addEventListener('pointerdown', e => { const [a, d] = angulo(e); if (d > 1.05) return; puxa = a; vel = 0; aponta = -1; tela.setPointerCapture?.(e.pointerId); });
  tela.addEventListener('pointermove', e => { const [a, d] = angulo(e); if (puxa !== null) { let g = a - puxa; if (g > Math.PI) g -= TAU; if (g < -Math.PI) g += TAU; giro += g; vel = vel * .6 + g * 60 * .4; puxa = a; if (calmo) { vel = 0; pinta(); } return; } if (calmo || e.pointerType === 'touch') return; aponta = d < 1.08 && d > .12 ? Math.floor((((a - giro) % TAU) + TAU) % TAU / (TAU / fatias)) : -1; });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { puxa = null; }); tela.addEventListener('pointerleave', () => { aponta = -1; });
  new ResizeObserver(medir).observe(tela); medir();
  new IntersectionObserver(es => { visto = es.some(e => e.isIntersecting); if (visto && !calmo && !roda) { ant = performance.now(); roda = requestAnimationFrame(quadro); } if (visto && calmo) pinta(); }).observe(tela);
  sabores.forEach((n, h) => poe(h, n));
  return { poe, fatias: (n, z = 1) => { fatias = n; aponta = -1; escalaAlvo = z; if (calmo) { escala = z; pinta(); } }, abrir: s => { abreAlvo = s ? 1 : 0; if (calmo) { abre = abreAlvo; pinta(); } } };
}

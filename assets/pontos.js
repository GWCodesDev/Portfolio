// Tela de pontos de luz (WebGL puro). Cada forma é uma lista de posições e cores; a placa de vídeo leva um ponto de uma forma à outra.
const VS = `
attribute vec2 a0,a1,a2,a3; attribute vec3 c0,c1,c2,c3; attribute float s;
uniform vec2 tela, rato; uniform float k,m,o,t,tam,dpr,toque,onda,luz; uniform vec2 centro; varying vec3 cor;
float passo(float x){ return smoothstep(0.,1.,clamp(x*1.55-s*.55,0.,1.)); }
void main(){
  float kk=passo(k), mm=passo(m), oo=passo(o);
  vec2 p=mix(mix(a0,a1,kk),mix(a2,a3,mm),oo); cor=mix(mix(c0,c1,kk),mix(c2,c3,mm),oo);
  float solto=sin(3.14159*kk)*(1.-oo)+sin(3.14159*oo)+sin(3.14159*mm)*oo*.35, g=s*251.; 
  p+=vec2(cos(g+t*.6),sin(g*1.7+t*.5))*solto*(30.+110.*fract(s*17.));
  p+=vec2(sin(t*.9+g),cos(t*.8+g*2.))*.8;
  float l=dot(cor,vec3(.3,.6,.1)); p+=(l-.4)*(rato/tela)*toque*46.;
  vec2 d=p-rato; float r=length(d)+.01; float f=max(0.,1.-r/130.); p+=d/r*f*f*62.*toque;
  vec2 e=p-centro; float q=length(e)+.01, R=onda*1500.; p+=e/q*exp(-pow((q-R)/90.,2.))*95.*(1.-onda)*step(.001,onda);
  gl_Position=vec4(p.x/tela.x*2.,-p.y/tela.y*2.,0.,1.); gl_PointSize=tam*dpr*(.75+.5*fract(s*7.)+solto*.25); cor*=luz;
}`, FS = `precision mediump float; varying vec3 cor; void main(){ gl_FragColor=vec4(cor,1.); }`;

export function criar(tela, { calmo }) {
  const gl = tela.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const pr = gl.createProgram(); for (const [t, f] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, f); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); }
  gl.linkProgram(pr); gl.useProgram(pr); const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['tela', 'rato', 'k', 'm', 'o', 't', 'tam', 'dpr', 'toque', 'onda', 'luz', 'centro'].map(n => [n, U(n)])), A = n => gl.getAttribLocation(pr, n);
  const N = innerWidth > 900 ? 120000 : 52000, ordem = new Uint32Array(N); for (let i = 0; i < N; i++) ordem[i] = i; for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
  const sem = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, sem); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: N }, () => Math.random()), gl.STATIC_DRAW); gl.enableVertexAttribArray(A('s')); gl.vertexAttribPointer(A('s'), 1, gl.FLOAT, false, 0, 0);
  const e = { W: 0, H: 0, N, desenha: N, k: 0, m: 1, o: 0, luz: 1, tam: 2, rato: [0, 0], alvo: [0, 0], toque: 0, toqueAlvo: 0, onda: 0, centro: [0, 0], par: [null, null, null, null], fundo: [.0235, .0392, .0353] };
  // a altura é a maior que a tela pode ter e fica fixa: no celular, a barra do navegador aparece e some sem esticar o desenho
  function medir() { tela.style.height = ''; e.W = tela.clientWidth || innerWidth; e.H = Math.max(tela.clientHeight, innerHeight); tela.style.height = `${e.H}px`; e.dpr = Math.min(devicePixelRatio || 1, 1.75); tela.width = e.W * e.dpr; tela.height = e.H * e.dpr; gl.viewport(0, 0, tela.width, tela.height); e.tam = (e.W > 900 ? 2 : 1.7) * Math.max(1, Math.sqrt(e.W * e.H / 1.5e6)) * e.engrossa; } e.engrossa = 1; medir();
  /* guarda uma forma na placa: [x, y, r, g, b] por ponto */
  function guardar(f, buf) { const d = new Float32Array(N * 5); for (let i = 0; i < N; i++) { const j = ordem[i] * 5; for (let c = 0; c < 5; c++) d[i * 5 + c] = f[j + c]; } const b = buf || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); return b; }
  function liga(i, b) { if (e.par[i] === b) return; e.par[i] = b; gl.bindBuffer(gl.ARRAY_BUFFER, b); for (const [n, q, off] of [['a', 2, 0], ['c', 3, 8]]) { const l = A(n + i); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, q, gl.FLOAT, false, 20, off); } }
  let ant = 0, soma = 0, qt = 0;
  function pintar(n) {
    const dt = Math.min(50, n - ant); ant = n; if (!calmo && dt < 50) { soma += dt; if (++qt === 45) { if (soma / qt > 38 && e.desenha > N * .3) { e.desenha = Math.floor(e.desenha * .7); e.engrossa *= 1.17; e.precisa = true; } soma = qt = 0; } }
    for (const i of [0, 1]) e.rato[i] += (e.alvo[i] - e.rato[i]) * .16; e.toque += (e.toqueAlvo - e.toque) * .08;
    gl.clearColor(...e.fundo, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.tela, e.W, e.H); gl.uniform2fv(u.rato, e.rato); gl.uniform2fv(u.centro, e.centro);
    for (const q of ['k', 'm', 'o', 'tam', 'dpr', 'toque', 'onda', 'luz']) gl.uniform1f(u[q], e[q]); gl.uniform1f(u.t, calmo ? 0 : n / 1000); gl.drawArrays(gl.POINTS, 0, e.desenha);
  }
  return Object.assign(e, { ajusta() { if (e.precisa) { e.precisa = false; medir(); } }, guardar, liga, pintar, medir });
}

/* ---------- formas ---------- */
const liso = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// Sorteia pontos de um desenho: onde há mais luz, caem mais pontos.
export function amostrar(n, W, H, desenhar, { peso, cor, fator = .5 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(W * fator)); c.height = Math.max(2, Math.round(H * fator)); const x = c.getContext('2d', { willReadFrequently: true }); x.scale(c.width / W, c.height / H); desenhar(x, W, H);
  const p = x.getImageData(0, 0, c.width, c.height).data, q = c.width * c.height, ac = new Float32Array(q); let tot = 0;
  for (let i = 0; i < q; i++) { const j = i * 4, r = p[j] / 255, g = p[j + 1] / 255, b = p[j + 2] / 255, a = p[j + 3] / 255; tot += a ? a * (peso ? peso(r, g, b, (i % c.width) / c.width, Math.floor(i / c.width) / c.height) : 1) : 0; ac[i] = tot; }
  const f = new Float32Array(n * 5); if (!tot) return espalhar(n, W, H);
  for (let i = 0, j = 0; i < n; i++) { const v = (i + Math.random()) / n * tot; while (j < q - 1 && ac[j] < v) j++; const o = i * 5, z = j * 4; f[o] = ((j % c.width) + Math.random()) / c.width * W - W / 2; f[o + 1] = (Math.floor(j / c.width) + Math.random()) / c.height * H - H / 2; const k = [p[z] / 255, p[z + 1] / 255, p[z + 2] / 255], s = cor ? cor(...k) : k; f[o + 2] = s[0]; f[o + 3] = s[1]; f[o + 4] = s[2]; }
  return f;
}
export function espalhar(n, W, H) { const f = new Float32Array(n * 5); for (let i = 0; i < n; i++) { const o = i * 5, l = .12 + Math.random() ** 4 * .7; f[o] = (Math.random() - .5) * W * 1.3; f[o + 1] = (i / n - .5) * H * 1.3; f[o + 2] = l; f[o + 3] = l * .92; f[o + 4] = l * .95; } return f; }
export const lum = (r, g, b) => r * .3 + g * .59 + b * .11;
export const clarear = g => (r, v, b) => [r ** g, v ** g, b ** g];
// desenha a foto preenchendo a caixa, com o foco escolhido
export function foto(x, img, bx, by, bw, bh, fx = .5, fy = .5, cabe) { const k = (cabe ? Math.min : Math.max)(bw / img.width, bh / img.height), w = img.width * k, h = img.height * k; x.save(); x.beginPath(); x.rect(bx, by, bw, bh); x.clip(); x.drawImage(img, bx + (bw - w) * fx, by + (bh - h) * fy, w, h); x.restore(); }
export { liso };

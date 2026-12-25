// Espuma que a pessoa limpa com o mouse ou o dedo (WebGL). Duas fotos reais: a espuma por cima, o carro por baixo.
const VS = 'attribute vec2 p; varying vec2 uv; void main(){ uv=vec2(p.x,1.-p.y); gl_Position=vec4(p*2.-1.,0.,1.); }';
const FS = `precision highp float; varying vec2 uv; uniform sampler2D carro,espuma,masc; uniform vec2 tela; uniform vec4 cc,ce,zona; uniform float t,fim,brilho,gotas;
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
float limpo(vec2 u){ vec2 z=smoothstep(zona.xy-.05,zona.xy+.01,u)*(1.-smoothstep(zona.zw-.01,zona.zw+.05,u)); return max(texture2D(masc,u).r*(1.-z.x*z.y),fim); }
vec2 h2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
vec3 gota(vec2 px,float c){ vec2 g=floor(px/c), r=h2(g); vec2 d=px-(g+.25+r*.5)*c; float ra=c*(.08+.16*r.y)*step(r.x,.5), k=length(d)/max(ra,.01); return k<1.&&ra>0.?vec3(d/ra*(1.-k*.4),1.-k):vec3(0.); }
void main(){
  vec2 px=uv*tela; float c=limpo(uv);
  vec2 ue=uv*ce.xy+ce.zw+vec2(sin(t*.11),cos(t*.09))*.006; vec3 e=texture2D(espuma,ue).rgb; float le=lum(e); e=mix(vec3(.34,.60,.75),vec3(.97,.99,1.),smoothstep(.10,.92,le)); e*=.93+.10*texture2D(espuma,ue*.37+.2).g;
  float a=1.-smoothstep(.40,.56,c+(.80-le)*.55*step(.02,c));
  vec3 g=gota(px,26.)+gota(px+91.,47.); g*=gotas*(1.-a);
  vec2 uc=uv*cc.xy+cc.zw; vec3 k=texture2D(carro,uc-g.xy*.012).rgb; k+=pow(max(0.,1.-length(g.xy-vec2(-.35,-.4))),3.)*step(.01,g.z)*.5; k*=1.-.18*step(.01,g.z)*max(0.,g.y);
  vec2 s=vec2(7.,13.)/tela; float so=1.-smoothstep(.36,.62,limpo(uv-s)); k*=1.-so*.5*(1.-a);
  float faixa=exp(-pow((uv.x+uv.y*.35-mix(-.3,1.6,brilho))/.11,2.))*step(.001,brilho)*(1.-step(.999,brilho)); k+=faixa*(.12+lum(k)*.75);
  k*=1.-fim*.62*(1.-smoothstep(.1,.75,uv.x*.7+(1.-uv.y)*.9));
  float borda=smoothstep(.12,.45,c)*a; e=mix(e,e*vec3(.80,.90,.97),borda*.8)+.03;
  gl_FragColor=vec4(mix(k,e,a),1.);
}`;
const carrega = u => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = u; });
// o emblema da marca some do capô: um pedaço vizinho da pintura molhada entra por cima, com a borda esfumada
function semEmblema(i) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = i.width, H = c.height = i.height; x.drawImage(i, 0, 0);
  const r = document.createElement('canvas'), y = r.getContext('2d'), w = r.width = Math.round(W * .1), h = r.height = Math.round(H * .07), px = W * .262 - w / 2, py = H * .538 - h / 2; y.drawImage(i, px, py - h * .8, w, h, 0, 0, w, h);
  y.globalCompositeOperation = 'destination-in'; y.scale(w / 2, h / 2); const g = y.createRadialGradient(1, 1, .62, 1, 1, 1); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); y.fillStyle = g; y.fillRect(0, 0, 2, 2); x.drawImage(r, px, py); return c;
}
const F = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w}&q=74&auto=format`;

export async function criar(tela, { calmo, zona = [0, 0, 0, 0], foco = [.5, .5], limpou = () => {}, andamento = () => {}, amostra = true } = {}) {
  const gl = tela.getContext('webgl', { antialias: false, alpha: false }); if (!gl) throw Error('sem WebGL');
  const lg = innerWidth > 900 ? 1800 : 1100, [ic, ie] = await Promise.all([carrega(F('1508974491678-7ec251d629fd', lg)).then(semEmblema), carrega(F('1762333261616-03981f734de1', lg))]);
  const pr = gl.createProgram(); for (const [t, f] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, f); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); } gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), tex = (n, i, img) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.uniform1i(U(n), i); };
  tex('carro', 0, ic); tex('espuma', 1, ie); tex('masc', 2);
  const m = document.createElement('canvas'), x = m.getContext('2d', { willReadFrequently: true }); let W = 0, H = 0, fim = 0, brilho = 0, gotas = 1, mudou = true, visto = false, pronto = false, pingos = [], tq = 0, ultimo = null, mexeu = false, roda = 0;
  const cobre = (i, f, z = 1) => { const a = W / H, b = i.width / i.height, sx = (b > a ? a / b : 1) / z, sy = (b > a ? 1 : b / a) / z; return [sx, sy, (1 - sx) * f[0], (1 - sy) * f[1]]; };
  function medir() { const b = tela.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(tela.clientWidth * d), h = Math.round(tela.clientHeight * d); if (!w || (w === tela.width && h === tela.height && W)) return; const velho = W ? (() => { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); return c; })() : null; W = tela.width = w; H = tela.height = h; m.width = 400; m.height = Math.max(2, Math.round(400 * h / w)); x.fillStyle = '#000'; x.fillRect(0, 0, m.width, m.height); if (velho) x.drawImage(velho, 0, 0, m.width, m.height); gl.viewport(0, 0, w, h); gl.uniform2f(U('tela'), w / d, h / d); gl.uniform4fv(U('cc'), cobre(ic, tela.clientWidth > 700 ? foco : [.74, .5])); gl.uniform4fv(U('ce'), cobre(ie, [.5, .5], 1.06)); mudou = true; if (calmo) pinta(0); void b; }
  const carimba = (cx, cy, r, f = 1) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(255,255,255,${f})`); g.addColorStop(.55, `rgba(255,255,255,${f * .8})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); mudou = true; };
  const raio = () => m.width * (tela.clientWidth > 700 ? .075 : .15);
  function passa(u, v) { const a = [u * m.width, v * m.height], r = raio(); if (!ultimo) ultimo = a; const d = Math.hypot(a[0] - ultimo[0], a[1] - ultimo[1]), n = Math.max(1, Math.ceil(d / (r * .3))); for (let i = 1; i <= n; i++) { const cx = ultimo[0] + (a[0] - ultimo[0]) * i / n, cy = ultimo[1] + (a[1] - ultimo[1]) * i / n; carimba(cx, cy, r, .75); if (!calmo && Math.random() < .045 && pingos.length < 22) pingos.push({ x: cx + (Math.random() - .5) * r * 1.5, y: cy + r * .55, r: 1.4 + Math.random() * 2.2, v: .25 + Math.random() * .7, n: 12 + Math.random() ** 2 * 90 }); } ultimo = a; }
  function conta() { const p = x.getImageData(0, 0, m.width, m.height).data; let s = 0, n = 0; for (let j = 4; j < m.height; j += 9) for (let i = 4; i < m.width; i += 9) { n++; if (p[(j * m.width + i) * 4] > 120) s++; } return s / n; }
  const anima = (ms, f) => new Promise(r => { if (calmo) { f(1); pinta(0); return r(); } const t0 = performance.now(); (function q(n) { const k = Math.min(1, Math.max(0, (n - t0) / ms)); f(k); if (k < 1) requestAnimationFrame(q); else r(); })(t0); });
  async function limpar() { if (pronto) return; pronto = true; pingos = []; andamento(1); await anima(1000, k => { const y = k * m.height * 1.3; x.fillStyle = '#fff'; x.filter = 'blur(5px)'; x.beginPath(); x.moveTo(-20, -20); for (let q = -20; q <= m.width + 20; q += 5) x.lineTo(q, y - 30 + Math.sin(q * .045) * 12 + Math.sin(q * .13 + 1) * 7 + Math.max(0, Math.sin(q * .31)) ** 6 * 26); x.lineTo(m.width + 20, -20); x.fill(); x.filter = 'none'; mudou = true; }); limpou(); x.fillStyle = '#fff'; x.fillRect(0, 0, m.width, m.height); mudou = true; await anima(500, k => { fim = k; }); await anima(1500, k => { brilho = k; gotas = 1 - k * .75; }); }
  function sujar() { pronto = false; fim = brilho = 0; gotas = 1; ultimo = null; pingos = []; x.fillStyle = '#000'; x.fillRect(0, 0, m.width, m.height); mudou = true; andamento(0); if (calmo) pinta(0); }
  function pinta(n) { if (!W) return; if (pingos.length) { pingos = pingos.filter(p => p.n-- > 0 && p.y < m.height); pingos.forEach(p => { p.y += p.v; p.v *= .992; p.r *= .994; p.x += Math.sin(p.y * .16 + p.r) * .3; carimba(p.x, p.y, p.r, .8); }); } if (mudou) { gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, m); mudou = false; if (!pronto && ++tq % 10 === 0) { const c = conta(); andamento(c); if (c > .55) limpar(); } } gl.uniform4fv(U('zona'), zona); gl.uniform1f(U('t'), calmo ? 0 : n / 1000); gl.uniform1f(U('fim'), fim); gl.uniform1f(U('brilho'), brilho); gl.uniform1f(U('gotas'), gotas); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function quadro(n) { if (!visto) { roda = 0; return; } pinta(n); roda = requestAnimationFrame(quadro); }
  const lugar = e => { const b = tela.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
  tela.addEventListener('pointermove', e => { if (pronto || (e.pointerType === 'touch' && !e.isPrimary)) return; mexeu = true; const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) passa(...lugar(q)); if (calmo) { tq = 9; mudou = true; pinta(0); } }); tela.addEventListener('pointerdown', e => { if (pronto) return; mexeu = true; ultimo = null; passa(...lugar(e)); if (calmo) pinta(0); }); for (const n of ['pointerleave', 'pointerup', 'pointercancel']) tela.addEventListener(n, () => { ultimo = null; });
  // antes do primeiro toque, um gesto sozinho mostra o que fazer
  async function mostra() { await new Promise(r => setTimeout(r, 700)); if (mexeu || calmo || pronto) return; const larg = tela.clientWidth > 700; await anima(2100, k => { if (mexeu || pronto) return; const q = k * k * (3 - 2 * k); const vai = .5 - .5 * Math.cos(q * Math.PI * 3); passa((larg ? .54 : .16) + vai * (larg ? .36 : .68), (larg ? .24 : .16) + q * (larg ? .30 : .20) + Math.sin(q * 14) * .012); }); if (!mexeu) ultimo = null; }
  new ResizeObserver(medir).observe(tela); medir(); let vez = true;
  new IntersectionObserver(es => { visto = es.some(e => e.isIntersecting); if (visto && !calmo && !roda) roda = requestAnimationFrame(quadro); if (visto && calmo) pinta(0); if (es.some(e => e.intersectionRatio > .6) && vez && amostra) { vez = false; mostra(); } }, { threshold: [0, .65] }).observe(tela);
  return { limpar, sujar };
}

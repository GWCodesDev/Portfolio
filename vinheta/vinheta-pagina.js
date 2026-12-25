import { DURACAO, CORES, ESTILOS, desenhar, trilha, prepararLogo, guardarLogo, lerLogo } from '../assets/vinheta.js';
const $ = s => document.querySelector(s), tela = $('#tela'), x = tela.getContext('2d'), calmo = document.documentElement.classList.contains('calmo');
const q = new URLSearchParams(location.search), op = { nome: (q.get('nome') || 'Sua marca').slice(0, 28), estilo: Object.hasOwn(ESTILOS, q.get('estilo')) ? q.get('estilo') : 'pontos', cor: Object.hasOwn(CORES, q.get('cor')) ? q.get('cor') : 'tinta', logo: null };
const corAtual = () => (op.cor === 'logo' ? op.logo.cores : CORES[op.cor]);
$('#nome').value = op.nome;
$('#estilos').innerHTML = Object.entries(ESTILOS).map(([k, n]) => `<label><input type="radio" name="estilo" value="${k}" ${k === op.estilo ? 'checked' : ''}><canvas width="288" height="162"></canvas><span>${n}</span></label>`).join('');
const pintaCores = () => { $('#cores').innerHTML = [...(op.logo ? [['logo', op.logo.cores]] : []), ...Object.entries(CORES)].map(([k, c]) => `<label title="${c.nome}"><input type="radio" name="cor" value="${k}" aria-label="${c.nome}" ${k === op.cor ? 'checked' : ''}><i style="background:${c.a};--c2:${k === 'logo' ? c.c : c.b}"></i></label>`).join(''); }; pintaCores();
const mini = [...document.querySelectorAll('#estilos canvas')].map(c => [c.previousElementSibling.value, c.getContext('2d')]);

let t = 0, tocando = false, t0 = 0, som = false, ac, fonteAudio, gravando = false;
function medida() { const pe = $('#mesa').formato.value === 'em-pe'; tela.width = pe ? 1080 : 1920; tela.height = pe ? 1920 : 1080; $('#palco').classList.toggle('solto', pe); }
function quadro() { desenhar(x, tela.width, tela.height, t, op); $('#agulha').value = t / DURACAO * 1000; $('#rel').textContent = `${t.toFixed(1).replace('.', ',')} s`; }
function icone() { $('#ic').setAttribute('d', tocando ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 3l12 7-12 7z'); $('#toca').setAttribute('aria-label', tocando ? 'Pausar' : 'Tocar'); }
function cala() { try { fonteAudio?.stop(); } catch { /* já parou */ } fonteAudio = null; }
async function sonoro(de, destino) { cala(); ac ??= new AudioContext(); await ac.resume(); const b = await trilha(op.estilo); fonteAudio = ac.createBufferSource(); fonteAudio.buffer = b; if (som) fonteAudio.connect(ac.destination); if (destino) fonteAudio.connect(destino); fonteAudio.start(0, de); }
async function tocar(de = 0) { if (som) await sonoro(de); t0 = performance.now() - de * 1000; tocando = true; icone(); }
function parar() { tocando = false; cala(); icone(); }
let ultMini = 0;
requestAnimationFrame(function roda(n) {
  if (tocando) { t = (n - t0) / 1000; if (t < 0) t = 0; if (t >= DURACAO) { t = DURACAO; if (!gravando) parar(); } quadro(); }
  if (!calmo && !gravando && n - ultMini > 40) { ultMini = n; const m = (n / 1000) % (DURACAO + .6); mini.forEach(([e, c]) => desenhar(c, 288, 162, m, { ...op, estilo: e })); }
  requestAnimationFrame(roda);
});
function muda(replay = true) {
  const c = corAtual(); document.documentElement.style.setProperty('--a', c.a); document.documentElement.style.setProperty('--b', c.b);
  medida(); if (calmo) { mini.forEach(([e, m]) => desenhar(m, 288, 162, DURACAO, { ...op, estilo: e })); t = DURACAO; quadro(); } else if (replay) tocar(0); else { t = DURACAO; quadro(); }
}
let espera; $('#nome').addEventListener('input', e => { op.nome = e.target.value; parar(); t = DURACAO; quadro(); clearTimeout(espera); if (!calmo) espera = setTimeout(() => tocar(0), 800); });
$('#mesa').addEventListener('change', e => { if (e.target.name === 'estilo' || e.target.name === 'cor') op[e.target.name] = e.target.value; if (e.target.type === 'radio') muda(); });
/* logo: abre no próprio aparelho, nada é enviado */
function usaLogo(l) { op.logo = l; op.cor = l ? 'logo' : op.cor === 'logo' ? 'tinta' : op.cor; guardarLogo(l); pintaCores(); $('#sem-logo').hidden = !l; $('#logo-t').textContent = l ? 'Trocar a logo' : 'Escolher imagem'; $('#nome').disabled = !!l; muda(); }
async function recebe(f) { if (!f) return; const av = $('#aviso'); if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(f.type) || f.size > 15e6) { av.textContent = 'Use uma imagem PNG, JPG, SVG ou WebP de até 15 MB.'; return; } const u = URL.createObjectURL(f); try { const l = await prepararLogo(u); av.textContent = 'Logo no lugar. Ela fica só no seu aparelho.'; usaLogo(l); } catch { av.textContent = 'Não consegui ler essa imagem. Tente outra, de preferência PNG com fundo transparente.'; } URL.revokeObjectURL(u); }
$('#logo').addEventListener('change', e => { recebe(e.target.files[0]); e.target.value = ''; }); $('#sem-logo').addEventListener('click', () => { $('#aviso').textContent = ''; usaLogo(null); $('#logo').focus(); });
addEventListener('dragover', e => { e.preventDefault(); }); addEventListener('drop', e => { e.preventDefault(); recebe(e.dataTransfer.files[0]); });
$('#contrata').addEventListener('click', () => { const m = op.nome.trim(); $('#contrata').href = `https://wa.me/5569999047076?text=${encodeURIComponent(`Oi, Gabriel! Vi as animações no seu site e quero uma para ${m && m !== 'Sua marca' ? `a marca ${m}` : 'a minha marca'}. Gostei do estilo ${ESTILOS[op.estilo]}.`)}`; });
$('#mesa').addEventListener('submit', e => { e.preventDefault(); clearTimeout(espera); tocar(0); });
$('#toca').addEventListener('click', () => { if (tocando) parar(); else tocar(t >= DURACAO - .05 ? 0 : t); });
$('#agulha').addEventListener('input', e => { parar(); t = e.target.value / 1000 * DURACAO; quadro(); });
$('#som').addEventListener('click', e => { som = !som; e.target.textContent = som ? 'Desligar o som' : 'Ligar o som'; e.target.setAttribute('aria-pressed', som); if (som) tocar(0); else cala(); });
$('#baixar').addEventListener('click', async () => {
  const aviso = $('#aviso'), b = $('#baixar'), tipo = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(m => window.MediaRecorder?.isTypeSupported(m));
  if (!tipo || !tela.captureStream) { aviso.textContent = 'Este navegador não grava vídeo. Tente pelo Chrome ou Edge no computador.'; return; }
  parar(); clearTimeout(espera); b.disabled = gravando = true; aviso.textContent = 'Gravando. Deixe esta aba aberta por alguns segundos.';
  try {
    t = 0; quadro(); ac ??= new AudioContext(); const d = ac.createMediaStreamDestination(), v = tela.captureStream(60), g = new MediaRecorder(new MediaStream([...v.getVideoTracks(), ...d.stream.getAudioTracks()]), { mimeType: tipo, videoBitsPerSecond: 12e6 }), partes = [];
    g.ondataavailable = e => e.data.size && partes.push(e.data); const fim = new Promise(r => { g.onstop = r; });
    await sonoro(0, d); g.start(); t0 = performance.now(); tocando = true; await new Promise(r => setTimeout(r, DURACAO * 1000 + 250)); g.stop(); await fim;
    const u = URL.createObjectURL(new Blob(partes, { type: tipo })), a = document.createElement('a'); a.href = u; a.download = `vinheta-${(op.nome.trim() || 'marca').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.${tipo.includes('mp4') ? 'mp4' : 'webm'}`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000);
    aviso.textContent = 'Vídeo pronto. Ele vai para a pasta de downloads.';
  } catch { aviso.textContent = 'A gravação falhou. Tente de novo com esta aba em primeiro plano.'; }
  gravando = false; b.disabled = false; parar();
});
document.fonts.load('800 semi-expanded 100px Archivo', 'Sua marca').finally(async () => { const l = await lerLogo(); if (l) usaLogo(l); else muda(); });
window.vin = { ir: s => { parar(); t = s; quadro(); } };

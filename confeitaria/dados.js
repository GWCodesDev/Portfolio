// Tudo que a loja e o painel compartilham: bolos, agenda e pedidos.
export const foto = (b, w, h) => `https://images.unsplash.com/photo-${b.foto}?w=${w}${h ? `&h=${h}&fit=crop` : ''}&q=78&auto=format${b.corte ? `&crop=${b.corte}` : ''}`;

export const TAMANHOS = [
  { id: 0, peso: '1,5 kg', kg: 1.5, serve: 'até 15 pessoas' },
  { id: 1, peso: '2,5 kg', kg: 2.5, serve: 'até 25 pessoas' },
  { id: 2, peso: '4 kg', kg: 4, serve: 'até 40 pessoas' },
];

export const tamPara = n => (n <= 15 ? 0 : n <= 25 ? 1 : 2);

export const BOLOS = [
  { id: 'naked-de-morango', tipo: 'fruta', nome: 'Naked de morango', foto: '1568827999250-3f6afff96e66', desc: 'Massa branca, chantilly e morango fresco por cima. Vai decorado com camomila.', precos: [110, 175, 270], massas: ['Branca', 'Chocolate'], recheios: ['Chantilly com morango', 'Doce de leite', 'Brigadeiro branco'] },
  { id: 'chocolate-da-casa', tipo: 'chocolate', nome: 'Chocolate da casa', foto: '1540337706094-da10342c93d8', desc: 'Massa de cacau e cobertura de chocolate espalhada na espátula, sem frescura.', precos: [105, 165, 255], massas: ['Chocolate'], recheios: ['Brigadeiro', 'Doce de leite', 'Maracujá'] },
  { id: 'framboesa-com-chantilly', tipo: 'fruta', nome: 'Framboesa com chantilly', foto: '1557925923-33b27f891f88', desc: 'Pão de ló macio, uma camada de chantilly no meio e framboesas inteiras.', precos: [125, 195, 295], massas: ['Branca'], recheios: ['Chantilly', 'Creme de baunilha'] },
  { id: 'mousse-de-limao', tipo: 'fruta creme', nome: 'Mousse de limão', foto: '1728911296471-8c57f645a44e', desc: 'Base de biscoito, mousse gelada e raspas de limão-siciliano. Sirva bem frio.', precos: [100, 160, 245] },
  { id: 'chocolate-com-cereja', tipo: 'chocolate fruta', nome: 'Chocolate com cereja', foto: '1606890737304-57a1ca8a5b62', desc: 'Três camadas de chocolate, creme, calda e cereja. É o mais molhadinho.', precos: [130, 200, 310], massas: ['Chocolate'], recheios: ['Creme com cereja', 'Brigadeiro'] },
  { id: 'cenoura-com-nozes', tipo: 'creme', nome: 'Cenoura com nozes', foto: '1602095459485-3dc39c9b79f2', desc: 'Massa de cenoura com nozes e cobertura de cream cheese.', precos: [115, 180, 280], aviso: 'Contém nozes.' },
  { id: 'red-velvet', tipo: 'creme', nome: 'Red velvet', foto: '1586788680434-30d324b2d46f', desc: 'Massa vermelha de cacau suave com recheio de cream cheese.', precos: [125, 195, 300], recheios: ['Cream cheese', 'Cream cheese com morango'] },
  { id: 'cacau-com-mirtilo', tipo: 'chocolate fruta', nome: 'Cacau com mirtilo', foto: '1618426703623-c1b335803e07', desc: 'Camadas finas de cacau e creme, com mirtilo fresco em cima.', precos: [125, 195, 295], massas: ['Chocolate'], recheios: ['Creme de baunilha', 'Creme de mirtilo'] },
];
export const achar = id => BOLOS.find(b => b.id === id);

export const real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 });
export const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* agenda: fecha domingo e feriado; para o dia seguinte, pedidos até as 18h */
export const HORARIOS = ['9h às 11h', '11h às 13h', '14h às 16h', '16h às 18h'];
const FERIADOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
export const chave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deChave = c => { const [a, m, d] = c.split('-').map(Number); return new Date(a, m - 1, d); };
export const primeiroDia = (agora = new Date()) => { const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + (agora.getHours() >= 18 ? 2 : 1)); return d; };
export const abre = (d, agora = new Date()) => d >= primeiroDia(agora) && d.getDay() !== 0 && !FERIADOS.includes(chave(d).slice(5));
export const proximos = n => { const l = [], d = primeiroDia(); while (l.length < n) { if (abre(d)) l.push(new Date(d)); d.setDate(d.getDate() + 1); } return l; };
export const diaLongo = c => deChave(c).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

export const ESTADOS = ['Recebido', 'Em preparo', 'Pronto para retirar', 'Retirado'];
const CHAVE = 'nena-pedidos';
function exemplos() {
  const [a, b, c] = proximos(3).map(chave);
  return [
    { n: 1041, quem: 'Marta', bolo: 'chocolate-da-casa', tam: 1, massa: 'Chocolate', recheio: 'Brigadeiro', texto: 'Parabéns, Davi', dia: a, hora: HORARIOS[0], estado: 1 },
    { n: 1042, quem: 'Seu Jorge', bolo: 'mousse-de-limao', tam: 0, texto: '', dia: a, hora: HORARIOS[2], estado: 0 },
    { n: 1043, quem: 'Bianca', bolo: 'naked-de-morango', tam: 2, massa: 'Branca', recheio: 'Chantilly com morango', texto: '', dia: a, hora: HORARIOS[3], estado: 0 },
    { n: 1044, quem: 'Priscila', bolo: 'red-velvet', tam: 1, recheio: 'Cream cheese', texto: '15 anos da Lara', dia: b, hora: HORARIOS[1], estado: 0 },
    { n: 1045, quem: 'Téo', bolo: 'cenoura-com-nozes', tam: 0, texto: '', dia: c, hora: HORARIOS[0], estado: 0 },
  ];
}
export function ler() { try { const l = JSON.parse(localStorage.getItem(CHAVE)); if (Array.isArray(l) && l.some(p => p.dia >= chave(new Date()))) return l; } catch { /* sem armazenamento */ } const l = exemplos(); gravar(l); return l; }
export function gravar(l) { try { localStorage.setItem(CHAVE, JSON.stringify(l)); } catch { /* sem armazenamento */ } }
export const limpar = () => { try { localStorage.removeItem(CHAVE); } catch { /* ok */ } };
export const aoMudar = f => addEventListener('storage', e => { if (e.key === CHAVE) f(); });
export const valor = p => achar(p.bolo).precos[p.tam];

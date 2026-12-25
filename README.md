# Portfólio de Gabriel William (GW Codes)

Site estático, sem etapa de montagem. Cada envio para a `main` publica em https://gwcodes.com.br/ (domínio no Registro.br, hospedagem no GitHub Pages). O site anterior está na branch `site-antigo`. Para ver no computador, rode `python -m http.server 5480` aqui dentro e abra http://localhost:5480.

- `index.html`, `portfolio.css`, `portfolio.js`: a página principal. Textos com classe `c` aparecem para cliente, com classe `r` para recrutador.
- `assets/pontos.js`: tela de pontos de luz em WebGL.
- `assets/vinheta.js`: motor das vinhetas, usado também em `vinheta/`.
- `confeitaria/`, `pizzaria/`, `lavagem/`, `vinheta/`: projetos de demonstração. Nena Bolos, Meia Volta e Enxágue são marcas fictícias.
- `assets/pizza.js`: a pizza meio a meio, usada na página principal e em `pizzaria/`.
- `assets/espuma.js`: a espuma que a pessoa limpa, usada na página principal e em `lavagem/`.
- WhatsApp: o número fica em `WHATS`, no começo de `portfolio.js`, e também em `index.html` (final da página) e em `vinheta/` (index.html e vinheta-pagina.js).
- As fotos de bolo, pizza e do lava-rápido são do Unsplash e carregam direto de lá. Créditos em `creditos.html`, dentro de cada pasta.
- Sobre mim: o número de repositórios vem do GitHub sozinho (se o GitHub não responder, aparece o 25 escrito em `#repos`). Os 753 seguidores do LinkedIn são de 24/12/2026: o LinkedIn não libera esse número, então mude `data-n` e o texto dentro de `#nums`, em `index.html`.
- Instagram: o link (`#insta` em `index.html`) abre `instagram.com/gwcodes1`, o perfil atual, mas o texto mostra @gwcodes. Quando o perfil voltar a ser `gwcodes` (cerca de 14 dias depois de 24/12/2026), tire o 1 do link.

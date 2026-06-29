# Site do casamento — Raquel & Ricardo

Site estático publicado pelo Netlify, com lista de presentes integrada ao Google Sheets via Apps Script.

## Estrutura

- `index.html` — estrutura do site
- `style.css` — identidade visual
- `script.js` — animações, lista de presentes e Pix
- `assets/fotos` — fotos do casal

## Deploy no Netlify

Build command: deixar vazio  
Publish directory: `/` ou deixar vazio

## Importante

Para a lista inteligente funcionar do jeito mais estável, o Apps Script precisa aceitar JSONP no `doGet` e `FormData` no `doPost`.

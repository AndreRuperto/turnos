// Leva docs/design/tokens.css para public/css/tokens.css.
// O site liga o tema por data-theme="dark|light"; os tokens nascem com data-tema="escuro|claro".
// Uso: node scripts/tokens_site.js
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const ORIGEM = path.join(raiz, 'docs', 'design', 'tokens.css');
const DESTINO = path.join(raiz, 'public', 'css', 'tokens.css');

function converter(css) {
  const saida = css.replace(/\r\n/g, '\n')
    .replace(/^\/\*.*?\*\/\n/, '/* GERADO por scripts/tokens_site.js a partir de docs/design/tokens.css. Não edite à mão. */\n')
    .replaceAll('[data-tema="escuro"]', '[data-theme="dark"]')
    .replaceAll('[data-tema="claro"]', '[data-theme="light"]');
  if (saida.includes('data-tema')) throw new Error('Sobrou data-tema no tokens.css: ajuste a conversão em scripts/tokens_site.js');
  return saida;
}

if (require.main === module) {
  fs.writeFileSync(DESTINO, converter(fs.readFileSync(ORIGEM, 'utf8')));
  console.log('public/css/tokens.css gerado');
}

module.exports = { converter, ORIGEM, DESTINO };

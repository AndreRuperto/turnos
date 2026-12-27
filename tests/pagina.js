// Lê uma página de public/ como o navegador a monta: o HTML e, quando existir, o js/pagina-<nome>.js dela.
// Na onda 2 do lote 5 o script embutido de cada página vai para esse arquivo.
const fs = require('node:fs');
const path = require('node:path');

const PUBLIC = path.join(__dirname, '..', 'public');
const ler = (f) => fs.readFileSync(path.join(PUBLIC, f), 'utf8');

// Caminho (dentro de public/) do script próprio da página, ou null se ela ainda não tem.
function scriptDaPagina(pagina) {
  if (!pagina.endsWith('.html')) return null;
  const js = `js/pagina-${path.basename(pagina, '.html')}.js`;
  return fs.existsSync(path.join(PUBLIC, js)) ? js : null;
}

function lerPagina(pagina) {
  const js = scriptDaPagina(pagina);
  return js ? `${ler(pagina)}\n${ler(js)}` : ler(pagina);
}

module.exports = { PUBLIC, ler, scriptDaPagina, lerPagina };

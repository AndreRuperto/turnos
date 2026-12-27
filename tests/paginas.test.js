const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { politica, texto } = require('../csp');
const { PUBLIC, ler } = require('./pagina');

test('a CSP não aceita script embutido, eval nem objeto', () => {
  assert.ok(!politica['script-src'].includes("'unsafe-inline'"), "tire 'unsafe-inline' de script-src: mova o script para um .js");
  assert.ok(!politica['script-src'].includes("'unsafe-eval'"), "tire 'unsafe-eval' de script-src");
  assert.deepStrictEqual(politica['object-src'], ["'none'"]);
  assert.match(texto, /(^|; )script-src 'self' https:\/\/unpkg\.com(;|$)/);
});

// ---------------------------------------------------------------- travas das páginas

const SITE = 'https://1e2turnos.up.railway.app/';

// As marcas escritas no HTML, sem os comentários e sem o conteúdo dos scripts.
function marcas(html) {
  const limpo = html.replace(/<!--[\s\S]*?-->/g, '').replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1</script>');
  const MARCA = /<([a-zA-Z][\w:-]*)((?:\s+[^\s"'=<>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/g;
  const ATRIBUTO = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  return [...limpo.matchAll(MARCA)].map((m) => ({
    tag: m[1].toLowerCase(),
    a: Object.fromEntries([...m[2].matchAll(ATRIBUTO)].map((x) => [x[1].toLowerCase(), x[2] ?? x[3] ?? x[4] ?? '']))
  }));
}

const PAGINAS = fs.readdirSync(PUBLIC).filter((f) => f.endsWith('.html'))
  .map((pagina) => ({ pagina, html: ler(pagina), lista: marcas(ler(pagina)) }));

test('nenhuma página, nem o painel, tem script embutido ou atributo on...=', () => {
  const painel = ['admin.html', 'admin-login.html']
    .map((pagina) => ({ pagina, lista: marcas(fs.readFileSync(path.join(PUBLIC, '..', pagina), 'utf8')) }));
  assert.ok(PAGINAS.length >= 6, 'não achei as páginas de public/');
  for (const { pagina, lista } of [...PAGINAS, ...painel]) {
    for (const { tag, a } of lista) {
      assert.ok(tag !== 'script' || 'src' in a, `${pagina}: <script> embutido, que a CSP bloqueia: mova o código para um .js`);
      const evento = Object.keys(a).find((n) => n.startsWith('on'));
      assert.ok(!evento, `${pagina}: <${tag} ${evento}=…>, que a CSP bloqueia: use addEventListener no .js da página`);
    }
  }
});

test('toda página pública tem descrição, imagem de compartilhamento e endereço canônico', () => {
  for (const { pagina, lista } of PAGINAS) {
    const meta = (chave, valor) => (lista.find((m) => m.tag === 'meta' && m.a[chave] === valor)?.a.content || '').trim();
    assert.ok(meta('name', 'description'), `${pagina}: falta <meta name="description" content="…">`);
    for (const p of ['og:title', 'og:description', 'og:image']) assert.ok(meta('property', p), `${pagina}: falta <meta property="${p}">`);
    const imagem = new URL(meta('property', 'og:image'), SITE).pathname;
    assert.ok(imagem.startsWith('/assets/og/') && fs.existsSync(path.join(PUBLIC, imagem)),
      `${pagina}: og:image tem de apontar para um arquivo de public/assets/og/ (rode: python scripts/gerar_og.py)`);
    const canonico = lista.find((m) => m.tag === 'link' && m.a.rel === 'canonical')?.a.href || '';
    assert.ok(canonico.startsWith(SITE), `${pagina}: falta <link rel="canonical" href="${SITE}…">`);
  }
});

test('em toda página pública, toda tabela tem legenda e toda imagem tem alt', () => {
  for (const { pagina, html, lista } of PAGINAS) {
    for (const [tabela] of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<table\b[\s\S]*?<\/table>/gi)) {
      assert.match(tabela, /<caption\b/i, `${pagina}: <table> sem <caption> (pode ser class="so-leitor")`);
    }
    for (const img of lista.filter((m) => m.tag === 'img')) {
      assert.ok('alt' in img.a, `${pagina}: <img src="${img.a.src || ''}"> sem alt (decorativa leva alt="")`);
    }
  }
});

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { subirApp } = require('./apoio');
const csp = require('../csp');

const RAIZ = path.join(__dirname, '..');
const ROTAS_DO_PAINEL = ['summary', 'referrers', 'utm', 'devices', 'pages', 'scroll', 'clicks', 'sections', 'live'];
let s;
let bancoFora = false;

before(async () => {
  s = await subirApp({
    responder: () => {
      if (bancoFora) throw new Error('detalhe secreto do banco');
      return { rows: [{ n: 1 }] };
    }
  });
});
after(() => s.fechar());

async function entrar() {
  const r = await s.enviar('/admin/login', { password: 'senha-falsa-de-teste' });
  assert.equal(r.status, 200);
  return r.headers.get('set-cookie').split(';')[0];
}

test('as páginas públicas respondem 200', async () => {
  for (const rota of ['/', '/2turno.html', '/mapa.html', '/analise.html', '/politico.html', '/js/tracker.js', '/css/shared.css', '/data/turnos_data.json']) {
    assert.equal((await s.pedir(rota)).status, 200, rota);
  }
});

test('o que está fora de public/ dá 404', async () => {
  for (const rota of ['/server.js', '/package.json', '/package-lock.json', '/README.md', '/scripts/seed_analytics.js', '/docs/DADOS.md',
    '/admin.html', '/admin-login.html', '/csp.js', '/tests/apoio.js', '/.gitignore', '/%2e%2e/server.js', '/..%2fserver.js']) {
    const { status } = await s.pedir(rota);
    // O express responde 403 a tentativa de subir de pasta; nos dois casos o arquivo não sai.
    assert.ok(status === 404 || (rota.includes('%2') && status === 403), `${rota} deu ${status}`);
  }
});

test('sem cookie, o painel manda para o login e a API dá 401', async () => {
  const painel = await s.pedir('/admin');
  assert.equal(painel.status, 302);
  assert.equal(painel.headers.get('location'), '/admin/login');
  assert.equal((await s.pedir('/admin/login')).status, 200);
  for (const rota of ROTAS_DO_PAINEL) {
    assert.equal((await s.pedir(`/admin/api/${rota}`)).status, 401, rota);
  }
});

test('cookie malformado, vencido ou com assinatura errada dá 401, nunca 500', async () => {
  const assinar = expira => `${expira}.${crypto.createHmac('sha256', 'segredo-falso-de-teste').update(String(expira)).digest('hex')}`;
  const ruins = ['9999999999999.ab', '9999999999999', '.', 'x', '', `9999999999999.${'0'.repeat(64)}`, `9999999999999.${'z'.repeat(64)}`,
    `${assinar(9999999999999)}.a`, assinar(1000000000000), assinar('Infinity')];
  for (const token of ruins) {
    const r = await s.pedir('/admin/api/summary', { headers: { cookie: `admin_token=${token}` } });
    assert.equal(r.status, 401, token);
  }
});

test('com a senha certa, o painel e a API abrem', async () => {
  const cookie = await entrar();
  const painel = await s.pedir('/admin', { headers: { cookie } });
  assert.equal(painel.status, 200);
  assert.match(await painel.text(), /turnos · admin/);
  assert.equal((await s.pedir('/admin/api/summary', { headers: { cookie } })).status, 200);
});

test('o script do login sai sem cookie e o do painel só com ele', async () => {
  const login = await s.pedir('/admin/login.js');
  assert.equal(login.status, 200);
  assert.match(login.headers.get('content-type'), /javascript/);
  const semCookie = await s.pedir('/admin/painel.js');
  assert.equal(semCookie.status, 401);
  assert.doesNotMatch(await semCookie.text(), /makeBars/);
  const painel = await s.pedir('/admin/painel.js', { headers: { cookie: await entrar() } });
  assert.equal(painel.status, 200);
  assert.match(painel.headers.get('content-type'), /javascript/);
  assert.equal(painel.headers.get('cache-control'), 'no-store');
  assert.match(await painel.text(), /function makeBars/);
  for (const rota of ['/painel.js', '/login.js', '/admin.html', '/admin-login.html']) {
    assert.equal((await s.pedir(rota)).status, 404, rota);
  }
});

test('evento válido é gravado com os campos na ordem da tabela', async () => {
  const antes = s.gravacoes().length;
  const r = await s.enviar('/api/event', [
    { type: 'pageview', page: '/', target: '', referrer: '', utm_source: 'x', device: 'mobile', session_id: 'abc', value: null },
    { type: 'page_exit', page: '/', value: { seconds: 999999999, extra: 'fora' } }
  ]);
  assert.equal(r.status, 204);
  assert.equal(s.gravacoes().length, antes + 1);
  assert.deepEqual(s.gravacoes().at(-1).params, [
    'pageview', '/', '', '', 'x', 'mobile', 'abc', null,
    'page_exit', '/', '', '', '', '', '', '{"seconds":86400}'
  ]);
});

test('evento de tipo desconhecido ou campo de tipo errado é recusado e não vai ao banco', async () => {
  const antes = s.gravacoes().length;
  const ruins = [
    { type: 'hover' }, { type: 'inventado' }, { type: 'constructor' }, {}, [], [null],
    { type: 'click', target: { a: 1 } }, { type: 'click', page: 7 }, { type: 'click', target: 'a\0b' },
    { type: 'scroll', value: { depth: 33 } }, { type: 'page_exit' }, { type: 'section_time', value: { seconds: 'abc' } },
    [{ type: 'click' }, { type: 'hover' }], '{json quebrado'
  ];
  for (const corpo of ruins) {
    const r = await s.enviar('/api/event', corpo);
    assert.equal(r.status, 400, JSON.stringify(corpo));
  }
  assert.equal(s.gravacoes().length, antes);
});

test('erro do banco responde genérico, sem o detalhe', async t => {
  const log = t.mock.method(console, 'error', () => {});
  const cookie = await entrar();
  bancoFora = true;
  try {
    for (const rota of ROTAS_DO_PAINEL) {
      const r = await s.pedir(`/admin/api/${rota}`, { headers: { cookie } });
      assert.equal(r.status, 500, rota);
      assert.deepEqual(await r.json(), { error: 'erro interno' });
    }
    const r = await s.enviar('/api/event', { type: 'click' });
    assert.deepEqual([r.status, await r.json()], [500, { error: 'erro interno' }]);
  } finally { bancoFora = false; }
  assert.equal(log.mock.callCount(), ROTAS_DO_PAINEL.length + 1);
});

test('cabeçalhos básicos presentes e sem x-powered-by', async () => {
  const { headers } = await s.pedir('/');
  assert.equal(headers.get('x-powered-by'), null);
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
});

test('toda resposta manda a CSP de csp.js, sem script embutido nem eval', async () => {
  // página, arquivo, painel, login, API, evento, redirecionamento, pasta e 404
  for (const rota of ['/', '/mapa.html', '/css/shared.css', '/admin', '/admin/login', '/admin/api/summary', '/css', '/nao-existe', '/admin/nao-existe']) {
    assert.equal((await s.pedir(rota)).headers.get('content-security-policy'), csp.texto, rota);
  }
  assert.equal((await s.enviar('/api/event', '{json quebrado')).headers.get('content-security-policy'), csp.texto, 'erro no evento');
  const script = csp.texto.split('; ').find(d => d.startsWith('script-src '));
  assert.ok(script, 'falta script-src na política');
  assert.doesNotMatch(script, /'unsafe-inline'|'unsafe-eval'/);
});

test('o painel não monta HTML a partir de texto', () => {
  const codigo = fs.readFileSync(path.join(RAIZ, 'admin', 'painel.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  assert.match(codigo, /function el\(/, 'o script do painel mudou de lugar: aponte este teste para ele');
  assert.doesNotMatch(codigo, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|createContextualFragment/,
    'dado do banco entra no painel só pela função el(), como texto');
});

test('o tracker só manda tipos que o servidor aceita', async () => {
  const tracker = fs.readFileSync(path.join(RAIZ, 'public/js/tracker.js'), 'utf8');
  const tipos = new Set([...tracker.matchAll(/track\('([a-z_]+)'/g)].map(m => m[1]));
  assert.deepEqual([...tipos].sort(), ['click', 'page_exit', 'pageview', 'scroll', 'section_time']);
  const value = { page_exit: { seconds: 1 }, section_time: { seconds: 1 }, scroll: { depth: 25 } };
  for (const type of tipos) {
    assert.equal((await s.enviar('/api/event', { type, value: value[type] ?? null })).status, 204, type);
  }
});

test('robots.txt e sitemap.xml respondem, e o sitemap só cita páginas que existem', async () => {
  const robots = await s.pedir('/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /^Sitemap: https:\/\/1e2turnos\.up\.railway\.app\/sitemap\.xml$/m);
  const mapa = await s.pedir('/sitemap.xml');
  assert.equal(mapa.status, 200);
  const enderecos = [...(await mapa.text()).matchAll(/<loc>https:\/\/1e2turnos\.up\.railway\.app(\/[^<]*)<\/loc>/g)].map(m => m[1]);
  assert.deepEqual(enderecos, ['/', '/2turno.html', '/mapa.html', '/analise.html', '/privacidade.html']);
  for (const rota of enderecos) assert.equal((await s.pedir(rota)).status, 200, rota);
});

// Travas que encerram o processo. Rodam numa pasta temporária para nenhum .env ser lido,
// e a DATABASE_URL aponta para uma porta fechada: nem com defeito alcançam um banco.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const os = require('node:os');
const path = require('node:path');

const DATABASE_URL = 'postgres://teste:teste@127.0.0.1:1/teste';

function rodar(arquivo, env, args = []) {
  const limpo = { ...process.env };
  for (const nome of ['ADMIN_PASSWORD', 'SECRET', 'NODE_ENV', 'DATABASE_URL', 'NODE_TEST_CONTEXT']) delete limpo[nome];
  return spawnSync(process.execPath, [path.join(__dirname, '..', arquivo), ...args],
    { cwd: os.tmpdir(), env: { ...limpo, PORT: '0', ...env }, encoding: 'utf8', timeout: 15000 });
}

for (const [env, falta] of [
  [{}, 'ADMIN_PASSWORD, SECRET'],
  [{ SECRET: 'falso' }, 'ADMIN_PASSWORD'],
  [{ ADMIN_PASSWORD: 'falsa' }, 'SECRET'],
  [{ ADMIN_PASSWORD: ' ', SECRET: 'falso' }, 'ADMIN_PASSWORD']
]) {
  test(`em produção, com ${JSON.stringify(env)}, o servidor recusa subir e diz o que falta`, () => {
    const r = rodar('server.js', { NODE_ENV: 'production', ...env });
    assert.equal(r.status, 1);
    assert.ok(r.stderr.includes(`não sobe em produção sem: ${falta}.`), r.stderr);
  });
}

test('o seed recusa sem a flag', () => {
  const r = rodar('scripts/seed_analytics.js', { DATABASE_URL });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Nada foi apagado.*--sim-apagar-tudo[\s\S]*apaga TODOS os registros/);
  assert.equal(r.stdout.includes('Connecting'), false);
});

test('o seed recusa em produção, mesmo com a flag', () => {
  const r = rodar('scripts/seed_analytics.js', { DATABASE_URL, NODE_ENV: 'production' }, ['--sim-apagar-tudo']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Nada foi apagado.*NODE_ENV=production/);
});

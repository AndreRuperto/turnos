// Roda como em produção: é o proxy da Railway que informa o IP, em X-Real-IP.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { subirApp } = require('./apoio');

let s;
before(async () => { s = await subirApp({ env: { NODE_ENV: 'production' } }); });
after(() => s.fechar());

test('o limite de eventos por IP dispara e não atinge outro IP', async () => {
  const lote = Array.from({ length: 50 }, () => ({ type: 'click', target: 'x' }));
  const deA = { 'X-Real-IP': '192.0.2.1' };
  for (let i = 0; i < 6; i++) assert.equal((await s.enviar('/api/event', lote, deA)).status, 204);
  assert.equal((await s.enviar('/api/event', { type: 'click' }, deA)).status, 429);
  assert.equal(s.gravacoes().length, 6);
  assert.equal((await s.enviar('/api/event', { type: 'click' }, { 'X-Real-IP': '192.0.2.2' })).status, 204);
});

test('o IP não vai para o banco', () => {
  assert.doesNotMatch(JSON.stringify(s.consultas), /192\.0\.2\./);
});

test('o login trava depois de 10 senhas erradas, até para a senha certa', async () => {
  const deA = { 'X-Real-IP': '192.0.2.3' };
  for (const password of ['errada', '', null, 7, ['senha-falsa-de-teste'], 'changeme', 'a', 'b', 'c', 'd']) {
    assert.equal((await s.enviar('/admin/login', { password }, deA)).status, 401);
  }
  const certa = { password: 'senha-falsa-de-teste' };
  assert.equal((await s.enviar('/admin/login', certa, deA)).status, 429);
  const outro = await s.enviar('/admin/login', certa, { 'X-Real-IP': '192.0.2.4' });
  assert.equal(outro.status, 200);
  assert.match(outro.headers.get('set-cookie'), /HttpOnly; SameSite=Strict; .*Secure/);
});

test('HSTS presente em produção', async () => {
  assert.match((await s.pedir('/')).headers.get('strict-transport-security'), /max-age=31536000/);
});

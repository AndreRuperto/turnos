// O banco é de mentira: guarda linhas e aplica o DELETE por data, como o Postgres faria.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { subirApp } = require('./apoio');

const DIA = 24 * 60 * 60 * 1000;
const AGORA = Date.UTC(2026, 11, 26, 12);
let linhas = [];
let s;
let limparAntigos;
let iniciarLimpeza;

before(async () => {
  s = await subirApp({
    responder: (sql, params) => {
      if (!sql.startsWith('DELETE')) return { rows: [{ n: 0 }] };
      assert.equal(sql, 'DELETE FROM events WHERE created_at < $1');
      const antes = linhas.length;
      linhas = linhas.filter(l => !(l.created_at < params[0]));
      return { rowCount: antes - linhas.length };
    }
  });
  ({ limparAntigos, iniciarLimpeza } = require('../server.js'));
});
after(() => s.fechar());

const linha = (nome, idade) => ({ nome, created_at: new Date(AGORA - idade) });

test('apaga o que passou de 90 dias e mantém o que está no prazo', async () => {
  linhas = [linha('de hoje', 0), linha('89 dias', 89 * DIA), linha('90 dias exatos', 90 * DIA),
    linha('90 dias e 1 ms', 90 * DIA + 1), linha('um ano', 365 * DIA)];
  assert.equal(await limparAntigos(AGORA), 2);
  assert.deepEqual(linhas.map(l => l.nome), ['de hoje', '89 dias', '90 dias exatos']);
  assert.equal(await limparAntigos(AGORA), 0);
});

test('o servidor limpa ao subir', async () => {
  linhas = [{ nome: 'antiga', created_at: new Date(Date.now() - 91 * DIA) }, { nome: 'nova', created_at: new Date() }];
  await iniciarLimpeza();
  assert.deepEqual(linhas.map(l => l.nome), ['nova']);
});

test('o painel não oferece período maior que o prazo', async () => {
  const login = await s.enviar('/admin/login', { password: 'senha-falsa-de-teste' });
  const cookie = login.headers.get('set-cookie').split(';')[0];
  for (const [range, esperado] of [['90d', '90 days'], ['all', '24 hours']]) {
    await s.pedir(`/admin/api/pages?range=${range}`, { headers: { cookie } });
    assert.deepEqual(s.consultas.at(-1).params, [esperado], range);
  }
});

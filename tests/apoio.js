// Sobe o app numa porta livre, com um Postgres de mentira que só guarda as consultas.
const pg = require('pg');

async function subirApp({ responder = () => ({ rows: [] }), env = {} } = {}) {
  const consultas = [];
  pg.Pool = class {
    async query(sql, params) {
      consultas.push({ sql, params });
      return responder(sql, params);
    }
  };
  Object.assign(process.env, {
    DATABASE_URL: 'postgres://teste:teste@127.0.0.1:1/teste',
    ADMIN_PASSWORD: 'senha-falsa-de-teste',
    SECRET: 'segredo-falso-de-teste',
    ...env
  });
  const { app } = require('../server.js');
  const servidor = await new Promise(ok => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  const base = `http://127.0.0.1:${servidor.address().port}`;
  const enviar = (rota, corpo, headers = {}) => fetch(base + rota, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo)
  });
  return {
    consultas,
    gravacoes: () => consultas.filter(c => c.sql.startsWith('INSERT')),
    pedir: (rota, opcoes) => fetch(base + rota, { redirect: 'manual', ...opcoes }),
    enviar,
    fechar: () => new Promise(ok => { servidor.close(ok); servidor.closeAllConnections(); })
  };
}

module.exports = { subirApp };

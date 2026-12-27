require('dotenv').config();
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const { Pool } = require('pg');
const csp = require('./csp');

const app = express();
const PORT = process.env.PORT || 3000;
const PRODUCAO = process.env.NODE_ENV === 'production';

// --- Segredos: em produção são obrigatórios; fora dela, sorteados a cada partida ---
function lerSegredo(nome) {
  const valor = process.env[nome];
  if (valor && valor.trim()) return valor;
  if (PRODUCAO) return null;
  const sorteado = crypto.randomBytes(32).toString('hex');
  console.warn(`${nome} não definida: usando um valor aleatório, que muda a cada partida.`);
  return sorteado;
}

const ADMIN_PASSWORD = lerSegredo('ADMIN_PASSWORD');
const SECRET = lerSegredo('SECRET');
const faltando = Object.entries({ ADMIN_PASSWORD, SECRET }).filter(([, v]) => !v).map(([nome]) => nome);
if (faltando.length) {
  console.error(`O servidor não sobe em produção sem: ${faltando.join(', ')}. Defina nas variáveis do serviço e suba de novo.`);
  process.exit(1);
}

// Postgres
const pool = process.env.DATABASE_URL
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: PRODUCAO ? { rejectUnauthorized: false } : false })
  : null;

// Init DB
let tabelaPronta = Promise.resolve();
if (pool) {
  tabelaPronta = pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      type TEXT NOT NULL,
      page TEXT,
      target TEXT,
      referrer TEXT,
      utm_source TEXT,
      device TEXT,
      session_id TEXT,
      value JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `).catch(err => console.error('DB init error:', err));
  pool.query(`
    CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
    CREATE INDEX IF NOT EXISTS idx_events_created ON events(created_at);
    CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id);
    CREATE INDEX IF NOT EXISTS idx_events_page ON events(page);
  `).catch(() => {});
} else {
  console.log('No DATABASE_URL — tracking disabled');
}

// --- Retenção: o registro de visita com mais de DIAS_DE_RETENCAO dias é apagado, sem volta ---
const DIAS_DE_RETENCAO = 90;
const UMA_HORA = 60 * 60 * 1000;

async function limparAntigos(agora = Date.now()) {
  if (!pool) return 0;
  const corte = new Date(agora - DIAS_DE_RETENCAO * 24 * UMA_HORA);
  const { rowCount } = await pool.query('DELETE FROM events WHERE created_at < $1', [corte]);
  return rowCount || 0;
}

// Roda ao subir e de hora em hora. Só o servidor de verdade chama (ver o fim do arquivo).
function iniciarLimpeza() {
  const limpar = () => limparAntigos()
    .then(n => { if (n) console.log(`Retenção: ${n} registros com mais de ${DIAS_DE_RETENCAO} dias apagados.`); })
    .catch(err => console.error('Erro ao apagar registros antigos:', err));
  setInterval(limpar, UMA_HORA).unref();
  return tabelaPronta.then(limpar);
}

// Períodos do painel. O maior é o prazo de retenção: não existe nada mais antigo para mostrar.
const PERIODOS = { '24h': '24 hours', '7d': '7 days', '30d': '30 days', '90d': `${DIAS_DE_RETENCAO} days` };

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', csp.texto);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (PRODUCAO) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  next();
});

app.use(express.json({ limit: '10kb' }));

// --- Limites por IP (só em memória: o IP nunca vai para o banco nem para o log) ---
function ipDoCliente(req) {
  // Na Railway a conexão chega do proxy, que informa o visitante em X-Real-IP.
  return (PRODUCAO && req.get('x-real-ip')) || req.socket.remoteAddress || 'desconhecido';
}

function criarLimite({ janelaMs, maximo }) {
  const contas = new Map();
  const conta = ip => {
    const atual = contas.get(ip);
    return atual && atual.ate > Date.now() ? atual : null;
  };
  return {
    estourou: (ip, custo = 1) => (conta(ip)?.total || 0) + custo > maximo,
    somar(ip, custo = 1) {
      const atual = conta(ip);
      if (atual) { atual.total += custo; return; }
      contas.delete(ip);
      if (contas.size >= 10000) {
        for (const [k, v] of contas) if (v.ate <= Date.now()) contas.delete(k);
        if (contas.size >= 10000) contas.delete(contas.keys().next().value);
      }
      contas.set(ip, { total: custo, ate: Date.now() + janelaMs });
    }
  };
}

const limiteEventos = criarLimite({ janelaMs: 60 * 1000, maximo: 300 });
const limiteLogin = criarLimite({ janelaMs: 15 * 60 * 1000, maximo: 10 });

function erroInterno(res, onde, err) {
  console.error(`${onde}:`, err);
  res.status(500).json({ error: 'erro interno' });
}

// --- Auth helpers ---
function makeToken() {
  const expires = Date.now() + 24 * 60 * 60 * 1000;
  const sig = crypto.createHmac('sha256', SECRET).update(String(expires)).digest('hex');
  return `${expires}.${sig}`;
}

function checkToken(token) {
  if (!/^\d{13}\.[0-9a-f]{64}$/.test(token || '')) return false;
  const [expires, sig] = token.split('.');
  if (Date.now() > Number(expires)) return false;
  const expected = crypto.createHmac('sha256', SECRET).update(expires).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'));
}

function senhaCorreta(senha) {
  if (typeof senha !== 'string') return false;
  // O hash iguala os tamanhos, que o timingSafeEqual exige.
  const hash = texto => crypto.createHash('sha256').update(texto).digest();
  return crypto.timingSafeEqual(hash(senha), hash(ADMIN_PASSWORD));
}

function parseCookies(header) {
  const cookies = {};
  (header || '').split(';').forEach(c => {
    const [k, v] = c.trim().split('=');
    if (k) cookies[k] = v;
  });
  return cookies;
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  if (checkToken(cookies.admin_token)) return next();
  res.status(401).json({ error: 'unauthorized' });
}

app.use('/admin', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// --- Public: Event tracking ---
// Os tipos que o public/js/tracker.js manda e, quando há, o número que cada um traz em value.
const TIPOS_DE_EVENTO = { pageview: null, click: null, page_exit: 'seconds', section_time: 'seconds', scroll: 'depth' };
const CAMPOS_DE_TEXTO = { page: 200, target: 200, referrer: 500, utm_source: 100, device: 20, session_id: 50 };
const MAX_SEGUNDOS = 24 * 60 * 60;

// Devolve os parâmetros do INSERT, ou null se o evento não for válido.
function lerEvento(e) {
  if (!e || typeof e !== 'object' || !Object.hasOwn(TIPOS_DE_EVENTO, e.type)) return null;

  const textos = [];
  for (const [campo, tamanho] of Object.entries(CAMPOS_DE_TEXTO)) {
    const texto = e[campo] ?? '';
    if (typeof texto !== 'string' || texto.includes('\0')) return null;
    textos.push(texto.slice(0, tamanho));
  }

  const medida = TIPOS_DE_EVENTO[e.type];
  if (!medida) return [e.type, ...textos, null];
  let numero = e.value?.[medida];
  if (!Number.isInteger(numero)) return null;
  if (medida === 'depth' && ![25, 50, 75, 100].includes(numero)) return null;
  if (medida === 'seconds') numero = Math.min(Math.max(numero, 0), MAX_SEGUNDOS);
  return [e.type, ...textos, JSON.stringify({ [medida]: numero })];
}

app.post('/api/event', async (req, res) => {
  const recebidos = Array.isArray(req.body) ? req.body : [req.body];
  if (!recebidos.length || recebidos.length > 50) return res.status(400).json({ error: 'mande de 1 a 50 eventos' });

  const ip = ipDoCliente(req);
  if (limiteEventos.estourou(ip, recebidos.length)) return res.status(429).json({ error: 'eventos demais, espere um minuto' });
  limiteEventos.somar(ip, recebidos.length);

  const eventos = recebidos.map(lerEvento);
  if (eventos.includes(null)) return res.status(400).json({ error: 'evento inválido' });
  if (!pool) return res.status(204).end();

  try {
    let i = 1;
    const values = eventos.map(campos => `(${campos.map(() => `$${i++}`).join(',')})`);
    await pool.query(
      `INSERT INTO events (type,page,target,referrer,utm_source,device,session_id,value) VALUES ${values.join(',')}`,
      eventos.flat()
    );
    res.status(204).end();
  } catch (err) { erroInterno(res, 'Erro ao gravar evento', err); }
});

// --- Admin: Login ---
app.post('/admin/login', (req, res) => {
  const ip = ipDoCliente(req);
  if (limiteLogin.estourou(ip)) return res.status(429).json({ error: 'tentativas demais, espere 15 minutos' });
  if (senhaCorreta(req.body.password)) {
    const token = makeToken();
    res.setHeader('Set-Cookie', `admin_token=${token}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=86400${PRODUCAO ? '; Secure' : ''}`);
    res.json({ ok: true });
  } else {
    limiteLogin.somar(ip);
    res.status(401).json({ error: 'senha incorreta' });
  }
});

// --- Admin: Data API ---
app.get('/admin/api/summary', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';

  try {
    const [visitors, pageviews, avgTime, bounceRate] = await Promise.all([
      pool.query(`SELECT COUNT(DISTINCT session_id) as n FROM events WHERE type='pageview' AND created_at > NOW() - $1::interval`, [interval]),
      pool.query(`SELECT COUNT(*) as n FROM events WHERE type='pageview' AND created_at > NOW() - $1::interval`, [interval]),
      pool.query(`SELECT AVG((value->>'seconds')::float) as n FROM events WHERE type='page_exit' AND created_at > NOW() - $1::interval`, [interval]),
      pool.query(`
        SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE cnt = 1) / NULLIF(COUNT(*), 0), 1) as n
        FROM (SELECT session_id, COUNT(*) as cnt FROM events WHERE type='pageview' AND created_at > NOW() - $1::interval GROUP BY session_id) s
      `, [interval])
    ]);
    res.json({
      visitors: Number(visitors.rows[0].n),
      pageviews: Number(pageviews.rows[0].n),
      avg_time: Math.round(Number(avgTime.rows[0].n) || 0),
      bounce_rate: Number(bounceRate.rows[0].n) || 0
    });
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/referrers', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';
  try {
    const r = await pool.query(`
      SELECT COALESCE(NULLIF(referrer,''), 'direto') as source, COUNT(*) as visits, COUNT(DISTINCT session_id) as sessions
      FROM events WHERE type='pageview' AND created_at > NOW() - $1::interval
      GROUP BY source ORDER BY visits DESC LIMIT 20
    `, [interval]);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/utm', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';
  try {
    const r = await pool.query(`
      SELECT COALESCE(NULLIF(utm_source,''), 'none') as source, COUNT(DISTINCT session_id) as sessions
      FROM events WHERE type='pageview' AND created_at > NOW() - $1::interval
      GROUP BY source ORDER BY sessions DESC LIMIT 10
    `, [interval]);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/devices', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';
  try {
    const r = await pool.query(`
      SELECT COALESCE(NULLIF(device,''), 'unknown') as device, COUNT(DISTINCT session_id) as sessions
      FROM events WHERE type='pageview' AND created_at > NOW() - $1::interval
      GROUP BY device ORDER BY sessions DESC
    `, [interval]);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/pages', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';
  try {
    const r = await pool.query(`
      SELECT page, COUNT(*) as views, COUNT(DISTINCT session_id) as sessions
      FROM events WHERE type='pageview' AND created_at > NOW() - $1::interval
      GROUP BY page ORDER BY views DESC
    `, [interval]);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/scroll', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';
  try {
    const r = await pool.query(`
      SELECT page, (value->>'depth')::int as depth, COUNT(*) as n
      FROM events WHERE type='scroll' AND created_at > NOW() - $1::interval
      GROUP BY page, depth ORDER BY page, depth
    `, [interval]);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/clicks', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';
  try {
    const r = await pool.query(`
      SELECT target, COUNT(*) as clicks
      FROM events WHERE type='click' AND created_at > NOW() - $1::interval
      GROUP BY target ORDER BY clicks DESC LIMIT 30
    `, [interval]);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/sections', requireAdmin, async (req, res) => {
  const range = req.query.range || '24h';
  const interval = PERIODOS[range] || '24 hours';
  try {
    const r = await pool.query(`
      SELECT target as section, ROUND(AVG((value->>'seconds')::float)) as avg_time, COUNT(DISTINCT session_id) as visitors
      FROM events WHERE type='section_time' AND created_at > NOW() - $1::interval
      GROUP BY target ORDER BY visitors DESC
    `, [interval]);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

app.get('/admin/api/live', requireAdmin, async (req, res) => {
  try {
    const r = await pool.query(`
      SELECT type, page, target, device, created_at FROM events ORDER BY created_at DESC LIMIT 50
    `);
    res.json(r.rows);
  } catch (err) { erroInterno(res, req.path, err); }
});

// --- Admin: páginas (ficam fora de public/) ---
const logado = req => checkToken(parseCookies(req.headers.cookie).admin_token);

app.get('/admin', (req, res) => {
  if (!logado(req)) return res.redirect('/admin/login');
  res.sendFile(path.join(__dirname, 'admin.html'), { cacheControl: false });
});

app.get('/admin/login', (req, res) => {
  if (logado(req)) return res.redirect('/admin');
  res.sendFile(path.join(__dirname, 'admin-login.html'), { cacheControl: false });
});

// Os scripts das duas páginas, fora de public/ e do HTML (a CSP proíbe script embutido).
app.get('/admin/painel.js', requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'painel.js'), { cacheControl: false });
});

// Aberta: a tela de login precisa dela antes de entrar.
app.get('/admin/login.js', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'login.js'), { cacheControl: false });
});

// --- Static files (must be last) ---
// redirect: false e o 404 próprio: as respostas prontas do Express trocam a CSP do site por outra.
app.use(express.static(path.join(__dirname, 'public'), { maxAge: PRODUCAO ? '1h' : 0, redirect: false }));
app.use((req, res) => res.status(404).type('text').send('Página não encontrada'));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'requisição inválida' });
  erroInterno(res, req.path, err);
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`turnos listening on :${PORT}`));
  iniciarLimpeza();
}

module.exports = { app, limparAntigos, iniciarLimpeza };

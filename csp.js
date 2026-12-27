// Política de segurança de conteúdo (CSP) do site, num lugar só.
// Quem usa: o server.js (manda em toda resposta) e o scripts/testar_tela.py (roda `node csp.js`). Decisão em docs/adr/001-csp.md.
// style-src fica com 'unsafe-inline' porque há estilos montados em texto pelas páginas (ver o plano do lote 5).
const politica = {
  'default-src': ["'self'"],
  'script-src': ["'self'", 'https://unpkg.com'],
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://unpkg.com'],
  'font-src': ['https://fonts.gstatic.com'],
  // upload.wikimedia.org: as bandeiras dos estados no mapa (public/mapa.html)
  'img-src': ["'self'", 'data:', 'https://server.arcgisonline.com', 'https://upload.wikimedia.org'],
  'connect-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'frame-ancestors': ["'self'"]
};

const texto = Object.entries(politica).map(([diretiva, fontes]) => `${diretiva} ${fontes.join(' ')}`).join('; ');

module.exports = { politica, texto };

if (require.main === module) console.log(texto);

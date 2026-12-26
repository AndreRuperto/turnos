const test = require('node:test');
const assert = require('node:assert');
const { politica, texto } = require('../csp');

test('a CSP não aceita script embutido, eval nem objeto', () => {
  assert.ok(!politica['script-src'].includes("'unsafe-inline'"), "tire 'unsafe-inline' de script-src: mova o script para um .js");
  assert.ok(!politica['script-src'].includes("'unsafe-eval'"), "tire 'unsafe-eval' de script-src");
  assert.deepStrictEqual(politica['object-src'], ["'none'"]);
  assert.match(texto, /(^|; )script-src 'self' https:\/\/unpkg\.com(;|$)/);
});

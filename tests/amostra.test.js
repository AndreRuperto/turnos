const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const RAIZ = path.join(__dirname, '..');
const GERADOR = path.join('docs', 'design', 'gerar_amostra.py');

// No Windows o comando é "python"; no Linux do CI, "python3".
const python = ['python', 'python3'].find((cmd) => spawnSync(cmd, ['--version']).status === 0);

// O gerador lê o script do mapa, os tokens e o modelo. Quando um deles muda de lugar ou de formato,
// ele quebra sem ninguém ver, porque só roda à mão. Este teste roda o gerador a cada `npm test`.
test('o gerador da amostra roda e a amostra gravada está em dia', { skip: !python && !process.env.CI && 'sem Python nesta máquina' }, () => {
  assert.ok(python, 'o CI precisa de Python para rodar o gerador da amostra');
  const r = spawnSync(python, ['-I', '-X', 'utf8', GERADOR, '--conferir'], { cwd: RAIZ, encoding: 'utf8' });
  assert.strictEqual(r.status, 0,
    `python ${GERADOR.replace(/\\/g, '/')} --conferir falhou:\n${r.stderr || r.stdout}\n` +
    'Se foi erro do script, ele lê public/js/pagina-mapa.js, docs/design/tokens.css e docs/design/amostra.modelo.html: ' +
    'ajuste o gerador ao formato novo. Se a amostra está desatualizada, rode python docs/design/gerar_amostra.py e faça commit.');
});

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const PUBLIC = path.join(__dirname, '..', 'public');
const ler = (f) => fs.readFileSync(path.join(PUBLIC, f), 'utf8');
const PAGINAS = ['index.html', '2turno.html', 'mapa.html', 'analise.html', 'data/politicos.json', 'data/politicos.js'];
// Número do candidato no TSE em 2026: código da UF + 00025 + cinco dígitos.
const CANDIDATO = /(?<!\d)\d{1,2}00025\d{5}(?!\d)/g;

test('todo candidato citado nas páginas tem a foto guardada no site', () => {
  const ids = new Set(PAGINAS.flatMap((p) => ler(p).match(CANDIDATO) || []));
  assert.ok(ids.size > 800, `só ${ids.size} candidatos achados: o formato do número mudou?`);
  const faltam = [...ids].filter((id) => !fs.existsSync(path.join(PUBLIC, 'assets', 'fotos', `${id}.jpg`)));
  assert.deepStrictEqual(faltam, [], 'rode: python scripts/fotos.py baixar');
});

test('nenhuma página busca foto no servidor do TSE', () => {
  const culpadas = [...PAGINAS, 'politico.html'].filter((p) => ler(p).includes('divulga/rest/arquivo/img'));
  assert.deepStrictEqual(culpadas, [], "use 'assets/fotos/<id>.jpg'");
});

test('politicos.json e politicos.js apontam para a foto do próprio candidato', () => {
  const daTela = new Function(`${ler('data/politicos.js')};return POLITICOS`)();
  for (const dados of [JSON.parse(ler('data/politicos.json')), daTela]) {
    for (const [id, p] of Object.entries(dados)) assert.strictEqual(p.foto, `assets/fotos/${id}.jpg`);
  }
});

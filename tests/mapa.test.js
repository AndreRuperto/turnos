const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const { ler } = require('./pagina');

const codigo = ler('js/pagina-mapa.js').replace(/\r/g, '');
const cena = { corDoPartido: () => 'neutra' };
vm.createContext(cena);
vm.runInContext(['placar', 'elColor'].map((f) => codigo.match(new RegExp(`^function ${f}\\([\\s\\S]*?^}`, 'm'))[0]).join('\n'), cena);

test('quase empate mostra casas até a diferença aparecer', () => {
  const { pres_2t: uf } = JSON.parse(ler('data/turnos_data.json'));
  const soma = (n) => ['ac', 'am', 'ap', 'pa', 'ro', 'rr', 'to'].reduce((t, u) => t + uf[u].votos[n], 0);
  const norte = cena.placar(soma('13'), soma('22'), soma('13') + soma('22'));
  assert.deepStrictEqual([norte.nome, norte.l, norte.f], ['Lula', '50,01', '49,99']);
  assert.strictEqual(cena.placar(60, 40, 100).maior, '60,0');
});

test('nenhum município mostra o mesmo número dos dois lados, a não ser no empate', () => {
  const { features } = JSON.parse(ler('data/mun_geo.json'));
  let empates = 0;
  for (const { properties: p } of features) {
    if (!p.d || !(p.d[2] + p.d[3])) continue;
    const r = cena.placar(p.d[2], p.d[3], p.d[2] + p.d[3]);
    assert.strictEqual(r.l === r.f, p.d[2] === p.d[3], `${p.n} (${p.u})`);
    if (r.empate) empates++;
  }
  assert.ok(empates > 0, 'Marquinho (PR) empatou em 1.530 votos: o caso saiu dos dados');
});

test('empate não tem vencedor nem cor de candidato', () => {
  const r = cena.placar(1530, 1530, 3060);
  assert.deepStrictEqual([r.nome, r.maior], ['Empate', '50,0']);
  assert.doesNotMatch(r.cor, /candidato/);
  assert.strictEqual(cena.elColor(1530, 1530), 'neutra');
});

const test = require('node:test');
const assert = require('node:assert');
const vm = require('node:vm');
const { ler, lerPagina, scriptDaPagina } = require('./pagina');

const br = (n) => n.toLocaleString('pt-BR');

// Monta a página com um documento de mentira e devolve o que ela escreveu em cada id.
function abrir() {
  const ids = {};
  // Qualquer método ou propriedade que a página use e não importe aqui devolve outro elemento de mentira.
  const elemento = () => new Proxy(Object.assign(() => elemento(), { innerHTML: '', textContent: '', style: {}, dataset: {}, querySelectorAll: () => [] }),
    { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : elemento()) });
  // O script pode usar document.addEventListener ou querySelector: o que não está aqui vira elemento de mentira.
  const proprio = { getElementById: (id) => (ids[id] ??= elemento()), querySelectorAll: () => [], createElement: elemento, body: elemento() };
  const document = new Proxy(proprio, { get: (o, k) => (k in o || typeof k === 'symbol' ? o[k] : elemento()) });
  // Funções que vêm de shared.js e boletim.js e que o teste não precisa executar.
  const pagina = { document, window: elemento(), addEventListener() {}, makeSortable() {}, avisarFalha() {},
    corDoPartido: () => '#000', corDoEspectro: () => '#000', fetch: () => new Promise(() => {}) };
  vm.createContext(pagina);
  const formatos = ler('js/shared.js').match(/^function (fmt\w*|escH)\(.*$/gm).join('\n');
  // O script da análise está embutido no HTML ou em js/pagina-analise.js.
  const embutidos = [...ler('analise.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const externo = scriptDaPagina('analise.html');
  const script = [...embutidos, ...(externo ? [ler(externo)] : [])].find((s) => s.includes('function renderAll'));
  assert.ok(script, 'não achei renderAll nem no HTML nem em js/pagina-analise.js');
  vm.runInContext(`${formatos}\n${script}`, pagina);
  vm.runInContext(`TRANSF=${ler('data/transferencia.json')};D=comExterior(${ler('data/turnos_data.json')});renderAll()`, pagina);
  return ids;
}

test('os totais da análise são os da página do 2º turno', () => {
  const ids = abrir();
  const segundo = lerPagina('2turno.html');
  const [, lula, flavio, soma] = segundo.match(/Lula ganhou ([\d.]+) votos entre os turnos e Flávio, ([\d.]+)\. A soma, ([\d.]+),/);
  assert.strictEqual(ids['st-dl'].textContent, `+${lula}`);
  assert.strictEqual(ids['st-db'].textContent, `+${flavio}`);
  assert.match(ids['mig-fontes-bars'].innerHTML, new RegExp(`Total: <strong>${soma.replaceAll('.', '\\.')}<`));
  assert.ok(ids['abs-grid'].innerHTML.includes('21,08% → 19,22%'));
  assert.ok(segundo.includes('21,08%') && segundo.includes('19,22%'));
});

test('cada candidato tem um número só de votos na análise', () => {
  const ids = abrir();
  const modelo = JSON.parse(ler('data/transferencia.json')).model_a2;
  for (const [n, c] of Object.entries(modelo)) {
    if (/^\d+$/.test(n)) assert.ok(ids['mig-bars'].innerHTML.includes(`>${br(c.votes_total)}<`), `${c.name}: ${br(c.votes_total)}`);
  }
});

test('as tabelas por UF têm as 27 UFs e o exterior', () => {
  const ids = abrir();
  for (const t of ['migRows', 'crescRows2', 'absRows', 'partRows', 'bnRows']) {
    assert.strictEqual(ids[t].innerHTML.match(/<tr>/g).length, 28, t);
    assert.ok(ids[t].innerHTML.includes('<th scope="row">Exterior</th>'), t);
  }
});

test('a estimativa não é apresentada como certeza', () => {
  assert.doesNotMatch(lerPagina('analise.html'), /certeza máxima|confirma alta confiança|migraram para o Lula/);
});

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

test('pesquisas do 2º turno: o cartão conta os acertos e bate com a tabela e a frase', () => {
  const ids = abrir();
  const linhas = ids['pollRows2t'].innerHTML.match(/<tr>.*?<\/tr>/g);
  const certos = linhas.filter((l) => l.includes('✓ Acertou')).map((l) => l.match(/<th[^>]*>([^<]+)</)[1]);
  assert.strictEqual(linhas.length, 13);
  assert.deepStrictEqual(certos, ['Vox Brasil', 'Colectta']);
  assert.ok(ids['poll-summary'].innerHTML.includes(`<dd>${certos.length} de ${linhas.length}</dd>`));
  assert.doesNotMatch(lerPagina('analise.html'), /Todos os institutos de pesquisa erraram/);
});

test('gráfico do 2º turno: só votos válidos, dentro do quadro e com Lula + Flávio = 100', () => {
  const pontos = [...abrir()['poll-dotplot'].innerHTML.matchAll(/class="ponto" style="left:([\d.-]+)%;top:([\d.-]+)%" aria-label="([^"]+)"/g)];
  assert.strictEqual(pontos.length, 25);
  for (const [, x, y, txt] of pontos) {
    assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, txt);
    const [lula, flavio] = [...txt.split('Resultado')[0].matchAll(/([\d]+,\d)%/g)].map((m) => Number(m[1].replace(',', '.')));
    assert.ok(Math.abs(lula + flavio - 100) < 0.11, txt);
  }
  const textos = pontos.map((p) => p[3]);
  assert.ok(textos.some((t) => t.startsWith('Datafolha, 22/10/2026: Lula 50,0%, Flávio 50,0%')));
  // a primeira Quaest do 2º turno saiu em 14/10
  assert.ok(!textos.some((t) => t.startsWith('Quaest, 07/10')));
});

test('municípios que mais mudaram: 30 de cada lado, sem limite de 10 por UF', () => {
  const { swings } = JSON.parse(ler('data/turnos_data.json'));
  const flavio = swings.slice(30);
  assert.strictEqual(swings.length, 60);
  assert.strictEqual(flavio.filter((s) => s.uf === 'rs').length, 15);
  assert.ok(flavio.every((s) => s.swing > 0) && swings.slice(0, 30).every((s) => s.swing < 0));
});

test('senadores: os dois percentuais de cada UF saem do mesmo total de votos', () => {
  const lista = ler('js/pagina-index.js').match(/var SEN = (\[[\s\S]*?\n?\]);/)[1];
  const sen = vm.runInNewContext(lista);
  assert.strictEqual(sen.length, 27);
  for (const [uf, , , p1, , , p2, v1, v2] of sen) {
    assert.ok(p1 + p2 <= 100 && v1 >= v2, uf);
    assert.ok(Math.abs((v1 / p1) / (v2 / p2) - 1) < 0.001, `${uf}: ${v1}/${p1} e ${v2}/${p2}`);
  }
});

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ler = f => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
const css = ler('css/boletim.css');

test('boletim.css não escreve cor: só usa tokens', () => {
  const achadas = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|--escala-/gi);
  assert.strictEqual(achadas, null, 'use var(--cor-…) de css/tokens.css; cor nova entra em docs/design/tokens.json');
});

test('toda variável de cor antiga do shared.css está ligada a um token', () => {
  const raiz = ler('css/shared.css').match(/:root\{([\s\S]*?)\}/)[1];
  const antigas = [...raiz.matchAll(/(--[\w-]+):#/g)].map(m => m[1]);
  assert.ok(antigas.length > 10);
  const soltas = antigas.filter(v => !new RegExp(v + ':var\\(--cor-').test(css));
  assert.deepStrictEqual(soltas, [], 'ligue estas variáveis no :root do boletim.css');
});

test('a página do 2º turno não depende de script de outro site', () => {
  assert.deepStrictEqual(ler('2turno.html').match(/<script[^>]+src="https?:[^"]+"/g), null);
});

test('nenhuma página usa o nome antigo, e toda página se chama Turnos', () => {
  for (const f of fs.readdirSync(path.join(__dirname, '..', 'public')).filter(f => f.endsWith('.html'))) {
    assert.ok(!/1turno/i.test(ler(f)), `${f}: troque "1turno" por "Turnos" (repositório: github.com/AndreRuperto/turnos)`);
    assert.match(ler(f), /<title>[^<]+ · Turnos<\/title>/, `${f}: o título termina em "· Turnos"`);
  }
});

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const { converter, ORIGEM, DESTINO } = require('../scripts/tokens_site.js');

test('os tokens do site são os de docs/design', () => {
  const site = fs.readFileSync(DESTINO, 'utf8').replace(/\r\n/g, '\n');
  assert.strictEqual(site, converter(fs.readFileSync(ORIGEM, 'utf8')), 'rode: node scripts/tokens_site.js');
});

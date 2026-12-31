// Las cabeceras de seguridad con que se publica la app (vercel.json).
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const v = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'vercel.json'), 'utf8'));
const todas = Object.fromEntries((v.headers.find(h => h.source === '/(.*)') || { headers: [] }).headers.map(h => [h.key, h.value]));

test('todas las páginas llevan las cabeceras de seguridad', () => {
  assert.equal(todas['X-Content-Type-Options'], 'nosniff');
  assert.equal(todas['X-Frame-Options'], 'SAMEORIGIN');
  assert.match(todas['Content-Security-Policy'], /frame-ancestors 'self'/);
  assert.match(todas['Strict-Transport-Security'], /max-age=\d{8}/);
});

test('la política que está a prueba permite el servidor de cuentas de app/config.js', () => {
  const api = fs.readFileSync(path.join(__dirname, 'config.js'), 'utf8').match(/'(https:\/\/[^']+)'/)[1];
  assert.ok(todas['Content-Security-Policy-Report-Only'].includes(api), `falta ${api} en connect-src`);
});

test('fuera de main no se publica nada', () => assert.deepEqual(v.git.deploymentEnabled, { main: true, '*': false, '*/**': false }));

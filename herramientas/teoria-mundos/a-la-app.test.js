// Lo que la app abre tiene que ser lo mismo que la muestra: si cambias una lección o el lector, corre node herramientas/teoria-mundos/a-la-app.js.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const A = require('./a-la-app.js'), P = require('../../app/pizarra/indice.js'), D = path.join(__dirname, '../../app/mundos');

test('lo armado en app/mundos está al día', () => {
  for (const id of A.TODO) assert.ok(fs.readFileSync(path.join(D, `${id}.js`), 'utf8') === A.armar(id), `app/mundos/${id}.js quedó viejo: corre node herramientas/teoria-mundos/a-la-app.js`);
  assert.deepEqual(fs.readdirSync(D).filter(f => f !== 'abrir.js').sort(), A.TODO.map(id => `${id}.js`).sort());
});

test('cada lección armada está en la lista del salón, y cada una de la lista está armada', () => {
  assert.deepEqual(Object.keys(A.LECCIONES).sort(), P.LISTA.filter(q => q.muestra || q.mundo).map(q => q.id).sort());
});

test('las reglas de estilo de una lección no salen de su caja', () => {
  for (const q of Object.values(A.LECCIONES)) {
    const css = A.estilo(fs.readFileSync(path.join(__dirname, '../..', q.css), 'utf8')).replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
    for (const [, sel] of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) for (const s of sel.trim().split(/,(?![^(]*\))/)) if (s.trim() && s.trim()[0] !== '@') assert.match(s, /^\s*\.mundo-l/, `«${s.trim()}» toca toda la app`);
    assert.ok(!/\dv[hw]\b/.test(css), 'el alto y el ancho son los de la caja');
  }
});

test('una lección solo recuerda la velocidad de lectura y no pide nada de afuera', () => {
  for (const id of A.TODO) { const t = fs.readFileSync(path.join(D, `${id}.js`), 'utf8'); for (const [, k] of t.matchAll(/localStorage\.setItem\(([^,]+),/g)) assert.match(k, /^'(dos-comas-vel|mundo-)'/, id); assert.ok(!/sessionStorage|indexedDB/.test(t), id); assert.ok(!/src\s*=\s*\\?["']https?:/.test(t), id); }
});

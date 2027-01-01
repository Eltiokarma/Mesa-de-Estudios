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

test('antes de empezar, cada lección dice su pregunta', () => {
  for (const k of Object.keys(A.LECCIONES)) if (k !== 'comas') { const u = require('./armar.js').PAGINAS[k === 'cebolla' ? 'osmosis' : k].suyos.find(f => /leccion-/.test(f)), L = require(`./${u}.js`); assert.ok((L.enunciado || '').length > 30, k); }
});

test('dos lecciones pueden llamar igual a una frase: cada una habla solo con su voz', () => {
  const M = path.join(__dirname, '../../app/'), abrir = fs.readFileSync(M + 'mundos/abrir.js', 'utf8'), sala = fs.readFileSync(M + 'sala/cascara.js', 'utf8'), ids = k => Object.keys(require(`./leccion-${k}.js`).frases);
  assert.ok(ids('energia').some(id => ids('rosa-mundo').includes(id)), 'si ya no se repite ningún nombre, esta prueba sobra');
  assert.match(abrir, /for \(const a of sonando\.splice\(0\)\) a\.pause\(\)/, 'al salir a media frase, se calla');
  assert.match(abrir, /propio\.VOZ3 = op\.voz \|\| \{\}/); assert.match(sala, /Mundos\.abrir\(caja\(\), q\.id, \{ voz,/);
});

test('ninguna grabación entra al repositorio, que es público', () => {
  for (const id of A.TODO) assert.ok(!/SUQz[A-Za-z0-9+/]{200}/.test(fs.readFileSync(path.join(D, `${id}.js`), 'utf8')), id);
  assert.deepEqual(fs.readdirSync(path.join(D, '../pizarra/voz')).filter(f => f !== 'voces.json' && !/\.md$/.test(f)), []);
});

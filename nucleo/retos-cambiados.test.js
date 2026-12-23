// Etapa 19, tanda 2 (23 dic 2026): retos de mesa que conservan su posición y cambiaron de contenido. Los logros se guardan
// por posición (lab.logradas[mesa] = [k]), así que el de antes no puede contar para el reto de hoy.
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./avance.js');

const IE = 'fisica.induccion-electromagnetica';
const plano = x => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t !== undefined ? x.t : Object.values(x)) : x === undefined || x === null ? '' : String(x));
const estado = lab => ({ teoria: { [IE]: { lab } } });

test('los dos retos de Inducción que cambiaron siguen en su posición, con el texto de hoy', () => {
  const lab = require('../contenido/teoria/fisica/induccion-electromagnetica.js').laboratorio, reto = (m, k) => lab.find(x => x.id === m).invitaciones[k];
  assert.match(plano(reto('espira-sombra-3d', 3).texto), /igual de grande que de frente, pero negativo/);
  assert.match(plano(reto('espira-gira', 2).texto), /45° y el campo al máximo/);
  for (const [m, k] of [['espira-sombra-3d', 3], ['espira-gira', 2]]) assert.equal(typeof reto(m, k).logrado, 'function');
});

test('el logro y la ayuda del reto de antes salen de la lista y quedan guardados; los demás retos no se tocan', () => {
  const est = estado({ mesa: 'espira-gira', logradas: { 'espira-sombra-3d': [0, 3, 4], 'espira-gira': [2], 'barra-libre': [2, 3] },
    ayudas: { 'espira-sombra-3d': { 1: 2 }, 'espira-gira': { 2: 1, 3: 2 }, 'flujo-tiempo': { 2: 2, 3: 1 } } });
  assert.equal(A.migrar(est), true);
  const lab = est.teoria[IE].lab;
  assert.deepEqual(lab.logradas, { 'espira-sombra-3d': [0, 4], 'espira-gira': [], 'barra-libre': [2, 3] });
  assert.deepEqual(lab.ayudas, { 'espira-sombra-3d': { 1: 2 }, 'espira-gira': { 3: 2 }, 'flujo-tiempo': { 2: 2, 3: 1 } });
  assert.deepEqual(lab.retosAntes, { 'espira-sombra-3d': { logradas: [3], ayudas: {} }, 'espira-gira': { logradas: [2], ayudas: { 2: 1 } } });
  assert.equal(lab.mesa, 'espira-gira'); assert.equal(est.retosIE19, 1);
});

test('una sola vez: el reto de hoy, logrado después, ya no se quita', () => {
  const est = estado({ logradas: { 'espira-gira': [2] } });
  A.migrar(est);
  assert.deepEqual(est.teoria[IE].lab.logradas['espira-gira'], []);
  est.teoria[IE].lab.logradas['espira-gira'].push(2); est.teoria[IE].lab.logradas['espira-sombra-3d'] = [3];
  const una = JSON.stringify(est);
  assert.equal(A.migrar(est), false); assert.equal(JSON.stringify(est), una);
});

test('sin laboratorio guardado, o sin esos retos, solo queda la marca', () => {
  for (const est of [{}, { teoria: {} }, { teoria: { [IE]: {} } }, estado({}), estado({ logradas: { 'espira-gira': [0, 1, 3] }, ayudas: {} })]) {
    const antes = JSON.stringify(est.teoria);
    A.migrar(est);
    assert.equal(JSON.stringify(est.teoria), antes); assert.equal(est.retosIE19, 1);
  }
});

// Pruebas de nucleo/tendencias3d.js (Mesa 6, «La maqueta de las tendencias»): los datos coinciden con los del repo, las
// cuentas se rehacen a mano y las tendencias y excepciones son las del examen.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('./tendencias3d.js');
const Atomo = require('../plantillas/atomo-y-tabla/motor.js');
const Datos = require('./kit/tabla/datos.js');

test('los 34 representativos de los periodos 1 a 5, uno por casilla', () => {
  assert.equal(T.ELEMENTOS.length, 34);
  const casillas = new Set(T.ELEMENTOS.map(e => `${e.periodo},${e.grupo}`));
  assert.equal(casillas.size, 34);
  for (const e of T.ELEMENTOS) assert.ok(T.GRUPOS.includes(e.grupo));
  assert.deepEqual(T.ELEMENTOS.filter(e => e.periodo === 1).map(e => e.s), ['H', 'He']);
});

test('radio, EI y EN del H al Kr: los del motor del átomo (y de la unidad)', () => {
  for (const e of T.ELEMENTOS.filter(x => x.Z <= 36)) {
    assert.equal(e.radio, Atomo.RADIO[e.Z], `radio de ${e.s}`);
    assert.equal(e.ei, Atomo.EI[e.Z], `EI de ${e.s}`);
    assert.equal(e.en, Atomo.EN[e.Z], `EN de ${e.s}`);
  }
});

test('EI y EN de los 34: las de la tabla viva (NIST y Pauling); los gases nobles, sin EN', () => {
  for (const e of T.ELEMENTOS) {
    const d = Datos.ELEMENTOS.find(x => x.Z === e.Z);
    assert.equal(d.simbolo, e.s);
    assert.equal(e.ei, d.ei.kj, `EI de ${e.s}`);
    assert.equal(Math.round(e.ei), Math.round(d.ei.ev * 96.48533));
    if (e.noble) assert.equal(e.en, null); else assert.equal(e.en, d.en, `EN de ${e.s}`);
  }
});

test('AE: las de la unidad, y null donde no hay anión estable', () => {
  const UNIDAD = { 1: 73, 3: 60, 6: 122, 8: 141, 9: 328, 11: 53, 14: 134, 15: 72, 16: 200, 17: 349, 19: 48, 35: 325 };
  for (const [z, v] of Object.entries(UNIDAD)) assert.equal(T.valor('ae', +z), v);
  for (const z of [2, 4, 7, 10, 12, 18, 36, 54]) assert.equal(T.valor('ae', z), null);
  assert.equal(T.numero('ae', 17), '−349 kJ/mol');
  assert.equal(T.numero('ae', 7), 'sin anión');
});

test('tendencias: el radio y el carácter metálico, abajo a la izquierda; la EI y la EN, arriba a la derecha', () => {
  assert.equal(T.elemento(T.extremo('radio', true)).s, 'Rb');
  assert.equal(T.elemento(T.extremo('radio', false)).s, 'He');
  assert.equal(T.elemento(T.extremo('ei', true)).s, 'He');
  assert.equal(T.elemento(T.extremo('ei', false)).s, 'Rb');
  assert.equal(T.elemento(T.extremo('en', true)).s, 'F');
  assert.equal(T.elemento(T.extremo('ae', true)).s, 'Cl');
  assert.equal(T.elemento(T.extremo('metal', true)).s, 'Rb');
  // En cada grupo, el radio crece hacia abajo; en cada periodo, baja hacia la derecha (sin excepciones en esta tabla).
  assert.deepEqual(T.excepciones('radio'), []);
});

test('excepciones de examen: EI de N > O y de Be > B; AE de Cl > F', () => {
  const ei = T.excepciones('ei').map(x => `${x.a}-${x.b}`);
  for (const par of ['4-5', '7-8', '12-13', '15-16']) assert.ok(ei.includes(par), par);
  assert.ok(!ei.includes('20-31'), 'el Ca y el Ga no son vecinos');
  assert.deepEqual(T.destacadas('ei').map(x => [x.a, x.b]), [[7, 8], [4, 5]]);
  assert.deepEqual(T.destacadas('ae')[0], { a: 9, b: 17, eje: 'grupo' });
  assert.ok(1402 > 1314 && T.valor('ei', 7) > T.valor('ei', 8));
});

test('alturas: proporcionales al valor, la más alta mide HMAX; el carácter metálico va de 0 (He) a 1 (Rb)', () => {
  assert.equal(T.alto('radio', 37), T.HMAX);
  assert.ok(Math.abs(T.alto('radio', 11) - T.HMAX * 190 / 265) < 1e-12);
  assert.equal(T.alto('en', 2), null);
  assert.equal(T.valor('metal', 2), 0);
  assert.equal(T.valor('metal', 37), 1);
  assert.ok(Math.abs(T.valor('metal', 11) - (2372 - 496) / (2372 - 403)) < 1e-12);
});

test('la ola empieza donde la propiedad es baja y termina donde es alta', () => {
  assert.equal(T.ola('radio', 2), 0);       // helio: arriba a la derecha
  assert.equal(T.ola('radio', 37), 1);      // rubidio: abajo a la izquierda
  assert.equal(T.ola('ei', 37), 0);
  assert.equal(T.ola('ei', 2), 1);
});

test('escena: casos, rótulos con el número de la lectura y foco', () => {
  for (const p of T.IDS) for (const k of T.ORDEN_CASOS) {
    const e = T.escena({ p, caso: k });
    assert.equal(e.columnas.length, 34);
    assert.ok(e.rotulos.length <= 4);
    if (k === 'toda') assert.ok(e.columnas.every(c => c.foco));
    for (const r of e.rotulos) assert.ok(e.columnas.find(c => c.Z === r.Z).foco, `${p} ${k}`);
  }
  const nacl = T.escena({ p: 'radio', caso: 'na-cl' });
  assert.deepEqual(nacl.rotulos.map(r => r.texto), ['Na 190 pm', 'Cl 79 pm']);
  assert.deepEqual(T.escena({ p: 'en', caso: 'f-i' }).rotulos.map(r => r.texto), ['F 3,98', 'I 2,66']);
  assert.equal(T.ganador('radio', 11, 17), 11);
  assert.equal(T.ganador('ei', 11, 17), 17);
  assert.match(T.escena({ p: 'ei', caso: 'toda' }).alt, /la más alta es helio \(2372 kJ\/mol\)/);
});

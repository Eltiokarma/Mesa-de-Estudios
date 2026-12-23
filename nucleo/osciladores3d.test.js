// Pruebas de nucleo/osciladores3d.js: cada caso de la mesa con un cálculo independiente (fórmulas escritas aquí, no
// las del motor del MAS).
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('./osciladores3d.js');

const cerca = (a, b, tol = 1e-9, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} ≠ ${b}`);
const TP = (m, k) => 2 * Math.PI * Math.sqrt(m / k);

test('resorte acostado: T = 2π√(m/k), sale de +A y vuelve a +A a cada período', () => {
  const v = { caso: 'acostado', m: 0.5, k: 50, A: 8, t: 0 };
  const e = O.escena(v), o = e.osc[0];
  cerca(o.T, TP(0.5, 50));
  cerca(o.x, 0.08);
  assert.equal(o.vueltas, 0);
  const T = o.T;
  cerca(O.escena(Object.assign({}, v, { t: T / 4 })).osc[0].x, 0, 1e-9, 'a T/4 pasa por el centro');
  cerca(O.escena(Object.assign({}, v, { t: T / 2 })).osc[0].x, -0.08, 1e-9, 'a T/2 está en −A');
  const tarde = O.escena(Object.assign({}, v, { t: 3 * T + 0.01 })).osc[0];
  assert.equal(tarde.vueltas, 3);
  cerca(tarde.fraccion, 0.01 / T, 1e-9);
});

test('la amplitud no cambia el período', () => {
  for (const A of [4, 8, 12]) cerca(O.periodo({ caso: 'acostado', m: 1, k: 100, A }), TP(1, 100));
});

test('resorte colgado: δ = m·g/k depende del lugar; T no', () => {
  const lima = O.escena({ caso: 'colgado', lugar: 'lima', m: 1, k: 50, A: 8, t: 0 }).osc[0];
  const luna = O.escena({ caso: 'colgado', lugar: 'luna', m: 1, k: 50, A: 8, t: 0 }).osc[0];
  cerca(lima.deq, 1 * 9.782 / 50);
  cerca(luna.deq, 1 * 1.6 / 50);
  cerca(lima.T, luna.T);
  cerca(lima.T, TP(1, 50));
  cerca(lima.estiramiento, lima.deq - 0.08, 1e-12, 'arriba, en +A, el resorte está menos estirado');
});

test('serie y paralelo: k/2 y 2k, cada uno junto a un resorte solo', () => {
  const s = O.escena({ caso: 'serie', m: 1, k: 100, A: 8, t: 0 });
  const p = O.escena({ caso: 'paralelo', m: 1, k: 100, A: 8, t: 0 });
  cerca(s.osc[0].keq, 50); cerca(p.osc[0].keq, 200);
  cerca(s.osc[0].T, TP(1, 50)); cerca(p.osc[0].T, TP(1, 200));
  cerca(s.osc[1].T, TP(1, 100)); cerca(p.osc[1].T, TP(1, 100));
  cerca(s.osc[0].T / p.osc[0].T, 2, 1e-12, 'en serie tarda el doble que en paralelo');
  assert.equal(s.osc[1].id, 'referencia');
});

test('péndulo: T = 2π√(L/g), sin la masa; fuera de Lima va junto al de Lima', () => {
  const lima = O.escena({ caso: 'pendulo', lugar: 'lima', L: 1, m: 0.5, t: 0 });
  assert.equal(lima.osc.length, 1);
  cerca(lima.T, 2 * Math.PI * Math.sqrt(1 / 9.782));
  cerca(lima.osc[0].theta, 8, 1e-9);
  cerca(O.periodo({ caso: 'pendulo', lugar: 'lima', L: 1, m: 2 }), lima.T, 1e-12, 'la masa no cambia T');
  const luna = O.escena({ caso: 'pendulo', lugar: 'luna', L: 1, m: 0.5, t: 0 });
  assert.equal(luna.osc.length, 2);
  cerca(luna.osc[0].T, 2 * Math.PI * Math.sqrt(1 / 1.6));
  cerca(luna.osc[1].T, lima.T);
  const jul = O.periodo({ caso: 'pendulo', lugar: 'juliaca', L: 1 });
  assert.ok(jul > lima.T && jul - lima.T < 0.002, 'Juliaca: apenas una milésima más');
});

test('sombra de un giro: la sombra de la clavija es la posición del bloque con la misma ω', () => {
  for (const t of [0, 0.1, 0.37, 1.2]) {
    const o = O.escena({ caso: 'sombra', m: 0.5, k: 50, A: 12, t }).osc[0];
    cerca(o.sombra, o.x, 1e-12);
    cerca(Math.hypot(o.clavija[0], o.clavija[1]), 0.12, 1e-12, 'la clavija gira en un círculo de radio A');
    cerca(o.x, 0.12 * Math.cos(Math.sqrt(50 / 0.5) * t), 1e-12);
  }
});

test('qué controles usa cada caso', () => {
  assert.deepEqual(O.usa('pendulo').sort(), ['L', 'lugar', 'm']);
  assert.ok(!O.usa('acostado').includes('lugar'));
  assert.equal(O.CASOS.length, 6);
});

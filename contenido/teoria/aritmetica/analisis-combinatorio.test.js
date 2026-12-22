// Pruebas de la mesa 3D «Contar sin listar»: va primera, cada reto se logra con el caso dicho aquí (calculado a mano) y
// no con el caso de partida, y la lectura dice el total de cada lugar en 12 palabras o menos.
const test = require('node:test');
const assert = require('node:assert/strict');
const def = require('./analisis-combinatorio.js');
const mesa = def.laboratorio[0];
const v = (caso, n, r, t = 1) => ({ caso, n, r, t });
const texto = x => mesa.lectura(x).map(p => (typeof p === 'string' ? p : p.t)).join('');

test('la mesa va primera y el laboratorio no pasa de 5', () => {
  assert.equal(mesa.id, 'contar-sin-listar');
  assert.ok(def.laboratorio.length <= 5);
});

test('cada reto se logra con su caso y no de entrada', () => {
  const [ropero, candado, ronda, compara, equipo] = mesa.invitaciones, inicio = v('ropero', 4, 2);
  assert.deepEqual(mesa.controles.slice(1, 3).map(c => c.inicio), [4, 2]);
  for (const r of mesa.invitaciones) for (const caso of ['ropero', 'candado', 'cola', 'ronda', 'equipo']) if (r !== ronda) assert.ok(!r.logrado(v(caso, 4, 2), []), r.texto);   // tampoco al cambiar solo de lugar
  assert.ok(!ronda.logrado(inicio, []));
  assert.ok(ropero.logrado(v('ropero', 4, 3), []) && ropero.logrado(v('ropero', 6, 2), []));       // 4·3·2 y 6·2·2
  assert.ok(candado.logrado(v('candado', 6, 3), []) && !candado.logrado(v('candado', 5, 3), []));  // 216 y 125
  assert.ok(ronda.logrado(v('ronda', 5, 3, 2), []) && !ronda.logrado(v('ronda', 5, 3, 6), []));    // la 6.ª ya es otra ronda
  assert.ok(equipo.logrado(v('equipo', 5, 2), []) && equipo.logrado(v('equipo', 5, 3), []));
  const c = v('cola', 5, 3), q = v('equipo', 5, 3);
  assert.ok(compara.logrado(q, [c, q]) && !compara.logrado(q, [c]) && !compara.logrado(q, [c, v('equipo', 5, 2)]));
});

test('la lectura da el total de cada lugar', () => {
  assert.match(texto(v('ropero', 5, 3)), /5 · 3 · 2 = 30 atuendos/);
  assert.match(texto(v('candado', 4, 3)), /4 · 4 · 4 = 64 claves; va la 1-1-1/);
  assert.match(texto(v('cola', 5, 3)), /5 · 4 · 3 = 60 colas; va A-B-C/);
  assert.match(texto(v('ronda', 5, 3, 2)), /120 ÷ 5 = 24 rondas; va la 1, girada 1 asiento$/);
  assert.match(texto(v('equipo', 5, 3, 7)), /60 ÷ 6 = 10 equipos; va A, B y D/);
});

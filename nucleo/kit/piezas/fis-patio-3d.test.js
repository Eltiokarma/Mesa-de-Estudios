// Pruebas de la pieza «fis-patio-3d»: el respaldo plano (sin WebGL 2, en Node y en las miniaturas) dibuja lo que calcula
// nucleo/tiro3d.js con el motor de tiro parabólico; el alt lo dice con sus números; girar no cambia la figura; la
// animación solo mueve (misma forma en cada t); cada escenario cabe en el presupuesto de docs/3d.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-patio-3d.js');
const T = require('../../tiro3d.js');

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['fis-patio-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo dibuja el camino, las marcas ya pasadas de las dos sombras y los rótulos en su color', () => {
  const r = T.escena({ caso: 'cancha', v0: 20, ang: 30, t: 1.2 });
  const s = P.dibujar(r.datos);
  assert.match(s, /^<svg/);
  assert.equal((s.match(/class="kit-marca"/g) || []).length, 2 * 2);           // 0,5 s y 1 s, en el piso y en la pared
  assert.match(s, /class="kit-camino"[^>]*stroke="var\(--c-f, #6b3dbd\)"/);    // el camino, violeta (posición)
  assert.match(s, /fill="var\(--c-o, #a95300\)"[^>]*>v₀</);                    // v₀ en naranja
  assert.match(s, /fill="var\(--c-f, #6b3dbd\)"[^>]*>x</);
  assert.match(s, /fill="var\(--c-f, #6b3dbd\)"[^>]*>y</);
  assert.match(s, /data-prueba="1"/);                                           // lanzador y pelota: dibujos de prueba
});

test('la marca de 1 s queda en la cima: en la pared, a la misma altura que la pelota a 1 s', () => {
  const d = T.escena({ caso: 'cancha', v0: 20, ang: 30, t: 1.2 }).datos;
  const { p2 } = P.plano(d), marcas = [...P.dibujar(d).matchAll(/class="kit-marca" cx="([\d.]+)" cy="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  const cima = p2(d.caso.pared, 5);                                             // H = 5 m
  assert.ok(marcas.some(([x, y]) => Math.abs(x - cima[0]) < 0.11 && Math.abs(y - cima[1]) < 0.11));
});

test('el alt cuenta lo que calcula el motor', () => {
  assert.match(P.alt(T.escena({ caso: 'azotea', v0: 10, ang: 0, t: 1 }).datos), /cae a 20 m tras 2 s.*Da en el blanco/);
  assert.match(P.alt(T.escena({ caso: 'dos', v0: 10, ang: 37, t: 0 }).datos), /a 53°, cae a 9,6 m/);
  assert.match(P.alt(T.escena({ caso: 'cancha', v0: 10, ang: 0, t: 0 }).datos), /no vuela/);
});

test('el respaldo no depende de la vista: girar solo mueve la cámara', () => {
  const d = T.escena({ caso: 'balcon', v0: 20, ang: 30, t: 2 }).datos;
  assert.equal(P.dibujar(d), P.dibujar(Object.assign({}, d, { vista: { giro: 80, inclinacion: 50 } })));
});

test('forma: la animación solo mueve; cambia al cambiar de escenario', () => {
  for (const caso of T.IDS) {
    const fs = new Set([0, 0.4, 1.7, 6].flatMap(t => [5, 25].flatMap(v0 => T.ANGULOS.map(ang => P.forma(T.escena({ caso, v0, ang, t }).datos)))));
    assert.equal(fs.size, 1, caso);
  }
  assert.notEqual(P.forma(T.escena({ caso: 'cancha', v0: 20, ang: 30, t: 0 }).datos), P.forma(T.escena({ caso: 'dos', v0: 20, ang: 30, t: 0 }).datos));
});

test('cada escenario cabe en el presupuesto (60 objetos) y su respaldo no tiene NaN', () => {
  for (const caso of T.IDS) for (const ang of T.ANGULOS) for (const t of [0, 1, 6]) {
    const d = T.escena({ caso, v0: 25, ang, t }).datos;
    assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)}`);
    assert.doesNotMatch(P.dibujar(d), /NaN|undefined|Infinity/);
  }
});

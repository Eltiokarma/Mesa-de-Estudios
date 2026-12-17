// Pruebas de la pieza «rm-fichas-3d»: el respaldo plano (lo que se ve sin WebGL 2, en las miniaturas y en Node) dibuja
// las casillas, los palitos y los huecos que da el motor (nucleo/transformaciones3d.js); girar la vista no cambia la figura;
// aCasilla deshace el encuadre de la escena.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./rm-fichas-3d.js');
const TR = require('../../transformaciones3d.js');

const ficha = (caso, val) => { const F = TR.ficha(caso, val); return { caso, tablero: TR.TABLERO, ficha: Object.assign({}, F, { pieza: TR.PIEZAS[F.pieza] }), alt: `ficha ${caso}` }; };
// Casillas (columna, fila) de los rectángulos de un grupo del SVG: el respaldo usa casillas de 30 px y margen de 14.
const casillasDe = (s, grupo, k = 30, m = 14) => {
  const g = new RegExp(`<g data-${grupo}="si">(.*?)</g>`).exec(s);
  return g ? [...g[1].matchAll(/<rect x="([\d.]+)" y="([\d.]+)"/g)].map(r => [Math.round((+r[1] - 1 - m) / k), Math.round((+r[2] - 1 - m) / k)]) : [];
};
const ord = cs => cs.map(c => c.join(',')).sort();

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['rm-fichas-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('la ficha y la meta del respaldo son las casillas del motor', () => {
  for (const caso of ['giro', 'espejo', 'dos']) for (const g of [0, 90, 180, 270]) for (const v of [0, 1]) {
    const val = { g, v, x: 3, y: 1 }, d = ficha(caso, val), s = P.dibujar(d), F = TR.ficha(caso, val);
    assert.match(s, /^<svg/); assert.match(s, /data-prueba="si"/); assert.doesNotMatch(s, /NaN|undefined/);
    assert.deepEqual(ord(casillasDe(s, 'ficha')), ord(F.celdas), `${caso} ${g} ${v}`);
    // La esquina marcada, en carmín, es la primera casilla del motor.
    const primera = /<g data-ficha="si"><rect x="([\d.]+)" y="([\d.]+)"[^>]*fill="var\(--c-h/.exec(s);
    assert.ok(primera); assert.deepEqual([Math.round((+primera[1] - 15) / 30), Math.round((+primera[2] - 15) / 30)], F.marcada);
    assert.deepEqual(ord(casillasDe(s, 'meta').slice(0, F.meta.length)), ord(F.meta));
  }
});

test('el espejo de pie: su línea y el reflejo del motor', () => {
  const d = ficha('espejo', { g: 0, v: 0, x: 1, y: 2 }), s = P.dibujar(d);
  assert.match(s, /data-espejo="si"/);
  assert.deepEqual(ord(casillasDe(s, 'reflejo')), ord(TR.ficha('espejo', { g: 0, v: 0, x: 1, y: 2 }).reflejo));
  assert.doesNotMatch(P.dibujar(ficha('giro', { g: 0, v: 0, x: 0, y: 0 })), /data-espejo/);
});

test('la copa: turquesa lo que se queda, carmín lo que se mueve, naranja la copa nueva', () => {
  for (const val of [{ g: 180, v: 0, x: 2, y: 0 }, { g: 0, v: 0, x: 3, y: 0 }, { g: 90, v: 1, x: 6, y: 3 }]) {
    const C = TR.copa(val), s = P.dibujar({ caso: 'fosforos', copa: C, alt: 'copa' });
    assert.equal((s.match(/data-queda="si"/g) || []).length, 4 - C.mover);
    assert.equal((s.match(/data-mueve="si"/g) || []).length, C.mover);
    assert.equal((s.match(/data-nueva="si"/g) || []).length, 4);
    assert.doesNotMatch(s, /NaN|undefined/);
  }
});

test('el papel: la hoja abierta sin los huecos del motor, y la muesca marcada', () => {
  for (const val of [{ g: 0, v: 0, x: 0, y: 0 }, TR.PAPEL.meta, { g: 90, v: 0, x: 3, y: 0 }]) {
    const H = TR.huecos(val), s = P.dibujar({ caso: 'papel', papel: H, alt: 'papel' });
    const papel = /<g fill="currentColor" fill-opacity="0.1" data-papel="si">(.*?)<\/g>/.exec(s)[1];
    assert.equal((papel.match(/<rect/g) || []).length, 64 - H.casillas);
    assert.equal((/data-muesca="si">(.*?)<\/g>/.exec(s)[1].match(/<rect/g) || []).length, 3);
  }
});

test('girar la vista no cambia la figura (el respaldo no depende de la vista)', () => {
  const d = ficha('dos', { g: 90, v: 1, x: 5, y: 2 });
  assert.equal(P.dibujar(d), P.dibujar(Object.assign({}, d, { vista: { giro: 70, inclinacion: 10 } })));
});

test('aCasilla: el centro de la escena es el centro de cada mesa', () => {
  assert.deepEqual(P.aCasilla({ caso: 'giro', tablero: TR.TABLERO }, { x: 0, y: 0, z: 0 }), [4.5, 3]);
  assert.deepEqual(P.aCasilla({ caso: 'fosforos' }, { x: 0, y: 0, z: 0 }), [4.2, 2.4]);
  assert.deepEqual(P.aCasilla({ caso: 'papel' }, { x: 0, y: 0, z: 0 }), [4, 4]);
  assert.deepEqual(P.aCasilla({ caso: 'giro', tablero: TR.TABLERO }, { x: 1, y: 0, z: -1 }), [5.5, 2]);
});

test('el borde de una figura: el contorno de la P tiene 10 lados unitarios (como el rectángulo de 2 por 3)', () => {
  assert.equal(P.borde(TR.PIEZAS.P).length, 10);
  assert.equal(P.borde([[0, 0]]).length, 4);
});

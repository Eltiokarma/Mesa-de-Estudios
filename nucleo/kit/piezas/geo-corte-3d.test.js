// Pruebas de la pieza «geo-corte-3d»: el respaldo plano (lo que se ve sin WebGL 2, en las miniaturas y en Node) dibuja la
// caja y la sección que calcula nucleo/geometria3d.js; el alt nombra la sección con su área.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./geo-corte-3d.js');
const G = require('../../geometria3d.js');

const CUBO = { caja: { a: 2, b: 2, c: 2 }, normal: [0, 1, 0], d: 0 };

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['geo-corte-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('corte horizontal del cubo: un cuadrado de área 4, también en el alt', () => {
  assert.equal(P.corte(CUBO).nombre, 'cuadrado');
  assert.match(P.alt(CUBO), /cuadrado de área 4/);
  const s = P.dibujar(CUBO);
  assert.match(s, /^<svg/);
  assert.equal((s.match(/<line /g) || []).length, 12);          // las 12 aristas
  assert.equal((s.match(/<polygon /g) || []).length, 1);         // la sección
});

test('la sección del respaldo tiene tantos vértices como lados', () => {
  const hex = { caja: { a: 2, b: 2, c: 2 }, normal: [1, 1, 1], d: 0 };
  assert.equal(P.plano(hex).seccion.length, 6);
  assert.equal(P.corte(hex).nombre, 'hexágono regular');
});

test('si el plano no toca la caja, no hay polígono y el alt lo dice', () => {
  const lejos = Object.assign({}, CUBO, { d: 5 });
  assert.equal(P.plano(lejos).seccion.length, 0);
  assert.doesNotMatch(P.dibujar(lejos), /<polygon/);
  assert.match(P.alt(lejos), /no lo corta/);
});

test('girar conserva el largo (la vista no cambia la figura)', () => {
  const v = [0.7, -0.2, 1.1], g = P.girar(v, 40, -25);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  assert.ok(Math.abs(G.seccion(CUBO.caja, CUBO.normal, 0).area - 4) < 1e-9);
});

// ---------- Mesa 3.0: sólidos del catálogo de nucleo/prismas3d.js ----------
const PR = require('../../prismas3d.js');
const SOL = (solido, extra) => Object.assign({ solido, normal: [0, 1, 0], d: 0, abrir: 0 }, extra || {});

test('cada sólido del catálogo: el respaldo dibuja sus aristas y su sección, y el alt dice volumen y sección', () => {
  for (const id of PR.SOLIDOS) {
    const so = PR.solido(id), m = PR.medidas(so), pl = P.plano(SOL(id));
    const aristas = so.caras.reduce((s, fc) => s + fc.length, 0) / 2;
    assert.equal(pl.aristas.length, aristas, `${id} aristas`);
    const s = PR.horizontal(so, 0);
    assert.equal(pl.seccion.length, s.lados, `${id} sección`);
    assert.match(P.alt(SOL(id)), new RegExp(`volumen ${Kit.formatear(m.V, 2)}.*${s.nombre} de área ${Kit.formatear(s.area, 2)}`), id);
  }
});

test('el oblicuo cortado en horizontal deja el mismo cuadrado que el cubo (Cavalieri)', () => {
  assert.equal(P.corte(SOL('oblicuo', { d: 0.6 })).nombre, 'cuadrado');
  assert.ok(Math.abs(P.corte(SOL('oblicuo', { d: 0.6 })).area - P.corte(SOL('cubo', { d: 0.6 })).area) < 1e-9);
});

test('con la plantilla abierta no hay corte: el respaldo dibuja las caras y el alt da el área lateral y total', () => {
  for (const id of PR.SOLIDOS) {
    const so = PR.solido(id), m = PR.medidas(so), d = SOL(id, { abrir: 1 });
    assert.equal(P.corte(d).lados, 0);
    const pl = P.plano(d);
    assert.equal(pl.caras.length, so.caras.length, id);
    assert.equal(pl.seccion.length, 0);
    assert.match(P.alt(d), new RegExp(`desplegado: su plantilla tiene área lateral ${Kit.formatear(m.AL, 2)} y área total ${Kit.formatear(m.AT, 2)}`));
    assert.match(P.dibujar(d), /<polygon/);
  }
  assert.match(P.alt(SOL('cubo', { abrir: 0.5 })), /a medio desplegar/);
});

test('girar la vista no cambia la sección del sólido', () => {
  const a = P.corte(SOL('piramide-6', { normal: [0.3, 1, 0.2], d: 0.2 })), b = P.corte(SOL('piramide-6', { normal: [0.3, 1, 0.2], d: 0.2, vista: { giro: 200, inclinacion: -30 } }));
  assert.equal(a.nombre, b.nombre); assert.ok(Math.abs(a.area - b.area) < 1e-12);
});

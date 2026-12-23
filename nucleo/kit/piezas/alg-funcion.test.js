// Pruebas de la pieza «alg-funcion» (los objetos de «Funciones y sus gráficas»): se dibuja pura, sin NaN ni colores fijos,
// marcada como dibujo de prueba y con su texto alternativo; nunca usa carmín ni verde. Todo texto cabe en el lienzo y
// ningún texto pisa a otro. Fiel: el agua de la jarra llega a la fracción de altura que le toca a sus litros.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-funcion.js');
const def = require('../../../contenido/teoria/algebra/funciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const MUESTRAS = [{}, ...P.constantes.OBJETOS.map(objeto => ({ objeto })), { objeto: 'jarra', litros: 0, capacidad: 3 }, { objeto: 'jarra', litros: 3, capacidad: 3, altura: '18 cm' },
  { objeto: 'cadena', entra: '−5', uno: 'g', medio: '−13', dos: 'f', sale: '−44' }];
const deTeoria = [];
const add = (fg, pieza) => { if (fg && (fg.pieza || pieza) === 'alg-funcion') deTeoria.push(fg.datos); };
for (const i of def.ideas) {
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  i.ejemplos.forEach(e => add(e.figura));
  add(i.regla.dibujo);
  for (let s = 0; s < 60; s++) { add(i.ahoraTu.generar(s).solucion.dibujo); i.resuelve.generar(s).pasos.forEach(p => add(p.dibujo)); }
}
const TODAS = [...MUESTRAS, ...deTeoria];

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  assert.ok(deTeoria.length >= 11, `figuras de la teoría: ${deTeoria.length}`);
  for (const d of TODAS) {
    const a = P.dibujar(d), b = P.dibujar(d);
    assert.equal(a, b, 'pura');
    assert.ok(!/NaN|undefined|Infinity/.test(a), JSON.stringify(d));
    assert.ok(/data-prueba="si"/.test(a));
    assert.ok(/aria-label="[^"]{20,}"/.test(a));
    assert.ok(!/var\(--c-[hd]\)/.test(a));
    assert.ok(!/#[0-9a-f]{3,6}/i.test(a), 'sin colores fijos');
  }
});

test('todo texto cabe en el lienzo y ningún texto pisa a otro', () => {
  for (const d of TODAS) {
    assert.ok(P.cabe(d), `no cabe: ${JSON.stringify(d)}`);
    const t = P.geometria(d).textos;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i], b = t[j], pisa = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      assert.ok(!pisa, `«${a.txt}» pisa a «${b.txt}»: ${JSON.stringify(d)}`);
    }
  }
});

test('fiel: el nivel del agua sube lo mismo por cada litro', () => {
  const n = [0, 1, 2, 3].map(l => P.constantes.nivel({ litros: l, capacidad: 3 }));
  for (let i = 1; i < 4; i++) assert.ok(Math.abs((n[i - 1] - n[i]) - (n[0] - n[1])) < 1e-9 && n[i] < n[i - 1], String(n));
});

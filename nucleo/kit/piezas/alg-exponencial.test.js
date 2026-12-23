// Pruebas de la pieza «alg-exponencial» (los objetos de «Exponenciales y logaritmos»): se dibuja pura, sin NaN ni colores fijos,
// marcada como dibujo de prueba y con su texto alternativo; nunca usa carmín ni verde. Todo texto cabe en el lienzo y
// ningún texto pisa a otro. Fiel: hay tantos trozos como se dice, iguales, y cada barra mide lo que vale.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-exponencial.js');
const def = require('../../../contenido/teoria/algebra/exponenciales-y-logaritmos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const MUESTRAS = [{}, ...P.constantes.OBJETOS.map(objeto => ({ objeto })), ...[2, 4, 8, 16, 32].map(n => ({ objeto: 'trozos', n })), { objeto: 'anio', n: 1, factor: '× 2' }, { objeto: 'anio', n: 4, factor: '× 1,05' }, { objeto: 'anio', n: 12 },
  { objeto: 'vuelta', b: 10, entra: '3', sale: '1000', vuelve: '?' }, { objeto: 'barras', valores: [1, 3, 9, 27], umbral: 9 }];
const deTeoria = [];
const add = (fg, pieza) => { if (fg && (fg.pieza || pieza) === 'alg-exponencial') deTeoria.push(fg.datos); };
for (const i of def.ideas) {
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  i.ejemplos.forEach(e => add(e.figura));
  add(i.regla.dibujo);
  for (let s = 0; s < 60; s++) { add(i.ahoraTu.generar(s).solucion.dibujo); i.resuelve.generar(s).pasos.forEach(p => add(p.dibujo)); }
}
const TODAS = [...MUESTRAS, ...deTeoria];

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  assert.ok(deTeoria.length >= 7, `figuras de la teoría: ${deTeoria.length}`);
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

test('fiel: n trozos iguales, y barras con la altura de su valor', () => {
  const rects = d => [...P.dibujar(d).matchAll(/<rect [^>]*width="([\d.]+)" height="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  // La torta es redonda (auditoría, 23 dic): n cortes desde el centro, con el mismo ángulo entre vecinos, y ningún rectángulo.
  for (const n of [2, 4, 8, 16, 32]) {
    const svg = P.dibujar({ objeto: 'trozos', n }), cortes = [...svg.matchAll(/d="M160 95L([\d.]+) ([\d.]+)"/g)].map(m => Math.atan2(+m[2] - 95, +m[1] - 160));
    assert.equal(cortes.length, n, `trozos ${n}`); assert.ok(!/<rect /.test(svg), 'la torta no es de rectángulos');
    const giro = cortes.map((a, i) => ((cortes[(i + 1) % n] - a + 4 * Math.PI) % (2 * Math.PI)));
    assert.ok(giro.every(g => Math.abs(g - 2 * Math.PI / n) < 0.02), `trozos ${n}: ángulos iguales`);
    assert.match(svg, /torta redonda/);
  }
  const v = [1, 2, 4, 8, 16], h = rects({ objeto: 'barras', valores: v, umbral: 8 }).map(q => q[1]);
  v.forEach((u, i) => assert.ok(Math.abs(h[i] / h[4] - u / 16) < 0.01, `${u}: ${h[i]}`));
});

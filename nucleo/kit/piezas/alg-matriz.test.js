// Pruebas de la pieza «alg-matriz» (los objetos de «Matrices y determinantes»: anaquel, pedido, reja, cambio, matrices y
// bolsas): se dibuja pura, sin NaN ni colores fijos, marcada como dibujo de prueba y con su texto alternativo; nunca usa
// carmín ni verde. Con números (docs/molde-unidad.md §6): todo texto cabe en el lienzo con su margen y ningún texto pisa
// a otro. Se revisan las muestras y todas las figuras de la teoría, también las de los juegos y las de 60 casos de
// «Ahora tú» y «Así se resuelve» por idea.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-matriz.js');
const def = require('../../../contenido/teoria/algebra/matrices-y-determinantes.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const OBJETOS = ['anaquel', 'pedido', 'reja', 'cambio', 'matrices', 'bolsas'];
const MUESTRAS = [{}, ...OBJETOS.map(objeto => ({ objeto })),
  { objeto: 'matrices', bloques: [{ nombre: 'A', color: 'o', filas: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, '·', { nombre: 'B', color: 'i', filas: [[1], [0], [2]] }, '=', { nombre: 'AB', color: 'f', filas: [['?'], ['?'], ['?']] }] },
  { objeto: 'matrices', bloques: [{ nombre: 'A', filas: [[-12, 345], [6, -78]], resalta: [{ f: 0 }, { c: 1, color: 'o' }] }], pie: 'det A = 0' }];
// Toda figura de la teoría con un objeto de esta pieza: la recorre entera y se queda con { datos, estado }.
const figuras = [];
const junta = (v, estado, vistos = new Set()) => {
  if (!v || typeof v !== 'object' || vistos.has(v)) return;
  vistos.add(v);
  if (Array.isArray(v)) { v.forEach(x => junta(x, estado, vistos)); return; }
  if (typeof v.objeto === 'string' && OBJETOS.includes(v.objeto)) { figuras.push({ datos: v, estado }); return; }
  if (v.datos && v.estado && typeof v.datos === 'object') { junta(v.datos, v.estado, vistos); return; }
  for (const [k, x] of Object.entries(v)) if (typeof x !== 'function' && k !== 'laboratorio') junta(x, estado, vistos);
};
for (const i of def.ideas) {
  junta([i.lee, i.ejemplos, i.predice, i.regla], {});
  if (i.mira && i.mira.datos) for (const p of i.mira.pasos) junta(i.mira.datos, p.estado || {});
  const ctr = i.juega.controles || [];
  for (let s = 0; s < 40; s++) {
    const v = Object.fromEntries(ctr.map((c, k) => [c.id, c.opciones ? c.opciones[(s + k) % c.opciones.length].valor : c.min + ((s * (k + 3)) % (Math.round((c.max - c.min) / c.paso) + 1)) * c.paso]));
    junta(i.juega.dibujo(v), {});
    if (i.predice.dibujo) junta(typeof i.predice.dibujo === 'function' ? i.predice.dibujo(v) : i.predice.dibujo, {});
  }
  for (let s = 0; s < 60; s++) { junta(i.ahoraTu.generar(s).dibujo, {}); junta(i.resuelve.generar(s).dibujo, {}); }
}
const TODAS = [...MUESTRAS.map(datos => ({ datos, estado: {} })), ...figuras];

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  assert.ok(figuras.length >= 60, `figuras de la teoría: ${figuras.length}`);
  for (const { datos, estado } of TODAS) {
    const a = P.dibujar(datos, estado), b = P.dibujar(datos, estado);
    assert.equal(a, b, 'pura');
    assert.ok(!/NaN|undefined|Infinity/.test(a), JSON.stringify(datos));
    assert.ok(/data-prueba="si"/.test(a));
    assert.ok(/aria-label="[^"]{20,}"/.test(a), JSON.stringify(datos));
    assert.ok(!/var\(--c-[hd]\)/.test(a));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(a), 'sin colores fijos');
  }
});

test('todo texto cabe en el lienzo con su margen y ningún texto pisa a otro', () => {
  for (const { datos, estado } of TODAS) {
    assert.ok(P.cabe(datos, estado), `no cabe: ${JSON.stringify(datos)}`);
    const t = P.geometria(datos, estado).textos;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i], b = t[j], pisa = a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;
      assert.ok(!pisa, `«${a.txt}» pisa a «${b.txt}»: ${JSON.stringify(datos)}`);
    }
  }
});

test('matrices: una casilla que todavía no llega (desde > corte) sale vacía y el texto alternativo dice «?»', () => {
  const d = { objeto: 'matrices', bloques: [{ nombre: 'A', filas: [[1, { t: 7, desde: 2 }]] }] };
  assert.ok(!P.geometria(d, { corte: 1 }).textos.some(q => q.txt === '7'));
  assert.ok(P.geometria(d, { corte: 3 }).textos.some(q => q.txt === '7'));
  assert.ok(/\?/.test(P.alt(d)));
});

// Pruebas de la pieza «alg-complejo» (el plano complejo y los objetos de «Números complejos»: mapa, molinete, reflejo,
// radar, noria y aspersor): se dibuja pura, sin NaN ni colores fijos ni verde, con su texto alternativo, y los objetos van
// marcados como dibujo de prueba. Con números (docs/molde-unidad.md §6): todo texto cabe en el lienzo con su margen y
// ningún texto pisa a otro. Se revisan las muestras y todas las figuras de la teoría, también las de los juegos y las de
// 60 casos de «Ahora tú» y «Así se resuelve» por idea.
const test = require('node:test');
const assert = require('node:assert/strict');
require('../kit.js');
const P = require('./alg-complejo.js');
const def = require('../../../contenido/teoria/algebra/numeros-complejos.js');

const OBJETOS = ['mapa', 'molinete', 'reflejo', 'radar', 'noria', 'aspersor'];
const MUESTRAS = [{}, ...OBJETOS.map(objeto => ({ objeto })), { objeto: 'mapa', a: -2, b: 3, destino: 'mercado' }, { objeto: 'noria', n: 3, angulo: '?' }, { objeto: 'noria', n: 12 },
  { objeto: 'molinete', giros: 1, antes: 0, arco: true, rotulo: 'un cuarto de vuelta' },
  { ventana: [-5, -6, 7, 5], cada: 2, puntos: [{ x: 1, y: -1, rotulo: 'z₀', color: 'i' }, { x: 4, y: 3, rotulo: 'z', color: 'o' }], segmentos: [{ de: [1, -1], a: [4, 3], color: 'f', rotulo: '5' }], circulos: [{ c: [1, -1], r: 5, color: 'f', discontinua: true, relleno: true }] },
  { ventana: [-4, -4, 4, 4], circulos: [{ r: 1, r2: 3, relleno: true, color: 'f' }], semiplanos: [{ eje: 're', desde: 2, sentido: 1, color: 'i' }] }];
const figuras = [];
const junta = (v, estado, vistos = new Set()) => {
  if (!v || typeof v !== 'object' || vistos.has(v)) return;
  vistos.add(v);
  if (Array.isArray(v)) { v.forEach(x => junta(x, estado, vistos)); return; }
  if (v.pieza === 'alg-complejo' && v.datos && !v.pasos) { figuras.push({ datos: v.datos, estado: v.estado || estado }); return; }
  for (const [k, x] of Object.entries(v)) if (typeof x !== 'function') junta(x, estado, vistos);
};
for (const i of def.ideas) {
  junta([i.lee, i.ejemplos, i.predice, i.regla, i.mundo], {});
  for (const p of i.mira.pasos) figuras.push({ datos: i.mira.datos, estado: p.estado || {} });
  const ctr = i.juega.controles;
  for (let s = 0; s < 150; s++) {
    const v = Object.fromEntries(ctr.map((c, k) => [c.id, c.min + ((s * (k * 4 + 3) + k) % (Math.round((c.max - c.min) / c.paso) + 1)) * c.paso]));
    figuras.push({ datos: i.juega.dibujo(v).datos, estado: {} });
  }
  for (let s = 0; s < 60; s++) { junta(i.ahoraTu.generar(s), {}); junta(i.resuelve.generar(s), {}); }
}
const TODAS = [...MUESTRAS.map(datos => ({ datos, estado: {} })), ...figuras];

test('se dibuja puro, sin NaN, con texto alternativo, sin verde ni colores fijos; los objetos, marcados como prueba', () => {
  assert.ok(figuras.length >= 300, `figuras de la teoría: ${figuras.length}`);
  for (const { datos, estado } of TODAS) {
    const a = P.dibujar(datos, estado), b = P.dibujar(datos, estado);
    assert.equal(a, b, 'pura');
    assert.ok(!/NaN|undefined|Infinity/.test(a), JSON.stringify(datos));
    assert.ok(/aria-label="[^"]{20,}"/.test(a), JSON.stringify(datos));
    assert.ok(!/var\(--c-d\)/.test(a), 'sin verde');
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(a), 'sin colores fijos');
    if (datos.objeto && datos.objeto !== 'plano') assert.ok(/data-prueba="si"/.test(a));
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

test('el plano tiene una sola escala y sus inversas devuelven el punto', () => {
  const g = P.geometria({ ventana: [-2, -4, 6, 5] });
  assert.ok(Math.abs((g.X(1) - g.X(0)) - (g.Y(0) - g.Y(1))) < 1e-9, 'misma escala en los dos ejes');
  assert.ok(Math.abs(g.Xi(g.X(3.5)) - 3.5) < 1e-9 && Math.abs(g.Yi(g.Y(-2.25)) + 2.25) < 1e-9);
});

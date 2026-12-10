// Pruebas de la pieza «alg-region» (el carrito y el plano de «Inecuaciones con dos variables y programación lineal»): se
// dibuja pura, sin NaN ni colores fijos, marcada como dibujo de prueba y con su texto alternativo; nunca usa carmín ni
// verde. Con números (docs/molde-unidad.md §6): todo texto cabe en el lienzo con 4 de margen y ningún texto pisa a otro.
// Fiel: el plano tiene la misma escala en x y en y, y cada punto cae donde dicen sus coordenadas. Se revisan las
// muestras, todas las figuras de la teoría (en cada paso de «Mira») y los juegos en toda su grilla.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-region.js');
const def = require('../../../contenido/teoria/algebra/programacion-lineal.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const CASOS = [[{}, {}], [{ objeto: 'carrito' }, {}], [{ objeto: 'carrito', cartel: { titulo: 'Carga', lineas: ['a lo más', '10 litros', 'en total', 'hoy'] } }, {}],
  [{ termos: { x: 12, y: 10, tope: 12 }, puntos: [{ x: 12, y: 10, guias: true }] }, {}]];
const add = (fg, pieza, estado) => { if (fg && (fg.pieza || pieza) === 'alg-region') CASOS.push([fg.datos, estado || fg.estado || {}]); };
for (const i of def.ideas) {
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  i.ejemplos.forEach(e => add(e.figura));
  add(i.predice.dibujo, i.pieza); add(i.predice.revelar, i.pieza); add(i.regla.dibujo, i.pieza);
  for (const p of i.mira.pasos) CASOS.push([i.mira.datos, p.estado]);
  const ctr = i.juega.controles, vals = c => Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso);
  const rec = (k, v) => { if (k === ctr.length) { CASOS.push([i.juega.dibujo(v).datos, {}]); return; } for (const x of vals(ctr[k])) rec(k + 1, Object.assign({}, v, { [ctr[k].id]: x })); };
  rec(0, {});
  for (let s = 0; s < 40; s++) { add(i.resuelve.generar(s).dibujo, 'alg-region'); const a = i.ahoraTu.generar(s); add(a.dibujo, 'alg-region'); }
}

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  assert.ok(CASOS.length > 400, `figuras: ${CASOS.length}`);
  for (const [d, e] of CASOS) {
    const a = P.dibujar(d, e), b = P.dibujar(d, e);
    assert.equal(a, b, 'pura');
    assert.ok(!/NaN|undefined|Infinity/.test(a), JSON.stringify(d).slice(0, 300));
    assert.ok(/data-prueba="si"/.test(a));
    assert.ok(/aria-label="[^"]{20,}"/.test(a));
    assert.ok(!/var\(--c-[hd]\)/.test(a));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(a), 'sin colores fijos');
  }
});

test('todo texto cabe en el lienzo con su margen y ningún texto pisa a otro', () => {
  for (const [d, e] of CASOS) {
    assert.ok(P.cabe(d, e), `no cabe: ${JSON.stringify(d).slice(0, 400)}`);
    const t = P.geometria(d, e).textos;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i], b = t[j], pisa = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      assert.ok(!pisa, `«${a.txt}» pisa a «${b.txt}»: ${JSON.stringify(d).slice(0, 400)}`);
    }
  }
});

test('el plano tiene la misma escala en los dos ejes y los puntos caen en sus coordenadas', () => {
  for (const ejes of [undefined, { xmin: 0, ymin: 0, xmax: 8, ymax: 8, paso: 2 }, { xmin: -6, ymin: -5, xmax: 6, ymax: 5, paso: 2 }]) {
    const g = P.geometria({ ejes });
    assert.ok(Math.abs((g.X(3) - g.X(1)) - (g.Y(1) - g.Y(3))) < 1e-9, 'una unidad mide lo mismo en x y en y');
    assert.ok(Math.abs(g.Xi(g.X(2.5)) - 2.5) < 1e-9 && Math.abs(g.Yi(g.Y(-1)) + 1) < 1e-9);
  }
  const svg = P.dibujar({ puntos: [{ x: 6, y: 4 }] }), g = P.geometria({});
  assert.ok(svg.includes(`cx="${Math.round(g.X(6) * 100) / 100}"`) || svg.includes(`cx="${g.X(6)}"`), 'el punto (6; 4) en su x');
});

test('el carrito: dos termos, x naranja a la izquierda e y turquesa a la derecha, y el cartel con sus renglones', () => {
  const svg = P.dibujar({ objeto: 'carrito', cartel: { titulo: 'Carga', lineas: ['a lo más', '10 litros'] } });
  assert.ok(/fill="var\(--c-o\)"[^>]*>x litros/.test(svg) && /fill="var\(--c-i\)"[^>]*>y litros/.test(svg));
  assert.ok(svg.includes('>Carga<') && svg.includes('>10 litros<'));
  const t = P.geometria({ objeto: 'carrito' }).textos, x = t.find(q => q.txt === 'x litros'), y = t.find(q => q.txt === 'y litros');
  assert.ok(x.x1 < y.x0, 'x a la izquierda de y');
});

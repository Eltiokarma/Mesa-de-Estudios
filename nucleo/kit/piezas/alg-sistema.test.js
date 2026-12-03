// Pruebas de la pieza «alg-sistema» (los objetos de «Sistemas de ecuaciones»): se dibuja pura, sin NaN ni colores fijos,
// marcada como dibujo de prueba y con su texto alternativo; nunca usa carmín ni verde. Con números (docs/molde-unidad.md
// §6): todo texto cabe en el lienzo con 4 de margen y ningún texto pisa a otro. Fiel: el corral está a escala (el largo
// entre el ancho del dibujo es el largo entre el ancho de los datos) y sus cotas van pegadas a sus lados. Se revisan las
// muestras y todas las figuras de la teoría.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-sistema.js');
const def = require('../../../contenido/teoria/algebra/sistemas-de-ecuaciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const MUESTRAS = [{}, { objeto: 'pizarra' }, { objeto: 'cuaderno' }, { objeto: 'alcancia' }, { objeto: 'corral' }];
for (let l = 1; l <= 10; l++) for (const a of [1, 3, 5, 10]) MUESTRAS.push({ objeto: 'corral', largo: l, ancho: a, rotuloLargo: `x = ${l} m`, rotuloAncho: `y = ${a} m`, centro: `${l * a} m²` });
const deTeoria = [];
for (const i of def.ideas) {
  const add = (fg, pieza) => { if (fg && (fg.pieza || pieza) === 'alg-sistema') deTeoria.push(fg.datos); };
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  i.ejemplos.forEach(e => add(e.figura));
  add(i.predice.dibujo, i.pieza);
  if (i.pieza === 'alg-sistema') for (let x = 5; x <= 9; x++) deTeoria.push(i.juega.dibujo({ x }).datos);
}
const TODAS = [...MUESTRAS, ...deTeoria];

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  assert.ok(deTeoria.length >= 14, `figuras de la teoría: ${deTeoria.length}`);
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

test('todo texto cabe en el lienzo con su margen y ningún texto pisa a otro', () => {
  for (const d of TODAS) {
    assert.ok(P.cabe(d), `no cabe: ${JSON.stringify(d)}`);
    const t = P.geometria(d).textos;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i], b = t[j], pisa = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      assert.ok(!pisa, `«${a.txt}» pisa a «${b.txt}»: ${JSON.stringify(d)}`);
    }
  }
});

test('el corral está a escala, dentro de su recuadro, y cada cota va pegada a su lado', () => {
  for (let l = 1; l <= 10; l++) for (let a = 1; a <= 10; a++) {
    const g = P.geometria({ objeto: 'corral', largo: l, ancho: a, rotuloLargo: 'x', rotuloAncho: 'y' });
    assert.ok(Math.abs(g.w / g.h - l / a) < 1e-9, `${l} × ${a}`);
    assert.ok(g.w <= P.constantes.C_W + 1e-9 && g.h <= P.constantes.C_H + 1e-9);
    const rl = g.textos.find(q => q.txt === 'x'), ra = g.textos.find(q => q.txt === 'y');
    assert.ok(rl.y0 > g.y0 + g.h && rl.y0 - (g.y0 + g.h) < 30, 'la cota del largo, debajo del corral');
    assert.ok(ra.x0 > g.x0 + g.w && ra.x0 - (g.x0 + g.w) < 20, 'la cota del ancho, a su derecha');
  }
});

test('las boletas: dos, cada una con su total y los renglones en el color de su incógnita', () => {
  const svg = P.dibujar({ objeto: 'boletas' });
  assert.equal((svg.match(/Total: S\/ /g) || []).length, 2);
  assert.ok(/fill="var\(--c-o\)"[^>]*>jugo/.test(svg) && /fill="var\(--c-i\)"[^>]*>sándwich/.test(svg));
});

// Lector en frío (3 dic): una raya del cuaderno caía fuera de la hoja y el sándwich era un triángulo que no se reconocía.
test('el cuaderno: todos sus renglones quedan dentro de la hoja (y de 10 a 190)', () => {
  const svg = P.dibujar({ objeto: 'cuaderno', renglones: ['a', 'b', 'c', 'd', 'e'] });
  const ys = [...svg.matchAll(/<line[^>]*y1="([\d.]+)"[^>]*y2="([\d.]+)"/g)].flatMap(m => [+m[1], +m[2]]);
  assert.ok(ys.length >= 5);
  for (const y of ys) assert.ok(y >= 10 && y <= 190, `renglón fuera de la hoja: y = ${y}`);
});

test('el sándwich se dibuja como un pan con relleno: tapa abombada, lechuga, relleno y base', () => {
  const svg = P.dibujar({ objeto: 'boletas' });
  const trozo = svg.slice(svg.indexOf('A7 5'));
  assert.ok(svg.includes('A7 5 0 0 1'), 'la tapa del pan es un arco');
  assert.ok((trozo.match(/<rect /g) || []).length >= 2, 'el relleno y la base del pan');
  assert.ok(/l2 -1\.5l2 1\.5/.test(svg), 'la lechuga en zigzag');
});

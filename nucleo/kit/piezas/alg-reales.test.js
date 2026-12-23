// Pruebas de la pieza «alg-reales» (los objetos de la unidad «Números reales e intervalos»): se dibuja pura, sin NaN ni
// colores fijos, marcada como dibujo de prueba y con su texto alternativo; nunca usa carmín ni verde. Con números
// (docs/molde-unidad.md §6): todo texto cabe en el lienzo con su margen y ningún texto pisa a otro. Fiel: el líquido de
// cada termómetro llega a su lectura en la escala de −10 °C a 10 °C. Se revisan las muestras y todas las figuras de la
// teoría.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-reales.js');
const def = require('../../../contenido/teoria/algebra/numeros-reales.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const MUESTRAS = [{}, { objeto: 'ficha' }, { objeto: 'letreros' }, { objeto: 'balanza' }, { objeto: 'cinta' }];
for (const t1 of [-10, -8, -3, 0, 4, 10]) for (const t2 of [-10, -6, -2, 0, 7, 10]) MUESTRAS.push({ objeto: 'termometros', t1, t2 });
MUESTRAS.push({ objeto: 'letreros', carteles: [{ titulo: 'DIBUJO', lineas: ['De 12 a 16 años'] }] });
MUESTRAS.push({ objeto: 'ficha', titulo: 'FÁBRICA', lineas: ['Piezas de más de 49,5 mm', 'y de menos de 50,5 mm', 'Las demás se reciclan'] });
MUESTRAS.push({ objeto: 'balanza', pantalla: '12,75 kg', precio: 'Papa: S/ 3 el kilo' });
for (const tramo of [[12, 16], [0, 20], [3, 4], [16, 12]]) MUESTRAS.push({ objeto: 'ficha', tramo });
const deTeoria = [];
for (const i of def.ideas) {
  const add = (fg, pieza) => { if (fg && (fg.pieza || pieza) === 'alg-reales') deTeoria.push(fg.datos); };
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  i.ejemplos.forEach(e => add(e.figura));
}
const TODAS = [...MUESTRAS, ...deTeoria];

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  assert.ok(deTeoria.length >= 9, `figuras de la teoría: ${deTeoria.length}`);
  for (const d of TODAS) {
    const a = P.dibujar(d), b = P.dibujar(d);
    assert.equal(a, b, 'pura');
    assert.ok(!/NaN|undefined|Infinity/.test(a), JSON.stringify(d));
    assert.ok(/data-prueba="si"/.test(a));
    assert.ok(/aria-label="[^"]{20,}"/.test(a));
    assert.ok(!/var\(--c-[hd]\)/.test(a));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(a), 'sin colores fijos');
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

test('fiel: el líquido de cada termómetro llega a su lectura, y la lectura dice la temperatura de los datos', () => {
  for (const [t1, t2] of [[-8, -3], [-6, -2], [0, 10], [-10, 4]]) {
    const svg = P.dibujar({ objeto: 'termometros', t1, t2 }), g = P.geometria({ objeto: 'termometros', t1, t2 });
    for (const t of [t1, t2]) assert.ok(svg.includes(`y="${+(116 - t * 6).toFixed(2)}"`), `líquido hasta ${t} °C`);
    const fmt = t => `${t < 0 ? '−' : ''}${Math.abs(t)} °C`;
    assert.ok(g.textos.some(q => q.txt === fmt(t1) && q.color === 'o') && g.textos.some(q => q.txt === fmt(t2) && q.color === 'i'), 'cada lectura con su color');
  }
});

test('ficha con tramo: la cinta va de una medida a la otra sobre la regla, con sus dos números; sin tramo, no hay cinta', () => {
  const X = c => +(26 + c * 13.4).toFixed(2);
  for (const [p, q] of [[12, 16], [3, 4], [0, 20]]) {
    const d = { objeto: 'ficha', tramo: [p, q] }, svg = P.dibujar(d), g = P.geometria(d);
    assert.ok(svg.includes(`<rect x="${X(p)}" y="170" width="${+(X(q) - X(p)).toFixed(2)}"`), `cinta de ${p} a ${q}`);
    for (const c of [p, q]) assert.ok(g.textos.some(t => t.txt === String(c) && t.color === 'o' && Math.abs(t.x - X(c)) < 0.01), `rótulo ${c}`);
    assert.match(svg, new RegExp(`cinta de ${p} cm a ${q} cm`));
  }
  assert.ok(!/y="170"/.test(P.dibujar({ objeto: 'ficha' })));
});

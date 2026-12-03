// Pruebas de la pieza «alg-absoluto» (los objetos de «Valor absoluto y ecuaciones con radicales»): se dibuja pura, sin
// NaN ni colores fijos, marcada como dibujo de prueba y con su texto alternativo; nunca usa carmín ni verde. Con números
// (docs/molde-unidad.md §6): todo texto cabe en el lienzo con 4 de margen y ningún texto pisa a otro. Fiel: la lectura del
// termómetro va a la altura de su temperatura en la escala. Se revisan las muestras y todas las figuras de la teoría.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-absoluto.js');
const def = require('../../../contenido/teoria/algebra/valor-absoluto-y-radicales.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const MUESTRAS = [{}, { objeto: 'paradero' }, { objeto: 'balanza' }, { objeto: 'loseta' }, { objeto: 'terreno' }, { objeto: 'loseta', lado: '?' }, { objeto: 'terreno', lado: '?' }, { objeto: 'sombras' }];
for (const t of [-10, -7, 0, 12, 20]) MUESTRAS.push({ objeto: 'termometro', lecturas: [{ t, rotulo: '' }] });
MUESTRAS.push({ objeto: 'termometro', lecturas: [{ t: -6, rotulo: '5 a. m.' }, { t: 15, rotulo: '1 p. m.' }] });
const deTeoria = [];
for (const i of def.ideas) {
  const add = (fg, pieza) => { if (fg && (fg.pieza || pieza) === 'alg-absoluto') deTeoria.push(fg.datos); };
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  i.ejemplos.forEach(e => add(e.figura));
  add(i.mundo.figura);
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

test('fiel: cada lectura del termómetro va a la altura de su temperatura, y el 0 está marcado', () => {
  for (const t of [-10, -7, 0, 15, 20]) {
    const g = P.geometria({ objeto: 'termometro', lecturas: [{ t, rotulo: '' }] }), y = P.constantes.yT(t);
    const lect = g.textos.find(q => q.txt === `${t < 0 ? '−' + -t : t} °C` && q.ancla === 'end');
    assert.ok(lect && Math.abs(lect.y - 4 - y) < 1e-9, `lectura ${t}`);
  }
  assert.ok(P.constantes.yT(0) > P.constantes.yT(10) && P.constantes.yT(-10) > P.constantes.yT(0), 'más frío, más abajo');
  assert.ok(/stroke-dasharray/.test(P.dibujar({ objeto: 'termometro' })), 'el 0 marcado');
});

test('el paradero tiene dos micros a la misma distancia, uno a cada lado, con sus cotas iguales', () => {
  const svg = P.dibujar({ objeto: 'paradero', distancia: '300 m' });
  const cotas = [...svg.matchAll(/<line x1="([\d.]+)" y1="170" x2="([\d.]+)" y2="170" stroke="var\(--c-i\)"/g)].map(m => +m[2] - +m[1]);
  assert.equal(cotas.length, 2);
  assert.equal(cotas[0], cotas[1]);
  assert.equal(P.geometria({ objeto: 'paradero' }).textos.filter(q => q.txt === '¿aquí?').length, 2);
});

test('las sombras de Vitruvio: las dos marcas a la misma distancia de la varilla y el norte justo en medio (3 dic)', () => {
  const svg = P.dibujar({ objeto: 'sombras' });
  const marcas = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="4"/g)].map(m => [+m[1], +m[2]]);
  assert.equal(marcas.length, 2);
  const d = ([x, y]) => Math.hypot(x - 160, y - 112);
  assert.ok(Math.abs(d(marcas[0]) - d(marcas[1])) < 0.1 && Math.abs(d(marcas[0]) - 72) < 0.1, 'sobre la circunferencia, iguales');
  assert.ok(Math.abs((marcas[0][0] + marcas[1][0]) / 2 - 160) < 0.1, 'el norte (x = 160) en medio');
});

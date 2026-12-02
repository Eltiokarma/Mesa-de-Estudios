// Pruebas de la pieza «alg-limites» (los objetos de la unidad «Inecuaciones»): se dibuja pura, sin NaN ni colores fijos,
// marcada como dibujo de prueba y con su texto alternativo; nunca usa carmín ni verde. Con números (docs/molde-unidad.md
// §6): todo texto cabe en el lienzo con 4 de margen y ningún texto pisa a otro. Fiel: el niño de la regla de estatura
// mide lo que dicen sus datos, en la escala de la regla. Se revisan las muestras y todas las figuras de la teoría.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-limites.js');
const Teoria = require('../../teoria.js');
const def = require('../../../contenido/teoria/algebra/inecuaciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const MUESTRAS = [{}, { objeto: 'ascensor' }, { objeto: 'pelota' }, { objeto: 'caja' }, { objeto: 'recibo' }];
for (let c = 0; c <= 4; c++) MUESTRAS.push({ objeto: 'ascensor', placa: '450 kg', cajas: c });
for (const [min, max] of [[120, 190], [110, 180], [130, 200], [100, 150]]) for (const alto of [100, 140, 150, 200]) MUESTRAS.push({ objeto: 'estatura', min, max, alto });
MUESTRAS.push({ objeto: 'recibo', lineas: ['Preparación: S/ 60', 'Por afiche: S/ 3', 'Afiches: 30', 'Total: S/ 150'] });
const deTeoria = [];
for (const i of def.ideas) {
  const add = (fg, pieza) => { if (fg && (fg.pieza || pieza) === 'alg-limites') deTeoria.push(fg.datos); };
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  i.ejemplos.forEach(e => add(e.figura));
}
const TODAS = [...MUESTRAS, ...deTeoria];

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  assert.ok(deTeoria.length >= 8, `figuras de la teoría: ${deTeoria.length}`);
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

test('fiel: el niño mide lo que dicen sus datos en la escala de la regla, y las rayas de la regla van en su lugar', () => {
  const svg = P.dibujar({ objeto: 'estatura', min: 120, max: 190, alto: 150 });
  // La escala: 100 cm en y = 200 y 1,75 px por cm. La cabeza empieza en la altura del niño (150 cm → y = 112,5).
  assert.ok(/<circle cx="38" cy="120.5" r="8"/.test(svg), svg.slice(0, 200));
  assert.ok(svg.includes('y1="165"') && svg.includes('y1="42.5"'), 'rayas de 120 y 190 cm');
});

// Lector en frío (1 dic): el ascensor parecía un cuarto, la pelota iba de lado sin tocar la marca, y el «8 cm» no se sabía
// si era de la lámina o de la caja. Cada objeto trae ahora lo que lo hace reconocible, y se comprueba con números.
test('reconocibles: ascensor con puertas, botonera e indicador; pelota en vertical que cruza la marca; medidas pegadas a la lámina', () => {
  const asc = P.dibujar({ objeto: 'ascensor', cajas: 3 });
  assert.equal((asc.match(/<circle /g) || []).length, 2, 'dos botones (subir y bajar)');
  assert.ok(/<rect x="64" y="36" width="22" height="162"/.test(asc) && /<rect x="204" y="36" width="22" height="162"/.test(asc), 'las dos hojas de la puerta');
  assert.ok(/<rect x="122" y="8" width="46" height="16"/.test(asc), 'el indicador de piso');
  const pel = P.dibujar({ objeto: 'pelota' }), g = P.geometria({ objeto: 'pelota' });
  const camino = pel.match(/M(\d+(?:\.\d+)?) \d+(?:\.\d+)?V/), bola = pel.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="8"/);
  assert.ok(camino && bola, 'camino vertical y pelota');
  assert.equal(+bola[1], +camino[1], 'la pelota va sobre su camino vertical');
  assert.ok(Math.abs(+bola[2] - g.yMarca) < 0.01, 'la pelota está a la altura de la marca');
  const marca = pel.match(/x1="([\d.]+)" y1="([\d.]+)" x2="302" y2="[\d.]+" stroke="var\(--c-i\)"/);
  assert.ok(marca && +marca[1] < +camino[1] && Math.abs(+marca[2] - g.yMarca) < 0.01, 'la marca llega desde la pared hasta el camino');
  const t = P.geometria({ objeto: 'caja' }).textos, ocho = t.find(q => q.txt === '8 cm'), diez = t.find(q => q.txt === '10 cm');
  assert.ok(ocho.x1 <= 44 && ocho.y0 >= 50 && ocho.y1 <= 162, '8 cm, a la izquierda de la lámina y a su altura');
  assert.ok(diez.x0 >= 44 && diez.x1 <= 184 && diez.y0 >= 162, '10 cm, debajo de la lámina');
  assert.ok(t.some(q => /sin tapa/.test(q.txt)), 'la caja dice que no tiene tapa');
});

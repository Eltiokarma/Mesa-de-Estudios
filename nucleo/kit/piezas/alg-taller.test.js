// Pruebas de la pieza «alg-taller» (el aula, la loseta con sus tiras y el marco, unidad «Ecuaciones de primer y segundo
// grado»): se dibuja sin NaN ni colores fijos, es pura, está marcada como dibujo de prueba y trae su texto alternativo;
// nunca usa carmín ni verde. Es fiel: los rectángulos guardan la proporción de sus medidas a una misma escala, y el aula
// dibuja tantas cabezas como alumnos. Con números (docs/molde-unidad.md §6): todo cabe en el lienzo con 4 de margen y
// ningún texto pisa a otro. Se revisan las muestras de abajo y todas las figuras de la teoría que usan la pieza.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-taller.js');

const MUESTRAS = [{}, { objeto: 'aula' }, { objeto: 'cuadrado' }, { objeto: 'marco' }, { objeto: 'marco', rects: [], nota: 'Ningún marco de 20 dm encierra 30 dm²' }];
for (let m = 0; m <= 6; m++) for (let p = 0; p <= 5; p++) MUESTRAS.push({ objeto: 'aula', mesas: m, porMesa: p, arriba: [['A = ', 'o', 700], [`${m * p} alumnos`, 'o', 700], ['  y  ', null, 400], ['M = ', 'i', 700], [`${m} mesas`, 'i', 700]] });
for (const h of [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]) for (const e of [true, '?', false]) MUESTRAS.push({ objeto: 'cuadrado', h, tope: 5, esquina: e, abajo: `x² + ${2 * h}x + ${h * h} = (x + ${h})²` });
for (let l = 1; l <= 9; l++) for (let w = 1; w <= 9; w++) MUESTRAS.push({ objeto: 'marco', rects: [{ w: l, h: w, rotW: `largo: ${l}`, rotH: `ancho: ${w}` }], tope: [9, 9], arriba: [['área: ', null, 400], [`${l * w} dm²`, null, 700]] });
const def = require('../../../contenido/teoria/algebra/ecuaciones-lineales-y-cuadraticas.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const Teoria = require('../../teoria.js');
const deTeoria = [];
for (const i of def.ideas) {
  const add = (fg, pieza) => {
    if (!fg || (fg.pieza || pieza) !== 'alg-taller') return;
    const pasos = fg.datos && fg.datos.pasos ? fg.datos.pasos.map((_, k) => ({ paso: k })) : [fg.estado || {}];
    for (const estado of pasos) deTeoria.push({ datos: fg.datos, estado });
  };
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  for (const v of Teoria.grilla(i.juega.controles)) add(i.juega.dibujo(v), i.juega.pieza || i.pieza);
  add(i.predice.dibujo, i.predice.pieza || i.pieza); add(i.predice.revelar, i.predice.pieza || i.pieza);
  if (i.mira.pieza === 'alg-taller') add({ pieza: 'alg-taller', datos: i.mira.datos });
  if (i.regla.dibujo) add(i.regla.dibujo);
  i.ejemplos.forEach(e => add(e.figura));
  for (let s = 0; s < 40; s++) { const c = i.resuelve.generar(s); add(c.dibujo); c.pasos.forEach(p => add(p.dibujo)); }
}
const TODAS = [...MUESTRAS.map(datos => ({ datos, estado: {} })), ...deTeoria];

test('se dibuja puro, sin NaN, marcado como prueba, con texto alternativo y sin carmín ni verde', () => {
  for (const { datos, estado } of TODAS) {
    const a = P.dibujar(datos, estado), b = P.dibujar(datos, estado);
    assert.equal(a, b, 'pura');
    assert.ok(!/NaN|undefined|Infinity/.test(a), JSON.stringify(datos).slice(0, 120));
    assert.ok(/data-prueba="si"/.test(a));
    assert.ok(/aria-label="[^"]{20,}"/.test(a));
    assert.ok(!/var\(--c-[hd]\)/.test(a));
    assert.ok(!/#[0-9a-f]{3,6}/i.test(a), 'sin colores fijos');
  }
  assert.ok(deTeoria.length >= 50, `figuras de la teoría: ${deTeoria.length}`);
});

test('todo cabe en el lienzo con su margen y ningún texto pisa a otro', () => {
  for (const { datos, estado } of TODAS) {
    assert.ok(P.cabe(datos, estado), `no cabe: ${JSON.stringify(datos).slice(0, 140)}`);
    const t = P.geometria(datos, estado).textos;
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i], b = t[j], pisa = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      assert.ok(!pisa, `«${a.txt}» pisa a «${b.txt}»: ${JSON.stringify(datos).slice(0, 100)}`);
    }
  }
});

test('ningún objeto se encima con otro (mesas, cabezas, rectángulos y piezas de la loseta)', () => {
  for (const { datos, estado } of TODAS) {
    const o = P.geometria(datos, estado).objetos;
    for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
      const a = o[i], b = o[j], pisa = a.x0 < b.x1 - 1e-9 && b.x0 < a.x1 - 1e-9 && a.y0 < b.y1 - 1e-9 && b.y0 < a.y1 - 1e-9;
      assert.ok(!pisa, `${a.que} pisa a ${b.que}: ${JSON.stringify(datos).slice(0, 100)}`);
    }
  }
});

test('fiel: el aula tiene mesas · alumnos cabezas, y los rectángulos guardan su proporción a una misma escala', () => {
  for (let m = 0; m <= 6; m++) for (let p = 0; p <= 5; p++) assert.equal(P.geometria({ objeto: 'aula', mesas: m, porMesa: p }).cabezas.length, m * p);
  const g = P.geometria({ objeto: 'marco', rects: [{ w: 2, h: 8 }, { w: 8, h: 2 }], tope: [10, 9] });
  const [a, b] = g.objetos;
  assert.ok(Math.abs((a.x1 - a.x0) / (a.y1 - a.y0) - 2 / 8) < 1e-9);
  assert.ok(Math.abs((b.x1 - b.x0) - 4 * (a.x1 - a.x0)) < 1e-9, 'misma escala');
  // La loseta y las tiras: la tira mide h/6 del lado de la loseta (el lado se dibuja siempre de 6 unidades).
  const c = P.geometria({ objeto: 'cuadrado', h: 3, tope: 5 }), lo = c.objetos[0], ti = c.objetos[1];
  assert.ok(Math.abs((ti.x1 - ti.x0) / (lo.x1 - lo.x0) - 3 / 6) < 1e-9);
});

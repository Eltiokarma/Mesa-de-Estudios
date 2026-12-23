// Pruebas de la pieza «alg-tipos» (el puente, la ruta, los casilleros, el termómetro y el tanque de la unidad «Tipos de
// funciones e inversa»): se dibuja sin NaN ni colores fijos, es pura, está marcada como dibujo de prueba y trae su texto
// alternativo; nunca usa carmín ni verde. Con números (docs/molde-unidad.md §6): todo cabe en el lienzo con 4 de margen,
// ningún texto pisa a otro y ningún objeto se encima con otro. Es fiel: el arco del puente es simétrico (los cables a −x
// y a x miden lo mismo) y el agua del tanque sube con el nivel. Se revisan las muestras y las figuras de la teoría.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
require('../kit.js');
const P = require('./alg-tipos.js');

const OBJ = ['puente', 'ruta', 'casilleros', 'termometro', 'tanque'];
const MUESTRAS = [{}];
for (const objeto of OBJ) for (const arriba of [null, 'Un objeto de la vida diaria', [['f(−x) = ', null, 400], ['f(x)', 'i', 700]]]) MUESTRAS.push({ objeto, arriba });
for (const nivel of [0, 0.1, 0.18, 0.5, 0.6, 0.9, 1]) MUESTRAS.push({ objeto: 'tanque', nivel, arriba: 'V = 400 − 20t' });
const def = require('../../../contenido/teoria/algebra/tipos-de-funciones-e-inversa.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const deTeoria = [];
for (const i of def.ideas) {
  const add = (fg, pieza) => { if (fg && (fg.pieza || pieza) === 'alg-tipos') deTeoria.push({ datos: fg.datos, estado: fg.estado || {} }); };
  i.lee.tarjetas.forEach(t => add(t.dibujo, t.pieza));
  add(i.predice.dibujo, i.predice.pieza || i.pieza); add(i.predice.revelar, i.predice.pieza || i.pieza);
  if (i.regla.dibujo) add(i.regla.dibujo);
  i.ejemplos.forEach(e => add(e.figura));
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
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(a), 'sin colores fijos');
    assert.ok(P.alt(datos).length >= 20);
  }
  // Las cinco tarjetas «Lee» de la unidad usan la pieza, una por idea.
  assert.deepEqual(deTeoria.map(t => t.datos.objeto), OBJ);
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

test('ningún objeto se encima con otro ni con un texto', () => {
  for (const { datos, estado } of TODAS) {
    const g = P.geometria(datos, estado), o = g.objetos, t = g.textos;
    for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) {
      const a = o[i], b = o[j], pisa = a.x0 < b.x1 - 1e-9 && b.x0 < a.x1 - 1e-9 && a.y0 < b.y1 - 1e-9 && b.y0 < a.y1 - 1e-9;
      assert.ok(!pisa, `${a.que} pisa a ${b.que}: ${JSON.stringify(datos).slice(0, 100)}`);
    }
    // El número de cada casillero va escrito adentro de su casillero, a propósito.
    for (const a of o) for (const b of t.filter(x => !/^num-/.test(x.que))) {
      const pisa = a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
      assert.ok(!pisa, `${a.que} pisa al texto «${b.txt}»: ${JSON.stringify(datos).slice(0, 100)}`);
    }
  }
});

test('fiel: el puente es simétrico y el agua del tanque sube con el nivel', () => {
  const cables = P.geometria({ objeto: 'puente' }).objetos.filter(o => o.que === 'cable');
  for (const c of cables) {
    const par = cables.find(d => d.k === -c.k);
    assert.ok(par, `falta el cable opuesto a ${c.k}`);
    assert.ok(Math.abs((c.y1 - c.y0) - (par.y1 - par.y0)) < 1e-9, 'cables a la misma distancia miden lo mismo');
  }
  const alto = n => { const m = P.dibujar({ objeto: 'tanque', nivel: n }, {}).match(/height="([\d.]+)" rx="4" fill="var\(--c-i\)"/); return m ? +m[1] : 0; };
  assert.ok(alto(0.2) < alto(0.6) && alto(0.6) < alto(1));
});

// Lector en frío (23 dic 2026): el puente tiene tablero y estribos (no es un arco suelto) y el perfil de la ruta nombra
// su eje vertical. Fallan con la pieza anterior.
test('lector: el puente se lee como puente y la ruta nombra sus dos ejes', () => {
  const puente = P.dibujar({ objeto: 'puente' }, {});
  assert.ok(/<rect x="8" y="[\d.]+" width="304"/.test(puente), 'tablero: una franja que sigue más allá del arco');
  assert.equal((puente.match(/fill-opacity="0\.18"/g) || []).length, 2, 'dos estribos');
  const ruta = P.geometria({ objeto: 'ruta' }).textos.map(t => t.txt);
  assert.ok(ruta.includes('altura') && ruta.includes('distancia recorrida'), ruta.join(' · '));
});

// Segunda auditoría (23 dic 2026), Regla 4 (un color por variable): en el perfil de la ruta, la altura es la salida y la
// distancia es la entrada. «sube» y «baja» no son variables: no llevan el color de ninguna. Falla con la pieza anterior,
// que pintaba la subida con el color de la entrada.
test('auditoría 2: la ruta pinta la altura con el color de la salida y la distancia con el de la entrada', () => {
  const t = Object.fromEntries(P.geometria({ objeto: 'ruta' }).textos.map(x => [x.txt, x.segs[0][1]]));
  assert.equal(t.altura, 'i'); assert.equal(t['distancia recorrida'], 'o');
  assert.equal(t.sube, null); assert.equal(t.baja, null);
});

// Pieza «trig-conica»: los objetos de las cónicas caen dentro del dibujo (con 4 px de margen), no se tapan entre sí
// y van marcados como dibujos de prueba. Se revisan con las figuras de la unidad que la usa (trigonometria.conicas).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const TC = require('./trig-conica.js');
const def = require('../../../contenido/teoria/trigonometria/conicas.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

function figuras() {
  const out = [];
  for (const i of def.ideas) {
    const j = i.juega, vals = j.controles.map(c => { const l = []; for (let x = c.min; x <= c.max + 1e-9; x += c.paso) l.push(Math.round(x * 1e6) / 1e6); return l; });
    const prod = vals.reduce((acc, l, k) => acc.flatMap(o => l.map(x => ({ ...o, [j.controles[k].id]: x }))), [{}]);
    for (const v of prod) out.push([`${i.id} juega ${JSON.stringify(v)}`, j.dibujo(v).datos]);
    for (const [q, d] of [['predice', i.predice.dibujo.datos], ['revelar', i.predice.revelar.datos], ['mira', i.mira.datos], ['regla', i.regla.dibujo.datos]]) out.push([`${i.id} ${q}`, d]);
  }
  return out.filter(([, d]) => d && d.ventana);
}

test('los objetos quedan dentro del dibujo, con 4 px de margen', () => {
  let n = 0;
  for (const [q, d] of figuras()) {
    const g = TC.geometria(d);
    for (const { tipo, caja } of TC.cajas(d)) {
      n++;
      assert.ok(caja[0] >= 4 && caja[2] <= TC.ANCHO - 4 && caja[1] >= 4 && caja[3] <= g.alto - 4, `${q}: ${tipo} en ${caja.map(Math.round)}`);
    }
  }
  assert.ok(n > 20);
});

test('dos objetos en puntos distintos no se tapan', () => {
  const choca = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  for (const [q, d] of figuras()) {
    const c = TC.cajas(d), o = d.objetos || [];
    for (let i = 0; i < c.length; i++) for (let k = i + 1; k < c.length; k++) {
      if (o[i].x === o[k].x && o[i].y === o[k].y) continue;   // clavos juntos (c = 0): un solo clavo a la vista
      assert.ok(!choca(c[i].caja, c[k].caja), `${q}: ${c[i].tipo} y ${c[k].tipo}`);
    }
  }
});

test('los objetos van en su capa, marcados como dibujos de prueba, y la curva sigue siendo la de trig-plano', () => {
  const d = { ventana: { x: [-6, 6], y: [-5, 5] }, numeros: 1, objetos: [{ tipo: 'clavo', x: -3, y: 0 }, { tipo: 'lapiz', x: 5, y: 0 }], curvas: [{ puntos: [[-5, 0], [0, 4], [5, 0]] }] };
  const svg = TC.dibujar(d);
  assert.match(svg, /class="kit-objetos" data-prueba/);
  assert.ok(svg.indexOf('kit-objetos') > svg.indexOf('<path'), 'los objetos van encima de la cuadrícula y las curvas');
  for (const t of TC.TIPOS) assert.ok(TC.cajas({ ventana: d.ventana, objetos: [{ tipo: t, x: 0, y: 0 }] })[0].caja.every(Number.isFinite), t);
  const g = TC.geometria(d);
  assert.ok(Math.abs((g.X(1) - g.X(0)) - (g.Y(0) - g.Y(1))) < 1e-9);
});

// Los números de los ejes ceden el sitio a los rótulos y a los objetos: ninguno queda encima de un nombre ni de un dibujo.
test('ningún número de los ejes pisa un rótulo o un objeto', () => {
  const T = require('../trazo.js');
  const caja = t => {
    const x = +/ x="([-\d.]+)"/.exec(t)[1], y = +/ y="([-\d.]+)"/.exec(t)[1], tam = +/font-size="([\d.]+)"/.exec(t)[1];
    const ancla = (/text-anchor="(\w+)"/.exec(t) || [0, 'start'])[1], peso = +(/font-weight="(\d+)"/.exec(t) || [0, 400])[1];
    const w = T.ancho(t.replace(/^<text[^>]*>|<\/text>$/g, ''), tam, peso), x0 = ancla === 'middle' ? x - w / 2 : ancla === 'end' ? x - w : x;
    return [x0, y - tam * 0.8, x0 + w, y + tam * 0.2];
  };
  const pisa = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  let numeros = 0;
  for (const [q, d] of figuras()) {
    const textos = TC.dibujar(d).match(/<text[^>]*>[^<]*<\/text>/g) || [];
    const fijas = textos.filter(t => !/kit-num/.test(t)).map(caja).concat(TC.cajas(d).map(c => c.caja));
    for (const t of textos.filter(t => /kit-num/.test(t))) { numeros++; assert.ok(!fijas.some(c => pisa(caja(t), c)), `${q}: el número ${t.replace(/<[^>]+>/g, '')} pisa un rótulo`); }
  }
  assert.ok(numeros > 1000, `quedan números en los ejes (${numeros})`);
});

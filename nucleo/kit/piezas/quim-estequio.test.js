// Pruebas de la pieza «quim-estequio» (objetos de la primera pantalla y balanza de masas): pura, sin NaN ni verde,
// marcada como dibujo de prueba, con texto alternativo. Con números (docs/molde-unidad.md §6): todo cabe con 4 de margen,
// ningún rótulo pisa a otro ni al objeto, los rótulos de los tramos caben en su tramo y la balanza es fiel (el largo de
// cada tramo es su masa, a la misma escala en las dos filas).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-estequio.js');

const OBJS = P.OBJETOS.flatMap(objeto => [
  { vista: 'objeto', objeto, etiqueta: '80 %', nombre: 'Un nombre de tres o cuatro palabras' },
  { vista: 'objeto', objeto, titulo: 'Un título corto', nombre: 'Otro nombre' },
]);
const BALS = [
  { vista: 'balanza', filas: [{ titulo: 'Antes', tramos: [{ t: 'Fe', m: 56 }, { t: 'S', m: 40 }] },
    { titulo: 'Después', tramos: [{ t: 'FeS', m: 88 }, { t: 'S', m: 8, sobra: true }], desde: 2 }] },
  { vista: 'balanza', filas: [{ titulo: 'Antes', tramos: [{ t: 'H₂', m: 10 }, { t: 'O₂', m: 64 }] },
    { titulo: 'Después', tramos: [{ t: 'H₂O', m: 72 }, { t: 'H₂', m: 2, sobra: true, desde: 3 }] }] },
  { vista: 'balanza', escala: 400, filas: [{ titulo: 'Antes', tramos: [{ t: 'Fe', m: 112 }, { t: 'S', m: 128 }] },
    { titulo: 'Después', tramos: [{ t: 'FeS', m: 176 }, { t: 'S', m: 64, sobra: true }] }] },
  { vista: 'balanza', filas: [{ titulo: 'La muestra', tramos: [{ t: 'Mg', m: 2.4 }] }] },
];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('pura, sin NaN ni verde, con texto alternativo y los objetos marcados como dibujo de prueba', () => {
  for (const d of [...OBJS, ...BALS]) for (const estado of [{}, { corte: 1 }, { corte: 3 }]) {
    const svg = P.dibujar(d, estado);
    assert.equal(svg, P.dibujar(d, estado));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(!/--c-d\b/.test(svg), 'sin verde');
    assert.ok(P.alt(d).length > 15);
    if (d.vista === 'objeto') assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
  }
  // La masa va en naranja; la fila con «desde» no se ve antes de su paso; lo que sobra va punteado.
  const svg = P.dibujar(BALS[0], { corte: 2 });
  assert.match(svg, /<tspan fill="var\(--c-o\)">88 g<\/tspan>/);
  assert.match(svg, /stroke-dasharray="5 4"/);
  assert.ok(!/FeS/.test(P.dibujar(BALS[0], { corte: 1 })));
});

test('todo cabe con 4 de margen y nada se pisa; los rótulos caben en su tramo', () => {
  for (const d of [...OBJS, ...BALS]) for (const estado of [{}, { corte: 3 }]) {
    const g = P.geometria(d, estado), { W, H, M } = g, nombre = JSON.stringify(d).slice(0, 80);
    for (const c of [...g.textos, ...g.objetos, ...g.dentro]) assert.ok(c.x0 >= M - 1e-9 && c.x1 <= W - M + 1e-9 && c.y0 >= M - 1e-9 && c.y1 <= H - M + 1e-9, `${nombre}: se sale «${c.txt || c.que}»`);
    for (let a = 0; a < g.textos.length; a++) for (let b = a + 1; b < g.textos.length; b++) assert.ok(!solapan(g.textos[a], g.textos[b]), `${nombre}: «${g.textos[a].txt}» y «${g.textos[b].txt}»`);
    for (const t of g.textos) for (const o of g.objetos) assert.ok(!solapan(t, o), `${nombre}: «${t.txt}» pisa ${o.que}`);
    for (const t of g.dentro) { const [x0, y0, x1, y1] = t.marco; assert.ok(t.x0 >= x0 + 2 && t.x1 <= x1 - 2 && t.y0 >= y0 + 1 && t.y1 <= y1 - 1, `${nombre}: «${t.txt}» no cabe en su marco`); }
  }
});

test('balanza fiel: el largo de cada tramo es su masa, con la misma escala en las dos filas', () => {
  for (const d of BALS) {
    const g = P.geometria(d, { corte: 9 }), tramos = d.filas.flatMap(f => f.tramos);
    const escalas = g.objetos.map((o, k) => (o.x1 - o.x0) / tramos[k].m);
    for (const e of escalas) assert.ok(Math.abs(e - escalas[0]) < 1e-9, JSON.stringify(d));
  }
});

// Lector en frío (1 dic): la pila de la electrólisis no se reconocía (una cajita sin bornes) y la balanza de la caliza
// parecía una bandeja. Ahora la pila tiene sus dos bornes con + y −, y cables por fuera de la cubeta; la balanza, pantalla,
// columna y plato. El dibujo cabe en la caja del objeto.
test('electrólisis con pila de bornes + y −; caliza con balanza de pantalla y plato', () => {
  const el = P.dibujar({ vista: 'objeto', objeto: 'electrolisis' }, {});
  assert.equal((el.match(/<rect x="(268|282)" y="109" width="6"/g) || []).length, 2, 'dos bornes');
  assert.ok(/M267 130H275M271 126V134M281 130H289/.test(el), 'signos + y −');
  const cal = P.dibujar({ vista: 'objeto', objeto: 'caliza' }, {});
  assert.ok(/<rect x="218" y="130" width="24" height="10"/.test(cal), 'pantalla de la balanza');
  assert.ok(/<rect x="196" y="110" width="68" height="4"/.test(cal), 'plato');
});

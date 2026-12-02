// Pruebas de la pieza «quim-gases» (objetos de la primera pantalla de «Estado gaseoso» y el tubo de Graham): pura, sin NaN
// ni colores de variable, marcada como dibujo de prueba, con texto alternativo. Con números (docs/molde-unidad.md §6): todo
// cabe con 4 de margen, ningún rótulo pisa a otro ni al objeto, la etiqueta cabe en su recuadro y la marca del tubo va
// donde dicen los datos (el largo dibujado es proporcional a la distancia).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-gases.js');

const OBJS = P.OBJETOS.flatMap(objeto => [
  { vista: 'objeto', objeto, etiqueta: 'He', nombre: 'Un nombre de tres o cuatro palabras' },
  { vista: 'objeto', objeto, titulo: 'Un título corto', nombre: 'Otro nombre' },
]);
const TUBOS = [
  { vista: 'tubo', izq: 'H₂', der: 'O₂', largo: '100 cm', marca: 0.8, rotuloMarca: '?' },
  { vista: 'tubo', izq: 'NH₃', der: 'HCl', largo: '120 cm', marca: 0.6, rotuloMarca: '71,3 cm', desde: 2 },
  { vista: 'tubo', izq: 'He', der: 'CH₄', largo: '90 cm', marca: 0.02, rotuloMarca: '1 cm' },
  { vista: 'tubo', izq: 'SO₂', der: 'He', largo: '1 m', marca: 0.99, rotuloMarca: '99 cm' },
  { vista: 'tubo', izq: 'H₂', der: 'O₂', largo: '100 cm' },
];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('pura, sin NaN ni colores de variable, con texto alternativo y los objetos marcados como dibujo de prueba', () => {
  for (const d of [...OBJS, ...TUBOS]) for (const estado of [{}, { corte: 1 }, { corte: 3 }]) {
    const svg = P.dibujar(d, estado);
    assert.equal(svg, P.dibujar(d, estado));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(!/--c-[oifhd]\b/.test(svg), 'sin colores de variable');
    assert.ok(P.alt(d).length > 15);
    if (d.vista === 'objeto') assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
  }
  // La marca con «desde» no se ve antes de su paso.
  assert.ok(!/kit-marca/.test(P.dibujar(TUBOS[1], { corte: 1 })));
  assert.ok(/kit-marca/.test(P.dibujar(TUBOS[1], { corte: 2 })));
});

test('todo cabe con 4 de margen y nada se pisa; la etiqueta cabe en su recuadro', () => {
  for (const d of [...OBJS, ...TUBOS]) for (const estado of [{}, { corte: 3 }]) {
    const g = P.geometria(d, estado), { W, H, M } = g, nombre = JSON.stringify(d).slice(0, 80);
    for (const c of [...g.textos, ...g.objetos, ...g.dentro]) assert.ok(c.x0 >= M - 1e-9 && c.x1 <= W - M + 1e-9 && c.y0 >= M - 1e-9 && c.y1 <= H - M + 1e-9, `${nombre}: se sale «${c.txt || c.que}»`);
    for (let a = 0; a < g.textos.length; a++) for (let b = a + 1; b < g.textos.length; b++) assert.ok(!solapan(g.textos[a], g.textos[b]), `${nombre}: «${g.textos[a].txt}» y «${g.textos[b].txt}»`);
    for (const t of g.textos) for (const o of g.objetos) assert.ok(!solapan(t, o), `${nombre}: «${t.txt}» pisa ${o.que}`);
    for (const t of g.dentro) { const [x0, y0, x1, y1] = t.marco; assert.ok(t.x0 >= x0 + 2 && t.x1 <= x1 - 2 && t.y0 >= y0 + 1 && t.y1 <= y1 - 1, `${nombre}: «${t.txt}» no cabe`); }
  }
});

test('tubo fiel: la marca va a la fracción del largo que dicen los datos', () => {
  const { X0, X1 } = P.constantes;
  for (const d of TUBOS.filter(t => Number.isFinite(t.marca))) {
    const m = P.dibujar(d, { corte: 9 }).match(/class="kit-marca" x1="([\d.]+)"/);
    assert.ok(Math.abs(+m[1] - (X0 + (X1 - X0) * d.marca)) < 0.6, JSON.stringify(d));
  }
});

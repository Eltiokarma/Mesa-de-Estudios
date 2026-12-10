// Pruebas de la pieza «quim-acidos» (objetos de la primera pantalla de «Ácidos y bases»): pura, sin NaN, con texto
// alternativo y los objetos marcados como dibujo de prueba. Con números (docs/molde-unidad.md §6): todo cabe con 4 de
// margen, ningún rótulo pisa a otro ni a un objeto, y cada texto de una etiqueta o de la pantalla cabe en su marco.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-acidos.js');

const ETIQUETAS = [[{ t: 'HCl', s: '0,001 mol/L' }, { t: 'CH₃COOH', s: '0,1 mol/L' }], [{ t: 'HClO₂', s: '0,2 mol/L' }], [{ t: 'HCl' }, { t: 'NaOH' }], [{ t: 'HCl', s: '100 mL' }, { t: 'NaOH', s: '100 mL' }],
  [{ t: 'HF', s: '0,1 mol/L' }, { t: 'HNO₂', s: '0,1 mol/L' }, { t: 'HCN', s: '0,1 mol/L' }], [{ t: 'Ca(OH)₂', s: '0,005 mol/L' }, { t: 'H₂SO₄', s: '0,05 mol/L' }]];
const CASOS = [{ vista: 'objeto', objeto: 'limon', nombre: 'Un limón y un jabón' }, { vista: 'objeto', objeto: 'limon', titulo: 'En la cocina y en el baño' },
  ...ETIQUETAS.flatMap(etiquetas => [{ vista: 'objeto', objeto: 'frascos', etiquetas, nombre: 'Dos frascos del laboratorio' }, { vista: 'objeto', objeto: 'frascos', etiquetas, titulo: 'Un título corto' }]),
  ...['pH 3', 'pH 11,3', '?', undefined].map(lectura => ({ vista: 'objeto', objeto: 'medidor', lectura, nombre: 'El medidor de pH del laboratorio' }))];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('pura, sin NaN, con texto alternativo; los objetos son dibujo de prueba; todo en tinta', () => {
  for (const d of CASOS) for (const estado of [{}, { corte: 2 }]) {
    const svg = P.dibujar(d, estado);
    assert.equal(svg, P.dibujar(d, estado));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(P.alt(d).length > 15 && !/undefined/.test(P.alt(d)));
    assert.ok(!/--el-|--c-[a-z]/.test(svg), 'sin colores de variable ni paleta de elementos');
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg));
    assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
  }
  assert.throws(() => P.dibujar({ vista: 'objeto', objeto: 'no-existe' }, {}));
});
test('todo cabe con 4 de margen y ningún rótulo pisa a otro ni a un objeto', () => {
  for (const d of CASOS) {
    const g = P.geometria(d), donde = JSON.stringify(d).slice(0, 80);
    for (const t of [...g.textos, ...g.dentro]) assert.ok(t.x0 >= g.M - 0.5 && t.x1 <= g.W - g.M + 0.5 && t.y0 >= 0 && t.y1 <= g.H, `${donde}: «${t.txt}» se sale`);
    for (let i = 0; i < g.textos.length; i++) for (let j = i + 1; j < g.textos.length; j++) assert.ok(!solapan(g.textos[i], g.textos[j]), `«${g.textos[i].txt}» pisa «${g.textos[j].txt}»`);
    for (const t of g.textos) for (const o of g.objetos) assert.ok(!solapan(t, o), `«${t.txt}» pisa ${o.que} en ${donde}`);
    for (const o of g.objetos) assert.ok(o.x0 >= g.M && o.x1 <= g.W - g.M && o.y0 >= 0 && o.y1 <= g.H, `${o.que} se sale en ${donde}`);
    for (let i = 0; i < g.objetos.length; i++) for (let j = i + 1; j < g.objetos.length; j++) assert.ok(!solapan(g.objetos[i], g.objetos[j]), `${g.objetos[i].que} pisa ${g.objetos[j].que}`);
  }
});
test('cada texto de una etiqueta o de la pantalla cabe en su marco, con 2 de aire, y las dos líneas no se pisan', () => {
  for (const d of CASOS) {
    const g = P.geometria(d);
    for (const t of g.dentro) {
      const [x0, y0, x1, y1] = t.marco;
      assert.ok(t.x0 >= x0 + 2 && t.x1 <= x1 - 2 && t.y0 >= y0 + 1 && t.y1 <= y1 - 1, `«${t.txt}» no cabe en su etiqueta (${Math.round(t.x1 - t.x0)} de ${x1 - x0})`);
      // Auditoría (10 dic): «0,001 mol/L» tocaba el borde de la etiqueta en el navegador; el ancho estimado se queda
      // corto en un 10 %, así que se pide ese margen más 2 de aire por lado.
      assert.ok((t.x1 - t.x0) * 1.1 <= x1 - x0 - 4, `«${t.txt}» queda justo en su etiqueta (${Math.round(t.x1 - t.x0)} de ${x1 - x0})`);
    }
    for (let i = 0; i < g.dentro.length; i++) for (let j = i + 1; j < g.dentro.length; j++) assert.ok(!solapan(g.dentro[i], g.dentro[j]), `«${g.dentro[i].txt}» pisa «${g.dentro[j].txt}»`);
  }
});
test('los frascos son iguales entre sí: nada en el dibujo dice cuál es más fuerte ni cuál tiene más', () => {
  const svg = P.dibujar({ vista: 'objeto', objeto: 'frascos', etiquetas: [{ t: 'HCl', s: '0,001 mol/L' }, { t: 'CH₃COOH', s: '0,1 mol/L' }] }, {});
  const cuerpos = [...svg.matchAll(/<path d="M(\d+) 52V62Q[^"]+" fill="currentColor" fill-opacity="([\d.]+)"/g)];
  assert.equal(cuerpos.length, 2);
  assert.equal(cuerpos[0][2], cuerpos[1][2], 'el mismo tono en los dos');
});

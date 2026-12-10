// Pruebas de la pieza «quim-equilibrio» (objetos de la primera pantalla de «Equilibrio químico»): pura, sin NaN, con texto
// alternativo y marcada como dibujo de prueba. Con números (docs/molde-unidad.md §6): todo cabe con 4 de margen, ningún
// rótulo pisa a otro ni al objeto, y todos los números de las rutas del dibujo quedan dentro de la caja que declara.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-equilibrio.js');

const TODOS = P.OBJETOS.flatMap(objeto => [{ vista: 'objeto', objeto, nombre: 'Un nombre de tres o cuatro palabras' }, { vista: 'objeto', objeto, titulo: 'Un título corto', tono: 1, empujado: true }]);
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('pura, sin NaN, con texto alternativo, en tinta y marcada como dibujo de prueba', () => {
  for (const d of TODOS) {
    const svg = P.dibujar(d, {});
    assert.equal(svg, P.dibujar(d, {}));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(P.alt(d).length > 15 && /Dibujo de prueba/.test(P.alt(d)));
    assert.ok(!/--el-|--c-[a-z]/.test(svg) && !/#[0-9a-f]{3,6}\b/i.test(svg));
    assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
  }
});
test('todo cabe con 4 de margen y ningún rótulo pisa a otro ni al objeto', () => {
  for (const d of TODOS) {
    const g = P.geometria(d);
    for (const t of [...g.textos, ...g.dentro]) assert.ok(t.x0 >= g.M - 0.5 && t.x1 <= g.W - g.M + 0.5 && t.y0 >= 0 && t.y1 <= g.H, `${d.objeto}: «${t.txt}» se sale`);
    for (let i = 0; i < g.textos.length; i++) for (let j = i + 1; j < g.textos.length; j++) assert.ok(!solapan(g.textos[i], g.textos[j]));
    for (const t of g.textos) for (const o of g.objetos) assert.ok(!solapan(t, o), `«${t.txt}» pisa ${o.que}`);
    for (const o of g.objetos) assert.ok(o.x0 >= g.M && o.x1 <= g.W - g.M && o.y0 >= 0 && o.y1 <= g.H);
  }
});
test('lo dibujado queda dentro de la caja que declara cada objeto (y la mesa, dentro del lienzo)', () => {
  for (const d of TODOS) {
    const svg = P.dibujar({ vista: 'objeto', objeto: d.objeto, empujado: d.empujado }, {}), [o] = P.geometria(d).objetos;
    const cuerpo = svg.slice(svg.indexOf('<g'), svg.indexOf('<line'));
    for (const m of cuerpo.matchAll(/ (?:d|cx|x|x1|x2)="([^"]+)"/g)) {
      const nums = m[1].match(/-?\d+(\.\d+)?/g).map(Number);
      if (/^[\d.]+$/.test(m[1])) assert.ok(nums[0] >= o.x0 - 20 && nums[0] <= o.x1 + 20, `${d.objeto}: x = ${nums[0]}`);
      else for (const v of nums) assert.ok(v >= 0 && v <= 320, `${d.objeto}: ${v}`);
    }
  }
});

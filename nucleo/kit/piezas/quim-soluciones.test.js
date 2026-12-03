// Pruebas de la pieza «quim-soluciones» (objetos de la primera pantalla de «Soluciones y coloides» y sus tres esquemas):
// pura, sin NaN, con texto alternativo y los objetos marcados como dibujo de prueba. Con números (docs/molde-unidad.md §6):
// todo cabe con 4 de margen, ningún rótulo pisa a otro ni a un objeto, la barra va a escala (el soluto ocupa su fracción) y
// los frascos opacos son del mismo tamaño (no delatan el volumen).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-soluciones.js');

const OBJS = P.OBJETOS.flatMap(objeto => [{ vista: 'objeto', objeto, nombre: 'Un nombre de tres o cuatro palabras' }, { vista: 'objeto', objeto, titulo: 'Un título corto' }]);
const BALS = [{ vista: 'balanza', lectura: '300 g', sobre: '20 g', contenido: 'agua' }, { vista: 'balanza', lectura: '?', contenido: 'disuelto', rotulo: 'Después de agitar' },
  { vista: 'balanza', lectura: '320 g', contenido: 'granos' }];
const BARRAS = [[25, 100], [1, 199], [90, 10], [0, 50], [50, 50], [10, 80], [40, 160]].flatMap(([sto, ste]) => [{ vista: 'barra', sto, ste, nombre: 'sal' }, { vista: 'barra', sto, ste, nombre: 'azúcar', oculto: true }]);
const BOTS = [{ vista: 'botellas', etiquetas: [{ titulo: 'A', lineas: [{ t: 'glucosa' }, { t: '0,2 mol', c: 'f' }, { t: '0,8 mol/L', c: 'o' }] }, { titulo: 'B', lineas: [{ t: 'glucosa' }, { t: '0,2 mol', c: 'f' }, { t: '0,4 mol/L', c: 'o' }] }] }];
const TODOS = [...OBJS, ...BALS, ...BARRAS, ...BOTS];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('pura, sin NaN, con texto alternativo; los objetos son dibujo de prueba; nada usa la paleta de elementos', () => {
  for (const d of TODOS) for (const estado of [{}, { corte: 2 }]) {
    const svg = P.dibujar(d, estado);
    assert.equal(svg, P.dibujar(d, estado));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(P.alt(d).length > 15);
    assert.ok(!/--el-/.test(svg));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg));
    if (d.vista === 'objeto') assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
    const colores = new Set((svg.match(/--c-[oifhd]\b/g) || []).map(x => x.slice(-1)));
    if (d.vista === 'objeto' || d.vista === 'balanza') assert.equal(colores.size, 0, 'los objetos van en tinta');
    if (d.vista === 'barra') assert.deepEqual([...colores], d.oculto || !d.sto ? [] : ['o']);
  }
});
test('todo cabe con 4 de margen y ningún rótulo pisa a otro ni a un objeto', () => {
  for (const d of TODOS) {
    const g = P.geometria(d);
    for (const t of [...g.textos, ...(g.dentro || [])]) {
      assert.ok(t.x0 >= g.M - 0.5 && t.x1 <= g.W - g.M + 0.5 && t.y0 >= 0 && t.y1 <= g.H, `${JSON.stringify(d).slice(0, 60)}: «${t.txt}» se sale`);
    }
    for (let i = 0; i < g.textos.length; i++) for (let j = i + 1; j < g.textos.length; j++) assert.ok(!solapan(g.textos[i], g.textos[j]), `«${g.textos[i].txt}» pisa «${g.textos[j].txt}»`);
    for (const t of g.textos) for (const o of g.objetos) if (!t.marco) assert.ok(!solapan(t, o), `«${t.txt}» pisa ${o.que} en ${JSON.stringify(d).slice(0, 60)}`);
    for (const t of g.dentro || []) for (const o of g.textos) assert.ok(!solapan(t, o), `«${t.txt}» pisa «${o.txt}»`);
    for (const o of g.objetos) assert.ok(o.x0 >= g.M && o.x1 <= g.W - g.M && o.y0 >= 0 && o.y1 <= g.H, `${o.que} se sale`);
  }
});
test('la barra va a escala: el soluto ocupa su fracción de la columna', () => {
  const { BY0, BY1 } = P.constantes;
  for (const d of BARRAS) {
    const b = P.barraDe(d);
    assert.ok(Math.abs((BY1 - b.yS) / (BY1 - BY0) - d.sto / (d.sto + d.ste)) < 1e-9);
    assert.ok(b.ySto - b.ySte >= 19.9, 'los dos rótulos con aire');
  }
});
test('los frascos opacos son del mismo tamaño: el volumen no se ve', () => {
  const g = P.geometria(BOTS[0]);
  assert.equal(g.objetos[0].y1 - g.objetos[0].y0, g.objetos[1].y1 - g.objetos[1].y0);
  assert.equal(g.objetos[0].x1 - g.objetos[0].x0, g.objetos[1].x1 - g.objetos[1].x0);
});

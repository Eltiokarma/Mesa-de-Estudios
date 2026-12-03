// Pruebas de la pieza «quim-cinetica» (objetos de la primera pantalla de «Cinética química» y el esquema de un mecanismo):
// pura, sin NaN, con texto alternativo y los objetos marcados como dibujo de prueba. Con números (docs/molde-unidad.md §6):
// todo cabe con 4 de margen, ningún rótulo pisa a otro ni a un objeto, y en el mecanismo la especie que se sigue queda
// enmarcada en cada etapa donde aparece, con «entra» a la izquierda de la flecha y «sale» a la derecha.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-cinetica.js');

const OBJS = P.OBJETOS.flatMap(objeto => [{ vista: 'objeto', objeto, nombre: 'Un nombre de tres o cuatro palabras' }, { vista: 'objeto', objeto, titulo: 'Un título corto', tono: 0.3 }]);
const MEC = ['H₂O₂ + I⁻ → H₂O + IO⁻', 'H₂O₂ + IO⁻ → H₂O + O₂ + I⁻'];
const ETAPAS = ['H₂O₂', 'I⁻', 'IO⁻', 'H₂O', 'O₂', null].flatMap(sigue => [1, 2].map(hasta => ({ vista: 'etapas', etapas: MEC, hasta, sigue, global: '2 H₂O₂ → 2 H₂O + O₂' })))
  .concat([{ vista: 'etapas', etapas: ['O₃ + Cl → ClO + O₂', 'ClO + O → Cl + O₂'], sigue: 'Cl', global: 'O₃ + O → 2 O₂' }]);
const TODOS = [...OBJS, ...ETAPAS];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('pura, sin NaN, con texto alternativo; los objetos son dibujo de prueba; todo en tinta', () => {
  for (const d of TODOS) for (const estado of [{}, { corte: 2 }]) {
    const svg = P.dibujar(d, estado);
    assert.equal(svg, P.dibujar(d, estado));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(P.alt(d).length > 15);
    assert.ok(!/--el-|--c-[a-z]/.test(svg), 'sin colores de variable ni paleta de elementos');
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg));
    if (d.vista !== 'etapas') assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
  }
});
test('todo cabe con 4 de margen y ningún rótulo pisa a otro ni a un objeto', () => {
  for (const d of TODOS) {
    const g = P.geometria(d);
    for (const t of [...g.textos, ...(g.dentro || [])]) {
      assert.ok(t.x0 >= g.M - 0.5 && t.x1 <= g.W - g.M + 0.5 && t.y0 >= 0 && t.y1 <= g.H, `${JSON.stringify(d).slice(0, 60)}: «${t.txt}» se sale`);
    }
    for (let i = 0; i < g.textos.length; i++) for (let j = i + 1; j < g.textos.length; j++) assert.ok(!solapan(g.textos[i], g.textos[j]), `«${g.textos[i].txt}» pisa «${g.textos[j].txt}»`);
    for (const t of g.textos) for (const o of g.objetos) assert.ok(!solapan(t, o), `«${t.txt}» pisa ${o.que} en ${JSON.stringify(d).slice(0, 60)}`);
    for (const t of g.dentro || []) for (const o of g.textos) assert.ok(!solapan(t, o), `«${t.txt}» pisa «${o.txt}»`);
    for (const o of g.objetos) assert.ok(o.x0 >= g.M && o.x1 <= g.W - g.M && o.y0 >= 0 && o.y1 <= g.H, `${o.que} se sale`);
  }
});
test('el mecanismo: la especie seguida va enmarcada donde aparece, «entra» antes de la flecha y «sale» después', () => {
  const d = { vista: 'etapas', etapas: MEC, sigue: 'I⁻' }, g = P.geometria(d), marcas = g.textos.filter(t => t.marco);
  assert.equal(marcas.length, 2, 'I⁻ aparece una vez en cada etapa');
  const lados = g.textos.filter(t => t.txt === 'entra' || t.txt === 'sale').map(t => t.txt);
  assert.deepEqual(lados, ['entra', 'sale']);
  // Mientras se ve una sola etapa, el alto no cambia (la figura no salta cuando aparece la segunda).
  assert.equal(P.geometria({ vista: 'etapas', etapas: MEC, hasta: 1, global: 'x' }).H, P.geometria({ vista: 'etapas', etapas: MEC, hasta: 2, global: 'x' }).H);
});

// Auditoría del 3 dic (lecciones e10-e11, punto 8): la Predice dice «2 g en trozo y 2 g en polvo»; los dos montones se
// dibujan con casi la misma superficie (el polvo era antes nueve granos sueltos, mucho menos mármol a la vista).
test('mármol: el trozo y el polvo ocupan casi la misma superficie en el dibujo', () => {
  const svg = P.dibujar({ vista: 'objeto', objeto: 'marmol', quieto: true }, {});
  const trozo = svg.match(/<path d="M(\d+) (\d+)L(\d+) (\d+)L(\d+) (\d+)L(\d+) (\d+)L(\d+) (\d+)L(\d+) (\d+)Z"/).slice(1).map(Number);
  const pts = Array.from({ length: 6 }, (_, k) => [trozo[2 * k], trozo[2 * k + 1]]);
  const aTrozo = Math.abs(pts.reduce((a, [x, y], k) => a + x * pts[(k + 1) % 6][1] - pts[(k + 1) % 6][0] * y, 0)) / 2;
  const [x0, y0, cx, cy, x1] = svg.match(/data-polvo="1" d="M(\d+) (\d+)Q(\d+) (\d+) (\d+)/).slice(1).map(Number);
  const aPolvo = (x1 - x0) * (y0 - cy) / 2 * 2 / 3;   // segmento de parábola: 2/3 del rectángulo de la flecha (el alto es la mitad del control)
  assert.ok(Math.abs(aPolvo - aTrozo) <= 0.3 * aTrozo, `trozo ${aTrozo}, polvo ${aPolvo}`);
});

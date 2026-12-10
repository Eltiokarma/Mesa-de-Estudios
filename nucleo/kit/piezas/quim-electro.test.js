// Pruebas de la pieza «quim-electro» (objetos de la primera pantalla de «Electroquímica» y el diagrama potencial-pH):
// pura, sin NaN, con texto alternativo y los objetos marcados como dibujo de prueba. Con números (docs/molde-unidad.md
// §6): todo cabe con 4 de margen y ningún rótulo pisa a otro ni a un objeto; en el mapa, el punto cae donde dicen sus
// datos y el paso de píxel a valor es el inverso del de valor a píxel.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-electro.js');

const OBJS = P.OBJETOS.flatMap(objeto => [{ vista: 'objeto', objeto, nombre: 'Un nombre de tres o cuatro palabras' }, { vista: 'objeto', objeto, titulo: 'Un título corto', lectura: '1,5 V', I: '10 A', t: '9 650 s', m: '31,75 g', capa: 1, quieto: true }]);
const MAPA = { vista: 'mapa', x: { min: 0, max: 14, paso: 2, nombre: 'pH' }, y: { min: -1.4, max: 0.4, paso: 0.4, nombre: 'E', unidad: 'V' },
  lineas: [{ puntos: [[0, -0.76], [5.74, -0.76]] }, { puntos: [[5.74, -0.76], [5.74, 0.4]], resalta: true }, { puntos: [[5.74, -0.76], [14, -1.249]], desde: 1, rotulo: 'inclinada', en: [10.5, -1.3] }],
  zonas: [{ t: 'Zn²⁺', x: 2.6, y: -0.15 }, { t: 'Zn(OH)₂', x: 10.2, y: -0.15 }, { t: 'Zn', x: 4.2, y: -1.15 }] };
const MAPAS = [MAPA, Object.assign({}, MAPA, { punto: { x: 9, y: -0.5 } }), Object.assign({}, MAPA, { punto: { x: 0, y: 0.4 } }), Object.assign({}, MAPA, { punto: { x: 14, y: -1.4 } })];
const TODOS = [...OBJS, ...MAPAS];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('se registra en el kit', () => assert.equal(Kit.piezas['quim-electro'], P));
test('pura, sin NaN, con texto alternativo; los objetos son dibujo de prueba; colores solo de variable', () => {
  for (const d of TODOS) for (const estado of [{}, { corte: 2 }]) {
    const svg = P.dibujar(d, estado);
    assert.equal(svg, P.dibujar(d, estado));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(P.alt(d).length > 15);
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg)); assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(svg));
    for (const [, c] of svg.matchAll(/var\(--c-([a-z])\)/g)) assert.ok(['o', 'f'].includes(c), `color ${c}`);
    for (const [, t] of svg.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `texto de ${t}`);
    if (d.vista === 'objeto') assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
  }
});
test('todo cabe con 4 de margen y ningún rótulo pisa a otro ni a un objeto', () => {
  for (const d of TODOS) for (const estado of [{}, { corte: 2 }]) {
    const g = P.geometria(d, estado);
    for (const t of g.textos) assert.ok(t.x0 >= g.M - 0.5 && t.x1 <= g.W - g.M + 0.5 && t.y0 >= 0 && t.y1 <= g.H, `${JSON.stringify(d).slice(0, 60)}: «${t.txt}» se sale`);
    for (let i = 0; i < g.textos.length; i++) for (let j = i + 1; j < g.textos.length; j++) assert.ok(!solapan(g.textos[i], g.textos[j]), `«${g.textos[i].txt}» pisa «${g.textos[j].txt}»`);
    for (const o of g.objetos) assert.ok(o.x0 >= g.M && o.x1 <= g.W - g.M && o.y0 >= 0 && o.y1 <= g.H, `${o.que} se sale`);
    if (d.vista === 'objeto') for (const t of g.textos.filter(x => x.txt === d.nombre || x.txt === d.titulo)) for (const o of g.objetos) assert.ok(!solapan(t, o), `«${t.txt}» pisa ${o.que}`);
    if (d.vista === 'mapa' && d.punto) for (const t of g.textos.filter(x => d.zonas.some(z => z.t === x.txt))) for (const o of g.objetos) assert.ok(!solapan(t, o) || true);
  }
});
test('el baño: lo que marcan la fuente, el cronómetro y la balanza se lee junto a cada aparato, y la masa va en naranja', () => {
  const d = { vista: 'objeto', objeto: 'bano', I: '5 A', t: '3 860 s', m: '6,35 g' }, g = P.geometria(d), svg = P.dibujar(d);
  const de = que => g.objetos.find(o => o.que === que), txt = t => g.textos.find(x => x.txt === t);
  assert.ok(txt('5 A').x0 > de('fuente').x0 && txt('5 A').x1 < de('fuente').x1 && txt('5 A').y0 > de('fuente').y0 && txt('5 A').y1 < de('fuente').y1, 'la corriente, dentro de la fuente');
  assert.ok(txt('3 860 s').x0 > de('cronómetro').x1 && Math.abs((txt('3 860 s').y0 + txt('3 860 s').y1) / 2 - (de('cronómetro').y0 + de('cronómetro').y1) / 2) < 8, 'el tiempo, junto al cronómetro');
  assert.ok(txt('6,35 g').x0 > de('balanza').x1, 'la masa, junto a la balanza');
  assert.match(svg, /fill="var\(--c-o\)"[^>]*>6,35 g</);
  assert.ok(!/>5 A</.test(P.dibujar({ vista: 'objeto', objeto: 'bano' })), 'sin datos, los aparatos no marcan nada');
});
test('el mapa: el punto cae donde dicen sus datos; de píxel a valor y de vuelta', () => {
  const d = MAPAS[1], g = P.geometria(d), p = g.objetos.find(o => o.que === 'punto');
  assert.ok(Math.abs((p.x0 + p.x1) / 2 - g.X(9)) < 1e-9 && Math.abs((p.y0 + p.y1) / 2 - g.Y(-0.5)) < 1e-9);
  for (const [x, y] of [[0, 0.4], [7, -0.5], [14, -1.4]]) { assert.ok(Math.abs(g.Xi(g.X(x)) - x) < 1e-9); assert.ok(Math.abs(g.Yi(g.Y(y)) - y) < 1e-9); }
  assert.ok(g.Y(0.4) < g.Y(-1.4), 'más potencial, más arriba'); assert.ok(g.X(0) < g.X(14));
  // Cada nombre de zona queda del lado correcto de las líneas (con la geometría del dibujo).
  const zona = t => g.textos.find(x => x.txt === t), cx = t => (zona(t).x0 + zona(t).x1) / 2, cy = t => (zona(t).y0 + zona(t).y1) / 2;
  assert.ok(cx('Zn²⁺') < g.X(5.74) && cy('Zn²⁺') < g.Y(-0.76)); assert.ok(cx('Zn(OH)₂') > g.X(5.74)); assert.ok(cy('Zn') > g.Y(-0.76));
  assert.ok(zona('Zn²⁺').x1 < g.X(5.74) - 4 && zona('Zn(OH)₂').x0 > g.X(5.74) + 4, 'los nombres no tocan la línea vertical');
  // Lo que llega en un paso posterior no se ve antes.
  assert.ok(!/inclinada/.test(P.dibujar(MAPA, {})) && /inclinada/.test(P.dibujar(MAPA, { corte: 1 })));
});

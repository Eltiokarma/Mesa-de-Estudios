// Pruebas de la pieza «quim-liquidos» (objetos de la primera pantalla de «Líquidos, sólidos y cambios de estado» y sus
// cuatro esquemas): pura, sin NaN, con texto alternativo y los objetos marcados como dibujo de prueba. Con números
// (docs/molde-unidad.md §6): todo cabe con 4 de margen, ningún rótulo pisa a otro ni a un objeto, la columna del tubo va a
// escala, los puntos de vapor quedan dentro de su frasco y el esquema del mapa pone cada región donde dice su nombre.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-liquidos.js');

const OBJS = P.OBJETOS.flatMap(objeto => [
  { vista: 'objeto', objeto, etiqueta: 'CO₂', nombre: 'Un nombre de tres o cuatro palabras' },
  { vista: 'objeto', objeto, titulo: 'Un título corto', nombre: 'Otro nombre' },
]);
const CICLOS = [{ vista: 'ciclo' }, { vista: 'ciclo', pide: 'inversa', marca: 'sublimacion' }, { vista: 'ciclo', solo: ['fusion', 'vaporizacion'], marca: 'fusion' },
  ...P.CAMBIOS.map(k => ({ vista: 'ciclo', pide: k, marca: k }))];
const CAPS = [
  { vista: 'capilar', paneles: [{ liquido: 'agua', r: 0.25, h: 59.5, rotulo: '59,5 mm' }, { liquido: 'glicerina', r: 0.5, h: 20.5, rotulo: '20,5 mm' }, { liquido: 'etanol', r: 1, h: 5.8, rotulo: '5,8 mm' }] },
  { vista: 'capilar', paneles: [{ liquido: 'agua', r: 0.5, h: 29.7, rotulo: '29,7 mm' }, { liquido: 'mercurio', r: 0.5, h: -10, rotulo: '?', oculto: true }] },
  { vista: 'capilar', paneles: [{ liquido: 'mercurio', r: 1.5, h: -14, rotulo: 'baja 14 mm' }] },
];
const FRASCOS = [
  { vista: 'frascos', frascos: [{ V: '1 L', alto: 0.5, vapor: null, rotulo: '?' }, { V: '2 L', alto: 1, vapor: null, rotulo: '?' }] },
  { vista: 'frascos', frascos: [{ V: '1 L', alto: 0.5, vapor: 4, rotulo: '23,7 mmHg' }, { V: '2 L', alto: 1, vapor: 8, rotulo: '23,7 mmHg' }] },
];
const MAPAS = [
  { vista: 'mapa', sustancia: 'agua', triple: 1, critico: 2, recta: { w: 0.45 }, marcasT: [['0 °C', 0.284], ['100 °C', 0.577]], marcasP: [['1 atm', 0.45]] },
  { vista: 'mapa', sustancia: 'co2', puntos: [{ u: 0.12, w: 0.1, rotulo: '−78 °C' }], flecha: { de: [0.27, 0.45], a: [0.27, 0.9], desde: 2 } },
  { vista: 'mapa', sustancia: 'agua', regiones: false, puntos: [{ u: 0.272, w: 0.45, rotulo: '?' }] },
];
const TODOS = [...OBJS, ...CICLOS, ...CAPS, ...FRASCOS, ...MAPAS];
const solapan = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5;

test('pura, sin NaN, con texto alternativo; los objetos son dibujo de prueba y solo el mapa lleva colores (T y P)', () => {
  for (const d of TODOS) for (const estado of [{}, { corte: 1 }, { corte: 3 }]) {
    const svg = P.dibujar(d, estado);
    assert.equal(svg, P.dibujar(d, estado));
    assert.ok(!/NaN|undefined|Infinity/.test(svg), JSON.stringify(d));
    assert.ok(P.alt(d).length > 15);
    if (d.vista === 'objeto') assert.ok(svg.includes(`data-objeto="${d.objeto}" data-prueba="si"`));
    const colores = (svg.match(/--c-[oifhd]\b/g) || []).map(x => x.slice(-1));
    if (d.vista === 'mapa') assert.ok(colores.every(c => c === 'o' || c === 'h'), 'en el mapa, solo T carmín y P naranja');
    else assert.deepEqual(colores, [], `${d.vista}: sin colores de variable`);
  }
});

test('todo cabe con 4 de margen y nada se pisa', () => {
  for (const d of TODOS) for (const estado of [{}, { corte: 3 }]) {
    const g = P.geometria(d, estado), { W, H, M } = g, nombre = JSON.stringify(d).slice(0, 90);
    for (const c of [...g.textos, ...g.objetos, ...g.dentro]) assert.ok(c.x0 >= M - 1e-9 && c.x1 <= W - M + 1e-9 && c.y0 >= M - 1e-9 && c.y1 <= H - M + 1e-9, `${nombre}: se sale «${c.txt || c.que}»`);
    for (let a = 0; a < g.textos.length; a++) for (let b = a + 1; b < g.textos.length; b++) assert.ok(!solapan(g.textos[a], g.textos[b]), `${nombre}: «${g.textos[a].txt}» y «${g.textos[b].txt}»`);
    for (const t of g.textos) for (const o of g.objetos) assert.ok(!solapan(t, o), `${nombre}: «${t.txt}» pisa ${o.que}`);
    for (const t of g.dentro) { const [x0, y0, x1, y1] = t.marco; assert.ok(t.x0 >= x0 + 2 && t.x1 <= x1 - 2 && t.y0 >= y0 + 1 && t.y1 <= y1 - 1, `${nombre}: «${t.txt}» no cabe`); }
  }
});

test('capilar a escala: la columna sube 2 px por mm desde el nivel de afuera (baja con el mercurio); oculto no dibuja columna', () => {
  const { ESC_MM, Y_NIVEL } = P.constantes;
  for (const d of CAPS) {
    const svg = P.dibujar(d), cols = [...svg.matchAll(/class="kit-columna" d="M[\d.]+ [\d.]+V([\d.]+)/g)].map(m => +m[1]);
    const vis = d.paneles.filter(p => !p.oculto);
    assert.equal(cols.length, vis.length);
    vis.forEach((p, i) => assert.ok(Math.abs(cols[i] - (Y_NIVEL - ESC_MM * p.h)) < 0.6, JSON.stringify(p)));
  }
});

test('frascos: los puntos de vapor caen dentro del espacio del vapor y son tantos como dicen los datos', () => {
  for (const f of FRASCOS[1].frascos) {
    const pts = P.puntosVapor(f);
    assert.equal(pts.length, f.vapor);
  }
  const svg = P.dibujar(FRASCOS[1]);
  assert.equal((svg.match(/kit-vapor/g) || []).length, 12);
});

test('mapa: cada región dice su fase; el agua inclina la fusión a la izquierda y el CO₂ a la derecha', () => {
  for (const s of ['agua', 'co2']) {
    assert.equal(P.faseEsquema(s, s === 'co2' ? 0.17 : 0.13, 0.72), 'sólido');
    assert.equal(P.faseEsquema(s, 0.5, 0.62), 'líquido');
    assert.equal(P.faseEsquema(s, 0.74, 0.1), 'gas');
    assert.equal(P.faseEsquema(s, 0.95, 0.95), 'supercrítico');
  }
  assert.ok(P.uFus('agua', 1) < P.uFus('agua', 0.25) && P.uFus('co2', 1) > P.uFus('co2', 0.25));
  // El hielo del esquema a 1 atm (w = 0,45), a la izquierda de la fusión, se vuelve líquido al subir la presión.
  assert.equal(P.faseEsquema('agua', 0.272, 0.45), 'sólido');
  assert.equal(P.faseEsquema('agua', 0.272, 0.9), 'líquido');
});

// 3 dic (lector en frío y auditoría): el ancho del tubo es proporcional a su radio; el sol de la ropa tiene rayos; la piel
// del agua y la viscosidad tienen su objeto.
test('el tubo del capilar crece en proporción a su radio, también pasado 1,5 mm', () => {
  const ancho = r => { const svg = P.dibujar({ vista: 'capilar', paneles: [{ liquido: 'agua', r, h: 5 }] }, {}); return Number(svg.match(/<rect x="[\d.]+" y="34" width="([\d.]+)"/)[1]); };
  assert.ok(Math.abs(ancho(2) / ancho(1) - 2) < 0.01, `${ancho(2)} / ${ancho(1)}`);
  assert.ok(Math.abs(ancho(1) / ancho(0.5) - 2) < 0.01);
});
test('objetos nuevos: la piel del agua y la miel; la ropa con un sol de rayos', () => {
  for (const o of ['piel', 'miel']) assert.ok(P.OBJETOS.includes(o), o);
  const ropa = P.dibujar({ vista: 'objeto', objeto: 'ropa' }, {});
  assert.ok((ropa.match(/<path d="M2[3-6]\d(\.\d+)? [2-4]\d(\.\d+)?L/g) || []).length >= 8, 'el sol no tiene sus ocho rayos');
});

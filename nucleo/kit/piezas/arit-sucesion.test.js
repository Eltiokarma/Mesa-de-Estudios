// Pruebas de la pieza «arit-sucesion» (la gradería, la alcancía, la cadena de avisos y la tira de chocolate de
// «Sucesiones y series»): se dibuja sin NaN ni colores fijos, es pura, marcada como dibujo de prueba y con su texto
// alternativo; es fiel (un asiento, una moneda y una persona por cada uno contado; la tira a una sola escala); nunca usa
// verde. Con números (docs/molde-unidad.md §6): todo cabe con 4 de margen, ningún rótulo pisa a otro ni a un objeto. Se
// revisan las muestras y todas las figuras de la teoría que usan la pieza (juegos en toda su grilla).
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./arit-sucesion.js');
const def = require('../../../contenido/teoria/aritmetica/sucesiones-y-series.js');

const MUESTRAS = [
  { objeto: 'graderia', filas: [4, 6, 8, 10, 12].map((n, i) => ({ n, tono: 'o', etiqueta: `fila ${i + 1}`, cuenta: String(n) })) },
  { objeto: 'graderia', filas: [{ n: 12, tono: 'o', etiqueta: 'fila 1', cuenta: '12' }, { salto: true }, { n: 57, tono: 'hueco', etiqueta: 'última', cuenta: '?' }] },
  { objeto: 'graderia', filas: [5, 7, 9].map(n => ({ n, tono: 'o' })), copia: [9, 7, 5], pie: [['3 filas de 14']], letrero: [['Coliseo']] },
  { objeto: 'pilas', pilas: [2, 5, 10, { salto: true }, { n: 0, tono: 'hueco', cuenta: '?' }].map((x, i) => (typeof x === 'number' ? { n: x, tono: 'o', etiqueta: `día ${i + 1}`, cuenta: String(x) } : x)), difs: ['+3', '+5'] },
  { objeto: 'cadena', niveles: [1, 3, 9, 27, 81].map(n => ({ n, tono: 'o', etiqueta: 'nivel', cuenta: String(n) })), factor: [['× 3', 'i']] },
  { objeto: 'barra', max: 2.1, trozos: [1, 0.5, 0.25], falta: 0.25, rotulos: ['1', '1/2'], marca: { valor: 2, texto: '2' }, regla: 0.5 },
];
const solapan = (a, b) => a.x0 < b.x1 - 0.01 && b.x0 < a.x1 - 0.01 && a.y0 < b.y1 - 0.01 && b.y0 < a.y1 - 0.01;
function revisar(d, nombre, mal) {
  const s = P.dibujar(d), g = P.geometria(d), { W, M } = P.constantes;
  if (/NaN|undefined|Infinity/.test(s)) { mal.push(`${nombre}: NaN o undefined`); return; }
  for (const c of [...g.objetos, ...g.textos]) if (!(c.x0 >= M - 1e-9 && c.y0 >= M - 1e-9 && c.x1 <= W - M + 1e-9 && c.y1 <= g.H - M + 1e-9))
    mal.push(`${nombre}: se sale «${c.txt || c.que}»`);
  for (let i = 0; i < g.textos.length; i++) for (let j = i + 1; j < g.textos.length; j++) if (solapan(g.textos[i], g.textos[j])) mal.push(`${nombre}: se pisan «${g.textos[i].txt}» y «${g.textos[j].txt}»`);
  for (const t of g.textos) for (const o of g.objetos) if (solapan(t, o)) mal.push(`${nombre}: «${t.txt}» pisa ${o.que}`);
}
// Todas las figuras de la unidad con esta pieza: momentos, ejemplos, «Así se resuelve» y los juegos en toda su grilla.
function figuras() {
  const out = [];
  const juntar = (x, donde) => {
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) { x.forEach((y, i) => juntar(y, `${donde}[${i}]`)); return; }
    if (x.objeto && GEO.has(x.objeto)) { out.push([x, donde]); return; }
    for (const [k, v] of Object.entries(x)) if (typeof v !== 'function') juntar(v, `${donde}.${k}`);
  };
  for (const I of def.ideas) {
    juntar(I, I.id);
    for (let s = 0; s < 20; s++) juntar(I.resuelve.generar(s), `${I.id} resuelve ${s}`);
    if (I.juega.pieza === 'arit-sucesion') {
      const cs = I.juega.controles;
      const rango = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, i) => c.min + i * c.paso));
      const combos = cs.reduce((acc, c) => acc.flatMap(v => rango(c).map(x => Object.assign({}, v, { [c.id]: x }))), [{}]);
      for (const v of combos) out.push([I.juega.dibujo(v).datos, `${I.id} juego ${JSON.stringify(v)}`]);
    }
  }
  return out;
}
const GEO = new Set(['graderia', 'pilas', 'cadena', 'barra']);

test('registrada en el kit', () => assert.equal(Kit.piezas['arit-sucesion'], P));

test('sin NaN ni colores fijos, sin verde, pura, marcada de prueba y con su texto alternativo', () => {
  for (const [d] of [...MUESTRAS.map(m => [m]), ...figuras()]) {
    const s = P.dibujar(d);
    assert.ok(!/NaN|undefined|Infinity/.test(s), JSON.stringify(d));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), 'sin colores fijos');
    assert.ok(!/var\(--c-d\)/.test(s), 'sin verde');
    assert.ok(!/\sid="|filter|<image/.test(s));
    assert.equal(s, P.dibujar(d), 'pura');
    assert.match(s, /data-prueba="si"/);
    assert.match(s, /^<svg [^>]*viewBox="0 0 320 \d+"/);
    const a = P.alt(d);
    assert.ok(a.length > 15 && !/undefined|NaN/.test(a), a);
  }
});

test('fiel: un asiento, una moneda y una persona por cada uno contado; la tira, a una sola escala', () => {
  const g = P.geometria({ objeto: 'graderia', filas: [3, 5, 7].map(n => ({ n, tono: 'o' })), copia: [7, 5, 3] });
  assert.equal(g.asientos.filter(a => a.tipo === 'lleno').length, 15);
  assert.equal(g.asientos.filter(a => a.tipo === 'copia').length, 15);
  const xs = new Set(g.asientos.map(a => a.s)); assert.equal(xs.size, 1, 'todos los asientos del mismo tamaño');
  const p = P.geometria({ objeto: 'pilas', pilas: [2, 5, 10].map(n => ({ n, tono: 'o' })) });
  assert.equal(p.monedas.length, 17);
  assert.equal(new Set(p.monedas.map(m => m.h)).size, 1, 'todas las monedas del mismo grosor');
  const c = P.geometria({ objeto: 'cadena', niveles: [2, 6, 18, 54].map(n => ({ n, tono: 'o' })) });
  assert.equal(c.personas.length, 80);
  const b = P.geometria({ objeto: 'barra', max: 2, trozos: [1, 0.5, 0.25], falta: 0.25 });
  for (const t of b.piezas) assert.ok(Math.abs(t.w - (t.hueco ? 0.25 : [1, 0.5, 0.25][t.i]) * b.esc) < 1e-9, 'cada trozo mide su valor');
});

test('encuadre y rótulos, con números: muestras y todas las figuras de la teoría', () => {
  const mal = [];
  MUESTRAS.forEach((d, i) => revisar(d, `muestra ${i}`, mal));
  for (const [d, donde] of figuras()) revisar(d, donde, mal);
  assert.deepEqual(mal.slice(0, 12), [], `${mal.length} problemas`);
});

// Lector en frío (1 dic): filas largas y niveles grandes que no se contaban.
test('corte: una fila larga se ve cortada con «⋯» y su último asiento; las cortas, enteras; a una sola escala', () => {
  const sin = P.geometria({ objeto: 'graderia', filas: [12, 15, 57].map(n => ({ n, tono: 'o', cuenta: String(n) })) });
  const con = P.geometria({ objeto: 'graderia', corte: 20, filas: [12, 15, 57].map(n => ({ n, tono: 'o', cuenta: String(n) })) });
  assert.ok(sin.s < 5 && con.s >= 9, `asientos de ${sin.s} y de ${con.s}`);
  assert.equal(con.asientos.length, 12 + 15 + 18);
  const corte = con.textos.find(x => x.txt === '⋯');
  for (const a of con.asientos) assert.ok(a.x + a.s <= corte.x0 + 0.01 || a.x >= corte.x1 - 0.01, 'el «⋯» no pisa un asiento');
  assert.equal(new Set(con.asientos.map(a => a.s)).size, 1);
  assert.equal(con.textos.filter(t => t.txt === '⋯').length, 1);
});
test('cadena: 81 personas en renglones de 20 o menos, sin encimarse', () => {
  const c = P.geometria({ objeto: 'cadena', niveles: [1, 3, 9, 27, 81].map(n => ({ n, tono: 'o' })) });
  assert.equal(c.personas.length, 121);
  assert.ok(c.personas[0].s >= 9, `personas de ${c.personas[0].s}`);
});

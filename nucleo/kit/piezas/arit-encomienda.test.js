// Pruebas de la pieza «arit-encomienda» (Lógica proposicional): limpia, pura, de alto fijo, marcada como dibujo de
// prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego en
// toda su grilla, la predicción, «Mira» paso a paso, la regla, «En el mundo», los ejemplos, «Así se resuelve» y «Ahora tú»
// en 60 semillas). Además: los papeles de color, que nada de lo que se ve antes de responder trae violeta, y que cada
// caja dibuja solo lo que tiene. Usa las cajas y las pruebas comunes de rm-pruebas.js (sin verde ni carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-encomienda.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'cajas', cajas: [{ nombre: 'A', etiqueta: true, sello: true, cinta: true }] },
  { escena: 'cajas', cajas: [{ nombre: 'A', etiqueta: true, sello: false, marca: 'pasa' }, { nombre: 'B', etiqueta: false, sello: true, marca: { t: 'no pasa', papel: 'seguro' } }, { nombre: 'C', funda: true }] },
  { escenas: [{ escena: 'papel', lineas: ['Pasa la caja que tiene', 'etiqueta o sello'] },
    { escena: 'cajas', cajas: [1, 2, 3, 4].map(i => ({ nombre: `caja ${i}`, etiqueta: i < 3, sello: i % 2 === 1, cinta: i === 4, marca: { t: i < 4 ? 'pasa' : 'no pasa', desde: 1 } })) }], nota: [{ t: 'Pasan 3 de las 4 cajas', papel: 'seguro', desde: 2 }] },
  { escena: 'cajas', cajas: [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ nombre: String(i), etiqueta: i !== 6, cinta: i % 2 === 0 })) },
  { escena: 'cajas', cajas: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => ({ nombre: String(i), etiqueta: i % 3 === 0, sello: i % 2 === 0, marca: 'no pasa' })) },
  { escena: 'papel', tipo: 'nota', lineas: ['No es cierto que la caja', 'tenga etiqueta y sello.'] },
  { escena: 'tabla', columnas: [{ t: 'p', papel: 'p' }, { t: 'q', papel: 'q' }, { t: 'p ∧ q' }, { t: '(p → q) ∨ (q → p)' }], fila: [1],
    filas: [['V', 'V', 'V', { t: 'V', papel: 'seguro', marco: true }], ['V', 'F', 'F', { t: 'V', desde: 1 }], ['F', 'V', 'F', 'V'], ['F', 'F', 'F', '?']] },
  { escena: 'tabla', columnas: [{ t: 'p', papel: 'p' }, { t: 'q', papel: 'q' }, { t: 'r' }, { t: '(p ∧ q) → r' }],
    filas: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i < 4 ? 'V' : 'F', i % 4 < 2 ? 'V' : 'F', i % 2 ? 'F' : 'V', i === 1 ? 'F' : 'V']) },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/aritmetica/logica-proposicional.js');
  for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
  const out = [], add = (donde, pieza, dib, antes) => { if (dib && dib.datos && (dib.pieza || pieza) === P.id) out.push({ donde, datos: dib.datos, estado: dib.estado || {}, antes: !!antes }); };
  for (const idea of def.ideas) {
    const p = idea.pieza;
    for (const [i, t] of ((idea.lee && idea.lee.tarjetas) || []).entries()) add(`${idea.id} lee ${i + 1}`, t.pieza || p, t.dibujo, true);
    const j = idea.juega, base = Teoria.inicio(j);
    for (const v of Teoria.grilla(j.controles || [])) add(`${idea.id} juega ${JSON.stringify(v)}`, j.pieza || p, j.dibujo(Object.assign({}, base, v)));
    add(`${idea.id} predice`, idea.predice.pieza || p, idea.predice.dibujo, true);
    add(`${idea.id} revelar`, idea.predice.pieza || p, idea.predice.revelar);
    for (const [i, paso] of idea.mira.pasos.entries()) add(`${idea.id} mira ${i + 1}`, idea.mira.pieza || p, { datos: idea.mira.datos, estado: paso.estado });
    const fr = Teoria.figuraRegla(idea);
    add(`${idea.id} regla`, fr.pieza || p, fr);
    if (idea.mundo && idea.mundo.figura) add(`${idea.id} mundo`, idea.mundo.figura.pieza || p, idea.mundo.figura);
    for (const [i, e] of (idea.ejemplos || []).entries()) if (e.figura) add(`${idea.id} ejemplo ${i + 1}`, e.figura.pieza, e.figura, true);
    for (let s = 0; s < semillas; s++) {
      const a = idea.ahoraTu.generar(s);
      add(`${idea.id} ahora tú ${s}`, idea.ahoraTu.pieza || p, a.dibujo, true);
      if (a.solucion) add(`${idea.id} ahora tú ${s} solución`, idea.ahoraTu.pieza || p, a.solucion.dibujo);
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
      for (const [k, x] of r.pasos.entries()) add(`${idea.id} resuelve ${s} paso ${k + 1}`, idea.resuelve.pieza || p, x.dibujo);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);

R.comunes(P, TODAS, { minTeoria: 20 });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { p: 'o', q: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(x => x.antes);
  assert.ok(antes.length > 10, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('cada caja dibuja solo lo que tiene: etiqueta naranja, sello turquesa, cinta de tinta; la funda no deja ver nada', () => {
  const dib = c => P.dibujar({ escena: 'cajas', cajas: [c] }, {});
  const cuenta = (s, re) => (s.match(re) || []).length;
  for (const etiqueta of [true, false]) for (const sello of [true, false]) for (const cinta of [true, false]) {
    const s = dib({ etiqueta, sello, cinta });
    assert.equal(cuenta(s, /<rect[^>]*stroke="var\(--c-o\)"/g), etiqueta ? 1 : 0, 'etiqueta');
    assert.equal(cuenta(s, /<circle[^>]*stroke="var\(--c-i\)"/g), sello ? 1 : 0, 'sello');
    assert.equal(cuenta(s, /fill-opacity="0.7"/g), cinta ? 2 : 0, 'cinta');
  }
  const f = dib({ funda: true, etiqueta: true, sello: true, cinta: true });
  assert.ok(!/var\(--c-[oi]\)/.test(f) && !/fill-opacity="0.7"/.test(f), 'la funda tapa todo');
  assert.notEqual(dib({ etiqueta: true }), dib({ sello: true }));
});

test('la tabla de verdad escribe cada celda una vez y respeta el corte', () => {
  const d = { escena: 'tabla', columnas: [{ t: 'p' }, { t: 'q' }, { t: 'p ∨ q' }], filas: [['V', 'V', { t: 'V', desde: 1 }], ['F', 'F', { t: 'F', desde: 2 }]] };
  const celdas = c => [...P.dibujar(d, { corte: c }).matchAll(/<text[^>]*>([VF])</g)].length;
  assert.deepEqual([celdas(0), celdas(1), celdas(2)], [4, 5, 6]);
});

test('tabla: una columna con desde no se dibuja antes de su paso (lector en frío, 10 dic)', () => {
  const d = { escena: 'tabla', columnas: [{ t: 'p' }, { t: 'p Δ q', desde: 2 }], filas: [['V', { t: 'F', desde: 2 }]] };
  const visible = c => P.dibujar(d, { corte: c }).replace(/aria-label="[^"]*"/, '');
  assert.ok(!/Δ/.test(visible(1)));
  assert.ok(/Δ/.test(visible(2)));
});

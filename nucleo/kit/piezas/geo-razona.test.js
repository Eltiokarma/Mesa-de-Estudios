// Pruebas de la pieza «geo-razona» (Razonamiento con figuras, etapa 14): limpia, pura, de alto fijo, marcada como dibujo
// de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, en las muestras de abajo
// y en todas las figuras de la unidad que la usan (Lee, el juego en toda su grilla, la predicción, «Mira» paso a paso, la
// regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60 semillas). Además: los papeles de color, que nada de lo que
// se ve antes de responder trae violeta y que las baldosas dibujan sus uniones y su borde contados uno por uno. Usa las
// pruebas comunes de rm-pruebas.js (sin verde ni carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./geo-razona.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'baldosas', celdas: [[0, 0], [1, 0], [2, 0], [1, 1]], mesa: true, uniones: true, lado: '10 cm', meta: 'P = ?' },
  { escena: 'baldosas', celdas: [[0, 0], [1, 0], [0, 1], [1, 1]], borde: 'seguro', numeros: [{ c: 0, f: 0, t: '3' }] },
  { escena: 'serie', tarjetas: [{ flecha: 0, rayas: 1, papelRayas: 'factor', rotulo: '1.ª' }, { flecha: 2, rayas: 2, papelRayas: 'factor', rotulo: '2.ª' }, { oculta: true, rotulo: '?' }] },
  { escena: 'serie', analogia: true, tarjetas: [{ flecha: 0, punto: 0, rotulo: 'A' }, { flecha: 4, punto: 2, rotulo: 'B' }, { flecha: 2, sombra: 1, rotulo: 'C' }, { oculta: true, rotulo: '?' }] },
  { escena: 'tarjetas', figs: [{ forma: 'tri', esquinas: ['2', '3', '4'], centro: '10', marca: { t: 'cumple', papel: 'factor' } }, { forma: 'cua', esquinas: ['1', '2', '3', '4'], centro: '?' }] },
  { escena: 'paraderos', p: 9, nombres: 'ABCDEFGHI'.split(''), marcar: [{ de: 0, a: 3, papel: 'dato' }] },
  { escena: 'abanico', r: 8, t: 4, numeros: true, marcar: [{ i: 0, j: 7, k: 3, papel: 'dato' }] },
  { escena: 'abanico', r: 5, t: 2, objeto: 'tijeral', numeros: true },
  { escena: 'ventana', f: 4, c: 6, colores: true, estrella: [2, 1], marcar: [{ c0: 0, c1: 2, f0: 0, f1: 1, papel: 'seguro', desde: 1 }] },
  { escena: 'cubos', cubos: [[0, 0, 0, 'dato'], [1, 0, 0], [0, 1, 0], [0, 0, 1, 'factor']] },
  { escena: 'cubos', cajas: true, cubos: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1]] },
  { escena: 'pisos', pisos: [0, 1, 2].map(k => ({ titulo: `piso ${k + 1}`, celdas: [[null, null, null], [null, k === 1 ? 'seguro' : null, null], [null, null, null]] })) },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/geometria/razonamiento-con-figuras.js');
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

R.comunes(P, TODAS, { minTeoria: 300 });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(f => f.antes);
  assert.ok(antes.length > 200, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

// Las baldosas: cada lado compartido se dibuja una vez como unión (turquesa) y cada lado del borde una vez (tinta gruesa).
test('baldosas: uniones y lados del borde dibujados uno por uno', () => {
  const casos = [[[0, 0], [1, 0], [2, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]]];
  for (const cs of casos) {
    const h = new Set(cs.map(c => `${c[0]},${c[1]}`));
    let E = 0; for (const [c, f] of cs) { if (h.has(`${c + 1},${f}`)) E++; if (h.has(`${c},${f + 1}`)) E++; }
    const s = P.dibujar({ escena: 'baldosas', celdas: cs, uniones: true }, {});
    assert.equal((s.match(/stroke="var\(--c-i\)" stroke-width="3.5"/g) || []).length, E, 'uniones');
    assert.equal((s.match(/stroke="currentColor" stroke-width="3"/g) || []).length, 4 * cs.length - 2 * E, 'lados del borde');
  }
});

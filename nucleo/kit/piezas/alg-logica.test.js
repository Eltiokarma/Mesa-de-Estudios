// Pruebas de la pieza «alg-logica» (Lógica, conjuntos y juegos lógicos): limpia, pura, de alto fijo, marcada como dibujo
// de prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego en
// toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: que lo que se ve antes de responder no trae violeta, y que un papelito tachado lleva su raya.
// Usa las cajas y las pruebas comunes de rm-pruebas.js (sin verde ni carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./alg-logica.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'biblioteca', carteles: [{ t: ['Si te llevas un libro,', 'dejas tu carné.'] }],
    fichas: ['Ana', 'Beto', 'Ciro', 'Dana'].map((t, k) => ({ t, insignias: [{ forma: 'libro', si: k < 2, color: 'o' }, { forma: 'carne', si: k % 2 === 0 ? true : k === 3 ? null : false, color: 'i' }], pie: k === 1 ? { t: '✗', color: 'f', desde: 1 } : '✓' })) },
  { escena: 'talleres', fichas: ['Elsa', 'Fito', 'Gina', 'Hugo', 'Iris'].map((t, k) => ({ t, insignias: [{ forma: 'letra', t: 'A', si: k < 3, color: 'o' }, { forma: 'letra', t: 'B', si: k > 1, color: 'i' }], marco: k === 0 ? { color: 'f', desde: 1 } : undefined })), columnas: 5 },
  { escena: 'cremas', fichas: ['mayonesa', 'kétchup', 'tártara'].map((t, k) => ({ tipo: 'botella', t, on: k !== 1 })),
    lista: { titulo: 'Pedidos distintos', items: ['∅', '{m}', '{k}', '{t}', '{m, k}', '{m, t}', '{k, t}', { t: '{m, k, t}', color: 'f', desde: 1 }], filas: 2 } },
  { escena: 'focos', columnas: 5, fichas: [true, true, false, true, false].map((on, k) => ({ tipo: 'foco', t: String(k + 1), on })), nota: [{ t: '«Todos encendidos»: F' }, { t: '«Algún foco encendido»: V', desde: 1 }], notas: 2 },
  { escena: 'cola', carteles: [{ t: 'Lía está antes que Nico.', rotulo: 'Lo único que se sabe:' }], fichas: ['', '', ''].map((t, k) => ({ tipo: 'hueco', numero: ['1.º', '2.º', '3.º'][k] })),
    lista: { titulo: 'Los 6 órdenes', items: ['Lía, Mario, Nico', { t: 'Nico, Lía, Mario', fuera: 1 }, { t: 'Mario, Lía, Nico', color: 'f', desde: 2 }] } },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/algebra/logica-y-conjuntos.js');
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
    if (fr) add(`${idea.id} regla`, fr.pieza || p, fr);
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

R.comunes(P, TODAS, { minTeoria: 20, cortes: [0, 1, 2, 3, 4, 5] });

test('lo que se ve antes de responder no trae violeta', () => {
  for (const { donde, datos, estado, antes } of TEORIA) if (antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), donde);
});

test('un papelito tachado lleva su raya y queda tenue desde su corte, no antes', () => {
  const d = MUESTRAS[4];
  assert.ok(!/data-tacha/.test(P.dibujar(d, { corte: 0 })));
  assert.match(P.dibujar(d, { corte: 1 }), /data-papel="fuera" opacity="0.5"/);
  assert.match(P.dibujar(d, { corte: 1 }), /data-tacha="si"/);
});

test('las cinco escenas se dibujan y tienen texto alternativo con lo que se ve', () => {
  for (const d of MUESTRAS) assert.match(P.dibujar(d, {}), new RegExp(`data-objeto="${d.escena}"`));
  assert.match(P.alt(MUESTRAS[0]), /Beto \(libro: sí, carné: no\)/);
  assert.match(P.alt(MUESTRAS[3]), /foco 3 apagado/);
});

// Lector en frío (10 dic): el foco encendido se pintaba gris y se veía apagado. Encendido: relleno naranja (p); apagado: hueco.
test('focos: el encendido tiene luz y el apagado no', () => {
  const s = P.dibujar(MUESTRAS[3], {});
  assert.equal((s.match(/data-luz="si"/g) || []).length, 3);
  assert.equal((s.match(/data-luz="no"/g) || []).length, 2);
  assert.match(s, /fill="var\(--c-o\)"[^>]*data-luz="si"/);
});

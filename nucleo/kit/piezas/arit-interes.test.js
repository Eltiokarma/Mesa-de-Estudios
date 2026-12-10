// Pruebas de la pieza «arit-interes» (Interés y descuento): limpia, pura, de alto fijo, marcada como dibujo de prueba,
// todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego en
// toda su grilla, la predicción, «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60
// semillas). Además: los papeles de color y que nada de lo que se ve antes de responder trae violeta. Usa las cajas y
// las pruebas comunes de rm-pruebas.js (sin verde ni carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-interes.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'libreta', titulo: 'Libreta de ahorros', lineas: [{ t: 'Capital: S/ 1500', papel: 'dato' }, { t: 'Tasa: 6 % anual', papel: 'factor' }], filas: [{ t: 'Año 1', monto: '+ S/ 90' }, { t: 'Año 2', monto: '+ S/ 90' }], filasMax: 5, pie: [{ t: 'Interés (I)', monto: 'S/ 180' }, { t: 'Monto (M)', monto: 'S/ 1680' }] },
  { escena: 'libreta', titulo: 'Depósito a plazo fijo', lineas: ['Capital: ?'], columnas: ['Año', 'Interés', 'Saldo'], filas: [['1', 'S/ 400', 'S/ 2400'], ['2', 'S/ 480', { t: 'S/ 2880', papel: 'seguro' }]] },
  { escenas: [{ escena: 'aviso', lineas: ['Préstamos', { t: '40 % anual', papel: 'factor' }, 'capitalizable cada trimestre'] }, { escena: 'letra', monto: { t: 'S/ 12 000', papel: 'dato' }, lineas: ['Vence en 10 meses', { t: 'Tasa de descuento: 24 % anual', papel: 'factor' }] }] },
  { escena: 'tiempo', titulo: 'Meses desde hoy', min: 0, max: 6, marcas: [{ x: 0, t: 'hoy', t2: 'recibe S/ 2280' }, { x: 1, t: 'vence', t2: 'S/ 2400', papel: 'dato' }], tramo: { de: 0, a: 1, t: 'falta 1 mes' } },
  { escena: 'tiempo', min: 0, max: 12, marcas: [{ x: 2, t: 'S/ 1000', t2: 'letra 1', papel: 'dato' }, { x: 3, t: 'S/ 3000', t2: 'letra 2', papel: 'dato' }, { x: 2.75, t: 'S/ 4000', t2: 'letra única', hueco: true }] },
  { escena: 'barras', max: 1200, barras: [{ rotulo: 'Comercial: entrega', texto: 'S/ 960', partes: [{ valor: 960, papel: 'dato' }, { valor: 240, tenue: true }] }, { rotulo: 'Racional: entrega', texto: 'S/ 1000', partes: [{ valor: 1000, papel: 'dato' }, { valor: 200, tenue: true }] }] },
  { escena: 'tabla', columnas: ['Capital', 'Tasa', 'Monto'], filas: [['S/ 7000', '12 % anual', '1,6 veces'], ['S/ 8000', '8 % anual', '1,4 veces']] },
];

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/aritmetica/interes-y-descuento.js');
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

R.comunes(P, TODAS, { minTeoria: 20, cortes: [0, 1, 2, 3, 4, 9] });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 9]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(x => x.antes);
  assert.ok(antes.length > 10, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

test('la línea del tiempo pone cada marca en su lugar y no cambia el orden de los rótulos', () => {
  const s = P.dibujar(MUESTRAS[4]);
  const cx = [...s.matchAll(/<circle cx="([\d.]+)" cy="[\d.]+" r="4.5"/g)].map(m => +m[1]);
  assert.equal(cx.length, 3);
  assert.deepEqual(cx.slice().sort((a, b) => a - b), cx, 'las marcas van de izquierda a derecha');
  assert.ok(Math.abs(cx[0] - (18 + 2 * 284 / 12)) < 0.02, `${cx[0]}`);
});

test('las barras van a la misma escala', () => {
  const s = P.dibujar(MUESTRAS[5]), ws = [...s.matchAll(/<rect data-caja="si" x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="14"/g)].map(m => +m[1]);
  assert.equal(ws.length, 4);
  assert.ok(Math.abs(ws[0] / ws[2] - 960 / 1000) < 0.01, `${ws[0]} y ${ws[2]}`);
});

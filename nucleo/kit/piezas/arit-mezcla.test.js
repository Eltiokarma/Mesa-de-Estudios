// Pruebas de la pieza «arit-mezcla» (Mezclas y aleaciones): limpia, pura, de alto fijo, marcada como dibujo de prueba, todo
// dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que la usan (Lee, el juego en
// toda su grilla, la predicción, «Mira» paso a paso, la regla y los ejemplos). Usa las cajas y las pruebas comunes de
// rm-pruebas.js (sin verde ni carmín).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./arit-mezcla.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'recipientes', items: [{ icono: 'saco', titulo: 'Corriente', lineas: [{ t: '5 kg', papel: 'dato' }, { t: 'S/ 24 el kilo', papel: 'factor' }] }, { icono: 'saco', titulo: 'De Sandia', lineas: [{ t: '3 kg', papel: 'dato' }, { t: 'S/ 40 el kilo', papel: 'factor' }], tam: 0.7 }, { icono: 'saco', titulo: 'Mezcla', lineas: ['8 kg', { t: 'S/ 30 el kilo', papel: 'seguro' }] }], signos: ['+', '='] },
  { escena: 'recipientes', items: [{ icono: 'jarra', titulo: 'Zumo' }, { icono: 'olla', titulo: 'Olla' }, { icono: 'bidon', titulo: 'Bidón' }] },
  { escena: 'recipientes', items: [{ icono: 'lingote', titulo: 'Oro', lineas: ['30 g'] }, { icono: 'anillo', titulo: 'Anillo', lineas: ['8 g'] }], signos: ['+'] },
  { escena: 'tiras', tiras: [{ rotulo: 'Antes', total: 10, puro: 2, texto: '2 kg de 10 kg' }, { rotulo: 'Después', total: 8, puro: 2, texto: '2 kg de 8 kg', desde: 1 }] },
  { escena: 'recta', min: 8, max: 14, puntos: [{ x: 8, arriba: 'S/ 8', papel: 'factor' }, { x: 14, arriba: 'S/ 14', papel: 'factor' }, { x: 10, abajo: 'S/ 10', hueco: true }], tramos: [{ a: 8, b: 10, t: '2' }, { a: 10, b: 14, t: '4' }] },
  { escena: 'aspa', cabeza: ['precio', 'meta', 'partes'], a: { t: 'S/ 8', papel: 'factor' }, b: { t: 'S/ 14', papel: 'factor' }, m: 'S/ 12', da: { t: '14 − 12 = 2', papel: 'dato', desde: 1 }, db: { t: '12 − 8 = 4', papel: 'dato', desde: 1 }, pie: 'de la barata, 2 partes; de la cara, 4' },
  { escena: 'tabla', columnas: [{ t: 'Café' }, { t: 'Kilos', papel: 'dato' }, { t: 'Precio', papel: 'factor' }, { t: 'Costo' }], filas: [['corriente', '5', 'S/ 24', 'S/ 120'], ['Sandia', '3', 'S/ 40', 'S/ 120'], { celdas: ['mezcla', '8', '?', 'S/ 240'], raya: true }] },
];

function deLaTeoria() {
  const def = require('../../../contenido/teoria/aritmetica/mezclas-y-aleaciones.js');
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
  }
  return out;
}
const TEORIA = deLaTeoria();
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);

R.comunes(P, TODAS, { minTeoria: 40 });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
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

test('cada ícono se dibuja distinto', () => {
  const vs = ['saco', 'jarra', 'olla', 'bidon', 'lingote', 'anillo'].map(x => P.icono(x, 40, 40));
  assert.equal(new Set(vs).size, vs.length);
});

test('las tiras van a la misma escala: el largo es el total y la parte rellena, lo puro', () => {
  const s = P.dibujar({ escena: 'tiras', max: 20, tiras: [{ rotulo: 'a', total: 20, puro: 8 }, { rotulo: 'b', total: 10, puro: 5 }] }, {});
  const ws = [...s.matchAll(/<rect data-caja="si" x="8" y="[\d.]+" width="([\d.]+)" height="18"/g)].map(m => +m[1]);
  assert.equal(ws.length, 4);
  assert.ok(Math.abs(ws[1] / ws[0] - 0.4) < 0.01 && Math.abs(ws[2] / ws[0] - 0.5) < 0.01 && Math.abs(ws[3] / ws[2] - 0.5) < 0.01, ws.join(', '));
});

// Auditor (10 dic): la jarra dibuja sus litros. Con nivel 0 va vacía; con más nivel, el líquido sube.
test('la jarra con nivel: vacía con 0 litros y más alta con más litros', () => {
  const alto = nivel => { const svg = P.dibujar({ escena: 'recipientes', items: [{ icono: 'jarra', titulo: 'Agua', lineas: ['x'], nivel }] });
    const m = svg.match(/data-liquido="si" d="M[\d.-]+ [\d.-]+L[\d.-]+ ([\d.-]+)/); return m ? +m[1] : null; };
  assert.equal(alto(0), null, 'con 0 L no hay líquido');
  assert.ok(alto(0.25) > alto(0.75), 'con más litros el líquido llega más arriba (y menor)');
  const def = require('../../../contenido/teoria/aritmetica/mezclas-y-aleaciones.js');
  const juego = def.ideas.find(i => i.id === 'concentracion').juega, jarras = v => juego.dibujo(v).datos.escenas[0].items;
  assert.equal(jarras({ Z: 2, A: 0 })[1].nivel, 0, 'el agua con 0 L va vacía en el juego');
  assert.ok(jarras({ Z: 2, A: 6 })[2].nivel > jarras({ Z: 2, A: 6 })[0].nivel, 'el refresco tiene más litros que el zumo');
});

// Lector en frío (10 dic): los dos rótulos de los tramos de la recta en el mismo renglón cuando caben; la cadena existe.
test('recta: «le falta» y «le sobra» a la misma altura; hay ícono de cadena', () => {
  const svg = P.dibujar({ escena: 'recta', min: 8, max: 14, puntos: [{ x: 11, abajo: 'mezcla', hueco: true }], tramos: [{ a: 8, b: 11, t: 'le falta' }, { a: 11, b: 14, t: 'le sobra' }] });
  const y = t => (svg.match(new RegExp(`y="([\\d.]+)"[^>]*>${t}<`)) || [])[1];
  assert.ok(y('le falta') && y('le falta') === y('le sobra'), `${y('le falta')} y ${y('le sobra')}`);
  assert.match(P.dibujar({ escena: 'recipientes', items: [{ icono: 'cadena', titulo: 'Cadena', lineas: ['12 g'] }] }), /<ellipse/);
});

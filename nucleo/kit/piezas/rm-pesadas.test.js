// Pruebas de la pieza «rm-pesadas» (Cortes, pesadas y balanzas): limpia, pura, de alto fijo, marcada como dibujo de
// prueba, todo dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo, con números y no a ojo
// (docs/molde-unidad.md §6), en las muestras de abajo y en todas las figuras de la unidad que usan la pieza (Lee, el juego
// en toda su grilla, la predicción, «Mira» paso a paso, la regla, «En el mundo», los ejemplos, «Así se resuelve» y «Ahora
// tú» en 60 semillas). Además: los papeles de color, que nada de lo que se ve antes de responder trae violeta, y que lo que
// dice el dato se ve (los cortes, los trozos sueltos, los postes, la inclinación). Usa las cajas de rm-pruebas.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-pesadas.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'soga', meta: 'Soga de 12 m', cortes: 5, rotL: { t: 'L = 12 m', papel: 'dato' }, rotTrozo: { t: 'd = 2 m', papel: 'factor' } },
  { escena: 'soga', cerrada: true, cortes: 5, rotL: { t: 'Aro de 60 cm', papel: 'dato' }, rotTrozo: { t: '5 cortes', papel: 'seguro' } },
  { escena: 'soga', cerrada: true, cortes: 0, rotL: 'Aro', rotTrozo: 'trozos de 12 cm' },
  { escena: 'soga', postes: true, cortes: 6, rotL: '60 m' },
  { escena: 'soga', postes: true, parcial: true, cerrada: true, cortes: 0, rotL: 'contorno: 60 m', rotTrozo: 'cada 3 m', nota: 'El dibujo no está a escala.' },
  { escena: 'cartulina', meta: 'Tira de 8', filas: 1, columnas: 8, piezas: [2, 2, 2, 2], nota: 'Apilando' },
  { escena: 'cartulina', filas: 3, columnas: 4, lineas: [{ eje: 'v', en: 2, hecho: 1 }, { eje: 'h', en: 1 }], rotulo: '3 × 4 = 12' },
  { escena: 'cartulina', filas: 1, columnas: 40, rotulo: 'T = 40' },
  { escena: 'balanza', balanzas: [{ izq: [{ tipo: 'pina', n: 2 }], der: [{ tipo: 'papaya', n: 3 }] }, { izq: [{ tipo: 'papaya', n: 1 }], der: [{ tipo: 'mango', n: 12, papel: 'seguro' }] }] },
  { escena: 'balanza', balanzas: [{ izq: [{ tipo: 'saco', t: '7 kg' }, { tipo: 'pesa', t: '3 kg' }], der: [{ tipo: 'pesa', t: '9 kg' }, { tipo: 'pesa', t: '1 kg' }], rotIzq: '7 + 3 = 10', rotDer: '9 + 1 = 10' }] },
  { escena: 'balanza', balanzas: [{ izq: [{ tipo: 'canica', n: 3 }], der: [{ tipo: 'canica', n: 3 }], estado: 'duda' }], afuera: [{ tipo: 'canica', n: 4 }] },
  { escena: 'balanza', balanzas: [{ izq: [{ tipo: 'monton', t: '9 kg' }, { tipo: 'pesa', t: '6 kg' }], der: [{ tipo: 'monton', t: '15 kg' }], estado: 'igual' }], afuera: [{ tipo: 'saco', t: '40 kg' }] },
];

test('lo que dice el dato se ve: cortes, trozos sueltos, postes, inclinación y el «?» de la duda', () => {
  const trozos = c => (P.dibujar({ escena: 'soga', cortes: c }, {}).match(/<rect[^>]*rx="5"/g) || []).length;
  assert.equal(trozos(0), 1); assert.equal(trozos(5), 6);
  const arcos = c => (P.dibujar({ escena: 'soga', cerrada: true, cortes: c }, {}).match(/<path[^>]*A/g) || []).length;
  assert.equal(arcos(5), 5);
  const postes = (c, cerrada) => (P.dibujar({ escena: 'soga', postes: true, cerrada, cortes: c }, {}).match(/rx="1"/g) || []).length;
  assert.equal(postes(6, false), 7); assert.equal(postes(6, true), 6);
  assert.equal(postes(6, false) , 7);
  const parcial = (P.dibujar({ escena: 'soga', postes: true, parcial: true, cortes: 0 }, {}).match(/rx="1"/g) || []).length;
  assert.equal(parcial, 2, 'con parcial, el dibujo no dice cuántos postes son');
  // La inclinación: el platillo que baja queda más abajo.
  const yPlato = (est, k) => { const s = P.dibujar({ escena: 'balanza', balanzas: [{ izq: [], der: [], estado: est }] }, {}); const m = [...s.matchAll(/<path data-caja="si" d="M([\d.]+) ([\d.]+)L[\d.]+ [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+Z" fill="currentColor" fill-opacity="0.15"/g)]; return +m[k][2]; };
  assert.ok(yPlato('izq', 0) > yPlato('izq', 1), 'baja la izquierda');
  assert.ok(yPlato('der', 1) > yPlato('der', 0), 'baja la derecha');
  assert.equal(yPlato('igual', 0), yPlato('igual', 1));
  assert.ok(P.dibujar({ escena: 'balanza', balanzas: [{ izq: [], der: [], estado: 'duda' }] }, {}).includes('>?<'));
  const escenas = ['soga', 'cartulina', 'balanza'].map(e => P.dibujar({ escena: e }, {}));
  assert.equal(new Set(escenas).size, escenas.length);
});

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/cortes-y-pesadas.js');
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
      const r = idea.resuelve.generar(s);
      add(`${idea.id} resuelve ${s}`, idea.resuelve.pieza || p, r.dibujo, true);
    }
  }
  return out;
}
const TEORIA = deLaTeoria(60);
const TODAS = MUESTRAS.map((d, k) => ({ donde: `muestra ${k + 1}`, datos: d, estado: {} })).concat(TEORIA);

R.comunes(P, TODAS, { minTeoria: 300, cortes: [0, 1, 2, 3] });

test('papeles de color fijos y violeta solo en lo seguro', () => {
  assert.deepEqual(P.PAPELES, { dato: 'o', factor: 'i', seguro: 'f', tenue: 'tenue' });
  for (const { donde, datos } of TODAS) for (const c of [0, 5]) {
    const s = P.dibujar(datos, { corte: c }).replace(/<g class="kit-aparece" data-marca="seguro"[^>]*>.*?<\/g>/g, '');
    assert.ok(!/var\(--c-f\)/.test(s), `${donde}: violeta fuera de lo seguro`);
  }
});

test('lo que el alumno ve antes de responder no trae violeta', () => {
  const antes = TEORIA.filter(f => f.antes);
  assert.ok(antes.length > 150, `${antes.length}`);
  for (const { donde, datos, estado } of antes) assert.ok(!/var\(--c-f\)/.test(P.dibujar(datos, estado)), `${donde}: violeta antes de responder`);
});

// Ronda 1 del lector en frío (3 dic 2026): cada prueba falla con la pieza anterior.
test('el largo de un trozo va en una cota sobre ese trozo, no sobre la soga entera', () => {
  const s = P.dibujar({ escena: 'soga', cortes: 0, trozo: 15 / 210, rotL: { t: '210 cm', papel: 'dato' }, rotTrozo: { t: '15 cm', papel: 'factor' } }, {});
  // Sin cortes, la soga no se pinta del color del trozo.
  assert.ok(!/<rect[^>]*rx="5"[^>]*var\(--c-i\)/.test(s), 'la soga entera pintada del color del trozo');
  // Hay una cota turquesa, más corta que la soga.
  const cotas = [...s.matchAll(/<line data-caja="si" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="\2" stroke="var\(--c-i\)"/g)].map(m => +m[3] - +m[1]);
  assert.ok(cotas.length === 1 && cotas[0] < 100, `cota del trozo: ${cotas}`);
});

test('cada objeto conserva su color al resolver: solo su número se vuelve violeta', () => {
  const s = P.dibujar({ escena: 'balanza', balanzas: [{ izq: [{ tipo: 'saco', t: '40 kg', papel: 'seguro' }], der: [{ tipo: 'mango', n: 12, papel: 'seguro' }] }] }, {});
  for (const m of s.matchAll(/<(path|ellipse)[^>]*>/g)) assert.ok(!/var\(--c-f\)/.test(m[0]), `objeto violeta: ${m[0].slice(0, 80)}`);
  assert.ok(/fill="var\(--c-f\)"[^>]*>×12</.test(s) || /var\(--c-f\)[^<]*>×12</.test(s), 'el «×12» va en violeta');
});

test('más de cuatro sacos van con su «×n», y el mango tiene hoja', () => {
  const s = P.dibujar({ escena: 'balanza', balanzas: [{ izq: [{ tipo: 'saco', t: '2 kg', n: 9 }], der: [{ tipo: 'saco', t: '2 kg', n: 3 }], estado: 'izq' }] }, {});
  assert.ok(s.includes('>×9<'));
  const m = P.dibujar({ escena: 'balanza', balanzas: [{ izq: [{ tipo: 'mango', n: 1 }], der: [] }] }, {});
  assert.equal((m.match(/<path/g) || []).length - (P.dibujar({ escena: 'balanza', balanzas: [{ izq: [], der: [] }] }, {}).match(/<path/g) || []).length, 2, 'cuerpo y hoja del mango');
  assert.match(P.alt({ escena: 'soga', postes: true, arbol: true, cerrada: true, parcial: true, cortes: 0 }), /árboles/);
});

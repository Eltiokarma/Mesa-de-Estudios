// Pruebas de la pieza «rm-juegos» (Elementos recreativos): limpia, pura, de alto fijo, marcada como dibujo de prueba, todo
// dentro del lienzo con 4 de margen y ningún rótulo encima de otro ni de un trazo (docs/molde-unidad.md §6), en las
// muestras de abajo y en todas las figuras de la unidad que usan la pieza (Lee, el juego en toda su grilla, la predicción,
// «Mira» paso a paso, la regla, los ejemplos, «Así se resuelve» y «Ahora tú» en 60 semillas). Además: los papeles de
// color, que nada de lo que se ve antes de responder trae violeta, y que lo que dice el dato se ve (los puntos de cada
// ficha y de cada cara, las fichas escondidas, las cerillas quitadas). Usa las cajas de rm-pruebas.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../teoria.js');
const P = require('./rm-juegos.js');
const R = require('./rm-pruebas.js');

const MUESTRAS = [
  { escena: 'domino', meta: 'Doble 3', filas: [[{ v: [0, 0] }, { v: [0, 1] }, { v: [0, 2] }, { v: [0, 3] }], [{ v: [1, 1] }, { v: [1, 2] }, { v: [1, 3] }], [{ v: [2, 2] }, { v: [2, 3] }], [{ v: [3, 3] }]] },
  { escena: 'domino', filas: [[{ v: [2, 5], mitades: ['dato', null] }, { v: [0, 0], oculta: true }, { v: [12, 9] }, { v: [4, 4], tenue: true }]], columnas: 4, nota: [{ t: 'P = ?' }] },
  { escena: 'dados', disp: 'fila', dados: [{ arriba: 1, frente: 2, derecha: 4 }], abajo: { valor: 6, papel: 'dato' } },
  { escena: 'dados', disp: 'pila', dados: [{ arriba: '?', frente: 3, derecha: 1 }, { arriba: 5, frente: 4, derecha: 6 }, { arriba: 2, frente: 6, derecha: 3 }], nota: [{ t: 'tapadas: 18' }] },
  { escena: 'dados', disp: 'fila', pared: true, dados: [{ arriba: 1, frente: 2, derecha: 4 }, { arriba: 3, frente: 2, derecha: 1 }, { arriba: 6, frente: 4, derecha: 5 }, { arriba: 5, frente: 3, derecha: 6 }] },
  { escena: 'rueda', casillas: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], flechas: true, dado: { en: 0, arriba: 1, frente: 2, derecha: 4 }, marcas: [{ en: 4, t: '?' }] },
  { escena: 'cerillas', f: 2, c: 2, quitadas: ['h1-0', { id: 'h0-0', desde: 1 }], cuadros: [{ i: 0, j: 0, l: 2, papel: 'dato' }] },
  { escena: 'cerillas', f: 1, c: 7, marcadas: { 'v0-3': 'factor' } },
];

test('lo que dice el dato se ve: puntos de cada ficha y cara, ficha escondida, número en vez de puntos, cerillas quitadas', () => {
  const pips = s => (s.match(/<circle/g) || []).length;
  const ficha = v => P.dibujar({ escena: 'domino', filas: [[{ v }]] }, {});
  assert.equal(pips(ficha([0, 0])), 0); assert.equal(pips(ficha([2, 5])), 7); assert.equal(pips(ficha([6, 6])), 12);
  assert.equal(pips(ficha([12, 9])), 21, 'del 7 al 12, con puntos (dominós grandes)');
  assert.equal(pips(ficha([7, 10])), 17); assert.equal(pips(ficha([8, 11])), 19);
  assert.ok(ficha([13, 0]).includes('>13<'), 'más de 12: el número escrito');
  assert.ok(P.dibujar({ escena: 'domino', filas: [[{ v: [3, 4], oculta: true }]] }, {}).includes('>?<'), 'la escondida no muestra sus puntos');
  assert.equal(pips(P.dibujar({ escena: 'domino', filas: [[{ v: [3, 4], oculta: true }]] }, {})), 0);
  const dado = o => P.dibujar({ escena: 'dados', disp: 'fila', dados: [o] }, {});
  assert.equal(pips(dado({ arriba: 1, frente: 2, derecha: 4 })), 7, 'arriba, frente y derecha de un dado solo');
  assert.ok(P.dibujar({ escena: 'dados', disp: 'fila', dados: [{ arriba: 1, frente: 2, derecha: 4 }], abajo: { valor: 6 } }, {}).includes('>Abajo<'));
  const trazos = s => (s.match(/stroke-dasharray="4 4"/g) || []).length;
  const g = { escena: 'cerillas', f: 2, c: 2, quitadas: ['h1-0', { id: 'h0-0', desde: 1 }] };
  assert.equal(trazos(P.dibujar(g, { corte: 0 })), 1); assert.equal(trazos(P.dibujar(g, { corte: 1 })), 2);
  const escenas = ['domino', 'dados', 'rueda', 'cerillas'].map(e => P.dibujar({ escena: e }, {}));
  assert.equal(new Set(escenas).size, escenas.length);
});

function deLaTeoria(semillas) {
  const def = require('../../../contenido/teoria/razonamiento-matematico/juegos-recreativos.js');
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

// Cierre (3 dic): cada prueba falla con la versión anterior de la pieza.
test('cierre: las caras del dado son opacas (la mesa, la pared y las casillas no se ven a través)', () => {
  const s = P.dibujar({ escena: 'dados', disp: 'fila', dados: [{ arriba: 1, frente: 2, derecha: 4 }], pared: true }, {});
  assert.equal((s.match(/fill="var\(--card\)"/g) || []).length, 3);
  const r = P.dibujar({ escena: 'rueda', casillas: [[0, 0], [1, 0]], flechas: true, dado: { en: 0, arriba: 1, frente: 2, derecha: 4 } }, {});
  assert.equal((r.match(/fill="var\(--card\)"/g) || []).length, 3);
  // Las caras opacas van después de la mesa y la pared.
  assert.ok(s.lastIndexOf('fill-opacity="0.08"') < s.indexOf('fill="var(--card)"'));
});

test('cierre: «hasta» apaga lo que ya no vale (el cuadrado grande sombreado y su rótulo)', () => {
  const d = { escena: 'cerillas', f: 2, c: 2, cuadros: [{ i: 0, j: 0, l: 2, papel: 'dato', desde: 1, hasta: 1 }], nota: [{ t: 'cinco', hasta: 1 }, { t: 'ninguno', desde: 2 }], notas: 2 };
  assert.ok(P.dibujar(d, { corte: 1 }).includes('fill-opacity="0.18"') && P.dibujar(d, { corte: 1 }).includes('>cinco<'));
  const fin = P.dibujar(d, { corte: 2 });
  assert.ok(!fin.includes('fill-opacity="0.18"') && !fin.includes('>cinco<') && fin.includes('>ninguno<'));
  assert.equal(P.geometria(d).altoTotal, P.geometria(Object.assign({}, d, { nota: [] })).altoTotal, 'el alto no cambia con el estado');
});

test('cierre: huecos punteados del juego más grande, en el dominó y en la cuadrícula de cerillas', () => {
  const dom = P.dibujar({ escena: 'domino', filas: [[{ v: [0, 0] }, { v: [0, 1] }], [{ v: [1, 1] }]], huecos: 4 }, {});
  assert.equal((dom.match(/stroke-dasharray="3 3"/g) || []).length, 12);
  const cer = P.dibujar({ escena: 'cerillas', f: 1, c: 1, huecos: 4 }, {});
  assert.equal((cer.match(/stroke-dasharray="2 4"/g) || []).length, 40 - 4);
  assert.equal(P.geometria({ escena: 'cerillas', f: 1, c: 1, huecos: 4 }).altoTotal, P.geometria({ escena: 'cerillas', f: 4, c: 4 }).altoTotal);
});

test('cierre: la cerilla se reconoce: palito hueco y cabeza llena más ancha que el palito, sin colores fijos', () => {
  const s = P.dibujar({ escena: 'cerillas', f: 1, c: 1 }, {});
  assert.equal((s.match(/<ellipse/g) || []).length, 4);
  assert.ok(!/#[0-9a-f]{3,6}/i.test(s));
  const rx = [...s.matchAll(/rx="([\d.]+)" ry="([\d.]+)"/g)].map(m => Math.max(+m[1], +m[2]));
  assert.ok(rx.every(x => x > 3.4 / 2 + 1), 'la cabeza es más ancha que el palito');
});

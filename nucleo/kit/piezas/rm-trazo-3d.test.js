// Pruebas de la pieza rm-trazo-3d: el respaldo y el alt dicen lo que calcula nucleo/trazos3d.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./rm-trazo-3d.js');
const M = require('../../trazos3d.js');
const esc = (caso, desde, modo, avance = 1) => M.escena({ caso, desde, modo, avance });

test('el respaldo es un SVG sano, con lo recorrido en turquesa y lo repetido en naranja', () => {
  for (const caso of M.CASOS) for (const s of M.DESDE) for (const m of ['sin', 'con']) for (const t of [0, 0.4, 1]) {
    const d = esc(caso, s, m, t), svg = P.dibujar(d);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined|Infinity/.test(svg), `${caso} ${s} ${m} ${t}`);
    assert.equal(svg, P.dibujar(d));
    if (t === 1) {
      assert.equal(svg.split('<line').filter(x => x.includes('stroke="var(--c-i')).length, d.r.usadas);
      assert.equal(svg.split('<line').filter(x => x.includes('stroke="var(--c-o')).length, d.r.repetidas);
    }
    if (t === 0) assert.ok(!/<line[^>]*--c-[io]/.test(svg));
  }
});
test('cada vértice que se ve dice cuántas aristas le llegan, y siempre hay alguno escondido', () => {
  // A mano: de un dado se ven 7 de 8 vértices (tres caras a la vista); los otros cuerpos muestran su vista de partida.
  const ve = c => (P.dibujar(esc(c, 'A', 'sin')).match(/<text/g) || []).length;
  assert.equal(ve('dado'), 7);
  for (const c of M.CASOS) assert.ok(ve(c) < M.cuerpo(c).vertices.length, c);
  assert.match(P.dibujar(esc('dado', 'A', 'sin')), />A: 3</);
  // Solo A–E llevan letra (son las partidas que se pueden elegir): en el dado, F, G y H muestran el número a secas.
  assert.doesNotMatch(P.dibujar(esc('dado', 'A', 'sin')), />[F-H]: /); assert.match(P.dibujar(esc('dado', 'A', 'sin')), />3</);
  assert.match(P.dibujar(esc('farol', 'A', 'sin')), />D: 3</);
});
test('el alt dice el recorrido con sus números', () => {
  assert.match(P.alt(esc('dado', 'A', 'sin')), /Un dado de 8 vértices y 12 aristas.*pasa por 9 aristas sin repetir y quedan 3 sin recorrer/);
  assert.match(P.alt(esc('piramide', 'A', 'con')), /Una pirámide de 5 vértices y 8 aristas.*sale de A, pasa por las 8 aristas y repite 2/);
});
test('avanzar no rearma la escena, y hay 60 mallas como máximo', () => {
  for (const c of M.CASOS) { const d = esc(c, 'A', 'sin', 0); assert.equal(P.forma(d), P.forma(esc(c, 'B', 'con', 0.7))); assert.ok(P.mallas(d) <= 60, `${c}: ${P.mallas(d)}`); }
});
test('los rótulos que se pisan se separan', () => {
  const c = [{ x: 50, y: 50, w: 30, h: 16 }, { x: 55, y: 52, w: 30, h: 16 }, { x: 200, y: 50, w: 30, h: 16 }], y = P.separar(c);
  assert.ok(Math.abs(y[0] - y[1]) >= 16); assert.equal(y[2], 50);
});

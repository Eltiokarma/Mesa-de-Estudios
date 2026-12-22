// Pruebas de la pieza quim-materia-3d (docs/3d.md §2, regla 6).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-materia-3d.js');
const M = require('../../materia3d.js');
const datos = (caso, m, t) => M.escena({ caso, m, t }).datos;

test('el respaldo es un SVG sano y puro, con todas las partículas del motor y sus rótulos', () => {
  for (const caso of M.CASOS) for (const m of [10, 40]) for (const t of [0, 0.5, 1]) {
    const d = datos(caso, m, t), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${m} ${t}`);
    assert.equal(s, P.dibujar(d));
    assert.equal(s.split('class="kit-particula"').length - 1, d.grupos.reduce((n, g) => n + g.puntos.length, 0));
    for (const r of d.rotulos.filter(x => !x.oculto)) assert.ok(s.includes(r.texto), r.texto);
  }
});

test('el alt dice los números del motor', () => {
  assert.match(P.alt(datos('filtrar', 30, 1)), /30 g.*70 g de agua/);
  assert.match(P.alt(datos('destilar', 20, 0)), / 0 g de agua.*20 g de sal/);
  assert.match(P.alt(datos('papel', 40, 1)), /65,2 g de CO₂ y 22,2 g de agua/);
});

test('mientras corre t la escena no se rearma', () => {
  for (const caso of M.CASOS) for (const m of [10, 40]) {
    const f0 = P.forma(datos(caso, m, 0));
    for (let i = 0; i <= 20; i++) assert.equal(P.forma(datos(caso, m, i / 20)), f0);
  }
});

test('girar conserva las distancias y los rótulos separados no se pisan', () => {
  const a = [1, 2, 3], b = [-1, 0.5, 0], L = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
  assert.ok(Math.abs(L(P.girar(a, 50, 20), P.girar(b, 50, 20)) - L(a, b)) < 1e-9);
  const cs = [{ x: 50, y: 50, w: 60, h: 20 }, { x: 60, y: 55, w: 60, h: 20 }, { x: 55, y: 60, w: 60, h: 20 }], y = P.separar(cs).sort((p, q) => p - q);
  assert.ok(y[1] - y[0] >= 20 && y[2] - y[1] >= 20);
});

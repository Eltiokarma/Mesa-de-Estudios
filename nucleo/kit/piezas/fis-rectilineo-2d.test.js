// Pruebas de la pieza «fis-rectilineo-2d»: SVG sano y puro en toda la grilla de la mesa, la recta termina donde va el
// móvil y no se adelanta al reloj, la altura del punto es la marca de la regla, y las manijas se leen de vuelta.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-rectilineo-2d.js');
const R = require('../../rectilineo3d.js');
const { TX0, TX1, GX0, GX1, GY0, GY1, COTA, W, H } = P.constantes;
const todos = fn => { for (const caso of R.CASOS_2D) for (const v of [4, 10, 16]) for (const d of [80, 120, 240]) for (const t of [0, 7.3, 30]) fn({ caso, v, d, t }); };
const cerca = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-rectilineo-2d'], P));

test('SVG sano, puro, de alto fijo y con el alt del motor en toda la grilla', () => todos(c => {
  const d = R.escena(c).datos, s = P.dibujar(d);
  assert.ok(s.startsWith(`<svg viewBox="0 0 ${W} ${H}"`) && !/NaN|undefined|Infinity/.test(s), JSON.stringify(c));
  assert.equal(s, P.dibujar(d));
  assert.equal(P.alt(d), d.alt);
}));

test('las escalas: la regla y el eje x de la gráfica cubren el mismo rango; el eje t, los 30 s', () => {
  const E = P.escalas(R.escena({ caso: 'frente', v: 10, d: 120, t: 0 }).datos);
  cerca(E.ex(0), TX0); cerca(E.ex(240), TX1); cerca(E.gy(0), GY0); cerca(E.gy(240), GY1); cerca(E.gt(0), GX0); cerca(E.gt(30), GX1);
  cerca(E.exInv(E.ex(137)), 137); cerca(E.gyInv(E.gy(55)), 55); cerca(E.gtInv(E.gt(12.5)), 12.5);
  const T = P.escalas(R.escena({ caso: 'tren', v: 10, d: 120, t: 0 }).datos);
  cerca(T.ex(-90), TX0); cerca(T.gy(390), GY1);   // con valores libres, el tren tiene pista hasta 390 m
});

test('la recta termina en el punto del móvil y no se adelanta al reloj', () => todos(c => {
  const d = R.escena(c).datos;
  for (const m of d.moviles) {
    const p = P.trozo(m.tramos, c.t), u = p[p.length - 1];
    assert.ok(p.every(([t]) => t <= c.t + 1e-9), JSON.stringify(c));
    cerca(u[0], c.t); cerca(u[1], m.x);
  }
}));

test('a los 10 s, a 12 m/s: el punto dibujado está a la altura de 120 m, la misma marca de la regla', () => {
  const d = R.escena({ caso: 'frente', v: 12, d: 200, t: 10 }).datos, E = P.escalas(d), s = P.dibujar(d);
  const puntos = [...s.matchAll(/class="fis-punto" cx="([\d.]+)" cy="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  assert.equal(puntos.length, 2);
  for (const [x, y] of puntos) { cerca(x, E.gt(10), 0.01); cerca(y, E.gy(120), 0.01); }   // se encuentran: los dos en 120 m
  assert.match(s, />encuentro</);
  assert.ok(!/>encuentro</.test(P.dibujar(R.escena({ caso: 'frente', v: 12, d: 200, t: 9 }).datos)), 'el encuentro no se anuncia antes de tiempo');
});

test('las manijas caen en la figura y se leen de vuelta', () => todos(c => {
  const d = R.escena(c).datos, g = P.geometria(d);
  for (const p of [g.reloj, g.pendiente, g.distancia]) assert.ok(p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H, JSON.stringify(c));
  cerca(g.tDe(g.reloj.x), c.t); cerca(g.dDe(g.distancia.x), c.d); assert.equal(g.distancia.y, COTA);
  // Lo que subió la recta en 5 s, entre 5, es la velocidad del primer móvil (en el río, con la corriente).
  cerca((g.xDe(g.pendiente.y) - g.x0) / g.tPend, c.caso === 'rio' ? c.v + R.V_RIO : c.v);
}));

test('cada caso trae sus objetos, y solo las variables usan los colores de variable', () => {
  const s = caso => P.dibujar(R.escena({ caso, v: 10, d: 120, t: 6 }).datos);
  assert.match(s('frente'), /data-objeto="bus".*data-objeto="bus2"/s);
  assert.match(s('tren'), /data-objeto="tren".*data-objeto="tunel"/s);
  assert.match(s('vuelta'), /data-objeto="mercado".*data-objeto="moto"/s);
  assert.match(s('rio'), /data-objeto="muelle".*data-objeto="bote".*data-objeto="tronco"/s);
  for (const c of R.CASOS_2D) for (const g of s(c).match(/<g class="kit-objeto"[^]*?<\/g>/g)) assert.ok(!/--c-[oif]/.test(g), c);
});

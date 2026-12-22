// Pruebas de la pieza alg-polinomio-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula el
// motor (nucleo/polinomios3d.js), girar no cambia la figura, la animación no rearma la escena, el presupuesto se cumple,
// los rótulos no se pisan y ningún color de objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-polinomio-3d.js');
const M = require('../../polinomios3d.js');
const TODOS = M.CASOS.flatMap(caso => [2, 3, 4, 5].flatMap(x => [1, 2, 3].map(n => ({ caso, x, n }))));
const D = v => M.escena(v).datos;

test('el respaldo es un SVG sano y puro, con los rótulos de cada momento', () => {
  for (const v of TODOS) for (const t of [0, 50, 100]) {
    const d = D({ ...v, t }), s = P.dibujar(d), ver = P.rotulos(d).filter(r => r.ver);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify({ ...v, t }));
    assert.equal(s, P.dibujar(d));
    if (t !== 50) assert.ok(ver.length >= 2, `${v.caso} ${t}`);
    for (const r of ver) assert.ok(s.includes(`>${r.texto}</text>`), r.texto);
  }
});

test('el alt dice los números, calculados a mano', () => {
  assert.match(P.alt(D({ caso: 'pedido', x: 4, n: 2, t: 0 })), /2 losas.*64 \+ 32 \+ 12 \+ 2 = 110 dm³/);
  assert.match(P.alt(D({ caso: 'letras', x: 4, n: 2, t: 0 })), /96 \+ 72 = 168 dm³/);
  assert.match(P.alt(D({ caso: 'producto', x: 3, n: 3, t: 0 })), /5 × 4 × 6 dm.*120 dm³/);
  assert.match(P.alt(D({ caso: 'comparar', x: 4, n: 3, t: 0 })), /64 dm³, y 3 losas.*48 dm³/);
  assert.match(P.alt(D({ caso: 'escala', x: 4, n: 2, t: 0 })), /8 dm en cada medida.*8 cubos, 4 losas y 2 barras.*585 dm³/);
});

test('girar conserva las distancias', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) { const q = pts.map(p => P.girar(p, g, i)); for (let a = 0; a < 3; a++) assert.ok(Math.abs(dist(q[a], q[(a + 1) % 3]) - dist(pts[a], pts[(a + 1) % 3])) < 1e-9); }
});

test('mientras se juntan, la forma y los rótulos son los mismos, y el presupuesto se cumple', () => {
  for (const v of TODOS) {
    const d0 = D({ ...v, t: 0 }), ids = P.rotulos(d0).map(r => r.id);
    assert.equal(new Set(ids).size, ids.length); assert.ok(P.mallas(d0) <= 60, `${v.caso} ${v.n}: ${P.mallas(d0)} mallas`);
    for (let t = 0; t <= 100; t += 10) { const d = D({ ...v, t }); assert.equal(P.forma(d), P.forma(d0)); assert.deepEqual(P.rotulos(d).map(r => r.id), ids); }
  }
});

test('separar: los rótulos que se pisan quedan libres y dentro del lienzo; los demás no se mueven', () => {
  const c = [{ x: 50, y: 100, w: 60, h: 20 }, { x: 60, y: 104, w: 60, h: 20 }, { x: 55, y: 96, w: 60, h: 20 }, { x: 200, y: 100, w: 60, h: 20 }], y = P.separar(c, 200);
  for (let i = 0; i < 3; i++) { assert.ok(y[i] >= 10 && y[i] <= 190); for (let j = i + 1; j < 3; j++) assert.ok(Math.abs(y[i] - y[j]) >= 20); }
  assert.equal(y[3], 100);
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = x => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(x.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [k, c] of Object.entries({ ...P.OBJ, ...P.MADERA })) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${k} (${c}) se parece a ${v}: ${dE.toFixed(3)}`);
  }
});

test('el fondo se ve en la vista de partida y al llegar girando, y se retira cuando taparía las piezas', () => {
  const ve = (giro, inc) => { const [x, , z] = P.girar([0, 0, 1], giro, inc); return P.seVeFondo(x, z); };
  for (const caso of M.CASOS) {
    const d = D({ caso, x: 5, n: 2, t: 0 }), v = d.vista;
    assert.ok(P.lugar(d).some(q => q.fondo) && !P.lugar(d).every(q => q.fondo), caso);
    for (const g of [-26, 0, 26]) assert.ok(ve(v.giro + g, v.inclinacion), `${caso} ${g}`);
    for (const g of [90, 180, -90 - v.giro - 20]) assert.ok(!ve(v.giro + g, v.inclinacion), `${caso} ${g}`);
  }
});

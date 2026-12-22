// Pruebas de la pieza alg-factores-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula el
// motor (nucleo/factores3d.js), girar no cambia la figura, la animación no rearma la escena, el presupuesto de mallas se
// cumple y ningún color de objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-factores-3d.js');
const M = require('../../factores3d.js');
const TODOS = M.CASOS.flatMap(caso => [4, 5, 6].flatMap(x => [1, 2, 3].map(b => ({ caso, x, b }))));
const D = v => M.escena(v).datos;

test('el respaldo es un SVG sano y puro, con los rótulos de cada momento', () => {
  for (const v of TODOS) for (const t of [0, 40, 100]) {
    const d = D({ ...v, t }), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify({ ...v, t }));
    assert.equal(s, P.dibujar(d));
    const ver = P.rotulos(d).filter(r => r.ver);
    if (t === 40) assert.equal(ver.length, 0); else assert.ok(ver.length >= 2, `${v.caso} ${t}`);
    for (const r of ver) assert.ok(s.includes(`>${r.texto}</text>`), r.texto);
  }
});

test('el alt dice los números, calculados a mano', () => {
  assert.match(P.alt(D({ caso: 'tablas', x: 5, b: 2, t: 0 })), /25 dm² y 7 dm.*175 dm³/);
  assert.match(P.alt(D({ caso: 'caja', x: 5, b: 2, t: 0 })), /5 × 6 × 7.*210 dm³/);
  assert.match(P.alt(D({ caso: 'esquina', x: 5, b: 2, t: 0 })), /3 dm de espesor y 39 dm².*117 dm³/);
  assert.match(P.alt(D({ caso: 'banca', x: 5, b: 2, t: 0 })), /7 dm de largo.*19 dm².*133 dm³/);
  assert.match(P.alt(D({ caso: 'muesca', x: 5, b: 2, t: 0 })), /5 × 7 × 3.*105 dm³/);
});

test('girar conserva las distancias', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) { const q = pts.map(p => P.girar(p, g, i)); for (let a = 0; a < 3; a++) assert.ok(Math.abs(dist(q[a], q[(a + 1) % 3]) - dist(pts[a], pts[(a + 1) % 3])) < 1e-9); }
});

test('mientras se arma, la forma no cambia, los rótulos son los mismos y el presupuesto se cumple', () => {
  for (const v of TODOS) {
    const d0 = D({ ...v, t: 0 }), ids = P.rotulos(d0).map(r => r.id).join();
    assert.ok(P.mallas(d0) <= 60, `${v.caso}: ${P.mallas(d0)} mallas`);
    for (let t = 0; t <= 100; t += 5) { const d = D({ ...v, t }); assert.equal(P.forma(d), P.forma(d0)); assert.equal(P.rotulos(d).map(r => r.id).join(), ids); }
  }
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
    const v = D({ caso, x: 5, b: 2, t: 0 }).vista;
    assert.ok(P.lugar(caso).some(P.deFondo) && !P.lugar(caso).every(P.deFondo), caso);
    for (const g of [-26, 0, 26]) assert.ok(ve(v.giro + g, v.inclinacion), `${caso} ${g}`);
    for (const g of [90, 180, -90 - v.giro - 20]) assert.ok(!ve(v.giro + g, v.inclinacion), `${caso} ${g}`);
  }
});

// Pruebas de la pieza alg-division-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula el
// motor (nucleo/division3d.js), girar no cambia la figura, la animación no rearma la escena, el presupuesto se cumple, los
// rótulos se separan y ningún objeto lleva un color parecido al de una variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./alg-division-3d.js');
const M = require('../../division3d.js');
const TODOS = M.CASOS.flatMap(caso => [2, 3, 4, 5].flatMap(x => [0, 1, 4].map(k => ({ caso, x, k }))));
const D = v => M.escena(v).datos;

test('el respaldo es un SVG sano y puro, con los rótulos de cada momento', () => {
  for (const v of TODOS) for (const t of [0, 40, 100]) {
    const d = D({ ...v, t }), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify({ ...v, t }));
    assert.equal(s, P.dibujar(d));
    const ver = d.rotulos.filter(r => r.ver);
    assert.deepEqual(ver.map(r => r.id), t === 100 ? ['D', 'd', 'q', 'r'] : ['D', 'd']);
    for (const r of ver) assert.ok(s.includes(`>${r.texto}</text>`), r.texto);
  }
});

test('el alt y los rótulos dicen los números, calculados a mano', () => {
  const de = v => D({ ...v, t: 100 }), txt = v => de(v).rotulos.map(r => r.texto);
  assert.match(P.alt(de({ caso: 'torre', x: 3, k: 1 })), /vale 49 con x = 3: 5 capas de 9 cubos y 4 sueltos/);             // 5 · 9 + 4
  assert.deepEqual(txt({ caso: 'torre', x: 3, k: 1 }), ['D = x³ + 2x² + x + 1 = 49', 'd = x² = 9', 'q = x + 2 = 5', 'r = x + 1 = 4']);
  assert.match(P.alt(de({ caso: 'torta', x: 4, k: 1 })), /vale 103 con x = 4: 6 tajadas de 17 cubos y 1 suelto\./);        // 6 · 17 + 1
  assert.match(P.alt(de({ caso: 'camiones', x: 2, k: 0 })), /vale 15 con x = 2: 1 camión de 15 cubos y ninguno suelto/);   // 16 − 1
  assert.equal(txt({ caso: 'vitrina', x: 5, k: 0 })[3], 'r = 0');
});

test('girar conserva las distancias', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) { const q = pts.map(p => P.girar(p, g, i)); for (let a = 0; a < 3; a++) assert.ok(Math.abs(dist(q[a], q[(a + 1) % 3]) - dist(pts[a], pts[(a + 1) % 3])) < 1e-9); }
});

test('mientras se reparte, la forma no cambia y el presupuesto de mallas se cumple', () => {
  for (const v of TODOS) {
    const d0 = D({ ...v, t: 0 });
    assert.ok(P.mallas(d0) <= 72, `${JSON.stringify(v)}: ${P.mallas(d0)} mallas`);
    for (let t = 0; t <= 100; t += 5) assert.equal(P.forma(D({ ...v, t })), P.forma(d0));
  }
});

test('separar: los rótulos no se pisan ni se salen por arriba', () => {
  const cs = [{ x: 100, y: 12, w: 90, h: 20 }, { x: 110, y: 20, w: 90, h: 20 }, { x: 120, y: 26, w: 60, h: 20 }, { x: 300, y: 20, w: 40, h: 20 }], y = P.separar(cs);
  for (let i = 0; i < 4; i++) { assert.ok(y[i] >= 12); for (let j = 0; j < i; j++) assert.ok(Math.abs(cs[i].x - cs[j].x) >= (cs[i].w + cs[j].w) / 2 || Math.abs(y[i] - y[j]) >= 20); }
});

test('el fondo se ve en la vista de partida y se retira cuando taparía la figura', () => {
  const ve = (giro, inc) => { const [x, , z] = P.girar([0, 0, 1], giro, inc); return P.seVeFondo(x, z); };
  for (const caso of M.CASOS) {
    const v = P.vistaDe({ caso });
    for (const g of [-26, 0, 26]) assert.ok(ve(v.giro + g, v.inclinacion), `${caso} ${g}`);
    for (const g of [120, 180, -90 - v.giro - 20]) assert.ok(!ve(v.giro + g, v.inclinacion), `${caso} ${g}`);
  }
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = x => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(x.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const todos = [...Object.entries(P.OBJ), ...Object.entries(P.CUBOS).flatMap(([k, l]) => l.filter(Boolean).map(c => [k, c]))];
  for (const [k, c] of todos) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${k} (${c}) se parece a ${v}: ${dE.toFixed(3)}`);
  }
});

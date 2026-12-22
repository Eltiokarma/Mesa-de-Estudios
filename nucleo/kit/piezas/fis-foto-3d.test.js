// Pruebas de la pieza «fis-foto-3d»: el respaldo plano y el alt dicen lo que calcula el motor, girar no cambia la figura,
// la animación no rearma la escena, el presupuesto de mallas y los colores del escenario.
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../fotoelectrico3d.js');
const P = require('./fis-foto-3d.js');
const cuenta = (s, re) => (s.match(re) || []).length;

test('el plano dibuja los fotones y electrones que da el motor, y el alt trae sus números', () => {
  for (const caso of F.CASOS) for (const f of [4, 9, 15]) for (const t of [0, 1.3, 2, 3.1]) {
    const d = F.escena({ caso, f, b: 3, t }).datos, s = P.dibujar(d);
    assert.ok(!/NaN|undefined/.test(s), caso);
    assert.equal(cuenta(s, /class="kit-foton"/g), d.fotones.filter(x => x.ver).length);
    assert.equal(cuenta(s, /class="kit-electron"/g), d.electrones.filter(x => x.ver).length);
    assert.ok(s.includes(d.alt));
  }
  // 9 × 10¹⁴ Hz: hf = 9 · 0,414375 = 3,729375 eV; con sodio sobran 1,429375 eV.
  assert.match(F.escena({ caso: 'freno', f: 9, b: 1, t: 0 }).datos.alt, /3,73 eV.*1,43 eV/);
});

test('girar conserva las distancias', () => {
  const a = [1, 0.4, -0.7], b = [-0.3, 1.1, 0.5], D = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
  for (const [g, i] of [[30, 10], [-140, 60]]) assert.ok(Math.abs(D(P.girar(a, g, i), P.girar(b, g, i)) - D(a, b)) < 1e-9);
});

test('mientras corre el tiempo no cambia la forma, y nunca pasa de 60 mallas', () => {
  for (const caso of F.CASOS) for (const f of [4, 9, 15]) for (const b of [1, 4]) {
    const f0 = P.forma(F.escena({ caso, f, b, t: 0 }).datos);
    for (let t = 0; t <= 4; t += 0.25) { const d = F.escena({ caso, f, b, t }).datos; assert.equal(P.forma(d), f0); assert.ok(P.mallas(d) <= 60, `${caso}: ${P.mallas(d)}`); }
  }
});

test('los colores del escenario no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(...a.map((x, i) => x - b[i]));
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v}: ${dE.toFixed(3)}`);
  }
});

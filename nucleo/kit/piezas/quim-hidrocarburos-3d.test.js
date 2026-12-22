// Pruebas de la pieza quim-hidrocarburos-3d (docs/3d.md §2, regla 6): el respaldo y el alt muestran lo que calcula
// nucleo/hidrocarburos3d.js, girar no cambia la figura, la animación no rearma la escena y se cumple el presupuesto.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-hidrocarburos-3d.js');
const H = require('../../hidrocarburos3d.js');
const datos = (caso, giro = 0, lamina = 'no') => H.escena({ caso, giro, lamina }).datos;

test('el respaldo es un SVG sano y puro, con todos los átomos, los nombres y las medidas', () => {
  const atomos = { simple: 14, lados: 24, cadena: 34, recto: 10, anillos: 30 };
  for (const c of H.CASOS) for (const g of [0, 60, 200]) for (const l of ['si', 'no']) {
    const d = datos(c, g, l), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), c);
    assert.equal(s, P.dibujar(d));
    assert.equal((s.match(/class="kit-atomo"/g) || []).length, atomos[c]);
    assert.equal((s.match(/class="kit-lamina"/g) || []).length, l === 'si' ? 2 : 0);
    for (const m of d.modelos) assert.ok(s.includes(m.rotulo));
  }
  assert.match(P.dibujar(datos('lados')), /288 pm.*393 pm/);
  assert.match(P.dibujar(datos('recto')), /120°.*180°/);
});

test('el alt dice los números del motor', () => {
  assert.match(P.alt(datos('simple', 60)), /60° \(alternada\).*no gira/);
  assert.match(P.alt(datos('cadena')), /C₅H₁₂/);
  assert.match(P.alt(datos('anillos', 0, 'si')), /51 pm.*12 de 12.*0 de 18/);
});

test('mientras gira, la forma no cambia; la lámina y el caso sí la cambian; 60 mallas como máximo', () => {
  for (const c of H.CASOS) for (const l of ['si', 'no']) {
    for (let g = 0; g < 360; g += 15) assert.equal(P.forma(datos(c, g, l)), P.forma(datos(c, 0, l)));
    assert.ok(P.mallas(datos(c, 0, l)) <= 60, `${c}: ${P.mallas(datos(c, 0, l))}`);
  }
  assert.notEqual(P.forma(datos('cadena', 0, 'si')), P.forma(datos('cadena', 0, 'no')));
});

test('girar conserva las distancias', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) { const q = pts.map(p => P.girar(p, g, i)); for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) assert.ok(Math.abs(dist(q[a], q[b]) - dist(pts[a], pts[b])) < 1e-9); }
});

test('los colores de los objetos no se confunden con los de las variables (OKLab > 0,12)', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [k, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) { const a = ok(c), b = ok(cv), e = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); assert.ok(e > 0.12, `${k} se parece a ${v}: ${e.toFixed(3)}`); }
});

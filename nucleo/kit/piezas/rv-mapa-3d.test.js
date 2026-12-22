// Pruebas de la pieza rv-mapa-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula el motor
// (nucleo/mapa3d.js), levantar el mapa no rearma la escena y el presupuesto se cumple.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./rv-mapa-3d.js');
const M = require('../../mapa3d.js');
const cada = fn => { for (const caso of M.CASOS) for (const frase of 'ABCD') for (const p of [0, 30, 50, 100]) fn(M.escena({ caso, frase, p, alza: 60 }), `${caso} ${frase} ${p}`); };

test('el respaldo es un SVG sano y puro, con la frase y dónde está la persona', () => cada((r, q) => {
  const s = P.dibujar(r.datos);
  assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), q);
  assert.equal(s, P.dibujar(r.datos));
  assert.ok(s.includes(`«${r.texto}»`), q);
  if (r.datos.persona && r.caso !== 'casa') assert.ok(s.includes(r.datos.persona.rotulo), q);
}));

test('el alt dice el lugar, que es inventado, la frase y su juicio', () => {
  const a = P.alt(M.escena({ caso: 'cerro', frase: 'C', p: 50 }).datos);
  assert.match(a, /Cerro Huayrani, lugar inventado.*4100 a 4150 m.*La cumbre mide 4170 m.*el mapa no lo dice/);
});

test('levantar el mapa y mover a la persona no rearma la escena; mover la línea del corte, sí', () => {
  for (const caso of M.CASOS) {
    const f = (alza, p) => P.forma(M.escena({ caso, frase: 'A', alza, p }).datos);
    for (const z of [0, 35, 100]) assert.equal(f(z, 30), f(50, 30), caso);
  }
  const f = (caso, p) => P.forma(M.escena({ caso, frase: 'B', p }).datos);
  assert.equal(f('cerro', 10), f('cerro', 90));
  assert.notEqual(f('corte', 10), f('corte', 90));
});

test('presupuesto: 60 mallas y 20 000 triángulos como máximo', () => cada((r, q) => {
  assert.ok(P.mallas(r.datos) < 60, `${q}: ${P.mallas(r.datos)} mallas`);
  assert.ok(P.triangulos(r.datos) < 20000, `${q}: ${P.triangulos(r.datos)}`);
}));

test('los colores del escenario no se confunden con los de las curvas ni con el de lo que señala la frase', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) { const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); assert.ok(dE > 0.12, `${n} y ${v}: ${dE.toFixed(3)}`); }
});

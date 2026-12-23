// Pruebas de la pieza «geo-esquinas-3d»: el alt y el respaldo muestran lo que calcula nucleo/solidos3d.js (recortar):
// una cara por cara, las nuevas en naranja, un punto por vértice; girar no cambia las cuentas.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const S = require('../../solidos3d.js');
const P = require('./geo-esquinas-3d.js');

const cuenta = (s, re) => (s.match(re) || []).length;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['geo-esquinas-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('cubo con una esquina cortada: 7 caras (1 nueva), 10 vértices y Euler en el alt', () => {
  const d = { solido: 'cubo', k: 1, q: 0.3 }, s = P.dibujar(d);
  assert.equal(cuenta(s, /<polygon /g), 7);
  assert.equal(cuenta(s, /kit-cara-nueva/g), 1);
  assert.equal(cuenta(s, /<circle /g), 10);
  assert.match(P.alt(d), /^Cubo con 1 de sus 8 esquinas cortadas al 30 % de la arista: 7 caras, 10 vértices y 15 aristas\. 7 \+ 10 = 15 \+ 2\.$/);
});

test('el respaldo y el alt siguen al motor en todos los casos de la mesa', () => {
  for (const solido of ['cubo', 'tetraedro', 'octaedro', 'dodecaedro', 'icosaedro', 'prisma-3', 'prisma-5', 'prisma-6', 'piramide-4', 'piramide-5'])
    for (let k = 0; k <= S.poliedro(solido).vertices.length; k += solido === 'dodecaedro' ? 3 : 1) for (const q of [0.1, 0.3, 0.5]) {
    const d = { solido, k, q }, r = S.recortar(solido, k, q), s = P.dibujar(d);
    assert.equal(cuenta(s, /<polygon /g), r.conteo.C, `${solido} ${k} ${q}`);
    assert.equal(cuenta(s, /kit-cara-nueva/g), r.cortadas, `${solido} ${k} ${q}`);
    assert.equal(cuenta(s, /<circle /g), r.conteo.V, `${solido} ${k} ${q}`);
    assert.ok(!/NaN|undefined/.test(s));
    assert.ok(P.alt(d).includes(`${r.conteo.C} + ${r.conteo.V} = ${r.conteo.A} + 2`));
    for (const [, x, y] of s.matchAll(/cx="([-\d.]+)" cy="([-\d.]+)"/g)) assert.ok(+x > 0 && +x < 320 && +y > 0 && +y < 260, `${solido} fuera del cuadro`);
  }
});

test('el icosaedro truncado: 32 caras, 12 de ellas nuevas (pentágonos)', () => {
  const s = P.dibujar({ solido: 'icosaedro', k: 12, q: 0.3 });
  assert.equal(cuenta(s, /<polygon /g), 32);
  assert.equal(cuenta(s, /kit-cara-nueva/g), 12);
  assert.match(P.alt({ solido: 'icosaedro', k: 12, q: 0.3 }), /con sus 12 esquinas cortadas al 30 % de la arista: 32 caras, 60 vértices y 90 aristas/);
});

test('el alt dice sin cortes, todas o cuántas', () => {
  assert.match(P.alt({ solido: 'tetraedro', k: 0, q: 0.3 }), /^Tetraedro regular sin cortes: 4 caras/);
  assert.match(P.alt({ solido: 'tetraedro', k: 6, q: 0.5 }), /con sus 4 esquinas cortadas al 50 % de la arista: 8 caras, 6 vértices y 12 aristas/);
});

test('las profundidades: las k primeras esquinas del motor, y nunca más de las que hay', () => {
  const p = P.profundidades({ solido: 'cubo', k: 3, q: 0.2 }), o = S.ordenEsquinas(S.poliedro('cubo'));
  assert.deepEqual(Object.keys(p).map(Number).sort(), o.slice(0, 3).sort());
  assert.equal(Object.keys(P.profundidades({ solido: 'piramide-4', k: 8, q: 0.2 })).length, 5);
});

test('girar la vista no cambia las cuentas, sí el dibujo', () => {
  const a = { solido: 'octaedro', k: 3, q: 0.3 }, b = Object.assign({ vista: { giro: 100, inclinacion: -20 } }, a);
  assert.equal(P.alt(a), P.alt(b));
  assert.notEqual(P.dibujar(a), P.dibujar(b));
});

test('las mallas repetidas alcanzan para el sólido cortado más grande', () => {
  const src = require('fs').readFileSync(require.resolve('./geo-esquinas-3d.js'), 'utf8');
  const [, A, V] = /MAX_A = (\d+), MAX_V = (\d+)/.exec(src);
  for (const id of S.CATALOGO) for (const q of [0.3, 0.5]) {
    const r = S.recortar(id, 99, q);
    assert.ok(r.conteo.A <= +A && r.conteo.V <= +V, `${id}: ${r.conteo.A} aristas, ${r.conteo.V} vértices`);
  }
});

// Atmósfera (Mesa 1.0, vida): el taller usa neutros de la cáscara, no colores de variable (regla 4).
test('la mesa usa la atmósfera común y su taller no usa colores de variable', () => {
  const fs = require('fs'), path = require('path');
  const src = fs.readFileSync(require.resolve('./geo-esquinas-3d.js'), 'utf8');
  assert.match(src, /ambiente: 'mesa'/);
  const css = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'app', 'estilos.css'), 'utf8');
  const variables = [...new Set([...css.matchAll(/--c-[a-z]+:(#[0-9a-f]{6})/gi)].map(m => m[1].toLowerCase()))];
  const dec = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const ok = h => {
    const [r, g, b] = [0, 2, 4].map(i => dec(parseInt(h.slice(1 + i, 3 + i), 16) / 255));
    const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), Sx = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * L + 0.7936177850 * M - 0.0040720468 * Sx, 1.9779984951 * L - 2.4285922050 * M + 0.4505937099 * Sx, 0.0259040371 * L + 0.7827717662 * M - 0.8086757660 * Sx];
  };
  // Tapete, hoja del cúter y caras de antes (claro y oscuro).
  const propios = ['#3b3049', '#eee6e2', '#d9d4e2', '#8f8a9c', '#fbf6f1', '#463e5c'];
  for (const c of propios) {
    assert.ok(src.includes(`'${c}'`), `la pieza usa ${c}`);
    const [, a, b] = ok(c);
    assert.ok(Math.hypot(a, b) < 0.06, `${c} es casi neutro`);
    for (const v of variables) assert.ok(Math.hypot(...ok(c).map((x, i) => x - ok(v)[i])) >= 0.1, `${c} se aleja de ${v}`);
  }
});

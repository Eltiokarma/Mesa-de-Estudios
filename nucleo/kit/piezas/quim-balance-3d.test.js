// Pruebas de la pieza quim-balance-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt muestran lo que calcula
// nucleo/balance3d.js, girar no cambia la figura, la animación no rearma la escena y los colores no se confunden.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./quim-balance-3d.js');
const B = require('../../balance3d.js');
const VALES = [];
for (const caso of Object.keys(B.CASOS)) for (const a of [1, 2, 4]) for (const b of [1, 3]) for (const c of [1, 2, 4]) VALES.push({ caso, a, b, c });
const LISTA = [['metano', 2, 1, 2], ['agua', 2, 1, 2], ['amoniaco', 1, 3, 2], ['hierro', 4, 3, 2], ['oxigenada', 2, 2, 1]];
const veces = (s, re) => (s.match(re) || []).length;

test('el respaldo es un SVG sano y puro con un círculo por átomo y un halo por cada uno que sobra', () => {
  for (const v of VALES) for (const t of [0, 4, 8]) {
    const r = B.escena({ ...v, t }), d = r.datos, s = P.dibujar(d), sum = o => Object.values(o).reduce((x, y) => x + y, 0);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s));
    assert.equal(s, P.dibujar(d));
    assert.equal(veces(s, /class="kit-atomo"/g), sum(r.cuenta.izq) + sum(r.cuenta.der));
    assert.equal(veces(s, /class="kit-sobra"/g), sum(r.sobranIzq) + sum(r.sobranDer));
    for (const x of d.rotulos.filter(q => !q.oculta)) assert.ok(s.includes(x.texto), x.texto);
  }
});

test('el alt dice la ecuación y la cuenta', () => {
  assert.match(P.alt(B.escena({ caso: 'metano', a: 1, b: 1, c: 1, t: 0 }).datos), /1 CH₄ \+ 1 O₂ → 1 CO₂ \+ 1 H₂O.*C 1 · H 4 · O 2.*C 1 · H 2 · O 3.*No cuadra.*derecho/);
  assert.match(P.alt(B.escena({ caso: 'hierro', a: 4, b: 3, c: 2, t: 8 }).datos), /Fe 4 · O 6.*Fe 4 · O 6.*iguales/);
});

test('girar conserva las distancias', () => {
  const pts = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  for (const [g, i] of [[35, 20], [-80, 60]]) { const q = pts.map(p => P.girar(p, g, i)); for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) assert.ok(Math.abs(dist(q[a], q[b]) - dist(pts[a], pts[b])) < 1e-9); }
});

test('ni el tiempo ni los coeficientes rearman la escena', () => {
  for (const [caso, a, b, c] of LISTA) {
    const f0 = P.forma(B.escena({ caso, a: 1, b: 1, c: 1, t: 0 }).datos);
    for (let t = 0; t <= 8; t += 0.5) assert.equal(P.forma(B.escena({ caso, a, b, c, t }).datos), f0);
  }
});

// La escena de verdad, armada con three.js en Node (sin lienzo): cuenta mallas y triángulos y revisa cada instancia.
test('la escena viva cumple el presupuesto y dibuja los átomos que se cuentan', () => {
  const T = new Function(require('node:fs').readFileSync(require('node:path').join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8') + ';return THREE;')();
  const rotulo = () => ({ style: {} });
  const h = { SEG: 24, ahorro: false, oscuro: () => false, varCss: (n, x) => x, etiqueta: rotulo, moverEtiqueta() {},
    material: (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {})) };
  for (const [caso, a, b, c] of LISTA.concat(LISTA.map(([k]) => [k, 4, 4, 4]))) {
    const g = new T.Group(), r = B.escena({ caso, a, b, c, t: 4 }); P.construir(T, g, r.datos, {}, h);
    let mallas = 0, tri = 0; const sum = o => Object.values(o).reduce((x, y) => x + y, 0);
    g.traverse(o => { if (!o.isMesh) return; mallas++; const n = o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; tri += n / 3 * (o.isInstancedMesh ? o.count : 1); });
    assert.ok(mallas <= 59, `${caso}: ${mallas} mallas`); assert.ok(tri <= 20000, `${caso}: ${tri} triángulos`);
    g.userData.vivos.platos.forEach((p, k) => assert.equal(Object.values(p.atomos).reduce((s, m) => s + m.count, 0), sum(k ? r.cuenta.der : r.cuenta.izq)));
  }
});

test('ningún objeto se confunde con el violeta del coeficiente', () => {
  const lab = h => { const [r, g, b] = [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
  const v = lab('#6b3dbd');
  for (const [n, c] of Object.entries(P.OBJ)) assert.ok(Math.hypot(...lab(c).map((x, i) => x - v[i])) > 0.12, n);
});

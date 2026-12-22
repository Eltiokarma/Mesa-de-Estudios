// Pruebas de la pieza trig-giro-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt dicen lo que calcula
// nucleo/giro3d.js, girar no cambia la figura, la animación no rearma la escena, el presupuesto se cumple (con las
// clases reales de three.js) y ningún color de objeto se confunde con uno de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const P = require('./trig-giro-3d.js');
const G = require('../../giro3d.js');
const GS = [-720, -390, -30, 0, 30, 390, 720];

test('el respaldo es un SVG sano y puro, con su ángulo y su altura', () => {
  for (const caso of G.CASOS) for (const g of GS) for (const t of [0, 0.3, 1]) for (const mira of ['libre', 'eje', 'lado']) {
    const d = G.escena({ caso, g, t, mira }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${g} ${t}`);
    assert.equal(s, P.dibujar(d));
    assert.ok(s.includes(d.rotulo) && s.includes(d.rotuloSube), `${caso} ${g}`);
  }
});

test('por el eje, 30° y 390° terminan en la misma dirección; de costado, a otra altura', () => {
  const fin = (caso, g, mira) => { const p = P.plano(G.escena({ caso, g, t: 1, mira }).datos); return { d: [p.final[1][0] - p.final[0][0], p.final[1][1] - p.final[0][1]], sube: Math.hypot(p.sube[1][0] - p.sube[0][0], p.sube[1][1] - p.sube[0][1]) }; };
  for (const caso of G.CASOS) {
    const a = fin(caso, 30, 'eje'), b = fin(caso, 390, 'eje');
    assert.ok(Math.hypot(a.d[0] - b.d[0], a.d[1] - b.d[1]) < 1e-9 && b.sube < 1e-9, caso);
    assert.ok(fin(caso, 390, 'lado').sube > 10 * fin(caso, 30, 'lado').sube, caso);
  }
});

test('el alt dice el giro, su sentido y lo que resulta', () => {
  const a = (caso, g) => P.alt(G.escena({ caso, g, t: 1 }).datos);
  assert.match(a('escalera', 390), /gira 390° en sentido antihorario y sube 2,34 m/);
  assert.match(a('tornillo', -540), /gira −540° en sentido horario y entra 6 mm/);
  assert.match(a('reloj', -390), /marca las 11:05/);
});

test('girar conserva las distancias', () => {
  const p = [1, 2, 3], q = [-2, 0.5, 1], di = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [0, 90]]) assert.ok(Math.abs(di(P.girar(p, g, i), P.girar(q, g, i)) - di(p, q)) < 1e-9);
});

test('el tiempo y la vista no rearman; mallas ≤ 60 y triángulos ≤ 20 000 en todos los casos', () => {
  const ctx = {}; ctx.self = ctx.window = ctx.globalThis = ctx; ctx.console = console;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8') + ';self.THREE = THREE;', ctx);
  const T = ctx.THREE;
  for (const caso of G.CASOS) for (const g of [-720, 0, 390, 720]) {
    const d = G.escena({ caso, g, t: 1 }).datos, grupo = new T.Group();
    for (const t of [0, 0.35, 0.7]) assert.equal(P.forma(G.escena({ caso, g, t, mira: 'lado' }).datos), P.forma(d));
    const h = { SEG: 32, varCss: (n, x) => x, oscuro: () => false, etiqueta: () => ({ style: {} }), moverEtiqueta() {}, material: (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {})) };
    P.SPEC.construir(T, grupo, d, {}, h);
    let mallas = 0, tri = 0;
    grupo.traverse(o => { if (!o.isMesh) return; mallas++; const ge = o.geometry; tri += (ge.index ? ge.index.count : ge.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); });
    assert.ok(mallas <= 60 && tri <= 20000, `${caso} ${g}: ${mallas} mallas, ${tri} triángulos`);
    // La punta de la cinta queda donde dice el motor.
    if (g) { const v = grupo.userData.vivos; grupo.updateMatrixWorld(true); const w = new T.Vector3().setFromMatrixPosition(v.punta.matrixWorld), m = G.punto(d, d.cinta.r, g, d.cinta.h0 + d.alto);
      assert.ok(Math.hypot(w.x - m[0], w.y - m[1], w.z - m[2]) < 1e-6, `${caso} ${g}: punta`); }
  }
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) {
    const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    assert.ok(dE > 0.12, `${n} (${c}) se parece a ${v} (${cv}): ${dE.toFixed(3)}`);
  }
});

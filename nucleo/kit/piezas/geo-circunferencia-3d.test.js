// Pruebas de la pieza geo-circunferencia-3d: respaldo y alt con los números del motor, presupuesto contado sobre la escena
// armada de verdad con three.js (sin WebGL), animación sin rearmar, rótulos separados y colores que no se confunden.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const P = require('./geo-circunferencia-3d.js');
const C = require('../../circunferencia3d.js');
const KS = [1, 2, 3, 4, 5], TS = Array.from({ length: 21 }, (_, i) => i / 20);
const datos = (caso, k, t) => C.escena({ caso, k, t }).datos;

test('el respaldo es un SVG sano y puro, con cada rótulo', () => {
  for (const caso of C.CASOS) for (const k of KS) for (const t of [0, 0.3, 0.75]) {
    const d = datos(caso, k, t), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${k} ${t}`);
    assert.equal(s, P.dibujar(d));
    for (const r of d.rotulos) assert.ok(s.includes(`>${r.t}<`), r.t);
    assert.ok(!/c-f|c-d/.test(s), 'la unidad no usa violeta ni verde en las figuras');
  }
});
test('el alt dice los números del motor', () => {
  assert.match(P.alt(datos('teatro', 3, 0.1)), /80°.*40°.*80°/);
  assert.match(P.alt(datos('carreta', 5, 0)), /20°.*90°/);
  assert.match(P.alt(datos('puente', 2, 0)), /24 m.*13 m.*8 m/);
  assert.match(P.alt(datos('helado', 3, 0)), /60°.*5,2 cm/);
  assert.match(P.alt(datos('faja', 3, 0)), /70 cm.*120 cm/);
});
test('girar conserva las distancias', () => {
  const a = [1, 2, 3], b = [-2, 0.5, 1];
  for (const [g, i] of [[35, 20], [170, -30]]) assert.ok(Math.abs(C.dist(P.girar(a, g, i), P.girar(b, g, i)) - C.dist(a, b)) < 1e-9);
});
test('t no cambia la forma: la animación solo mueve', () => {
  for (const caso of C.CASOS) for (const k of KS) for (const t of TS) assert.equal(P.forma(datos(caso, k, t)), P.forma(datos(caso, k, 0)));
});
test('la escena de verdad cumple el presupuesto: 60 mallas y 20 000 triángulos', () => {
  const ctx = { console }; ctx.self = ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8') + ';this.THREE = THREE;', ctx);
  const T = ctx.THREE;
  const h = { SEG: 24, oscuro: () => false, varCss: (_, x) => x, material: (c, o) => new T.MeshLambertMaterial(Object.assign({ color: new T.Color(c) }, o || {})), etiqueta: () => ({}), moverEtiqueta: () => {}, barra: () => new T.Mesh(new T.CylinderGeometry(1, 1, 1, 12), new T.MeshLambertMaterial()) };
  for (const caso of C.CASOS) for (const k of KS) {
    const g = new T.Group(); P.SPEC.construir(T, g, datos(caso, k, 0.3), {}, h);
    assert.ok(P.SPEC.mover(T, g, datos(caso, k, 0.6), {}, h));
    let mallas = 0, tri = 0;
    g.traverse(o => { if (!o.isMesh) return; mallas++; const q = o.geometry, n = (q.index ? q.index.count : q.attributes.position.count) / 3; tri += n * (o.isInstancedMesh ? o.count : 1); for (const x of q.attributes.position.array) assert.ok(Number.isFinite(x)); });
    assert.ok(mallas <= 60 && tri <= 20000, `${caso} ${k}: ${mallas} mallas, ${tri} triángulos`);
  }
});
test('separar: ningún par de rótulos queda encima de otro', () => {
  const cs = [[50, 50], [55, 52], [60, 47], [50, 50], [200, 50]].map(([x, y]) => ({ x, y, w: 60, h: 20 })), y = P.separar(cs, 300);
  for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) assert.ok(Math.abs(cs[i].x - cs[j].x) >= 60 || Math.abs(y[i] - y[j]) >= 20, `${i} ${j}`);
  assert.equal(y[4], 50);
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = x => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(x.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) { const e = C.dist(ok(c), ok(cv)); assert.ok(e > 0.12, `${n} se parece a ${v}: ${e.toFixed(3)}`); }
});

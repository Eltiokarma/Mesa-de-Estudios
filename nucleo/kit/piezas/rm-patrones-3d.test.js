// Pruebas de la pieza rm-patrones-3d (docs/3d.md §2, regla 6): el respaldo dibuja cada pieza que cuenta el motor, girar no
// cambia la figura, desarmar no rearma la escena, el presupuesto se cumple (se arma con three.js de verdad, sin lienzo) y
// ningún color de objeto se confunde con un color de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const P = require('./rm-patrones-3d.js');
const M = require('../../patrones3d.js');
const VER = ['todo', 'paso', 'dentro', 2];

test('el respaldo es un SVG sano con todas las piezas del motor, y el alt dice sus números', () => {
  for (const caso of M.CASOS) for (const n of [1, 2, 4, 6]) for (const ver of VER) for (const sep of [0, 1]) {
    const d = M.escena({ caso, n, ver, sep }), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${n}`);
    assert.equal((s.match(/class="kit-pieza"/g) || []).length, d.total);
    assert.ok(P.alt(d).includes(`figura ${n}: ${d.total} `));
  }
  assert.match(P.alt(M.escena({ caso: 'naranjas', n: 4 })), /30 naranjas.*tenía 14; se agregaron 16.*1 \+ 4 \+ 9 \+ 16/);
});
test('girar conserva las distancias', () => {
  const D = (a, b) => Math.hypot(...a.map((x, i) => x - b[i])), a = [1, 2, 3], b = [-2, 0.5, 1];
  for (const [g, i] of [[35, 20], [-80, 60]]) assert.ok(Math.abs(D(P.girar(a, g, i), P.girar(b, g, i)) - D(a, b)) < 1e-9);
});
test('la escena viva cumple el presupuesto y desarmar solo mueve', () => {
  const ctx = { console, performance }; ctx.self = ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8') + ';this.THREE = THREE;', ctx);
  const T = ctx.THREE;
  const h = { SEG: 24, varCss: (n, x) => x, oscuro: () => false, material: (c, o) => new T.MeshLambertMaterial(Object.assign({ color: new T.Color(c) }, o || {})), etiqueta: () => ({ style: {} }), moverEtiqueta() {} };
  for (const caso of M.CASOS) for (const n of [1, 4, 5, 6]) for (const ver of VER) {
    const g = new T.Group(), d = M.escena({ caso, n, ver, sep: 0 }), d1 = M.escena({ caso, n, ver, sep: 0.6 });
    P.SPEC.construir(T, g, d, {}, h);
    let mallas = 0, tri = 0, piezas = 0;
    g.traverse(o => { if (!o.isMesh) return; mallas++; const x = o.geometry; tri += (x.index ? x.index.count : x.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); if (o.userData.texto) piezas += o.count; });
    assert.ok(mallas <= 60 && tri <= 20000, `${caso} ${n}: ${mallas} mallas, ${tri} triángulos`);
    assert.equal(piezas, d.total);
    assert.equal(P.SPEC.forma(d1), P.SPEC.forma(d));
    assert.equal(P.SPEC.mover(T, g, d1, {}, h), true);
  }
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = x => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(x.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) { const a = ok(c), b = ok(cv); assert.ok(Math.hypot(...a.map((x, i) => x - b[i])) > 0.12, `${n} se parece a ${v}`); }
});

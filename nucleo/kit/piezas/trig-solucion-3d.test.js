// Pruebas de la pieza trig-solucion-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt dicen lo que calcula
// nucleo/soluciones3d.js, girar no cambia la figura, el paseo no rearma la escena, los cortes quedan en el plano dibujado,
// los rótulos no se pisan, el presupuesto se cumple y ningún objeto se confunde con una variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const P = require('./trig-solucion-3d.js');
const S = require('../../soluciones3d.js');
const MIRA = ['libre', 'eje', 'lado'];
const datos = (caso, u, b, mira, t) => S.escena({ caso, u, b, mira, t }).datos;
const cuenta = (s, c) => s.split(`class="${c}"`).length - 1;

test('el respaldo es un SVG sano y puro, con un punto y un rótulo por solución del intervalo', () => {
  for (const caso of S.CASOS) for (const u of S.US) for (const b of [90, 450, 720]) for (const mira of MIRA) {
    const d = datos(caso, u, b, mira, 0.3), s = P.dibujar(d), dentro = d.cortes.filter(c => c.dentro);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${u}`);
    assert.equal(s, P.dibujar(d));
    assert.equal(cuenta(s, 'kit-corte'), dentro.length);
    assert.equal(cuenta(s, 'kit-fuera'), d.cortes.length - dentro.length);
    for (const c of dentro) assert.ok(s.includes(`>${c.texto}<`), `${caso} ${u} ${c.texto}`);
    assert.ok(s.includes(`>u = ${u}<`));
  }
});
test('los rótulos del respaldo no se pisan', () => {
  for (const caso of S.CASOS) for (const u of S.US) for (const mira of MIRA) {
    const s = P.dibujar(datos(caso, u, 720, mira)), r = [...s.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]+)</g)].map(m => [+m[1], +m[2], m[3].length * 7 + 2]);
    for (let i = 0; i < r.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.abs(r[i][0] - r[j][0]) >= (r[i][2] + r[j][2]) / 2 || Math.abs(r[i][1] - r[j][1]) >= 14, `${caso} ${u} ${mira}: ${i} y ${j}`);
  }
});
test('acomodar: dos rótulos en el mismo sitio se separan y quedan dentro del cuadro', () => {
  const [a, b] = P.acomodar([{ x: 5, y: 5, w: 40, h: 16 }, { x: 5, y: 5, w: 40, h: 16 }], [], 200, 100);
  assert.deepEqual(a, [22, 10]);
  assert.ok(Math.abs(a[0] - b[0]) >= 40 || Math.abs(a[1] - b[1]) >= 16);
});
test('la rayita de un rótulo sale de su borde y llega a su corte', () => {
  // Rótulo de 40 × 16 en (0, 0) y corte en (0, 30): sale a 8 del centro y mide 22, hacia abajo (90°).
  const g = P.guia(0, 0, 40, 16, [0, 30]);
  assert.ok(Math.abs(g.desde - 8) < 1e-9 && Math.abs(g.largo - 22) < 1e-9 && Math.abs(g.giro - Math.PI / 2) < 1e-9);
  assert.equal(P.guia(0, 0, 40, 16, [10, 3]).largo, 0);
});
test('el plano dibujado contiene los cortes, y u se mide desde el eje', () => {
  for (const caso of S.CASOS) for (const u of S.US) {
    const d = datos(caso, u, 720, 'libre'), p = P.plano3(d);
    for (const q of p.esquinas) assert.ok(Math.abs(S.fueraDelPlano(caso, d.u, q)) < 1e-9, `${caso} ${u}`);
    assert.ok(Math.abs(Math.hypot(...p.mide[1].map((x, i) => x - p.mide[0][i])) - Math.abs(d.u)) < 1e-9);
  }
});
test('girar conserva las distancias', () => {
  const p = [1, 2, 3], q = [-2, 0.5, 1], di = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [0, 90]]) assert.ok(Math.abs(di(P.girar(p, g, i), P.girar(q, g, i)) - di(p, q)) < 1e-9);
});
test('el paseo y b no rearman; mallas ≤ 60 y triángulos ≤ 20 000 en todos los casos', () => {
  const ctx = {}; ctx.self = ctx.window = ctx.globalThis = ctx; ctx.console = console;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8') + ';self.THREE = THREE;', ctx);
  const T = ctx.THREE;
  for (const caso of S.CASOS) for (const u of S.US) {
    const d = datos(caso, u, 540, 'libre', 0), grupo = new T.Group();
    assert.equal(P.forma(datos(caso, u, 90, 'libre', 0.7)), P.forma(d));
    const material = (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {}));
    const barra = (a, b, r, c) => { const v = new T.Vector3().subVectors(b, a), m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), 16), material(c)); m.position.copy(a).addScaledVector(v, 0.5); return m; };
    const h = { SEG: 32, varCss: (n, x) => x, oscuro: () => false, etiqueta: () => ({ style: {} }), moverEtiqueta() {}, material, barra };
    P.SPEC.construir(T, grupo, d, {}, h);
    let mallas = 0, tri = 0;
    grupo.traverse(o => { if (!o.isMesh) return; mallas++; const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); });
    assert.ok(mallas <= 60 && tri <= 20000, `${caso} ${u}: ${mallas} mallas, ${tri} triángulos`);
    const q = grupo.userData.vivos;
    assert.equal(q.cortes.filter(c => c.si.visible).length, d.cortes.filter(c => c.dentro).length);
    assert.equal(P.SPEC.mover(T, grupo, datos(caso, u, 90, 'libre', 1), {}, h), true);
    assert.equal(q.cortes.filter(c => c.si.visible).length, d.cortes.filter(c => c.x <= 90).length);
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

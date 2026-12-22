// Pruebas de la pieza trig-reduccion-3d (docs/3d.md §2, regla 6): el respaldo plano y el alt dicen lo que calcula
// nucleo/reduccion3d.js, girar no cambia la figura, el movimiento no rearma la escena, el presupuesto se cumple y los
// colores de los objetos no se confunden con los de las variables.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const P = require('./trig-reduccion-3d.js');
const M = require('../../reduccion3d.js');
const PHIS = [5, 35, 45, 85], TS = [0, 30, 50, 73, 100];
const dD = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('el respaldo es un SVG sano y puro, con los rótulos del motor', () => {
  for (const caso of M.CASOS) for (const phi of PHIS) for (const t of TS) {
    const d = M.escena({ caso, phi, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${phi} ${t}`);
    assert.equal(s, P.dibujar(d));
    // α no se rotula en la servilleta al llegar (su ángulo quedó contra el eje y) ni en el quiosco mientras la tapa viaja.
    const sinAlfa = (caso === 'servilleta' && d.llego) || (caso === 'quiosco' && !d.enInicio && !d.llego);
    assert.ok(s.includes(d.rotulos.theta) && s.includes(d.rotulos.alfa) === !sinAlfa, `${caso} ${phi} ${t}: α`);
    assert.equal(s.includes('kit-alfa'), !(caso === 'servilleta' && d.llego));
    if (t === 0) assert.ok(s.includes(d.rotulos.x) && s.includes(d.rotulos.y));
    if (t === 100) assert.ok(s.includes(d.rotulos.xf) && s.includes(d.rotulos.yf) && s.includes('P′'));
  }
  assert.match(P.alt(M.escena({ caso: 'mapa', phi: 35, t: 0 }).datos), /θ = 215°, en \(−8,2; −5,7\).*P′ \(8,2; 5,7\)/);
});

test('girar conserva las distancias', () => {
  const p = [1, 2, 3], q = [-2, 0.5, 1];
  for (const [g, i] of [[35, 20], [-80, 60], [0, 90]]) assert.ok(Math.abs(dD(P.girar(p, g, i), P.girar(q, g, i)) - dD(p, q)) < 1e-9);
});

test('los rótulos separados no se pisan ni salen del lienzo', () => {
  const cs = Array.from({ length: 6 }, (_, i) => ({ x: 100 + 3 * i, y: 12 + 4 * i, w: 60, h: 20 })), y = P.separar(cs, 180);
  y.forEach((a, i) => { assert.ok(a >= 10 && a <= 170); for (let j = 0; j < i; j++) assert.ok(Math.abs(a - y[j]) >= 20); });
});

test('el movimiento no rearma; P llega adonde dice el motor; mallas ≤ 60 y triángulos ≤ 20 000', () => {
  const ctx = {}; ctx.self = ctx.window = ctx.globalThis = ctx; ctx.console = console;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8') + ';self.THREE = THREE;', ctx);
  const T = ctx.THREE;
  for (const caso of M.CASOS) for (const phi of PHIS) {
    const d = M.escena({ caso, phi, t: 0 }).datos, grupo = new T.Group();
    for (const t of TS) assert.equal(P.forma(M.escena({ caso, phi, t }).datos), P.forma(d));
    const h = { SEG: 24, varCss: (n, x) => x, oscuro: () => phi === 45, etiqueta: () => ({ style: {} }), moverEtiqueta() {}, material: (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {})) };
    P.SPEC.construir(T, grupo, d, {}, h);
    let mallas = 0, tri = 0;
    grupo.traverse(o => { if (!o.isMesh) return; mallas++; const g = o.geometry; tri += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); });
    assert.ok(mallas <= 60 && tri <= 20000, `${caso} ${phi}: ${mallas} mallas, ${tri} triángulos`);
    for (const t of TS) {
      const e = M.escena({ caso, phi, t }); assert.notEqual(P.SPEC.mover(T, grupo, e.datos, {}, h), false);
      const v = grupo.userData.vivos;
      if (caso !== 'rampa') { const p = new T.Vector3(e.P[0], e.P[1], 0).applyMatrix4(v.zona[e.datos.zona].matrix), q = M.lugar(caso, e.giros, [e.P[0], e.P[1], 0], e.datos.zona); assert.ok(dD([p.x, p.y, p.z], q) < 1e-6, `${caso} ${t}`); }
      else assert.ok(Math.abs(v.auto.rotation.z - (e.theta - e.giros[0]) * Math.PI / 180) < 1e-9);
    }
  }
});

test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const OSC = { 'c-h': '#f17384', 'c-o': '#f0a04a', 'c-i': '#3dcdc3', 'c-f': '#ab8cf2' };
  for (const [obj, vars] of [[P.OBJ, P.VAR], [Object.assign({}, P.OBJ, P.OBJ_OSC), OSC]]) for (const [n, c] of Object.entries(obj)) for (const [v, cv] of Object.entries(vars)) {
    const dE = dD(ok(c), ok(cv));
    assert.ok(dE > 0.1, `${n} (${c}) se parece a ${v} (${cv}): ${dE.toFixed(3)}`);
  }
});

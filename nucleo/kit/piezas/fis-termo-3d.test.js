// Pruebas de la pieza fis-termo-3d (docs/3d.md §2, regla 6): el respaldo y el alt dicen lo que calcula nucleo/termo3d.js, girar
// no cambia la figura, la animación no rearma la escena, el presupuesto se cumple (la escena se arma de verdad, con el three.js
// de la app y sin pantalla) y ningún color de objeto se confunde con uno de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const P = require('./fis-termo-3d.js');
const D = require('../../termo3d.js');
const TS = Array.from({ length: 11 }, (_, k) => k / 10), GASES = ['diatomico', 'monoatomico'];

test('el respaldo es un SVG sano y puro en todos los casos, con todos sus rótulos', () => {
  for (const caso of D.CASOS) for (const gas of GASES) for (const E of [20, 60]) for (const t of TS) {
    const d = D.escena({ caso, gas, E, t }).datos, s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${caso} ${t}`);
    assert.equal(s, P.dibujar(d));
    for (const r of P.escenario(d).rotulos) assert.ok(s.includes(r.texto), `${caso}: falta «${r.texto}»`);
  }
});
test('el alt dice los números del motor', () => {
  const a = (caso, gas, E) => P.alt(D.final({ caso, gas, E }).datos);
  assert.match(a('libre', 'monoatomico', 50), /50 J de calor: 30 J.*20 J levantan.*360 K, 200 kPa y 0,6 L/);
  assert.match(a('trabado', 'diatomico', 50), /no hace trabajo.*360 K, 240 kPa/);
  assert.match(a('bano', 'diatomico', 60), /60 J salen como trabajo.*300 K, 110 kPa y 0,91 L/);
  assert.match(a('inflador', 'diatomico', 60), /no pasa calor.*60 J.*372 K/);
  assert.match(a('motor', 'diatomico', 60), /60 J.*30 J de trabajo.*30 J a una tina/);
});
test('girar solo cambia el punto de vista: las distancias se conservan', () => {
  const p = [[1, 2, 3], [-2, 0.5, 1], [0, 0, -1]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const [g, i] of [[35, 20], [-80, 60], [170, -30]]) { const q = p.map(x => P.girar(x, g, i)); for (let a = 0; a < 3; a++) for (let b = 0; b < a; b++) assert.ok(Math.abs(dist(q[a], q[b]) - dist(p[a], p[b])) < 1e-9); }
});
test('mientras corre t la forma no cambia', () => {
  for (const caso of D.CASOS) for (const gas of GASES) for (const E of [20, 60]) { const f0 = P.forma(D.escena({ caso, gas, E, t: 0 }).datos); for (const t of TS) assert.equal(P.forma(D.escena({ caso, gas, E, t }).datos), f0); }
});
test('el pistón, el gas y las columnas miden lo que dice el motor, y el balde no choca con el borde del cilindro', () => {
  for (const caso of D.CASOS.slice(0, 4)) for (const gas of GASES) for (const E of [20, 60]) for (const t of TS) {
    const r = D.escena({ caso, gas, E, t }), F = Object.fromEntries(P.escenario(r.datos).formas.map(f => [f.id, f]));
    assert.ok(Math.abs(Math.PI * r.datos.cil.r ** 2 * F.gas.tam[1] * 1000 - r.V) < 1e-9);
    assert.ok(Math.abs(F['col-dU'].tam[1] - Math.max(1e-5, r.dU * D.J_M)) < 1e-9);
    const borde = F.pared.en[1] + F.pared.tam[1] / 2;
    if (F.plato) assert.ok(F.plato.en[1] - F.plato.tam[1] / 2 > borde, `${caso} ${t}`);
    assert.ok(F.piston.en[1] < borde);
  }
});
test('la escena armada con three.js cumple el presupuesto: 60 mallas y 20 000 triángulos', () => {
  const dir = path.join(__dirname, '../../../app/vendor/three'), ctx = { console, self: {}, performance };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(dir, 'three-mesa.min.js'), 'utf8') + ';this.THREE = THREE;', ctx);
  const T = ctx.THREE;
  const h = { SEG: 32, varCss: (n, x) => x, oscuro: () => false, material: (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {})), etiqueta: () => ({}), moverEtiqueta() {} };
  for (const caso of D.CASOS) {
    const g = new T.Group(); P.SPEC.construir(T, g, D.escena({ caso, gas: 'diatomico', E: 60, t: 0.5 }).datos, {}, h);
    let n = 0, tri = 0; g.traverse(o => { if (o.isMesh) { n++; tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
    assert.ok(n <= 60 && n > 20, `${caso}: ${n} mallas`); assert.ok(tri <= 20000, `${caso}: ${tri} triángulos`);
    assert.equal(P.SPEC.mover(T, g, D.escena({ caso, gas: 'diatomico', E: 60, t: 1 }).datos, {}, h), true);
  }
});
test('los colores de los objetos no se confunden con los de las variables', () => {
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const ok = x => {
    const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(x.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  for (const [n, c] of Object.entries(P.OBJ)) for (const [v, cv] of Object.entries(P.VAR)) { const a = ok(c), b = ok(cv), dE = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); assert.ok(dE > 0.12, `${n} se parece a ${v}: ${dE.toFixed(3)}`); }
});
test('al girar, los rótulos se separan: en 24 ángulos ninguno pisa a otro ni sale del lienzo', () => {
  const W = 316, H = 316, E = 104;                                        // tamaño y escala de la figura en un celular de 360 px
  for (const caso of D.CASOS) for (const t of [0, 0.5, 1]) for (let g = 0; g < 360; g += 15) {
    const rs = P.escenario(D.escena({ caso, gas: 'monoatomico', E: 60, t }).datos).rotulos;
    const cajas = P.separar(rs.map(r => { const q = P.girar([r.en[0] * 3.3, (r.en[1] - 0.25) * 3.3, r.en[2] * 3.3], g, 14); return { x: W / 2 + q[0] * E, y: H / 2 - q[1] * E, mw: r.texto.length * 4.3 + 5, mh: 10 }; }), W, H);
    cajas.forEach((a, i) => {
      assert.ok(a.x - a.mw >= 0 && a.x + a.mw <= W && a.y - a.mh >= 0 && a.y + a.mh <= H);
      for (const b of cajas.slice(i + 1)) assert.ok(Math.abs(a.x - b.x) >= a.mw + b.mw - 0.5 || Math.abs(a.y - b.y) >= a.mh + b.mh - 0.5, `${caso} ${g}° ${t}`);
    });
  }
});
test('W y ΔU se separan por la forma: W macizo y ΔU hueco con rayas fijas, una cada 2 cm', () => {
  const F = Object.fromEntries(P.escenario(D.escena({ caso: 'libre', gas: 'diatomico', E: 50, t: 1 }).datos).formas.map(f => [f.id, f]));
  assert.equal(F['col-W'].col, 'tinta'); assert.equal(F['col-dU'].col, 'tinta'); assert.equal(F['col-Q'].col, 'c-f');
  assert.equal(F['col-W'].op, 1); assert.ok(F['col-dU'].op < 0.2, 'ΔU va hueco en el respaldo plano');
  // 35,7 J · 0,0055 m/J = 0,196 m de alto: diez rayas de 1 cm, de 0–1, 2–3, …, 18–19 cm.
  const rs = P.rayas(F['col-dU'].tam[1]);
  assert.equal(rs.length, 10);
  rs.forEach(([a, b], i) => { assert.ok(Math.abs(a - i * 0.02) < 1e-9 && Math.abs(b - a - 0.01) < 1e-9, `raya ${i}: ${a}–${b}`); });
  // Un bloque más bajo conserva las mismas rayas de abajo (no bailan al crecer) y la última se corta en su tope.
  const ch = P.rayas(0.045);
  assert.deepEqual(ch.map(r => r.map(x => Math.round(x * 1000) / 1000)), [[0, 0.01], [0.02, 0.03], [0.04, 0.045]]);
  assert.equal(P.rayas(0).length, 0); assert.ok(P.rayas(60 * D.J_M).length <= 24);
  assert.match(P.dibujar(D.escena({ caso: 'libre', gas: 'diatomico', E: 50, t: 1 }).datos), /stroke-opacity="1" stroke-width="1.6"/);
});

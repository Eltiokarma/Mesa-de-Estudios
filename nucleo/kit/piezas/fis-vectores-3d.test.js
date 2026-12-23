// Pruebas de la pieza «fis-vectores-3d» (Mesa 6, 17 dic 2026): el respaldo plano y el alt dicen lo que calcula
// nucleo/vectores3d.js con el motor de vectores; girar no cambia la figura; la animación solo mueve (misma forma en todo
// t); cada lugar, con cada manera de mirar, se arma de verdad con three.js y cabe en el presupuesto de docs/3d.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Kit = require('../kit.js');
const P = require('./fis-vectores-3d.js');
const V3 = require('../../vectores3d.js');

const caso = (c, mirar = 'suma', t = 7) => V3.escena({ caso: c, mirar, t }).datos;

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['fis-vectores-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.spec.ambiente, 'mesa');
  assert.equal(typeof P.spec.forma, 'function'); assert.equal(typeof P.spec.mover, 'function');
});

test('el respaldo dibuja A en naranja, B en turquesa y R en violeta, con los números del motor', () => {
  for (const c of V3.ORDEN) for (const m of V3.MIRAR) {
    const s = P.dibujar(caso(c, m));
    assert.match(s, /^<svg/);
    if (m !== 'caja') assert.match(s, /var\(--c-o, #a95300\)/);
    // En el poste y las sogas, «productos» muestra solo el ángulo: ahí no hay violeta.
    if (m !== 'productos' || V3.CASOS[c].productos !== false) assert.match(s, /var\(--c-f, #6b3dbd\)/);
    else assert.match(s, /var\(--c-h, #c02a5c\)/);
    assert.doesNotMatch(s, /NaN|undefined|Infinity/, `${c} ${m}`);
  }
  assert.match(P.dibujar(caso('salon')), /R = 9,5 m/);
  assert.match(P.dibujar(caso('poste')), /R = 1 200 N/);
  assert.match(P.dibujar(caso('dron', 'productos')), /área = 600 m²/);
  // Fuerzas sobre un cuerpo: sin «área» en N² (ni A⃗ × B⃗); solo el ángulo.
  assert.doesNotMatch(P.dibujar(caso('fuerzas', 'productos')), /área|×/);
  assert.match(P.dibujar(caso('poste', 'productos')), /θ = 62,6°/);
  // Al empezar todavía no hay R.
  assert.doesNotMatch(P.dibujar(caso('salon', 'suma', 0)), /R = /);
  assert.match(P.alt(caso('cubo', 'caja')), /√\(4² \+ 4² \+ 4²\) = 6,93 m/);
});

test('girar conserva largos; la animación mueve sin rearmar; cambiar de lugar o de mirada rearma', () => {
  const v = [0.4, -1.2, 0.7];
  for (const [g, i] of [[0, 0], [35, 22], [-80, 60]]) assert.ok(Math.abs(Math.hypot(...P.girar(v, g, i)) - Math.hypot(...v)) < 1e-12);
  for (const c of V3.ORDEN) for (const m of V3.MIRAR) {
    const fs0 = [0, 1.1, 2.7, 4.2, 6.9].map(t => P.forma(caso(c, m, t)));
    assert.ok(fs0.every(x => x === fs0[0]), `${c} ${m}`);
  }
  assert.notEqual(P.forma(caso('salon')), P.forma(caso('dron')));
  assert.notEqual(P.forma(caso('salon')), P.forma(caso('salon', 'caja')));
});

test('cada lugar se arma con three.js, cabe en el presupuesto (60 mallas, 20 000 triángulos) y mover no rearma', () => {
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const etiquetas = [];
  const h = {
    SEG: 24, material: (c, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c) }, o || {})),
    etiqueta: (p, t) => { const el = { t, style: {}, p: p.clone() }; etiquetas.push(el); return el; }, moverEtiqueta: (el, p) => { el.p.copy(p); },
    barra: (de, a, r) => { const v = new T.Vector3().subVectors(a, de), m = new T.Mesh(new T.CylinderGeometry(r, r, v.length(), 8));
      m.position.copy(de).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()); return m; },
    flecha: () => new T.Group(), oscuro: () => false, varCss: (n, x) => x,
  };
  const tris = g => (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  const formas = new Set();
  for (const c of V3.ORDEN) for (const m of V3.MIRAR) {
    etiquetas.length = 0;
    const g = new T.Group(), d = caso(c, m, 1);
    const r = P.spec.construir(T, g, d, {}, h);
    let mallas = 0, triangulos = 0, nan = false;
    g.traverse(o => {
      if (o.isMesh) { mallas++; triangulos += tris(o.geometry); }
      if (o.position && !Number.isFinite(o.position.x + o.position.y + o.position.z)) nan = true;
    });
    assert.ok(mallas <= 60, `${c} ${m}: ${mallas} mallas`);
    assert.ok(triangulos <= 20000, `${c} ${m}: ${triangulos} triángulos`);
    assert.equal(nan, false, `${c} ${m}: posición rota`);
    assert.ok(r.tocables.length >= 2, `${c} ${m}: algo para tocar`);
    // Cada cuadro de la animación mueve lo armado; el último deja R⃗ (o A⃗ × B⃗) con su rótulo a la vista.
    for (const t of [2, 3.5, 7]) assert.equal(P.spec.mover(T, g, caso(c, m, t), {}, h), true);
    const fin = etiquetas.find(e => /^R = |A⃗ × B⃗|^θ = /.test(e.t));
    assert.ok(fin && (fin.style.visibility || '') === '', `${c} ${m}: el rótulo final se ve`);
    assert.equal(P.spec.mover(T, g, caso(c === 'salon' ? 'dron' : 'salon', m, 1), {}, h), false);
    formas.add(P.spec.distancia(d));
  }
  assert.ok(formas.size >= 4, 'cada lugar tiene su encuadre');
});

// Pruebas de la pieza «rm-engranajes-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/engranajes3d.js;
// girar no cambia el mecanismo; mover (la animación) deja la escena igual que armarla de nuevo; presupuesto.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), vm = require('vm'), path = require('path');
const Kit = require('../kit.js');
const P = require('./rm-engranajes-3d.js');
const E = require('../../engranajes3d.js');

const datos = (caso, n, t) => E.estado({ caso, n, t });
const tres = () => vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
// Un lienzo de mentira para las texturas (en Node no hay canvas): basta con que acepte las llamadas.
function sinDom() {
  const ctx = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (k === 'createRadialGradient' || k === 'createLinearGradient') ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } });
  global.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
}
const ayuda = (T, etq) => ({
  SEG: 12, ahorro: false, material: () => new T.MeshBasicMaterial(), oscuro: () => false, varCss: (n, x) => x, pedir: () => {},
  etiqueta: (p, t) => { const el = { p: p.clone(), t, style: {} }; if (etq) etq.push(el); return el; },
  moverEtiqueta: (el, p, t) => { if (!el) return; el.p.copy(p); if (t !== undefined) el.t = t; },
});

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['rm-engranajes-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.spec.ambiente.suelo, false);
});

test('el respaldo plano dibuja cada rueda, la faja y los números del motor', () => {
  for (const id of E.IDS) for (const t of [0, 35, 100]) {
    const d = datos(id, 3, t), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${id} t=${t}`);
    assert.equal(s, P.dibujar(datos(id, 3, t)));                        // pura
    for (const w of d.ruedas) {
      if (w.color) assert.ok(s.includes(`var(--${w.color}`), `${id}: color de ${w.id}`);
      // Regla 4 (segunda auditoría de la etapa 20): solo A (naranja) y B (turquesa) llevan color de variable, como en la teoría.
      assert.equal(w.color, { A: 'c-o', B: 'c-i' }[w.id] || null, `${id}: ${w.id}`);
      assert.ok(s.includes(P.textoRueda(w).replace(/&/g, '&amp;')), `${id}: rótulo de ${w.id}`);
    }
    assert.equal((s.match(/<polygon[^>]*stroke="var\(--c-h/g) || []).length, d.fajas.length);
  }
  // El tren con A de 3 vueltas: B da 6 y C da 2, y por cada contacto pasan 72 dientes.
  const d = datos('tren', 3, 100), s = P.dibujar(d);
  assert.ok(s.includes('B · 12 d · 6 v') && s.includes('C · 36 d · 2 v'));
  assert.equal((s.match(/>72 dientes</g) || []).length, 2);
  assert.match(P.alt(d), /C \(36 d\) da 2 vueltas en sentido horario/);
  assert.match(P.alt(d), /B \(12 d\) da 6 vueltas en sentido antihorario/);
  assert.match(P.alt(datos('bici', 1, 0)), /Rueda \(35 cm\) da 3 vueltas/);
  assert.equal(P.alt(Object.assign(datos('tren', 1, 0), { alt: 'Otro texto.' })), 'Otro texto.');
});

test('el contorno de un engranaje: z dientes, el primero centrado en el ángulo 0', () => {
  const c = P.contorno(3, 12, 0.5);
  assert.equal(c.length, 48);
  const tope = Math.max(...c.map(p => Math.hypot(p[0], p[1])));
  assert.ok(Math.abs(tope - (3 + 0.95 * 0.5)) < 1e-9);
  // Los dos puntos de la punta del primer diente son simétricos respecto del eje x.
  assert.ok(Math.abs(c[1][1] + c[2][1]) < 1e-9 && c[1][0] > 0);
});

test('girar no cambia el mecanismo: la vista no entra en el respaldo y la forma solo depende del caso', () => {
  const d = datos('eje', 2, 40);
  assert.equal(P.dibujar(d), P.dibujar(Object.assign({}, d, { vista: { giro: 90, inclinacion: 40 } })));
  assert.equal(P.forma(datos('eje', 2, 0)), P.forma(datos('eje', 5, 80)));
  assert.notEqual(P.forma(datos('eje', 2, 0)), P.forma(datos('mixto', 2, 0)));
  assert.equal(P.spec.clave(d), 'eje');
});

test('animación: mover deja la escena como armada de nuevo y los rótulos con los números del motor', () => {
  sinDom();
  const T = tres();
  for (const id of E.IDS) {
    const etqA = [], etqB = [];
    const armar = (d, etq) => { const g = new T.Group(); P.spec.construir(T, g, d, {}, ayuda(T, etq)); return g; };
    const g = armar(datos(id, 3, 10), etqA), fin = datos(id, 3, 85);
    assert.equal(P.spec.mover(T, g, fin, {}, ayuda(T)), true);
    const ref = armar(fin, etqB);
    assert.equal(g.children.length, ref.children.length);
    g.traverse(o => o.updateMatrixWorld(true)); ref.traverse(o => o.updateMatrixWorld(true));
    g.children.forEach((o, i) => {
      const r = ref.children[i];
      assert.ok(o.position.distanceTo(r.position) < 1e-9, `${id}: posición ${i}`);
      assert.ok(Math.abs(o.quaternion.angleTo(r.quaternion)) < 1e-6, `${id}: giro ${i}`);
      if (o.isInstancedMesh) for (let j = 0; j < o.count; j++) {
        const a = new T.Matrix4(), b = new T.Matrix4(); o.getMatrixAt(j, a); r.getMatrixAt(j, b);
        a.elements.forEach((x, q) => assert.ok(Math.abs(x - b.elements[q]) < 1e-6, `${id}: marca ${j}`));
      }
    });
    assert.deepEqual(etqA.map(x => x.t), etqB.map(x => x.t));
    etqA.forEach((x, i) => assert.ok(x.p.distanceTo(etqB[i].p) < 1e-9));
    // Cada rueda gira lo que dice el motor.
    for (const w of fin.ruedas) assert.ok(Math.abs(g.userData.taller.ruedas[w.id].giro.rotation.z - w.angulo) < 1e-12);
    // Los rótulos dicen los números de la lectura.
    for (const w of fin.ruedas) assert.ok(etqA.some(x => x.t === P.textoRueda3d(w)), `${id}: rótulo de ${w.id}`);
  }
  const T2 = tres(), g = new T2.Group();
  P.spec.construir(T2, g, datos('tren', 1, 0), {}, ayuda(T2));
  assert.equal(P.spec.mover(T2, g, datos('abierta', 1, 0), {}, ayuda(T2)), false);   // otro mecanismo: se rearma
  assert.equal(P.spec.mover(T2, new T2.Group(), datos('tren', 1, 0), {}, ayuda(T2)), false);
});

test('tocar una rueda dice sus dientes o su radio y sus vueltas', () => {
  sinDom();
  const T = tres(), g = new T.Group(), r = P.spec.construir(T, g, datos('tren', 3, 0), {}, ayuda(T));
  const textos = r.tocables.map(o => P.spec.tocar(o));
  assert.ok(textos.includes('B: 12 dientes. Da 6 vueltas en sentido antihorario.'));
  assert.ok(textos.includes('C: 36 dientes. Da 2 vueltas en sentido horario.'));
  assert.equal(P.spec.tocar({ userData: {} }), '');
});

test('presupuesto: menos de 60 mallas y de 20 000 triángulos en cada mecanismo', () => {
  sinDom();
  const T = tres();
  for (const id of E.IDS) {
    const g = new T.Group(), h = ayuda(T); h.SEG = 24;
    P.spec.construir(T, g, datos(id, 6, 50), {}, h);
    let mallas = 0, tri = 0;
    g.traverse(o => { if (o.isMesh) { mallas++; const gi = o.geometry; tri += (gi.index ? gi.index.count : gi.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
    assert.ok(mallas < 60, `${id}: ${mallas} mallas`);
    assert.ok(tri < 20000, `${id}: ${tri} triángulos`);
  }
});

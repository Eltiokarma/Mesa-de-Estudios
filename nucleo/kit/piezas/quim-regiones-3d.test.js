// Pruebas de la pieza «quim-regiones-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/trepev3d.js; girar
// no cambia la molécula; mover (la animación) deja la escena igual que armarla de nuevo.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), vm = require('vm'), path = require('path');
const Kit = require('../kit.js');
const P = require('./quim-regiones-3d.js');
const R = require('../../trepev3d.js');

const datos = (n, m, t, desde = 'juntas') => { const s = R.estado({ n, m, desde, t }); return { pares: s.pares, enlaces: s.enlaces, menor: s.menor }; };

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['quim-regiones-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo plano dibuja cada región y el ángulo que da el motor', () => {
  const d = datos(3, 1, 100), s = P.dibujar(d);
  assert.match(s, /^<svg/);
  assert.equal((s.match(/r="15" fill="#f2e9da"/g) || []).length, 3);       // tres átomos unidos, marfil (tercera vuelta)
  assert.equal((s.match(/r="19" fill="#c98f2e"/g) || []).length, 1);       // el central, ámbar
  assert.equal((s.match(/fill-opacity="0.3"/g) || []).length, 1);          // un par libre
  assert.match(s, /var\(--c-i\)/);                                          // el arco del ángulo, turquesa
  assert.ok(s.includes(`${Kit.formatear(R.equilibrio(3, 1).menor, 1)}°`));
  assert.ok(!/NaN|undefined|Infinity/.test(s));
  assert.match(P.alt(d), /3 átomos unidos y 1 par libre/);
  assert.match(P.alt(d), /107,1°/);
  assert.match(P.alt(d), /proyección plana/);
});

test('todas las combinaciones del motor, en todo el camino, dan un SVG sano', () => {
  for (let n = 2; n <= 6; n++) for (let m = 0; m <= 3; m++) {
    if (!R.valido(n, m)) continue;
    for (const t of [0, 37, 100]) {
      const s = P.dibujar(datos(n, m, t));
      assert.ok(!/NaN|undefined|Infinity/.test(s), `AX${n}E${m} t=${t}`);
      assert.equal(s, P.dibujar(datos(n, m, t)));                           // pura
    }
  }
});

test('girar no cambia la molécula: la vista mueve la proyección, no los largos', () => {
  const v = [0.3, -0.5, 0.81], g = P.girar(v, 37, -22);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const d = datos(4, 0, 100), a = P.plano(d), b = P.plano(Object.assign({}, d, { vista: { giro: 115, inclinacion: 15 } }));
  assert.notDeepEqual(a.cosas.map(o => o.a), b.cosas.map(o => o.a));
  // El arco va de un enlace al otro, a radio fijo: su ángulo es el del motor.
  const pts = P.arco(d.enlaces[d.menor.i], d.enlaces[d.menor.j], 1);
  const p = pts[0], q = pts[pts.length - 1];
  assert.ok(Math.abs(Math.acos(p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) * 180 / Math.PI - d.menor.grados) < 1e-9);
});

test('animación: la forma no cambia mientras las regiones se acomodan, y mover deja la escena como armada de nuevo', () => {
  assert.equal(P.forma(datos(3, 1, 0)), P.forma(datos(3, 1, 80)));
  assert.notEqual(P.forma(datos(3, 1, 0)), P.forma(datos(4, 0, 0)));
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const etq = [];
  const h = {
    SEG: 8, material: () => new T.MeshBasicMaterial(), oscuro: () => false, varCss: (n, x) => x,
    etiqueta: (p, t) => { const el = { p: p.clone(), t }; etq.push(el); return el; },
    moverEtiqueta: (el, p, t) => { el.p.copy(p); if (t !== undefined) el.t = t; },
  };
  const armar = d => { const g = new T.Group(); P.spec.construir(T, g, d, {}, h); return g; };
  for (const [n, m] of [[3, 1], [2, 2], [4, 1], [2, 0]]) {
    const g = armar(datos(n, m, 10)), fin = datos(n, m, 90);
    assert.equal(P.spec.mover(T, g, fin, {}, h), true);
    const ref = armar(fin);
    assert.equal(g.children.length, ref.children.length);
    g.children.forEach((o, i) => {
      const r = ref.children[i];
      assert.ok(o.position.distanceTo(r.position) < 1e-9, `AX${n}E${m}: posición ${i}`);
      assert.ok(Math.abs(o.quaternion.angleTo(r.quaternion)) < 1e-6, `AX${n}E${m}: giro ${i}`);
    });
    const a = g.userData.regiones.rotulo.el, b = ref.userData.regiones.rotulo.el;
    assert.ok(a.p.distanceTo(b.p) < 1e-9);
    assert.equal(a.t, b.t);
  }
  assert.equal(P.spec.mover(T, armar(datos(3, 1, 10)), datos(4, 0, 10), {}, h), false);   // otra cuenta: se rearma
  assert.equal(P.spec.mover(T, new T.Group(), datos(3, 1, 10), {}, h), false);
  // Tocar una región dice cuál es (la mesa la corre).
  assert.match(P.spec.tocar({ userData: { tipo: 'par' } }), /par libre/);
  assert.match(P.spec.tocar({ userData: { tipo: 'atomo' } }), /átomo/);
});

test('presupuesto: con 6 regiones, menos de 60 mallas y de 20 000 triángulos', () => {
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const h = { SEG: 24, material: () => new T.MeshBasicMaterial(), oscuro: () => false, varCss: (n, x) => x, etiqueta: () => ({}), moverEtiqueta: () => {} };
  for (const [n, m] of [[6, 0], [2, 3], [4, 2]]) {
    const g = new T.Group(); P.spec.construir(T, g, datos(n, m, 100), {}, h);
    let mallas = 0, tri = 0;
    g.traverse(o => { if (o.isMesh) { mallas++; const gi = o.geometry; tri += (gi.index ? gi.index.count : gi.attributes.position.count) / 3; } });
    assert.ok(mallas < 60, `${mallas} mallas`);
    assert.ok(tri < 20000, `${tri} triángulos`);
  }
});

// Segunda vuelta (16 dic): moléculas reales, con el color y el símbolo de cada elemento y sus enlaces dobles.
const realDe = (n, m, t, central, lig, ordenes) => Object.assign(datos(n, m, t), { central, ligandos: Array(n).fill(lig), ordenes });
test('molécula real: color y símbolo de cada elemento, dobles con dos barras', () => {
  const E = require('../../elementos.js');
  const co2 = P.dibujar(realDe(2, 0, 100, 'C', 'O', [2, 2]));
  assert.ok(co2.includes(`var(--el-O, ${E.color('O', 'claro')})`));
  assert.ok(co2.includes(`var(--el-C, ${E.color('C', 'claro')})`));
  assert.equal((co2.match(/<line /g) || []).length, 4);                     // dos dobles: cuatro barras
  assert.equal((co2.match(/>O<\/text>/g) || []).length, 2);
  const xe = P.dibujar(realDe(4, 2, 100, 'Xe', 'F', null));                 // el Xe no tiene color en la paleta: respaldo
  assert.match(xe, />Xe<\/text>/);
  assert.ok(!/NaN|undefined|Infinity/.test(xe));
  assert.equal((P.dibujar(datos(4, 0, 100)).match(/<text /g) || []).length, 1);   // la genérica: solo el ángulo
  assert.notEqual(P.forma(realDe(4, 2, 0, 'Xe', 'F')), P.forma(datos(4, 2, 0)));
  assert.equal(P.forma(realDe(2, 0, 0, 'C', 'O', [2, 2])), P.forma(realDe(2, 0, 90, 'C', 'O', [2, 2])));
});

test('molécula real en vivo: mover lleva átomos, barras dobles y símbolos igual que armar de nuevo', () => {
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const h = {
    SEG: 8, material: () => new T.MeshBasicMaterial(), oscuro: () => false, varCss: (n, x) => x,
    etiqueta: (p, t) => ({ p: p.clone(), t, style: {} }), moverEtiqueta: (el, p, t) => { el.p.copy(p); if (t !== undefined) el.t = t; },
  };
  const armar = d => { const g = new T.Group(); P.spec.construir(T, g, d, {}, h); return g; };
  for (const d0 of [realDe(2, 0, 10, 'C', 'O', [2, 2]), realDe(4, 2, 10, 'Xe', 'F'), realDe(6, 0, 10, 'S', 'F')]) {
    const g = armar(d0), fin = Object.assign({}, d0, datos(d0.enlaces.length, d0.pares.length, 90));
    assert.equal(P.spec.mover(T, g, fin, {}, h), true);
    const ref = armar(fin);
    assert.equal(g.children.length, ref.children.length);
    g.children.forEach((o, i) => assert.ok(o.position.distanceTo(ref.children[i].position) < 1e-9));
    const a = g.userData.regiones.simbolos, b = ref.userData.regiones.simbolos;
    assert.deepEqual(a.map(x => x.t), [d0.central, ...d0.ligandos]);
    a.forEach((x, i) => assert.ok(x.p.distanceTo(b[i].p) < 1e-9));
    assert.equal(a[0].style.fontFamily, Kit.trazo.SERIF);
  }
});

// Tercera vuelta (17 dic): mundo y vida. El modelo genérico no usa colores de variable; el arco se dibuja entrando.
test('modelo de bolas y varillas: ámbar y marfil lejos de los colores de variable, en claro y en oscuro', () => {
  const dec = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const ok = h => {
    const [r, g, b] = [1, 3, 5].map(i => dec(parseInt(h.slice(i, i + 2), 16)));
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  };
  const dE = (a, b) => Math.hypot(...ok(a).map((x, i) => x - ok(b)[i]));
  const VAR = { claro: ['#a95300', '#07746e', '#6b3dbd', '#c02a5c', '#3d6b0c'], oscuro: ['#f0a04a', '#3dcdc3', '#ab8cf2', '#f17384', '#a3d65e'] };
  for (const modo of ['claro', 'oscuro']) for (const k of ['central', 'atomo']) for (const v of VAR[modo]) {
    assert.ok(dE(P.KIT[modo][k], v) >= 0.1, `${modo} ${k} contra ${v}: ${dE(P.KIT[modo][k], v).toFixed(3)}`);
  }
  // La nube del par libre es un tinte del mismo violeta (más claro, mismo matiz).
  assert.equal(P.mezclar('#6b3dbd', '#ffffff', 0), '#6b3dbd');
  assert.equal(P.mezclar('#6b3dbd', '#ffffff', 1), '#ffffff');
  assert.deepEqual(P.spec.ambiente, { respiro: true, suelo: false });
});

test('vida: el arco se dibuja entrando (DUR.corto, llegar); el central late al llegar a la forma', () => {
  require('../ambiente3d.js');
  const A = Kit.ambiente3d;
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const h = { SEG: 8, material: c => new T.MeshPhongMaterial({ color: new T.Color(c) }), oscuro: () => false, varCss: (n, x) => x, etiqueta: () => ({}), moverEtiqueta: () => {} };
  const reloj = performance.now, t0 = 1e6;
  let ahora = t0;
  performance.now = () => ahora;
  try {
    const g = new T.Group(), d = datos(3, 1, 100);
    P.spec.construir(T, g, d, {}, h);
    const u = g.userData.regiones, th = d.menor.grados * Math.PI / 180;
    assert.equal(u.arco.userData.entra, t0);
    const largo = () => { u.arco.onBeforeRender(); return u.arco.userData.dib; };
    ahora = t0; assert.ok(largo() < 0.02, 'empieza sin largo');
    ahora = t0 + A.DUR.corto / 2; assert.ok(Math.abs(largo() - th * A.curvas.llegar(0.5)) < 1e-6, 'a la mitad, con llegar');
    ahora = t0 + A.DUR.corto + 1; assert.ok(Math.abs(largo() - th) < 1e-6, 'termina en el ángulo');
    assert.equal(u.arco.userData.entra, 0);
    // El rótulo del arco dice el ángulo final desde el principio (no se anima una medida).
    assert.equal(u.arco.geometry.attributes.position.count, new T.TorusGeometry(0.62, 0.032, 6, 24, 1).attributes.position.count);
    // Llegar a la forma: el central late una vez (sin pulso de ambiente en Node, solo se marca).
    const g2 = new T.Group(), d2 = Object.assign(datos(3, 1, 10), { quieto: false });
    P.spec.construir(T, g2, d2, {}, h);
    assert.equal(g2.userData.regiones.llego, false);
    P.spec.mover(T, g2, Object.assign(datos(3, 1, 90), { quieto: true }), {}, h);
    assert.equal(g2.userData.regiones.llego, true);
    // Con ahorro, el arco no entra (aparece entero) y no hay borde.
    const g3 = new T.Group();
    P.spec.construir(T, g3, d, {}, Object.assign({}, h, { ahorro: true }));
    assert.equal(g3.userData.regiones.arco.userData.entra, 0);
    assert.equal(g3.userData.regiones.central.children.length, 0);
    assert.equal(u.central.children.length, 1);
  } finally { performance.now = reloj; }
});

// Pruebas de la pieza «quim-solido-3d» (Mesa 3.0): el respaldo y el alt muestran lo que arma el motor, el presupuesto
// alcanza para todos los casos y la parte viva (three.js de verdad, lienzo de mentira) cambia con la luz sin rearmarse.
const test = require('node:test');
const assert = require('node:assert');
const P = require('./quim-solido-3d.js');
const X = require('../../enlace3d.js');
const D = require('../../../contenido/teoria/quimica/enlace-quimico.js');
const mesa = D.laboratorio.find(m => m.id === 'red-o-moleculas');
const datos = v => mesa.dibujo(Object.assign({ s: 'NaCl', n: 1, t: 0 }, v)).datos;

test('el respaldo dibuja un círculo por átomo, del color de su elemento, y una línea por unión', () => {
  for (const s of X.CLAVES) for (const n of [1, 2]) {
    const d = datos({ s, n }), svg = P.dibujar(d), x = X.sustancia(s, n);
    assert.strictEqual((svg.match(/<circle/g) || []).length, x.atomos.length + (x.electrones ? X.electrones(n, 0).length : 0), s);
    const lineas = x.uniones === 'vecinos' ? x.vecinosDe.length : x.enlaces.length;
    assert.strictEqual((svg.match(/<line /g) || []).length, lineas, s);
    for (const t of new Set(x.atomos.map(a => a.t))) assert.match(svg, new RegExp(`--el-${t},`));
    assert.strictEqual(P.dibujar(d), svg, 'pura');
  }
});

test('el alt dice el tipo de enlace, la ΔEN y si hay moléculas', () => {
  assert.match(P.alt(datos({ s: 'NaCl' })), /ΔEN 2,23, enlace iónico.*red iónica/);
  assert.match(P.alt(datos({ s: 'H2O' })), /8 moléculas sueltas/);
  assert.match(P.alt(datos({ s: 'C', t: 100 })), /a 14 de 14 átomos/);
});

test('girar no cambia la figura: la forma no depende de la vista ni de la luz', () => {
  const a = datos({ s: 'SiO2', t: 0 }), b = datos({ s: 'SiO2', t: 60 });
  assert.strictEqual(P.forma(a), P.forma(b));
  assert.notStrictEqual(P.forma(a), P.forma(datos({ s: 'SiO2', n: 2 })));
  const g = Object.assign({}, a, { vista: { giro: 120, inclinacion: 10 } });
  assert.strictEqual((P.dibujar(g).match(/<circle/g) || []).length, (P.dibujar(a).match(/<circle/g) || []).length);
});

test('presupuesto: las esferas no pasan de 14 000 caras en ningún caso', () => {
  for (const s of X.CLAVES) for (const n of [1, 2]) for (const ah of [false, true]) {
    const d = datos({ s, n }), k = d.atomos.length + (d.electrones || []).length;
    assert.ok(P.triangulos(k, ah) <= P.TOPE, `${s} ${n}: ${P.triangulos(k, ah)}`);
  }
});

test('en vivo: una malla por elemento, la luz enciende y hace latir sin rearmar, a lo sumo 60 mallas y 20 000 caras', () => {
  const fs = require('fs'), vm = require('vm'), path = require('path');
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const lienzo = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : (k.startsWith('create') ? () => ({ addColorStop() {} }) : () => {})), set: (o, k, v) => { o[k] = v; return true; } }) });
  global.document = { createElement: lienzo };
  try {
    const rotulos = [];
    const hDe = ahorro => ({ SEG: 12, ahorro, material: (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {})),
      etiqueta: (p, t, o) => { const el = { t, o, p }; rotulos.push(el); return el; }, moverEtiqueta() {}, oscuro: () => false, varCss: (n, x) => x });
    for (const s of X.CLAVES) for (const n of [1, 2]) {
      const g = new T.Group(), d = datos({ s, n });
      P.spec.construir(T, g, d, {}, hDe(false));
      let mallas = 0, caras = 0;
      g.traverse(o => {
        if (o.isMesh || o.isLine) mallas++;
        if (o.isMesh && o.geometry) { const idx = o.geometry.index, k = (idx ? idx.count : o.geometry.attributes.position.count) / 3; caras += k * (o.isInstancedMesh ? o.count : 1); }
      });
      assert.ok(mallas <= 60, `${s} ${n}: ${mallas} mallas`);
      assert.ok(caras <= 20000, `${s} ${n}: ${caras} caras`);
    }
    // La luz: un átomo lejano empieza apagado (hacia el fondo), late cuando le llega el frente y queda con su color.
    const h = hDe(false), g = new T.Group(), d0 = datos({ s: 'C', t: 0 });
    P.spec.construir(T, g, d0, {}, h);
    const im = g.userData.solido.atomos.C, ids = g.userData.solido.ids.C;
    const escala = k => { const m = new T.Matrix4(), s = new T.Vector3(); im.getMatrixAt(k, m); m.decompose(new T.Vector3(), new T.Quaternion(), s); return s.x; };
    const luz = k => { const c = new T.Color(); im.getColorAt(k, c); return c.getHex(); };
    const r = X.recorrido(X.sustancia('C', 1)), lejos = ids.findIndex(i => r.dist[i] === r.max);
    const l0 = luz(lejos), e0 = escala(lejos);
    let tFrente = null;
    for (let t = 0; t <= 100; t += 5) if (X.luz(X.sustancia('C', 1), t).atomos[ids[lejos]].frente > 0.7) { tFrente = t; break; }
    assert.ok(tFrente !== null);
    assert.ok(P.spec.mover(T, g, datos({ s: 'C', t: tFrente }), {}, h));
    assert.notStrictEqual(luz(lejos), l0, 'se enciende');
    assert.ok(escala(lejos) > e0 * 1.15, 'y crece al llegar la luz');
    P.spec.mover(T, g, datos({ s: 'C', t: 100 }), {}, h);
    assert.ok(Math.abs(escala(lejos) - e0) < 1e-6, 'y vuelve a su tamaño');
    assert.strictEqual(luz(lejos), new T.Color(require('../../elementos.js').color('C', 'claro')).getHex(), 'con su color de elemento');
    // En ahorro, la luz enciende pero no agranda.
    const ha = hDe(true), ga = new T.Group();
    P.spec.construir(T, ga, d0, {}, ha);
    P.spec.mover(T, ga, datos({ s: 'C', t: tFrente }), {}, ha);
    const ima = ga.userData.solido.atomos.C, m = new T.Matrix4(), sc = new T.Vector3();
    ima.getMatrixAt(lejos, m); m.decompose(new T.Vector3(), new T.Quaternion(), sc);
    assert.ok(Math.abs(sc.x - e0) < 1e-6);
    // Los electrones del aluminio se mueven con t, sin rearmar.
    const gm = new T.Group();
    P.spec.construir(T, gm, datos({ s: 'Al', n: 2, t: 0 }), {}, h);
    const el = gm.userData.solido.electrones, p0 = new T.Matrix4(), p1 = new T.Matrix4();
    el.getMatrixAt(3, p0); P.spec.mover(T, gm, datos({ s: 'Al', n: 2, t: 20 }), {}, h); el.getMatrixAt(3, p1);
    assert.ok(!p0.equals(p1));
    // El ΔEN va con el turquesa de la unidad (c-i), como en la lectura.
    assert.ok(rotulos.some(x => /^ΔEN/.test(x.t) && x.o && x.o.color === 'c-i'));
  } finally { delete global.document; }
});

test('colores: los elementos de cada sólido se distinguen entre sí (ΔE00 ≥ 20, claro y oscuro)', () => {
  const E = require('../../elementos.js'), dE = (a, b) => Math.min(E.deltaE00(E.COLORES[a].claro, E.COLORES[b].claro), E.deltaE00(E.COLORES[a].oscuro, E.COLORES[b].oscuro));
  for (const s of X.CLAVES) {
    const els = [...new Set(X.sustancia(s, 1).atomos.map(a => a.t))];
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) assert.ok(dE(els[i], els[j]) >= 20, `${s}: ${els[i]} y ${els[j]}`);
  }
  // y los electrones (c-f) del aluminio
  assert.ok(Math.min(E.deltaE00(E.COLORES.Al.claro, '#6b3dbd'), E.deltaE00(E.COLORES.Al.oscuro, '#ab8cf2')) >= 20);
});

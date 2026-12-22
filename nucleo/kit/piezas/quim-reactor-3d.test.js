// Pruebas de la pieza «quim-reactor-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/quimica3d.js (un
// círculo por átomo de cada molécula a la vista, el halo de lo que sobra y los rótulos); los átomos van con la paleta de
// elementos y nunca con un color de variable; girar no cambia la figura; la forma no cambia mientras corre un paquete.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-reactor-3d.js');
const Q = require('../../quimica3d.js');

const caso = (v, t) => Q.reactor(Object.assign({ t }, v)).datos;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['quim-reactor-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo dibuja un círculo por átomo: los de las moléculas que da el motor', () => {
  for (const [v, t] of [[{ r: 'h2o', h: 6, x: 2 }, 0], [{ r: 'h2o', h: 6, x: 2 }, Q.DURACION], [{ r: 'nh3', h: 9, x: 3 }, Q.DURACION], [{ r: 'nh3', h: 5, x: 2 }, 2]]) {
    const R = Q.reactor(Object.assign({ t }, v)), s = P.dibujar(R.datos);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/);
    const atomos = R.datos.moleculas.filter(m => m.escala > 0.005).reduce((n, m) => n + Q.FORMAS[m.f].length, 0);
    assert.equal((s.match(/class="kit-atomo /g) || []).length, atomos, JSON.stringify(v));
    assert.equal((s.match(/class="kit-halo"/g) || []).length, R.fin ? R.sobraH + R.sobraX : 0);
    assert.equal((s.match(/<line /g) || []).length, 12, 'las 12 aristas de la caja');
  }
  // Al empezar, 6 H₂ y 2 O₂: 16 átomos (12 H y 4 O). Al terminar, 4 H₂O y 2 H₂ con halo: 12 H y 4 O.
  const a = P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, 0)), b = P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, Q.DURACION));
  for (const s of [a, b]) { assert.equal((s.match(/kit-el-H"/g) || []).length, 12); assert.equal((s.match(/kit-el-O"/g) || []).length, 4); }
  assert.equal((b.match(/class="kit-halo"/g) || []).length, 2);
  assert.match(b, />2 H₂ sobran</); assert.match(b, />4 H₂O</); assert.doesNotMatch(b, / O₂</);
  // El respaldo cabe entero en su lienzo (la caja creció en la tercera vuelta).
  for (const n of (b.match(/(?:x|y)[12]?="(-?[\d.]+)"/g) || []).map(z => +z.split('"')[1])) assert.ok(n >= 0 && n <= 320, n);
});

test('los átomos van con la paleta de elementos, nunca con un color de variable', () => {
  const s = P.dibujar(caso({ r: 'nh3', h: 9, x: 2 }, Q.DURACION));
  assert.doesNotMatch(s, /--c-[a-z]/);
  assert.match(s, /var\(--el-N, /); assert.match(s, /var\(--el-H, /);
});

test('el alt dice la ecuación, lo que hay en el instante y lo que queda al final', () => {
  assert.match(P.alt(caso({ r: 'h2o', h: 6, x: 2 }, 0)), /6 moléculas de H₂ y 2 moléculas de O₂.*2 H₂ \+ O₂ → 2 H₂O.*6 H₂, 2 O₂ y 0 H₂O.*se forman 4 H₂O, limita el O₂ y sobran 2 H₂/);
  assert.match(P.alt(caso({ r: 'nh3', h: 9, x: 3 }, Q.DURACION)), /0 H₂, 0 N₂ y 6 NH₃.*se acaban los dos a la vez/);
  assert.match(P.alt(caso({ r: 'h2o', h: 1, x: 3 }, Q.DURACION)), /no se forma H₂O/);
  assert.match(P.alt(caso({ r: 'h2o', h: 4, x: 2 }, 0)), /modelo/);
});

test('tocar una molécula dice qué es y en qué está', () => {
  const d = caso({ r: 'h2o', h: 6, x: 2 }, Q.DURACION);
  assert.equal(P.nota(d, d.moleculas.find(m => m.estado === 'sobra')), 'H₂: hidrógeno. Sobra: ya no tiene con qué reaccionar.');
  assert.equal(P.nota(d, d.moleculas.find(m => m.f === 'H2O')), 'H₂O: agua. Producto de la reacción.');
  assert.match(P.nota(caso({ r: 'nh3', h: 5, x: 2 }, 0), { f: 'N2', estado: 'reactivo' }), /^N₂: nitrógeno\. Reactivo/);
});

test('girar conserva el largo (la vista no cambia la figura)', () => {
  const v = [0.7, -0.2, 1.1];
  assert.ok(Math.abs(Math.hypot(...P.girar(v, 40, -25)) - Math.hypot(...v)) < 1e-12);
  assert.ok(Math.abs(Math.hypot(...P.euler(v, 1, 2, 3)) - Math.hypot(...v)) < 1e-12);
  // Cada átomo de una molécula queda a la misma distancia del centro, gire como gire.
  const d = caso({ r: 'nh3', h: 3, x: 1 }, 0), m = d.moleculas.find(x => x.f === 'N2');
  for (const g of [[0, 0, 0], [1, 2, 3]]) {
    const ps = Q.FORMAS.N2.map(([, q]) => P.euler(q, ...g));
    assert.ok(Math.abs(Math.hypot(...ps[0].map((z, i) => z - ps[1][i])) - Math.hypot(...Q.FORMAS.N2[0][1].map((z, i) => z - Q.FORMAS.N2[1][1][i]))) < 1e-12);
  }
  assert.ok(m);
});

test('animación: mientras corre un paquete la forma no cambia; cambia al aparecer el producto o al quedar lo que sobra', () => {
  const v = { r: 'h2o', h: 6, x: 2 }, D = Q.dur(2);
  assert.equal(P.forma(caso(v, 0)), P.forma(caso(v, 0.6)));
  assert.equal(P.forma(caso(v, Q.T0 + 0.1 * D)), P.forma(caso(v, Q.T0 + 0.3 * D)));
  assert.notEqual(P.forma(caso(v, 0)), P.forma(caso(v, Q.T0 + 0.9 * D)), 'aparece el H₂O');
  // Que sobre el H₂ cambia el texto de su rótulo, no la forma: la pieza lo cambia en mover, sin rearmar.
  assert.equal(P.forma(caso(v, Q.T0 + 1.5 * D)), P.forma(caso(v, Q.DURACION)));
  assert.deepEqual(caso(v, Q.DURACION).rotulos.map(r => r.texto), ['2 H₂ sobran', '4 H₂O']);
  assert.notEqual(P.forma(caso(v, 0)), P.forma(caso({ r: 'h2o', h: 5, x: 2 }, 0)));
  // A lo largo de una pasada, se rearma pocas veces (no en cada cuadro).
  const formas = new Set(); for (let t = 0; t <= Q.DURACION; t += 1 / 30) formas.add(P.forma(caso(v, t)));
  assert.ok(formas.size <= 6, `${formas.size} formas`);
});

test('la balanza bajo la caja marca lo mismo al empezar y al terminar (caja cerrada)', () => {
  // 6 H₂ y 2 O₂: 6 · 2 + 2 · 32 = 76 u, hecho a mano.
  for (const t of [0, 2.5, Q.DURACION]) assert.match(P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, t)), />Balanza: 76 u</);
  // 3 H₂ y 2 N₂: 3 · 2 + 2 · 28 = 62 u.
  assert.match(P.alt(caso({ r: 'nh3', h: 3, x: 2 }, Q.DURACION)), /marca 62 u todo el tiempo/);
  assert.equal((P.dibujar(caso({ r: 'h2o', h: 6, x: 2 }, 0)).match(/class="kit-balanza"/g) || []).length, 1);
});


test('segunda vuelta: con dos productos y con átomos sueltos, un círculo por átomo y los colores de sus elementos', () => {
  // CH₄ + 2 O₂ → CO₂ + 2 H₂O con 2 CH₄ y 4 O₂, al final: 2 CO₂ y 4 H₂O → 2 C, 8 O y 8 H (contados a mano).
  const s = P.dibujar(caso({ r: 'ch4', h: 2, x: 4 }, Q.DURACION));
  assert.equal((s.match(/kit-el-C"/g) || []).length, 2); assert.equal((s.match(/kit-el-O"/g) || []).length, 8); assert.equal((s.match(/kit-el-H"/g) || []).length, 8);
  assert.match(s, />2 CO₂</); assert.match(s, />4 H₂O</);
  // 2 Al + 3 Cl₂ → 2 AlCl₃ con 3 Al y 3 Cl₂, al final: 2 AlCl₃ y 1 Al que sobra → 3 Al y 6 Cl.
  const a = P.dibujar(caso({ r: 'alcl3', h: 3, x: 3 }, Q.DURACION));
  assert.equal((a.match(/kit-el-Al"/g) || []).length, 3); assert.equal((a.match(/kit-el-Cl"/g) || []).length, 6);
  assert.match(a, />1 Al sobra</);
  assert.match(P.alt(caso({ r: 'alcl3', h: 3, x: 3 }, 0)), /3 átomos de Al y 3 moléculas de Cl₂/);
  assert.deepEqual(caso({ r: 'ch4', h: 2, x: 4 }, 0).especies, ['CH4', 'O2', 'CO2', 'H2O']);
});

// Tercera vuelta (vida y atmósfera, 17 dic): la parte viva con three.js de verdad y un lienzo de mentira.
test('vida: el producto destella al quedar entero, el reactivo que se gasta se apaga; en ahorro, nada de eso', () => {
  const fs = require('fs'), vm = require('vm'), path = require('path');
  const T = vm.runInNewContext(`${fs.readFileSync(path.join(__dirname, '../../../app/vendor/three/three-mesa.min.js'), 'utf8')};THREE`, {});
  const lienzo = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : (k.startsWith('create') ? () => ({ addColorStop() {} }) : () => {})), set: (o, k, v) => { o[k] = v; return true; } }) });
  global.document = { createElement: lienzo };
  try {
    const rotulos = [];
    const hDe = ahorro => ({ SEG: 8, ahorro, material: (c, o) => new T.MeshPhongMaterial(Object.assign({ color: new T.Color(c) }, o || {})),
      etiqueta: (p, t, o) => { const el = { t, o }; rotulos.push(el); return el; }, moverEtiqueta: (el, p, t) => { if (t !== undefined) el.t = t; },
      oscuro: () => false, varCss: (n, x) => x });
    const v = { r: 'h2o', h: 2, x: 1 }, D = Q.dur(1);
    const armar = (d, h) => { const g = new T.Group(); P.spec.construir(T, g, d, {}, h); return g; };
    const atomosO = g => g.children[0].userData.atomos.O;
    const escalaDe = (im, i) => { const m = new T.Matrix4(), s = new T.Vector3(); im.getMatrixAt(i, m); m.decompose(new T.Vector3(), new T.Quaternion(), s); return s.x; };
    const colorDe = (im, i) => { const c = new T.Color(); im.getColorAt(i, c); return c; };
    // Un instante con destello (el producto recién entero) frente al mismo producto ya quieto.
    let tLate = null;
    for (let t = Q.T0; t < Q.T0 + D; t += 0.01) if (caso(v, t).moleculas.some(m => m.destello > 0.9)) { tLate = t; break; }
    assert.ok(tLate !== null);
    const h = hDe(false), g = armar(caso(v, Q.DURACION), h), O = atomosO(g);
    const quieto = escalaDe(O, 0), cQuieto = colorDe(O, 0).getHSL({}).l;
    assert.ok(P.spec.mover(T, g, caso(v, tLate), {}, h));
    assert.ok(escalaDe(O, 0) > quieto * 1.2, 'el producto crece al destellar');
    assert.ok(colorDe(O, 0).getHSL({}).l > cQuieto + 0.1, 'y se aclara');
    P.spec.mover(T, g, caso(v, Q.DURACION), {}, h);
    assert.ok(Math.abs(escalaDe(O, 0) - quieto) < 1e-6, 'y vuelve a su tamaño');
    // El O₂ a medio gastar (escala 0,5) se apaga hacia el fondo; al empezar, tiene su color de elemento.
    const tGasta = Q.T0 + 0.5 * D, d0 = caso(v, 0), g2 = armar(d0, h), O2 = atomosO(g2);
    const cElemento = colorDe(O2, 0).getHex();
    P.spec.mover(T, g2, caso(v, tGasta), {}, h);
    const i = g2.children[0].userData.ids.O.findIndex(id => id[0] === 'x');
    assert.notEqual(colorDe(O2, i).getHex(), cElemento, 'el reactivo que se gasta se apaga');
    // En ahorro: ni destello ni desvanecido.
    const ha = hDe(true), ga = armar(caso(v, Q.DURACION), ha), Oa = atomosO(ga), qa = escalaDe(Oa, 0);
    P.spec.mover(T, ga, caso(v, tLate), {}, ha);
    assert.ok(Math.abs(escalaDe(Oa, 0) - qa) < 1e-6);
    P.spec.mover(T, ga, caso(v, tGasta), {}, ha);
    const ia = ga.children[0].userData.ids.O.findIndex(id => id[0] === 'x');
    assert.equal(colorDe(Oa, ia).getHex(), cElemento);
    // Los rótulos van con el color de la cantidad de partículas (c-f), como la lectura, y su número cambia en mover.
    // La balanza sigue en tinta: es la lectura del aparato, no una cantidad de partículas.
    const deSustancia = rotulos.filter(r => !r.t.startsWith('Balanza'));
    assert.ok(deSustancia.length && deSustancia.every(r => r.o && r.o.color === 'c-f'));
    assert.ok(rotulos.filter(r => r.t.startsWith('Balanza')).every(r => !r.o));
    // Presupuesto: a lo sumo 60 mallas.
    let mallas = 0; g.traverse(o => { if (o.isMesh || o.isLine) mallas++; });
    assert.ok(mallas <= 60, `${mallas} mallas`);
  } finally { delete global.document; }
});

test('los rótulos no se enciman vistos desde la vista de partida (revisión del 22 dic)', () => {
  const ancho = t => 0.3 + 0.22 * t.length;
  for (const r of Q.ECUACIONES) for (const [h, x] of [[6, 2], [1, 2], [9, 2], [6, 1], [6, 9], [4, 4], [3, 9]]) for (let t = 0; t <= 12; t += 0.5) {
    const d = caso({ r, h, x }, t), ls = P.lugaresRotulos(d);
    assert.equal(ls.length, d.rotulos.length);
    const v = ls.map(l => P.girar(l.pos, 28, 18));
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
      const junto = Math.abs(v[i][0] - v[j][0]) < (ancho(ls[i].texto) + ancho(ls[j].texto)) / 2;
      assert.ok(!junto || Math.abs(v[i][1] - v[j][1]) >= 0.5, `${r} ${h} ${x} t = ${t}: «${ls[i].texto}» y «${ls[j].texto}»`);
    }
    // Ninguno baja de su molécula ni se aleja más de lo que mide la caja.
    for (const l of ls) { const m = d.moleculas.find(y => y.id === d.rotulos.find(q => (q.clave || q.texto) === l.clave).de); assert.ok(l.pos[1] >= m.pos[1] + 0.66 - 1e-9 && l.pos[1] <= m.pos[1] + 0.66 + 2.4); }
  }
});

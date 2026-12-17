// Pruebas de nucleo/quimica3d.js (Mesa 1.0, «La caja donde reaccionan» de Estequiometría). Las cuentas se comprueban
// contra casos hechos a mano con las ecuaciones 2 H₂ + O₂ → 2 H₂O y 3 H₂ + N₂ → 2 NH₃ (no con el motor de balance),
// y en todo instante se conservan los átomos que cuenta la lectura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Q = require('./quimica3d.js');

// Hechos a mano: veces = el menor de h/coef(H₂) y x/coef(X), sin decimales; sobra lo que no entró en esas veces.
const CASOS = [
  { v: { r: 'h2o', h: 6, x: 2 }, veces: 2, lim: 'x', sobraH: 2, sobraX: 0, producto: 4 },
  { v: { r: 'h2o', h: 4, x: 3 }, veces: 2, lim: 'h', sobraH: 0, sobraX: 1, producto: 4 },
  { v: { r: 'h2o', h: 4, x: 2 }, veces: 2, lim: 'ambos', sobraH: 0, sobraX: 0, producto: 4 },
  { v: { r: 'h2o', h: 5, x: 4 }, veces: 2, lim: 'h', sobraH: 1, sobraX: 2, producto: 4 },
  { v: { r: 'h2o', h: 9, x: 9 }, veces: 4, lim: 'h', sobraH: 1, sobraX: 5, producto: 8 },
  { v: { r: 'h2o', h: 1, x: 5 }, veces: 0, lim: 'h', sobraH: 1, sobraX: 5, producto: 0 },
  { v: { r: 'nh3', h: 5, x: 2 }, veces: 1, lim: 'h', sobraH: 2, sobraX: 1, producto: 2 },
  { v: { r: 'nh3', h: 9, x: 3 }, veces: 3, lim: 'ambos', sobraH: 0, sobraX: 0, producto: 6 },
  { v: { r: 'nh3', h: 9, x: 2 }, veces: 2, lim: 'x', sobraH: 3, sobraX: 0, producto: 4 },
  { v: { r: 'nh3', h: 2, x: 9 }, veces: 0, lim: 'h', sobraH: 2, sobraX: 9, producto: 0 },
  // Segunda vuelta (16 dic): CH₄ + 2 O₂ → CO₂ + 2 H₂O (producto: las 3 moléculas que salen por vez), 2 CO + O₂ → 2 CO₂,
  // H₂ + Cl₂ → 2 HCl y 2 Al + 3 Cl₂ → 2 AlCl₃.
  { v: { r: 'ch4', h: 2, x: 5 }, veces: 2, lim: 'h', sobraH: 0, sobraX: 1, producto: 6, productos: [2, 4] },
  { v: { r: 'ch4', h: 5, x: 3 }, veces: 1, lim: 'x', sobraH: 4, sobraX: 1, producto: 3, productos: [1, 2] },
  { v: { r: 'co', h: 6, x: 3 }, veces: 3, lim: 'ambos', sobraH: 0, sobraX: 0, producto: 6 },
  { v: { r: 'co', h: 3, x: 5 }, veces: 1, lim: 'h', sobraH: 1, sobraX: 4, producto: 2 },
  { v: { r: 'hcl', h: 4, x: 4 }, veces: 4, lim: 'ambos', sobraH: 0, sobraX: 0, producto: 8 },
  { v: { r: 'hcl', h: 2, x: 7 }, veces: 2, lim: 'h', sobraH: 0, sobraX: 5, producto: 4 },
  { v: { r: 'alcl3', h: 4, x: 6 }, veces: 2, lim: 'ambos', sobraH: 0, sobraX: 0, producto: 4 },
  { v: { r: 'alcl3', h: 5, x: 4 }, veces: 1, lim: 'x', sobraH: 3, sobraX: 1, producto: 2 },
];
// Átomos por molécula, contados a mano.
const ATOMOS = { H2: { H: 2 }, O2: { O: 2 }, N2: { N: 2 }, H2O: { H: 2, O: 1 }, NH3: { N: 1, H: 3 }, CH4: { C: 1, H: 4 }, CO: { C: 1, O: 1 },
  CO2: { C: 1, O: 2 }, Cl2: { Cl: 2 }, HCl: { H: 1, Cl: 1 }, Al: { Al: 1 }, AlCl3: { Al: 1, Cl: 3 } };

test('la ecuación y sus coeficientes salen del motor de balance', () => {
  assert.equal(Q.receta('h2o').ec, '2 H₂ + O₂ → 2 H₂O');
  assert.equal(Q.receta('nh3').ec, '3 H₂ + N₂ → 2 NH₃');
  assert.equal(Q.receta('ch4').ec, 'CH₄ + 2 O₂ → CO₂ + 2 H₂O');
  assert.equal(Q.receta('co').ec, '2 CO + O₂ → 2 CO₂');
  assert.equal(Q.receta('hcl').ec, 'H₂ + Cl₂ → 2 HCl');
  assert.equal(Q.receta('alcl3').ec, '2 Al + 3 Cl₂ → 2 AlCl₃');
  for (const r of Q.ECUACIONES) for (const q of [Q.receta(r).h, Q.receta(r).x, ...Q.receta(r).ps]) assert.deepEqual(q.atomos, ATOMOS[q.f]);
});

test('veces, limitante, sobrantes y producto final: casos hechos a mano', () => {
  for (const c of CASOS) {
    const R = Q.reactor(Object.assign({ t: Q.DURACION }, c.v));
    for (const k of ['veces', 'lim', 'sobraH', 'sobraX', 'producto']) assert.equal(R[k], c[k], `${JSON.stringify(c.v)} ${k}`);
    if (c.productos) assert.deepEqual(R.productos.map(q => q.n), c.productos);
    assert.equal(R.fin, true);
    assert.equal(R.formado, c.producto); assert.equal(R.quedanH, c.sobraH); assert.equal(R.quedanX, c.sobraX);
  }
});

test('en todo instante se conservan los átomos de lo que cuenta la lectura, y nada retrocede', () => {
  for (const c of CASOS) {
    let antes = null;
    for (let t = 0; t <= Q.DURACION + 1e-9; t += 0.05) {
      const R = Q.reactor(Object.assign({ t }, c.v)), rc = R.receta, cuenta = {};
      const suma = (f, n) => { for (const [e, k] of Object.entries(ATOMOS[f])) cuenta[e] = (cuenta[e] || 0) + k * n; };
      suma(rc.h.f, R.quedanH); suma(rc.x.f, R.quedanX); for (const q of R.formados) suma(q.f, q.n);
      assert.equal(R.formados.reduce((a, q) => a + q.n, 0), R.formado);
      const inicial = {}; for (const [e, k] of Object.entries(ATOMOS[rc.h.f])) inicial[e] = (inicial[e] || 0) + k * c.v.h;
      for (const [e, k] of Object.entries(ATOMOS[rc.x.f])) inicial[e] = (inicial[e] || 0) + k * c.v.x;
      assert.deepEqual(cuenta, inicial, `${JSON.stringify(c.v)} t = ${t}`);
      if (antes) { assert.ok(R.formado >= antes.formado); assert.ok(R.quedanH <= antes.quedanH); }
      antes = R;
    }
  }
});

test('las moléculas enteras a la vista son las que cuenta la lectura (fuera del instante en que se rearman)', () => {
  for (const c of CASOS) for (const t of [0, 0.5, Q.DURACION]) {
    const R = Q.reactor(Object.assign({ t }, c.v)), ms = R.datos.moleculas;
    const de = f => ms.filter(m => m.f === f && m.escala === 1).length;
    assert.equal(de(R.receta.h.f), R.quedanH); assert.equal(de(R.receta.x.f), R.quedanX);
    for (const q of R.formados) assert.equal(de(q.f), q.n, `${JSON.stringify(c.v)} ${q.f}`);
  }
  // Al principio no hay producto; al final, lo que sobra queda resaltado y nada más.
  const R0 = Q.reactor({ r: 'h2o', h: 6, x: 2, t: 0 });
  assert.equal(R0.formado, 0); assert.ok(R0.datos.moleculas.every(m => m.estado === 'reactivo'));
  const R1 = Q.reactor({ r: 'h2o', h: 6, x: 2, t: Q.DURACION });
  assert.deepEqual(R1.datos.moleculas.filter(m => m.estado === 'sobra').map(m => m.f), ['H2', 'H2']);
  assert.ok(R1.datos.rotulos.some(x => x.texto === '2 H₂ sobran'));
  assert.ok(!R1.datos.rotulos.some(x => x.texto.startsWith('O₂')), 'el O₂ se acabó: sin rótulo');
});

test('un paquete a la vez: sus reactivos llegan juntos al punto de encuentro antes de rearmarse', () => {
  const v = { r: 'nh3', h: 6, x: 2 }, D = Q.dur(2);
  const R = Q.reactor(Object.assign({ t: Q.T0 + 0.45 * D }, v));
  const juntos = R.datos.moleculas.filter(m => m.estado === 'reacciona');
  assert.equal(juntos.length, 4, '3 H₂ y 1 N₂');
  const c = [0, 1, 2].map(i => juntos.reduce((s, m) => s + m.pos[i], 0) / juntos.length);
  for (const m of juntos) assert.ok(Math.hypot(...m.pos.map((z, i) => z - c[i])) < 0.25, 'todas en el mismo punto (con su temblor)');
  // A mitad del paquete cuenta como hecho; antes, no.
  assert.equal(Q.reactor(Object.assign({ t: Q.T0 + 0.49 * D }, v)).hechos, 0);
  assert.equal(Q.reactor(Object.assign({ t: Q.T0 + 0.51 * D }, v)).hechos, 1);
  assert.equal(Q.reactor(Object.assign({ t: Q.T0 + 1.51 * D }, v)).hechos, 2);
  // El último paquete termina antes del final del reloj: se alcanza a ver qué sobra.
  for (let veces = 1; veces <= 6; veces++) assert.ok(Q.T0 + veces * Q.dur(veces) <= Q.DURACION - 2);
});

test('todas las moléculas quedan dentro de la caja en todo instante (toda la grilla de la mesa)', () => {
  const vs = [];
  for (const r of Q.ECUACIONES) for (let h = 1; h <= 9; h++) for (let x = 1; x <= 9; x++) vs.push({ r, h, x });
  for (const v of vs) for (let t = 0; t <= Q.DURACION; t += 0.25) {
    for (const m of Q.reactor(Object.assign({ t }, v)).datos.moleculas) {
      const r = Math.max(...Q.FORMAS[m.f].map(([e, p]) => Math.hypot(...p) + Q.RADIO[e]));
      for (const z of m.pos) assert.ok(Math.abs(z) + r <= Q.LADO, `${m.id} en ${m.pos}`);
    }
  }
});

test('la forma de cada molécula tiene los átomos de su fórmula', () => {
  for (const [f, at] of Object.entries(ATOMOS)) {
    const cuenta = {}; for (const [e] of Q.FORMAS[f]) cuenta[e] = (cuenta[e] || 0) + 1;
    assert.deepEqual(cuenta, at, f);
  }
});

test('la balanza marca lo mismo en todo instante: la masa de lo que entró (caja cerrada)', () => {
  // Masas molares a mano: H₂ 2, O₂ 32, N₂ 28 (H 1, O 16, N 14).
  // Masas molares a mano: H₂ 2, O₂ 32, N₂ 28, CH₄ 16, CO 28, Cl₂ 71, Al 27.
  const M = { h2o: [2, 32], nh3: [2, 28], ch4: [16, 32], co: [28, 32], hcl: [2, 71], alcl3: [27, 71] };
  for (const c of CASOS) {
    const m0 = c.v.h * M[c.v.r][0] + c.v.x * M[c.v.r][1];
    for (let t = 0; t <= Q.DURACION + 1e-9; t += 0.1) {
      const R = Q.reactor(Object.assign({ t }, c.v));
      assert.equal(R.masa, m0, `${JSON.stringify(c.v)} t = ${t}`);
      assert.equal(R.datos.masa, `${String(m0).replace('.', ',')} u`);
    }
  }
});

test('cada ecuación saca por paquete a lo sumo tantas moléculas como gasta (los productos van a lugares que dejan los reactivos)', () => {
  for (const r of Q.ECUACIONES) { const R = Q.receta(r); assert.ok(R.pc <= R.h.c + R.x.c, r); }
  // Con dos productos, cada molécula de producto es de su fórmula y en su número: 1 CO₂ y 2 H₂O por vez.
  const R = Q.reactor({ r: 'ch4', h: 2, x: 4, t: Q.DURACION });
  assert.equal(R.datos.moleculas.filter(m => m.f === 'CO2').length, 2);
  assert.equal(R.datos.moleculas.filter(m => m.f === 'H2O').length, 4);
  assert.deepEqual(R.datos.rotulos.map(x => x.texto).sort(), ['2 CO₂', '4 H₂O']);
});


test('cada rótulo dice cuántas moléculas enteras hay de su sustancia: el mismo número que la lectura', () => {
  for (const r of Q.ECUACIONES) for (const [h, x] of [[6, 2], [3, 5], [4, 4]]) for (let t = 0; t <= Q.DURACION; t += 0.5) {
    const R = Q.reactor({ r, h, x, t }), d = R.datos, en = d.moleculas.filter(m => m.escala >= 1);
    for (const ro of d.rotulos) {
      const n = +ro.texto.split(' ')[0];
      const cuenta = ro.clave === 'h' ? en.filter(m => m.id[0] === 'h').length : ro.clave === 'x' ? en.filter(m => m.id[0] === 'x').length
        : en.filter(m => m.id[0] === 'p' && m.f === ro.clave).length;
      assert.equal(n, cuenta, `${r} ${h} ${x} t=${t} ${ro.texto}`);
      assert.ok(n > 0);
    }
    // Una clave por sustancia: la pieza reubica el rótulo sin rearmar la escena.
    assert.equal(new Set(d.rotulos.map(ro => ro.clave)).size, d.rotulos.length);
  }
});

test('destello: cada producto late una sola vez, al quedar entero, y solo los productos', () => {
  const v = { r: 'h2o', h: 4, x: 2 }, vistos = {};
  for (let t = 0; t <= Q.DURACION; t += 0.02) {
    for (const m of Q.reactor(Object.assign({ t }, v)).datos.moleculas) {
      if (m.id[0] !== 'p') { assert.ok(!m.destello, m.id); continue; }
      assert.ok(m.destello >= 0 && m.destello <= 1);
      if (m.destello > 0) { assert.equal(m.escala, 1); (vistos[m.id] = vistos[m.id] || []).push(t); }
    }
  }
  assert.equal(Object.keys(vistos).length, 4);
  for (const ts of Object.values(vistos)) assert.ok(ts[ts.length - 1] - ts[0] < 0.31, 'un solo latido corto');
});

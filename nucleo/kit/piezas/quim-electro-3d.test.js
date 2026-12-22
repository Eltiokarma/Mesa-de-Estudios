// Pruebas de la pieza «quim-electro-3d» (mesas «Pilas en el banco» y «Cubas en el banco»): lo que dibuja sale de nucleo/electro3d.js;
// los electrones van por el cable del ánodo al cátodo y corren más con más corriente; las placas engordan o adelgazan con
// el metal que ganan o pierden; el gas de cada tubo sigue a sus litros (H₂ el doble que O₂); los objetos no usan
// colores de variable; girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-electro-3d.js');
const E3 = require('../../electro3d.js');
const E = require('../../elementos.js');

const datos = (caso, I, min, extra) => Object.assign({}, E3.escena({ caso, I, min }), { rotulos: { e: 'e⁻', an: 'an', ca: 'ca' } }, extra || {});
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['quim-electro-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
});

test('el cable va del ánodo al cátodo y los electrones caminan por él', () => {
  for (const c of E3.CASOS) {
    const d = datos(c.id, 5, 10), a = P.armado(d), cam = P.camino(a.cable);
    assert.ok(cam.total > 2, c.id);
    // El camino pasa por cada punto de control (Catmull-Rom interpola).
    for (const p of a.cable) assert.ok(cam.pts.some(q => dist(p, q) < 1e-9), `${c.id}: ${p}`);
    // El primer punto es el del ánodo: en la pila, sobre su placa; en las cubas, del lado derecho.
    const x0 = a.cable[0][0], x1 = a.cable[a.cable.length - 1][0];
    if (c.tipo === 'pila') { assert.ok(Math.abs(x0 - a.placas.an.x) < 1e-9); assert.ok(Math.abs(x1 - a.placas.ca.x) < 1e-9); }
    else assert.ok(x0 > x1, c.id);
    const es = P.particulas(d, a).filter(q => q.tipo === 'e');
    assert.equal(es.length, P.NE);
    for (const q of es) assert.ok(cam.pts.some((r, i) => i > 0 && dist(q.p, r) <= dist(cam.pts[i - 1], r) + 1e-6), c.id);
  }
});

test('más corriente, electrones más rápidos (la fase avanza con I · t)', () => {
  const e = (I, min) => P.particulas(datos('daniell', I, min)).filter(q => q.tipo === 'e')[0].p;
  // Con 1 A, un minuto apenas los mueve; con 10 A, el mismo minuto los mueve diez veces más.
  const a = P.armado(datos('daniell', 1, 0)), cam = P.camino(a.cable);
  const arco = p => { let best = 0, bd = 1e9; cam.pts.forEach((q, i) => { const dd = dist(p, q); if (dd < bd) { bd = dd; best = cam.largo[i]; } }); return best; };
  const d1 = arco(e(1, 1)) - arco(e(1, 0)), d10 = arco(e(10, 1)) - arco(e(10, 0));
  assert.ok(d10 > 5 * d1 && d1 > 0, `${d1} ${d10}`);
});

test('las placas engordan o adelgazan con el metal que ganan o pierden', () => {
  const d0 = datos('zn-ag', 10, 0), d = datos('zn-ag', 10, 60), a = P.armado(d);
  assert.equal(P.grosor(a.placas.an, d0.anodo.cm3), a.placas.an.g0);
  assert.ok(P.grosor(a.placas.an, d.anodo.cm3) < a.placas.an.g0);
  assert.ok(P.grosor(a.placas.ca, d.catodo.cm3) > a.placas.ca.g0);
  assert.ok(Math.abs(P.grosor(a.placas.ca, d.catodo.cm3) - a.placas.ca.g0 - P.KG * d.catodo.g / 10.5) < 1e-12);
  // El ancho de la parte mojada cambia lo mismo que el grosor: el depósito cubre todas las caras.
  assert.ok(Math.abs(P.anchoPlaca(a.placas.ca, d.catodo.cm3) - a.placas.ca.ancho - P.KG * d.catodo.g / 10.5) < 1e-12);
  assert.ok(P.anchoPlaca(a.placas.an, d.anodo.cm3) < a.placas.an.ancho);
  // El cobreado: la llave se pone cobriza y la barra de cobre se adelgaza.
  const c = datos('cobreado', 8, 20), ac = P.armado(c);
  assert.equal(P.capa(datos('cobreado', 8, 0).catodo.g), 0); assert.equal(P.capa(c.catodo.g), 1);
  assert.ok(P.radioBarra(ac.barra, c.anodo.cm3) < ac.barra.r0);
  // La refinación deja más lodo con más cobre disuelto.
  assert.ok(P.granosLodo(datos('refinacion', 10, 60).anodo.g) > P.granosLodo(datos('refinacion', 2, 10).anodo.g));
});

test('el gas de cada tubo sigue a sus litros: H₂ el doble que O₂', () => {
  const d = datos('agua', 6, 30);
  const hc = P.altoGas(d.catodo.L, P.KL, 1.5), ha = P.altoGas(d.anodo.L, P.KL, 1.5);
  assert.ok(Math.abs(hc / ha - 2) < 1e-9);
  // Las burbujas: el doble del lado del hidrógeno, y ninguna con la corriente sin correr.
  const ps = P.particulas(d), a = P.armado(d);
  const lado = x => (Math.abs(x - a.tubos.ca.x) < Math.abs(x - a.tubos.an.x) ? 'ca' : 'an');
  const b = ps.filter(q => q.tipo === 'burbuja');
  assert.equal(b.filter(q => lado(q.p[0]) === 'ca').length, 2 * b.filter(q => lado(q.p[0]) === 'an').length);
  assert.equal(P.particulas(datos('agua', 6, 0)).filter(q => q.tipo === 'burbuja').length, 0);
  // El sodio se junta en un pozo que crece.
  assert.equal(P.radioSodio(datos('nacl', 5, 0).catodo.cm3), 0);
  assert.ok(P.radioSodio(datos('nacl', 5, 40).catodo.cm3) > P.radioSodio(datos('nacl', 5, 10).catodo.cm3));
});

test('en la pila, los cationes del puente van hacia el vaso del cátodo y los aniones hacia el del ánodo', () => {
  for (const id of ['daniell', 'mg-cu', 'zn-ag']) {
    const a = P.armado(datos(id, 5, 0)), sc = Math.sign(a.placas.ca.x);
    // Las partículas del puente están en z = −0,3; la primera es un catión y la segunda, un anión.
    const puente = min => P.particulas(datos(id, 5, min), a).filter(q => Math.abs(q.p[2] + 0.3) < 1e-6);
    const [c0, a0] = puente(8), [c1, a1] = puente(9);           // arriba del puente, donde corren en x
    assert.equal(c0.tipo, 'cation'); assert.equal(a0.tipo, 'anion');
    assert.ok(sc * (c1.p[0] - c0.p[0]) > 0, `${id}: el catión va hacia el cátodo`);
    assert.ok(sc * (a1.p[0] - a0.p[0]) < 0, `${id}: el anión va hacia el ánodo`);
  }
});

test('el anillo sale al pasar cada 0,05 mol de electrones', () => {
  assert.equal(P.anillo(datos('agua', 5, 10)), null);           // aún no llega al primer hito
  const d = datos('agua', 5, 17);                                // 0,0528 mol: justo pasó el primero
  assert.equal(d.hito, 1); assert.ok(P.anillo(d) && P.anillo(d).f < 1);
});

test('el respaldo plano: SVG sin huecos, con los rótulos y sus colores', () => {
  for (const c of E3.CASOS) for (const t of [0, 25, 60]) {
    const d = datos(c.id, 7, t, { rotulos: c.tipo === 'pila' ? { fem: 'E°celda = 1 V', an: 'Ánodo: −1 g', ca: 'Cátodo: +1 g' } : { Q: 'Q = 1 C', an: 'x', ca: 'Llave: +1 g' } }), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/, `${c.id} ${t}`);
    assert.match(s, c.tipo === 'pila' ? /var\(--c-f/ : /var\(--c-h/);
    assert.match(s, /var\(--c-i/);
    assert.equal(s, P.dibujar(d));
  }
});

test('girar no cambia la figura; la forma depende solo del caso', () => {
  const a = P.particulas(datos('refinacion', 6, 20)), b = P.particulas(datos('refinacion', 6, 20, { vista: { giro: 120, inclinacion: -40 } }));
  assert.deepEqual(a, b);
  assert.equal(P.forma(datos('agua', 2, 1)), P.forma(datos('agua', 9, 50)));
  assert.notEqual(P.forma(datos('agua', 2, 1)), P.forma(datos('nacl', 2, 1)));
});

test('los objetos llevan colores reales, lejos de los colores de las variables (claro y oscuro)', () => {
  const VAR = ['#a95300', '#07746e', '#c02a5c', '#3d6b0c', '#6b3dbd'];
  const VARo = ['#f0a04a', '#3dcdc3', '#f17384', '#a3d65e', '#ab8cf2'];
  for (const [k, c] of Object.entries(P.OBJ)) {
    for (const v of VAR) assert.ok(E.deltaE00(c, v) > 12, `${k} ${c} se parece a ${v}`);
    for (const v of VARo) assert.ok(E.deltaE00(c, v) > 12, `${k} ${c} se parece a ${v} (tema oscuro)`);
  }
});

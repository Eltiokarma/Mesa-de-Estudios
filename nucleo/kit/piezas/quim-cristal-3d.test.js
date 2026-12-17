// Pruebas de la pieza «quim-cristal-3d» (Mesa 4, 17 dic 2026): el respaldo plano y el alt muestran lo que calcula
// nucleo/cristal3d.js (lo contado hasta t, los vecinos, las fracciones); girar no cambia la figura; los colores de los
// objetos y de los elementos se separan del turquesa (partículas por celda) y del violeta (vecinos).
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-cristal-3d.js');
const X = require('../../cristal3d.js');
const E = require('../../elementos.js');
const U = require('../../../contenido/teoria/quimica/liquidos-y-solidos.js');

const mesa = U.laboratorio.find(m => m.id === 'cristal-real');
const datos = (cristal, vista, t, giro = 0) => mesa.dibujo({ cristal, vista, t, giro }).datos;

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['quim-cristal-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.SPEC.ambiente, 'mesa');
});

test('la mesa va primera, con cinco cristales y de 3 a 6 retos', () => {
  assert.equal(U.laboratorio[0].id, 'cristal-real');
  assert.ok(U.laboratorio.length <= 5);
  assert.deepEqual(mesa.controles[0].opciones.map(o => o.valor), X.ORDEN);
  assert.ok(mesa.invitaciones.length >= 3 && mesa.invitaciones.length <= 6);
  assert.ok(mesa.controles.find(c => c.id === 't').auto, 'el recorrido avanza solo');
});

test('el respaldo de la celda: una esfera por sitio; al final, todas contadas, y la cuenta es la del motor', () => {
  for (const k of X.ORDEN) {
    const c = X.cristal(k), s = P.dibujar(datos(k, 'celda', 100));
    assert.doesNotMatch(s, /NaN|undefined|null/);
    assert.equal((s.match(/<circle /g) || []).length, c.sitios.length, k);
    assert.equal((s.match(/class="kit-contado"/g) || []).length, c.sitios.length, k);
    assert.ok(s.includes(`= ${Kit.formatear(c.particulasPorCelda, 2)}<`), `${k}: la cuenta`);
  }
  const sal = P.dibujar(datos('nacl', 'celda', 100));
  for (const r of ['⅛', '¼', '½', '>1<']) assert.ok(sal.includes(r.startsWith('>') ? r : `>${r}<`), r);
  // A mitad del conteo, parte contada y parte por contar.
  const mitad = P.dibujar(datos('cu', 'celda', 50));
  const n = (mitad.match(/class="kit-contado"/g) || []).length;
  assert.equal(n, X.conteo('cu', 'celda', 50).contados);
  assert.ok(n > 0 && n < 14);
});

test('el respaldo de los vecinos: el número de coordinación del motor, con uniones violetas', () => {
  for (const k of X.ORDEN) {
    const c = X.cristal(k), s = P.dibujar(datos(k, 'vecinos', 100));
    assert.equal((s.match(/class="kit-vecino"/g) || []).length, c.coordinacion, k);
    assert.equal((s.match(/stroke="var\(--c-f[^"]*" stroke-width="3"/g) || []).length, c.coordinacion, k);
    assert.equal((s.match(/class="kit-centro"/g) || []).length, 1);
    assert.match(P.alt(datos(k, 'vecinos', 100)), new RegExp(`van ${c.coordinacion} de ${c.coordinacion}`));
  }
});

test('lectura: lo contado mientras corre y la cuenta completa con la densidad al final', () => {
  const txt = v => mesa.lectura(v).map(x => (typeof x === 'string' ? x : x.t)).join('');
  assert.equal(txt({ cristal: 'fe', vista: 'celda', t: 100, giro: 0 }), 'Hierro: 2 átomos por celda · 7,87 g/cm³');
  assert.equal(txt({ cristal: 'hielo', vista: 'celda', t: 100, giro: 0 }), 'Hielo: 8 moléculas por celda · 0,93 g/cm³ · flota');
  assert.equal(txt({ cristal: 'nacl', vista: 'celda', t: 100, giro: 0 }), 'Sal: 4 Na⁺ y 4 Cl⁻ por celda · 2,16 g/cm³');
  assert.equal(txt({ cristal: 'cu', vista: 'vecinos', t: 100, giro: 0 }), 'Cobre: 12 vecinos por átomo · 8,94 g/cm³');
  assert.match(txt({ cristal: 'cu', vista: 'celda', t: 50, giro: 0 }), /^Cobre, van: [\d,]+ átomos?$/);
  for (const v of [{ cristal: 'nacl', vista: 'celda', t: 100 }, { cristal: 'hielo', vista: 'vecinos', t: 100 }]) assert.ok(txt(v).split(/\s+/).length <= 12);
});

test('girar no cambia la figura: la forma no depende del giro ni de t', () => {
  const a = datos('diamante', 'celda', 40, 0), b = datos('diamante', 'celda', 90, 200);
  assert.equal(P.forma(a), P.forma(b));
  assert.notEqual(P.forma(a), P.forma(datos('diamante', 'vecinos', 40)));
  assert.notEqual(P.forma(a), P.forma(datos('hielo', 'celda', 40)));
  const g = P.plano(datos('cu', 'celda', 100, 0)), h = P.plano(datos('cu', 'celda', 100, 90));
  const largo = pl => pl.aristas.reduce((s, [p, q]) => s + Math.hypot(p[0] - q[0], p[1] - q[1]), 0);
  assert.ok(largo(g) > 0 && largo(h) > 0);
  assert.equal(g.esferas.length, h.esferas.length);
});

test('colores: objetos y elementos a ΔE00 ≥ 20 del turquesa (c-i) y del violeta (c-f), en claro y en oscuro', () => {
  const ci = ['#07746e', '#3dcdc3'], cf = ['#6b3dbd', '#ab8cf2'];
  const lejos = (par, v) => Math.min(E.deltaE00(par[0], v[0]), E.deltaE00(par[1], v[1]));
  for (const [n, par] of Object.entries(P.OBJETO)) for (const v of [ci, cf]) assert.ok(lejos(par, v) >= 20, `${n}: ${lejos(par, v)}`);
  for (const k of X.ORDEN) for (const [e, c] of Object.entries(datos(k, 'celda', 0).colores)) {
    for (const v of [ci, cf]) assert.ok(lejos([c.claro, c.oscuro], v) >= 20, `${k} ${e}`);
  }
  const sal = datos('nacl', 'celda', 0).colores;
  assert.ok(lejos([sal.Na.claro, sal.Na.oscuro], [sal.Cl.claro, sal.Cl.oscuro]) >= 20, 'Na⁺ y Cl⁻ se distinguen');
});

test('el hielo flota: el rótulo del objeto dice la parte hundida del motor', () => {
  const d = datos('hielo', 'celda', 0);
  assert.equal(d.hundido, X.cristal('hielo').hundido);
  assert.equal(d.rotuloObjeto, 'hielo: 93 % bajo el agua');
  assert.equal(datos('fe', 'celda', 0).hundido, 1);
});

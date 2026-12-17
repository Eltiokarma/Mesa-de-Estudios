// Pruebas de la pieza «fis-cargas-3d» (Mesa 4, 17 dic 2026): el respaldo plano y el alt muestran lo que calcula el
// motor (plantillas/electrostatica/motor.js), girar no cambia la figura, la animación no rearma la escena y el
// presupuesto de docs/3d.md (60 mallas, 20 000 triángulos) se cumple en toda la mesa «Cargas en el espacio».
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-cargas-3d.js');
const Kit = require('../kit.js');
const M = require('../../../plantillas/electrostatica/motor.js');
const def = require('../../../contenido/teoria/fisica/electrostatica.js');
const Teoria = require('../../teoria.js');

const mesa = def.laboratorio.find(m => m.id === 'cargas-espacio');
const CASOS = ['iguales', 'dipolo', 'triangulo', 'placas', 'pendulos'];

test('registrada, con ambiente de mesa, y la mesa 3D va primera en el laboratorio', () => {
  assert.equal(Kit.piezas['fis-cargas-3d'], P);
  assert.equal(P.spec.ambiente, 'mesa');
  assert.equal(def.laboratorio[0].id, 'cargas-espacio');
  assert.equal(mesa.pieza, 'fis-cargas-3d');
  assert.ok(def.requiere.indexOf('/plantillas/electrostatica/motor.js') < def.requiere.indexOf('/nucleo/kit/piezas/fis-cargas-3d.js'), 'el motor se carga antes que la pieza');
  assert.ok(mesa.controles.find(c => c.id === 't').auto, 't avanza solo');
  assert.ok(mesa.invitaciones.length >= 3 && mesa.invitaciones.length <= 6);
});

test('presupuesto: 60 mallas y 20 000 triángulos en toda la grilla; el SVG plano sale sin NaN', () => {
  for (const v of Teoria.grilla(mesa.controles)) {
    const d = mesa.dibujo(v).datos;
    assert.ok(P.mallas(d) <= 60, `${JSON.stringify(v)}: ${P.mallas(d)} mallas`);
    assert.ok(P.triangulos(d) + P.mallas(d) * 2 * 16 * 11 <= 20000, `${JSON.stringify(v)}: demasiados triángulos`);
  }
  for (const caso of CASOS) for (const t of [0, 2, 4]) {
    const svg = P.dibujar(mesa.dibujo({ caso, q: 8, r: 3, t }).datos);
    assert.ok(/^<svg/.test(svg) && !/NaN|undefined/.test(svg), caso);
  }
});

test('la animación no cambia la forma: mover basta en cada cuadro de t', () => {
  for (const caso of CASOS) for (const q of [2, 8]) for (const r of [3, 12]) {
    const f0 = P.forma(mesa.dibujo({ caso, q, r, t: 0 }).datos);
    for (let t = 0.1; t <= 4; t += 0.3) assert.equal(P.forma(mesa.dibujo({ caso, q, r, t: Math.round(t * 10) / 10 }).datos), f0, `${caso} ${q} ${r} ${t}`);
  }
});

test('girar no cambia la figura: la proyección conserva las distancias entre puntos', () => {
  const d = mesa.dibujo({ caso: 'triangulo', q: 4, r: 8, t: 1 }).datos;
  const pts = d.esferas.map(e => P.aTres(e.en));
  for (const [g, i] of [[0, 0], [40, 10], [-70, 35], [180, -20]]) {
    const q = pts.map(p => P.girar(p, g, i));
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
      const d0 = Math.hypot(...pts[a].map((x, k) => x - pts[b][k])), d1 = Math.hypot(...q[a].map((x, k) => x - q[b][k]));
      assert.ok(Math.abs(d0 - d1) < 1e-9);
    }
  }
});

test('lo que se dibuja y se lee es lo que da el motor (cálculo aparte con k = 9 × 10⁹)', () => {
  for (const q of [2, 4, 6, 8]) for (const r of [3, 6, 12]) {
    const k = 9e9, F = k * (q * 1e-9) ** 2 / (r / 100) ** 2 * 1e6;            // μN
    const igu = mesa.dibujo({ caso: 'iguales', q, r, t: 0 }).datos;
    assert.ok(igu.flechas[0].rotulo === `F = ${Kit.formatear(F, 1)} μN`, igu.flechas[0].rotulo);
    assert.ok(igu.alt.includes(`${Kit.formatear(F, 1)} μN`));
    // dos iguales: se repelen (la flecha de la izquierda apunta a la izquierda); opuestas: se atraen
    assert.ok(igu.flechas[0].a[0] < igu.flechas[0].de[0]);
    const dip = mesa.dibujo({ caso: 'dipolo', q, r, t: 0 }).datos;
    assert.ok(dip.flechas[0].a[0] > dip.flechas[0].de[0]);
    // triángulo (+q, −q, +q) equilátero: la neta sobre la de adelante vale lo mismo que cada parte y va paralela a la base
    const tri = mesa.dibujo({ caso: 'triangulo', q, r, t: 0 }).datos, neta = tri.flechas[2];
    assert.ok(neta.rotulo === `F neta = ${Kit.formatear(F, 1)} μN`, neta.rotulo);
    assert.ok(Math.abs(neta.a[1] - neta.de[1]) < 1e-9 && Math.abs(neta.a[2] - neta.de[2]) < 1e-9 && neta.a[0] > neta.de[0]);
    // placas: E = 600 V / d y F = q · E, la misma en todo t
    const pl = t => mesa.dibujo({ caso: 'placas', q, r, t }).datos;
    const Fp = q * 1e-9 * 600 / (r / 100) * 1e6;
    assert.equal(pl(0).flechas[0].rotulo, `F = ${Kit.formatear(Fp, 1)} μN`);
    assert.equal(pl(3).flechas[0].rotulo, pl(0).flechas[0].rotulo);
    assert.ok(pl(3).esferas[0].en[0] > pl(1).esferas[0].en[0], 'la gotita avanza hacia la placa negativa');
  }
});

test('la sonda va por su línea de campo y la flecha E es tangente a ella', () => {
  for (const caso of ['iguales', 'dipolo', 'triangulo']) for (const t of [0.5, 2, 3.5]) {
    const v = { caso, q: 4, r: 8, t }, d = mesa.dibujo(v).datos, fE = d.flechas[d.flechas.length - 1];
    assert.deepEqual(fE.de, d.sonda.en);
    const cs = d.esferas.map(e => ({ q: e.signo * 4e-3, x: e.en[0] / 100, y: e.en[1] / 100, z: e.en[2] / 100 }));
    const E = M.campo3d(cs, d.sonda.en.map(x => x / 100)), u = [fE.a[0] - fE.de[0], fE.a[1] - fE.de[1], fE.a[2] - fE.de[2]];
    const cos = (E.x * u[0] + E.y * u[1] + E.z * u[2]) / (E.modulo * Math.hypot(...u));
    assert.ok(cos > 0.9999, `${caso} ${t}: cos = ${cos}`);
  }
});

test('péndulos: se separan lo que dice el motor, y más con más carga', () => {
  let antes = 0;
  for (const q of [2, 4, 6, 8]) {
    const d = mesa.dibujo({ caso: 'pendulos', q, r: 8, t: 4 }).datos, r = d.esferas[1].en[0] - d.esferas[0].en[0];
    const ref = M.esferasColgadas(q * 1e-3, q * 1e-3, 5e-5, 5e-5, 0.1).r * 100;
    assert.ok(Math.abs(r - ref) < 1e-9 && r > antes, `${q}: ${r}`);
    // hilos de 10 cm
    for (const h of d.hilos) assert.ok(Math.abs(Math.hypot(...h.a.map((x, k) => x - h.de[k])) - 10) < 1e-9);
    antes = r;
  }
});

// Pruebas de la pieza «fis-tablero-3d» (Mesa 6, 17 dic 2026): el respaldo plano y el alt muestran lo que calcula el
// motor (nucleo/circuitos3d.js con plantillas/circuitos-cc/motor.js), girar no cambia la figura, la animación no rearma
// la escena y el presupuesto de docs/3d.md (60 mallas, 20 000 triángulos) se cumple en toda la mesa.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-tablero-3d.js');
const Kit = require('../kit.js');
const C = require('../../circuitos3d.js');
const def = require('../../../contenido/teoria/fisica/corriente-y-circuitos.js');
const Teoria = require('../../teoria.js');

const mesa = def.laboratorio.find(m => m.id === 'tablero-focos');
const CASOS = C.CASOS.map(c => c.valor);

test('registrada, con ambiente, y la mesa 3D va primera en el laboratorio con sus motores antes', () => {
  assert.equal(Kit.piezas['fis-tablero-3d'], P);
  assert.equal(P.spec.ambiente.suelo, false);
  assert.equal(def.laboratorio[0].id, 'tablero-focos');
  assert.equal(mesa.pieza, 'fis-tablero-3d');
  const i = r => def.requiere.indexOf(r);
  assert.ok(i('/plantillas/circuitos-cc/motor.js') >= 0 && i('/plantillas/circuitos-cc/motor.js') < i('/nucleo/circuitos3d.js') && i('/nucleo/circuitos3d.js') < i('/nucleo/kit/piezas/fis-tablero-3d.js'));
  assert.ok(mesa.controles.find(c => c.id === 't').auto, 't avanza solo');
  assert.ok(mesa.invitaciones.length >= 3 && mesa.invitaciones.length <= 6);
  assert.ok(def.laboratorio.some(m => m.id === 'focos-libres'), 'la mesa que ya estaba sigue con su id');
});

test('presupuesto: 60 mallas y 20 000 triángulos en toda la grilla; el SVG plano sale sin NaN', () => {
  for (const v of Teoria.grilla(mesa.controles)) {
    const d = mesa.dibujo(v).datos;
    assert.ok(P.mallas(d) <= 60, `${JSON.stringify(v)}: ${P.mallas(d)} mallas`);
    assert.ok(P.triangulos(d) <= 20000, `${JSON.stringify(v)}: ${P.triangulos(d)} triángulos`);
  }
  for (const caso of CASOS) for (const q of [0, 1, 2]) {
    const svg = P.dibujar(mesa.dibujo({ caso, p: 3, q, t: 4 }).datos);
    assert.ok(/^<svg/.test(svg) && !/NaN|undefined|Infinity/.test(svg), caso);
  }
});

test('la animación no cambia la forma: mover basta con cada t y al quemar un foco', () => {
  for (const caso of CASOS) for (let p = 1; p <= 4; p++) {
    const f0 = P.forma(mesa.dibujo({ caso, p, q: 0, t: 0 }).datos);
    for (const q of [0, 1, 2]) for (let t = 0; t <= C.T_VUELTA; t += 1.5) assert.equal(P.forma(mesa.dibujo({ caso, p, q, t }).datos), f0, `${caso} ${p} ${q} ${t}`);
  }
});

test('girar no cambia la figura: la proyección conserva las distancias entre puntos', () => {
  const d = mesa.dibujo({ caso: 'casa', p: 4, q: 0, t: 1 }).datos;
  const pts = d.focos.map(x => P.aTres([x.en[0], x.en[1], 0.6]));
  for (const [g, i] of [[0, 0], [40, 10], [-70, 35], [180, -20]]) {
    const q = pts.map(p => P.girar(p, g, i));
    for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
      const d0 = Math.hypot(...pts[a].map((x, k) => x - pts[b][k])), d1 = Math.hypot(...q[a].map((x, k) => x - q[b][k]));
      assert.ok(Math.abs(d0 - d1) < 1e-9);
    }
  }
});

test('lo que se dibuja y se lee es lo que da el motor', () => {
  for (const caso of CASOS) for (let p = 1; p <= 4; p++) for (const q of [0, 1, 2]) {
    const v = { caso, p, q, t: 0 }, d = mesa.dibujo(v).datos, r = C.resolver(v), svg = P.dibujar(d);
    const I = Kit.formatear(r.I, 2), V1 = Kit.formatear(r.voltimetro.V, 2);
    assert.equal(d.amperimetro.rotulo, `I = ${I} A`);
    assert.ok(svg.includes(`I = ${I} A`) && svg.includes(`V₁ = ${V1} V`), `${caso} ${p} ${q}: el plano lleva las lecturas`);
    for (const x of d.focos) if (!d.navidad || x.n === 1) assert.ok(svg.includes(`P${'₀₁₂₃₄₅₆'[x.n]} = ${Kit.formatear(x.P, 2)} W`), `${caso} ${p} ${q}: P del foco ${x.n}`);
    assert.ok(d.alt.includes(`${Kit.formatear(r.voltimetro.V, 2)} V en el foco 1`));
    // las agujas: de −50° (cero) a +50° (fondo de escala), según la lectura
    assert.ok(Math.abs(P.anguloAguja(d.amperimetro.fraccion) - (-50 + 100 * r.I / C.ESCALA_A)) < 1e-9);
    const lec = JSON.stringify(mesa.lectura(v));
    assert.ok(r.abierto ? lec.includes('circuito abierto') : lec.includes(`${I} A`), lec);
  }
});

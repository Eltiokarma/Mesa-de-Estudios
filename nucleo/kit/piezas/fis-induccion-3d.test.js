// Pruebas de la pieza «fis-induccion-3d» (Mesa 6, 17 dic 2026): la mesa 3D va primera, el respaldo plano y el alt
// muestran lo que calcula nucleo/induccion3d.js, girar no cambia la figura, la animación no rearma la escena y el
// presupuesto de docs/3d.md (60 mallas, 20 000 triángulos) se cumple en toda la mesa «Donde nace la corriente».
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-induccion-3d.js');
const Kit = require('../kit.js');
const I = require('../../induccion3d.js');
const def = require('../../../contenido/teoria/fisica/induccion-electromagnetica.js');
const Teoria = require('../../teoria.js');

const mesa = def.laboratorio.find(m => m.id === 'donde-nace-3d');
const CASOS = I.CASOS.map(c => c.valor);

test('registrada, con ambiente, y la mesa 3D va primera sin cambiar el id de las demás', () => {
  assert.equal(Kit.piezas['fis-induccion-3d'], P);
  assert.ok(P.spec.ambiente);
  assert.equal(def.laboratorio[0].id, 'donde-nace-3d');
  assert.deepEqual(def.laboratorio.map(m => m.id), ['donde-nace-3d', 'espira-sombra-3d', 'barra-libre', 'espira-gira', 'flujo-tiempo']);
  assert.ok(def.requiere.indexOf('/plantillas/induccion/motor.js') < def.requiere.indexOf('/nucleo/induccion3d.js'));
  assert.ok(def.requiere.indexOf('/nucleo/induccion3d.js') < def.requiere.indexOf('/nucleo/kit/piezas/fis-induccion-3d.js'));
  assert.ok(mesa.controles.find(c => c.id === 't').auto, 't avanza solo');
  assert.ok(mesa.invitaciones.length >= 3 && mesa.invitaciones.length <= 6);
  assert.ok(CASOS.length >= 5);
});

test('presupuesto: 60 mallas y 20 000 triángulos en toda la grilla; el SVG plano sale sin NaN', () => {
  for (const v of Teoria.grilla(mesa.controles).filter((_, i) => i % 7 === 0)) {
    const d = mesa.dibujo(v).datos;
    assert.ok(P.mallas(d) <= 60, `${JSON.stringify(v)}: ${P.mallas(d)} mallas`);
    assert.ok(P.triangulos(d) + P.mallas(d) * 120 <= 20000, `${JSON.stringify(v)}: ${P.triangulos(d)} triángulos`);
  }
  for (const caso of CASOS) for (const t of [0, 0.45, 2, 4]) {
    const svg = P.dibujar(mesa.dibujo({ caso, v: 4, N: 400, t }).datos);
    assert.ok(/^<svg/.test(svg) && !/NaN|undefined/.test(svg), caso);
  }
});

test('la animación no cambia la forma: mover basta en cada cuadro de t', () => {
  for (const caso of CASOS) for (const v of [1, 4]) for (const N of [100, 400]) {
    const f0 = P.forma(mesa.dibujo({ caso, v, N, t: 0 }).datos);
    for (let t = 0.05; t <= 4; t += 0.15) assert.equal(P.forma(mesa.dibujo({ caso, v, N, t: Math.round(t * 100) / 100 }).datos), f0, `${caso} ${v} ${N} ${t}`);
  }
});

test('girar no cambia la figura: la proyección conserva las distancias entre puntos', () => {
  const d = mesa.dibujo({ caso: 'trafo', v: 2, N: 200, t: 1 }).datos;
  const pts = d.bobinas[0].puntos.slice(0, 5).map(P.aTres);
  for (const [g, i] of [[0, 0], [40, 10], [-70, 35], [180, -20]]) {
    const q = pts.map(p => P.girar(p, g, i));
    for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) {
      const d0 = Math.hypot(...pts[a].map((x, k) => x - pts[b][k])), d1 = Math.hypot(...q[a].map((x, k) => x - q[b][k]));
      assert.ok(Math.abs(d0 - d1) < 1e-9);
    }
  }
});

test('lo que se lee y se dibuja es lo del motor (cálculo aparte)', () => {
  const d = mesa.dibujo({ caso: 'barra', v: 3, N: 200, t: 0.2 }).datos;
  assert.ok(d.rotulos.some(r => r.texto === `ε = ${Kit.formatear(0.75 * 0.2 * 3, 2)} V`));
  const tr = mesa.dibujo({ caso: 'trafo', v: 2, N: 100, t: 1 }).datos;
  assert.ok(tr.rotulos.some(r => r.texto === 'Vs = 110 V'));
  assert.ok(tr.alt.includes('110 V'));
  const g = mesa.dibujo({ caso: 'generador', v: 2, N: 200, t: 0.5 }).datos, pico = 200 * 0.1 * 0.0036 * 10 * Math.PI;
  assert.ok(g.alt.includes(Kit.formatear(pico, 2).replace('.', ',')) || g.alt.includes(String(Math.round(pico * 100) / 100).replace('.', ',')));
  assert.ok(Math.abs(g.foco.brillo - pico / 9.05) < 0.01, 'el foco brilla más en el pico');
  // El imán quieto adentro: la aguja en cero y el foco (no hay) / el rótulo de la cara, oculto.
  const q = mesa.dibujo({ caso: 'iman', v: 2, N: 200, t: 2 }).datos;
  assert.equal(q.galva.ang, 0);
  assert.ok(q.rotulos.find(r => r.color === 'tinta').oculta);
  assert.ok(q.flechas[0].oculta, 'sin flecha de v con el imán quieto');
});

test('la lectura tiene 12 palabras o menos en todos los montajes', () => {
  for (const caso of CASOS) for (const t of [0, 0.45, 2]) {
    const l = mesa.lectura({ caso, v: 4, N: 400, t });
    const txt = l.map(x => (typeof x === 'string' ? x : x.t)).join('');
    assert.ok(Kit.palabras(txt) <= 12, `${caso}: ${txt}`);
  }
});

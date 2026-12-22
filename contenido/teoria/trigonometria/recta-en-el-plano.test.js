// Pruebas propias de «Recta en el plano» (además del validador común de contenido/teoria/teoria.test.js), de la
// auditoría del laboratorio del 22 dic 2026 (herramientas/auditoria-lab/informes/trigonometria.md):
//   - Regla 3: la Predice de la idea «pendiente» pregunta por la pendiente de la recta que pasa por (2; 1) y (2; 5). Ninguna
//     mesa dice, en su consigna, su lectura o un reto, que la recta vertical no tiene pendiente;
//   - la mesa «La pendiente en cinco lugares» dice la escala de cada lugar: su lectura divide los mismos metros que rotula
//     la figura (nucleo/recta3d.js) y la consigna avisa cuánto vale un paso en el teleférico y en la carretera.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Kit = require('../../../nucleo/kit/kit.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./recta-en-el-plano.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const R = require('../../../nucleo/recta3d.js');
const mesa = id => def.laboratorio.find(m => m.id === id);
const inicio = m => Object.fromEntries(m.controles.map(c => [c.id, c.inicio]));
const REGLA = /no hay|no tiene|sin pendiente|no existe|no se puede dividir|indefinid/i;

test('la Predice de «pendiente» sigue preguntando por la vertical', () => {
  const p = def.ideas.find(i => i.id === 'pendiente').predice;
  assert.match(Teoria.plano(p.pregunta), /\(2; 1\) y \(2; 5\)/);
  assert.match(p.opciones.find(o => o.correcta).texto, /No tiene/);
});

test('ninguna mesa escribe que la vertical no tiene pendiente', () => {
  // Las dos mesas donde se puede armar una recta vertical.
  for (const m of [mesa('pendiente-3d'), mesa('dos-puntos')]) {
    assert.ok(!REGLA.test(Teoria.plano(m.consigna)) && !/vertical/i.test(Teoria.plano(m.consigna)), `${m.id}: consigna`);
    for (const [i, r] of (m.invitaciones || []).entries()) for (const k of ['texto', 'bien', 'pista']) if (r[k]) assert.ok(!REGLA.test(Teoria.plano(r[k])), `${m.id}, reto ${i + 1}, ${k}: ${r[k]}`);
  }
  // Lecturas con la recta vertical, en los cinco lugares y en la mesa de dos puntos.
  const p = mesa('pendiente-3d');
  for (const caso of R.CASOS) for (const dy of [-4, -1, 3]) {
    const t = Teoria.plano(p.lectura({ ...inicio(p), caso, dx: 0, dy }));
    assert.equal(t, 'Δx = 0: la recta es vertical y θ = 90°', caso);
  }
  const q = mesa('dos-puntos'), t = Teoria.plano(q.lectura({ x1: 2, y1: 1, x2: 2, y2: 5 }));
  assert.ok(!REGLA.test(t) && /Δx = 0/.test(t) && /d ≈ 4/.test(t), t);
  assert.match(Teoria.plano(q.lectura({ x1: 1, y1: 1, x2: 3, y2: 5 })), /m = 2/);
});

test('los retos cambiados se logran donde deben y siguen en su posición', () => {
  const p = mesa('pendiente-3d'), v0 = inicio(p), r3 = p.invitaciones[2];
  assert.equal(p.invitaciones.length, 6);
  assert.match(r3.texto, /vigas/);
  assert.equal(r3.logrado({ ...v0, caso: 'vigas', dx: 0, dy: 3 }, []), true);
  assert.equal(r3.logrado({ ...v0, caso: 'vigas', dx: 0, dy: 0 }, []), false);
  assert.equal(r3.logrado({ ...v0, caso: 'vigas', dx: 1, dy: 3 }, []), false);
  assert.equal(r3.logrado({ ...v0, caso: 'carretera', dx: 0, dy: 3 }, []), false);
  const q = mesa('dos-puntos').invitaciones[0];
  assert.equal(q.logrado({ x1: 2, y1: 1, x2: 2, y2: 5 }, []), true);     // a mano: de (2; 1) a (2; 5) hay 4
  assert.equal(q.logrado({ x1: 2, y1: 1, x2: 2, y2: 4 }, []), false);
  assert.equal(q.logrado({ x1: 1, y1: 1, x2: 5, y2: 1 }, []), false);
  for (const m of [p, mesa('dos-puntos')]) for (const [i, r] of m.invitaciones.entries()) for (const k of ['texto', 'bien', 'pista']) if (r[k]) assert.ok(Kit.palabras(Teoria.plano(r[k])) <= 16, `${m.id}, reto ${i + 1}, ${k}`);
});

test('la escala de cada lugar se lee: metros de la figura en la lectura y aviso en la consigna', () => {
  const p = mesa('pendiente-3d'), v0 = inicio(p), lee = v => Teoria.plano(p.lectura({ ...v0, ...v }));
  assert.ok(Kit.palabras(p.consigna) <= 25);
  assert.match(p.consigna, /100 m en el teleférico/); assert.match(p.consigna, /carretera, 10 m de avance y 1 m de subida/);
  // A mano: 5 pasos y 2 pasos. Teleférico: 200 m ÷ 500 m = 2/5, arctan 0,4 = 21,8°. Carretera: 2 m ÷ 50 m = 0,04 = 4 %.
  assert.equal(lee({ caso: 'teleferico', dx: 5, dy: 2 }), 'm = Δy ÷ Δx = 200 ÷ 500 = 2/5 ≈ tan 22°');
  assert.equal(lee({ caso: 'teleferico', dx: 4, dy: -4 }), 'm = Δy ÷ Δx = −400 ÷ 400 = −1 = tan 135°');
  assert.equal(lee({ caso: 'carretera', dx: 5, dy: 2 }), 'm = 2 ÷ 50 = 0,04: 4 % de subida');
  assert.equal(lee({ caso: 'tobogan', dx: 4, dy: -2 }), 'm = Δy ÷ Δx = −1/2 ≈ tan 153°');
  // Los números de la lectura del teleférico son los de los rótulos de la figura.
  const d = R.escena({ caso: 'teleferico', dx: 5, dy: 2 }).datos;
  assert.equal(d.rotulos.find(x => x.id === 'dx').texto, 'Δx = 500 m'); assert.equal(d.rotulos.find(x => x.id === 'dy').texto, 'Δy = 200 m');
});

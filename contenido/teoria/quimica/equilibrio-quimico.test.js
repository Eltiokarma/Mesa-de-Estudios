// Prueba propia de «Equilibrio químico» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (200 semillas). No exige que la unidad tenga o no la marca.
// 2. Ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a preparar los gases.
// 3. Predice, misiones y «En el mundo» rehechos aquí, con cuentas propias (nada sale de los motores).
// 4. Ejemplos: 15 por idea, 5 por nivel; en el nivel 3, la letra correcta se reparte y el resuelto nombra cada incorrecta.
// 5. Colores: el tiempo y el volumen (los dos turquesa) nunca van en el mismo ejercicio.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./equilibrio-quimico.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
const Ecuacion = require(path.join(RAIZ, 'nucleo/ecuacion.js'));

const I = id => def.ideas.find(i => i.id === id);
const plano = x => Ecuacion.texto([].concat(x));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'color', 'e', 'forma', 'estilo', 'tipo'].includes(k)) continue; textos(v, out); }
  return out;
}
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

test('con calidad: 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  const copia = Object.assign({}, def, { calidad: 2 });
  assert.deepEqual(Teoria.problemas(copia, { semillas: 200 }), []);
});
test('ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a preparar los gases', () => {
  for (const idea of def.ideas) {
    const visibles = [idea.lee, idea.juega.consigna, idea.juega.mision.texto, idea.juega.mision.bien, idea.predice, idea.mira.pasos, idea.regla, idea.mundo, idea.ejemplos,
      ...Array.from({ length: 60 }, (_, s) => idea.ahoraTu.generar(s)), ...Array.from({ length: 30 }, (_, s) => idea.resuelve.generar(s))];
    for (const t of textos(visibles)) {
      assert.doesNotMatch(t, /[_^]|undefined|NaN|Infinity|\[object/, `${idea.id}: «${t}»`);
      assert.doesNotMatch(t, /en (tu )?casa|prepara tú|haz la prueba/i, `${idea.id}: «${t}»`);
    }
  }
});
test('Predice y misiones, rehechas aparte', () => {
  // Hilo: Kc = 0,36 con 0,25 y 0,30 mol/L; desde 0,40 de N₂O₄ o 0,80 de NO₂ se llega a lo mismo (4x² = 0,36 · (0,4 − x)).
  assert.ok(cerca(0.3 ** 2 / 0.25, 0.36));
  const x = (-0.36 + Math.sqrt(0.36 ** 2 + 16 * 0.144)) / 8;
  assert.ok(cerca(0.4 - x, 0.25) && cerca(2 * x, 0.3));
  const P = def._probar;
  for (const ini of ['n2o4', 'no2']) { const c = P.en(ini, 16); assert.ok(Math.abs(c.n2o4 - 0.25) < 0.005 && Math.abs(c.no2 - 0.3) < 0.005, `${ini}: ${c.n2o4} y ${c.no2}`); assert.ok(cerca(2 * c.n2o4 + c.no2, 0.8, 1e-6), 'se conserva el nitrógeno'); }
  const m1 = I('equilibrio-dinamico').juega.mision;
  assert.equal(m1.logrado({ ini: 'n2o4', t: 16 }), false); assert.equal(m1.logrado({ ini: 'no2', t: 0 }), false); assert.equal(m1.logrado({ ini: 'no2', t: 15 }), true);
  // Idea 1, Mira: las dos velocidades valen 0,045 (constantes 0,18 y 0,5; 0,18 / 0,5 = 0,36 = Kc).
  assert.ok(cerca(0.18 * 0.25, 0.045) && cerca(0.5 * 0.3 ** 2, 0.045) && cerca(P.VEQ, 0.045) && cerca(0.18 / 0.5, 0.36));
  // Idea 2: solo [NO₂]² / [N₂O₄] da lo mismo en los tres tubos, y da 0,36.
  for (const [a, b] of P.TUBOS) assert.ok(cerca(b * b / a, 0.36));
  assert.deepEqual(['simple', 'doble', 'suma', 'cuad'].filter(c => P.juntos(c)), ['cuad']);
  assert.equal(I('kc-kp').predice.opciones.find(o => o.correcta).texto, 'No cambia: sigue en 0,04 mol/L');
  // Idea 3: duplicar las dos concentraciones duplica Q.
  assert.ok(cerca(0.6 ** 2 / 0.5, 0.72) && cerca(P.P3.q, 0.72));
  const m3 = I('cociente-q').juega.mision.logrado;
  assert.equal(m3({ c: 'masNO2', m: 'nuevo' }), true); assert.equal(m3({ c: 'masN2O4', m: 'nuevo' }), false); assert.equal(m3({ c: 'menosN2O4', m: 'nuevo' }), true); assert.equal(m3({ c: 'masNO2', m: 'justo' }), false);
  assert.ok(cerca(0.6 ** 2 / 0.25, 1.44) && cerca(P.tras({ c: 'masNO2', m: 'justo' }).q, 1.44) && cerca(P.tras({ c: 'menosN2O4', m: 'justo' }).q, 0.9));
  // Idea 4: lo que había más dos por cada N₂O₄ que reaccionó.
  assert.ok(cerca(0.2 + 2 * 0.1, 0.4) && cerca(P.P4.fin, 0.4));
  const op4 = I('grado-reaccion').predice.opciones.map(o => o.texto);
  assert.deepEqual(op4, ['0,4 mol/L', '0,1 mol/L', '0,3 mol/L', '0,2 mol/L']);
  // Idea 5: Kp = 2 en las tres mezclas; con 4 atm de total hay 2 y 2; el argón deja 4 de 12 por 6 atm = 2 atm.
  for (const p of [1, 2, 3]) assert.ok(cerca(p * p / (p * p / 2), 2));
  assert.equal(I('presiones-kp').juega.mision.logrado({ p: 2 }), true); assert.equal(I('presiones-kp').juega.mision.logrado({ p: 1 }), false);
  assert.ok(cerca(4 / 12 * 6, 2));
  // Idea 6: comprimir a la mitad duplica las concentraciones y Q; el nuevo equilibrio cumple Kc con menos NO₂.
  const v = P.vol6({ v: 0.5, m: 'nuevo' }).moles;
  assert.ok(cerca((v.NO2 / 0.5) ** 2 / (v.N2O4 / 0.5), 0.36, 1e-6) && v.NO2 < 0.3 && cerca(2 * v.N2O4 + v.NO2, 0.8, 1e-6));
  assert.ok(cerca(P.vol6({ v: 0.5, m: 'justo' }).q, 0.72));
  // van 't Hoff aparte: ln(K2/K1) = (ΔH/R)(1/T1 − 1/T2), con ΔH = 57 kJ/mol.
  assert.ok(cerca(P.K120, 0.36 * Math.exp(57000 / 8.314 * (1 / 373 - 1 / 393)), 1e-9) && P.K120 > 0.36);
  // «En el mundo»: 0,21 · 0,62 ≈ 0,13 atm; 1 × 10⁻⁷ de 55,5 mol ≈ 2 por cada mil millones.
  assert.equal(Math.round(0.21 * 0.62 * 100) / 100, 0.13);
  assert.ok(Math.abs(1e-7 / 55.5 * 1e9 - 1.8) < 0.01);
});
test('ejemplos: 15 por idea, 5 por nivel; nivel 3 con la letra repartida y cada incorrecta nombrada', () => {
  const cuenta = {};
  for (const idea of def.ideas) {
    assert.deepEqual(idea.ejemplos.map(e => e.nivel), [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3], idea.id);
    assert.equal(new Set(idea.ejemplos.map(e => plano(e.enunciado))).size, 15, `${idea.id}: enunciados repetidos`);
    for (const e of idea.ejemplos.filter(x => x.nivel === 3)) {
      const L = plano(e.respuesta)[0], k = 'ABCD'.indexOf(L);
      assert.ok(k >= 0 && plano(e.respuesta).includes(e.alternativas[k]), `${idea.id}: ${plano(e.respuesta)}`);
      cuenta[L] = (cuenta[L] || 0) + 1;
      const resuelto = e.solucion.map(s => plano(s.texto)).join(' ');
      e.alternativas.forEach((a, i) => { if (i !== k) assert.ok(resuelto.includes(`${'ABCD'[i]}:`), `${idea.id}: falta ${'ABCD'[i]}`); });
    }
  }
  for (const L of 'ABCD') assert.ok(cuenta[L] >= 6 && cuenta[L] <= 9, `${L}: ${cuenta[L]}`);
});
test('los ejemplos no repiten casos de «Ahora tú» ni de «Así se resuelve», y sus títulos no se repiten', () => {
  for (const idea of def.ideas) {
    const otros = new Set();
    for (let s = 0; s < 200; s++) { otros.add(plano(idea.ahoraTu.generar(s).pregunta)); otros.add(plano(idea.resuelve.generar(s).enunciado)); }
    for (const e of idea.ejemplos) assert.ok(!otros.has(plano(e.enunciado)), `${idea.id}: «${plano(e.enunciado)}»`);
    assert.equal(new Set(idea.ejemplos.map(e => e.titulo)).size, 15, `${idea.id}: títulos repetidos`);
    // El título no adelanta la alternativa correcta (lección 16): ninguna palabra de 5 letras o más del título está en ella.
    for (const e of idea.ejemplos.filter(x => x.alternativas)) {
      const resp = plano(e.respuesta).toLowerCase();
      for (const w of e.titulo.toLowerCase().match(/[\p{L}]{5,}/gu) || []) assert.ok(!resp.includes(w), `${idea.id}: «${e.titulo}» adelanta «${resp}»`);
    }
  }
});
test('el tiempo y el volumen, los dos turquesa, nunca van en el mismo ejercicio; K solo en violeta', () => {
  for (const idea of def.ideas) for (let s = 0; s < 60; s++) {
    const c = idea.ahoraTu.generar(s), ms = new Set();
    (function ver(x) { if (Array.isArray(x)) x.forEach(ver); else if (x && typeof x === 'object') { if (x.v && x.m) { ms.add(x.m); if (x.m === 'constante de equilibrio') assert.equal(x.v, 'c-f'); } Object.values(x).forEach(ver); } })([c.pregunta, c.datos, c.solucion]);
    assert.ok(!(ms.has('tiempo') && ms.has('volumen')), `${idea.id} ${s}`);
  }
});
test('el «Vale si» empieza por lo que tiene que cumplirse', () => {
  for (const idea of def.ideas) assert.match(idea.regla.condicion, /^(el|la|las|los|se|Q) /, idea.id);
});

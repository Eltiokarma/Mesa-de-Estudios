// Prueba propia de «Cinética química» (docs/metodo/unidad/etapa-delegada.md): lo que el validador no mira.
// 1. Con calidad: 2 simulada, el validador no encuentra nada (200 semillas).
// 2. Ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar sustancias en casa.
// 3. Colores fijos por magnitud: concentración naranja, tiempo y energía turquesa (nunca juntos en un ejercicio),
//    velocidad violeta, temperatura carmín.
// 4. Predice, «En el mundo» y misiones rehechos aquí, con cuentas propias (nada sale de los motores).
// 5. Ejemplos de nivel 3: la correcta y los distractores rehechos aquí desde su error; la explicación da cada valor.
// 6. La letra correcta del nivel 3 se reparte (A a E, una vez por idea); el «Vale si» empieza por lo que debe cumplirse.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const RAIZ = path.join(__dirname, '..', '..', '..');
require(path.join(RAIZ, 'nucleo/kit/kit.js'));
const def = require('./cinetica-quimica.js');
for (const r of def.requiere) require(path.join(RAIZ, r));
const Teoria = require(path.join(RAIZ, 'nucleo/teoria.js'));
const Ecuacion = require(path.join(RAIZ, 'nucleo/ecuacion.js'));

const I = id => def.ideas.find(i => i.id === id);
const casos = (gen, n = 60) => Array.from({ length: n }, (_, s) => gen.generar(s));
function textos(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => textos(y, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (['v', 'm', 'id', 'error', 'pieza', 'color', 'objeto', 'vista'].includes(k)) continue; textos(v, out); }
  return out;
}
const plano = x => Ecuacion.texto([].concat(x));
const num = t => Number(String(t).replace(/\s/g, '').replace(/[^\d,−.-]/g, '').replace('−', '-').replace(',', '.'));
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const visibleDe = idea => {
  const j = idea.juega;
  return textos([idea.titulo, idea.pregunta, idea.lee, j.consigna, j.voz, j.mision.texto, j.mision.bien, j.leyenda, idea.predice, idea.mira.pasos, idea.regla.texto,
    idea.regla.condicion, idea.regla.ecuacion, idea.mundo, idea.ejemplos, casos(idea.ahoraTu), casos(idea.resuelve)]);
};

test('con calidad: 2 simulada, el validador no encuentra nada (200 semillas)', () => {
  assert.deepEqual(Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: 200 }), []);
});

test('ningún texto visible trae «_», «^», «undefined» ni «NaN»; nada invita a mezclar en casa', () => {
  for (const idea of def.ideas) for (const t of visibleDe(idea)) {
    assert.doesNotMatch(t, /_|\^|undefined|NaN|\[object/, `${idea.id}: «${t}»`);
    assert.doesNotMatch(t, /kJ\/mol kJ\/mol|mol\/L mol\/L|min min\b|\(L·s\) mol|\(L·min\) mol/, `${idea.id}: unidad repetida en «${t}»`);
    assert.doesNotMatch(t, /en (tu|la) casa|pruébalo|mezcla en casa/i, `${idea.id}: «${t}»`);
  }
});

test('colores fijos por magnitud; tiempo y energía nunca en el mismo ejercicio', () => {
  const fichas = [];
  const juntar = (x, acc) => { if (Array.isArray(x)) x.forEach(y => juntar(y, acc)); else if (x && typeof x === 'object') { if (x.v && x.t) acc.push(x); Object.values(x).forEach(y => juntar(y, acc)); } };
  for (const idea of def.ideas) {
    const grupos = [idea.lee, idea.predice, idea.mira.pasos, idea.regla, idea.mundo, ...idea.ejemplos, ...casos(idea.ahoraTu, 30), ...casos(idea.resuelve, 30)];
    for (const g of grupos) {
      const acc = []; juntar(g, acc); fichas.push(...acc);
      const tiempo = acc.some(x => x.m === 'tiempo'), energia = acc.some(x => x.m === 'energía');
      assert.ok(!(tiempo && energia), `${idea.id}: tiempo y energía en turquesa en el mismo ejercicio`);
    }
  }
  for (const x of fichas) {
    if (/mol\/L$/.test(x.t) || /^\[/.test(x.t)) assert.equal(x.v, 'c-o', `concentración en naranja: «${x.t}»`);
    if (/mol\/\(L·(s|min)\)$|mL\/min$/.test(x.t) || x.t === 'v') assert.equal(x.v, 'c-f', `velocidad en violeta: «${x.t}»`);
    if (/kJ\/mol$/.test(x.t) || /^(E|Eₐ|ΔH)$/.test(x.t)) assert.equal(x.v, 'c-i', `energía: «${x.t}»`);
    if (/°C$/.test(x.t) || x.t === 'T') assert.equal(x.v, 'c-h', `temperatura en carmín: «${x.t}»`);
    if (/ (min|h)$/.test(x.t) || /^t(₁\/₂)?$/.test(x.t)) assert.equal(x.v, 'c-i', `tiempo: «${x.t}»`);
  }
});

test('Predice, «En el mundo» y misiones, rehechos aparte', () => {
  // Idea 1: 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O; el NH₃ se gasta a 0,40.
  const p1 = I('rapidez-pendiente').predice;
  assert.ok(cerca(num(p1.opciones.find(o => o.correcta).texto), 0.4 * 6 / 4));
  assert.equal(num(I('rapidez-pendiente').mundo.pregunta.opciones.find(o => o.correcta).texto), 16 / 2);
  // Idea 2: reactivos 50, cima 190, productos 20 → inversa 170.
  assert.equal(num(I('perfil-energia').predice.opciones.find(o => o.correcta).texto), 190 - 20);
  // Idea 3: 2 g de CaCO₃ (100 g/mol) dan 0,02 mol de CO₂ (44 g/mol) = 0,88 g en los dos vasos.
  assert.match(I('factores-velocidad').predice.coincide, /0,88 g/);
  // Idea 4: ΔH = 20 − 60, con y sin catalizador.
  assert.equal(num(I('catalizador-mecanismo').predice.opciones.find(o => o.correcta).texto.split(',')[0]), 20 - 60);
  // Idea 5: el factor de v es 1 al duplicar [B]: 2ˣ = 1, x = 0.
  assert.equal(num(I('orden-reaccion').predice.opciones.find(o => o.correcta).texto), Math.log(0.02 / 0.02) / Math.log(2));
  assert.equal(num(I('orden-reaccion').mundo.pregunta.opciones.find(o => o.correcta).texto), 10 ** 2);
  // Idea 6: orden cero, 0,40 mol/L en 20 min → 0,02 mol/(L·min); bajar 0,20 toma 10 min.
  assert.equal(num(I('vida-media').predice.opciones.find(o => o.correcta).texto), Math.round(0.2 / (0.4 / 20)));
  assert.equal(I('vida-media').mundo.pregunta.opciones.find(o => o.correcta).texto, `1/${2 ** (6 / 2)}`);
  // Misiones: cada una se logra con los controles, y solo donde dicen las cuentas.
  const m = id => I(id).juega.mision.logrado;
  const c1 = x => 0.8 * Math.exp(-0.25 * x);
  for (let a = 0; a <= 8; a++) assert.equal(m('rapidez-pendiente')({ a }), (c1(a) - c1(a + 2)) / 2 < 0.03);
  assert.ok(m('perfil-energia')({ c: 140, p: 50 }) && !m('perfil-energia')({ c: 140, p: 70 }) && !m('perfil-energia')({ c: 150, p: 50 }));
  for (let T = 10; T <= 40; T += 5) for (const c of [0.5, 1, 1.5, 2]) assert.equal(m('factores-velocidad')({ T, c }), Math.abs(2 ** ((T - 20) / 10) * c - 4) < 1e-9);
  assert.ok(m('catalizador-mecanismo')({ s: 'I⁻', h: 2 }) && !m('catalizador-mecanismo')({ s: 'IO⁻', h: 2 }) && !m('catalizador-mecanismo')({ s: 'I⁻', h: 1 }));
  for (let k = 1; k <= 8; k++) assert.equal(m('orden-reaccion')({ a: k * 0.05 }), k === 4);
  for (let t = 0; t <= 40; t++) assert.equal(m('vida-media')({ t }), t === 20);
});

// Nivel 3: [título, correcta, distractores], todo rehecho aquí desde el error que nombra cada explicación.
const NIVEL3 = [
  ['El NO₂ que se gasta', 0.24 * 2 / 4, [0.24, 0.24 * 4 / 2, 0.24 / 4, 0.24 * 4]],
  ['Leer una tabla', (0.8 - 0.55) / 5, [(1.2 - 0.8) / 5, (1.2 - 0.55) / 10, 0.55 / 5, 0.8 / 5]],
  ['Con coeficiente y en segundos', 0.72 / (3 * 120), [0.72 / 6, 0.72 / 120, 0.72 / 2, 0.72 * 3 / 120]],
  ['La barrera inversa', 150 - 10, [150 - 40, 150, 40 - 10, 110 + (10 - 40)]],
  ['La barrera de ida', 50 + 120, [120 - 50, 30 + 170, 120, 50]],
  ['La energía del complejo', 60 + 85, [85, 60 - 35, 60, 85 + 60 - 35]],
  ['La barrera más alta', 150 - 40, [150, 130 - 50, 140 - 70, 150 - 90]],
  ['De 15 a 45 °C', 2 ** 3, [6, 2, 3, 16]],
  ['Al enfriar', 15 * 8, [15 / 8, 15 * 6, 15 * 2, 15 * 16]],
  ['El cubo en cubitos', 2 * 3, [2 * 27, 2 * 9, 2, 2 / 3]],
  ['La barrera con catalizador', 170 - 60 - 40, [170 - 40, 60, 110, 110 - 10]],
  ['La barrera de la etapa lenta', 130 - 50, [130, 130 - 10, 80 - 10, 70 + 80]],
  ['ΔH con catalizador', 20 - 70, [50, 20 - 130, 130 - 70, 20]],
  ['Dos factores', 9 * 2, [6, 11, 9, 36]],
  ['Con la ley ya hallada', 0.002 * 2 * 4, [0.002 * 2 * 2, 0.002 * 2 + 0.002 * 4, 0.002 * 2, 0.002 * 16]],
  ['Una hora después', 0.64 / 8, [0.64 - 0.08, 0.64 / 3, 0.64 / 4, 0.64 / 16]],
  ['Hasta un octavo', 3 * 8, [64, 32, 16, 4]],
  ['Desde k, hasta un cuarto', 2 * 0.693 / 0.0231, [30, 120, 90, 7.5]],
  ['Porcentaje que queda', 100 / 16, [100 - 6.25, 25, 12.5, 100 / 32]],
];
const igual3 = (a, b) => Math.abs(a - b) <= 3e-3 * Math.abs(b) + 1e-12;   // redondeo a 3 cifras: 0,3 % relativo

test('nivel 3: la correcta y cada distractor valen lo que dice su error, y la explicación da cada valor', () => {
  const ejemplos = def.ideas.flatMap(i => i.ejemplos.filter(e => e.nivel === 3));
  for (const [titulo, bien, malas] of NIVEL3) {
    const e = ejemplos.find(x => x.titulo === titulo);
    assert.ok(e, titulo);
    const L = e.respuesta.find(x => x && x.negrita).negrita[0], k = 'ABCDE'.indexOf(L);
    const vals = e.alternativas.map(a => num(plano(a)));
    assert.ok(igual3(vals[k], bien), `${titulo}: correcta ${vals[k]} ≠ ${bien}`);
    const otras = vals.filter((_, i) => i !== k).sort((a, b) => a - b), esperadas = [...malas].sort((a, b) => a - b);
    otras.forEach((v, i) => assert.ok(igual3(v, esperadas[i]), `${titulo}: distractor ${v} ≠ ${esperadas[i]}`));
    const expl = plano(e.solucion[e.solucion.length - 1].texto);
    e.alternativas.forEach((a, i) => { if (i !== k) assert.ok(expl.includes(plano(a)), `${titulo}: la explicación no da «${plano(a)}»`); });
  }
});

test('nivel 3: la letra correcta va de la A a la E, una vez por idea', () => {
  for (const idea of def.ideas) {
    const letras = idea.ejemplos.filter(e => e.nivel === 3).map(e => e.respuesta.find(x => x && x.negrita).negrita[0]);
    assert.deepEqual([...letras].sort(), ['A', 'B', 'C', 'D', 'E'], idea.id);
  }
});

test('el «Vale si» empieza por lo que tiene que cumplirse', () => {
  for (const idea of def.ideas) assert.match(idea.regla.condicion, /^(las|la|el|cada|los) /, idea.id);
});

test('el mecanismo del juego: I⁻ es catalizador e IO⁻ intermediario, contados aquí', () => {
  const ET = def._probar.ET4, cuenta = sp => ET.reduce((s, e) => s + (e.p[sp] || 0) - (e.r[sp] || 0), 0);
  assert.equal(cuenta('I⁻'), 0); assert.ok('I⁻' in ET[0].r);
  assert.equal(cuenta('IO⁻'), 0); assert.ok('IO⁻' in ET[0].p);
  assert.equal(cuenta('H₂O₂'), -2); assert.equal(cuenta('O₂'), 1);
});

// Auditoría del 3 dic (rutinas/auditoria/quimica.cinetica-quimica.md): lo que faltaba decir de la química.
test('la química que pidió la auditoría: 10 °C aproximada, catalizador, órdenes, vida media y un «En el mundo» sin remedios', () => {
  const f3 = I('factores-velocidad'), c4 = I('catalizador-mecanismo'), v6 = I('vida-media');
  // La regla de los 10 °C es una aproximación: lo dicen la regla, su «Vale si» y Mira, que además presenta la q.
  assert.match(f3.regla.texto, /aproximación/);
  assert.match(f3.regla.condicion, /aproximación/);
  assert.ok(f3.mira.pasos.some(p => /se llama q/.test(plano(p.texto)) && /aproximación/.test(plano(p.texto))));
  // Mira da las masas molares con que sale 0,88 g (antes las usaba sin decirlas).
  assert.ok(f3.mira.pasos.some(p => /100 g\/mol/.test(plano(p.texto)) && /44 g\/mol/.test(plano(p.texto))));
  // El catalizador no cambia ΔH ni cuánto producto queda: acelera igual la ida y la vuelta (Mira lo muestra antes).
  assert.match(c4.regla.texto, /ΔH no cambia/);
  assert.match(c4.regla.texto, /ida y la vuelta/);
  assert.ok(c4.mira.pasos.some(p => /vuelta/.test(plano(p.texto)) && /más producto/.test(plano(p.texto))));
  // Vida media: la de primer orden no depende de cuánto hay; la de orden cero sí, y la regla lo dice así.
  assert.match(v6.regla.texto, /primer orden no depende de cuánto hay/);
  assert.match(v6.regla.texto, /orden cero sí depende/);
  // Ningún texto de la unidad nombra un remedio ni usa «ln» sin presentarlo.
  const todo = def.ideas.flatMap(visibleDe).join(' ') + textos(def.glosario).join(' ');
  assert.doesNotMatch(todo, /paracetamol|remedio|dosis/i);
  assert.doesNotMatch(todo, /\bln\b/);
  // La molaridad va en mol/L, nunca «M» (como en Soluciones).
  assert.doesNotMatch(todo, /\d M\b|mol·L⁻¹/);
});

// Auditoría del 3 dic (lecciones e10-e11, punto 1): ninguna cuenta con «=» dentro de la prosa; va en su ecuación.
test('ninguna cuenta con «=» en la prosa de Mira, la regla, «En el mundo», los ejemplos y la solución de «Ahora tú»', () => {
  const malas = [];
  const ver = (donde, t) => { if (t && /\d[^.;:]*=/.test(plano(t))) malas.push(`${donde}: ${plano(t)}`); };
  for (const i of def.ideas) {
    i.mira.pasos.forEach((p, k) => ver(`${i.id} mira ${k + 1}`, p.texto));
    ver(`${i.id} regla`, i.regla.texto);
    i.mundo.parrafos.forEach((p, k) => ver(`${i.id} mundo ${k + 1}`, Array.isArray(p) ? p.filter(x => typeof x === 'string') : p));
    ver(`${i.id} porque`, i.mundo.pregunta.porque);
    ver(`${i.id} coincide`, i.predice.coincide); ver(`${i.id} noCoincide`, i.predice.noCoincide);
    i.ejemplos.forEach((e, k) => (e.solucion || []).forEach(s => ver(`${i.id} ejemplo ${k + 1}`, s.texto)));
    for (let s = 0; s < 40; s++) { const a = i.ahoraTu.generar(s); ver(`${i.id} «Ahora tú» ${s}`, a.solucion && a.solucion.texto); }
  }
  assert.deepEqual(malas, []);
});

// Auditoría del 3 dic (capturas): el paso 1 de Mira 3 salía con los ejes vacíos; el trozo ya se ve desde el paso 1 y el
// polvo llega en el paso 2. La lectura del Juega 5 dice «la del punto hueco», no «la del 0,10».
test('Mira 3 no abre con los ejes vacíos; la lectura del Juega 5 nombra el punto hueco', () => {
  const m = I('factores-velocidad').mira, corte1 = m.pasos[0].estado.corte;
  const visibles = m.datos.curvas.filter(c => (c.desde || 0) <= corte1);
  assert.ok(visibles.some(c => c.rotulo === 'trozo'), 'el trozo se ve en el paso 1');
  assert.ok(!visibles.some(c => c.rotulo === 'polvo'), 'el polvo llega en el paso 2');
  assert.match(plano(I('orden-reaccion').juega.lectura({ a: 0.1 })), /punto hueco/);
});

// Auditoría del 3 dic (lecciones e10-e11, punto 8): el dibujo de la Predice 6 no deja leer cuándo llega a 0,20 mol/L.
test('la Predice de la vida media no dibuja la recta más allá de los 20 min', () => {
  const d = I('vida-media').predice.dibujo.datos;
  for (const c of d.curvas) assert.ok(Math.max(...c.puntos.map(p => p[0])) <= 20 + 1e-9, 'la recta pasa de los 20 min');
  assert.ok(!(d.puntos || []).some(p => Math.abs(p.y - 0.2) < 1e-9), 'marca el punto de 0,20 mol/L');
});
// Lector en frío, 3 dic: lo que el texto nombra se ve, y lo que se usa se presenta antes.
test('lo que el lector no encontró: sin jeringa ni reloj, IO⁻ y O presentados, k y [A]₀ antes de la regla, Datos que no regalan', () => {
  const todo = id => textos([I(id).lee, I(id).juega && { c: I(id).juega.consigna, m: I(id).juega.mision.texto, l: I(id).juega.leyenda }]).join(' ');
  assert.doesNotMatch(todo('factores-velocidad'), /jeringa/);
  assert.doesNotMatch(todo('vida-media'), /reloj|sensor/);
  assert.match(textos(I('catalizador-mecanismo').lee).join(' '), /IO⁻/);
  assert.match(textos(I('catalizador-mecanismo').mundo.parrafos).join(' '), /átomos sueltos, O\b/);
  assert.equal(I('catalizador-mecanismo').juega.controles.find(c => c.id === 'h').inicio, 2);
  assert.match(I('catalizador-mecanismo').regla.texto, /El catalizador entra/);
  const mira6 = I('vida-media').mira.pasos.map(p => plano(p.texto)).join(' ');
  assert.match(mira6, /\[A\]₀ es la concentración al inicio/); assert.match(mira6, /k, la constante/); assert.match(mira6, /0,693 es un número fijo/);
  assert.match(I('rapidez-pendiente').regla.condicion, /vA es la velocidad de la especie A/);
  assert.equal(I('factores-velocidad').juega.dibujo({ T: 20, c: 1 }).datos.y.nombre, 'gas');
  assert.doesNotMatch(textos(I('orden-reaccion').juega).join(' '), /punto abierto/);
  assert.equal(I('orden-reaccion').juega.controles[0].inicio, 0.25);
  // La guía del ΔH sale desde los reactivos.
  const g = I('perfil-energia').juega.dibujo({ c: 160, p: 100 }).datos.curvas.find(c => c.discontinua && c.puntos[0][1] === 60 && c.puntos[1][1] === 60);
  assert.ok(g && g.puntos[0][0] <= 2, 'la guía del ΔH no arranca en los reactivos');
  // Datos que no regalan la respuesta (perfil 03 y catalizador 03).
  const ej = (id, t) => I(id).ejemplos.find(e => e.titulo === t);
  assert.doesNotMatch(textos(ej('perfil-energia', 'Lo que hay en la cima').datos).join(' '), /complejo activado/);
  assert.doesNotMatch(textos(ej('catalizador-mecanismo', 'Al final de la reacción').datos).join(' '), /vuelve a salir/);
});

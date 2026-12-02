// Pruebas de «Movimiento armónico simple» (fis-oscilaciones): casos.json (calculados aparte, con un script que no usa el
// generador), un recálculo independiente en 600 problemas (el movimiento integrado paso a paso, la oscilación medida en
// la simulación y las energías sumadas, sin las fórmulas cerradas del generador), fugas, tipos por idea, colores de la
// unidad, códigos de error y su respaldo, el recuadro «Datos» en 400 semillas y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const FUENTE = 'docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md';

// ---- Camino independiente: se simula el oscilador a = −w2 · x (Verlet) y se mide lo que se pide ----
const PI2 = 10;                                             // convención del examen donde el problema la da
function simular(w2, x0, v0, hasta) {
  let x = x0, vv = v0, t = 0; const dt = 1e-4, a = q => -w2 * q, pasos = [];
  while (t < hasta) { const a0 = a(x); x += vv * dt + a0 * dt * dt / 2; const a1 = a(x); vv += (a0 + a1) * dt / 2; t += dt; pasos.push([t, x, vv]); }
  return pasos;
}
// período medido: tiempo entre dos pasos por el centro en el mismo sentido (con ω² dado)
function periodoMedido(w2) {
  const T0 = 2 * Math.PI / Math.sqrt(w2), p = simular(w2, 1, 0, 2.2 * T0), cruces = [];
  for (let i = 1; i < p.length; i++) if (p[i - 1][1] > 0 && p[i][1] <= 0) cruces.push(p[i - 1][0] + p[i - 1][1] / (p[i - 1][1] - p[i][1]) * (p[i][0] - p[i - 1][0]));
  return cruces[1] - cruces[0];
}
const conv = T => T * Math.sqrt(PI2) / Math.PI;           // pasa un período con π de verdad a la convención π² = 10
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'posicion': return Math.abs(-d.k * (d.cm / 100) / d.m);
    case 'maxima': return Math.max(...simular(d.k / (d.g / 1000), d.cm / 100, 0, 1).map(q => Math.abs(d.k / (d.g / 1000) * q[1])));
    case 'proporcion': return d.a1 / (d.c1 / 100) * (d.c2 / 100);
    case 'periodo': return conv(periodoMedido(d.k / d.m));
    case 'vaivenes': return d.n / 60 * 2;                    // en múltiplos de π
    case 'factores': return d.T0 * periodoMedido(d.pk / d.pm) / periodoMedido(1);
    case 'estiramiento': { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (d.k * m < d.g / 1000 * 10) lo = m; else hi = m; } return lo * 100; }
    case 'periodoDelta': return conv(periodoMedido(10 / d.d));
    case 'gLugar': { let lo = 1, hi = 30; for (let i = 0; i < 60; i++) { const g = (lo + hi) / 2; if (conv(2 * Math.PI * Math.sqrt(d.d / g)) > d.T) lo = g; else hi = g; } return lo; }
    case 'leerT': return 2 / d.w;
    case 'maximos': { const w = 2 * Math.PI * d.fr, A = d.cm / 100, p = simular(w * w, A, 0, 1 / d.fr);
      return d.pide === 'v' ? Math.max(...p.map(q => Math.abs(q[2]))) / Math.PI : Math.max(...p.map(q => w * w * Math.abs(q[1]))) / (Math.PI * Math.PI); }
    case 'hastaMitad': { const w = 2 * Math.PI / d.T, p = d.desde === 'centro' ? simular(w * w, 0, w, d.T / 4) : simular(w * w, 1, 0, d.T / 2);
      const i = p.findIndex(q => (d.desde === 'centro' ? q[1] >= 0.5 : q[1] <= 0.5)); return p[i][0]; }
    case 'periodoL': return conv(periodoMedido(10 / d.L));
    case 'otroAstro': return d.T0 * periodoMedido(10 / d.q) / periodoMedido(10);
    case 'alargar': { const T0 = periodoMedido(10 / d.L0); let lo = d.L0, hi = 20 * d.L0; for (let i = 0; i < 50; i++) { const L = (lo + hi) / 2; if (periodoMedido(10 / L) < d.r * T0) lo = L; else hi = L; } return lo - d.L0; }
    case 'energia': { const E = d.k * (d.cm / 100) ** 2 / 2; let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const A = (lo + hi) / 2; let W = 0; const n = 400; for (let j = 0; j < n; j++) W += d.k * (A * (j + 0.5) / n) * A / n; if (W < E) lo = A; else hi = A; } return lo * 100; }
    case 'rapidezMax': return Math.max(...simular(d.k / d.m, d.cm / 100, 0, 2 * Math.PI * Math.sqrt(d.m / d.k)).map(q => Math.abs(q[2])));
    case 'rapidezX': { const w2 = d.w * d.w, p = simular(w2, d.Ac / 100, 0, Math.PI / d.w); const i = p.findIndex(q => q[1] <= d.xc / 100); return Math.abs(p[i][2]); }
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const cerca = (a, b) => Math.abs(a - b) <= Math.max(6e-3, 4e-3 * Math.abs(b));

probarGenerador(gen, { semillas: 600, recalcular, igual: cerca });
probarFugas(gen);

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla);
    assert.deepEqual(p._datos, c.entrada, 'el generador cambió: recalcula casos.json');
    assert.ok(Math.abs(p.respuesta.valor - c.esperado.respuesta) < 1e-6, `${p.respuesta.valor} contra ${c.esperado.respuesta}`);
    assert.equal(p.alternativas.find(a => a.correcta).texto.replace(/[  ]/g, ' '), c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la unidad, cada tipo con su nivel y todos salen', () => {
  const ideas = require('../../contenido/teoria/fisica/oscilaciones.js').ideas.map(i => i.id);
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ideas);
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), `${idea}: llega al de examen`);
  }
});

test('cada error trae código, respaldo de hipótesis y fuente; la explicación empieza por lo bien hecho y muestra su valor', () => {
  const ids = new Set();
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => x.error)) {
      const e = a.error;
      ids.add(e.id);
      assert.equal(e.respaldo, 'hipotesis', `semilla ${s}: ${e.id}`);
      assert.equal(e.fuente, FUENTE);
      assert.match(e.explicacion, /\bbien\b|cierto|correcta|^\d|^[\d,]+π/i, `semilla ${s}: ${e.explicacion}`);
      assert.ok(!/^Bien\b/.test(e.explicacion) && !/_/.test(e.explicacion), `semilla ${s}: telegrama o «_» crudo`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e.explicacion), `semilla ${s}: nombra una letra`);
    }
  }
  const informe = fs.readFileSync(path.join(__dirname, '..', '..', FUENTE), 'utf8');
  for (const id of ids) assert.ok(informe.includes(id), `${id} no está en ${FUENTE}`);
});

test('un color por magnitud, el de la unidad: x y A turquesa, v y F naranja, a carmín, T violeta, δ y L verde', () => {
  const COLOR = { x: 'i', A: 'i', v: 'o', F: 'o', a: 'h', T: 'f', d: 'd', L: 'd' };
  for (let s = 0; s < 1000; s++) {
    const p = gen.generar(s);
    for (const [k, x] of Object.entries(p.variables)) assert.equal(x.color, COLOR[k], `semilla ${s}: ${k}`);
    assert.ok(!(p.variables.v && p.variables.F), `semilla ${s}: v y F comparten el naranja`);
  }
});

test('datos en líneas cortas, sin la respuesta ni consejos; la práctica no repite las predicciones ni las misiones', () => {
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}`);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).filter(w => /\p{L}/u.test(w)).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/\b(recuerda|fíjate|ojo|conviene|debes)\b/i.test(l), `semilla ${s}: consejo «${l}»`);
      assert.ok(!l.includes(ok), `semilla ${s}: los datos traen ${ok}`);
    }
    const t = plano([p.enunciado, p.pregunta]);
    assert.ok(!/0,5 kg unida a un resorte de 50 N\/m|de 0,5 kg oscila unido a un resorte de 50 N\/m/.test(t), `semilla ${s}: el carrito del juego`);
    assert.ok(!/400 g de un resorte de 50 N\/m/.test(t), `semilla ${s}: la misión de la idea 3`);
    assert.ok(!/ 1 m desde donde cuelga/.test(t), `semilla ${s}: el péndulo de la Predice 5`);
    assert.ok(!/100 N\/m oscila sin rozamiento entre −20 cm/.test(t), `semilla ${s}: la misión de la idea 6`);
    assert.ok(!/[_^]/.test(t + plano(p.solucion)), `semilla ${s}: «_» o «^» crudo`);
  }
});

test('ningún error da la correcta y los casos son posibles', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), d = p._datos, ok = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas.filter(x => !x.correcta)) assert.notEqual(a.texto, ok.texto, `${d.tipo} ${s}`);
    if (d.tipo === 'estiramiento') assert.ok(p.respuesta.valor <= 30, `${d.tipo} ${s}: ${p.respuesta.valor} cm`);
    if (d.tipo === 'gLugar') assert.ok(p.respuesta.valor >= 9 && p.respuesta.valor <= 11, `${d.tipo} ${s}: g de ${p.respuesta.valor}`);
    if (d.tipo === 'rapidezMax') assert.ok(p.respuesta.valor <= 5, `${d.tipo} ${s}: ${p.respuesta.valor} m/s para un carrito`);
  }
});

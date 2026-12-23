// Pruebas de «Ondas mecánicas y sonido» (fis-ondas): casos.json (calculados aparte, con un script que no usa el
// generador), un recálculo independiente en 600 problemas (la onda simulada punto por punto: se sigue una cresta, se
// mide el período de un punto, se buscan las frecuencias en que la cuerda fija resuena y se suman intensidades), fugas,
// tipos por idea, colores de la unidad, códigos de error y su respaldo, el recuadro «Datos» y que la práctica no repite
// ninguna Predice ni misión.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const FUENTE = 'docs/investigacion/momento-gravitacion-ondas-ideas-erroneas.md';

// ---- Camino independiente ----
// Una onda armónica y(x, t) = A sen(k x − w t): se busca la cresta más cercana a x0 en t = 0 y en t = dt, y se mide
// cuánto se corrió (rapidez); en un punto fijo se mide el tiempo entre dos crestas (período).
function crestaCerca(y, t, x0, paso) {
  let mejor = x0, ymax = -Infinity;
  for (let x = x0 - paso; x <= x0 + paso; x += paso / 4000) { const q = y(x, t); if (q > ymax) { ymax = q; mejor = x; } }
  return mejor;
}
function rapidezMedida(k, w) {
  const y = (x, t) => Math.sin(k * x - w * t), lam = 2 * Math.PI / k, dt = lam / (w / k) / 50;
  const x0 = crestaCerca(y, 0, lam / 4 + lam, lam / 2), x1 = crestaCerca(y, dt, x0, lam / 4);
  return (x1 - x0) / dt;
}
function periodoMedido(w) {
  const y = t => Math.sin(-w * t), T0 = 2 * Math.PI / w, dt = T0 / 20000, cr = [];
  let a = y(0), b = y(dt);
  for (let t = 2 * dt; t < 2.6 * T0; t += dt) { const c = y(t); if (b > a && b >= c) cr.push(t - dt); a = b; b = c; }
  return cr[1] - cr[0];
}
// Recorrido de un punto que sube y baja: se suma |Δy| paso a paso.
function recorrido(A, fr, t) {
  let s = 0, prev = 0; const n = 200000;
  for (let i = 1; i <= n; i++) { const q = A * Math.sin(2 * Math.PI * fr * t * i / n); s += Math.abs(q - prev); prev = q; }
  return s;
}
// Cuerda fija: frecuencias en que una onda que va y vuelve (invertida) llega en fase: se buscan las f en que
// sen(2π f · 2L / v) = 0 con la reflexión que da media vuelta, contando desde la más baja.
function resonancias(L, vv, hasta) {
  const out = [], fase = fr => 2 * L / vv * fr;             // vueltas de fase en ida y vuelta; las dos reflexiones suman una
  for (let fr = 0, paso = 0.25; out.length < hasta; fr += paso) {
    if (Math.floor(fase(fr + paso)) > Math.floor(fase(fr))) {  // cruza un número entero de vueltas: se afina por bisección
      let lo = fr, hi = fr + paso, n = Math.floor(fase(hi));
      for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (fase(m) < n) lo = m; else hi = m; }
      out.push(hi);
    }
  }
  return out;
}
// Decibeles: intensidades sumadas y la potencia repartida en esferas (con log 2 = 0,3 del examen donde el problema lo da).
const dB = I => 10 * Math.log10(I / 1e-12);
const examen = (x, ok) => (ok ? Math.round(x) : x);
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'llegada': { let x = 0, t = 0; const dt = 1e-4; while (x < d.d - 1e-9) { x += d.v * dt; t += dt; } return t; }
    case 'dosFotos': return rapidezMedida(2 * Math.PI, 2 * Math.PI * (d.dx / 100 / d.dt));
    case 'lazo': return recorrido(d.A, d.fr, d.t);
    case 'vlf': return rapidezMedida(2 * Math.PI / (d.lc / 100), 2 * Math.PI * d.fr);
    case 'periodo': return d.v * periodoMedido(2 * Math.PI / (d.Tms / 1000));
    case 'cambioMedio': return d.v2 * periodoMedido(2 * Math.PI * d.fr);
    case 'rapidezFn': return rapidezMedida(d.a * Math.PI, d.b * Math.PI);
    case 'lambdaPelicula': return d.v * periodoMedido(2 * Math.PI / d.T);
    case 'puntoMax': { let m = 0; const T = 2 * Math.PI / d.w; for (let i = 0; i < 4000; i++) { const t = T * i / 4000, h = 1e-7; m = Math.max(m, Math.abs(d.A * (Math.sin(-d.w * (t + h)) - Math.sin(-d.w * t)) / h)); } return m; }
    case 'vCuerda': { let lo = 0, hi = 1e4; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (d.mu * m * m < d.F) lo = m; else hi = m; } return lo; }
    case 'masaLargo': { const mu = d.mg / 1000 / d.L; let lo = 0, hi = 1e4; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (mu * m * m < d.F) lo = m; else hi = m; } return lo; }
    case 'tensionFn': { const vv = rapidezMedida(d.a * Math.PI, d.b * Math.PI); return d.mu * vv * vv; }
    case 'fundamental': return resonancias(d.L, d.v, 1)[0];
    case 'modo': return resonancias(d.L, d.v, d.n)[d.n - 1];
    case 'tensionModo': { let lo = 0, hi = 1e5; for (let i = 0; i < 100; i++) { const F = (lo + hi) / 2, vv = Math.sqrt(F / d.mu); if (d.n * vv / (2 * d.L) < d.fr) lo = F; else hi = F; } return lo; }
    case 'nivel': return dB(Math.pow(10, d.ex));
    case 'distancia': { const P = 1e-12 * Math.pow(10, d.b1 / 10) * 4 * Math.PI * d.r1 ** 2; return examen(dB(P / (4 * Math.PI * (d.r1 * d.k) ** 2)), d.k === 2); }
    case 'fuentes': { const I1 = 1e-12 * Math.pow(10, d.b / 10); return examen(dB(d.N * I1), d.N === 2 || d.N === 4); }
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
    assert.equal(p.alternativas.find(a => a.correcta).texto.replace(/[  ]/g, ' '), c.esperado.texto.replace(/[  ]/g, ' '));
  });
}

test('tipos por idea: las seis ideas de la unidad, cada tipo con su nivel y todos salen', () => {
  const ideas = require('../../contenido/teoria/fisica/ondas-mecanicas.js').ideas.map(i => i.id);
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ideas);
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), `${idea}: llega al de examen`);
  }
});

test('cada error trae código, respaldo de hipótesis y fuente; la explicación empieza por lo bien hecho o muestra su valor', () => {
  const ids = new Set();
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => x.error)) {
      const e = a.error;
      ids.add(e.id);
      assert.equal(e.respaldo, 'hipotesis', `semilla ${s}: ${e.id}`);
      assert.equal(e.fuente, FUENTE);
      assert.match(e.explicacion, /\bbien\b|cierto|correcta|^\d/i, `semilla ${s}: ${e.explicacion}`);
      assert.ok(!/^Bien\b/.test(e.explicacion) && !/_/.test(e.explicacion), `semilla ${s}: telegrama o «_» crudo`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e.explicacion), `semilla ${s}: nombra una letra`);
      assert.ok(e.explicacion.includes(a.texto) || /^\d/.test(e.explicacion), `semilla ${s}: la explicación no muestra ${a.texto}`);
    }
  }
  const informe = fs.readFileSync(path.join(__dirname, '..', '..', FUENTE), 'utf8');
  for (const id of ids) assert.ok(informe.includes(id), `${id} no está en ${FUENTE}`);
});

test('un color por magnitud, el de la unidad: v e I naranja, λ y β violeta, f carmín, y, A y r turquesa; L en tinta', () => {
  const COLOR = { v: 'o', I: 'o', lam: 'f', b: 'f', f: 'h', y: 'i', A: 'i', r: 'i' };
  for (let s = 0; s < 1000; s++) {
    const p = gen.generar(s);
    for (const [k, x] of Object.entries(p.variables)) assert.equal(x.color, COLOR[k], `semilla ${s}: ${k}`);
    assert.ok(!(p.variables.v && p.variables.I), `semilla ${s}: v e I comparten el naranja`);
    assert.ok(!(p.variables.lam && p.variables.b), `semilla ${s}: λ y β comparten el violeta`);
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
    const t = plano([p.enunciado, p.pregunta]), d = p._datos;
    assert.ok(!(d.tipo === 'lambdaPelicula' && d.T === 0.5 && d.v === 4), `semilla ${s}: la Predice 3`);
    assert.ok(!(d.tipo === 'vCuerda' && d.F === 36 && d.mu === 0.01), `semilla ${s}: la misión de la idea 4`);
    assert.ok(!/0,6 m, fija en sus dos extremos, lleva ondas a 120 m\/s/.test(t), `semilla ${s}: la cuerda del juego de la idea 5`);
    assert.ok(!(d.tipo === 'fuentes' && d.b === 60 && d.N === 2), `semilla ${s}: la Predice 6`);
    assert.ok(!(d.tipo === 'distancia' && d.b1 === 80 && d.r1 === 1 && d.k === 10), `semilla ${s}: la misión de la idea 6`);
    assert.ok(!/[_^]|1π|undefined|NaN/.test(t + plano(p.solucion)), `semilla ${s}: texto crudo`);
  }
});

test('ningún error da la correcta y los casos son posibles', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), d = p._datos, ok = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      assert.notEqual(a.texto, ok.texto, `${d.tipo} ${s}`);
      assert.ok(!/^0 /.test(a.texto), `${d.tipo} ${s}: una alternativa redondeada a cero`);
    }
    if (['vCuerda', 'masaLargo'].includes(d.tipo)) assert.ok(p.respuesta.valor >= 10 && p.respuesta.valor <= 400, `${d.tipo} ${s}: ${p.respuesta.valor} m/s`);
    if (['tensionFn', 'tensionModo'].includes(d.tipo)) assert.ok(p.respuesta.valor >= 1 && p.respuesta.valor <= 2000, `${d.tipo} ${s}: ${p.respuesta.valor} N`);
    if (d.tipo === 'distancia') assert.ok(p.respuesta.valor > 0, `${d.tipo} ${s}`);
  }
});

// Segunda auditoría (23 dic 2026).
test('ningún texto dice «a el» ni «de el», y ninguna alternativa redondea su valor a otro número', () => {
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? plano(x.t) : String(x));
  for (let s = 0; s < 3000; s++) {
    const p = gen.generar(s);
    const textos = [plano(p.enunciado), plano(p.pregunta), ...p.solucion.map(plano), ...p.alternativas.map(a => (a.error ? a.error.explicacion : ''))];
    for (const t of textos) assert.doesNotMatch(t, /\b(a|de) el\b/, `semilla ${s}: ${t}`);
    for (const a of p.alternativas) {
      const n = parseFloat(a.texto.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'));
      assert.ok(Math.abs(n - a.valor) <= 0.006 * Math.max(1, Math.abs(a.valor)), `semilla ${s}: «${a.texto}» no es ${a.valor}`);
    }
  }
});

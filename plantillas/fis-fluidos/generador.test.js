// Pruebas de «Fluidos» (fis-fluidos): casos.json (calculados aparte, con un script que no usa el generador), un
// recálculo independiente en 600 problemas (la presión sumada capa por capa, la columna de mercurio buscada por
// bisección, el chorro integrado paso a paso), fugas, tipos por idea, colores de la unidad, códigos de error y su
// respaldo, el recuadro «Datos» en 400 semillas y que la práctica no repite ninguna Predice ni misión.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const gen = require('./generador.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const FUENTE = 'docs/investigacion/fluidos-calor-termodinamica-ideas-erroneas.md';

// ---- Camino independiente ----
const g = 10;
const capasSuma = lista => lista.reduce((s, [rho, h]) => s + rho * g * h, 0);           // Pa, capa por capa
const biseccion = (fn, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (fn(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
function chorro(h, y) {                                    // el chorro sale con √(2gh) (energía) y cae paso a paso
  const v = Math.sqrt(2 * g * h); let x = 0, yy = y, vy = 0; const dt = 1e-5;
  while (yy > 0) { vy += g * dt; yy -= vy * dt; x += v * dt; }
  return x;
}
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'presionCaja': return d.m * g / (d.a / 100 * d.b / 100);
    case 'densidad': return (d.g / 1000) / (d.cm3 / 1e6);
    case 'columna': return d.rho * (0.3 * 0.3 * d.Hc / 100) * g / (0.3 * 0.3);
    case 'absoluta': return ((d.lugar === 'Lima' ? 100000 : 63000) + capasSuma([[1000, d.h]])) / 1000;
    case 'profundidadMax': { const p0 = d.lugar === 'Lima' ? 100000 : 63000, P = p0 + 1000 * g * d.h; return biseccion(h => p0 + capasSuma([[1000, h]]) - P, 0, 100); }
    case 'capas': return (100000 + capasSuma([[800, d.e1 / 100], [1000, d.e2 / 100]])) / 1000;
    case 'dosLiquidos': return biseccion(h => 1000 * g * h - d.rho * g * d.a, 0, 200);
    case 'barometro': return 100 * biseccion(h => 13600 * g * h - d.Pk * 1000, 0, 2);
    case 'manometro': return capasSuma([[13600, d.dcm / 100]]) / 1000;
    case 'fuerzaChico': { const A1 = d.a1 / 1e4, A2 = d.a1 * d.k / 1e4; return d.m * g / A2 * A1; }
    case 'diametros': { const A = D => Math.PI * (D / 200) ** 2; return d.F / A(d.d1) * A(d.d2); }
    case 'bombeos': { let sube = 0, n = 0; while (sube < d.sube - 1e-9) { sube += d.b / d.k; n++; } return n; }
    case 'dinamometro': return d.m * g - (d.liq === 'agua' ? 1000 : 800) * g * d.L / 1000;
    case 'sobresale': return d.a - biseccion(hs => 1000 * g * hs - d.rc * g * d.a, 0, d.a);
    case 'dosPesadas': { const V = (d.Wa - (d.Wa - d.E)) / (1000 * g); return d.Wa / g / V; }
    case 'continuidad': { const A = D => Math.PI * (D / 200) ** 2; return d.v1 * A(d.d1) / A(d.d2); }
    case 'caidaPresion': return 0.5 * 1000 * d.v2 ** 2 - 0.5 * 1000 * d.v1 ** 2;
    case 'torricelli': return chorro(d.h, d.y);
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
const cerca = (a, b) => Math.abs(a - b) <= Math.max(6e-3, 2e-3 * Math.abs(b));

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
  const ideas = require('../../contenido/teoria/fisica/fluidos.js').ideas.map(i => i.id);
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), ideas);
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), `${idea}: llega al de examen`);
  }
});

test('cada error trae código, respaldo y fuente; la explicación empieza por lo bien hecho y no nombra letras', () => {
  const ids = new Set();
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => x.error)) {
      const e = a.error;
      ids.add(e.id);
      assert.ok(['hipotesis', 'documentado'].includes(e.respaldo), `semilla ${s}: ${e.id}`);
      if (e.respaldo === 'documentado') assert.match(e.id, /^F\d+$/);
      assert.equal(e.fuente, FUENTE);
      assert.match(e.explicacion, /\bbien\b|cierto|^\d/i, `semilla ${s}: ${e.explicacion}`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e.explicacion), `semilla ${s}: nombra una letra`);
    }
  }
  const informe = fs.readFileSync(path.join(__dirname, '..', '..', FUENTE), 'utf8');
  for (const id of ids) assert.ok(informe.includes(id), `${id} no está en ${FUENTE}`);
});

test('un color por magnitud, el de la unidad; h y E, o P y T, nunca en el mismo problema', () => {
  const COLOR = { P: 'o', T: 'o', V: 'i', h: 'f', d: 'f', E: 'f', F: 'h' };
  for (let s = 0; s < 1000; s++) {
    const p = gen.generar(s);
    for (const [k, x] of Object.entries(p.variables)) assert.equal(x.color, COLOR[k], `semilla ${s}: ${k}`);
    assert.ok(!(p.variables.h && p.variables.E) && !(p.variables.P && p.variables.T), `semilla ${s}: dos magnitudes con el mismo color`);
  }
});

test('datos en líneas cortas, sin la respuesta ni consejos; Juliaca a 0,62 atm; la práctica no repite las predicciones ni las misiones', () => {
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), ok = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}`);
    for (const l of p.datos) {
      assert.ok(l.split(/\s+/).filter(w => /\p{L}/u.test(w)).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/\b(recuerda|fíjate|ojo|conviene|debes)\b/i.test(l), `semilla ${s}: consejo «${l}»`);
      assert.ok(!l.includes(ok), `semilla ${s}: los datos traen ${ok}`);
      if (/Juliaca/.test(l)) assert.match(l, /0,62 atm/);
    }
    const t = plano([p.enunciado, p.pregunta]);
    assert.ok(!/ladrillo/.test(t), `semilla ${s}: el ladrillo del juego y de la Predice`);
    assert.ok(!/ 5 m en | 15 cm de un líquido de 800/.test(t), `semilla ${s}: la misión de las ideas 2 o 3`);
    assert.ok(!/A_2 = 20 · A_1|8000 N/.test(t), `semilla ${s}: la Predice o la misión de la idea 4`);
    assert.ok(!/1 L/.test(t) || !/aluminio/.test(t), `semilla ${s}: la Predice de la idea 5`);
    assert.ok(!/NaN|undefined|null|\[object/.test(plano([p.enunciado, p.pregunta, p.datos, p.solucion, p.alternativas.map(a => [a.texto, a.error ? a.error.explicacion : ''])])), `semilla ${s}: texto roto`);
  }
});

test('ningún error da la correcta y los casos son posibles', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), d = p._datos, ok = p.alternativas.find(a => a.correcta);
    for (const a of p.alternativas.filter(x => !x.correcta)) assert.notEqual(a.texto, ok.texto, `${d.tipo} ${s}`);
    if (d.tipo === 'densidad') assert.ok(p.respuesta.valor >= 500 && p.respuesta.valor <= 9000, `${d.tipo} ${s}: ${p.respuesta.valor}`);
    if (d.tipo === 'sobresale' || d.tipo === 'dinamometro') assert.ok(p.respuesta.valor > 0);
    if (d.tipo === 'barometro') assert.ok(p.respuesta.valor < 76, `${d.tipo} ${s}: más que en Lima`);
  }
});

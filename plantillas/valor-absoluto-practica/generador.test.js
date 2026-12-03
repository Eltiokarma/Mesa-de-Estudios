// Pruebas de «Valor absoluto y radicales» (práctica): casos.json, un recálculo propio en 600 problemas y otro por idea
// en 400 semillas (se rehace cada ecuación o desigualdad en una grilla de números con denominador 60, con los números
// del problema, y cada alternativa se lee de su texto: un conjunto, un intervalo, una unión, ∅, ℝ, un número o una
// expresión en x), fugas, los tipos por idea, los colores de la unidad, los códigos de error, el recuadro «Datos», el
// papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const num = t => { const s = String(t).trim().replace(/−/g, '-').replace(',', '.'); if (s === '-∞') return -Infinity; if (s === '+∞') return Infinity;
  const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
function conjunto(t) {
  t = String(t).trim();
  if (t === '∅') return () => false;
  if (t === 'ℝ') return () => true;
  const partes = t.split(' ∪ ').map(p => {
    let m = p.match(/^\{(.+)\}$/);
    if (m) { const vs = m[1].split('; ').map(num); return v => vs.some(w => Math.abs(v - w) < 1e-9); }
    m = p.match(/^([⟨[])(.+); (.+)([⟩\]])$/);
    if (!m) throw new Error(`no es un conjunto: «${t}»`);
    const a = num(m[2]), b = num(m[3]), ca = m[1] === '[', cb = m[4] === ']';
    if (!(a < b)) throw new Error(`intervalo al revés: «${t}»`);
    return v => (ca ? v >= a - 1e-9 : v > a + 1e-9) && (cb ? v <= b + 1e-9 : v < b - 1e-9);
  });
  return v => partes.some(p => p(v));
}
function lineal(t) {
  const s = String(t).replace(/−/g, '-').replace(/\s+/g, ''); let m = 0, b = 0;
  for (const tr of s.match(/[+-]?[^+-]+/g) || []) { if (/x$/.test(tr)) { const c = tr.slice(0, -1); m += c === '' || c === '+' ? 1 : c === '-' ? -1 : +c; } else b += +tr; }
  return [m, b];
}
const E = 1e-9;
const R = { '<': (a, b) => a < b - E, '>': (a, b) => a > b + E, '≤': (a, b) => a <= b + E, '≥': (a, b) => a >= b - E, '=': (a, b) => Math.abs(a - b) < E };
const GRILLA = []; for (let k = -6000; k <= 6000; k++) GRILLA.push(k / 60);
const sq = u => (u < -E ? NaN : Math.sqrt(Math.max(0, u)));
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'distancia': return { numero: Math.abs(d.p - d.q) };
    case 'evaluar': return { numero: Math.abs(d.p - d.q) - Math.abs(d.w) };
    case 'sin-barras': { const zona = d.mayor ? [d.c + 0.5, d.c + 3.7] : [d.c - 0.5, d.c - 3.7]; return { fn: x => Math.abs(d.alReves ? d.c - x : x - d.c), zona }; }
    case 'dos-barras': { const zona = d.zona === 'medio' ? [d.p + 0.4, d.q - 0.4] : d.zona === 'izq' ? [d.p - 0.5, d.p - 3.3] : [d.q + 0.5, d.q + 3.3]; return { fn: x => Math.abs(x - d.p) + d.op * Math.abs(x - d.q), zona }; }
    case 'lineal': return { set: x => R['='](Math.abs(d.p * x + d.q), d.k) };
    case 'dos-modulos': return { numero: GRILLA.filter(x => R['='](Math.abs(d.p * x + d.q), Math.abs(d.r * x + d.s))).reduce((a, b) => a + b, 0) };
    case 'con-x': return { set: x => R['='](Math.abs(d.p * x + d.q), d.m * x + d.c) };
    case 'cuadratica-abs': return { numero: GRILLA.filter(x => Math.abs(x * x - (d.t1 + d.t2) * Math.abs(x) + d.t1 * d.t2) < E).length };
    case 'adentro': return { set: x => R[d.rel](Math.abs(x - d.c), d.k) };
    case 'afuera': case 'k-especial': return { set: x => R[d.rel](Math.abs(d.p * x + d.q), d.k) };
    case 'enteros': { let n = 0; for (let t = -100; t <= 100; t++) if (R[d.rel](Math.abs(d.p * t - d.q), d.k)) n++; return { numero: n }; }
    case 'raiz-constante': return { set: x => R['='](sq(d.p * x + d.q), d.k) };
    case 'extrana': case 'aislar': return { set: x => R['='](sq(x + d.K), x + d.m) };
    case 'dos-raices': return { set: x => R['='](d.resta ? sq(x + d.pp) - sq(x) : sq(x + d.pp) + sq(x), d.d) };
    case 'menor': case 'mayor': case 'negativo': return { set: x => R[d.rel](sq(d.p * x + d.q), d.k) };
    case 'dos-raices-ineq': return { set: x => R[d.rel](sq(x + d.p), sq(d.q - x)) };
    default: throw new Error(d.tipo);
  }
}
const cumple = (V, texto) => {
  const t = String(texto);
  if (V.set) { const s = conjunto(t); return GRILLA.every(x => s(x) === V.set(x)); }
  if (V.fn) { const [m, b] = lineal(t); return V.zona.every(x => Math.abs(m * x + b - V.fn(x)) < 1e-9); }
  return Math.abs(num(t) - V.numero) < 1e-9;
};
function esperado(p) { const V = recalcular(p); return V.numero !== undefined ? V.numero : p.alternativas.find(a => cumple(V, a.texto)).texto; }
const igual = (e, valorG) => (typeof e === 'number' ? Math.abs(e - (typeof valorG === 'number' ? valorG : num(valorG))) < 1e-9 : e === String(valorG));
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), V = recalcular(p);
    const ok = p.alternativas.filter(a => cumple(V, a.texto));
    assert.equal(ok.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(ok[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.ok(n >= 2000);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las cinco ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con nivel 1 y nivel 3', () => {
  const teoria = require('../../contenido/teoria/algebra/valor-absoluto-y-radicales.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 1) && tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, muestra lo que da su error y no nombra una letra', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      assert.ok(e.includes(a.texto), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e), `semilla ${s}: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
    }
  }
});

test('un color por magnitud: la incógnita y la solución violeta, la distancia turquesa; ni carmín ni verde', () => {
  const COLOR = { x: 'f', k: 'i' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: intervalos ⟨a; b⟩, signo menos tipográfico, sin «1x», «+ −», «− −», «+ 0» ni «(−3)» tras una barra', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\b1x|\+ −|− −|\+ 0\b|− 0\b|\d-\d|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\.\d|\(−?\d+, |x − \(/.test(todo), `semilla ${s}: ${todo}`);
  }
});

test('datos: una lista de líneas cortas, sin la respuesta ni consejos, en 400 semillas', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}: sin datos`);
    for (const l of p.datos) {
      assert.ok(typeof l === 'string' && l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|No olvides)/.test(l), `semilla ${s}: consejo: ${l}`);
    }
    const c = p.alternativas.find(a => a.correcta).texto;
    if (/\d{2,}|[⟨[{]/.test(c)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/\|x − 2\| = −3\b|\|x − 1\| > 3\b|√\(x \+ 6\) = x\.|√\(x − 1\) ≥ −2\b|ellos.*\b2\b.*−3/.test(t), `semilla ${s}: ${t}`);
  }
});

test('nunca se queda sin cuatro alternativas (semillas 0 a 2000, y por idea)', () => {
  for (let s = 0; s < 2000; s++) assert.ok(gen.generar(s).alternativas.length >= 4);
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) assert.ok(gen.generar(s, { idea }).alternativas.length >= 4);
});

test('papel: 8 problemas de las cinco ideas, cada uno con sus datos', () => {
  assert.equal(papel.problemas.length, 8);
  for (const q of papel.problemas) assert.match(q.enunciado, / Datos: /, q.id);
  const ideas = new Set(papel.problemas.map((q, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 5);
});

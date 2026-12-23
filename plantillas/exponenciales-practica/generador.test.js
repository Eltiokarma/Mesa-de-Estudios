// Pruebas de «Exponenciales y logaritmos» (práctica): casos.json, un recálculo por otro camino en 600 problemas y en 400
// semillas por idea (se tantea con números en vez de despejar: se multiplica paso a paso, se cuentan las cifras del número
// entero completo, los enteros de un dominio se cuentan uno por uno), fugas, los tipos por idea, los colores, el recuadro
// «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const num = t => +String(t).replace(/^S\/ | (días|años)$/g, '').replace(/ /g, '').replace(/−/g, '-').replace(',', '.');
const busca = (cond, lo = -300, hi = 300) => { const l = []; for (let i = lo; i <= hi; i++) if (cond(i)) l.push(i); if (l.length !== 1) throw new Error(`${l.length} soluciones`); return l[0]; };
const cuenta = (cond, lo = -200, hi = 400) => { let n = 0; for (let i = lo; i <= hi; i++) if (cond(i)) n++; return n; };
const veces = (b, n) => { let z = 1; for (let i = 0; i < n; i++) z *= b; return z; };
const LG = (b, u) => (u > 0 ? Math.log(u) / Math.log(b) : NaN);
const casi = (a, b) => Math.abs(a - b) < 1e-9, seis = z => Math.round(z * 1e6) / 1e6;
function esperado(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'porciento': { let c = d.C; for (let i = 0; i < d.n; i++) c += (d.sube ? 1 : -1) * c * d.p / 100; return seis(c); }
    case 'base-puntos': return busca(b => b > 0 && d.k * veces(b, d.n) === d.y);
    case 'al-inicio': { let c = d.V; for (let h = d.T; h > 0; h -= d.p) c /= d.k; return c; }
    case 'entre-enteros': return busca(k => k >= 0 && veces(d.B, k) < d.N && veces(d.B, k + 1) > d.N, 0, 30);
    case 'tres-logs': return seis(2 * LG(d.B, d.M) + LG(d.B, d.N) - LG(d.B, d.Q));
    case 'cifras': return String(BigInt(d.b) ** BigInt(d.n)).length;
    case 'ln-raiz': return seis(Math.log(Math.exp(d.p) * Math.sqrt(Math.exp(d.q))));
    case 'dos-anios': { let c = d.C; for (let i = 0; i < 4; i++) c += c * d.r / 200; return seis(c); }
    case 'tiempo-e': return Math.round(d.l * 1000 / d.r) / 10;
    case 'evaluar': return seis(d.q + LG(d.B, d.X - d.h));
    case 'enteros-dominio': return cuenta(x => Number.isFinite(LG(10, x - d.a) - LG(10, d.b - x)));
    case 'base-corte': { const q = busca(z => d.x0 + z === 1); return busca(b => b > 1 && veces(b, d.e) === d.X + q); }
    case 'dos-lados': return busca(x => d.m * x + d.p === d.n * x + d.q);
    case 'logs-iguales': return busca(x => d.m * x + d.p === d.n * x + d.q && d.m * x + d.p > 0);
    case 'vida-media': { let c = d.C, t = 0; while (c > d.R) { c /= 2; t += d.h; } return t; }
    case 'mayor-entero': { let n = 0; while (veces(d.B, n + 1) < d.N) n++; return n; }
    case 'dia-meta': { let c = d.C, n = 0; while (c <= d.M) { c *= d.k; n++; } return n; }
    case 'enteros-log': return cuenta(x => { const L = LG(d.menor ? 1 / d.B : d.B, x - d.h), c = d.menor ? -d.k : d.k; return Number.isFinite(L) && (casi(L, c) ? d.cierra : d.menor ? L > c : L < c); });
    default: throw new Error(d.tipo);
  }
}
const igual = (e, valorG) => (typeof e === 'number' ? Math.abs(e - (typeof valorG === 'number' ? valorG : num(valorG))) < 1e-9 : e === String(valorG));
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), V = esperado(p);
    const ok = p.alternativas.filter(a => igual(V, a.texto));
    assert.equal(ok.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(ok[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.ok(n >= 2400);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con nivel 1 y nivel 3', () => {
  const teoria = require('../../contenido/teoria/algebra/exponenciales-y-logaritmos.js');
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

test('un color por magnitud: exponente naranja, número turquesa, base violeta; ni carmín ni verde', () => {
  const COLOR = { x: 'o', y: 'i', b: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: intervalos ⟨a; b⟩, signo menos tipográfico, sin «1x», «+ −», «− −», «+ 0»', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\b1x|\+ −|− −|\+ 0\b|− 0\b|\d-\d|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\.\d|\(−?\d+, /.test(todo), `semilla ${s}: ${todo}`);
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
    assert.ok(!/x² = 9|8 \+ 8\)|1 \+ 1\/n|= log₂ \(x − 3\)|log₂ \(x − 1\) \+ log₂|\(1\/2\)ˣ > 4/.test(t), `semilla ${s}: ${t}`);
  }
});

test('nunca se queda sin cuatro alternativas (semillas 0 a 2000, y por idea)', () => {
  for (let s = 0; s < 2000; s++) assert.ok(gen.generar(s).alternativas.length >= 4);
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) assert.ok(gen.generar(s, { idea }).alternativas.length >= 4);
});

test('papel: 8 problemas de las seis ideas, cada uno con sus datos', () => {
  assert.equal(papel.problemas.length, 8);
  for (const q of papel.problemas) assert.match(q.enunciado, / Datos: /, q.id);
  const ideas = new Set(papel.problemas.map((q, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 6);
});

// Auditoría (23 dic 2026): un precio no sale negativo ni nulo en ninguna alternativa, la cuenta lineal no queda a menos
// del 2 % de la correcta y un depósito no paga 60 % ni 100 % al año.
test('auditoría: precios positivos, distractores separados y tasas creíbles', () => {
  const soles = t => parseFloat(String(t).replace('S/ ', '').replace(/ /g, '').replace(',', '.').replace('−', '-'));
  for (let s = 0; s < 600; s++) for (const idea of ['exponencial', 'numero-e']) {
    const p = gen.generar(s, { idea });
    if (p._datos.tipo === 'porciento') {
      const c = soles(p.alternativas.find(a => a.correcta).texto);
      for (const a of p.alternativas) { const v = soles(a.texto); assert.ok(v > 0, `${s}: ${a.texto}`); assert.ok(a.correcta || Math.abs(v - c) >= 0.02 * c, `${s}: ${a.texto} contra ${c}`); }
    }
    if (p._datos.tipo === 'dos-anios') assert.ok(p._datos.r <= 40, `${s}: ${p._datos.r} % anual`);
  }
});

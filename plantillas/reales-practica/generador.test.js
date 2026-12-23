// Pruebas de «Números reales e intervalos» (práctica): casos.json, un recálculo propio en 600 problemas y otro por idea
// en 400 semillas (cada conjunto se rehace punto por punto en una grilla fina de números, con los extremos del problema y
// de las alternativas; los conteos, contando enteros uno por uno; cada alternativa se lee de su texto: un intervalo, una
// unión, ∅ o un número), fugas, los tipos por idea, los colores, los códigos de error, el recuadro «Datos», el papel y
// que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio: leer números y conjuntos ----
const num = t => { const s = String(t).trim().replace(/−/g, '-').replace(',', '.'); if (s === '-∞') return -Infinity; if (s === '+∞') return Infinity;
  const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
// Un conjunto escrito como texto → { pert, puntos }, o null si no es un conjunto bien escrito (∞ con corchete, al revés).
function leer(t) {
  t = String(t).trim();
  if (t === '∅') return { pert: () => false, puntos: [] };
  const puntos = [], partes = [];
  for (const p of t.split(' ∪ ')) {
    let m = p.match(/^\{(.+)\}$/);
    if (m) { const w = num(m[1]); if (!Number.isFinite(w)) return null; puntos.push(w); partes.push(x => Math.abs(x - w) < 1e-9); continue; }
    m = p.match(/^([⟨[])(.+); (.+)([⟩\]])$/);
    if (!m) return null;
    const a = num(m[2]), b = num(m[3]), ca = m[1] === '[', cb = m[4] === ']';
    if (Number.isNaN(a) || Number.isNaN(b) || !(a < b) || (a === -Infinity && ca) || (b === Infinity && cb)) return null;
    for (const w of [a, b]) if (Number.isFinite(w)) puntos.push(w);
    partes.push(x => (ca ? x >= a - 1e-9 : x > a + 1e-9) && (cb ? x <= b + 1e-9 : x < b - 1e-9));
  }
  return { pert: x => partes.some(q => q(x)), puntos };
}
const BASE = []; for (let k = -6000; k <= 6000; k++) BASE.push(k / 60);   // de −100 a 100
const dentro = (I, x) => (I.a === null || x > I.a || (I.ca && x === I.a)) && (I.b === null || x < I.b || (I.cb && x === I.b));
const ENT = []; for (let n = -80; n <= 80; n++) ENT.push(n);

function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'menor': return { texto: d.ns.reduce((m, x) => (x < m ? x : m)) };
    case 'signo': {   // la expresión es m − k·L: se prueba con parejas a < b
      const E = L => d.m - d.k * L, s = new Set();
      for (const [a, b] of [[-3, 2], [0, 1], [-7, -6.5], [4, 9]]) s.add(E(a) > E(b) ? '>' : E(a) < E(b) ? '<' : '=');
      assert.equal(s.size, 1); return { texto: [...s][0] };
    }
    case 'sumar': {   // x es a ± c si algún a de ⟨p1; q1⟩ deja a c en ⟨p2; q2⟩
      const { p1, q1, p2, q2, resta } = d;
      return { set: x => (resta ? Math.max(p1, x + p2) < Math.min(q1, x + q2) : Math.max(p1, x - q2) < Math.min(q1, x - p2)) };
    }
    case 'contar-suma': { const s = new Set(); for (let a = d.p1; a <= d.q1; a++) for (let c = d.p2; c <= d.q2; c++) s.add(a + c); return { numero: s.size }; }
    case 'escribir': return { set: x => dentro(d.I, x) };
    case 'rayo': return { set: x => ({ '<': x < d.k, '≤': x <= d.k, '>': x > d.k, '≥': x >= d.k })[d.rel] };
    case 'contar': return { numero: ENT.filter(n => dentro(d.I, n)).length };
    case 'suma-enteros': return { numero: ENT.filter(n => dentro(d.I, n)).reduce((s, n) => s + n, 0) };
    case 'inter': case 'union': case 'dif': {
      const A = x => dentro(d.A, x), B = x => dentro(d.B, x);
      return { set: { '∩': x => A(x) && B(x), '∪': x => A(x) || B(x), '−': x => A(x) && !B(x) }[d.op] };
    }
    case 'complemento': return { set: x => !(dentro(d.A, x) && dentro(d.B, x)) };
    case 'afin': case 'afin-neg': return { set: y => dentro(d.I, (y - d.m) / d.k) };
    case 'inverso': return { set: y => y > 0 && dentro(d.I, 1 / y) };
    case 'enteros': return { numero: ENT.filter(y => dentro(d.I, (y - d.m) / d.k)).length };
    case 'maximo': return { texto: d.S.cb ? d.S.b : 'No tiene máximo' };
    case 'supremo': { const xs = BASE.filter(x => dentro(d.A, x) || x === d.c); return { numero: Math.ceil(Math.max(...xs) - 1e-9) }; }
    case 'entre': return { entre: [d.p, d.q] };
    case 'sup-inf': { const xs = BASE.filter(x => dentro(d.A, x) || dentro(d.B, x)); return { numero: Math.ceil(Math.max(...xs) - 1e-9) + Math.floor(Math.min(...xs) + 1e-9) }; }
    default: throw new Error(d.tipo);
  }
}
// La grilla del problema: la base, más los extremos de todas las alternativas y sus vecinos cercanos.
function grilla(p) {
  const extra = p.alternativas.flatMap(a => (leer(a.texto) || { puntos: [] }).puntos);
  const g = new Set(BASE); for (const w of extra) for (const e of [-1e-4, 0, 1e-4]) g.add(w + e);
  return [...g];
}
function cumple(V, texto, G) {
  if (V.set) { const L = leer(texto); return !!L && G.every(x => L.pert(x) === V.set(x)); }
  if (V.entre) { const w = num(texto); return w > V.entre[0] && w < V.entre[1]; }
  if (V.texto !== undefined) return typeof V.texto === 'number' ? num(texto) === V.texto : texto === V.texto;
  return Math.abs(num(texto) - V.numero) < 1e-9;
}
function esperado(p) { const V = recalcular(p), G = grilla(p); const a = p.alternativas.find(x => cumple(V, x.texto, G)); return a ? a.texto : null; }
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual: (e, valorG) => (typeof valorG === 'number' ? num(e) === valorG : e === String(valorG)) });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), V = recalcular(p), G = grilla(p);
    const ok = p.alternativas.filter(a => cumple(V, a.texto, G));
    assert.equal(ok.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} ${plano(p.pregunta)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(ok[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.ok(n >= 2000);
});

test('toda alternativa que parece un conjunto está bien escrita (⟨a; b⟩, ∞ con ⟨ o ⟩), salvo la del error NR-08', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas) if (/[⟨[{∅]/.test(a.texto)) assert.ok(leer(a.texto) || (a.error && a.error.id === 'NR-08'), `semilla ${s}: «${a.texto}»`);
  }
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las cinco ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con nivel 1 y nivel 3', () => {
  const teoria = require('../../contenido/teoria/algebra/numeros-reales.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 1) && tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien, muestra su valor si es un número o un conjunto, y no nombra una letra', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      if (/\d/.test(a.texto)) assert.ok(e.includes(a.texto), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(!/\b(alternativa|opción|letra) [A-E]\b|\bla [A-E]\b/.test(e), `semilla ${s}: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
      assert.ok(/^(NR-\d\d|TRE-[A-Z-]+)$/.test(a.error.id), `semilla ${s}: código ${a.error.id}`);
    }
  }
});

test('un color por magnitud: el resultado violeta; ni carmín ni verde', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    for (const [k, vv] of Object.entries(p.variables)) { assert.equal(k, 'x'); assert.equal(vv.color, 'f', `semilla ${s}`); }
  }
});

test('notación: intervalos ⟨a; b⟩, signo menos tipográfico, sin «1x», «+ −», «− −», «+ 0» ni paréntesis de intervalo', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\b1x|\+ −|− −|\+ 0(?![\d,])|− 0(?![\d,])|\d-\d|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\.\d|\(−?\d+, |\(−?\d[\d,]*; |; [−+]?[\d,∞]+\)|\[−?\d+, /.test(todo), `semilla ${s}: ${todo}`);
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
    const p = gen.generar(s), t = `${plano(p.enunciado)} ${plano(p.pregunta)}`;
    assert.ok(!/entre 5 − a y 5 − b|cumplen x ≥ 4\.|A = ⟨−1; 3\] y B = ⟨3; |está en \[2; 5\]\. ¿En qué intervalo está 1\/x|S = ⟨0; 1⟩\./.test(t), `semilla ${s}: ${t}`);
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

// Auditoría del 23 dic: dos explicaciones que salían rotas.
test('explicaciones sin «entre 3 y 3 hay números» (tramos que se tocan) ni «Bien sumar 0» (m = 0), en 3000 semillas por idea', () => {
  let tocan = 0, sinM = 0;
  for (const idea of ['intervalos', 'acotar']) for (let s = 0; s < 3000; s++) {
    const p = gen.generar(s, { idea });
    for (const a of p.alternativas) {
      const e = (a.error && a.error.explicacion) || '';
      assert.ok(!/entre (\S+) y \1 hay/.test(e), `${idea} ${s}: ${e}`);
      assert.ok(!/Bien sumar 0\./.test(e), `${idea} ${s}: ${e}`);
      if (/no está en A ni en B; .* lo mete/.test(e)) tocan++;
      if (/Bien mirar los extremos de x/.test(e)) sinM++;
    }
  }
  assert.ok(tocan > 0 && sinM > 0, 'los dos casos se dan');
});

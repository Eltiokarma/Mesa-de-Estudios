// Pruebas de «Inecuaciones» (práctica): casos.json, un recálculo propio en 600 problemas y otro por idea en 400 semillas
// (se rehace cada desigualdad en una grilla fina de números, con los números del problema, y cada alternativa se lee de
// su texto: un intervalo, una unión, ∅, ℝ o un número), fugas, los tipos por idea, los colores de la unidad, los códigos
// de error, el recuadro «Datos» en 400 semillas, el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio: leer conjuntos y evaluar desigualdades ----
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
const REL = { '<': (a, b) => a < b - 1e-12, '>': (a, b) => a > b + 1e-12, '≤': (a, b) => a <= b + 1e-12, '≥': (a, b) => a >= b - 1e-12 };
const GRILLA = []; for (let k = -6000; k <= 6000; k++) GRILLA.push(k / 60);   // de −100 a 100
const enteros = (pred, lo = -60, hi = 60) => { const l = []; for (let n = lo; n <= hi; n++) if (pred(n)) l.push(n); return l; };
const prod = (l, v) => l.reduce((p, k) => p * (v - k.r) ** k.m, 1);
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'despejar': return { set: x => REL[d.rel](d.a * x + d.b, d.c) };
    case 'dos-lados': return { set: x => REL[d.rel](d.a1 * x + d.b1, d.a2 * x + d.b2) };
    case 'fracciones': return { set: x => REL[d.rel](x / d.m - x / d.n, d.c) };
    case 'doble': return { set: x => REL[d.r1](d.L1, d.q - d.d * x) && REL[d.r2](d.q - d.d * x, d.R) };
    case 'comun': { const [A, B] = [d.A, d.B].map(([a, b, c, rel]) => x => REL[rel](a * x + b, c)); return { set: x => A(x) && B(x) }; }
    case 'contar': { const [A, B] = [d.A, d.B].map(([a, b, c, rel]) => x => REL[rel](a * x + b, c)); return { numero: enteros(x => A(x) && B(x)).length }; }
    case 'minimo': if (d.maximo) { const l = enteros(n => d.F + d.p * n <= d.G, 0, 500); return { numero: l[l.length - 1] }; }
      return { numero: enteros(n => REL[d.mas ? '>' : '≥'](d.F + d.p * n, d.G), 0, 5000)[0] };
    case 'entero-unico': { const l = enteros(n => d.a1 * n - d.b1 > d.c1 && d.a2 * n + d.b2 < d.c2, -50, 200); assert.equal(l.length, 1); return { numero: l[0] }; }
    case 'factorizada': case 'desarrollada': case 'tres': case 'par': case 'invertido': case 'una-lineal': case 'dos-arriba':
      return { set: x => { const q = prod(d.den, x); return q !== 0 && REL[d.rel](d.sg * prod(d.num, x) / q, 0); } };
    case 'sin-raices': return { set: x => REL[d.rel](d.cs[0] * x * x + d.cs[1] * x + d.cs[2], 0) };
    case 'k-positivo': return { numero: enteros(k => [...GRILLA, -d.b / 2].every(x => x * x + d.b * x + k > 0), -10, 200)[0] };
    case 'enteros4': return { numero: enteros(x => REL[d.rel](prod(d.num, x), 0)).length };
    case 'restando': return { set: x => x !== d.q && REL[d.rel]((x + d.m) / (x - d.q), 1) };
    case 'enteros5': return { numero: enteros(x => { const q = prod(d.den, x); return q !== 0 && prod(d.num, x) / q <= 0; }).length };
    default: throw new Error(d.tipo);
  }
}
const cumple = (V, texto) => (V.set ? (s => GRILLA.every(x => s(x) === V.set(x)))(conjunto(texto)) : num(String(texto).replace(/ .*$/, '')) === V.numero);
// Para probarGenerador: el valor esperado como texto canónico o número.
function esperado(p) { const V = recalcular(p); return V.set ? p.alternativas.find(a => cumple(V, a.texto)).texto : V.numero; }
const igual = (e, valorG) => (typeof e === 'number' ? e === (typeof valorG === 'number' ? valorG : num(valorG)) : e === String(valorG));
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
  const teoria = require('../../contenido/teoria/algebra/inecuaciones.js');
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

test('un color por magnitud: la incógnita y la solución violeta, los coeficientes naranja, los puntos críticos turquesa', () => {
  const COLOR = { x: 'f', c: 'o', p: 'i' };
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    for (const [k, vv] of Object.entries(p.variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
  }
});

test('notación: intervalos ⟨a; b⟩, superíndices de verdad, signo menos tipográfico, sin «1x», «+ −», «− −» ni «+ 0»', () => {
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
    assert.ok(!/ −2x \+ 3 > 11| −2x > 8|2x \+ 3 > 7 y 3x − 1 ≤ 17|x² < 9|\(x \+ 2\)\(x − 1\)²\(x − 3\)|\(x − 1\)\/\(x \+ 2\) ≥ 0/.test(t), `semilla ${s}: ${t}`);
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

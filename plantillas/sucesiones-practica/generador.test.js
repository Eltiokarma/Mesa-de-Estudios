// Pruebas de «Sucesiones y series» (práctica): casos.json, un recálculo propio en 600 problemas y otro por idea en 400
// semillas (los términos se generan uno por uno, las sumas se hacen término a término con fracciones BigInt, los límites
// se miden con n enorme y las series sumando 400 términos; cada alternativa se lee de su texto), fugas, los tipos por
// idea, los colores de la unidad, los códigos de error, el recuadro «Datos», el papel y que la práctica no repite
// ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio: fracciones BigInt ----
const g = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
const Q = (n, d = 1) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const k = g(n, d); return [n / k, d / k]; };
const mas = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const lee = t => { const s = t.replace(/−/g, '-'); let m = s.match(/^(-?\d+)\/(\d+)$/); if (m) return Q(m[1], m[2]); m = s.match(/^(-?\d+)$/); return m ? Q(m[1]) : null; };
const igualQ = (t, q) => { const x = lee(t); return !!x && x[0] === q[0] && x[1] === q[1]; };
const cerca = (t, y) => { const x = lee(t); return !!x && Math.abs(Number(x[0]) / Number(x[1]) - y) < 1e-7; };

function verdad(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'pa-termino': { let a = d.a1; for (let i = 1; i < d.n; i++) a += d.d; return t => igualQ(t, Q(a)); }
    case 'pg-termino': { let a = d.a1; for (let i = 1; i < d.k; i++) a *= d.r; return t => igualQ(t, Q(a)); }
    case 'dos-terminos': {
      // Se busca la diferencia entera que lleva de A (lugar m) a B (lugar n), y se camina hasta el lugar k.
      let dd = null; for (let x = -50; x <= 50; x++) if (d.A + (d.n - d.m) * x === d.B) dd = x;
      let a = d.A; for (let i = d.m; i < d.k; i++) a += dd; return t => igualQ(t, Q(a));
    }
    case 'sn-termino': case 'tramo': {
      // Los términos uno por uno: el primero es S₁ y cada uno es lo que agrega a la suma.
      const S = k => d.p * k * k + d.q * k, term = k => (k === 1 ? S(1) : S(k) - S(k - 1));
      if (d.tipo === 'sn-termino') return t => igualQ(t, Q(term(d.m)));
      let s = 0; for (let k = d.m; k <= d.n; k++) s += term(k); return t => igualQ(t, Q(s));
    }
    case 'suma-pa': { let s = 0, a = d.a1; for (let i = 0; i < d.n; i++) { s += a; a += d.d; } return t => igualQ(t, Q(s)); }
    case 'tel-uno': { let s = Q(0); for (let k = 1; k <= d.n; k++) s = mas(s, Q(1, k * (k + 1))); return t => igualQ(t, s); }
    case 'tel-salto': { let s = Q(0); for (let i = 0; i < d.m; i++) { const k = 1 + i * d.d; s = mas(s, Q(1, k * (k + d.d))); } return t => igualQ(t, s); }
    case 'tel-dos': { let s = Q(0); for (let k = 1; k <= d.n; k++) s = mas(s, mas(Q(1, k), Q(-1, k + 2))); return t => igualQ(t, s); }
    case 'lim-cociente': { const n = 1e9, y = (d.a * n + d.b) / (d.c * n + d.d); return t => cerca(t, y); }
    case 'lim-grados': {
      const f = n => (d.a * n ** d.gn + d.b * n) / (d.c * n ** d.gd + d.e);
      const y6 = f(1e6), y8 = f(1e8);
      if (Math.abs(y8) > 50 * Math.abs(y6)) return t => t === 'no tiene límite';
      return t => { const x = lee(t); return !!x && Math.abs(Number(x[0]) / Number(x[1]) - y8) < 1e-6; };
    }
    case 'lim-potencias': { const n = 200, y = (d.p * d.b ** n + d.c ** n) / (d.b ** (n + 1) - d.c ** n); return t => cerca(t, y); }
    case 'rec-terminos': { let a = d.a1; for (let i = 1; i < d.k; i++) a = d.p * a + d.q; return t => igualQ(t, Q(a)); }
    case 'rec-fijo': { let a = d.a1; for (let i = 0; i < 300; i++) a = (d.j / d.k) * a + d.b; return t => cerca(t, a); }
    case 'rec-fibo': { const a = [d.a1, d.a2]; while (a.length < d.k) a.push(a[a.length - 1] + a[a.length - 2]); return t => igualQ(t, Q(a[d.k - 1])); }
    case 'serie-suma': { let s = 0; for (let n = 0; n < 400; n++) s += d.a * (d.p / d.q) ** n; return t => cerca(t, s); }
    case 'serie-cola': { let s = 0; for (let n = d.j; n < d.j + 400; n++) s += (1 / d.q) ** n; return t => cerca(t, s); }
    case 'serie-razon': return t => { const x = lee(t); if (!x) return false; const r = Number(x[0]) / Number(x[1]); if (Math.abs(r) >= 1) return false; let s = 0; for (let n = 0; n < 2000; n++) s += d.a * r ** n; return Math.abs(s - d.S) < 1e-6; };
    default: throw new Error(d.tipo);
  }
}

function esperado(p) { const ok = verdad(p); const a = p.alternativas.find(x => ok(x.texto)); return a ? a.texto : null; }
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual: (e, valorG) => e === valorG });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), ok = verdad(p);
    const buenas = p.alternativas.filter(a => ok(a.texto));
    assert.equal(buenas.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(buenas[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.equal(n, 2400);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con un tipo de examen', () => {
  const teoria = require('../../contenido/teoria/algebra/sucesiones-y-series.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien; las de números muestran lo que da su error', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      assert.match(a.error.id, /^SYS-/);
      if (/^−?\d+(\/\d+)?$/.test(a.texto)) assert.ok(e.includes(a.texto), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
    }
  }
});

test('el valor de cada distractor, recalculado desde su error', () => {
  const R = {
    'pa-termino|SYS-N-SIN-RESTA': d => Q(d.a1 + d.n * d.d), 'pa-termino|SYS-OLVIDA-A1': d => Q((d.n - 1) * d.d),
    'pg-termino|SYS-POT-N': d => Q(d.a1 * d.r ** d.k), 'pg-termino|SYS-SUMA-RAZON': d => Q(d.a1 + (d.k - 1) * d.r),
    'sn-termino|SYS-SN-ES-AN': d => Q(d.p * d.m * d.m + d.q * d.m),
    'suma-pa|SYS-SIN-MITAD': d => Q(d.n * (2 * d.a1 + (d.n - 1) * d.d)),
    'tramo|SYS-SN-TOTAL': d => Q(d.p * d.n * d.n + d.q * d.n),
    'tel-uno|SYS-QUEDA-ULTIMO': d => Q(1, d.n + 1), 'tel-salto|SYS-SIN-FACTOR': d => Q(d.m * d.d, 1 + d.m * d.d),
    'tel-dos|SYS-SOLO-INICIO': () => Q(3, 2),
    'lim-cociente|SYS-LIM-INDEP': d => Q(d.b, d.d), 'lim-cociente|SYS-LIM-N1': d => Q(d.a + d.b, d.c + d.d),
    'lim-potencias|SYS-POT-SIN-B': d => Q(d.p), 'lim-potencias|SYS-POT-OTRA': d => Q(d.p, d.c),
    'rec-fijo|SYS-FIJO-BETA': d => Q(d.b), 'rec-fijo|SYS-FIJO-A1': d => Q(d.a1),
    'serie-cola|SYS-COLA-PRIMERO': d => Q(1, d.q ** d.j), 'serie-cola|SYS-COLA-DESDE-0': d => Q(d.q, d.q - 1),
  };
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const fn = R[`${p._datos.tipo}|${a.error.id}`];
      if (fn) { assert.ok(igualQ(a.texto, fn(p._datos)), `${p._datos.tipo} ${s} ${a.error.id}: ${a.texto}`); n++; }
    }
  }
  assert.ok(n > 600, `recalculados: ${n}`);
});

test('colores: el término naranja, d y r turquesa, lo pedido violeta; ni carmín ni verde', () => {
  const COLOR = { a: 'o', d: 'i', X: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('texto: signo menos tipográfico, sin «+ −», «− −», «+ -», null, NaN, «_» ni «^»; sin «1n» ni «(2)⁷»', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos, ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\+ −|− −|\+ -|\d-\d|null|NaN|undefined|Infinity|\(\)|_|\^|(^|[^\d/])1n|\((\d+)\)[⁰¹²³⁴⁵⁶⁷⁸⁹]|\+ −\d/.test(todo), `semilla ${s}: ${todo}`);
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
    if (c.length > 2) assert.ok(!new RegExp(`(^|[^\\d/])${c.replace(/[/]/g, '\\/')}($|[^\\d/])`).test(p.datos.join(' ')), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/\b4, \?, 16|n² \+ 6n|1\/\(1 · 3\) \+ 1\/\(3 · 5\) \+ … \+ 1\/\(9 · 11\)|\(5n \+ 1\)\/\(n \+ 2\)|aₙ\/3 \+ 6|1 \+ 1\/2 \+ 1\/3/.test(t), `semilla ${s}: ${t}`);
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

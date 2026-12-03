// Pruebas de «Sistemas de ecuaciones» (práctica): casos.json, un recálculo propio en 600 problemas y otro por idea en
// 400 semillas (cada sistema se resuelve por sustitución, se clasifica por proporciones, los pares se cuentan en una
// grilla y cada fila se prueba en tres puntos; cada alternativa se lee de su texto), fugas, los tipos por idea, los
// colores de la unidad, los códigos de error, el recuadro «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio (el mismo del script de casos.json) ----
const E = 1e-9;
const num = t => { const s = String(t).replace(/^S\/ /, '').trim().replace(/−/g, '-').replace(',', '.'); const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
const paresDe = t => [...String(t).matchAll(/\((−?[\d,]+); (−?[\d,]+)(?:; (−?[\d,]+))?\)/g)].map(m => m.slice(1).filter(Boolean).map(num));
function valorExpr(expr, vars) {
  let s = expr.replace(/−/g, '-').replace(/²/g, '**2').replace(/,/g, '.').replace(/·/g, '*');
  s = s.replace(/(\d)([a-z(])/g, '$1*$2').replace(/([a-z)])([a-z(])/g, '$1*$2').replace(/([a-z)])(\d)/g, '$1*$2');
  return Function(...Object.keys(vars), `return (${s});`)(...Object.values(vars));
}
const cumpleEc = (ec, vars) => { const [i, d] = ec.split(' = '); return Math.abs(valorExpr(i, vars) - valorExpr(d, vars)) < E; };
function resolver2([a1, b1, c1], [a2, b2, c2]) {
  if (a1 !== 0) { const den = b2 - a2 * b1 / a1; if (Math.abs(den) < E) return null; const yy = (c2 - a2 * c1 / a1) / den; return [(c1 - b1 * yy) / a1, yy]; }
  const yy = c1 / b1; return [(c2 - b2 * yy) / a2, yy];
}
function tipo2([a1, b1, c1], [a2, b2, c2]) {
  if (a1 * b2 - a2 * b1 !== 0) return 'una';
  return a1 * c2 - a2 * c1 === 0 && b1 * c2 - b2 * c1 === 0 ? 'infinitas' : 'ninguna';
}
const cerca = (a, b) => Math.abs(a - b) < E;
// Devuelve una función texto → ¿cumple?
function verdad(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'comprobar': return o => paresDe(o).length === 1 && d.E.every(([a, b, c]) => cerca(a * paresDe(o)[0][0] + b * paresDe(o)[0][1], c));
    case 'en-la-recta': return o => cerca(d.a * d.p + d.b * num(o), d.c);
    case 'plantear': return o => o.split(' ; ').length === 2 && o.split(' ; ').every(e => cumpleEc(e, { x: d.px, y: d.py }));
    case 'hallar-coeficientes': return o => cerca(num(o), (d.C - d.B * d.q) / d.p + (d.C2 - d.A2 * d.p) / d.q);
    case 'reducir': case 'multiplicar-ambas': case 'cramer-x': case 'cramer-y': { const s = resolver2(...d.E); return o => cerca(num(o), d.pide === 'y' ? s[1] : s[0]); }
    case 'combinacion': { const s = resolver2(...d.E); return o => cerca(num(o), s[0] + s[1]); }
    case 'delta': { const [[a1, b1], [a2, b2]] = d.E; return o => num(o) === a1 * b2 - a2 * b1; }
    case 'sustituir': { const s = resolver2([-d.m, 1, d.n], [d.a, d.b, d.c]); return o => cerca(num(o), s[0]); }
    case 'planteo-2x2': { const s = resolver2([1, 1, d.N], [d.P1, d.P2, d.R]); return o => cerca(num(o), s[0] - s[1]); }
    case 'clasificar': { const t = tipo2(...d.E); return o => o === { una: 'Una solución', ninguna: 'Ninguna solución', infinitas: 'Infinitas soluciones' }[t]; }
    case 'ultima-fila': { const r = d.E[1][2] - d.k * d.E[0][2]; return o => o === `0 = ${String(r).replace('-', '−')}: ${r === 0 ? 'infinitas soluciones' : 'ninguna solución'}`; }
    case 'k-ninguna': return o => tipo2([num(o), d.b1, d.c1], [d.a2, d.b2, d.c2]) === 'ninguna';
    case 'k-infinitas': return o => num(o) === d.t * d.a2 + d.t * d.c2;
    case 'terna': return o => paresDe(o).length === 1 && d.F.every((cs, i) => cerca(cs.reduce((t, k, j) => t + k * paresDe(o)[0][j], 0), d.d[i]));
    case 'escalonado': { const zz = d.d[2] / d.F[2][2], yy = (d.d[1] - d.F[1][2] * zz) / d.F[1][1]; return o => cerca(num(o), d.d[0] - d.F[0][1] * yy - d.F[0][2] * zz); }
    case 'eliminar-x': { const [, b1, c1, d1] = d.R1, [a2, b2, c2, d2] = d.R2;
      return o => { const [i, dd] = o.split(' = '); return [[1, 2], [3, -1], [-2, 5]].every(([yy, zz]) => cerca(valorExpr(i, { y: yy, z: zz }), (b2 - a2 * b1) * yy + (c2 - a2 * c1) * zz)) && cerca(valorExpr(dd, {}), d2 - a2 * d1); }; }
    case 'planteo-3x3': return o => num(o) === (d.S - d.H) / 5;
    case 'suma-producto': case 'recta-parabola': {
      const sol = []; for (let x = -30; x <= 30; x++) for (let y = -60; y <= 90; y++) if (d.tipo === 'suma-producto' ? x + y === d.s && x * y === d.p : y === x * x + d.c && y === d.m * x + d.n) sol.push(`${x};${y}`);
      return o => { const l = paresDe(o).map(([x, y]) => `${x};${y}`); return l.length === sol.length && sol.every(s => l.includes(s)); };
    }
    case 'cuadrados': return o => num(o) === (d.s * d.s - d.R) / 2;
    case 'tangente': return o => cerca(d.m * d.m - 4 * (num(o) - d.n), 0);
    default: throw new Error(d.tipo);
  }
}

function esperado(p) { const ok = verdad(p); const a = p.alternativas.find(x => ok(x.texto)); return a ? a.texto : null; }
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual: (e, valorG) => (typeof valorG === 'number' ? Math.abs(num(e) - valorG) < 1e-9 : e === valorG) });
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

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con nivel 1 y nivel 3', () => {
  const teoria = require('../../contenido/teoria/algebra/sistemas-de-ecuaciones.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 1) && tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien y muestra lo que da su error', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      assert.ok(e.includes(a.texto), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
    }
  }
});

test('el valor de cada distractor numérico, recalculado desde su error', () => {
  const R = {
    'reducir|AL18': d => d.E[0][2] / (d.E[1][1] === -d.E[0][1] ? d.E[0][0] + d.E[1][0] : d.E[0][0] - d.E[1][0]),
    'reducir|TAL-OTRA-LETRA': d => resolver2(...d.E)[1], 'multiplicar-ambas|TAL-OTRA-LETRA': d => resolver2(...d.E)[0],
    'multiplicar-ambas|AL18': d => { const [[a1, b1, c1], [a2, b2, c2]] = d.E; return (c1 - c2) / (a2 * b1 - a1 * b2); },
    'sustituir|TAL-PARENTESIS': d => (d.c - d.n) / (d.a + d.b * d.m), 'sustituir|TAL-SUSTITUYE-PARTE': d => d.c / (d.a + d.b * d.m), 'sustituir|AL16': d => (d.c + d.b * d.n) / (d.a + d.b * d.m),
    'delta|TAL-SUMA-ASPA': d => d.E[0][0] * d.E[1][1] + d.E[1][0] * d.E[0][1], 'delta|TAL-ASPA-AL-REVES': d => d.E[1][0] * d.E[0][1] - d.E[0][0] * d.E[1][1],
    'cramer-x|TAL-COLUMNA': d => resolver2(...d.E)[1], 'cramer-x|TAL-ASPA-AL-REVES': d => -resolver2(...d.E)[0], 'cramer-y|TAL-COLUMNA': d => resolver2(...d.E)[0],
    'k-infinitas|AL18': d => d.t * d.a2 + d.c2, 'k-infinitas|TAL-PIDE-OTRA': d => d.t * d.a2,
    'planteo-3x3|TAL-MONEDAS-SOLES': d => d.S - d.H, 'cuadrados|TAL-OLVIDA-MITAD': d => d.s * d.s - d.R, 'cuadrados|TAL-SIGNO': d => (d.R - d.s * d.s) / 2,
    'tangente|TAL-OLVIDA-4': d => d.n + d.m * d.m, 'tangente|TAL-DOS-A': d => d.n + d.m * d.m / 2, 'tangente|TAL-SIGNO': d => d.n - d.m * d.m / 4,
  };
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const fn = R[`${p._datos.tipo}|${a.error.id}`];
      if (fn) { assert.ok(Math.abs(num(a.texto) - fn(p._datos)) < 1e-9, `${p._datos.tipo} ${s} ${a.error.id}: ${a.texto}`); n++; }
    }
  }
  assert.ok(n > 1000, `recalculados: ${n}`);
});

test('un color por incógnita: x naranja, y turquesa, z violeta; ni carmín ni verde', () => {
  const COLOR = { x: 'o', y: 'i', z: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('notación: signo menos tipográfico, sin «1x», «+ −», «− −», «+ 0», null ni NaN', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\b1[xyzk]\b|\+ −|− −|\+ 0\b(?!·)|− 0\b(?!·)|\d-\d|(^|[\s(=:,{;])-\d|\^\d|null|NaN|undefined|\(\)|\.\d/.test(todo), `semilla ${s}: ${todo}`);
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
    if (/\d{2,}|[(;]/.test(c)) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/2x \+ y = 16|4x − 3y = 17|2x \+ 4y = 10|2x \+ 2y \+ 2z = 12|xy = 21\b/.test(t), `semilla ${s}: ${t}`);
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

// Pruebas de «Inecuaciones con dos variables y programación lineal» (práctica): casos.json, un recálculo propio en 600
// problemas y otro por idea en 400 semillas (los vértices salen de cruzar las rectas de dos en dos y quedarse con los
// cruces que cumplen todo; los enteros, por fuerza bruta; cada alternativa se lee de su texto), fugas, los tipos por
// idea, los colores de la unidad, el recuadro «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio (el mismo del script de casos.json) ----
// >>> verdad
const EPS = 1e-9;
const liso = t => String(t).replace(/[   ]/g, ' ');
const aNum = s => { const m = s.replace(/\s/g, '').replace(/−/g, '-').replace(',', '.').match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
const numeros = t => (liso(t).replace(/(\d) (\d{3})\b/g, '$1$2').match(/−?\d+(?:,\d+)?(?:\/\d+)?/g) || []).map(aNum);
const punto = t => { const m = liso(t).match(/\((−?[\d,/]+); (−?[\d,/]+)\)/); return m ? [aNum(m[1]), aNum(m[2])] : null; };
const igual = (a, b) => Math.abs(a - b) < 1e-6;
const esPunto = P => o => { const q = punto(o); return !!q && igual(q[0], P[0]) && igual(q[1], P[1]); };
const esNum = x => o => { const n = numeros(o.replace(/u²/, '')); return n.length === 1 && igual(n[0], x); };
const CMP = { '≤': (u, c) => u <= c + EPS, '<': (u, c) => u < c - EPS, '≥': (u, c) => u >= c - EPS, '>': (u, c) => u > c + EPS };
const cumple = (R, P) => R.every(([a, b, op, c]) => CMP[op](a * P[0] + b * P[1], c));
function vertices(R) {
  const out = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const [a1, b1, , c1] = R[i], [a2, b2, , c2] = R[j], D = a1 * b2 - a2 * b1;
    if (Math.abs(D) < EPS) continue;
    const P = [(c1 * b2 - c2 * b1) / D, (a1 * c2 - a2 * c1) / D];
    if (cumple(R, P) && !out.some(q => igual(q[0], P[0]) && igual(q[1], P[1]))) out.push(P);
  }
  return out;
}
const NN = [[1, 0, '≥', 0], [0, 1, '≥', 0]];
const Z = (p, q) => P => p * P[0] + q * P[1];
const extremo = (V, z) => V.reduce((m, P) => (z(P) > z(m) ? P : m), V[0]);
function area(V) {
  const c = [V.reduce((t, P) => t + P[0], 0) / V.length, V.reduce((t, P) => t + P[1], 0) / V.length];
  const W = V.slice().sort((u, w) => Math.atan2(u[1] - c[1], u[0] - c[0]) - Math.atan2(w[1] - c[1], w[0] - c[0]));
  return Math.abs(W.reduce((t, P, i) => { const Q = W[(i + 1) % W.length]; return t + P[0] * Q[1] - Q[0] * P[1]; }, 0)) / 2;
}
function verdad(p) {
  const v = p._datos;
  switch (v.tipo) {
    case 'cumple': return o => { const P = punto(o); return CMP[v.s](v.a * P[0] + v.b * P[1], v.c); };
    case 'traducir': return o => liso(o) === `${v.p}x + ${v.q}y ${v.max ? '≤' : '≥'} ${v.T}`;
    case 'lado': { const origen = CMP[v.s](0, v.c), entra = v.s === '≤' || v.s === '≥';
      return o => liso(o) === `El lado ${origen ? 'del origen' : 'contrario al origen'}, ${entra ? 'con' : 'sin'} la recta`; }
    case 'contar-enteros': { let n = 0; for (let x = 0; x <= 40; x++) for (let y = 0; y <= 40; y++) if (v.a * x + v.b * y <= v.c) n++; return esNum(n); }
    case 'pertenece': return o => cumple(v.L, punto(o));
    case 'cruce': { const y = (v.t - v.s) / (v.b - 1); return esPunto([v.s - y, y]); }
    case 'cuantos-vertices': return esNum(vertices([...NN, [1, 1, '≤', v.s], [1, 0, '≤', v.m], [0, 1, '≤', v.n]]).length);
    case 'area': return esNum(area(vertices([...NN, [1, 1, '≤', v.s], [1, 0, '≤', v.m]])));
    case 'evaluar': return esNum(v.p * v.x0 + v.q * v.y0);
    case 'mismo-nivel': return o => { const P = punto(o); return igual(Z(v.p, v.q)(P), v.p * v.x0 + v.q * v.y0); };
    case 'mejor-plan': return esPunto(extremo(v.puntos, Z(v.p, v.q)));
    case 'corte-nivel': return esNum((v.p * v.x1 + v.q * v.y1) / v.q);
    case 'max-vertices': return esNum(Math.max(...v.V.map(Z(v.p, v.q))));
    case 'max-restricciones': return esPunto(extremo(vertices([...NN, [1, 1, '≤', v.s], [1, 0, '≤', v.m], [0, 1, '≤', v.n]]), Z(v.p, v.q)));
    case 'minimo': return esNum(Math.min(...vertices([[1, 1, '≥', v.s], [1, 0, '≤', v.m], [0, 1, '≤', v.n]]).map(Z(v.p, v.q))));
    case 'taller': return esNum(Math.max(...vertices([...NN, [v.a, 1, '≤', v.t], [1, 1, '≤', v.s]]).map(Z(v.p, v.q))));
    case 'empate': { const z = Z(v.p, v.q), max = Math.max(...v.V.map(z)), top = v.V.filter(P => igual(z(P), max));
      return o => (top.length === 2 ? liso(o).startsWith('En todo el lado') && top.every(P => liso(o).includes(`(${P[0]}; ${P[1]})`)) : liso(o) === `Solo en (${top[0][0]}; ${top[0][1]})`); }
    case 'sin-tope': { const min = Math.min(...vertices([[1, 0, '≥', 0], [0, 1, '≥', v.n0], [1, 1, '≥', v.s]]).map(Z(v.p, v.q)));
      return o => /^Mínimo/.test(liso(o)) && /sin máximo$/.test(liso(o)) && igual(numeros(o)[0], min); }
    case 'vacia': { const V = vertices([[1, 0, '≥', 0], [1, 1, '≤', v.a], [0, 1, '≥', v.b]]);
      return V.length ? esNum(Math.max(...V.map(Z(v.p, v.q)))) : o => /^No existe/.test(liso(o)); }
    case 'enteros': { let m = -Infinity; for (let x = 0; x <= 20; x++) for (let y = 0; y <= 20; y++) if (2 * x + y <= v.c1 && x + 2 * y <= v.c2) m = Math.max(m, v.p * x + v.q * y); return esNum(m); }
    default: throw new Error(`tipo sin verdad: ${v.tipo}`);
  }
}
// <<< verdad

function esperado(p) { const ok = verdad(p); const a = p.alternativas.find(x => ok(x.texto)); return a ? a.texto : null; }
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual: (e, valorG) => (typeof valorG === 'number' ? Math.abs(numeros(e)[0] - valorG) < 1e-9 : e === valorG) });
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
  assert.equal(n, 2000);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las cinco ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con un tipo de examen', () => {
  const teoria = require('../../contenido/teoria/algebra/programacion-lineal.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien y no pasa de 40 palabras', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    assert.equal(p.alternativas.length, 4);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^(Bien|Es cierto|Sería cierto)/, `semilla ${s}: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
      assert.ok(!/NaN|undefined|Infinity/.test(e + a.texto), `semilla ${s}: ${e}`);
    }
  }
});

test('colores: x naranja, y turquesa, Z violeta; ni carmín ni verde', () => {
  const COLOR = { x: 'o', y: 'i', Z: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('datos: una lista de líneas cortas, con su regla y sin la respuesta (400 semillas)', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s), correcta = p.alternativas.find(a => a.correcta).texto;
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}`);
    for (const l of p.datos) { assert.ok(l.split(/\s+/).length <= 22, `semilla ${s}: ${l}`); assert.ok(!/^(Recuerda|Ojo|Cuidado|No olvides|Primero)/.test(l)); }
    if (correcta.length > 3) assert.ok(!p.datos.some(l => l.includes(correcta)), `semilla ${s}: los datos traen la respuesta`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 1500; s++) { const t = plano([gen.generar(s).enunciado, gen.generar(s).pregunta]); for (const x of ['x − y ≥ 2', 'Z = 5x + 2y', 'x + y ≥ 6']) assert.ok(!t.includes(x), `semilla ${s}: ${t}`); }
});

test('papel: ocho problemas del generador, con datos y con las cinco ideas', () => {
  assert.equal(papel.problemas.length, 8);
  for (const pr of papel.problemas) assert.ok(/Datos: /.test(pr.enunciado) || Array.isArray(pr.datos), 'cada problema trae sus datos');
  const ideas = new Set(Array.from({ length: 8 }, (_, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 5);
});

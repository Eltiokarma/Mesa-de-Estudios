// Pruebas de «La gradería y la cadena»: casos.json (calculados aparte, con un script que no usa el generador), un recálculo
// independiente en 600 problemas (se recorre cada sucesión término a término, sin fórmulas), fugas, los tipos por idea,
// los colores de la unidad, la notación, el recuadro «Datos» en 400 semillas y el papel.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

// ---- Camino independiente: recorrer la sucesión ----
const sinEsp = t => String(t).replace(/[\s   ]/g, '');
const pa = (a, d, k) => { let x = a; for (let i = 1; i < k; i++) x += d; return x; };
const seguir2 = (t, k) => { const xs = t.slice(); const dd = (xs[2] - xs[1]) - (xs[1] - xs[0]); let dif = xs[xs.length - 1] - xs[xs.length - 2]; while (xs.length < k) { dif += dd; xs.push(xs[xs.length - 1] + dif); } return xs; };
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const frac = (a, b) => { const m = mcd(a, b); return b / m === 1 ? String(a / m) : `${a / m}/${b / m}`; };
function recalcular(p) {
  const d = p._datos;
  switch (d.tipo) {
    case 'termino': return String(pa(d.a, d.d, d.k));
    case 'cuantos': { let x = d.a, c = 1; while (x < d.u) { x += d.d; c++; } return String(c); }
    case 'dos-terminos': { const dd = (d.an - d.am) / (d.n - d.m); let x = d.am; for (let k = d.m; k < d.t; k++) x += dd; return String(x); }
    case 'suma-lista': { let s = 0; for (let x = d.a; x <= d.u; x += d.d) s += x; return String(s); }
    case 'tramo': { let s = 0; for (let x = d.m; x <= d.t; x++) s += x; return String(s); }
    case 'reparto': { let s = 0, x = d.a, c = 0; while (s < d.T) { s += x; x += d.d; c++; } return String(c); }
    case 'impares': { let s = 0; for (let x = 1; x <= d.U; x += 2) s += x; return String(s); }
    case 'cuadrados': { let s = 0; for (let x = 1; x <= d.n; x++) s += x * x; return String(s); }
    case 'sigma': { let s = 0; for (let k = 1; k <= d.n; k++) s += d.a * k * k + d.b * k; return String(s); }
    case 'siguiente': return String(seguir2(d.t, 6)[5]);
    case 'lugar': { const t = [1, 2, 3].map(k => d.p + (k - 1) * d.q + d.e * (k - 1) * (k - 2) / 2); return String(seguir2(t, d.k)[d.k - 1]); }
    case 'suma-2o': { const t = [1, 2, 3].map(k => d.p + (k - 1) * d.q + d.e * (k - 1) * (k - 2) / 2); return String(seguir2(t, d.k).reduce((u, x) => u + x, 0)); }
    case 'termino-pg': { let x = d.a; for (let i = 1; i < d.k; i++) x *= d.r; return String(x); }
    case 'suma-pg': { let x = d.a, s = 0; for (let i = 0; i < d.k; i++) { s += x; x *= d.r; } return String(s); }
    case 'periodos': { let x = d.P0; for (let t = d.H; t <= d.H * d.m; t += d.H) x *= 2; return String(x); }
    case 'suma-inf': { let s = 0, x = d.p; for (let i = 0; i < 4000; i++) { s += x; x *= d.qn / d.qd; } return `${Math.round(s)}cm`; }
    case 'decimal': { const per = String(d.d); const v = Number(`0.${per.repeat(16 / per.length)}`); for (let den = 1; den <= 99; den++) { const num = Math.round(v * den); if (Math.abs(num / den - v) < 1e-9) return frac(num, den); } return null; }
    case 'pelota': { let h = d.H, s = d.H; for (let i = 0; i < 4000; i++) { h *= d.qn / d.qd; s += 2 * h; } return `${Math.round(s)}m`; }
    default: throw new Error(`tipo sin recálculo: ${d.tipo}`);
  }
}
probarGenerador(gen, { semillas: 600, recalcular, igual: (a, b) => sinEsp(a) === sinEsp(b) });
probarFugas(gen, { grupo: p => p._datos.tipo });

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, c.idea ? { idea: c.idea } : undefined);
    assert.deepEqual(p._datos, c.entrada, 'el generador cambió: recalcula casos.json');
    assert.equal(sinEsp(p.respuesta.valor), sinEsp(c.esperado.respuesta));
  });
}

const TEORIA = require('../../contenido/teoria/aritmetica/sucesiones-y-series.js');
const IDEAS = TEORIA.ideas.map(i => i.id);
test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos', () => {
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), IDEAS);
  assert.equal(casos.casos.length, Object.values(gen.TIPOS_POR_IDEA).flat().length, 'un caso por tipo');
  for (const idea of IDEAS) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(`i${s}`, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...gen.TIPOS_POR_IDEA[idea]].sort(), `${idea}: no salen todos sus tipos`);
    assert.ok(gen.TIPOS_POR_IDEA[idea].some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('colores de la teoría (término naranja, paso turquesa, lugar carmín, suma violeta); sin verde', () => {
  const C = { o: TEORIA.colores.termino, i: TEORIA.colores.paso, h: TEORIA.colores.lugar, f: TEORIA.colores.suma };
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s);
    for (const [k, x] of Object.entries(p.variables)) assert.equal(x.color, C[k], `semilla ${s}: ${k}`);
  }
});

test('notación y cuentas: × y nunca «·»; sin NaN; alternativas razonables', () => {
  const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? x.t : String(x));
  for (let s = 0; s < 1000; s++) {
    const p = gen.generar(s);
    const todo = [[p.enunciado, p.pregunta, ...p.solucion].map(plano).join(' '), p.datos.join(' | '), p.alternativas.map(a => a.texto + ' | ' + (a.error ? a.error.explicacion : '')).join(' | ')].join(' | ');
    assert.ok(!/·|\*/.test(todo), `semilla ${s}: ${todo}`);
    assert.ok(!/NaN|undefined|null|Infinity|e\+/.test(todo), `semilla ${s}: ${todo}`);
    for (const a of p.alternativas) assert.ok(!/\d{8,}/.test(sinEsp(a.texto)), `semilla ${s}: alternativa ${a.texto}`);
  }
});

test('datos: una lista de líneas cortas, sin la respuesta, en 400 semillas', () => {
  const palabras = t => (t.match(/[\p{L}\p{N}]+/gu) || []).length;
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length);
    for (const l of p.datos) { assert.ok(typeof l === 'string' && l.length); assert.ok(palabras(l) <= 22, `«${l}» tiene ${palabras(l)} palabras`); assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate)/i.test(l)); }
    const c = sinEsp(p.respuesta.texto).replace(/cm$|m$/, '');
    if (/\d{2,}/.test(c)) assert.ok(!new RegExp(`(^|[^\\d,/])${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\d,/])`).test(p.datos.map(sinEsp).join('\n')), `semilla ${s}: los datos traen ${c}`);
  }
});

test('cada distractor da el valor de su error (rehecho aquí, en 600 semillas)', () => {
  for (let s = 0; s < 600; s++) {
    const p = gen.generar(s), d = p._datos, alt = id => p.alternativas.filter(a => a.error && a.error.id === id).map(a => sinEsp(a.texto));
    const tiene = (id, v) => { const xs = alt(id); if (xs.length) assert.ok(xs.includes(sinEsp(v)), `semilla ${s} (${d.tipo}): ${id} da ${xs}, no ${v}`); };
    if (d.tipo === 'termino') { tiene('AL34', d.a + d.k - 1); tiene('RM2', d.k * d.a); }
    if (d.tipo === 'cuantos') tiene('AL34', d.u - d.a + 1);
    if (d.tipo === 'tramo') tiene('AT-DESDE-UNO', d.t * (d.t + 1) / 2);
    if (d.tipo === 'impares') tiene('AT-ULTIMO-CUADRADO', d.U * d.U);
    if (d.tipo === 'cuadrados') tiene('AT-CUBO', d.n ** 3);
    if (d.tipo === 'termino-pg') tiene('E-MUL', d.a * d.r * (d.k - 1));
    if (d.tipo === 'periodos') { tiene('E-MUL', d.P0 * 2 * d.m); tiene('AT-ADITIVO', d.P0 * (d.m + 1)); }
    if (d.tipo === 'pelota') tiene('AT-SIN-CAIDA', `${2 * (d.H * d.qn / d.qd) / (1 - d.qn / d.qd)}m`);
  }
});

test('papel.json: 8 problemas de las seis ideas, con sus datos al final y su respuesta recalculada', () => {
  assert.equal(papel.problemas.length, 8);
  const ideas = new Set();
  papel.problemas.forEach((pr, i) => {
    const p = gen.generar(`papel-${i + 1}`);
    ideas.add(p._datos.idea);
    assert.match(pr.enunciado, /Datos: .+ Alternativas: /, pr.id);
    assert.ok(sinEsp(pr.respuesta).endsWith(sinEsp(recalcular(p))), `${pr.id}: ${pr.respuesta}`);
  });
  assert.deepEqual([...ideas].sort(), [...IDEAS].sort());
});

test('la práctica no repite las Predice de la teoría (12 asientos de 3 en 3; 3 de 4 en 4; 10 pisos; cadena de 1 con 3)', () => {
  for (let s = 0; s < 2000; s++) {
    const p = gen.generar(s), d = p._datos;
    if (d.tipo === 'termino') assert.ok(!(d.a === 12 && d.d === 3), `semilla ${s}`);
    if (d.tipo === 'suma-lista') assert.ok(!(d.a === 3 && d.d === 4), `semilla ${s}`);
    if (d.tipo === 'cuadrados') assert.notEqual(d.n, 10, `semilla ${s}`);
    if (d.tipo === 'suma-pg') assert.ok(!(d.a === 1 && d.r === 3 && d.k === 5), `semilla ${s}`);
  }
});

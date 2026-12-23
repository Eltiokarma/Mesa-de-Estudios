// Pruebas de «Petróleo y recursos naturales» (recursos-naturales-practica). En 400 semillas por idea, cada respuesta se
// rehace aparte: las numéricas, leyendo los números del enunciado y por otro camino (átomo por átomo, kilo por kilo); las
// de concepto, con tablas escritas a mano aquí.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const M = require('./motor.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const num = t => +t.replace(/ /g, '').replace(',', '.');
const nums = t => [...t.matchAll(/\d+(?: \d{3})*(?:,\d+)?/g)].map(m => num(m[0]));
const co = (x, d = 3) => { const [e, f] = String(+(+x).toFixed(d)).split('.'); return (e.length > 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : e) + (f ? `,${f}` : ''); };
const DIG = '₀₁₂₃₄₅₆₇₈₉', sub = k => (k === 1 ? '' : [...String(k)].map(c => DIG[+c]).join(''));
const ch = f => { const q = /^C([₀-₉]*)H([₀-₉]*)$/.exec(f), v = t => (t ? +[...t].map(d => DIG.indexOf(d)).join('') : 1); return [v(q[1]), v(q[2])]; };
const kg = f => { const [c, h] = ch(f); return 12 * c + h; };
const FORM = /C[₀-₉]*H[₀-₉]+/g;
const TRAMO = [['Gases', -1e9, 30], ['gasolina', 30, 200], ['queroseno', 150, 275], ['diésel', 250, 350], ['residuo', 350, 1e9]];
const SEPARA = /^(Recoger en un plato|Quitar por reposo|Destilar otra vez|Dejar salir|Filtrar la arena|Enfriar el vapor)/;
const ETAPA = [[/burbujas|imán|mesa inclinada|aire que entra a un tanque/, 'Concentrar'], [/le quita el oxígeno|reacciona con el PbO/, 'Reducir'], [/se deposita limpio|pasa a otro y las impurezas/, 'Refinar'], [/con aire/, 'Tostar']];
function esperado(p) {
  const q = plano(p.enunciado), pr = plano(p.pregunta), sinSub = q.replace(FORM, ' '), v = nums(sinSub);
  switch (p._datos.tipo) {
    case 'frac-plato': { const l = TRAMO.filter(x => v[0] >= x[1] && v[0] <= x[2]).map(x => x[0]).join(' y '); return l[0].toUpperCase() + l.slice(1); }
    case 'frac-proceso': { const si = p.alternativas.filter(a => SEPARA.test(a.texto) === /solo separa/.test(pr)); assert.equal(si.length, 1); return si[0].texto; }
    case 'craq-falta': { const [a, b] = q.match(FORM).map(ch); return `C${sub(a[0] - b[0])}H${sub(a[1] - b[1])}`; }
    case 'craq-masa': { const [g, x, y] = q.match(FORM); assert.equal(kg(g), kg(x) + kg(y)); return `${co(v[0] / kg(g) * kg(y))} kg`; }
    case 'oct-patron': { const iso = v[0] / 100 * v[1]; return `${co(/isooctano/.test(pr) ? iso : v[0] - iso)} mL`; }
    case 'oct-motor': return `La de ${co(Math.min(...v.slice(1).filter(x => !(x < v[0]))))}`;
    case 'oct-afirma': { const o = Math.max(...v), x = Math.min(...v); return /¿Qué afirma/.test(pr) ? `Detona igual que una mezcla con ${o} % de isooctano y ${100 - o} % de heptano` : `La de ${o} se puede comprimir más que la de ${x} sin que detone`; }
    case 'oct-mezcla': { let t = 0; const [a, oa, b, ob] = v; for (let i = 0; i < a; i++) t += oa; for (let i = 0; i < b; i++) t += ob; return `${co(t / (a + b))} octanos`; }
    case 'comb-o2': { const [c, h] = ch(q.match(FORM)[0]); let O = 0; for (let i = 0; i < c; i++) O += 2; for (let i = 0; i < h; i += 2) O += 1; return `${co(v[0] * O / 2)} mol`; }
    case 'comb-masa': { const f = q.match(FORM)[0]; return `${co(v[0] / kg(f) * ch(f)[0] * (12 + 32))} kg`; }
    case 'comb-co': { const [N, o] = v; for (let c = 0; c <= N; c++) if (c + 2 * (N - c) + 2 * N === 2 * o) return `${c} CO`; throw new Error(q); }
    case 'comb-parte': { const [N, pc] = v, x = N * pc / 100; return `${co((x * (1 + 2) + (N - x) * (2 + 2)) / 2)} mol`; }
    case 'mena-metal': { const [m, w, r] = v, roca = m - m * (100 - w) / 100; return `${co(roca - roca * (100 - r) / 100, 1)} kg`; }
    case 'mena-etapa': { const c = ETAPA.filter(([re]) => re.test(q)); return c[0][1]; }
    case 'mena-ley': { const [m, x, r] = v; for (const w of [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6]) if (Math.abs(m * w * r / 1e4 - x) < 1e-6) return `${co(w)} %`; throw new Error(q); }
    case 'mena-horno': { const [m, pc] = nums(q.replace('Fe₂O₃', '')), ox = m * pc / 100; return `${co(ox - ox * 3 * 16 / (2 * 56 + 3 * 16), 1)} kg`; }
  }
  throw new Error(p._datos.tipo);
}
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual: (a, b) => a === b });
probarFugas(gen, { semillas: 1900 });

test('por idea: 400 semillas con la respuesta rehecha y todos sus tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); assert.equal(esperado(p), p.respuesta.valor, `${idea} ${s}: ${plano(p.enunciado)}`); }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort());
  }
});
test('«Así se resuelve»: respuesta rehecha y ningún caso de «Ahora tú»', () => {
  for (const tipo of gen.TIPOS) {
    const enun = b => new Set(Array.from({ length: 250 }, (_, s) => { const o = M.construir(tipo, M.crear(`t${s}`), b); if (b === 'resuelve') assert.equal(esperado({ _datos: { ...o._datos, tipo }, enunciado: o.enunciado, pregunta: o.pregunta, alternativas: [{ texto: o.correcta }, ...o.errores.map(e => ({ texto: e.texto }))] }), o.correcta, tipo);
      return tipo === 'frac-proceso' ? o.correcta : plano([o.enunciado, o.pregunta]); }));
    const a = enun('ahoraTu'); assert.deepEqual([...enun('resuelve')].filter(x => a.has(x)), [], tipo);
  }
});
test('datos: líneas de 22 palabras o menos, sin consejos ni la respuesta numérica; nada de texto crudo', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    for (const l of p.datos) { assert.ok(l.split(/\s+/).length <= 22, l); assert.doesNotMatch(l, /^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|Primero)/); if (/\d/.test(c)) assert.ok(!l.includes(c), `${l} / ${c}`); }
    const todo = [plano(p.enunciado), plano(p.pregunta), ...p.solucion.map(plano), ...p.alternativas.map(a => a.error ? `${a.texto} ${a.error.explicacion}` : a.texto)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|\b1 (moléculas|carbonos)\b|\d\.\d|(^|\s)-\d|\bde el\b|\s{2}/, `${s}: ${todo}`);
  }
});
test('los errores con número valen lo que dice su código, rehechos aquí', () => {
  const E = {
    'craq-masa': d => { const gr = 14 * d.N + 2, al = 14 * d.a + 2, t = x => `${co(x, 1)} kg`; return { 'QM-OTRO-PRODUCTO': t(d.m / gr * al), 'QM-MITAD-MASA': t(d.m / 2), 'QM-MASA-IGUAL': t(d.m), 'QM-SOBRE-EL-OTRO': t(d.m / al * (gr - al)) }; },
    'oct-patron': d => { const t = x => `${co(x, 1)} mL`, iso = d.V * d.o / 100; return { 'QM-OCTANO-REFERENCIA': t(d.pide === 'isooctano' ? d.V - iso : iso), 'QM-MITAD': t(d.V / 2), 'QM-TODO': t(d.V), 'QM-SIN-VOLUMEN': t(d.pide === 'isooctano' ? d.o : 100 - d.o) }; },
    'oct-mezcla': d => { const t = x => `${co(x, 1)} octanos`; return { 'QM-PROMEDIO-SIMPLE': t((d.a + d.b) / 2), 'QM-PESOS-CRUZADOS': t((d.a * d.q + d.b * d.p) / (d.p + d.q)), 'QM-MAYOR': t(d.b), 'QM-MENOR': t(d.a) }; },
    'comb-o2': d => { const t = x => `${co(x)} mol`; return { 'QM-O2-SOLO-C': t(d.k * d.c), 'QM-O2-ATOMOS': t(d.k * (3 * d.c + 1)), 'QM-INCOMPLETA': t(d.k * (d.c + d.c + 1) / 2) }; },
    'comb-masa': d => { const u = d.m / (14 * d.c + 2), t = x => `${co(x, 1)} kg`; return { QA10: t(d.m), 'QM-UN-CO2': t(u * 44), 'QM-SOLO-CARBONO': t(u * 12 * d.c), 'QM-CO-POR-CO2': t(u * 28 * d.c), 'QM-AGUA': t(u * 9 * (2 * d.c + 2)) }; },
    'comb-parte': d => { const t = x => `${co(x, 1)} mol`, x = d.N * d.p / 100; return { 'QM-COMPLETA-SIEMPRE': t(2 * d.N), 'QM-TODO-CO': t(3 * d.N / 2), 'QM-SIN-LA-PARTE': t(2 * (d.N - x)), 'QM-PARTES-CRUZADAS': t(x * 2 + (d.N - x) * 3 / 2) }; },
    'mena-metal': d => { const t = x => `${co(x, 1)} kg`; return { 'QM-SIN-RECUPERACION': t(d.mt * d.w / 100), 'QM-LEY-PUREZA': t(d.mt * d.r / 100), 'QM-PORCENTAJE-SUMA': t(d.mt * (d.w + d.r) / 100), 'QM-PORCENTAJE-RESTA': t(d.mt * (d.r - d.w) / 100) }; },
    'mena-ley': d => { const t = x => `${co(x, 2)} %`; return { 'QM-SIN-RECUPERACION': t(100 * d.v / d.mt), 'QM-LEY-PUREZA': t(d.r), 'QM-PIERDE': t(100 - d.r) }; },
    'mena-horno': d => { const t = x => `${co(x, 1)} kg`, ox = d.m * d.p / 100; return { 'QM-SIN-LEY': t(d.m * 112 / 160), 'QM-OXIDO-UN-FE': t(ox * 56 / 160), 'QM-TODO-METAL': t(ox), 'QM-SOLO-OXIGENO': t(ox * 48 / 160) }; },
  };
  for (let s = 0; s < 2000; s++) { const p = gen.generar(s), f = E[p._datos.tipo]; if (!f) continue; const t = f(p._datos); for (const a of p.alternativas.filter(x => !x.correcta)) if (t[a.error.id]) assert.equal(a.texto, t[a.error.id], `${s} ${p._datos.tipo} ${a.error.id}`); }
});
test('casos.json: respuestas escritas a mano', () => {
  assert.equal(new Set(casos.casos.map(c => c.entrada.tipo)).size, gen.TIPOS.length);
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.entrada); assert.equal(`${plano(p.enunciado)} ${plano(p.pregunta)}`, c.problema); assert.equal(p.respuesta.valor, c.esperado.respuesta); }
});
test('ningún distractor numérico queda a menos del 2 % de la correcta', () => {
  const med = t => { const m = /^(\d[\d ]*(?:,\d+)?) (\S.*)$/.exec(t); return m ? [num(m[1]), m[2]] : null; };
  for (const tipo of gen.TIPOS) for (const b of ['ahoraTu', 'resuelve']) for (let s = 0; s < 300; s++) {
    const o = M.construir(tipo, M.crear(`dos|${s}`), b), c = med(o.correcta); if (!c) continue;
    for (const e of o.errores) { const x = med(e.texto); if (x && x[1] === c[1]) assert.ok(Math.abs(x[0] - c[0]) > 0.02 * c[0], `${tipo} ${s}: ${o.correcta} / ${e.texto}`); }
  }
});
test('el craqueo de la práctica conserva los átomos, y los resultados no se redondean', () => {
  for (const l of Object.values(M.CRAQ)) for (const [N, a] of l) { const [c, h] = [N - a, 2 * N + 2 - (2 * a + 2)]; assert.equal(M.CH(c, h), M.CH(c, 2 * c)); assert.ok(c >= 2); }
  for (let s = 0; s < 400; s++) for (const b of ['ahoraTu', 'resuelve']) { const d = M.construir('oct-mezcla', M.crear(s), b)._datos, v = (d.a * d.p + d.b * d.q) / (d.p + d.q); assert.ok(Math.abs(v * 10 - Math.round(v * 10)) < 1e-9, JSON.stringify(d)); }
});

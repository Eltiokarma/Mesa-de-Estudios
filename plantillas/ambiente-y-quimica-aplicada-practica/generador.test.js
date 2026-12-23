// Pruebas de «Ambiente y química aplicada» (ambiente-y-quimica-aplicada-practica). En 400 semillas por idea, cada respuesta
// se rehace aparte: las numéricas, leyendo los números del enunciado y con otro camino; las de concepto, con tablas
// escritas a mano aquí.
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
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', pot = k => `10${[...String(k)].map(c => SUP[+c]).join('')}`;
// Masas atómicas, para rehacer las masas molares desde la fórmula.
const AT = { H: 1, C: 12, O: 16, S: 32, Cl: 35.5, F: 19, Fe: 56, N: 14 }, DIG = '₀₁₂₃₄₅₆₇₈₉';
const masa = s => { let m = 0; for (const [, e, k] of s.matchAll(/(Cl|Fe|[HCOSFN])([₀-₉]*)/g)) m += AT[e] * (k ? +[...k].map(d => DIG.indexOf(d)).join('') : 1); return m; };
const PIEZA = { 'ácido láctico': 'C₃H₆O₃', glicina: 'C₂H₅NO₂', alanina: 'C₃H₇NO₂', 'ácido glicólico': 'C₂H₄O₃' };
const UNIDAD = { polietileno: 'CH₂=CH₂', polipropileno: 'CH₂=CH–CH₃', PVC: 'CH₂=CHCl', teflón: 'CF₂=CF₂', poliestireno: 'CH₂=CH–C₆H₅' };
const TAM = { '1 cm': 1e7, '1 mm': 1e6, '1 µm': 1e3, '100 nm': 100, '10 nm': 10, '1 nm': 1 };
const ORDEN = ['Llegan nitratos y fosfatos', 'Crecen muchas algas', 'Las algas mueren y se hunden', 'Las bacterias gastan el O₂', 'Los peces se asfixian'];
const busca = (tabla, q) => { const c = tabla.filter(([re]) => re.test(q)); assert.equal(c.length, 1, `${q}: ${c.length}`); return c[0][1]; };
function esperado(p) {
  const q = plano(p.enunciado), pr = plano(p.pregunta), v = nums(q), sinQ = q.replace(/[₀-₉]/g, '');
  switch (p._datos.tipo) {
    case 'aire-cadena': return busca([[/CFC/, 'Pérdida de ozono arriba'], [/SO₂|SO₃|HNO₃/, 'Lluvia ácida'], [/CO₂|metano/, 'Efecto invernadero'], [/NOₓ/, 'Smog fotoquímico']], q);
    case 'aire-reduce': return busca([[/pH|ácida/, 'SO₂ y NOₓ'], [/sol,? /, 'NOₓ y vapores orgánicos'], [/Antártida/, 'CFC'], [/temperatura media/, 'CO₂ y CH₄']], q);
    case 'aire-acido': { const m = v[0], mol = m / masa('SO₂'); return `${co(mol * masa('H₂SO₄'))} ${/ t de/.test(q) ? 't' : 'kg'}`; }
    case 'agua-etapa': return busca([[/disuelt|sal del/, 'Ninguna: está disuelto'], [/bacterias|virus|parásitos/, 'Desinfectar con cloro'], [/arena que arrastra|flóculos|hojas|grumos/, 'Sedimentar y filtrar']], q);
    case 'agua-falta': return busca([[/disuelto/, 'Un metal disuelto'], [/no usa cloro|no desinfecta|sin clorarla/, 'Microbios que no se ven'], [/no agrega coagulante|sin haber juntado|se quedó sin/, 'Arcilla fina que la enturbia']], q);
    case 'agua-cloro': { const [V, c, r] = v, mg = c * V - r * V; return V >= 1000 ? `${co(mg / 1000)} g` : `${co(mg)} mg`; }
    case 'eutro-orden': { const ref = /«(.+)»/.exec(pr)[1], i = ORDEN.indexOf(ref); return ORDEN[/después/.test(pr) ? i + 1 : i - 1]; }
    case 'eutro-vertido': { const si = p.alternativas.filter(a => /Desagüe|Fertilizante|Detergente|Estiércol|Guano|abonada|camal/.test(a.texto)); assert.equal(si.length, 1); return si[0].texto; }
    case 'eutro-oxigeno': { const w = nums(sinQ); return `${co((w[0] * w[1] - w[2]) / w[0])} mg/L`; }
    case 'flujo-vuelve': { const [T, a, b] = v; return `${co(T - T * (100 - a) / 100 - T * a / 100 * (100 - b) / 100, 1)} kg`; }
    case 'flujo-planta': { const [T, a, w] = v; return `${co(100 * w / (T - T * (100 - a) / 100), 1)} %`; }
    case 'flujo-necesita': { const [w, a, b] = v; let T = 0; for (let t = 50; t <= 2000; t += 50) if (Math.abs(t * a * b / 1e4 - w) < 1e-6) T = t; return `${co(T, 1)} kg`; }
    case 'poli-monomero': return UNIDAD[/cadena de (\S+)/.exec(q)[1]];
    case 'poli-adicion': return `${co(v[0] * masa(/, (C\S+?),/.exec(q)[1]))} g/mol`;
    case 'poli-condensa': { const k = Object.keys(PIEZA).find(x => q.includes(x)); let m = masa(PIEZA[k]); for (let i = 1; i < v[0]; i++) m += masa(PIEZA[k]) - masa('H₂O'); return `${co(m)} g/mol`; }
    case 'poli-grado': return co(nums(sinQ).pop() / masa(UNIDAD[/cadena de (\S+?),/.exec(q)[1]]), 0);
    case 'area-cubo': { const [a, k] = v; return `${co(k ** 3 * 6 * (a / k) ** 2)} cm²`; }
    case 'corrosion-caso': { const si = p.alternativas.filter(a => /salada|a medio|algodón|Lana|arena húmeda|playa/.test(a.texto)); assert.equal(si.length, 1); return si[0].texto; }
    case 'area-veces': { const [, g, c] = /de (1 \S+) de arista.*cubitos de (\d+ \S+),/.exec(q), k = TAM[g] / TAM[c]; return `${pot(Math.round(Math.log10(k ** 3 * (TAM[c] / TAM[g]) ** 2)))} veces`; }
    case 'oxido-masa': { const mol = v[0] / AT.Fe, o = mol * 1.5 * AT.O; return `${co(/oxígeno/.test(pr) ? o : v[0] + o, 1)} g`; }
  }
  throw new Error(p._datos.tipo);
}
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual: (a, b) => a === b });
probarFugas(gen, { semillas: 1900 });

test('las masas molares y las relaciones de los enunciados salen de las fórmulas', () => {
  assert.deepEqual(['SO₂', 'H₂SO₄', 'Fe₂O₃', 'CH₂=CH₂', 'CH₂=CHCl', 'CF₂=CF₂'].map(masa), [64, 98, 160, 28, 62.5, 100]);
  for (const [k, [m, , w]] of Object.entries(M.MONO)) assert.equal(masa(m), w, k);
  assert.deepEqual(Object.values(PIEZA).map(masa), [90, 75, 89, 76]);
});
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
      return /vertido|corrosion/.test(tipo) ? o.correcta : plano([o.enunciado, o.pregunta]); }));
    const a = enun('ahoraTu'), r = [...enun('resuelve')], rep = r.filter(x => a.has(x));
    if (/^flujo|cloro/.test(tipo)) assert.ok(rep.length === 0, `${tipo}: ${rep[0]}`); else assert.deepEqual(rep, [], tipo);
  }
});
test('datos: líneas de 22 palabras o menos, sin consejos ni la respuesta; nada de texto crudo', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    for (const l of p.datos) { assert.ok(l.split(/\s+/).length <= 22, l); assert.doesNotMatch(l, /^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|Primero)/); if (!/^aire-cadena|^aire-reduce|oxido/.test(p._datos.tipo)) assert.ok(!l.includes(c), `${l} / ${c}`); }
    const todo = [plano(p.enunciado), plano(p.pregunta), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|\b1 (kilos|piezas|uniones|aguas|cubitos|monómeros)\b|\d\.\d/, `${s}: ${todo}`);
    const valores = p.alternativas.map(a => a.texto); assert.equal(new Set(valores).size, valores.length);
  }
});
test('los errores con número valen lo que dice su código, rehechos aquí', () => {
  const E = {
    'aire-acido': d => { const t = x => `${co(x)} ${d.u}`; return { 'QM-MASA-IGUAL': t(d.m), 'QM-SO3': t(d.m / 64 * 80), 'QM-SOLO-S': t(d.m / 64 * 32), 'QM-DOS-MOLES': t(d.m / 64 * 196) }; },
    'eutro-oxigeno': d => { const t = x => `${co(x)} mg/L`, b = d.G / d.V; return { 'QM-O2-GASTADO': t(b), 'QM-O2-SUMA': t(d.c0 + b), 'QM-O2-SIN-CAMBIO': t(d.c0), 'QM-O2-MITAD': t(d.c0 - b / 2) }; },
    'flujo-vuelve': d => { const t = x => `${co(x, 1)} kg`; return { 'QM-RECICLAJE-ULTIMO': t(d.T * d.b / 100), 'QM-RECICLAJE-LLEGA': t(d.T * d.a / 100), 'QM-PROMEDIO': t(d.T * (d.a + d.b) / 200) }; },
    'poli-condensa': d => { const t = x => `${co(x)} g/mol`; return { 'QM-SIN-AGUA': t(d.N * d.M), BMH6: t(d.N * (d.M - 18)), 'QM-UNA-AGUA': t(d.N * d.M - 18) }; },
    'area-cubo': d => { const t = x => `${co(x)} cm²`, A = 6 * d.a ** 2; return { 'QM-AREA-CONSTANTE': t(A), 'QM-AREA-VOLUMEN': t(A * d.k ** 3), 'QM-AREA-CUADRADO': t(A * d.k ** 2) }; },
    'oxido-masa': d => (d.sub === 'oxido' ? { QA11: `${co(d.m - d.m / 56 * 24, 1)} g`, 'QM-OXIDO-UN-FE': `${co(d.m / 56 * 160, 1)} g`, 'QM-SOLO-OXIGENO': `${co(d.m / 56 * 24, 1)} g` } : { 'QM-MASA-TOTAL': `${co(d.m / 112 * 160, 1)} g`, 'QM-OXIDO-UN-FE': `${co(d.m / 56 * 48, 1)} g`, 'QM-OXIDO-UN-O': `${co(d.m / 112 * 16, 1)} g` }),
  };
  for (let s = 0; s < 2000; s++) { const p = gen.generar(s), f = E[p._datos.tipo]; if (!f) continue; const t = f(p._datos); for (const a of p.alternativas.filter(x => !x.correcta)) if (t[a.error.id]) assert.equal(a.texto, t[a.error.id], `${s} ${p._datos.tipo} ${a.error.id}`); }
});
test('casos.json: respuestas escritas a mano', () => {
  assert.equal(new Set(casos.casos.map(c => c.entrada.tipo)).size, gen.TIPOS.length);
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.entrada); assert.equal(`${plano(p.enunciado)} ${plano(p.pregunta)}`, c.problema); assert.equal(p.respuesta.valor, c.esperado.respuesta); }
});
// Auditoría (23 dic 2026)
test('ningún distractor numérico queda a menos del 2 % de la correcta', () => {
  const med = t => { const m = /^(\d[\d ]*(?:,\d+)?) (\S.*)$/.exec(t); return m ? [parseFloat(m[1].replace(/ /g, '').replace(',', '.')), m[2]] : null; };
  for (const tipo of gen.TIPOS) for (const b of ['ahoraTu', 'resuelve']) for (let s = 0; s < 300; s++) {
    const o = M.construir(tipo, M.crear(`dos|${s}`), b), c = med(o.correcta); if (!c) continue;
    for (const e of o.errores) { const x = med(e.texto); if (x && x[1] === c[1]) assert.ok(Math.abs(x[0] - c[0]) > 0.02 * c[0], `${tipo} ${s}: ${o.correcta} / ${e.texto}`); }
  }
});
test('agua-falta: toda planta sin cloro sí coagula (queda un solo riesgo), y el metal es un metal', () => {
  for (const b of ['ahoraTu', 'resuelve']) for (let s = 0; s < 200; s++) {
    const o = M.construir('agua-falta', M.crear(`falta|${s}`), b), e = plano(o.enunciado);
    if (o.correcta === 'Microbios que no se ven') assert.match(e, /coagula/, e);
    if (o.correcta === 'Un metal disuelto') assert.match(e, /plomo|cobre/, e);
  }
});
test('agua-cloro: lo que reaccionó en un solo litro va en miligramos', () => {
  for (let s = 0; s < 300; s++) { const o = M.construir('agua-cloro', M.crear(`cl|${s}`)), e = o.errores.find(x => x.id === 'QM-SIN-VOLUMEN'); if (e) assert.match(e.texto, / mg$/); }
});

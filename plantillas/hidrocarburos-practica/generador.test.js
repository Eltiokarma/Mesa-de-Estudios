// Pruebas de «Hidrocarburos» (hidrocarburos-practica). En 400 semillas por idea, cada respuesta se rehace aparte: un
// lector de fórmulas semidesarrolladas escrito aquí (grafo de átomos) cuenta átomos, enlaces, hibridación, grupos e
// isómeros sin usar plantillas/hidrocarburos/motor.js. Los nombres se comprueban al revés: del nombre sale la molécula.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const M = require('./motor.js');
const MH = require('../hidrocarburos/motor.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const DIG = '₀₁₂₃₄₅₆₇₈₉', sb = n => String(n).split('').map(d => DIG[d]).join('');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
// Lector propio: devuelve { at: [símbolo], en: [[i, j, orden]] } con todos los H puestos como átomos.
function leer(s) {
  const at = [], en = [];
  const nuevo = (t, con, o) => { at.push(t); if (con !== null) en.push([con, at.length - 1, o]); return at.length - 1; };
  function trozo(txt, previo, orden) {
    let i = 0, ult = previo, o = orden;
    const num = () => { let k = ''; while (DIG.includes(txt[i] || ' ')) k += DIG.indexOf(txt[i++]); return k ? +k : 1; };
    while (i < txt.length) {
      const c = txt[i];
      if (c === '–') { o = 1; i++; continue; } if (c === '=') { o = 2; i++; continue; } if (c === '≡') { o = 3; i++; continue; }
      if (c === '(') { let p = 1, j = i + 1; while (p) { if (txt[j] === '(') p++; if (txt[j] === ')') p--; j++; } const d = txt.slice(i + 1, j - 1); i = j; const k = num(); for (let q = 0; q < k; q++) trozo(d, ult, 1); continue; }
      const el = /^(Cl|Br|[CHOF])/.exec(txt.slice(i))[1]; i += el.length;
      if (el === 'C') { ult = nuevo('C', ult, o); o = 1; } else { const k = num(); for (let q = 0; q < k; q++) nuevo(el, ult, 1); }
    }
  }
  trozo(s, null, 1);
  return { at, en };
}
const vec = (m, i) => m.en.filter(e => e[0] === i || e[1] === i).map(e => [e[0] === i ? e[1] : e[0], e[2]]);
const cuenta = (m, x) => m.at.filter(a => a === x).length;
const CH = (c, h) => `C${c > 1 ? sb(c) : ''}H${h > 1 ? sb(h) : ''}`;
const fm = s => { const m = leer(s); return CH(cuenta(m, 'C'), cuenta(m, 'H')) + ['Cl', 'Br'].map(x => (cuenta(m, x) ? x + (cuenta(m, x) > 1 ? sb(cuenta(m, x)) : '') : '')).join(''); };
const valencias = m => m.at.forEach((a, i) => assert.equal(vec(m, i).reduce((t, v) => t + v[1], 0), { C: 4, H: 1, Cl: 1, Br: 1 }[a], `valencia de ${a}`));
const hib = (m, i) => { const o = vec(m, i).map(v => v[1]); return o.includes(3) || o.filter(x => x === 2).length === 2 ? 'sp' : o.includes(2) ? 'sp2' : 'sp3'; };
// Texto canónico de la rama que empieza en i viniendo de p: dos grupos son iguales si dan lo mismo.
const rama = (m, i, p) => `${m.at[i]}[${vec(m, i).filter(v => v[0] !== p).map(v => v[1] + rama(m, v[0], i)).sort().join()}]`;
const canon = m => m.at.map((a, i) => (a === 'C' ? rama(m, i, -1) : '')).sort().pop();
const tieneCT = s => { const m = leer(s); return m.en.some(([a, b, o]) => o === 2 && [[a, b], [b, a]].every(([x, y]) => { const g = vec(m, x).filter(v => v[0] !== y).map(v => rama(m, v[0], x)); return g.length === 2 && g[0] !== g[1]; })); };
const quirales = s => { const m = leer(s); return m.at.filter((a, i) => a === 'C' && vec(m, i).length === 4 && new Set(vec(m, i).map(v => rama(m, v[0], i))).size === 4).length; };
// Del nombre a la molécula (alcanos y alquenos o alquinos de cadena abierta con metil y etil; cicloalcanos, solo la fórmula).
function deNombre(nom) {
  const r = /(\d)?-?(?:metil)?(prop|but|pent|hex|hept|oct)(?:-(\d)-)?(ano|eno|ino)$/.exec(nom), L = { prop: 3, but: 4, pent: 5, hex: 6, hept: 7, oct: 8 }[r[2]], cola = nom.slice(0, nom.lastIndexOf(r[2] + (r[3] ? `-${r[3]}-` : '') + r[4]));
  const R = {}; for (const [, ns, q] of cola.matchAll(/([\d,]+)-(?:di|tri)?(metil|etil)/g)) for (const k of ns.split(',')) (R[k] = R[k] || []).push(q === 'metil' ? 1 : 2);
  const at = [], en = [], n = (con, o) => { at.push('C'); if (con !== null) en.push([con, at.length - 1, o]); return at.length - 1; };
  let u = null; for (let k = 1; k <= L; k++) u = n(u, r[3] && +r[3] === k - 1 ? (r[4] === 'eno' ? 2 : 3) : 1);
  for (const [k, l] of Object.entries(R)) for (const g of l) { const a = n(+k - 1, 1); if (g === 2) n(a, 1); }
  const m = { at, en }; for (let i = 0, N = at.length; i < N; i++) { const falta = 4 - vec(m, i).reduce((t, v) => t + v[1], 0); for (let q = 0; q < falta; q++) { at.push('H'); en.push([i, at.length - 1, 1]); } }
  return m;
}
const CICLO = { ciclohexano: 'C₆H₁₂', ciclopentano: 'C₅H₁₀', metilciclopentano: 'C₆H₁₂' };
const fNom = nom => { if (CICLO[nom]) return CICLO[nom]; const m = deNombre(nom); return CH(cuenta(m, 'C'), cuenta(m, 'H')); };
const H2 = { sp3: 'sp³, con ángulos de 109,5°', sp2: 'sp², con ángulos de 120°', sp: 'sp, con ángulos de 180°' };
const pl = (k, a, b) => `${k} ${k === 1 ? a : b}`, co = x => String(x).replace('.', ',');
// Aromáticos: enlaces π, carbonos, H y H de la cadena, a mano.
const AR = { tolueno: [6, 8], etilbenceno: [6, 10], estireno: [8, 8], propilbenceno: [6, 12], cumeno: [6, 12], alilbenceno: [8, 10] };
const EPI = { naftaleno: 10, estireno: 8, bifenilo: 12, tolueno: 6, fenilacetileno: 10, antraceno: 14, alilbenceno: 8, divinilbenceno: 10, etilbenceno: 6 };
function esperado(p) {
  const d = p._datos, bien = p.alternativas.find(a => a.correcta).texto, malas = p.alternativas.filter(a => !a.correcta).map(a => a.texto), unica = f => { assert.ok(malas.every(x => !f(x)), `otra alternativa también cumple: ${malas}`); assert.ok(f(bien)); return bien; };
  switch (d.tipo) {
    case 'hibridacion-carbono': { const m = leer(d.s); valencias(m); const cs = m.at.map((a, i) => i).filter(i => m.at[i] === 'C'); return H2[hib(m, cs[d.k])]; }
    case 'familia-formula': { const h = 2 * d.n + { alcano: 2, alqueno: 0, alquino: -2 }[d.tipoH]; if (d.sub === 'inversa') { assert.ok(plano(p.enunciado).includes(`${h} átomos`)); return `${d.n} carbonos`; } return CH(d.n, h); }
    case 'sigma-pi': { const m = leer(d.s); valencias(m); return `${m.en.length} σ y ${m.en.reduce((t, e) => t + e[2] - 1, 0)} π`; }
    case 'semi-molecular': valencias(leer(d.s)); return fm(d.s);
    case 'anillo-formula': return CH(d.n, 2 * d.n + 2 - 2 * d.q);
    case 'faltan-h': return pl((2 * d.n + 2 - d.h) / 2 - d.an, 'doble', 'dobles');
    case 'cual-aromatico': return unica(t => /C₆H₅–/.test(t));
    case 'electrones-pi': return `${EPI[d.nom.match(/(?:El )(\S+?),/)[1]]} electrones π`;
    case 'conteo-aromatico': return `${AR[d.k][0]} carbonos sp² y ${AR[d.k][1]} enlaces C–H`;
    case 'cual-isomero': return unica(t => { const x = leer(M.CH && t.replace(/\(CH₂\)([₀-₉])/g, (q, k) => Array(DIG.indexOf(k)).fill('CH₂').join('–'))); valencias(x); return fm(d.de) === `${CH(cuenta(x, 'C'), cuenta(x, 'H'))}` && canon(x) !== canon(leer(d.de)); });
    case 'nombre-cadena': { const m = leer(d.s); valencias(m); return unica(t => { if (/^metil(pent|hex)ano$/.test(t) || /2-metil-[34]-metil|^2-dimetil/.test(t)) return false; return canon(deNombre(t)) === canon(m) && t === MH.nombre(d.s).nombre; }); }
    case 'isomero-por-nombre': return unica(t => fNom(t) === fNom(d.de));
    case 'revisa-doble': return tieneCT(d.s) ? 'Sí: cada carbono del doble lleva dos grupos distintos' : 'No: un carbono del doble lleva dos grupos iguales';
    case 'cual-cis-trans': return unica(tieneCT);
    case 'carbono-quiral': return unica(t => quirales(t) > 0);
    case 'tipo-reaccion': { const [a, b] = d.ec.split(' → '); return /\bO₂/.test(a) ? 'Combustión' : / \+ HBr| \+ HCl/.test(b) ? 'Sustitución' : /=/.test(b) ? 'Eliminación' : 'Adición'; }
    case 'producto-adicion': { const h = 2 * d.n; return { 'Br₂': `${CH(d.n, h)}Br₂`, 'Cl₂': `${CH(d.n, h)}Cl₂`, HCl: `${CH(d.n, h + 1)}Cl`, HBr: `${CH(d.n, h + 1)}Br`, 'H₂O': `${CH(d.n, h + 2)}O` }[d.X]; }
    case 'moles-h2': { const m = leer(d.s); valencias(m); return `${(2 * cuenta(m, 'C') + 2 - cuenta(m, 'H')) / 2 * d.m} mol de H₂`; }
    case 'combustion-o2': return `${co((d.n + d.h / 4) * d.m)} mol de O₂`;
  }
  throw new Error(d.tipo);
}
const igual = (a, b) => a === b;
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual });
probarFugas(gen, { semillas: 1900 });

test('por idea: 400 semillas con la respuesta rehecha y todos sus tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); assert.equal(esperado(p), p.respuesta.valor, `${idea} ${s}`); }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort());
  }
});
test('las listas de «Así se resuelve» también, y no repiten ningún caso de «Ahora tú»', () => {
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) for (const tipo of tipos) {
    const enun = b => new Set(Array.from({ length: 200 }, (_, s) => { const o = M.construir(tipo, M.crear(`t${s}`), b); if (b === 'resuelve') { const al = [{ texto: o.correcta, correcta: true }, ...o.errores.map(e => ({ texto: e.texto }))]; assert.equal(esperado({ _datos: { ...o._datos, tipo, idea }, enunciado: o.enunciado, alternativas: al }), o.correcta, tipo); } return /cual-(arom|cis)|quiral/.test(tipo) ? o.correcta : plano(o.enunciado); }));
    const a = enun('ahoraTu'); for (const x of enun('resuelve')) assert.ok(!a.has(x), `${tipo}: ${x}`);
  }
});
test('datos: líneas de 22 palabras o menos, sin consejos ni la respuesta; nada de texto crudo', () => {
  for (let s = 0; s < 800; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    for (const l of p.datos) { assert.ok(l.split(/\s+/).length <= 22, l); assert.doesNotMatch(l, /^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|Primero)/); if (p._datos.tipo !== 'tipo-reaccion') assert.ok(!l.includes(c), `${l} / ${c}`); /* ahí los datos definen los cuatro tipos por igual */ }
    const todo = [plano(p.enunciado), plano(p.pregunta), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|\b1 (dobles|carbonos|enlaces|moléculas|pares)\b/, `${s}: ${todo}`);
  }
});
test('los errores con número valen lo que dice su código, rehechos aquí', () => {
  const g = d => { const m = leer(d.s), cc = m.en.filter(e => m.at[e[0]] === 'C' && m.at[e[1]] === 'C'), pi = m.en.reduce((t, e) => t + e[2] - 1, 0), mu = cc.filter(e => e[2] > 1).length; return { s: m.en.length, cc: cc.length, pi, mu, tri: cc.filter(e => e[2] === 3).length }; };
  const E = {
    'sigma-pi': d => { const q = g(d), t = (a, b) => `${a} σ y ${b} π`; return { 'QM-SIGMA-SIN-CH': t(q.cc, q.pi), 'QM-TODO-SIGMA': t(q.s + q.pi, 0), 'QM-PI-ELECTRONES': t(q.s, 2 * q.pi), 'QM-DOBLE-TODO-PI': t(q.s - q.mu, q.pi + q.mu), 'QM-SIGMA-SOLO-CH': t(q.s - q.cc, q.pi) }; },
    'moles-h2': d => { const q = g(d), t = k => `${k} mol de H₂`; return { 'QM-H2-UNO': t(d.m), 'QM-H2-SIN-MOL': t(q.pi), 'QM-H2-ATOMOS': t(2 * q.pi * d.m), 'QM-TRIPLE-UNO': t(q.mu * d.m), 'QM-H2-LINEAS': t((q.pi + q.mu) * d.m), 'QM-H2-UNO-MAS': t((q.pi + 1) * d.m) }; },
    'combustion-o2': d => { const t = k => `${co(k * d.m)} mol de O₂`; return { 'QM-O2-AGUA': t(d.n + d.h / 2), 'QM-O2-SOLO-C': t(d.n), 'QM-O2-ATOMOS': t(2 * d.n + d.h / 2), 'QM-O2-SIN-MOL': `${co(d.n + d.h / 4)} mol de O₂`, 'QM-O2-H-ENTERO': t(d.n + d.h), 'QM-O2-SOLO-H': t(d.h / 4) }; },
    'anillo-formula': d => { const b = 2 * d.n + 2; return { 'QM-ANILLO': CH(d.n, b), 'QM-ANILLO-UNO': CH(d.n, b - 2), 'QM-ANILLO-H': CH(d.n, b - d.q), 'QM-ANILLO-DE-MAS': CH(d.n, b - 2 * d.q - 2) }; },
  };
  for (let s = 0; s < 1500; s++) { const p = gen.generar(s), f = E[p._datos.tipo]; if (!f) continue; const t = f(p._datos); for (const a of p.alternativas.filter(x => !x.correcta)) if (t[a.error.id]) assert.equal(a.texto, t[a.error.id], `${s} ${p._datos.tipo} ${a.error.id}`); }
});
test('casos.json: respuestas escritas a mano', () => {
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.entrada); assert.equal(`${plano(p.enunciado)} ${plano(p.pregunta)}`, c.problema); assert.equal(p.respuesta.valor, c.esperado.respuesta); }
});

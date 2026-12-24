// Pruebas de «Biomoléculas y productos naturales» (biomoleculas-practica). Cada respuesta se rehace a partir del texto del
// problema, con otro camino: fórmulas sumadas átomo por átomo (se quitan los H y O del agua en vez de restar 18), péptidos
// como residuos más un agua, energía en kcal comparada con kJ y series de dobles leídas de la fórmula escrita.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const M = require('./motor.js');
const casos = require('./casos.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');

const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));
const texto = p => `${plano(p.enunciado)} ${plano(p.pregunta)}`;
const nm = t => Number(String(t).replace(/ /g, '').replace(',', '.'));
const u = x => `${String(x).replace(/\B(?=(\d{3})+$)/g, x >= 10000 ? ' ' : '')} u`;
// Otro lector de fórmulas: { C, H, O, N } y su masa.
const atomos = f => { const c = { C: 0, H: 0, O: 0, N: 0 }; let el = null, k = ''; const fin = () => { if (el) c[el] += k ? Number(k) : 1; k = ''; };
  for (const ch of f) { if ('CHON'.includes(ch)) { fin(); el = ch; } else k += '₀₁₂₃₄₅₆₇₈₉'.indexOf(ch); } fin(); return c; };
const pesa = c => 12 * c.C + c.H + 16 * c.O + 14 * c.N;
// Une moléculas quitando H₂O por cada unión, en átomos.
const unir = (fs, uniones) => { const c = { C: 0, H: 0, O: 0, N: 0 }; for (const f of fs) { const a = atomos(f); for (const k in c) c[k] += a[k]; } c.H -= 2 * uniones; c.O -= uniones; return c; };
const F_AZ = { glucosa: 'C₆H₁₂O₆', fructosa: 'C₆H₁₂O₆', galactosa: 'C₆H₁₂O₆', manosa: 'C₆H₁₂O₆', xilosa: 'C₅H₁₀O₅', arabinosa: 'C₅H₁₀O₅' };
const F_AC = { caprílico: 'C₈H₁₆O₂', cáprico: 'C₁₀H₂₀O₂', láurico: 'C₁₂H₂₄O₂', mirístico: 'C₁₄H₂₈O₂', palmítico: 'C₁₆H₃₂O₂', esteárico: 'C₁₈H₃₆O₂', araquídico: 'C₂₀H₄₀O₂', behénico: 'C₂₂H₄₄O₂',
  palmitoleico: 'C₁₆H₃₀O₂', oleico: 'C₁₈H₃₄O₂', linoleico: 'C₁₈H₃₂O₂', linolénico: 'C₁₈H₃₀O₂' };
// Masa de cada residuo (aminoácido menos H₂O), de tablas de residuos con masas enteras.
const RESIDUO = { Gly: 57, Ala: 71, Ser: 87, Pro: 97, Val: 99, Thr: 101, Leu: 113, Asp: 115, Phe: 147, Tyr: 163 };
const FAM = { cafeína: 'Alcaloide', nicotina: 'Alcaloide', quinina: 'Alcaloide', teobromina: 'Alcaloide', catequina: 'Polifenol', quercetina: 'Polifenol', resveratrol: 'Polifenol', licopeno: 'Carotenoide', luteína: 'Carotenoide',
  zeaxantina: 'Carotenoide', glicina: 'Ninguna de las tres', mentol: 'Ninguna de las tres', glucosa: 'Ninguna de las tres', limoneno: 'Ninguna de las tres' };
const serie = f => { let mejor = 0; for (const trozo of f.split(/–CH₂–/)) mejor = Math.max(mejor, (trozo.match(/=/g) || []).length); return mejor; };
const pl = (k, a, b) => `${k} ${k === 1 ? a : b}`;

function esperado(p) {
  const t = texto(p), d = p._datos;
  const unica = f => { const ok = p.alternativas.filter(a => f(a.texto)); assert.equal(ok.length, 1, `${t}: ${ok.length} alternativas valen`); return ok[0].texto; };
  switch (d.tipo) {
    case 'uniones-azucares': case 'enlaces-peptido': { const n = Number(t.match(/\d+/)[0]); let k = 0; for (let i = 1; i < n; i++) k++; return `${pl(k, 'enlace', 'enlaces')} y ${pl(k, 'agua', 'aguas')}`; }
    case 'masa-cadena': { const [, n, a] = t.match(/con (\d+) (\S+)s\./); return u(pesa(unir(Array(+n).fill(F_AZ[a]), n - 1))); }
    case 'azucares-desde-masa': { const [, a, m] = t.match(/solo de (\S+)s tiene masa molecular M = ([\d ,]+) u/); let n = 1; while (pesa(unir(Array(n).fill(F_AZ[a]), n - 1)) < nm(m)) n++; assert.equal(pesa(unir(Array(n).fill(F_AZ[a]), n - 1)), nm(m)); return `${n} ${a}s`; }
    case 'esteres-glicerol': { const k = { una: 1, dos: 2, tres: 3 }[t.match(/con (una|dos|tres) mol/)[1]]; return `${pl(k, 'éster', 'ésteres')}, ${pl(k, 'agua', 'aguas')} y ${pl(3 - k, 'OH libre', 'OH libres')}`; }
    case 'masa-grasa': { const q = [...t.matchAll(/(tres|dos|una)(?: moléculas)? de ácido ([^\s.]+)/g)].flatMap(([, k, a]) => Array({ una: 1, dos: 2, tres: 3 }[k]).fill(F_AC[a])); assert.equal(q.length, 3, t); return u(pesa(unir(['C₃H₈O₃', ...q], 3))); }
    case 'acido-desde-grasa': { const m = nm(t.match(/M = ([\d ,]+) u/)[1]); return unica(x => Object.values(F_AC).some(f => u(pesa(atomos(f))) === x && pesa(unir(['C₃H₈O₃', f, f, f], 3)) === m)); }
    case 'antes-y-despues': { const [n, q] = t.match(/\d+/g).map(Number), x = n - 1 - q; return x ? `Hidrólisis: entraron ${x} aguas` : 'Desnaturalización: no entró agua'; }
    case 'masa-peptido': return u(t.match(/péptido (\S+) es/)[1].split('–').reduce((s, a) => s + RESIDUO[a], 0) + 18);
    case 'varias-cadenas': { const [n, c] = t.match(/\d+/g).map(Number); let k = 0; const largo = Math.floor(n / c); for (let i = 0; i < c; i++) k += (i < n % c ? largo + 1 : largo) - 1; return `${k} enlaces`; }
    case 'vitamina-grupo': { const agua = /hidrosoluble|capa de agua/.test(plano(p.pregunta)); return unica(x => /vitamina (C|B)/.test(x) === agua); }
    case 'por-estructura': { const v = [...t.matchAll(/(el|la|El|La) ([^(;¿]+) \(vitamina [^)]+\)(?: tiene|,) (\d+) carbonos y (\d+) grupo/g)].map(x => [`${x[1][0].toUpperCase()}${x[1].slice(1)} ${x[2]}`, x[3] / x[4]]); assert.equal(v.length, 2, t);
      const ac = /mejor en aceite/.test(t); v.sort((a, b) => (ac ? b[1] - a[1] : a[1] - b[1])); return `${v[0][0]}: tiene ${ac ? 'más' : 'menos'} carbonos por cada OH`; }
    case 'energia-alimento': { const [c, pr, g] = t.match(/(\d+) g de carbohidratos, (\d+) g de proteínas, (\d+) g de grasas/).slice(1).map(Number), kj = (c + pr + g) * 17 + g * 20; assert.ok(Math.abs(kj / 4.184 - (4 * c + 4 * pr + 9 * g)) / kj < 0.02); return `${kj} kJ`; }
    case 'familia-por-rasgo': return FAM[t.match(/^(?:La|El) (\S+)/)[1]];
    case 'visible-o-no': return nm(t.match(/λ = (\d+)/)[1]) >= 400 ? 'Absorbe luz visible: tiene color' : 'Absorbe luz ultravioleta: es incolora';
    case 'mayor-lambda': { const m = Math.max(...p.alternativas.map(a => serie(a.texto))); return unica(x => serie(x) === m); }
  }
  throw new Error(d.tipo);
}
probarGenerador(gen, { semillas: 400, recalcular: esperado, igual: (a, b) => a === b });
probarFugas(gen, { semillas: 1800 });

test('por idea: 400 semillas con la respuesta rehecha y todos sus tipos', () => {
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 400; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); assert.equal(esperado(p), p.respuesta.valor, `${idea} ${s}`); }
    assert.deepEqual([...vistos].sort(), gen.TIPOS_POR_IDEA[idea].slice().sort());
  }
});
test('fórmulas y masas del motor contra la tabla propia', () => {
  assert.equal(M.AGUA, 18); assert.equal(M.GLICEROL, 92);
  for (const [k, a] of Object.entries(M.AZUCAR)) { assert.equal(a.f, F_AZ[k]); assert.equal(a.M, pesa(atomos(F_AZ[k]))); }
  for (const a of Object.values(M.GRASO)) { assert.equal(a.f, F_AC[a.nombre]); assert.equal(a.M, pesa(atomos(a.f))); const c = atomos(a.f); assert.equal((2 * c.C - c.H) / 2, a.d, `dobles de ${a.nombre}`); }
  for (const [k, a] of Object.entries(M.AMINO)) { assert.equal(a.M, RESIDUO[k] + 18, k); assert.equal(a.M, pesa(atomos(a.f)), k); }
});
test('poliacenos: cada C cumple sus cuatro enlaces', () => {
  for (const t of [[1], [2], [3], [2, 1], [1, 1, 1], [1, 2, 1], [4]]) {
    const f = M.polieno(t), c = f.split(/[–=]/), e = f.match(/[–=]/g) || [];
    c.forEach((x, i) => { const h = x === 'CH₂' ? 2 : 1, o = s => (s === '=' ? 2 : s === '–' ? 1 : 0); assert.equal(h + o(e[i - 1]) + o(e[i]), 4, `${f} ${i}`); });
    assert.equal(serie(f), Math.max(...t), f);
  }
});
test('las listas de «Así se resuelve» no repiten ningún caso de «Ahora tú»', () => {
  for (const tipos of Object.values(gen.TIPOS_POR_IDEA)) for (const tipo of tipos) {
    const enun = b => new Set(Array.from({ length: 300 }, (_, s) => { const o = M.construir(tipo, M.crear(`t${s}`), b); return `${o.enunciado.join('')}${o.pregunta.join('')}${tipo === 'mayor-lambda' ? o.correcta : ''}`; }));
    const a = enun('ahoraTu'); for (const x of enun('resuelve')) assert.ok(!a.has(x), `${tipo}: ${x}`);
  }
});
test('datos: líneas de 22 palabras o menos, sin consejos ni la respuesta; nada de texto crudo', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s), c = p.alternativas.find(a => a.correcta).texto;
    for (const l of p.datos) { assert.ok(l.split(/\s+/).length <= 22, l); assert.doesNotMatch(l, /^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|Primero)/); assert.ok(!l.includes(c), `${l} trae «${c}»`); }
    const todo = [texto(p), ...p.solucion.map(plano), ...p.alternativas.map(a => `${a.texto} ${a.error ? a.error.explicacion : ''}`)].join(' ');
    assert.doesNotMatch(todo, /[_^]|NaN|undefined|null|\d\.\d|—|\b1 (enlaces|aguas|ésteres|glucosas)\b/, `${s}: ${todo}`);
  }
});
test('casos.json: respuestas escritas a mano', () => {
  for (const c of casos.casos) { const p = gen.generar(c.semilla, c.entrada); assert.equal(texto(p), c.problema); assert.equal(p.respuesta.valor, c.esperado.respuesta); }
});
test('variedad: cada tipo llega a 8 casos distintos o más en «Ahora tú»', () => {
  for (const tipo of gen.TIPOS) { const v = new Set(Array.from({ length: 600 }, (_, s) => { const o = M.construir(tipo, M.crear(`v${s}`), 'ahoraTu'); return JSON.stringify([o.enunciado, o.pregunta, o.correcta, tipo === 'mayor-lambda' ? o.errores.map(e => e.texto) : 0]); })); assert.ok(v.size >= 8, `${tipo}: ${v.size}`); }
});

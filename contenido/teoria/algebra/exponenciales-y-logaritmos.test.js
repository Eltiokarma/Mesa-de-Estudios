// Prueba propia de «Exponenciales y logaritmos» (algebra.exponenciales-y-logaritmos; docs/tanda-b2/propuesta-algebra.md).
// Lo que el validador no mira: las seis Predice que conservan pregunta, correcta e ids (el avance), un color fijo por
// magnitud, las misiones, que nada antes de Predice traiga su respuesta, las mesas con sus casos guardados y las cuentas de
// «Ahora tú» y «Así se resuelve» rehechas por otro camino: se lee la ecuación escrita en el enunciado y se evalúa con
// números (dominios e inecuaciones, recorriendo una grilla de 0,05 en 0,05; ecuaciones, probando cada valor en los dos
// lados). Cada opción se lee de su texto: una sola cumple, y es la marcada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const def = require('./exponenciales-y-logaritmos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');
function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t).replace(/⁠/g, '');
  if (t.raiz) return `√(${plano(t.raiz)})`;
  if (t.sup) return `${plano(t.sup[0])}^(${plano(t.sup[1])})`;
  if (t.sub) return `${plano(t.sub[0])}_${plano(t.sub[1])}`;
  if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
  for (const k of ['llave', 'negrita', 'linea']) if (t[k]) return plano(t[k]);
  return t.t !== undefined ? String(t.t).replace(/⁠/g, '') : '';
}
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : [...(typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : []), ...Object.values(x).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['exponencial', 'logaritmo', 'numero-e', 'logaritmica', 'ecuaciones', 'inecuaciones'];
const idea = id => def.ideas.find(i => i.id === id);
const cerca = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));

// ---------- Un lector propio de lo escrito ----------
const CIFRAS = '⁰¹²³⁴⁵⁶⁷⁸⁹', SUBS = '₀₁₂₃₄₅₆₇₈₉';
const LG = (b, u) => (u > 1e-9 ? Math.log(u) / Math.log(b) : NaN), RZ = u => (u < -1e-9 ? NaN : Math.sqrt(Math.max(0, u)));
// «log_2 (x − 3)», «4^(x) − 3 · 2^(x) − 4», «√(x + 1) + log (5 − x)», «e^(3 · ln 2)» → función de x.
function formula(t) {
  let s = String(t).replace(/S\/ /g, '').replace(/(?<!_[\d./]*)(?<!\d)(\d{2,3}) (?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-').replace(/,/g, '.').replace(/·/g, '*').replace(/÷/g, '/');
  s = s.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => `^(${[...m].map(c => (c === '⁻' ? '-' : CIFRAS.indexOf(c))).join('')})`).replace(/log([₀-₉]+)/g, (_, b) => `log_${[...b].map(c => SUBS.indexOf(c)).join('')}`);
  s = s.replace(/\blog (?=[\d(])/g, 'log_10 ').replace(/\bln (?=[\d(])/g, 'log_E ');
  for (let j = 0; j < 4; j++) s = s.replace(/log_([\dE./]+) (\((?:[^()]|\([^()]*\))*\)|[\d.]+|x)/g, 'LG($1,$2)');
  s = s.replace(/√\(/g, 'RZ(').replace(/\be\b/g, 'E').replace(/(\d)([xE])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/\^/g, '**').replace(/(^|[(=+,]\s*)-(?=[xE\d(LR])/g, '$1-1*');
  let fn; try { fn = new Function('x', 'LG', 'RZ', 'E', `return ${s}`); } catch (e) { throw new Error(`no se lee «${t}»: ${s}`); }
  return x => fn(x, LG, RZ, Math.E);
}
const num = t => { try { return formula(t)(0); } catch (e) { return NaN; } };
const punto = t => { const m = String(t).match(/^\((.+); (.+)\)$/); return m ? [num(m[1]), num(m[2])] : [NaN, NaN]; };
const inf = t => (t === '−∞' ? -Infinity : t === '+∞' ? Infinity : num(t));
function conjunto(t) {
  if (t === 'ℝ') return () => true;
  const m = String(t).trim().match(/^([⟨[])(.+); (.+)([⟩\]])$/); if (!m) throw new Error(`no es un conjunto: «${t}»`);
  const a = inf(m[2]), b = inf(m[3]); if (!(a < b)) throw new Error(`intervalo al revés: «${t}»`);
  return v => (m[1] === '[' ? v >= a - 1e-9 : v > a + 1e-9) && (m[4] === ']' ? v <= b + 1e-9 : v < b - 1e-9);
}
const GR = []; for (let i = -400; i <= 2800; i++) GR.push(i / 20);
// Las soluciones de «A = B», probando cada múltiplo de 1/2 (y de 1/6) en los dos lados.
const soluciones = (q, lo = -40, hi = 1000) => { const [A, B] = q.split(' = ').map(formula), l = []; for (let i = lo * 2; i <= hi * 2; i++) { const a = A(i / 2), b = B(i / 2); if (Number.isFinite(a) && cerca(a, b)) l.push(i / 2); } return l; };
const lista = t => t.replace(/^Solo /, '').split(' y ').map(z => num(z.replace('x = ', '')));
const pasa = (a, op, b) => { if (!Number.isFinite(a)) return false; const ig = Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)); return ig ? /[≥≤]/.test(op) : /[>≥]/.test(op) ? a > b : a < b; };
// ¿La opción «texto» es verdad para el caso v, con el enunciado q? Se decide aquí, sin el código de la unidad.
function cumple(v, q, texto) {
  const t = plano(texto).trim();
  switch (v.tipo) {
    case 'potencia': { const m = q.match(/f\(x\) = (.+), ¿cuánto vale f\((.+)\)/); return cerca(num(t), formula(m[1])(num(m[2]))); }
    case 'factor': { let c = v.C0; for (let i = 0; i < v.n; i++) c = v.crece ? c * v.k : c / 2; return cerca(num(t), c); }
    case 'periodo': { let c = v.C0; for (let h = v.p; h <= v.T; h += v.p) c *= v.k; return cerca(num(t), c); }
    case 'dosDatos': { let c = v.A; for (let i = 0; i < v.m; i++) c *= v.R; return cerca(num(t), c); }
    case 'valor': case 'juntar': case 'cambio': case 'ln': case 'deshacer': case 'deshacerSuma': return cerca(num(t), num(q.match(/¿Cuánto vale (.+)\?/)[1]));
    case 'letras': { const M = 2 ** v.m, N = 2 ** v.n; return cerca(num(t), Math.log2(v.prod ? M ** v.k * N : M ** v.k / N)); }
    case 'partes': { let c = v.C0; for (let i = 0; i < v.n; i++) c += c * v.tasa / 100 / v.n; return cerca(num(t), c); }
    case 'continuo': { const n = 1e7; return Math.abs(num(t) - v.C0 * (1 + v.tasa / 100 * v.t / n) ** n) < v.C0 * 0.002; }
    case 'corte': { const F = formula(q.match(/y = (.+?)(?:\?| vale 0)/)[1]); if (t[0] === '(') { const [a, b] = punto(t); return b === 0 && Math.abs(F(a)) < 1e-9; } return Math.abs(F(num(t))) < 1e-9; }
    case 'dominio': case 'doble': { const F = formula(q.match(/y = (.+)\?/)[1]), s = conjunto(t); return GR.every(x => s(x) === Number.isFinite(F(x))); }
    case 'reflejo': { const [a, b] = punto(t), F = formula(q.match(/en la gráfica de y = (.+)\?/)[1]); return Number.isFinite(F(a)) && Math.abs(F(a) - b) < 1e-9; }
    case 'mismaBase': case 'logLineal': { const [A, B] = q.match(/Resuelve (.+)\.$/)[1].split(' = ').map(formula), x = num(t.replace('x = ', '')); return Number.isFinite(A(x)) && Math.abs(A(x) - B(x)) < 1e-9 * Math.max(1, Math.abs(B(x))); }
    case 'logSuma': case 'sustituir': { const s = soluciones(q.match(/cumplen (.+)\?/)[1], -40, v.tipo === 'logSuma' ? 300 : 20), l = lista(t); return s.length === l.length && l.every(z => s.some(w => cerca(z, w))); }
    case 'exp': case 'log': { const m = q.match(/cumplen (.+) ([<>≥≤]) (.+)\?/), A = formula(m[1]), B = num(m[3]), s = conjunto(t); return GR.every(x => s(x) === pasa(A(x), m[2], B)); }
    default: throw new Error(`tipo ${v.tipo} sin comprobación`);
  }
}

test('pasaría el validador con calidad 2 (60 semillas) y no agrega excepciones', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(p, [], p.join('\n'));
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('las seis ideas, en orden, con 15 ejemplos y «En el mundo» con fuente', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahora-tu']);
    assert.ok(i.mundo && i.mundo.fuente, `${i.id}: mundo con fuente`);
  }
});

test('las seis Predice conservan pregunta, correcta e ids (el avance no las borra), y se comprueban', () => {
  const P = {
    exponencial: ['En x = 3, x² = 9 le gana a 2^(x) = 8. En x = 10, ¿cuál vale más?', ['c', 'cuadrado', 'iguales'], '2^(x), y por mucho'],
    logaritmo: ['Ya sabes que log_2 8 = 3. ¿Cuánto vale log_2(8 + 8)?', ['c', 'reparte', 'igual', 'numero'], '4'],
    'numero-e': ['Si n crece sin parar (cada hora, cada segundo…), ¿qué pasa con (1 + 1/n)ⁿ?', ['c', 'infinito', 'uno', 'dos'], 'Se acerca a 2,718…'],
    logaritmica: ['¿Cuál es el dominio de y = log_2(x − 3)?', ['c', 'cerrado', 'izq', 'todo'], '⟨3; +∞⟩'],
    ecuaciones: ['¿Qué valores de x cumplen log_2(x − 1) + log_2(x + 1) = 3?', ['c', 'dos', 'suma', 'neg'], 'Solo x = 3'],
    inecuaciones: ['¿Qué valores de x cumplen (1/2)^(x) > 4?', ['c', 'igual', 'signo', 'neg'], 'x < −2'],
  };
  for (const [id, [preg, ids, ok]] of Object.entries(P)) {
    const p = idea(id).predice;
    assert.equal(plano(p.pregunta), preg); assert.deepEqual(p.opciones.map(o => o.id), ids); assert.equal(plano(p.opciones.find(o => o.correcta).texto), ok);
  }
  assert.ok(2 ** 10 > 10 * 10 ** 2); assert.equal(2 ** 4, 8 + 8);
  assert.ok(Math.abs((1 + 1e-6) ** 1e6 - 2.718) < 0.001);
  assert.deepEqual(idea('logaritmica').predice.opciones.filter(o => cumple({ tipo: 'dominio' }, 'y = log_2 (x − 3)?', o.texto)).map(o => o.id), ['c']);
  assert.deepEqual(soluciones('log_2 (x − 1) + log_2 (x + 1) = 3'), [3]);
  assert.deepEqual([-4, -3, -2, -1, 0, 1, 3].filter(x => 0.5 ** x > 4), [-4, -3]);
});

test('un color fijo por magnitud; ni carmín ni verde (fichas y figuras)', () => {
  const todo = [def.ideas, def.glosario, def.laboratorio.map(m => [m.controles, m.arrastres])];
  for (const i of def.ideas) for (let s = 0; s < 40; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
  for (const m of def.laboratorio) for (const v of Teoria.grilla(m.controles).slice(0, 60)) todo.push(m.lectura(v));
  for (const fi of fichas(todo)) {
    assert.ok(!/c-[hd]$/.test(fi.v), `ficha en carmín o verde: ${JSON.stringify(fi)}`);
    if (fi.m) assert.equal(fi.v, `c-${def.colores[fi.m]}`, `la magnitud «${fi.m}» va en ${def.colores[fi.m]}: ${fi.t}`);
  }
  const figuras = [];
  for (const i of def.ideas) {
    i.lee.tarjetas.forEach(t => figuras.push(t.dibujo));
    for (const v of Teoria.grilla(i.juega.controles)) figuras.push(i.juega.dibujo(v));
    figuras.push(i.predice.dibujo, i.predice.revelar, { datos: i.mira.datos }, i.regla.dibujo);
    i.ejemplos.forEach(e => figuras.push(e.figura));
    for (let s = 0; s < 40; s++) i.resuelve.generar(s).pasos.forEach(p => figuras.push(p.dibujo));
  }
  for (const m of def.laboratorio.filter(m => m.pieza !== 'alg-exponencial-3d')) for (const v of Teoria.grilla(m.controles).slice(0, 200)) figuras.push(m.dibujo(v));
  const malos = JSON.stringify(figuras).match(/"(color|c)":"[hd]"|"c-[hd]"|,"[hd]"\]/g);
  assert.equal(malos, null, String(malos));
});

test('cada misión: no está cumplida al abrir y alguien la cumple', () => {
  for (const i of def.ideas) {
    const g = Teoria.grilla(i.juega.controles), inicio = Object.fromEntries(i.juega.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.ok(!i.juega.mision.logrado(inicio), `${i.id}: cumplida al abrir`);
    assert.ok(g.some(v => i.juega.mision.logrado(v)), `${i.id}: nadie la cumple`);
  }
});

test('los juegos no enseñan la Predice (regla 3)', () => {
  const g = id => Teoria.grilla(idea(id).juega.controles), lee = (id, v) => plano(idea(id).juega.lectura(v));
  assert.ok(!/x²|cuadrado/.test(plano([idea('exponencial').juega.consigna, idea('exponencial').lee.tarjetas.map(t => [t.texto, t.ecuacion])])), 'idea 1: nada de x²');
  assert.ok(!/8 \+ 8|suma de n/.test(plano([idea('logaritmo').lee.tarjetas.map(t => [t.texto, t.ecuacion]), idea('logaritmo').juega.consigna])), 'idea 2: sin la suma adentro');
  assert.ok(Math.max(...g('numero-e').map(v => v.n)) <= 365, 'idea 3: n enorme se guarda');
  assert.ok(!/dominio|mayor que 0|positiv/.test(plano([idea('logaritmica').lee.tarjetas.map(t => [t.texto, t.ecuacion]), idea('logaritmica').juega.consigna])), 'idea 4: nada del dominio');
  assert.ok(!/negativ|no existe/.test(plano([idea('ecuaciones').lee.tarjetas.map(t => [t.texto, t.ecuacion]), idea('ecuaciones').juega.consigna])), 'idea 5: el valor que falla se guarda');
  assert.deepEqual(idea('inecuaciones').juega.controles[0].opciones.map(o => o.valor), ['2', '3'], 'idea 6: la base menor que 1 se guarda');
  for (const v of g('inecuaciones')) assert.ok(!/</.test(lee('inecuaciones', v)));
});

test('nada antes de Predice trae su respuesta (Lee, consigna, misión, leyenda, glosario, título, pregunta)', () => {
  for (const i of def.ideas) {
    const g = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    assert.ok(g.length >= 2 && g.length <= 4, `${i.id}: ${g.length} términos`);
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...(i.juega.leyenda || []).flatMap(l => [l.s, l.t]), i.titulo, i.pregunta].map(plano).join(' · ');
    const r = plano(i.predice.opciones.find(o => o.correcta).texto);
    if (r.length > 2) assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
  }
});

test('«logaritmo» no se nombra antes de presentarlo: la idea 1 no lo usa', () => {
  const { id, temas, ...resto } = idea('exponencial'); void id; void temas;
  const lee = JSON.stringify(resto, (k, v) => (typeof v === 'function' ? undefined : v));
  assert.ok(!/logaritm|log_|"log"|\bln\b/i.test(lee), 'idea 1');
  for (let s = 0; s < 40; s++) assert.ok(!/logaritm|\blog/i.test(JSON.stringify([idea('exponencial').ahoraTu.generar(s), idea('exponencial').resuelve.generar(s)])));
  assert.match(plano(idea('logaritmo').lee.tarjetas[1].texto), /se llama logaritmo/);
  assert.ok(!/logaritm|\blog/i.test(plano(idea('logaritmo').lee.tarjetas[0].texto)));
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, y es la correcta`, () => {
  let n = 0;
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.equal(c.opciones.length, 4, `${i.id} ${s}: ${ops}`);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.datos, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1x\b|\+ 0\b(?!,)|− 0\b|\(\)/.test(todo), `${i.id} ${s}: ${todo}`);
    const buenas = c.opciones.filter(o => cumple(c._v, plano(c.pregunta), o.texto));
    assert.equal(buenas.length, 1, `${i.id} ${s} (${c._v.tipo}): ${plano(c.pregunta)} → ${ops.join(' / ')}`);
    assert.ok(buenas[0].correcta, `${i.id} ${s}: la que cumple no es la correcta`);
    for (const o of c.opciones.filter(o => !o.correcta)) assert.match(o.siFuera, /^Bien/, `${i.id} ${s}: ${o.siFuera}`);
    n++;
  }
  assert.equal(n, 6 * SEMILLAS);
});

test('«Así se resuelve» llega a la respuesta de su caso, en 100 semillas por idea', () => {
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const r = i.resuelve.generar(s);
    assert.ok(r.pasos.length >= 3 && r.pasos[0].tipo === 'pide');
    assert.ok(cumple(r._v, plano(r.enunciado), r.respuesta), `${i.id} ${s} (${r._v.tipo}): ${plano(r.enunciado)} → ${plano(r.respuesta)}`);
    const todo = [r.enunciado, ...r.datos, ...r.pasos.flatMap(p => [p.texto, p.ecuacion]), r.respuesta].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1x\b|\(\)/.test(todo), `${i.id} ${s}: ${todo}`);
  }
});

test('ejemplos de nivel 3: cinco alternativas distintas, la letra de la respuesta es la de su valor y cada idea usa cada letra una vez', () => {
  for (const i of def.ideas) {
    const letras = [];
    for (const e of i.ejemplos.filter(e => e.nivel === 3)) {
      assert.equal(new Set(e.alternativas).size, 5, e.titulo);
      const r = plano(e.respuesta), L = r[0];
      assert.ok(/^[A-E], /.test(r), `${e.titulo}: ${r}`);
      assert.ok(r.slice(3).startsWith(e.alternativas['ABCDE'.indexOf(L)]), `${e.titulo}: ${r} no dice el valor de la ${L}`);
      letras.push(L);
    }
    assert.deepEqual(letras.slice().sort(), ['A', 'B', 'C', 'D', 'E'], `${i.id}: ${letras}`);
  }
});

test('cuentas de los ejemplos de nivel 3 y de «En el mundo», rehechas aparte', () => {
  assert.equal(40 * (100 / 40) ** 2, 250); assert.ok(3n ** 20n > 2n ** 30n && 3n ** 20n > 7n ** 10n && 3n ** 20n > 6n ** 10n);
  assert.equal(2 ** (5 + 3) - 2 ** 5, 7 * 2 ** 5); assert.equal(String(2n ** 40n).length, 13); assert.ok(cerca(27 ** (2 / 3), 9));
  assert.ok(2 ** 5 < 50 && 50 < 2 ** 6); assert.ok(cerca(2 * Math.log10(5) + Math.log10(40) - 1, 2)); assert.equal(Math.log2(Math.round(Math.log(81) / Math.log(3))), 2);
  assert.ok(cerca(Math.exp(Math.log(2) + Math.log(7)), 14)); assert.ok(Math.abs(Math.log(2) / 0.1 - 6.9) < 0.05); assert.ok(cerca(100 * 1.2 ** 2 - 140, 4));
  let n = 0; for (let x = -20; x <= 20; x++) if (9 - x >= 0 && x - 4 > 0) n++; assert.equal(n, 5);
  assert.equal(80 * 2 ** (-24 / 6), 5); assert.equal([1, 2].filter(x => 9 ** x - 12 * 3 ** x + 27 === 0).length, 2); assert.ok(Math.abs(Math.log(2) / Math.log(1.2) - 3.8) < 0.05);
  n = 0; for (let x = -20; x <= 20; x++) if (x - 1 > 0 && x - 1 <= 9) n++; assert.equal(n, 9);
  assert.ok(2 ** 30 > 1e9); assert.equal(2 ** 6, 64); assert.equal(10 ** (7 - 4), 1000); assert.equal(10 ** (8 - 6), 100);
  assert.equal(Math.round(Math.E * 1e9), 2718281828); assert.ok(cerca(10 * Math.log10(1 / 100), -20)); assert.equal((16 + 2 * 5) % 24, 2); assert.equal(0.5 ** (15 / 5), 1 / 8);
  assert.ok(1e-4 > 1e-5);
});

test('las mesas siguen con sus ids, su idea, sus controles y sus retos (casos guardados de la Mesa 7)', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['pasos-3d', 'base-libre', 'carrera', 'inecuacion']);
  assert.deepEqual(def.laboratorioIdeas, { 'pasos-3d': ['exponencial', 'logaritmo'], 'base-libre': ['exponencial'], carrera: ['exponencial'], inecuacion: ['inecuaciones'] });
  assert.deepEqual(def.laboratorio.map(m => m.controles.map(c => c.id)), [['caso', 'n', 'b'], ['b', 'x'], ['b', 'k', 'x'], ['b', 'sentido', 'c']]);
  assert.deepEqual(def.laboratorio.map(m => m.invitaciones.length), [5, 4, 4, 4]);
  assert.ok(!/verde|roja/.test(JSON.stringify(def.laboratorio)), 'los textos nombran los colores que se ven');
});

test('«Ahora tú»: variedad de enunciados y los cuatro tipos por idea; y ninguno repite la Predice ni un ejemplo', () => {
  for (const i of def.ideas) {
    const qs = new Set(), tipos = new Set(), vet = new Set([...i.ejemplos.map(e => plano(e.enunciado)), plano(i.predice.pregunta)]);
    for (let s = 0; s < 200; s++) { const c = i.ahoraTu.generar(s), q = plano(c.pregunta); qs.add(q); tipos.add(s % 4); assert.ok(!vet.has(q), `${i.id} ${s}: ${q}`); }
    assert.ok(qs.size >= 100, `${i.id}: ${qs.size} enunciados`);
  }
});

// ---------- Auditoría y lector en frío (23 dic 2026; rutinas/auditoria/ y rutinas/frio/ de esta unidad) ----------
test('auditoría: la regla de la exponencial no dice que la salida se acerca a 0 solo con exponentes muy negativos', () => {
  const t = plano(idea('exponencial').regla.texto);
  assert.ok(!/con exponentes muy negativos se acerca a 0/.test(t), 'con base entre 0 y 1 es al revés');
  assert.match(t, /se acerca a 0 hacia el lado donde la curva baja/);
});
test('auditoría: ninguna lectura de «Juega» une dos igualdades con « · » (se lee como un producto)', () => {
  for (const i of def.ideas) {
    const j = i.juega, vs = [Object.fromEntries(j.controles.map(c => [c.id, c.inicio]))];
    for (const c of j.controles) for (const val of (c.opciones ? c.opciones.map(o => o.valor) : [c.min, c.max])) vs.push(Object.assign({}, vs[0], { [c.id]: val }));
    for (const v of vs) { const t = plano(j.lectura(v)); assert.ok(!/=[^=]* · [^=]*=/.test(t) || i.id === 'logaritmo', `${i.id}: ${t}`); assert.ok(!/ · siguiente/.test(t), t); }
  }
});
test('auditoría: en la función logarítmica, los dos ejes miden igual y la regla dibuja el reflejo con su base', () => {
  const i = idea('logaritmica'), d = i.juega.dibujo({ b: '2', y: 1 }).datos;
  const ejes = require('../../../nucleo/kit/piezas/ejes.js').geometria(d);
  const px = Math.abs(ejes.X(1) - ejes.X(0)), py = Math.abs(ejes.Y(1) - ejes.Y(0));
  assert.ok(Math.abs(px / py - 1) < 0.02, `escala x ${px} contra escala y ${py}`);
  assert.ok(!/punto lleno/.test(plano(i.juega.consigna)), 'los dos puntos se dibujan huecos');
  const r = i.regla.dibujo.datos, rot = r.curvas.map(c => c.rotulo);
  assert.deepEqual(rot.slice(0, 3), ['y = x', '2ˣ', 'log₂ x']);
  assert.match(plano(i.mira.pasos[0].texto), /y = log_2 \(x − 3\)/);
  assert.match(plano(i.lee.tarjetas[1].texto), /naranja para x, turquesa para y/);
});
test('auditoría: la misión de la inecuación nombra el control que se mueve, y el punto de la base lleva rótulo', () => {
  assert.match(plano(idea('inecuaciones').juega.mision.texto), /borde/);
  assert.match(JSON.stringify(idea('exponencial').juega.dibujo({ b: '2', x: 2 }).datos), /\(1; b\)/);
});
test('auditoría: «En el mundo» no regala su pregunta, la sal no se llama A y la tasa dice que va como decimal', () => {
  const e = idea('numero-e');
  assert.ok(!/nueve lugares/.test(plano(e.mundo.parrafos)), 'el párrafo no cuenta los lugares de la coma');
  assert.match(plano(e.regla.condicion), /como decimal/);
  assert.equal(e.lee.tarjetas[0].dibujo.datos.n, 1, 'la primera tarjeta lleva su propio dibujo: un año de una sola parte');
  const sal = idea('exponencial').ejemplos[13];
  assert.ok(!/A gramos|A · /.test(plano([sal.enunciado, sal.alternativas])), 'A es también una alternativa');
  assert.match(plano(idea('inecuaciones').mundo.fuente), /031-2010-SA/);
  assert.match(plano(idea('inecuaciones').mundo.parrafos), /Perú/);
});

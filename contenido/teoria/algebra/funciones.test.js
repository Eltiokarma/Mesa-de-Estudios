// Prueba propia de «Funciones y sus gráficas» (algebra.funciones; docs/tanda-b1/propuesta-algebra.md). Lo que el validador
// no mira: las seis Predice que conservan pregunta, correcta e ids (el avance), un color fijo por magnitud, las misiones,
// que nada antes de Predice traiga su respuesta, y las cuentas de «Ahora tú» y «Así se resuelve» rehechas en 400 semillas
// por otro camino: se lee la ecuación escrita en el enunciado y se tantea con números (dominios y rangos, recorriendo una
// grilla de 0,05 en 0,05; vértices, buscando la mayor o la menor altura; raíces, mirando el signo a cada lado). Cada opción se lee de su texto:
// una sola cumple, y es la marcada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const def = require('./funciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');
const limpia = x => (Array.isArray(x) ? x.filter(y => y !== undefined && y !== null).map(limpia) : x);
// Texto plano propio (E.texto lee las barras en palabras): barras, raíces, potencias y fracciones con sus símbolos.
function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return limpia(t).map(plano).join('');
  if (typeof t !== 'object') return String(t).replace(/⁠/g, '');
  if (t.abs) return `|${plano(t.abs)}|`;
  if (t.raiz) { const s = plano(t.raiz); return /^[\w²]+$/.test(s) ? `√${s}` : `√(${s})`; }
  if (t.sup) return `${plano(t.sup[0])}${{ 2: '²', 3: '³' }[plano(t.sup[1])] || '^' + plano(t.sup[1])}`;
  if (t.frac) return `(${plano(t.frac[0])})/(${plano(t.frac[1])})`;
  for (const k of ['llave', 'negrita', 'linea']) if (t[k]) return plano(t[k]);
  return t.t !== undefined ? String(t.t).replace(/⁠/g, '') : '';
}
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : [...(typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : []), ...Object.values(x).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['dominio-rango', 'cuadratica', 'especiales', 'composicion', 'traslaciones', 'polinomial'];
const idea = id => def.ideas.find(i => i.id === id);

// ---------- Un lector propio de lo escrito ----------
const num = t => { const s = String(t).trim().replace(/(\d)\s(?=\d{3})/g, '$1').replace(/^S\/ | (cm|L|m)$/g, '').replace(/−/g, '-').replace(',', '.'); if (s === '-∞') return -Infinity; if (s === '+∞') return Infinity;
  const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
// «[2; +∞⟩ − {5}», «ℝ − {3}», «{4}», «⟨−1; 2]» → función que dice si un número está.
function conjunto(t) {
  t = String(t).trim().replace(/^ℝ, .*/, 'ℝ');
  const menos = t.match(/^(.+) − \{(.+)\}$/); if (menos) { const s = conjunto(menos[1]), q = num(menos[2]); return v => s(v) && Math.abs(v - q) > 1e-9; }
  if (t === 'ℝ') return () => true;
  let m = t.match(/^\{(.+)\}$/); if (m) { const q = num(m[1]); return v => Math.abs(v - q) < 1e-9; }
  m = t.match(/^([⟨[])(.+); (.+)([⟩\]])$/); if (!m) throw new Error(`no es un conjunto: «${t}»`);
  const a = num(m[2]), b = num(m[3]); if (!(a < b)) throw new Error(`intervalo al revés: «${t}»`);
  return v => (m[1] === '[' ? v >= a - 1e-9 : v > a + 1e-9) && (m[4] === ']' ? v <= b + 1e-9 : v < b - 1e-9);
}
// Una fórmula escrita como se ve («−2(x + 1)²(x − 3)», «√(x − 2) + 1», «|x + 1| − 3», «(√(4 − x))/(x + 1)») → función de x.
const EXP = { '²': 2, '³': 3, '⁴': 4 };
function formula(t) {
  let s = String(t).replace(/^y = /, '').replace(/−/g, '-').replace(/\s+/g, '').replace(/[²³⁴]/g, c => `**${EXP[c]}`);
  s = s.replace(/\|([^|]+)\|/g, 'A($1)').replace(/√\(/g, 'R(').replace(/(\d|x|\)|\*\*\d)(?=[xAR(])/g, '$1*').replace(/([AR])\*\(/g, '$1(');
  s = s.replace(/^-/, '-1*').replace(/([(])-(?=[xAR(])/g, '$1-1*');
  const fn = new Function('x', 'A', 'R', `return ${s}`);
  return x => fn(x, Math.abs, u => (u < -1e-9 ? NaN : Math.sqrt(Math.max(0, u))));
}
const GR = []; for (let i = -400; i <= 400; i++) GR.push(i / 20);
const busca = (cond, lo = -3000, hi = 3000) => { const l = []; for (let i = lo; i <= hi; i++) if (cond(i)) l.push(i); if (l.length !== 1) throw new Error(`${l.length} soluciones`); return l[0]; };
const punto = t => { const m = String(t).match(/^\((.+); (.+)\)$/); return [num(m[1]), num(m[2])]; };
const cerca = (a, b) => Math.abs(a - b) < 1e-9;
const BASES = { v: x => x * x, a: Math.abs, r: x => (x < -1e-9 ? NaN : Math.sqrt(Math.max(0, x))) };
const prod = (L, rs) => x => rs.reduce((q, [r, m]) => q * (x - r) ** m, L);
// ¿La opción «texto» es verdad para el caso v, con el enunciado q? Se decide aquí, sin el código de la unidad.
function cumple(v, q, texto) {
  const t = plano(texto).trim(), eq = (q.match(/(?:y|f\(x\)) = ([^¿?]+?)(?:\?|,| toca| pasa|$)/) || [])[1];
  switch (v.tipo) {
    case 'evaluar': return cerca(num(t), formula(eq)(v.a));
    case 'dominioDiv': case 'dominioRaiz': case 'mixto': { const F = formula(eq), s = conjunto(t); return GR.every(x => s(x) === Number.isFinite(F(x))); }
    case 'rango': { const F = formula(eq), s = conjunto(t), ys = GR.map(F).filter(Number.isFinite), lo = Math.min(...ys), hi = Math.max(...ys), abajo = cerca(lo, v.m);
      return ys.every(s) && (abajo ? s(lo) && !s(lo - 0.01) && s(1e6) : s(hi) && !s(hi + 0.01) && s(-1e6)); }
    case 'lineal': { let y = num(t), ok = false; for (let m = -100; m <= 100 && !ok; m++) if (v.y1 + m * (v.p2 - v.p1) === v.y2) ok = cerca(y, v.y1 + m * (v.p3 - v.p1)); return ok; }
    case 'vertice': { const F = formula(eq), h = num(t.replace('x = ', '')); return [0.5, 1, 2, 3].every(d => cerca(F(h - d), F(h + d))); }
    case 'extremo': { const F = formula(eq), ys = GR.map(F); return cerca(num(t), v.max ? Math.max(...ys) : Math.min(...ys)); }
    case 'ingreso': { let M = 0; for (let i = 0; i <= 2000; i++) { const x = i / 100, y = (v.p + x) * (v.n - v.k * x); if (y > M) M = y; } return Math.abs(num(t) - M) < 1e-6; }
    case 'pisoAbs': return cerca(num(t), busca(n => n <= v.A && n + 1 > v.A) + (v.B < 0 ? -v.B : v.B));
    case 'signo': return cerca(num(t), (v.G > 0 ? 1 : v.G < 0 ? -1 : 0) * busca(n => n <= v.A && n + 1 > v.A));
    case 'raizCuadrado': return cerca(num(t), busca(z => z >= 0 && z * z === v.n * v.n) - v.B + (v.G > 0 ? 1 : -1));
    case 'pisoEc': { const s = conjunto(t); return GR.every(x => s(x) === (x - v.p >= v.n - 1e-9 && x - v.p < v.n + 1 - 1e-9)); }
    case 'componer': { const F = x => v.m * x + v.p, G = x => x * x + v.q; return cerca(num(t), v.fg ? F(G(v.A)) : G(F(v.A))); }
    case 'operar': { const F = v.m * v.A + v.p, G = v.A * v.A + v.q; return cerca(num(t), { '+': F + G, '−': F - G, '·': F * G }[v.op]); }
    case 'regla': { const R = formula(t); return [-2, 0, 1, 3].every(x => cerca(R(x), v.M * (v.M2 * x + v.B2) + v.B)); }
    case 'dominioComp': { const s = conjunto(t), g = x => (v.der ? v.c - x : x - v.c); return GR.every(x => s(x) === (g(x) - v.s >= -1e-9)); }
    case 'ancla': { const F = formula(eq), [a, b] = punto(t), lados = [0.5, 1, 2].map(d => [F(a - d), F(a + d)]);
      return cerca(F(a), b) && (v.b === 'r' ? lados.every(([i, d]) => Number.isNaN(i) && Number.isFinite(d)) : lados.every(([i, d]) => cerca(i, d))); }
    case 'reflejo': { const [a, b] = punto(t); return v.cual === '−f(x)' ? a === v.p && b === -v.q : -a === v.p && b === v.q; }
    case 'escribir': { const F = formula(t), B = BASES[v.b]; return [0, 1, 4, 9].every(u => cerca(F(u + v.H), B(u) + v.K)); }
    case 'todo': { const [a, b] = punto(t); return a - v.H === v.p && b === -v.q + v.K; }
    case 'corteY': return cerca(num(t), formula(eq)(0));
    case 'rebota': { const F = formula(eq), r = num(t.replace('x = ', '')); return cerca(F(r), 0) && Math.sign(F(r - 0.01)) === Math.sign(F(r + 0.01)); }
    case 'extremos': { const F = formula(eq), y = F(v.der ? 1000 : -1000); return (y > 0 ? /^(Sube|Se va hacia arriba) sin parar$/ : /^(Baja|Se va hacia abajo) sin parar$/).test(t) && Math.abs(y) > 1000; }
    case 'coef': return cerca(num(t) * (0 - v.r1) * (0 - v.r2) ** 2, v.q);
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
    'dominio-rango': ['La función y = x² + 3 admite cualquier x real. ¿Cuál es su rango?', ['c', 'todo', 'cero', 'abierto'], '[3; +∞⟩'],
    cuadratica: ['En y = x² − 6x + 5, ¿en qué valor de x está el vértice?', ['c', 'signo', 'c5', 'b'], 'x = 3'],
    especiales: ['⌊x⌋ es el mayor entero menor o igual que x. ¿Cuánto vale ⌊−1,2⌋?', ['c', 'trunca', 'abs', 'redondeo'], '−2'],
    composicion: ['Ahora f(x) = √x y g(x) = x − 4. ¿Cuál es el dominio de f∘g?', ['c', 'domf', 'domg', 'abierto'], '[4; +∞⟩'],
    traslaciones: ['y = √x empieza en (0; 0). ¿Dónde empieza y = √(x − 2) + 1?', ['c', 'izq', 'abajo', 'cruce'], '(2; 1)'],
    polinomial: ['En y = −(x − 1)(x + 1)(x − 2), cuando x crece mucho, ¿qué hace la gráfica?', ['c', 'sube', 'plana', 'corta'], 'Baja sin parar'],
  };
  for (const [id, [preg, ids, ok]] of Object.entries(P)) {
    const p = idea(id).predice;
    assert.equal(plano(p.pregunta), preg); assert.deepEqual(p.opciones.map(o => o.id), ids); assert.equal(plano(p.opciones.find(o => o.correcta).texto), ok);
  }
  const buenas = (id, v, q) => idea(id).predice.opciones.filter(o => cumple(v, q, o.texto)).map(o => o.id);
  assert.deepEqual(buenas('dominio-rango', { tipo: 'rango', m: 3 }, 'y = x² + 3?'), ['c']);
  assert.deepEqual(buenas('cuadratica', { tipo: 'vertice' }, 'y = x² − 6x + 5?'), ['c']);
  assert.equal(Math.floor(-1.2), -2);
  assert.deepEqual(buenas('composicion', { tipo: 'dominioRaiz' }, 'y = √(x − 4)?'), ['c']);
  assert.deepEqual(buenas('traslaciones', { tipo: 'ancla', b: 'r' }, 'y = √(x − 2) + 1?'), ['c']);
  assert.deepEqual(buenas('polinomial', { tipo: 'extremos', der: true }, 'y = −(x − 1)(x + 1)(x − 2)?'), ['c']);
});

test('un color fijo por magnitud; ni carmín ni verde (fichas y figuras)', () => {
  const todo = [def.ideas, def.glosario, def.laboratorio.map(m => m.controles)];
  for (const i of def.ideas) for (let s = 0; s < 40; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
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
    for (let s = 0; s < 40; s++) { figuras.push(i.resuelve.generar(s).dibujo); i.resuelve.generar(s).pasos.forEach(p => figuras.push(p.dibujo)); }
  }
  for (const m of def.laboratorio.filter(m => m.pieza !== 'alg-recipiente-3d')) for (const v of Teoria.grilla(m.controles).slice(0, 200)) figuras.push(m.dibujo(v));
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
  assert.ok(!/x²/.test(plano([idea('dominio-rango').juega.consigna, idea('dominio-rango').lee.tarjetas.map(t => [t.texto, t.ecuacion])])), 'idea 1: ningún cuadrado');
  assert.ok(!/b\/\(2a\)|mitad/.test(plano([idea('cuadratica').lee.tarjetas.map(t => t.texto), idea('cuadratica').juega.consigna])), 'idea 2: sin la fórmula ni el punto medio');
  for (const v of g('especiales').filter(v => v.fam === '⌊x⌋' && v.x < 0)) assert.match(lee('especiales', v), /llega en «Predice»/, 'idea 3: el piso de un negativo no se ve');
  assert.ok(!/dominio|no existe/.test(g('composicion').map(v => lee('composicion', v)).join()), 'idea 4: nada del dominio');
  assert.deepEqual(idea('traslaciones').juega.controles.map(c => c.id), ['k', 'refl'], 'idea 5: el corrimiento a lo ancho se guarda');
  for (const v of g('polinomial')) assert.ok(!/baja|sube/i.test(lee('polinomial', v)), 'idea 6: la lectura no habla de los extremos');
});

test('nada antes de Predice trae su respuesta (Lee, consigna, misión, leyenda, glosario, título, pregunta)', () => {
  for (const i of def.ideas) {
    const g = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    assert.ok(g.length >= 2 && g.length <= 4, `${i.id}: ${g.length} términos`);
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...(i.juega.leyenda || []).flatMap(l => [l.s, l.t]), ...g.flatMap(e => [e.def, e.simple, ...(e.ejemplos || [])]), i.titulo, i.pregunta].map(plano).join(' · ');
    const r = plano(i.predice.opciones.find(o => o.correcta).texto);
    if (r.length > 2) assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
  }
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, y es la correcta`, () => {
  let n = 0;
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(c.opciones.length >= 3, `${i.id} ${s}: ${ops}`);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.datos, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1x\b|\+ 0\b|− 0\b|\(\)|\^|_/.test(todo), `${i.id} ${s}: ${todo}`);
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
      assert.equal(e.alternativas.length, 5, e.titulo);
      assert.equal(new Set(e.alternativas).size, 5, e.titulo);
      const r = plano(e.respuesta), L = r[0];
      assert.ok(/^[A-E], /.test(r), `${e.titulo}: ${r}`);
      assert.ok(r.slice(3).includes(e.alternativas['ABCDE'.indexOf(L)]), `${e.titulo}: ${r} no dice el valor de la ${L}`);
      letras.push(L);
    }
    assert.deepEqual(letras.slice().sort(), ['A', 'B', 'C', 'D', 'E'], `${i.id}: ${letras}`);
  }
});

test('la mesa 3D de los recipientes sigue con su id, su idea y sus controles (casos guardados de la Mesa 7)', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['recipiente-3d', 'trasladar', 'parabola', 'polinomio']);
  assert.deepEqual(def.laboratorioIdeas, { 'recipiente-3d': ['dominio-rango'], trasladar: ['traslaciones'], parabola: ['cuadratica'], polinomio: ['polinomial'] });
});

test('«En el mundo»: las cuentas de sus preguntas', () => {
  const C = F => (F - 32) / 1.8, K = c => c + 273.15;
  assert.ok(cerca(C(50), 10)); assert.ok(cerca(K(C(212)), 373.15)); assert.ok(cerca(K(C(50)), 283.15)); assert.ok(cerca((50 + 273.15 - 32) / 1.8, 161.75));   // NIST
  assert.ok(cerca((50 + 459.67) / 1.8, K(C(50))), 'la fórmula directa del NIST da lo mismo');
  assert.equal((100 + 700) / 2, 400);
  assert.equal(Math.floor(-7 / 2), -4); assert.equal(Math.trunc(-7 / 2), -3); assert.equal(Math.floor(-1 / 2), -1);   // Python: // y int
  assert.equal((24 * 60 + 50) / 2, 12 * 60 + 25);                             // NOAA: día lunar y pleamares
  assert.ok(cerca(1.2 ** 3, 1.728)); assert.equal(2 ** 3, 8);
});

test('«Ahora tú»: variedad de enunciados y los cuatro tipos por idea; y ninguno repite la Predice ni un ejemplo', () => {
  for (const i of def.ideas) {
    const qs = new Set(), tipos = new Set(), vet = new Set([...i.ejemplos.map(e => plano(e.enunciado)), plano(i.predice.pregunta)]);
    for (let s = 0; s < 200; s++) { const c = i.ahoraTu.generar(s), q = plano(c.pregunta); qs.add(q); tipos.add(c._v.tipo.replace(/Raiz$|Div$/, '')); assert.ok(!vet.has(q), `${i.id} ${s}: ${q}`); }
    assert.ok(qs.size >= 100, `${i.id}: ${qs.size} enunciados`); assert.ok(tipos.size >= 4, `${i.id}: ${[...tipos]}`);
  }
});
// Auditoría (23 dic 2026): lo que el lector en frío y el auditor encontraron.
test('auditoría: la voz de «Ahora tú» sirve para los cuatro tipos de su idea, y los títulos dicen lo que la idea trae', () => {
  const idea = id => def.ideas.find(i => i.id === id);
  assert.ok(!/vértice/.test(idea('cuadratica').ahoraTu.voz), 'idea 2: la voz no habla del vértice en el taxi ni en la recta');
  assert.ok(!/exponentes/.test(idea('polinomial').ahoraTu.voz), 'idea 6: la voz no manda a los exponentes en el corte con el eje y');
  assert.match(idea('cuadratica').titulo, /recta/i, 'idea 2: el título avisa que también va la función lineal');
  assert.ok(!/extremos/i.test(idea('polinomial').titulo), 'idea 6: «extremos» se lee como máximos y mínimos, que la idea no trae');
});
test('auditoría: lejos hacia la izquierda no se responde «Sube» (se lee al revés de izquierda a derecha)', () => {
  const i = def.ideas.find(x => x.id === 'polinomial');
  for (let s = 0; s < 200; s++) { const c = i.ahoraTu.generar(s); if (c._v.tipo !== 'extremos') continue;
    for (const o of c.opciones) assert.ok(!/^(Sube|Baja)\b/.test(plano(o.texto)), `${s}: ${plano(o.texto)}`); }
  for (const e of i.ejemplos) if (/izquierda\b/.test(plano(e.enunciado)) && !e.alternativas) assert.ok(!/^Sube|^Baja/.test(plano(e.respuesta)), plano(e.enunciado));
  assert.ok(!/y no 3/.test(JSON.stringify(def.ideas.find(x => x.id === 'especiales').ejemplos)), 'sgn(−12): no se compara con un 3 que no está');
  assert.match(plano(def.ideas.find(x => x.id === 'especiales').regla.texto), /−1 con negativos/, 'la regla dice cuándo sgn da cada valor');
});

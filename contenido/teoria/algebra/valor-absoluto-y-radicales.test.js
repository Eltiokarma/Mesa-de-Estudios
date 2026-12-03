// Prueba propia de «Valor absoluto y ecuaciones con radicales» (algebra.valor-absoluto-y-radicales; Etapa 12,
// docs/etapa12/propuesta-algebra.md). Lo que el validador no mira: las Predice que conservan sus ids (el avance), un
// color fijo por magnitud (ni carmín ni verde), la misión, que nada antes de Predice traiga su respuesta, y las cuentas
// de «Ahora tú» y «Así se resuelve» rehechas en 400 semillas por un camino propio: cada ecuación o desigualdad se evalúa
// aquí en una grilla de números con denominador 60 (de −100 a 100), y cada alternativa (un conjunto de números, un
// intervalo, una unión, ∅, ℝ, un número o una expresión en x) se lee de su texto y se compara con esa grilla. Una sola
// opción cumple, y es la marcada. Los ejemplos de nivel 3 reparten sus letras.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const def = require('./valor-absoluto-y-radicales.js');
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
  if (t.frac) return t.frac.map(plano).join('/');
  for (const k of ['llave', 'negrita', 'linea']) if (t[k]) return plano(t[k]);
  return t.t !== undefined ? String(t.t).replace(/⁠/g, '') : '';
}
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : [...(typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : []), ...Object.values(x).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['distancia', 'casos-absoluto', 'inecuacion-absoluto', 'radical-ecuacion', 'radical-inecuacion'];
const idea = id => def.ideas.find(i => i.id === id);

// ---------- Un lector propio de lo escrito ----------
const num = t => { const s = String(t).trim().replace(/−/g, '-').replace(',', '.'); if (s === '-∞') return -Infinity; if (s === '+∞') return Infinity;
  const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
function conjunto(t) {
  t = String(t).trim();
  if (t === '∅') return () => false;
  if (t === 'ℝ') return () => true;
  const partes = t.split(' ∪ ').map(p => {
    let m = p.match(/^\{(.+)\}$/);
    if (m) { const vs = m[1].split('; ').map(num); if (vs.some(Number.isNaN)) throw new Error(t); return v => vs.some(w => Math.abs(v - w) < 1e-9); }
    m = p.match(/^([⟨[])(.+); (.+)([⟩\]])$/);
    if (!m) throw new Error(`no es un conjunto: «${t}»`);
    const a = num(m[2]), b = num(m[3]), ca = m[1] === '[', cb = m[4] === ']';
    if (Number.isNaN(a) || Number.isNaN(b)) throw new Error(t);
    if (!(a < b)) throw new Error(`intervalo al revés: «${t}»`);
    return v => (ca ? v >= a - 1e-9 : v > a + 1e-9) && (cb ? v <= b + 1e-9 : v < b - 1e-9);
  });
  return v => partes.some(p => p(v));
}
// «2x − 6», «7 − 2x», «−5», «x + 4» → [m, b].
function lineal(t) {
  const s = String(t).replace(/−/g, '-').replace(/\s+/g, '');
  let m = 0, b = 0;
  for (const tr of s.match(/[+-]?[^+-]+/g) || []) {
    if (/x$/.test(tr)) { const c = tr.slice(0, -1); m += c === '' || c === '+' ? 1 : c === '-' ? -1 : +c; }
    else b += +tr;
  }
  return [m, b];
}
const GRILLA = []; for (let k = -6000; k <= 6000; k++) GRILLA.push(k / 60);   // de −100 a 100, con todos los denominadores hasta 6
const EPS = 1e-9;
const R = { '<': (u, w) => u < w - EPS, '>': (u, w) => u > w + EPS, '≤': (u, w) => u <= w + EPS, '≥': (u, w) => u >= w - EPS, '=': (u, w) => Math.abs(u - w) < EPS };
const raiz = u => (u < -EPS ? NaN : Math.sqrt(Math.max(0, u)));
const enteros = (pred, lo = -100, hi = 100) => { let n = 0; for (let t = lo; t <= hi; t++) if (pred(t)) n++; return n; };
// La verdad de cada tipo, desde los números del caso (no desde el código de la unidad).
function verdad(c) {
  const v = c._v;
  switch (v.tipo) {
    case 'distancia': return { numero: Math.abs(v.p - v.q) };
    case 'evaluar': return { numero: Math.abs(v.p - v.q) - Math.abs(v.w) };
    case 'sinBarras': { const zona = v.mayor ? [v.c + 0.5, v.c + 3.7] : [v.c - 0.5, v.c - 3.7]; return { fn: x => Math.abs(v.alReves ? v.c - x : x - v.c), zona }; }
    case 'dosBarras': { const zona = v.zona === 'medio' ? [v.p + 0.4, v.q - 0.4] : v.zona === 'izq' ? [v.p - 0.5, v.p - 3.3] : [v.q + 0.5, v.q + 3.3]; return { fn: x => Math.abs(x - v.p) + v.op * Math.abs(x - v.q), zona }; }
    case 'lineal': return { set: x => R['='](Math.abs(v.p * x + v.q), v.k) };
    case 'dosModulos': { const sol = GRILLA.filter(x => R['='](Math.abs(v.p * x + v.q), Math.abs(v.r * x + v.s))); return { numero: sol.reduce((s, x) => s + x, 0), n: sol.length }; }
    case 'conX': return { set: x => R['='](Math.abs(v.p * x + v.q), v.m * x + v.c) };
    case 'cuadAbs': return { numero: GRILLA.filter(x => Math.abs(x * x - (v.t1 + v.t2) * Math.abs(x) + v.t1 * v.t2) < EPS).length };
    case 'adentro': return { set: x => R[v.rel](Math.abs(x - v.c), v.k) };
    case 'afuera': case 'kEspecial': return { set: x => R[v.rel](Math.abs(v.p * x + v.q), v.k) };
    case 'enteros3': return { numero: enteros(t => R[v.rel](Math.abs(v.p * t - v.q), v.k)) };
    case 'raizConst': return { set: x => R['='](raiz(v.p * x + v.q), v.k) };
    case 'extrana': return { set: x => R['='](raiz(x + v.K), x + v.m) };
    case 'aislar': return { set: x => R['='](raiz(x + v.K) - v.m, x) };
    case 'dosRaices': return { set: x => R['='](v.resta ? raiz(x + v.p) - raiz(x) : raiz(x + v.p) + raiz(x), v.d) };
    case 'menor': case 'mayor': case 'negativo': return { set: x => R[v.rel](raiz(v.p * x + v.q), v.k) };
    case 'dosRaicesIneq': return { set: x => R[v.rel](raiz(x + v.p), raiz(v.q - x)) };
    default: return null;
  }
}
// ¿La opción dice lo mismo que la verdad?
function cumple(V, texto) {
  const t = plano(texto).replace(/^S = /, '').replace(/ (enteros?|soluciones|solución)$/, '');
  if (V.set) { const s = conjunto(t); return GRILLA.every(x => s(x) === V.set(x)); }
  if (V.fn) { const [m, b] = lineal(t); return V.zona.every(x => Math.abs(m * x + b - V.fn(x)) < 1e-9); }
  if (V.numero !== undefined) return Math.abs(num(t) - V.numero) < 1e-9;
  return false;
}

test('pasaría el validador con calidad 2 (60 semillas) y no agrega excepciones', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(p, [], p.join('\n'));
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('las cinco ideas, en orden, con 15 ejemplos y «En el mundo» con fuente', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'mundo', 'resuelve', 'ahora-tu']);
    assert.ok(i.mundo && i.mundo.fuente, `${i.id}: mundo con fuente`);
  }
});

test('las dos Predice de radicales conservan pregunta, correcta e ids (el avance no las borra), y todas se comprueban', () => {
  assert.deepEqual(idea('radical-ecuacion').predice.opciones.map(o => o.id), ['c', 'ambos', 'menos2', 'vacio']);
  assert.deepEqual(idea('radical-inecuacion').predice.opciones.map(o => o.id), ['c', 'todo', 'cuadra', 'vacio']);
  assert.equal(plano(idea('radical-ecuacion').predice.pregunta), 'Al elevar al cuadrado √(x + 6) = x salen x = 3 y x = −2. ¿Cuál es el conjunto solución?');
  assert.equal(plano(idea('radical-inecuacion').predice.pregunta), '¿Qué valores de x cumplen √(x − 1) ≥ −2?');
  const correcta = id => plano(idea(id).predice.opciones.find(o => o.correcta).texto);
  assert.equal(correcta('distancia'), '5'); assert.equal(Math.abs(-3 - 2), 5);
  assert.ok(cumple({ set: x => R['='](Math.abs(x - 2), -3) }, correcta('casos-absoluto')));
  assert.ok(cumple({ set: x => R['>'](Math.abs(x - 1), 3) }, correcta('inecuacion-absoluto')));
  assert.ok(cumple({ set: x => R['='](raiz(x + 6), x) }, correcta('radical-ecuacion')));
  assert.ok(cumple({ set: x => R['≥'](raiz(x - 1), -2) }, correcta('radical-inecuacion')));
  // Cada distractor de las Predice es otro conjunto o número: no cumple.
  for (const [id, V] of [['casos-absoluto', { set: x => R['='](Math.abs(x - 2), -3) }], ['inecuacion-absoluto', { set: x => R['>'](Math.abs(x - 1), 3) }],
    ['radical-ecuacion', { set: x => R['='](raiz(x + 6), x) }], ['radical-inecuacion', { set: x => R['≥'](raiz(x - 1), -2) }]]) {
    for (const o of idea(id).predice.opciones.filter(o => !o.correcta)) assert.ok(!cumple(V, o.texto), `${id}: ${plano(o.texto)}`);
  }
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
  for (const m of def.laboratorio) for (const v of Teoria.grilla(m.controles).slice(0, 200)) figuras.push(m.dibujo(v));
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

test('los juegos no enseñan la Predice (regla 3): ni cruzar el 0, ni k negativo, ni «>», ni elevar al cuadrado', () => {
  for (const v of Teoria.grilla(idea('distancia').juega.controles)) assert.ok(v.x >= 0 && v.a >= 0, 'idea 1: todo a la derecha del 0');
  for (const v of Teoria.grilla(idea('casos-absoluto').juega.controles)) assert.ok(v.k > 0, 'idea 2: k positivo');
  assert.deepEqual(idea('inecuacion-absoluto').juega.controles[1].opciones.map(o => o.valor).sort(), ['<', '≤']);
  for (const v of Teoria.grilla(idea('radical-inecuacion').juega.controles)) assert.ok(v.k > 0, 'idea 5: k positivo');
  const r4 = idea('radical-ecuacion');
  for (const v of Teoria.grilla(r4.juega.controles)) assert.ok(!/cuadrado|²/.test(plano(r4.juega.lectura(v))), 'idea 4: la lectura no eleva');
  assert.ok(!/cuadrado/.test(plano([r4.juega.consigna, r4.juega.voz, r4.lee.tarjetas.map(t => t.texto)])), 'idea 4: el juego no habla de elevar');
});

test('nada antes de Predice trae su respuesta (Lee, consigna, misión, leyenda, glosario, título, pregunta)', () => {
  for (const i of def.ideas) {
    const g = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    assert.ok(g.length >= 2 && g.length <= 4, `${i.id}: ${g.length} términos`);
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...(i.juega.leyenda || []).flatMap(l => [l.s, l.t]), ...g.flatMap(e => [e.def, e.simple, ...(e.ejemplos || [])]), i.titulo, i.pregunta].map(plano).join(' · ');
    const r = plano(i.predice.opciones.find(o => o.correcta).texto);
    if (r.length >= 2) assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
  }
  assert.ok(!/−3|cruza|lados distintos/.test(plano(idea('distancia').lee.tarjetas.map(t => t.texto))));
  assert.ok(!/negativ/.test(plano([idea('casos-absoluto').lee.tarjetas.map(t => t.texto), idea('casos-absoluto').juega.consigna])));
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, y es la correcta`, () => {
  let n = 0;
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(c.opciones.length >= 3, `${i.id} ${s}: ${ops}`);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.datos, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1x\b|\+ 0\b|− 0\b|\(\)|[_^]/.test(todo), `${i.id} ${s}: ${todo}`);
    const V = verdad(c);
    assert.ok(V, `${i.id} ${s}: tipo ${c._v && c._v.tipo} sin comprobación`);
    const buenas = c.opciones.filter(o => cumple(V, o.texto));
    assert.equal(buenas.length, 1, `${i.id} ${s} (${c._v.tipo}): ${plano(c.pregunta)} → ${ops.join(' / ')}`);
    assert.ok(buenas[0].correcta, `${i.id} ${s}: la que cumple no es la correcta`);
    for (const o of c.opciones.filter(o => !o.correcta)) assert.match(o.siFuera, /^Bien/, `${i.id} ${s}: ${o.siFuera}`);
    n++;
  }
  assert.equal(n, 5 * SEMILLAS);
});

test('«Así se resuelve» llega a la respuesta de su caso, en 100 semillas por idea', () => {
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const r = i.resuelve.generar(s);
    assert.ok(r.pasos.length >= 3 && r.pasos[0].tipo === 'pide');
    assert.ok(cumple(verdad(r), r.respuesta), `${i.id} ${s} (${r._v.tipo}): ${plano(r.enunciado)} → ${plano(r.respuesta)}`);
    const todo = plano([r.enunciado, r.datos, r.pasos.map(p => [p.texto, p.ecuacion]), r.respuesta]);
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

test('ningún paso de un ejemplo encadena tres igualdades en el texto (van en su ecuación)', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) for (const p of e.solucion) {
    const t = plano(p.texto);
    if (/\b[A-E] /.test(t)) continue;
    assert.ok((t.match(/ = /g) || []).length < 3, `${i.id} «${e.titulo}»: ${t}`);
  }
});

test('notación del curso: intervalos con ⟨ ⟩ y «;», nunca «(a, b)»; sin «_» ni «^» crudos', () => {
  const t = plano(def.ideas.map(i => [i.predice.opciones.map(o => o.texto), i.ejemplos.map(e => [e.alternativas, e.respuesta, e.solucion.map(p => [p.texto, p.ecuacion])]), i.regla.texto, i.regla.ecuacion]));
  assert.ok(!/[([]−?\d+, −?\d+[)\]]|\(−∞|\+∞\)/.test(t), (t.match(/.{20}[([]−?\d+, −?\d+[)\]].{5}/) || [''])[0]);
  assert.ok(!/[_^]/.test(t));
});

test('la figura de la regla es el mismo caso que su ecuación (mismos números)', () => {
  const nums = x => new Set((plano(x).match(/−?\d+/g) || []));
  for (const i of def.ideas) {
    const lineas = plano(i.regla.ecuacion).split(';'), ec = nums(lineas[lineas.length - 1]), fig = JSON.stringify(i.regla.dibujo.datos);
    for (const n of [...ec].filter(n => Math.abs(+n.replace('−', '-')) >= 2)) assert.ok(fig.includes(n.replace('−', '-')) || fig.includes(n), `${i.id}: la figura de la regla no trae el ${n}`);
  }
});

test('«En el mundo»: las cuentas de sus preguntas', () => {
  // Idea 1: del 5 a. C. (−4) al 5 d. C.; del 100 a. C. (−99) a 2026.
  assert.equal(Math.abs(5 - (-4)), 9); assert.equal(2026 - (-99), 2125);
  // Idea 2: |t − 12| = 3,5.
  assert.deepEqual([12 - 3.5, 12 + 3.5], [8.5, 15.5]);
  // Idea 3: 5 % y 7,5 % de 220.
  assert.ok(Math.abs(0.05 * 220 - 11) < 1e-9 && Math.abs(0.075 * 220 - 16.5) < 1e-9 && Math.abs(205 - 220) <= 16.5 && Math.abs(205 - 220) > 11);
  // Idea 4: (x/5 − 3)² + 1 = x da 50 y 5; (x/4 − 2)² + 3 = x da 4 y 28.
  for (const [k, c, d, sol] of [[5, 3, 1, [5, 50]], [4, 2, 3, [4, 28]]]) {
    const raices = []; for (let x = 0; x <= 200; x++) if (Math.abs((x / k - c) ** 2 + d - x) < 1e-9) raices.push(x);
    assert.deepEqual(raices, sol);
  }
  // Idea 5: 1 + √N ≤ 16 ⇔ N ≤ 225.
  let mayor = 0; for (let N = 0; N <= 1000; N++) if (1 + Math.sqrt(N) <= 16) mayor = N;
  assert.equal(mayor, 225); assert.equal(1 + Math.sqrt(400), 21);
});

// ---------- Auditoría y lector en frío (3 dic; rutinas/auditoria y rutinas/frio de la unidad) ----------
// Cada prueba falla con la versión anterior a las correcciones.
const Kit = require('../../../nucleo/kit/kit.js');
const P_ABS = require('../../../nucleo/kit/piezas/alg-absoluto.js');
const mundoTxt = i => plano([i.mundo.hecho, i.mundo.parrafos, i.mundo.pregunta.texto, i.mundo.pregunta.opciones.map(o => [o.texto, o.siFuera]), i.mundo.pregunta.porque, i.mundo.fuente]);

test('«En el mundo» de los monos: la pregunta tiene una raíz y el 4 es una solución extraña de verdad', () => {
  const m = idea('radical-ecuacion').mundo, q = plano(m.pregunta.texto);
  assert.match(q, /x\/4 − 2 = √\(x − 3\)/);
  const cumple = x => Math.abs((x / 4 - 2) - Math.sqrt(x - 3)) < 1e-9, eleva = x => Math.abs((x / 4 - 2) ** 2 - (x - 3)) < 1e-9;
  assert.ok(eleva(4) && eleva(28) && cumple(28) && !cumple(4));
  // El de Bhaskara: los dos cumplen la ecuación sin raíz; con la raíz, el 5 es extraño.
  assert.ok([5, 50].every(x => Math.abs((x / 5 - 3) ** 2 + 1 - x) < 1e-9));
  assert.ok(Math.abs((50 / 5 - 3) - Math.sqrt(49)) < 1e-9 && Math.abs((5 / 5 - 3) - Math.sqrt(4)) > 1);
  assert.match(mundoTxt(idea('radical-ecuacion')), /x\/5 − 3 = √\(x − 1\)/);
});

test('«En el mundo»: la NTCSE con su numeral y sin «un mes»; Cassini con La Hire y la cuenta de años a la vista', () => {
  const t3 = mundoTxt(idea('inecuacion-absoluto'));
  assert.ok(!/un mes/.test(t3) && /5\.1\.2/.test(t3) && /020-97-EM/.test(t3) && !/NTCSER/.test(t3));
  const t1 = mundoTxt(idea('distancia'));
  assert.ok(/La Hire/.test(t1) && /1 a\. C\. → 0/.test(t1) && /2 a\. C\. → −1/.test(t1));
  assert.ok(idea('casos-absoluto').mundo.figura && idea('casos-absoluto').mundo.figura.datos.objeto === 'sombras', 'Vitruvio con su dibujo');
});

test('«Ahora tú» practica el mismo caso que «Así se resuelve» de su semilla (el lado negativo, solo juntos)', () => {
  for (const id of ['casos-absoluto', 'radical-ecuacion']) {
    const I = idea(id);
    for (let s = 0; s < 80; s++) {
      const a = I.ahoraTu.generar(s), r = I.resuelve.generar(s);
      if (!a._v || a._v.k === undefined || !r._v || r._v.k === undefined) continue;
      assert.equal(a._v.k < 0, r._v.k < 0, `${id} ${s}: ${plano(a.pregunta)} / ${plano(r.enunciado)}`);
    }
    assert.ok(I.ahoraTu.generar(0)._v.k > 0 && I.resuelve.generar(0)._v.k > 0, `${id}: la semilla 0 no es la trampa`);
  }
});

test('la ecuación cuadrática en |x| varía (como en San Marcos) y dice «1 solución», no «1 soluciones»', () => {
  const I = idea('casos-absoluto'), qs = new Set(), resp = new Set();
  for (let s = 3; s < 400; s += 4) { const a = I.ahoraTu.generar(s); qs.add(plano(a.pregunta)); resp.add(plano(a.opciones.find(o => o.correcta).texto)); }
  assert.ok(qs.size >= 15 && resp.has('2') && resp.has('1'), `${qs.size} preguntas`);
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
    const t = plano([a.solucion.texto, a.solucion.ecuacion, a.opciones.map(o => o.siFuera), r.pasos.map(p => [p.texto, p.ecuacion]), r.respuesta]);
    assert.ok(!/\b1 soluciones|−\(x\)/.test(t), `${i.id} ${s}: ${t}`);
    assert.ok(!/ o sea, /.test(plano(a.solucion.texto)), `${i.id} ${s}: cadena en el texto`);
  }
});

test('los resueltos no encadenan relaciones en el texto («da x = …», «o sea, …»): van en su ecuación', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => e.solucion.forEach(p => {
    const t = plano(p.texto);
    if (!/^La /.test(t)) assert.ok(!/ o sea, | da x = /.test(t), `${i.id} ${k + 1}: ${t}`);
  }));
  const t11 = plano(idea('radical-ecuacion').ejemplos[7].solucion.map(p => p.ecuacion));
  assert.match(t11, /x² \+ x − 2 = 0/, 'el paso que faltaba');
});

test('«Así se resuelve» de la distancia: resta un negativo (usa su dato), separa 3 o más y no repite los números en el dibujo', () => {
  const I = idea('distancia');
  for (let s = 0; s < 400; s += 4) {
    const r = I.resuelve.generar(s);
    if (r._v.tipo !== 'distancia') continue;
    assert.ok(r._v.q < 0 && Math.abs(r._v.p - r._v.q) >= 3, `${s}: ${plano(r.enunciado)}`);
    const els = r.dibujo.datos.elementos.filter(e => e.tipo === 'punto');
    assert.ok(els.every(e => !e.rotulo), 'sin rótulo encima del número del eje');
  }
});

test('figuras: la regla de la idea 1 dice «si x < a»; las losetas son iguales; el terreno sin el árbol que no se reconocía', () => {
  const en = idea('distancia').regla.dibujo.datos.enunciado.map(z => z[0]).join('');
  assert.match(en, /= a − x +si +x < a/);
  const los = P_ABS.dibujar({ objeto: 'loseta' }), anchos = [...los.matchAll(/<rect x="[\d.]+" y="36" width="([\d.]+)" height="([\d.]+)"/g)].map(m => [+m[1], +m[2]]);
  assert.equal(anchos.length, 3); assert.ok(anchos.every(([w, h]) => w === 96 && h === 96));
  assert.ok(!/<circle/.test(P_ABS.dibujar({ objeto: 'terreno' })));
  assert.ok(P_ABS.cabe({ objeto: 'sombras' }) && /norte/.test(P_ABS.dibujar({ objeto: 'sombras' })));
});

test('ejes: la raíz arranca en su punto exacto y los rótulos de las ideas 4 y 5 no pisan la recta ni la curva', () => {
  const figs = [];
  for (const i of [idea('radical-ecuacion'), idea('radical-inecuacion')]) {
    figs.push(i.predice.dibujo.datos, i.predice.revelar.datos, i.mira.datos, i.regla.dibujo.datos);
    for (const v of Teoria.grilla(i.juega.controles)) figs.push(i.juega.dibujo(v).datos);
  }
  for (const d of figs) {
    const raiz = d.curvas.find(c => c.color === 'o');
    if (raiz) { const p0 = raiz.puntos.find(Boolean); assert.ok(Math.abs(p0[1]) < 1e-9, `la raíz arranca en ${p0}`); }
  }
  // Idea 4: el −2 descartado sin rótulo sobre su punto (la recta y = x pasa por ahí), y el de y = x lejos de él.
  for (const d of [idea('radical-ecuacion').regla.dibujo.datos, idea('radical-ecuacion').mira.datos]) {
    assert.ok(!d.puntos.some(p => p.x === -2 && p.rotulo));
    const r2 = d.curvas.find(c => c.rotulo === '−2 ✗'), ry = d.curvas.find(c => c.rotulo === 'y = x');
    assert.ok(r2 && r2.en[0] <= -4 && ry.en[1] > 4);
  }
  // Idea 5: el juego y la regla no ponen números junto a la curva; el eje los muestra todos.
  const d5 = Teoria.grilla(idea('radical-inecuacion').juega.controles).map(v => idea('radical-inecuacion').juega.dibujo(v).datos);
  for (const d of [...d5, idea('radical-inecuacion').regla.dibujo.datos]) assert.ok(d.puntos.every(p => !p.rotulo) && d.x.cada === 1);
});

test('juego de la idea 3: arranca en «≤», el signo de la misión, y la consigna no dice «tinta»', () => {
  const J = idea('inecuacion-absoluto').juega;
  assert.equal(J.controles[1].inicio, '≤');
  assert.ok(!/tinta/.test(J.consigna));
  assert.ok(!/la raíz, y el turquesa/.test(idea('radical-ecuacion').juega.consigna));
  assert.ok(!/Las formas cambian/.test(idea('radical-ecuacion').mira.voz));
  assert.ok(!/la de la raíz negativa/.test(idea('radical-ecuacion').regla.texto));
});

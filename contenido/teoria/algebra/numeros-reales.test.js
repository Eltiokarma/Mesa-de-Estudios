// Prueba propia de «Números reales e intervalos» (algebra.numeros-reales; Etapa 18, docs/etapa18/propuesta-algebra.md). Lo
// que el validador no mira: las Predice que conservan sus ids (el avance), un color fijo por magnitud (ni carmín ni
// verde), la misión, que nada antes de Predice traiga su respuesta, y las cuentas de «Ahora tú» y «Así se resuelve»
// rehechas en 400 semillas por un camino propio: cada conjunto se rehace aquí punto por punto en una grilla fina de
// números (más los extremos de las opciones), los enteros se cuentan uno por uno, y cada opción (un intervalo, una unión,
// ∅, una cadena de desigualdades, un número) se lee de su texto. Una sola opción cumple, y es la marcada. Los ejemplos de
// nivel 3 reparten sus letras, y la notación es la del curso: ⟨a; b⟩, nunca (a, b).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const def = require('./numeros-reales.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');
const E = require('../../../nucleo/ecuacion.js');
const limpia = x => (Array.isArray(x) ? x.filter(y => y !== undefined && y !== null).map(limpia) : x);
const plano = x => E.texto(x === undefined || x === null ? '' : limpia(x)).replace(/⁠/g, '').replace(/\u00a0/g, ' ');
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : [...(typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : []), ...Object.values(x).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['orden', 'notacion', 'intervalos', 'acotar', 'acotados'];
const idea = id => def.ideas.find(i => i.id === id);

// ---------- Camino propio: leer números, conjuntos y cadenas ----------
const num = t => { const s = String(t).trim().replace(/−/g, '-').replace(',', '.'); if (s === '-∞') return -Infinity; if (s === '+∞') return Infinity;
  const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
// Un conjunto escrito → { pert, puntos }, o null si no está bien escrito (∞ con corchete, al revés, otra cosa).
function leer(t) {
  t = String(t).trim();
  if (t === '∅') return { pert: () => false, puntos: [] };
  const puntos = [], partes = [];
  for (const p of t.split(' ∪ ')) {
    let m = p.match(/^\{(.+)\}$/);
    if (m) { const w = num(m[1]); if (!Number.isFinite(w)) return null; puntos.push(w); partes.push(x => Math.abs(x - w) < 1e-9); continue; }
    m = p.match(/^([⟨[])(.+); (.+)([⟩\]])$/);
    if (!m) return null;
    const a = num(m[2]), b = num(m[3]), ca = m[1] === '[', cb = m[4] === ']';
    if (Number.isNaN(a) || Number.isNaN(b) || !(a < b) || (a === -Infinity && ca) || (b === Infinity && cb)) return null;
    for (const w of [a, b]) if (Number.isFinite(w)) puntos.push(w);
    partes.push(x => (ca ? x >= a - 1e-9 : x > a + 1e-9) && (cb ? x <= b + 1e-9 : x < b - 1e-9));
  }
  return { pert: x => partes.some(q => q(x)), puntos };
}
const BASE = []; for (let k = -6000; k <= 6000; k++) BASE.push(k / 60);   // de −100 a 100
const ENT = []; for (let n = -80; n <= 80; n++) ENT.push(n);
const dentro = (I, x) => (I.a === null || x > I.a || (I.ca && x === I.a)) && (I.b === null || x < I.b || (I.cb && x === I.b));
const REL = { '<': (a, b) => a < b, '≤': (a, b) => a <= b, '>': (a, b) => a > b, '≥': (a, b) => a >= b };
const pruebaOrden = (F, pares = [[-3, 2], [0, 1], [-7, -6.5], [4, 9], [-1, 0]]) => { const s = new Set(pares.map(([a, b]) => (F(a) < F(b) ? '<' : F(a) > F(b) ? '>' : '='))); return s.size === 1 ? [...s][0] : 'depende'; };

// La verdad de cada tipo, desde los números del caso (no desde el código de la unidad).
function verdad(c) {
  const v = c._v;
  switch (v.tipo) {
    case 'ordenar': return { cadena: v.todos };
    case 'afin': return { signo: pruebaOrden(L => v.k * L + v.m) };
    case 'sumarDos': {   // x es a ± c si algún a de ⟨p1; q1⟩ deja a c en ⟨p2; q2⟩
      const { p1, q1, p2, q2, resta } = v;
      return { set: x => (resta ? Math.max(p1, x + p2) < Math.min(q1, x + q2) : Math.max(p1, x - q2) < Math.min(q1, x - p2)) };
    }
    case 'escribir': return { set: x => dentro(v.I, x) };
    case 'rayo': return { set: x => REL[v.rel](x, v.k) };
    case 'pertenece': return { elemento: x => dentro(v.I, x) };
    case 'contar': return { cuenta: ENT.filter(n => dentro(v.I, n)).length };
    case '∩': return { set: x => dentro(v.A, x) && dentro(v.B, x) };
    case '∪': return { set: x => dentro(v.A, x) || dentro(v.B, x) };
    case '−': return { set: x => dentro(v.A, x) && !dentro(v.B, x) };
    case 'complemento': return { set: x => !(dentro(v.A, x) && (!v.deDos || dentro(v.B, x))) };
    case 'afinPos': case 'afinNeg': return { set: y => dentro(v.I, (y - v.m) / v.k) };
    case 'inverso': return { set: y => y > 0 && dentro(v.I, 1 / y) };
    case 'compuesto': return { set: y => y > 0 && dentro(v.I, v.c / y - v.m) };
    case 'maximo': return { texto: v.S.cb ? String(v.S.b).replace('-', '−') : 'No tiene máximo' };
    case 'supremo': { const xs = BASE.filter(x => dentro(v.A, x) || x === v.c); return { numero: Math.ceil(Math.max(...xs) - 1e-9) }; }
    case 'entre': return { elemento: x => x > v.p && x < v.q };
    case 'cuatro': { const xs = BASE.filter(x => dentro(v.A, x) || dentro(v.B, x)); return { numero: Math.ceil(Math.max(...xs) - 1e-9) + Math.floor(Math.min(...xs) + 1e-9) }; }
    default: return null;
  }
}
// Una cadena «a < b» con dos extremos y una expresión en el medio, como conjunto abierto.
const cadenaComoConjunto = t => { const m = t.match(/^(\S+) < .+ < (\S+)$/); return m ? `⟨${m[1]}; ${m[2]}⟩` : t; };
function cumple(V, texto, extra = []) {
  const t = plano(texto).replace(/ enteros$/, '').trim();
  if (V.set) {
    const L = leer(cadenaComoConjunto(t)); if (!L) return false;
    const G = new Set(BASE); for (const w of [...L.puntos, ...extra]) for (const e of [-1e-4, 0, 1e-4]) G.add(w + e);
    return [...G].every(x => L.pert(x) === V.set(x));
  }
  if (V.cadena) { const l = t.split(' < ').map(num); return l.length === V.cadena.length && l.every((x, i) => !i || x > l[i - 1]) && l.slice().sort((a, b) => a - b).join() === V.cadena.slice().sort((a, b) => a - b).join(); }
  if (V.signo) { const m = t.match(/ ([<>=]) /); return V.signo === 'depende' ? /^Depende/.test(t) : !!m && m[1] === V.signo; }
  if (V.elemento) { const x = num(t); return Number.isFinite(x) && V.elemento(x); }
  if (V.cuenta !== undefined) return t === String(V.cuenta);
  if (V.texto !== undefined) return t === V.texto;
  return num(t) === V.numero;
}
const extremosDe = ops => ops.flatMap(o => (leer(cadenaComoConjunto(plano(o.texto))) || { puntos: [] }).puntos);

test('pasaría el validador con calidad 2 (60 semillas) y no agrega excepciones', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(p, [], p.join('\n'));
  assert.deepEqual(Teoria.pendientes(Object.assign({}, def, { calidad: 2 })), []);
});

test('las cinco ideas, en orden, con 15 ejemplos y sin «En el mundo»', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const i of def.ideas) {
    assert.equal(i.ejemplos.length, 15, i.id);
    assert.deepEqual(Teoria.momentosDe(i), ['lee', 'juega', 'predice', 'mira', 'regla', 'resuelve', 'ahora-tu']);
  }
  assert.ok(!def.ideas.some(i => i.id === 'tabla-operacion'), 'la tabla de operación salió (Diagramas de flujo la enseña)');
});

test('las dos Predice de antes conservan pregunta, correcta e ids (el avance no las borra), y las nuevas se comprueban', () => {
  assert.deepEqual(idea('intervalos').predice.opciones.map(o => o.id), ['c', 'punto', 'union', 'a']);
  assert.equal(plano(idea('intervalos').predice.opciones.find(o => o.correcta).texto), '∅');
  assert.deepEqual(idea('acotados').predice.opciones.map(o => o.id), ['c', 'uno', 'nueves', 'casi']);
  assert.equal(plano(idea('acotados').predice.opciones.find(o => o.correcta).texto), 'No tiene mayor elemento');
  // ⟨−1; 3] ∩ ⟨3; 5⟩ = ∅; 5 − a > 5 − b; x ≥ 4 es [4; +∞⟩; 1/x con x ∈ [2; 5] va de 1/5 a 1/2.
  assert.ok(cumple({ set: x => x > -1 && x <= 3 && x > 3 && x < 5 }, '∅'));
  assert.equal(pruebaOrden(L => 5 - L), '>');
  assert.ok(cumple({ set: x => x >= 4 }, plano(idea('notacion').predice.opciones.find(o => o.correcta).texto)));
  assert.ok(cumple({ set: y => y > 0 && 1 / y >= 2 && 1 / y <= 5 }, plano(idea('acotar').predice.opciones.find(o => o.correcta).texto), [0.2, 0.5]));
  // Y las incorrectas no cumplen.
  for (const id of ['notacion', 'acotar']) {
    const V = id === 'notacion' ? { set: x => x >= 4 } : { set: y => y > 0 && 1 / y >= 2 && 1 / y <= 5 };
    for (const o of idea(id).predice.opciones.filter(o => !o.correcta)) assert.ok(!cumple(V, o.texto, [0.2, 0.5]), `${id}: ${plano(o.texto)}`);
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
  }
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

test('nada antes de Predice trae su respuesta (Lee, consigna, misión, leyenda, lectura del juego, glosario, título, pregunta)', () => {
  for (const i of def.ideas) {
    const g = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    assert.ok(g.length >= 2 && g.length <= 7, `${i.id}: ${g.length} términos`);
    const lecturas = Teoria.grilla(i.juega.controles).map(v => i.juega.lectura(v));
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...(i.juega.leyenda || []).flatMap(l => [l.s, l.t]), ...g.flatMap(e => [e.def, e.simple, ...(e.ejemplos || [])]), i.titulo, i.pregunta].map(plano).join(' · ');
    const r = plano(i.predice.opciones.find(o => o.correcta).texto);
    if (r.length >= 2) assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
    if (r.length >= 2) assert.ok(!lecturas.map(plano).some(l => l.includes(r)), `${i.id}: la lectura del juego trae «${r}»`);
  }
  // A mano: la idea 2 no muestra ∞ antes de Predice; la idea 4 no trae 1/x en «Lee» (el juego sí deja probar k/x + m, con otro intervalo); la
  // idea 5 no dice que a un conjunto le falte su mayor o su menor elemento.
  const N = idea('notacion');
  assert.ok(!/∞/.test(plano([N.lee.tarjetas.map(t => [t.texto, t.ecuacion]), N.juega.consigna])));
  assert.ok(!/1\/x|inverso/.test(plano(idea('acotar').lee.tarjetas.map(t => [t.texto, t.ecuacion]))));
  const A5 = idea('acotados'), g5 = Glosario.porIdea(def)[4];
  assert.ok(!/no tiene (máximo|mínimo|mayor|menor)|sin máximo|sin mínimo/i.test(plano([A5.lee.tarjetas.map(t => [t.texto, t.ecuacion]), A5.juega.consigna, g5.flatMap(e => [e.def, e.simple, ...(e.ejemplos || [])])])));
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, y es la correcta`, () => {
  let n = 0;
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(c.opciones.length >= 3, `${i.id} ${s}: ${ops}`);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.datos, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1x\b|\+ 0(?![\d,])|− 0(?![\d,])/.test(todo), `${i.id} ${s}: ${todo}`);
    const V = verdad(c);
    assert.ok(V, `${i.id} ${s}: tipo ${c._v && c._v.tipo} sin comprobación`);
    const ex = extremosDe(c.opciones);
    const buenas = c.opciones.filter(o => cumple(V, o.texto, ex));
    assert.equal(buenas.length, 1, `${i.id} ${s} (${c._v.tipo}): ${plano(c.pregunta)} → ${ops.join(' / ')}`);
    assert.ok(buenas[0].correcta, `${i.id} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.equal(n, 5 * SEMILLAS);
});

test('«Así se resuelve» llega a la respuesta de su caso, en 100 semillas por idea', () => {
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const r = i.resuelve.generar(s);
    assert.ok(r.pasos.length >= 3 && r.pasos[0].tipo === 'pide');
    assert.ok(cumple(verdad(r), r.respuesta), `${i.id} ${s} (${r._v.tipo}): ${plano(r.enunciado)} → ${plano(r.respuesta)}`);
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

test('las cuentas de los ejemplos de nivel 3, rehechas aparte', () => {
  const ej = (id, n) => plano(idea(id).ejemplos[n - 1].respuesta);
  const suma = (I, f = n => n) => ENT.filter(n => dentro(I, n)).reduce((s, n) => s + f(n), 0);
  const cuenta = I => ENT.filter(n => dentro(I, n)).length;
  assert.ok(ej('notacion', 12).endsWith(String(cuenta({ a: -4, ca: true, b: 3, cb: false }))));
  assert.ok(ej('notacion', 13).endsWith(String(suma({ a: -3, ca: false, b: 5, cb: true }))));
  assert.ok(ej('intervalos', 13).endsWith(String(cuenta({ a: -1, ca: true, b: 3, cb: true }))));
  assert.ok(ej('acotar', 12).endsWith(String(ENT.filter(y => dentro({ a: -2, ca: false, b: 3, cb: true }, (y - 1) / 2)).length)));
  assert.ok(ej('acotar', 14).endsWith(String(Math.max(...[-3, 2].map(x => 4 - 3 * x)))));
  assert.ok(ej('acotados', 13).endsWith('3') && 5 + -2 === 3);
  assert.ok(ej('acotados', 14).endsWith(String([-1, 2.9, 3, 3.5, 10].filter(c => BASE.every(x => !dentro({ a: -1, ca: true, b: 3, cb: false }, x) || x <= c)).length)));
  // Los «Infinitos» de la densidad y el «No tiene máximo» de ⟨1; 6⟩.
  assert.ok(ej('acotados', 15).endsWith('Infinitos') && ej('acotados', 12).endsWith('No tiene máximo'));
});

test('notación del curso: intervalos con ⟨ ⟩ y «;», nunca «(a, b)» ni ∞ con corchete fuera de los errores NR-08', () => {
  const todo = [def.ideas.map(i => [i.ejemplos, i.lee, i.regla, i.mira, i.juega.consigna]), def.glosario];
  for (const i of def.ideas) for (let s = 0; s < 40; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
  const t = JSON.stringify(todo, (k, v) => (k === 'alt' ? undefined : v));
  assert.ok(!/[([]−?\d+, −?\d+[)\]]|\(−∞|\+∞\)|\(−?\d+; |; −?\d+\)/.test(t), (t.match(/.{20}([([]−?\d+, −?\d+[)\]]|\(−?\d+; ).{5}/) || [''])[0]);
  // Un ∞ con corchete solo aparece como opción incorrecta NR-08 (y en su explicación) o en los textos que la refutan.
  for (const i of def.ideas) for (let s = 0; s < 100; s++) {
    const c = i.ahoraTu.generar(s);
    for (const o of c.opciones) if (/\[−∞|\+∞\]/.test(plano(o.texto))) assert.equal(o.error, 'NR-08', `${i.id} ${s}: ${plano(o.texto)}`);
    assert.ok(!/\[−∞|\+∞\]/.test(plano([c.solucion.texto, c.solucion.ecuacion])), `${i.id} ${s}`);
  }
});

test('la unidad carga sola y el ícono del catálogo usa ⟩', () => {
  const dib = require('fs').readFileSync(path.join(__dirname, '..', '..', '..', 'app', 'dibujos', 'algebra.js'), 'utf8');
  const linea = dib.split('\n').find(l => /P\.t\(116, 44, /.test(l) && /'\[', 26/.test(l));
  assert.ok(linea && linea.includes("'⟩'"), 'el ícono de la unidad usa ⟩');
  assert.equal(def.unidad, 'algebra.numeros-reales');
});

// ---------- Auditoría del 23 dic ----------
const inicioDe = m => Object.fromEntries(m.controles.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
const mesa = id => def.laboratorio.find(m => m.id === id);

test('el laboratorio, al abrir, no trae la respuesta de una Predice (se puede entrar antes de predecir)', () => {
  // Idea 3: la Predice cruza dos tramos que se tocan en un extremo y da ∅. La mesa no abre con un ∅ ni con tramos que se tocan.
  const M1 = mesa('dos-intervalos'), v1 = inicioDe(M1);
  assert.ok(!/∅/.test(plano(M1.lectura(v1))), `dos-intervalos abre con ${plano(M1.lectura(v1))}`);
  assert.ok(![v1.a1, v1.b1].includes(v1.a2) && ![v1.a1, v1.b1].includes(v1.b2), 'dos-intervalos abre con A y B tocándose en un extremo');
  // Idea 5: la Predice pregunta por el mayor elemento de un tramo abierto. La mesa no lo dice al abrir, ni en lo que se lee
  // antes de tocar nada (consigna y retos).
  const M2 = mesa('supremo-infimo'), v2 = inicioDe(M2), SIN = /sin (máximo|mínimo)|no tenga (máximo|mínimo)|no tiene (máximo|mínimo)|sin él/i;
  assert.ok(!SIN.test(plano(M2.lectura(v2))), `supremo-infimo abre con ${plano(M2.lectura(v2))}`);
  assert.ok(!SIN.test(plano([M2.consigna, M2.invitaciones.map(r => r.texto)])), 'supremo-infimo: la consigna o un reto dice que falta el máximo');
  // Ningún reto está cumplido al abrir.
  for (const M of def.laboratorio) for (const r of M.invitaciones || []) assert.ok(!r.logrado(inicioDe(M), []), `${M.id}: «${r.texto}» cumplido al abrir`);
});

test('reto «A ∩ B sea un solo número»: no se cumple con un intervalo reducido a un punto (su «bien» habla de tocarse)', () => {
  const r = mesa('dos-intervalos').invitaciones[0];
  assert.ok(r.logrado({ a1: -1, b1: 3, a2: 3, b2: 5, ext: 'cc', op: '∩' }, []), 'tocándose en el 3, cerrados');
  assert.ok(!r.logrado({ a1: 2, b1: 2, a2: 0, b2: 5, ext: 'cc', op: '∩' }, []), 'A = {2} dentro de B no es tocarse');
  assert.ok(!r.logrado({ a1: -1, b1: 3, a2: 3, b2: 5, ext: 'ca', op: '∩' }, []), 'B abierto en el 3: ∅');
});

test('lector en frío (23 dic): la práctica de la idea 1 abre con el tipo de su regla, y la voz no habla de multiplicar', () => {
  const O = idea('orden');
  assert.equal(O.ahoraTu.generar(0)._v.tipo, 'afin');
  assert.equal(O.resuelve.generar(0)._v.tipo, 'afin');
  assert.ok(!/multiplica/.test(O.ahoraTu.voz), 'un tercio de los casos ordena números: ahí no se multiplica nada');
});

test('x es violeta en toda la unidad: el eje de cada recta y ningún rótulo «x» en naranja', () => {
  const rectas = [];
  const mira = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(mira); if (Array.isArray(o.elementos) && o.min !== undefined) rectas.push(o); Object.values(o).forEach(mira); };
  for (const i of def.ideas) {
    mira([i.predice, i.mira, i.regla, i.ejemplos]);
    for (const v of Teoria.grilla(i.juega.controles).slice(0, 60)) mira(i.juega.dibujo(v));
    for (let s = 0; s < 40; s++) mira([i.ahoraTu.generar(s), i.resuelve.generar(s)]);
  }
  for (const M of def.laboratorio.filter(m => m.pieza === 'recta')) mira(M.dibujo(inicioDe(M)));
  assert.ok(rectas.length > 100);
  for (const r of rectas) {
    assert.equal(r.color, 'f', `eje con color ${r.color}: ${r.alt}`);
    for (const e of r.elementos) assert.ok(!(e.rotulo === 'x' && e.color !== 'f'), `rótulo «x» en ${e.color}: ${r.alt}`);
  }
  assert.ok(!fichas(idea('acotar').juega.leyenda).some(x => x.t === 'x' && x.v !== 'c-f'), 'leyenda de la idea 4: x en otro color');
});

test('opciones y explicaciones sin tropiezos: intervalos bien ordenados, sin «entre 3 y 3» ni «de el»', () => {
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), r = i.resuelve.generar(s);
    const textos = [c.solucion.texto, ...c.opciones.map(o => o.siFuera), ...r.pasos.map(p => p.texto)].map(plano).join(' · ');
    assert.ok(!/entre (\S+) y \1 hay/.test(textos), `${i.id} ${s}: ${textos.match(/entre (\S+) y \1 hay.{0,40}/)}`);
    assert.ok(!/\b(de|a) el \d|\b(de|a) el −/.test(textos), `${i.id} ${s}: «de el»`);
    // Solo el error «no ordena de menor a mayor» puede traer un intervalo al revés.
    for (const o of c.opciones) if (/^[⟨[].*[⟩\]]$/.test(plano(o.texto)) && !['sin-vuelta', 'orden', 'cerrado'].includes(o.id)) assert.ok(leer(plano(o.texto)), `${i.id} ${s} (${o.id}): ${plano(o.texto)} está mal escrito`);
  }
});

test('idea 5: en el juego, b y c llevan su letra, y el ejemplo «Un conjunto sin techo» no usa una k sin presentar', () => {
  const A5 = idea('acotados'), d = A5.juega.dibujo({ b: 3, c: 1 }).datos;
  assert.deepEqual(d.elementos.filter(e => e.tipo === 'punto' && e.rotulo).map(e => e.rotulo).sort(), ['b', 'c']);
  assert.ok(!/\bk\b/.test(plano(A5.ejemplos.find(e => e.titulo === 'Un conjunto sin techo').solucion.map(p => p.texto))));
});

test('idea 3: los ejemplos con dos tramos acotados traen la recta con los dos, sin el resultado', () => {
  const con = idea('intervalos').ejemplos.filter(e => e.figura && e.figura.pieza === 'recta');
  assert.ok(con.length >= 9, `${con.length} ejemplos con recta`);
  for (const e of con) {
    assert.equal(e.figura.datos.elementos.length, 2, e.titulo);
    assert.ok(e.figura.datos.elementos.every(x => x.color !== 'f'), `${e.titulo}: la figura trae el resultado`);
    const r = plano(e.respuesta).replace(/^[A-E], /, '');
    if (/[;∅]/.test(r)) assert.ok(!plano(e.figura.datos.elementos.map(x => x.rotulo)).includes(r) && !e.figura.datos.alt.includes(r), `${e.titulo}: la figura dice ${r}`);
  }
});

// ---------- Pasada final del 23 dic (segunda ronda del lector) ----------
test('idea 1: el juego multiplica y suma, y el caso de la Predice (5 − a, o sea k = −1 y m = 5) no se puede armar', () => {
  const J = idea('orden').juega, g = Teoria.grilla(J.controles);
  assert.ok(J.controles.some(c => c.id === 'm'), 'falta el sumando m');
  assert.ok(g.some(v => v.k < 0 && v.m !== 0 && J.mision.logrado(v)));
  assert.ok(!g.some(v => v.k === -1 && v.m === 5), 'el juego arma 5 − a');
  for (const v of g) {
    const d = J.dibujo(v).datos, arriba = d.elementos.filter(e => e.fila > 1).map(e => e.x);
    assert.deepEqual(arriba, [v.k * v.a + v.m, v.k * v.b + v.m]);
    assert.ok(arriba.every(x => x >= d.min && x <= d.max), `fuera de la recta: ${JSON.stringify(v)}`);
    assert.ok(J.mision.logrado(v) === (v.a < v.b && v.k < 0), JSON.stringify(v));
  }
});

test('idea 4: el juego deja probar kx + m y k/x + m sobre [1; 2⟩; cada lectura sale de recorrer x, y no arma la Predice', () => {
  const J = idea('acotar').juega, g = Teoria.grilla(J.controles);
  assert.ok(g.some(v => v.e === 'div') && g.some(v => v.e === 'lin'));
  for (const v of g) {
    const fx = x => (v.e === 'div' ? v.k / x : v.k * x) + v.m, lect = plano(J.lectura(v)), S = leer(lect.split(' ∈ ')[1]);
    assert.ok(S, `no se lee: ${lect}`);
    // Por otra ruta: 400 valores de x en [1; 2⟩ caen dentro; el valor en x = 2 no está, salvo que la expresión sea constante.
    for (let n = 0; n < 400; n++) assert.ok(S.pert(fx(1 + n / 400)), `${lect}: falla con x = ${1 + n / 400}`);
    assert.equal(S.pert(fx(2)), v.k === 0, `${lect}: el valor en x = 2`);
    for (const dy of [-0.26, 0.26]) for (const y of [fx(1), fx(2)]) if ((y + dy - fx(1)) * (y + dy - fx(2)) > 0) assert.ok(!S.pert(y + dy), `${lect}: sobra ${y + dy}`);
    const d = J.dibujo(v).datos;
    assert.ok(d.elementos.every(e => [e.a, e.b, e.x].filter(z => z !== undefined && z !== null).every(z => z >= d.min && z <= d.max)), `fuera de la recta: ${lect}`);
    assert.ok(!/1\/5|0,2\b/.test(lect), `la lectura trae un extremo de la Predice: ${lect}`);
  }
  assert.ok(!/\[2; 5\]/.test(plano([J.consigna, J.mision.texto, J.leyenda.map(l => [l.s, l.t])])));
});

test('ejemplos de un solo paso: el Dato da lo que se necesita, no la propiedad ya aplicada (lector, tarjetas 01, 02 y 10)', () => {
  const de = (id, titulo) => idea(id).ejemplos.find(e => e.titulo === titulo).datos.join(' · ');
  assert.ok(!/conserva el sentido/.test(de('orden', 'Sumar a los dos lados')));
  assert.ok(!/se pueden sumar lado a lado/.test(de('orden', 'Sumar dos desigualdades')));
  for (const t of ['Sumar a un intervalo', 'Multiplicar por 2', 'Cambiar de signo']) assert.ok(!/el sentido/.test(de('acotar', t)), t);
});

// ---------- Segundo lector en frío (23 dic) ----------
test('idea 1: la misión no promete lograrse con m, y la pista no nombra un valor que no la cumpla', () => {
  const J = idea('orden').juega, g = Teoria.grilla(J.controles);
  assert.ok(!/suma un m/.test(J.mision.texto));
  // Con k fijo, mover m nunca cambia si la misión está cumplida: por eso el texto no puede pedir «suma un m».
  for (const v of g) assert.equal(J.mision.logrado(v), J.mision.logrado({ ...v, m: 0 }));
  // Si la pista nombra un valor («k = 0»), con ese valor alguien tiene que cumplir la misión.
  for (const [, id, n] of plano(J.voz).matchAll(/\b([abkm]) = (−?\d+)/g)) assert.ok(g.some(v => v[id] === +n.replace('−', '-') && J.mision.logrado(v)), `la pista dice ${id} = ${n} y así no se cumple`);
  assert.ok(!/negativo/.test(plano([J.voz, J.mision.texto, J.consigna])), 'la pista o la misión regalan «negativo»');
});

test('ningún aro de arrastre tapa el extremo de un tramo: van sobre el eje, y cada extremo se dibuja según su corchete', () => {
  const Recta = require('../../../nucleo/kit/piezas/recta.js');
  const revisar = (nombre, controles, dibujo, arrastres, texto) => {
    for (const v of Teoria.grilla(controles).slice(0, 4000)) {
      const d = dibujo(v), g = Recta.geometria(d);
      for (const a of arrastres) assert.equal(a.donde(v).y, g.filaY(0), `${nombre}: la manija ${a.id} no está sobre el eje`);
      // Cada conjunto escrito (color → texto) se compara con lo dibujado en ese color: extremo lleno ⇔ el número pertenece.
      for (const [color, escrito] of Object.entries(texto(v))) {
        const S = leer(escrito); assert.ok(S, `${nombre}: no se lee «${escrito}»`);
        for (const e of d.elementos.filter(x => x.color === color && !/cotas/.test(x.rotulo || ''))) {
          if (e.tipo === 'punto') assert.equal(!e.abierto, S.pert(e.x), `${nombre} ${escrito}: el punto ${e.x}`);
          else { if (e.a !== null) assert.equal(!!e.ca, S.pert(e.a), `${nombre} ${escrito}: extremo ${e.a}`); if (e.b !== null) assert.equal(!!e.cb, S.pert(e.b), `${nombre} ${escrito}: extremo ${e.b}`); }
        }
      }
    }
  };
  const J3 = idea('intervalos').juega, J4 = idea('acotar').juega, J5 = idea('acotados').juega;
  const partes3 = v => { const m = plano(J3.dibujo(v).datos.alt).match(/, B = (.+); A [∩∪−] B = (.+)$/); return { i: m[1], f: m[2] }; };
  revisar('intervalos', J3.controles, v => J3.dibujo(v).datos, J3.arrastres, v => ({ o: '⟨−1; 3]', ...partes3(v) }));
  revisar('acotar', J4.controles, v => J4.dibujo(v).datos, J4.arrastres || [], v => ({ o: '[1; 2⟩', f: plano(J4.lectura(v)).split(' ∈ ')[1] }));
  revisar('acotados', J5.controles, v => J5.dibujo(v).datos, J5.arrastres, v => ({ o: v.c >= 0 && v.c <= v.b ? `[0; ${v.b}]` : `[0; ${v.b}] ∪ {${v.c}}` }));
  assert.ok(!(J4.arrastres || []).length, 'idea 4: los controles son la expresión, k y m; no hay nada que arrastrar');
  for (const M of def.laboratorio.filter(m => m.pieza === 'recta')) {
    assert.ok(M.arrastres.length >= 2);
    revisar(M.id, M.controles, v => M.dibujo(v).datos, M.arrastres, () => ({}));
  }
  // Al abrir, c está fuera del tramo: se ve para qué sirve el número suelto.
  const ini = inicioDe(J5); assert.ok(ini.c > ini.b);
});

test('tarjeta «Un conjunto sin techo»: pregunta bien armada y cierre exacto (acotado por abajo, no por arriba)', () => {
  const e = idea('acotados').ejemplos.find(x => x.titulo === 'Un conjunto sin techo');
  assert.match(plano(e.enunciado), /^¿El conjunto S = ⟨0; \+∞⟩ tiene alguna cota superior\?$/);
  assert.match(plano(e.respuesta), /no está acotado superiormente/);
  assert.ok(!/no es acotado/.test(plano(e.respuesta)));
});

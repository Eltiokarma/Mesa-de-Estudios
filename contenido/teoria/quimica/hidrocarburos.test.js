// Prueba propia de «Química orgánica: hidrocarburos». La unidad se comprueba como si ya llevara `calidad: 2`. Los
// casos y los ejemplos se rehacen aquí con un lector de fórmulas propio (grafo de átomos), sin el motor de la escena.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../../../nucleo/teoria.js');
const U = require('./hidrocarburos.js');
const MP = require('../../../plantillas/hidrocarburos-practica/motor.js');
const CAT = require('../../../catalogo/cursos/quimica.json');
for (const r of U.requiere) require('../../..' + r);

const DIG = '₀₁₂₃₄₅₆₇₈₉', sb = n => String(n).split('').map(d => DIG[d]).join('');
const CH = (c, h) => `C${c > 1 ? sb(c) : ''}H${h > 1 ? sb(h) : ''}`;
const plano = x => (x === null || x === undefined ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plano).join('') : x.v ? x.t : x.negrita ? plano(x.negrita) : x.llave ? plano(x.llave) + plano(x.nota) : x.sub ? plano(x.sub[1]) : plano(Object.values(x)));
function leer(s) {
  const at = [], en = [], pon = (t, con, o) => { at.push(t); if (con !== null) en.push([con, at.length - 1, o]); return at.length - 1; };
  const trozo = (txt, previo) => { let i = 0, ult = previo, o = 1; const num = () => { let k = ''; while (DIG.includes(txt[i] || ' ')) k += DIG.indexOf(txt[i++]); return k ? +k : 1; };
    while (i < txt.length) { const c = txt[i]; if ('–=≡'.includes(c)) { o = '–=≡'.indexOf(c) + 1; i++; continue; }
      if (c === '(') { const j = txt.indexOf(')', i), d = txt.slice(i + 1, j); i = j + 1; const k = num(); for (let q = 0; q < k; q++) trozo(d, ult); continue; }
      const el = /^(Cl|Br|[CHO])/.exec(txt.slice(i))[1]; i += el.length; if (el === 'C') { ult = pon('C', ult, o); o = 1; } else { const k = num(); for (let q = 0; q < k; q++) pon(el, ult, 1); } } };
  trozo(s, null); return { at, en };
}
const cu = (m, x) => m.at.filter(a => a === x).length, fm = s => { const m = leer(s); return CH(cu(m, 'C'), cu(m, 'H')); };
const pi = s => leer(s).en.reduce((t, e) => t + e[2] - 1, 0), sig = s => leer(s).en.length;
const idea = id => U.ideas.find(i => i.id === id), E = (id, k) => idea(id).ejemplos[k], res = (id, k) => plano(E(id, k).respuesta);
const sem = i => Array.from({ length: 200 }, (_, s) => s * 7 + i);

test('la unidad cumple calidad 2 sin faltas (120 semillas)', () => {
  assert.deepEqual(T.problemas(Object.assign({}, U, { calidad: 2 }), { temas: CAT.unidades.find(u => u.id === U.unidad).temas, semillas: 120 }), []);
});
test('misiones: no se cumplen al abrir y se alcanzan con los controles', () => {
  for (const i of U.ideas) {
    const ini = Object.fromEntries(i.juega.controles.map(c => [c.id, c.opciones ? c.opciones[0].valor : c.inicio])); assert.ok(!i.juega.mision.logrado(ini), i.id);
    const c = i.juega.controles[0]; assert.equal(c.opciones.filter(o => i.juega.mision.logrado(Object.assign({}, ini, { [c.id]: o.valor }))).length, 1, i.id);
  }
});
test('textos: sin guion bajo, NaN ni undefined, en 400 semillas de cada momento generado', () => {
  for (const i of U.ideas) for (let s = 0; s < 400; s++) { const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s); assert.doesNotMatch(plano([a.pregunta, a.opciones.map(o => [o.texto, o.siFuera || '']), a.solucion.texto, a.solucion.ecuacion, r.enunciado, r.pasos.map(p => [p.texto, p.ecuacion || '']), r.respuesta]), /_|\^|NaN|undefined|\[object/); }
});
test('cada tipo de la práctica llega a su idea en «Ahora tú» y en «Así se resuelve»; una sola correcta', () => {
  for (const i of U.ideas) { const n = MP.TIPOS_POR_IDEA[i.id].length, vistos = new Set();
    for (const s of sem(0)) { const a = i.ahoraTu.generar(s); assert.equal(a.opciones.filter(o => o.correcta).length, 1); assert.ok(a.opciones.length >= 4 && a.datos.length); vistos.add(plano([a.datos, a.pregunta.slice(-1)])); }
    assert.ok(vistos.size >= n, `${i.id}: ${vistos.size}`); }
});
test('los dibujos de las fórmulas tienen los átomos y uniones de la fórmula, sin rótulos encimados', () => {
  for (const i of U.ideas) for (const f of [...i.ejemplos.map(e => e.figura), ...sem(1).slice(0, 80).flatMap(s => [i.ahoraTu.generar(s).dibujo, i.resuelve.generar(s).dibujo])].filter(Boolean)) {
    const A = f.datos.atomos, k = f.datos.escala;
    for (const e of f.datos.enlaces) assert.ok(A.find(a => a.id === e.a) && A.find(a => a.id === e.b));
    for (let x = 0; x < A.length; x++) for (let y = 0; y < x; y++) { const w = t => 5.2 * [...t].length; assert.ok(Math.abs(A[x].y - A[y].y) * k > 15 || Math.abs(A[x].x - A[y].x) * k > w(A[x].t) + w(A[y].t) - 6, `${i.id}: ${A[x].t} sobre ${A[y].t} (${A.map(a => a.t).join(' ')})`); }
    const xs = A.map(a => a.x * k); assert.ok(Math.max(...xs) - Math.min(...xs) <= 262, `ancho en ${i.id}`);
  }
});
test('nivel 3: cinco alternativas distintas, letras C, A, E, B, D y cada incorrecta explicada', () => {
  for (const i of U.ideas) { const n3 = i.ejemplos.filter(e => e.nivel === 3); assert.equal(n3.map(e => plano(e.respuesta)[0]).join(''), 'CAEBD', i.id);
    for (const e of n3) { assert.equal(new Set(e.alternativas).size, 5); const L = plano(e.respuesta)[0]; assert.equal(`${L}, ${e.alternativas['ABCDE'.indexOf(L)]}`, plano(e.respuesta)); const x = plano(e.solucion[e.solucion.length - 1].texto); for (const l of 'ABCDE') if (l !== L) assert.ok(new RegExp(`la ${l} `, 'i').test(x), `${i.id} ${e.titulo}: ${l}`); } }
});
test('ejemplos de la idea 1 rehechos', () => {
  const id = 'carbono-enlaces';
  assert.ok(res(id, 4).includes(CH(6, 14))); assert.ok(res(id, 6).includes(CH(6, 12))); assert.equal(sig('CH₃–CH₂–CH₃'), 10);
  const s = 'CH₂=CH–CH₂–C≡CH'; assert.equal(res(id, 10), `C, ${sig(s)} σ y ${pi(s)} π`);
  assert.equal(5 * 12 + 12, 72); assert.equal(res(id, 11), `A, ${CH(5, 12)}`); assert.equal(res(id, 13), `B, ${2 * 9 + 2 - 2 - 4} H`); assert.equal(res(id, 14), `D, ${2 * sig('CH₂=CH–CH₃')} mol`);
  const m = leer('CH₃–C≡C–CH=CH₂'), o = m.at.map((a, i) => (a === 'C' ? Math.max(...m.en.filter(e => e.includes(i) && (e[0] === i || e[1] === i)).map(e => e[2])) : 0)); assert.deepEqual([3, 2, 1].map(k => o.filter(x => x === k).length), [2, 2, 1]); assert.equal(res(id, 12), 'E, VFV');
});
test('ejemplos de la idea 2 rehechos', () => {
  const id = 'formulas-cadenas'; assert.equal(res(id, 0), fm('CH₃–CH₂–CH₃')); assert.equal(res(id, 5), fm('CH₃–C(CH₃)₂–CH₂–CH₂–CH₃')); assert.equal(res(id, 6), 'CH₃–CH₂–CH₂–CH₂–CH₃');
  assert.equal(res(id, 7), CH(5, 2 * 5)); assert.equal((2 * 8 + 2 - 14) / 2, 2); assert.equal((2 * 8 + 2 - 12) / 2 - 2, 1); assert.equal(6 * 12 + 12, 84); assert.equal((2 * 10 + 2 - 16) / 2, 3); assert.equal(res(id, 14), `D, ${CH(8, 2 * 8 + 2 - 4)}`);
});
test('ejemplos de la idea 3 rehechos', () => {
  const id = 'aromaticos'; assert.equal(res(id, 0), CH(7, 5 + 3)); assert.equal(res(id, 5), CH(8, 5 + 3)); assert.equal((22 - 8) / 2 - 2, 5); assert.equal(res(id, 7), CH(8, 4 + 6)); assert.equal(res(id, 10), `C, ${7 + 8} σ y 3 π`);
  assert.equal(res(id, 12), `E, ${(72 / 78 * 100).toFixed(1).replace('.', ',')} %`); assert.deepEqual([72 / 84, 72 / 86, 6 / 78].map(x => (x * 100).toFixed(1)), ['85.7', '83.7', '7.7']); assert.equal(res(id, 13), `B, ${CH(13, 12)}`); assert.equal(res(id, 14), `D, ${2 * 7}`);
});
test('ejemplos de la idea 4: los isómeros se cuentan construyendo todas las cadenas', () => {
  // Todos los árboles de n carbonos con cuatro uniones como máximo, sin repetir (forma canónica desde cada nodo).
  const can = (v, i, p) => `(${v[i].filter(x => x !== p).map(x => can(v, x, i)).sort().join('')})`, forma = v => v.map((_, i) => can(v, i, -1)).sort()[0];
  const crece = L => { const m = new Map(); for (const v of L) v.forEach((q, i) => { if (q.length < 4) { const w = v.map(x => x.slice()); w[i].push(v.length); w.push([i]); m.set(forma(w), w); } }); return [...m.values()]; };
  let L = [[[]]]; const N = [1]; for (let n = 2; n <= 7; n++) { L = crece(L); N.push(L.length); } assert.deepEqual(N, [1, 1, 1, 2, 3, 5, 9]);
  assert.equal(res('isomeros-estructurales', 10), 'C, 5');
  const c4 = crece(crece(crece([[[]]]))), lugares = c4.reduce((t, v) => t + new Set(v.map((q, i) => (q.length < 4 ? can(v, i, -1) : null)).filter(Boolean)).size, 0); assert.equal(res('isomeros-estructurales', 14), `D, ${lugares}`);
  assert.equal(res('isomeros-estructurales', 6), CH(8, 18)); assert.equal(fm('CH₂=CH–CH₃'), CH(3, 6));
  const MH = require('../../../plantillas/hidrocarburos/motor.js'); for (const [s, k] of [['CH₃–CH(CH₃)–CH(CH₃)–CH₃', 5], ['CH₃–CH(CH₂–CH₃)–CH₂–CH₂–CH₂–CH₃', 7], ['CH₃–CH₂–CH=CH–CH₂–CH₃', 8], ['CH₃–C(CH₃)₂–CH₂–CH(CH₃)–CH₃', 11]]) assert.equal(MH.nombre(s).nombre.toLowerCase(), res('isomeros-estructurales', k).replace(/^A, /, '').toLowerCase());
});
test('ejemplos de la idea 5: carbonos quirales y grupos comparados enteros', () => {
  const r = (m, i, p) => `${m.at[i]}[${m.en.filter(e => (e[0] === i || e[1] === i) && !(e[0] === p || e[1] === p)).map(e => e[2] + r(m, e[0] === i ? e[1] : e[0], i)).sort()}]`;
  const q = s => { const m = leer(s); return m.at.map((a, i) => i).filter(i => m.at[i] === 'C').filter(i => { const v = m.en.filter(e => e[0] === i || e[1] === i); return v.length === 4 && new Set(v.map(e => r(m, e[0] === i ? e[1] : e[0], i))).size === 4; }).length; };
  assert.equal(res('cis-trans-optica', 12), `E, ${q('CH₃–CHCl–CHBr–CH₃')}`); assert.equal(q('CH₃–CH₂–CH(CH₃)–CH₂–CH₂–CH₂–CH₃'), 1); assert.equal(q('CH₃–CH(CH₃)–CH(CH₃)–CH₂–CH₃'), 1);
  for (const s of ['CH₃–CH(CH₃)–CH₂–CH₂–CH₂–CH₃', 'CH₃–CH₂–CH(CH₃)–CH₂–CH₃', 'CH₃–CH(CH₃)–CH₂–CH(CH₃)–CH₃', 'CH₃–C(CH₃)₂–CH₂–CH₃']) assert.equal(q(s), 0);
  assert.equal(res('cis-trans-optica', 14), `D, ${new Set(['cc', 'ct', 'tc', 'tt'].map(x => [x, [...x].reverse().join('')].sort()[0])).size}`);
});
test('ejemplos de la idea 6: balances', () => {
  const id = 'reacciones-organicas', o2 = (c, h) => c + h / 4; assert.equal(o2(7, 16), 11); assert.equal(res(id, 10), `C, ${3 * 44} g`); assert.equal(res(id, 11), `A, ${CH(6, 14 - 4)}`); assert.equal(res(id, 12), `E, ${CH(4, 10)}`); assert.equal(res(id, 14), `D, ${o2(1, 4) + o2(3, 8)} mol`); assert.equal(56 / 28, 2);
  assert.equal(fm('CH₂Cl–CHCl–CH₃'), CH(3, 6)); assert.equal(fm('CH₃–CH₂–CHCl–CH₃'), CH(4, 9));
});
test('color: en las ideas 1 y 5 los dobles van en tinta, sin rojo junto al verde', () => {
  for (const i of [U.ideas[0], U.ideas[4]]) { const figs = [i.predice.dibujo, i.predice.revelar, { datos: i.mira.datos }, ...i.ejemplos.map(e => e.figura), ...sem(2).slice(0, 40).map(s => i.ahoraTu.generar(s).dibujo), ...i.juega.controles[0].opciones.map(o => i.juega.dibujo({ [i.juega.controles[0].id]: o.valor, r: 0 }))].filter(Boolean); for (const f of figs) assert.ok(!JSON.stringify(f.datos).includes('"color":"h"'), i.id); }
});
test('las cinco mesas del laboratorio siguen con sus ids y su idea', () => {
  assert.deepEqual(U.laboratorio.map(m => m.id), ['modelos-sobre-la-mesada', 'enlace-que-gira', 'espejo-no-encaja', 'cadena-que-crece', 'a-contra-b']); assert.deepEqual(Object.keys(U.laboratorioIdeas).sort(), U.laboratorio.map(m => m.id).sort());
});
// Auditoría final (23 dic 2026). Cada prueba falla con la versión anterior de la unidad.
test('auditoría: la predicción de la idea 4 no dice que la figura es el pentano', () => {
  const p = idea('isomeros-estructurales').predice, q = plano(p.pregunta);
  assert.ok(!/es el pentano/.test(q), q); assert.ok(/pentano en fila/.test(q));
  assert.equal(p.dibujo.datos.atomos.filter(a => /^C/.test(a.t)).length, 5);
});
test('auditoría: «Una cadena que dobla» se dibuja como está escrita, sin estirar la cadena de siete', () => {
  const e = E('isomeros-estructurales', 7), d = e.figura.datos, fila = d.atomos.filter(a => /^k/.test(a.id)), rama = d.atomos.filter(a => /^q/.test(a.id));
  assert.equal(res('isomeros-estructurales', 7), '3-metilheptano');
  assert.deepEqual(fila.map(a => a.t), ['CH₃', 'CH', 'CH₂', 'CH₂', 'CH₂', 'CH₃']); assert.deepEqual(rama.map(a => a.t), ['CH₂', 'CH₃']);
  // La fila escrita va de izquierda a derecha y la rama cuelga hacia abajo del segundo carbono: lo mismo que dice el resuelto.
  fila.forEach((a, i) => { if (i) assert.ok(a.x > fila[i - 1].x); }); rama.forEach(a => { assert.equal(a.x, fila[1].x); assert.ok(a.y > fila[1].y); });
  // El dibujo es la misma molécula que la fórmula: 8 C, 18 H, y el carbono de la rama con tres vecinos.
  const H = t => { const m = /^CH?([₀-₉]?)$/.exec(t); return /H/.test(t) ? (m[1] ? DIG.indexOf(m[1]) : 1) : 0; };
  assert.equal(CH(d.atomos.length, d.atomos.reduce((t, a) => t + H(a.t), 0)), fm('CH₃–CH(CH₂–CH₃)–CH₂–CH₂–CH₂–CH₃'));
  for (const a of d.atomos) assert.equal(H(a.t) + d.enlaces.filter(x => x.a === a.id || x.b === a.id).length, 4, a.id);
});
test('auditoría: el espejo de «Mira» (idea 5) es una línea discontinua, no una flecha de dos puntas', () => {
  const d = idea('cis-trans-optica').mira.datos;
  assert.equal((d.flechas || []).filter(f => f.doble).length, 0);
  const l = d.enlaces.filter(e => e.discontinuo); assert.equal(l.length, 1);
  const [a, b] = [l[0].a, l[0].b].map(id => d.atomos.find(x => x.id === id)); assert.equal(a.t + b.t, ''); assert.equal(a.x, b.x); assert.equal(a.desde, 3);
  assert.ok(d.textos.some(t => t.t === 'espejo' && t.x === a.x));
});
test('auditoría: «etil» como en Datos, raíces en el ejemplo de los nombres y flecha (no «=») en las reacciones', () => {
  const todo = JSON.stringify(U.ideas.map(i => [i.ejemplos, i.predice, i.mira, i.regla]));
  assert.ok(!/etilo/.test(todo)); assert.ok(!/ = C₂H₆/.test(todo));
  assert.ok(E('cis-trans-optica', 13).datos.some(x => /pent-/.test(plano(x))));
});

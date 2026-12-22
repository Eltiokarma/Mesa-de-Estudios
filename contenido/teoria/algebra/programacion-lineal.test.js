// Prueba propia de «Inecuaciones con dos variables y programación lineal» (Etapa 15, 10 dic 2026). Lo que el validador
// no mira solo: el validador con calidad 2 simulada, las cinco ideas en orden, los colores (x naranja, y turquesa, Z
// violeta; sin verde ni carmín), las misiones, el texto crudo, las Predice rehechas, y lo más largo: «Ahora tú» y «Así
// se resuelve» en 400 semillas por idea, rehechos por otro camino (los vértices salen de cruzar las rectas de dos en dos
// y quedarse con los cruces que cumplen todo; los enteros, por fuerza bruta; sin el código de la unidad): una sola opción
// es la correcta y es la que sale de los números del caso.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./programacion-lineal.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');

function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t);
  if (t.negrita) return plano(t.negrita);
  if (t.linea) return plano(t.linea);
  return t.t !== undefined ? String(t.t) : '';
}
const liso = t => plano(t).replace(/[   ]/g, ' ');
const fichas = v => (v === null || v === undefined || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(fichas)
  : [...(typeof v.v === 'string' && /^c-/.test(v.v) ? [v] : []), ...Object.values(v).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['semiplano', 'region-factible', 'funcion-objetivo', 'recta-de-nivel', 'casos-especiales'];
const idea = id => def.ideas.find(i => i.id === id);
const EPS = 1e-9;

// ---- Lectura de lo que ve el alumno ----
const aNum = s => { const m = s.replace(/\s/g, '').replace(/−/g, '-').replace(',', '.').match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? +m[1] / (m[2] ? +m[2] : 1) : NaN; };
const numeros = t => (liso(t).replace(/(\d) (\d{3})\b/g, '$1$2').match(/−?\d+(?:,\d+)?(?:\/\d+)?/g) || []).map(aNum);
const punto = t => { const m = liso(t).match(/\((−?[\d,/]+); (−?[\d,/]+)\)/); return m ? [aNum(m[1]), aNum(m[2])] : null; };
const igual = (a, b) => Math.abs(a - b) < 1e-6;
const esPunto = P => o => { const q = punto(o); return !!q && igual(q[0], P[0]) && igual(q[1], P[1]); };
const esNum = x => o => { const n = numeros(o); return n.length === 1 && igual(n[0], x); };

// ---- Geometría por otro camino: restricciones [a, b, op, c] ----
const CMP = { '≤': (u, c) => u <= c + EPS, '<': (u, c) => u < c - EPS, '≥': (u, c) => u >= c - EPS, '>': (u, c) => u > c + EPS };
const cumple = (R, P) => R.every(([a, b, op, c]) => CMP[op](a * P[0] + b * P[1], c));
function vertices(R) {
  const out = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const [a1, b1, , c1] = R[i], [a2, b2, , c2] = R[j], D = a1 * b2 - a2 * b1;
    if (Math.abs(D) < EPS) continue;
    const P = [(c1 * b2 - c2 * b1) / D, (a1 * c2 - a2 * c1) / D];
    if (cumple(R, P) && !out.some(q => igual(q[0], P[0]) && igual(q[1], P[1]))) out.push(P);
  }
  return out;
}
const NN = [[1, 0, '≥', 0], [0, 1, '≥', 0]];
const Z = (p, q) => P => p * P[0] + q * P[1];
const extremo = (V, z, max = true) => V.reduce((m, P) => ((max ? z(P) > z(m) : z(P) < z(m)) ? P : m), V[0]);
function area(V) {   // ordena por ángulo alrededor del centro y aplica la fórmula del área
  const c = [V.reduce((t, P) => t + P[0], 0) / V.length, V.reduce((t, P) => t + P[1], 0) / V.length];
  const W = V.slice().sort((u, w) => Math.atan2(u[1] - c[1], u[0] - c[0]) - Math.atan2(w[1] - c[1], w[0] - c[0]));
  return Math.abs(W.reduce((t, P, i) => { const Q = W[(i + 1) % W.length]; return t + P[0] * Q[1] - Q[0] * P[1]; }, 0)) / 2;
}

// El comparador de la opción correcta, rehecho desde los números del caso (_v).
function verdad(v) {
  switch (v.tipo) {
    case 'cumple': return o => { const P = punto(o); return CMP[v.signo](v.R[0] * P[0] + v.R[1] * P[1], v.R[2]); };
    case 'traducir': return o => liso(o) === `${v.p}x + ${v.q}y ${v.max ? '≤' : '≥'} ${v.T}`;
    case 'lado': { const origen = CMP[v.signo](0, v.R[2]), entra = v.signo === '≤' || v.signo === '≥';
      return o => liso(o) === `El lado ${origen ? 'del origen' : 'contrario al origen'}, ${entra ? 'con' : 'sin'} la recta`; }
    case 'contar': { let n = 0; for (let x = 0; x <= 40; x++) for (let y = 0; y <= 40; y++) if (v.R[0] * x + v.R[1] * y <= v.R[2]) n++; return esNum(n); }
    case 'pertenece': return o => { const P = punto(o); return v.L.every(([R, sg]) => CMP[sg](R[0] * P[0] + R[1] * P[1], R[2])); };
    case 'cruce': { const y = (v.t - v.s) / (v.b - 1); return esPunto([v.s - y, y]); }
    case 'cuantos': return esNum(vertices([...NN, [1, 1, '≤', v.s], [1, 0, '≤', v.m], [0, 1, '≤', v.n]]).length);
    case 'area': return esNum(area(vertices([...NN, [1, 1, '≤', v.s], [1, 0, '≤', v.m]])));
    case 'evaluar': return esNum(v.p * v.x0 + v.q * v.y0);
    case 'mismoNivel': return o => { const P = punto(o); return igual(Z(v.p, v.q)(P), v.p * v.x0 + v.q * v.y0) && !(P[0] === v.x0 && P[1] === v.y0); };
    case 'mejor': return esPunto(extremo(v.puntos, Z(v.p, v.q)));
    case 'corte': return esNum((v.p * v.x1 + v.q * v.y1) / v.q);
    case 'maxVertices': return esNum(Math.max(...v.V.map(Z(v.p, v.q))));
    case 'maxRestr': return esPunto(extremo(vertices([...NN, [1, 1, '≤', v.s], [1, 0, '≤', v.m], [0, 1, '≤', v.n]]), Z(v.p, v.q)));
    case 'minimo': return esNum(10 * Math.min(...vertices([[1, 1, '≥', v.s], [1, 0, '≤', v.m], [0, 1, '≤', v.n]]).map(Z(v.p, v.q))));
    case 'taller': return esNum(Math.max(...vertices([...NN, [v.a, 1, '≤', v.t], [1, 1, '≤', v.s]]).map(Z(v.p, v.q))));
    case 'empate': { const z = Z(v.p, v.q), max = Math.max(...v.V.map(z)), top = v.V.filter(P => igual(z(P), max));
      return o => (top.length === 2 ? liso(o).startsWith('En todo el lado') && top.every(P => liso(o).includes(`(${P[0]}; ${P[1]})`)) : liso(o) === `Solo en (${top[0][0]}; ${top[0][1]})`); }
    case 'sinTope': { const min = Math.min(...vertices([[1, 0, '≥', 0], [0, 1, '≥', v.n0], [1, 1, '≥', v.s]]).map(Z(v.p, v.q)));
      return o => /^Mínimo/.test(liso(o)) && /sin máximo$/.test(liso(o)) && igual(numeros(o)[0], min); }
    case 'vacia': { const V = vertices([[1, 0, '≥', 0], [1, 1, '≤', v.a], [0, 1, '≥', v.b]]);
      return V.length ? esNum(Math.max(...V.map(Z(v.p, v.q)))) : o => /^No existe/.test(liso(o)); }
    case 'enteros': { let m = -Infinity; for (let x = 0; x <= 20; x++) for (let y = 0; y <= 20; y++) if (2 * x + y <= v.c1 && x + 2 * y <= v.c2) m = Math.max(m, v.p * x + v.q * y); return esNum(m); }
    default: throw new Error(`tipo sin verdad: ${v.tipo}`);
  }
}

test('el validador, con calidad 2 simulada, no encuentra problemas', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const probs = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(probs, []);
});

test('cinco ideas, en el orden del árbol, con 15 ejemplos y «En el mundo» cada una', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  assert.equal(def.estado, 'completa');
  for (const I of def.ideas) { assert.equal(I.ejemplos.length, 15, I.id); assert.ok(I.mundo && I.mundo.fuente, I.id); }
});

test('colores: x naranja, y turquesa, Z violeta; sin verde ni carmín', () => {
  assert.deepEqual(def.colores, { x: 'o', y: 'i', Z: 'f' });
  const usados = new Set(fichas(def.ideas).map(x => x.v));
  for (const c of usados) assert.ok(['c-o', 'c-i', 'c-f'].includes(c), `color ${c}`);
  for (const x of fichas(def.ideas)) {
    if (x.t === 'x') assert.equal(x.v, 'c-o'); if (x.t === 'y') assert.equal(x.v, 'c-i'); if (x.t === 'Z') assert.equal(x.v, 'c-f');
  }
  const fuente = require('node:fs').readFileSync(path.join(__dirname, 'programacion-lineal.js'), 'utf8');
  assert.ok(!/'c-h'|'c-d'|color: '[hd]'|#[0-9a-f]{6}\b/i.test(fuente), 'sin c-h, c-d ni colores sueltos');
});

test('cada misión se puede lograr en la grilla y no está lograda al empezar', () => {
  for (const I of def.ideas) {
    const j = I.juega, ctr = j.controles;
    const inicio = Object.fromEntries(ctr.map(c => [c.id, c.inicio]));
    assert.ok(!j.mision.logrado(inicio), `${I.id}: la misión ya está lograda al empezar`);
    const vals = c => Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso);
    let algun = false;
    const rec = (k, v) => { if (algun) return; if (k === ctr.length) { if (j.mision.logrado(v)) algun = true; return; } for (const x of vals(ctr[k])) rec(k + 1, Object.assign({}, v, { [ctr[k].id]: x })); };
    rec(0, {});
    assert.ok(algun, `${I.id}: misión imposible`);
  }
});

test('«Ahora tú» en 400 semillas: una sola opción cumple lo que dan los números del caso, y es la marcada', () => {
  const tipos = new Set();
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s), ok = verdad(c._v);
    tipos.add(c._v.tipo);
    const textos = c.opciones.map(o => liso(o.texto));
    assert.equal(textos.length, 4, `${I.id} ${s}: ${textos.length} opciones`);
    assert.equal(new Set(textos).size, 4, `${I.id} ${s}: opciones repetidas ${textos}`);
    const buenas = c.opciones.filter(o => ok(o.texto));
    assert.equal(buenas.length, 1, `${I.id} ${s}: ${buenas.length} opciones cumplen (${textos.join(' / ')}) ${JSON.stringify(c._v)}`);
    assert.ok(buenas[0].correcta, `${I.id} ${s}: la que cumple no está marcada (${textos.join(' / ')})`);
    for (const o of c.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera && /^(Bien|Es cierto|Sería cierto)/.test(o.siFuera), `${I.id} ${s}: distractor sin error o sin explicación que empiece por lo bueno`);
    assert.ok(Array.isArray(c.datos) && c.datos.length, `${I.id} ${s}: sin datos`);
  }
  assert.equal(tipos.size, 20, 'los veinte tipos salen');
});

test('«Así se resuelve» en 400 semillas: la respuesta trae lo que dan los números del caso', () => {
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.resuelve.generar(s), ok = verdad(c._v);
    const r = liso(c.respuesta), partes = [r, r.replace(/^[^=:]*[=:] */, ''), r.replace(/^(El punto|El plan|En) /, '')];
    assert.ok(partes.some(x => { try { return ok(x); } catch (e) { return false; } }), `${I.id} ${s}: respuesta «${r}» ${JSON.stringify(c._v)}`);
    assert.ok(c.pasos.length >= 3 && c.pasos.length <= 6, `${I.id} ${s}: ${c.pasos.length} pasos`);
  }
});

test('texto crudo: nada de «_», «^», «1x», «+ −», «NaN» ni plural con 1', () => {
  const malo = /[_^]|(^|[^\d,;(/.])1[xy]\b|\+ −|− −|NaN|undefined|\[object|(^|[^\d,])1 (litros|chompas|chalinas|tortas|queques|mesas|sillas|pares|vértices|puntos)\b/;
  const textos = [];
  const junta = v => { if (v === null || v === undefined) return; if (typeof v === 'string') textos.push(v); else if (Array.isArray(v)) textos.push(liso(v)), v.forEach(x => { if (typeof x === 'object') junta(x); }); else if (typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (typeof x !== 'function' && k !== 'dibujo' && k !== 'figura' && k !== 'revelar') junta(x); }); };
  for (const I of def.ideas) {
    junta([I.titulo, I.pregunta, I.aprendizaje, I.actividad, I.lee, I.ejemplos, I.predice, I.mira.pasos, I.regla, I.mundo, I.juega.consigna, I.juega.mision.texto, I.juega.leyenda]);
    for (let s = 0; s < 120; s++) { const a = I.ahoraTu.generar(s), r = I.resuelve.generar(s); junta([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion, r.enunciado, r.pasos, r.respuesta]); }
  }
  junta(def.glosario.map(g => [g.def, g.simple, g.ejemplos]));
  for (const t of textos.map(liso)) assert.ok(!malo.test(t), `texto crudo: «${t}»`);
});

test('las Predice: la correcta es la que da la cuenta, rehecha aparte', () => {
  const pred = id => liso(idea(id).predice.opciones.find(o => o.correcta).texto);
  // 1: x − y ≥ 2 en (6; 1) y en (1; 6), y un punto de la recta.
  assert.ok(6 - 1 >= 2 && !(1 - 6 >= 2) && 4 - 2 >= 2);
  assert.ok(/\(6; 1\)/.test(pred('semiplano')) && /con la recta/.test(pred('semiplano')));
  // 2: los vértices del carrito con x ≤ 8; (8; 3) queda fuera.
  const R = [...NN, [1, 1, '≤', 10], [1, 2, '≤', 14], [1, 0, '≤', 8]], V = vertices(R);
  assert.deepEqual(V.map(P => P.join(';')).sort(), ['0;0', '0;7', '6;4', '8;0', '8;2']);
  assert.ok(!cumple(R, [8, 3]) && cumple(R, [8, 2]));
  assert.equal(pred('region-factible'), 'Solo (8; 2)');
  // 3: Z = 3x + 4y vale 24 en los tres puntos y 36 en (12; 0) y (0; 9).
  for (const P of [[8, 0], [4, 3], [0, 6]]) assert.equal(Z(3, 4)(P), 24);
  for (const P of [[12, 0], [0, 9]]) assert.equal(Z(3, 4)(P), 36);
  assert.ok(/paralela y más lejos/.test(pred('funcion-objetivo')));
  // 4: Z = 5x + 2y es máxima en (8; 2), con 44; la misión del juego es el máximo de 3x + 4y, 34.
  const top = extremo(V, Z(5, 2));
  assert.deepEqual(top, [8, 2]); assert.equal(Z(5, 2)(top), 44);
  assert.equal(pred('recta-de-nivel'), 'En (8; 2), en el borde de la derecha');
  assert.equal(Math.max(...V.map(Z(3, 4))), 34);
  assert.ok(idea('recta-de-nivel').juega.mision.logrado({ k: 34 }) && !idea('recta-de-nivel').juega.mision.logrado({ k: 36 }));
  // 5: con x + y ≥ 6, el mínimo de 3x + 4y es 18 en (6; 0), y crece sin tope.
  const W = vertices([...NN, [1, 1, '≥', 6]]);
  assert.equal(Math.min(...W.map(Z(3, 4))), 18);
  assert.ok(cumple([...NN, [1, 1, '≥', 6]], [1000, 0]) && Z(3, 4)([1000, 0]) > 18);
  assert.equal(pred('casos-especiales'), 'Tiene mínimo y no tiene máximo');
  // El juego de la idea 5: empatan dos vértices solo con p = 2 y p = 4.
  const emp = []; for (let p = 1; p <= 6; p++) { const z = Z(p, 4), m = Math.max(...V.map(z)); if (V.filter(P => z(P) === m).length > 1) emp.push(p); }
  assert.deepEqual(emp, [2, 4]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].filter(p => idea('casos-especiales').juega.mision.logrado({ p })), [2, 4]);
});

test('los ejemplos de examen reparten la letra correcta y explican las otras cuatro', () => {
  const cuenta = {};
  for (const I of def.ideas) for (const e of I.ejemplos.filter(x => x.nivel === 3)) {
    assert.equal(e.alternativas.length, 5, `${I.id} «${e.titulo}»`);
    const L = liso(e.respuesta)[0]; cuenta[L] = (cuenta[L] || 0) + 1;
    const resuelto = liso(e.solucion.map(p => p.texto));
    for (const otra of 'ABCDE'.replace(L, '')) assert.ok(new RegExp(`(^|[^A-Za-z])${otra}([^A-Za-z]|$)`).test(resuelto), `${I.id} «${e.titulo}»: no nombra ${otra}`);
  }
  assert.deepEqual(cuenta, { A: 5, B: 5, C: 5, D: 5, E: 5 });
});

test('laboratorio: la mesa 3D de los negocios, las tres de antes con sus ids, y cada una en su idea', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['cinco-negocios', 'nivel-libre', 'region-movil', 'semiplano-libre']);
  for (const m of def.laboratorio) assert.ok(def.laboratorioIdeas[m.id].every(id => IDS.includes(id)));
  assert.deepEqual(Object.keys(def.laboratorioIdeas).sort(), def.laboratorio.map(m => m.id).sort());
});
// Auditoría del laboratorio (22 dic 2026): «El techo de Z» se retiró (repetía la mesa de los negocios y dejaba ver la
// clave de la Predice de la idea 4). Su pieza ya no se carga, y lo que queda no muestra el caso de esa Predice.
test('«El techo de Z» ya no está: ni la mesa, ni su pieza en `requiere`, ni el caso de la Predice de la idea 4 en las otras', () => {
  assert.ok(!def.laboratorio.some(m => m.id === 'techo-z' || m.pieza === 'alg-techo-3d'));
  assert.ok(!def.requiere.some(r => /alg-techo-3d/.test(r)));
  const P3 = require('../../../nucleo/planes3d.js'), pred = def.ideas.find(i => i.id === 'recta-de-nivel').predice;
  assert.match(liso(pred.pregunta), /5x \+ 2y/);
  // Los vértices de la Predice, (8; 0), (8; 2), (6; 4) y (0; 7), no son los de ningún negocio, y ninguno usa Z = 5x + 2y
  // ni un Z proporcional (las mismas rectas de nivel).
  for (const [caso, c] of Object.entries(P3.CASOS)) {
    const vs = P3.resuelto(caso).vs.map(v => v.p.join(';')).sort().join(' ');
    assert.notEqual(vs, ['0;0', '8;0', '8;2', '6;4', '0;7'].sort().join(' '), caso);
    assert.notEqual(c.objetivo[0] * 2, c.objetivo[1] * 5, caso);
  }
  // En «Z que gira y se desliza», p y q llegan hasta 4: Z = 5x + 2y no se puede armar.
  const nivel = def.laboratorio.find(m => m.id === 'nivel-libre');
  assert.ok(nivel.controles.find(c => c.id === 'p').max < 5);
});
test('«Cinco negocios»: cada restricción va escrita junto a su borde y los rótulos dicen qué cuentan x e y', () => {
  const P3 = require('../../../nucleo/planes3d.js'), mesa = def.laboratorio.find(m => m.id === 'cinco-negocios');
  const d = mesa.dibujo({ caso: 'pan', x: 3, y: 2, k: 0 }).datos;
  assert.deepEqual(d.limites.map(l => l.texto), ['horno: x + y ≤ 10', 'harina: 2x + 3y ≤ 24']);
  assert.equal(d.x.nombre, 'bandejas de pan francés'); assert.equal(d.y.nombre, 'bandejas de pan dulce');
  assert.equal(mesa.dibujo({ caso: 'chacra', x: 1, y: 1, k: 0 }).datos.x.nombre, 'parcela de papa');
  // Todas las restricciones de los cinco negocios quedan rotuladas (las dos del almacén, en un solo rótulo).
  for (const [caso, c] of Object.entries(P3.CASOS)) {
    const txt = mesa.dibujo({ caso, x: 3, y: 2, k: 0 }).datos.limites.map(l => l.texto).join(' | ');
    for (const l of c.limites) assert.ok(txt.includes(P3.escrita(l)), `${caso}: falta ${P3.escrita(l)}`);
  }
});

// Las cuentas de los 75 ejemplos (10 dic, auditoría): cada igualdad y cada comparación escrita en `ecuacion` se rehace
// con aritmética propia (no con el código de la unidad). En un tramo se quita el rótulo «(a; b):» y se parte por «, »;
// los lados de cada «=» que son solo números tienen que valer lo mismo, y «a ≤ b: verdadero» tiene que serlo. En los de
// nivel 3, la alternativa de la letra marcada es el valor que dice la respuesta.
const cuentaDe = s => { const t = s.replace(/(\d) (\d{3})\b/g, '$1$2').replace(/−/g, '-').replace(/·/g, '*').replace(/,(\d)/g, '.$1');
  return /^[\d\s+\-*/().]+$/.test(t) && /\d/.test(t) ? Function(`return (${t})`)() : null; };
test('las cuentas escritas en los 75 ejemplos son verdaderas', () => {
  let vistas = 0;
  for (const I of def.ideas) I.ejemplos.forEach((e, k) => {
    for (const paso of e.solucion) if (paso.ecuacion) for (const tramo of liso(paso.ecuacion).split(/\s+;\s+/)) {
      for (const parte of tramo.replace(/^\(−?[\d,/]+; −?[\d,/]+\):\s*/, '').split(/,\s+/)) {
        const dic = parte.match(/^(.+?)\s*([≤≥<>])\s*(.+?):\s*(verdadero|falso)$/);
        if (dic) { const a = cuentaDe(dic[1]), b = cuentaDe(dic[3]);
          assert.ok(a !== null && b !== null, `${I.id} ej. ${k + 1}: «${parte}»`);
          assert.equal(CMP[dic[2]](a, b), dic[4] === 'verdadero', `${I.id} ej. ${k + 1}: «${parte}»`); vistas++; continue; }
        const lados = parte.split(/\s*=\s*/).map(cuentaDe).filter(x => x !== null);
        for (const x of lados.slice(1)) { assert.ok(igual(x, lados[0]), `${I.id} ej. ${k + 1}: «${parte}»`); vistas++; }
      }
    }
    if (e.nivel === 3) { const L = liso(e.respuesta)[0], alt = e.alternativas['ABCDE'.indexOf(L)];
      const n = numeros(liso(e.respuesta).slice(1)), m = numeros(alt);
      if (n.length && m.length) assert.ok(igual(n[0], m[0]), `${I.id} ej. ${k + 1}: ${L} es «${alt}» y la respuesta, «${liso(e.respuesta)}»`); }
  });
  assert.ok(vistas >= 100, `solo se revisaron ${vistas} cuentas`);
});

// Rótulos sobre trazos (10 dic, auditoría y lector en frío: «(8; 0)» tachado por x + y = 10, «Z = 18» sobre el eje y,
// «Z = 40» cruzado por la recta de nivel). En las figuras fijas de la unidad (momentos y ejemplos), ningún rótulo toca
// una recta ni un eje, salvo junto a su propio punto (a menos de 16 px, donde nacen las rectas que pasan por él: «(0; 7)» roza el
// comienzo de x + 2y = 14, sin taparse), y
// ninguna recta de nivel termina en la punta de la flecha del eje x.
test('figuras fijas: ningún rótulo sobre una recta o un eje, ni rectas que tapan la flecha del eje', () => {
  const P = require('../../../nucleo/kit/piezas/alg-region.js');
  const figs = [], vistos = new Set();
  const junta = (o, ruta) => { if (!o || typeof o !== 'object' || vistos.has(o)) return; vistos.add(o);
    if (o.pieza === 'alg-region' && o.datos) { figs.push([ruta, o]); return; }
    for (const [k, v] of Object.entries(o)) if (typeof v !== 'function') junta(v, `${ruta}.${k}`); };
  for (const I of def.ideas) junta(I, I.id);
  const toca = (x1, y1, x2, y2, b, lejos) => { for (let t = 0; t <= 1; t += 0.004) { const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1 && lejos(x, y)) return true; } return false; };
  const malos = [];
  for (const [ruta, F] of figs) { const d = F.datos; if (d.objeto) continue;
    const cortes = new Set([0, ...[...(d.rectas || []), ...(d.puntos || [])].map(q => q.desde || 0)]);
    for (const corte of cortes) { const g = P.geometria(d, { corte });
      for (const r of d.rectas || []) if (g.ve(r) && [r.p1, r.p2].some(Q => Q[1] === g.e.ymin && Q[0] === g.e.xmax)) malos.push(`${ruta}: una recta termina en la flecha del eje x`);
      for (const b of g.rotulos) {
        const dueño = [...(d.puntos || [])].find(q => q.rotulo && String(q.rotulo) === b.txt);
        const lejos = (x, y) => !dueño || Math.hypot(x - g.X(dueño.x), y - g.Y(dueño.y)) > 16;
        const trazos = [...(d.rectas || []).filter(r => g.ve(r)).map(r => [g.X(r.p1[0]), g.Y(r.p1[1]), g.X(r.p2[0]), g.Y(r.p2[1])]),
          [g.PX0 - 3, g.ejeX, g.PXF + 8, g.ejeX], [g.ejeY, g.PY1 + 3, g.ejeY, g.PY0 - 8]];
        if (trazos.some(s => toca(...s, b, lejos))) malos.push(`${ruta} (paso ${corte}): «${b.txt}»`);
      }
    }
  }
  assert.ok(figs.length >= 30, `solo ${figs.length} figuras`);
  assert.deepEqual([...new Set(malos)], []);
});

// Lo que señaló el lector en frío (10 dic): la hornilla se lee en minutos, como la consigna; los Datos de la Predice 3 no
// dan un plan que deje 36 (era la respuesta); la regla 4 trae el origen y su Z = 0; la regla 2 trae x ≥ 0 e y ≥ 0.
test('lector en frío: hornilla en minutos, Datos sin el 36, el origen en la regla 4 y x ≥ 0, y ≥ 0 en la regla 2', () => {
  assert.equal(idea('region-factible').juega.lectura({ x: 2, y: 3 })[0], 'Litros: 5 ≤ 10. Hornilla: 80 min ≤ 140 min');
  assert.ok(!/36/.test(liso(idea('funcion-objetivo').predice.datos)));
  assert.ok(liso(idea('recta-de-nivel').regla.ecuacion).includes('(0; 0): 0'));
  assert.ok(/x ≥ 0, y ≥ 0/.test(liso(idea('region-factible').regla.ecuacion)));
  assert.ok(!/S\//.test(idea('casos-especiales').juega.controles[0].unidad || ''));
});

// Prueba propia de «Matrices y determinantes» (Etapa 14, 3 dic 2026). Lo que el validador no mira solo: el validador con
// calidad 2 simulada, las seis ideas en orden, los colores (A naranja, B turquesa, lo pedido violeta; sin verde ni rojo),
// las misiones, el texto crudo, y lo más largo: «Ahora tú» y «Así se resuelve» en 400 semillas por idea, rehechos por
// otro camino (fracciones, determinante por permutaciones, rango por eliminación, sin el código de la unidad): una sola
// opción es la correcta, su valor es el que sale de los números del caso, y los distractores con error del motor
// (MT…) tienen el valor que ese error produce.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./matrices-y-determinantes.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');

function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t);
  if (t.sup) return `${plano(t.sup[0])}^${plano(t.sup[1])}`;
  if (t.sub) return `${plano(t.sub[0])}_${plano(t.sub[1])}`;
  if (t.frac) return t.frac.map(plano).join('/');
  return t.t !== undefined ? String(t.t) : '';
}
const liso = t => plano(t).replace(/[   ]/g, ' ');
const fichas = v => (v === null || v === undefined || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(fichas)
  : [...(typeof v.v === 'string' && /^c-/.test(v.v) ? [v] : []), ...Object.values(v).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['casillas', 'tipos-traza-transpuesta', 'fila-por-columna', 'determinante-area', 'inversa-adjunta', 'rango'];
const idea = id => def.ideas.find(i => i.id === id);

// ---- Fracciones y matrices, por otro camino ----
const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = mcd(n, d) || 1; return [n / g, d / g]; };
const sum = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => fr(a[0] * b[0], a[1] * b[1]);
const dvd = (a, b) => fr(a[0] * b[1], a[1] * b[0]);
const igualQ = (a, b) => a[0] === b[0] && a[1] === b[1];
function perms(n) { if (n === 1) return [[0]]; return perms(n - 1).flatMap(p => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)])); }
const signo = p => { let s = 1; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) s = -s; return s; };
const det = M => perms(M.length).reduce((t, p) => t + signo(p) * p.reduce((q, j, i) => q * M[i][j], 1), 0);
function rango(M) {
  const A = M.map(f => f.map(x => fr(x))); let r = 0;
  for (let j = 0; j < A[0].length && r < A.length; j++) {
    const p = A.findIndex((f, i) => i >= r && f[j][0] !== 0); if (p < 0) continue;
    [A[r], A[p]] = [A[p], A[r]];
    for (let i = 0; i < A.length; i++) if (i !== r && A[i][j][0] !== 0) { const c = dvd(A[i][j], A[r][j]); A[i] = A[i].map((x, k) => sum(x, mul(fr(-c[0], c[1]), A[r][k]))); }
    r++;
  }
  return r;
}
const prod = (X, Y) => X.map(f => Y[0].map((_, j) => f.reduce((t, x, k) => t + x * Y[k][j], 0)));
const T = M => M[0].map((_, j) => M.map(f => f[j]));
const inv2 = ([[a, b], [c, d]]) => { const D = a * d - b * c; return [[fr(d, D), fr(-b, D)], [fr(-c, D), fr(a, D)]]; };

// ---- Lectura de lo que ve el alumno ----
const numQ = t => { const s = liso(t).replace(/ /g, '').replace(/−/g, '-').replace(',', '.'); const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/); return m ? fr(+m[1], m[2] ? +m[2] : 1) : null; };
const matQ = t => { const s = liso(t).trim(); const m = s.match(/^\[(.*)\]$/); return m ? m[1].split(';').map(f => f.split(',').map(numQ)) : null; };
const mismaM = (X, Y) => X && Y && X.length === Y.length && X.every((f, i) => f.length === Y[i].length && f.every((x, j) => x && igualQ(x, Array.isArray(Y[i][j]) ? Y[i][j] : fr(Y[i][j]))));

// Valor correcto del caso, rehecho desde sus números (_v); devuelve un comparador del texto de la opción.
function verdad(v) {
  const n = x => o => { const q = numQ(o); return !!q && igualQ(q, Array.isArray(x) ? x : fr(x)); };
  const m = X => o => mismaM(matQ(o), X);
  switch (v.tipo) {
    case 'elemento': return n(v.M[v.i - 1][v.j - 1]);
    case 'porRegla': return m(Array.from({ length: v.m }, (_, i) => Array.from({ length: v.n }, (_, j) => v.p * (i + 1) + v.q * (j + 1))));
    case 'sumaEscalar': return m(v.M1.map((f, i) => f.map((x, j) => v.k * x + v.s * v.M2[i][j])));
    case 'igualdad': return n(v.x + v.y);
    case 'traza': return n(v.M.reduce((t, f, i) => t + f[i], 0));
    case 'transpuesta': return m(T(v.M));
    case 'sumaT': return n(v.M[v.i - 1][v.j - 1] + v.M[v.j - 1][v.i - 1]);
    case 'simetrica': return n(v.x * v.y);
    case 'orden': return o => liso(o) === (v.n === v.p ? `AB es de ${v.m} × ${v.q}` : 'AB no existe');
    case 'elementoProd': return n(prod(v.M1, v.M2)[v.i - 1][v.j - 1]);
    case 'cuadrado': return m(prod(v.M, v.M));
    case 'trazaPot': { const P = prod(v.M, v.M); return n(P[0][0] + P[1][1]); }
    case 'det2': case 'sarrus': return n(det(v.M));
    case 'detK': return n(v.k ** v.n * v.d0);
    // [k + p, q; w, s]: det = (k + p)s − qw = 0.
    case 'parametro': return n(fr(v.q * v.w - v.p * v.s, v.s));
    // [k, p; q, s]: ks − pq = 0.
    case 'existe': return n(fr(v.p * v.q, v.s));
    case 'inversa': return m(inv2(v.M));
    case 'elementoInv': return n(inv2(v.M)[v.i - 1][v.j - 1]);
    case 'ecuacion': return n(v.x + v.y);
    case 'rango': return n(rango(v.M));
    case 'rangoDet': return o => liso(o).startsWith(rango(v.M) === 3 ? 'Rango 3' : 'Menor que 3');
    // [1, 1, −2; 2, 0, 1; 3, −1, k]: el k con det = 0 (det es lineal en k).
    case 'paramRango': { const d0 = det([...v.M.slice(0, 2), [...v.M[2], 0]]), d1 = det([...v.M.slice(0, 2), [...v.M[2], 1]]); return n(fr(-d0, d1 - d0)); }
    // x + p y = a; q x + k y = b: sin solución si k = pq y b ≠ qa.
    case 'rouche': return o => liso(o) === `k = ${String(v.p * v.q).replace('-', '−')}`;
    default: throw new Error(`tipo sin verdad: ${v.tipo}`);
  }
}
// Distractores con error del motor (plantillas/matrices/motor.js): el valor que ese error produce.
function errorVale(v, e) {
  const n = x => o => { const q = numQ(o); return !!q && igualQ(q, Array.isArray(x) ? x : fr(x)); };
  if (e === 'MT10' && v.tipo === 'elemento') return n(v.M[v.j - 1][v.i - 1]);
  if (e === 'MT5' && v.tipo === 'det2') return n(v.M[0][0] * v.M[1][1] + v.M[0][1] * v.M[1][0]);
  if (e === 'MT18' && v.tipo === 'det2') return n(-det(v.M));
  if (e === 'MT28' && v.tipo === 'sarrus') return n(-det(v.M));
  if (e === 'MT4' && v.tipo === 'detK') return n(v.k * v.d0);
  if (e === 'MT24' && v.tipo === 'detK') return n(v.k ** (v.n * v.n) * v.d0);
  if (e === 'MT7' && v.tipo === 'elementoInv') { const [[a, b], [c, d]] = v.M; return n([[d, -b], [-c, a]][v.i - 1][v.j - 1]); }
  if (e === 'MT7' && v.tipo === 'inversa') { const [[a, b], [c, d]] = v.M; return o => mismaM(matQ(o), [[d, -b], [-c, a]]); }
  if (e === 'MT1' && v.tipo === 'elementoProd') return n(v.M1[v.i - 1][v.j - 1] * v.M2[v.i - 1][v.j - 1]);
  if (e === 'MT8' && v.tipo === 'orden' && v.n === v.p) return o => liso(o) === `AB es de ${v.q} × ${v.m}`;
  if (e === 'TAL-RANGO-ORDEN' && v.tipo === 'rango') return n(3);
  return null;
}

test('el validador, con calidad 2 simulada, no encuentra problemas', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const probs = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(probs, []);
});

test('seis ideas, en el orden del árbol', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  assert.equal(def.estado, 'completa');
  assert.equal(def.calidad, 2, 'calidad: 2 se marca al integrar');
});

test('colores: A naranja, B turquesa, lo pedido violeta; sin verde ni rojo', () => {
  assert.deepEqual(def.colores, { 'primera matriz': 'o', 'segunda matriz': 'i', 'lo que se pide': 'f' });
  const usados = new Set(fichas(def.ideas).map(x => x.v));
  for (const c of usados) assert.ok(['c-o', 'c-i', 'c-f'].includes(c), `color ${c}`);
  for (const I of def.ideas) for (let s = 0; s < 40; s++) {
    for (const x of fichas([I.ahoraTu.generar(s).pregunta, I.resuelve.generar(s).enunciado])) assert.ok(['c-o', 'c-i', 'c-f'].includes(x.v));
  }
  const fuente = require('node:fs').readFileSync(path.join(__dirname, 'matrices-y-determinantes.js'), 'utf8');
  assert.ok(!/c-h|c-d|#[0-9a-f]{6}\b/i.test(fuente), 'sin c-h, c-d ni colores sueltos');
});

test('cada misión se puede lograr en la grilla y no está lograda al empezar', () => {
  for (const I of def.ideas) {
    const j = I.juega, ctr = j.controles || [];
    const inicio = Object.fromEntries(ctr.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.ok(!j.mision.logrado(inicio), `${I.id}: la misión ya está lograda al empezar`);
    const vals = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso));
    let algun = false;
    const rec = (k, v) => { if (algun) return; if (k === ctr.length) { if (j.mision.logrado(v)) algun = true; return; } for (const x of vals(ctr[k])) rec(k + 1, Object.assign({}, v, { [ctr[k].id]: x })); };
    rec(0, {});
    assert.ok(algun, `${I.id}: misión imposible`);
  }
});

test('«Ahora tú» en 400 semillas: una sola correcta, con el valor rehecho; los errores del motor dan su valor', () => {
  let revisados = 0;
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s), ok = verdad(c._v);
    const textos = c.opciones.map(o => liso(o.texto));
    assert.equal(new Set(textos).size, textos.length, `${I.id} ${s}: opciones repetidas ${textos}`);
    const buenas = c.opciones.filter(o => ok(o.texto));
    assert.equal(buenas.length, 1, `${I.id} ${s}: ${buenas.length} opciones cumplen (${textos.join(' / ')}) ${JSON.stringify(c._v)}`);
    assert.ok(buenas[0].correcta, `${I.id} ${s}: la que cumple no está marcada (${textos.join(' / ')})`);
    for (const o of c.opciones.filter(x => !x.correcta)) {
      assert.ok(o.error && o.siFuera, `${I.id} ${s}: distractor sin error o sin explicación`);
      const vale = errorVale(c._v, o.error);
      if (vale) { assert.ok(vale(o.texto), `${I.id} ${s}: ${o.error} no da ${liso(o.texto)}`); revisados++; }
    }
  }
  assert.ok(revisados > 300, `pocos distractores revisados: ${revisados}`);
});

test('«Así se resuelve» en 400 semillas: la respuesta trae el valor rehecho', () => {
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.resuelve.generar(s), ok = verdad(c._v);
    const r = liso(c.respuesta), partes = [r, r.replace(/^[^=:]*[=:] */, ''), ...r.split(/[:=] /).map(x => x.trim())];
    assert.ok(partes.some(ok), `${I.id} ${s}: respuesta «${r}» ${JSON.stringify(c._v)}`);
    assert.ok(c.pasos.length >= 3 && c.pasos.length <= 6, `${I.id} ${s}: ${c.pasos.length} pasos`);
  }
});

test('texto crudo: nada de «_», «^», «1·x», «+ −» ni plural con 1', () => {
  const malo = /[_^]|(^|[^\d,])1·[a-zA-Z]|\+ −|(^|[^\d,])1 (filas|columnas|elementos|cuadrados|veces)\b/;
  const textos = [];
  const junta = v => { if (v === null || v === undefined) return; if (typeof v === 'string') textos.push(v); else if (Array.isArray(v)) v.forEach(junta); else if (typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (typeof x !== 'function') junta(x); }); };
  for (const I of def.ideas) {
    junta([I.titulo, I.pregunta, I.aprendizaje, I.actividad, I.lee, I.ejemplos, I.predice, I.mira, I.regla, I.mundo, I.juega.consigna, I.juega.mision.texto, I.juega.leyenda]);
    for (let s = 0; s < 60; s++) { const a = I.ahoraTu.generar(s), r = I.resuelve.generar(s); junta([a.pregunta, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion, r.enunciado, r.pasos, r.respuesta]); }
  }
  junta(def.glosario.map(g => [g.def, g.simple, g.ejemplos]));
  for (const t of textos.map(liso)) assert.ok(!malo.test(t), `texto crudo: «${t}»`);
});

test('las Predice: la correcta es la que da la cuenta', () => {
  const pred = id => liso(idea(id).predice.opciones.find(o => o.correcta).texto);
  assert.equal(pred('casillas'), '[3, 4, 5; 5, 6, 7]');                        // aᵢⱼ = 2i + j, 2 × 3
  assert.deepEqual(matQ(pred('fila-por-columna')), [[3, 4], [1, 2]].map(f => f.map(x => fr(x)))); // BA con B = [0, 1; 1, 0]
  assert.equal(det([[4, 2], [1, 3]]), 10);
  assert.ok(/10/.test(pred('determinante-area')));
  assert.ok(mismaM(matQ(pred('inversa-adjunta')), inv2([[4, 2], [3, 2]])));
  assert.equal(rango([[1, 2, 3], [2, 4, 6], [1, 0, 1]]), 2);
  assert.ok(/2/.test(pred('rango')));
  const simetrica = matQ(pred('tipos-traza-transpuesta'));
  assert.ok(simetrica[0][1][0] === simetrica[1][0][0], 'la correcta de la idea 2 es simétrica');
});

test('laboratorio: las cuatro mesas de antes, con sus ids, la de las cuatro cajas (Mesa 7), y cada una en su idea', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id).sort(), ['adjunta-inversa', 'caja-columnas', 'cajas-volumen', 'columnas-libres', 'rango-libre']);
  for (const [mesa, ideas] of Object.entries(def.laboratorioIdeas)) for (const i of ideas) assert.ok(IDS.includes(i), `${mesa} → ${i}`);
  for (const m of def.laboratorio) assert.ok((m.invitaciones || []).length >= 3, `${m.id}: retos`);
});

// ---- Correcciones del cierre (auditoría, 3 dic 2026): cada prueba falla con la versión anterior ----
const textoDe = v => { const t = []; const j = x => { if (x === null || x === undefined || typeof x === 'function') return; if (typeof x === 'string') t.push(x); else if (Array.isArray(x)) x.forEach(j); else if (typeof x === 'object') Object.values(x).forEach(j); }; j(v); return liso(t.join(' ')); };
const bloques = v => (v === null || v === undefined || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(bloques)
  : [...(Array.isArray(v.bloques) ? v.bloques.filter(b => b && typeof b === 'object') : []), ...Object.values(v).flatMap(bloques)]);

test('área: el texto dice que el área es el valor absoluto del determinante, no «el área con signo»', () => {
  const I = idea('determinante-area');
  assert.ok(/valor absoluto/.test(textoDe(I.regla.texto)), 'la regla dice «valor absoluto»');
  assert.ok(!/área con signo/.test(textoDe([I.aprendizaje, I.regla, I.mira])), 'ningún «área con signo»');
  assert.ok(/sin su signo/.test(textoDe(I.mundo.parrafos)), 'la fórmula del agrimensor toma el área sin signo');
});

test('Sarrus: Mira dice cuáles son los tres productos que bajan y los tres que suben, con sus cuentas', () => {
  const t = textoDe(idea('determinante-area').mira.pasos);
  assert.ok(/a₁₂a₂₃a₃₁/.test(t) && /a₁₁a₂₃a₃₂/.test(t), 'nombra los productos');
  assert.ok(/bajan: 1·1·1 \+ 2·3·2 \+ 0·0·0 = 13/.test(t) && /suben: 0·1·2 \+ 1·3·0 \+ 2·0·1 = 0/.test(t), 'hace las cuentas');
  assert.equal(det([[1, 2, 0], [0, 1, 3], [2, 0, 1]]), 13);
});

test('rango y sistemas: Mira presenta la matriz ampliada y compara los dos rangos antes de la regla', () => {
  const t = textoDe(idea('rango').mira.pasos);
  assert.ok(/ampliada: \[1, 2, 3; 2, 4, 7\]/.test(t), 'muestra la ampliada entera');
  assert.ok(/rango 1/.test(t) && /rango 2/.test(t) && /0 = 1/.test(t), 'compara rango 1 y rango 2, como el 0 = c de «Sistemas»');
  assert.equal(rango([[1, 2], [2, 4]]), 1); assert.equal(rango([[1, 2, 3], [2, 4, 7]]), 2);
  assert.ok(!/→ \[0, 0, 1\]/.test(t), 'una fila no se presenta como si fuera toda la matriz escalonada');
});

test('letras: ningún colegio se llama A, B, C o D (son nombres de matrices), y x e y no son controles del juego', () => {
  const todo = textoDe(def.ideas.map(I => [I.lee, I.ejemplos]));
  assert.ok(!/[Cc]olegio [A-D]\b|\bel [A-D], \d/.test(todo), 'colegios con letra');
  assert.ok(!/^[A-D]: /.test(textoDe(idea('fila-por-columna').ejemplos.map(e => e.respuesta))), 'respuesta con letra de colegio');
  for (const I of def.ideas) for (const c of I.juega.controles || []) assert.ok(!/^[xy] \(/.test(c.etiqueta), `${I.id}: control «${c.etiqueta}»`);
  for (const I of def.ideas) for (const e of I.ejemplos) assert.ok(!(e.datos || []).some(d => /^a, b, c son/.test(liso(d))), `${I.id}: «${liso(e.titulo)}» usa a, b, c como incógnitas junto a aᵢⱼ`);
});

test('colores: en las figuras, un bloque llamado A es naranja (lo pedido sin nombre de matriz va violeta)', () => {
  for (const I of def.ideas) for (const b of bloques([I.predice.dibujo, I.predice.revelar, I.mira, I.regla.dibujo]))
    if (b.nombre === 'A') assert.equal(b.color, 'o', `${I.id}: bloque A en ${b.color}`);
});

test('redacción: «Si A tiene filas …, ¿…?», nunca «Si A, de filas …, ¿…?»; la identidad se dice sin «(de 3 × 3: …)»', () => {
  for (const I of def.ideas) for (let s = 0; s < 200; s++) for (const c of [I.ahoraTu.generar(s), I.resuelve.generar(s + 900)])
    assert.ok(!/^Si [AB], de filas/.test(liso(c.pregunta || c.enunciado)), `${I.id} ${s}: ${liso(c.pregunta || c.enunciado)}`);
  assert.ok(!/\(de 3 × 3:/.test(textoDe(def.ideas.map(I => I.ejemplos.map(e => e.datos)))));
});

test('lector en frío (ronda 1): lo que se nombraba sin enseñarse ahora se dice donde aparece', () => {
  const lee = id => textoDe(idea(id).lee.tarjetas);
  assert.ok(/punto y coma entre filas/.test(lee('casillas')) && /de filas \[7, 4, 6\] y \[2, 0, 5\]/.test(lee('casillas')), 'Lee de casillas explica el «;» y la forma «de filas»');
  assert.ok(idea('casillas').predice.datos.some(d => /«;» entre una fila y la siguiente/.test(liso(d))), 'Predice de casillas recuerda el «;»');
  assert.ok(/Una triangular tiene solo ceros/.test(lee('tipos-traza-transpuesta')) && /una diagonal, ceros/.test(lee('tipos-traza-transpuesta')), 'triangular y diagonal');
  assert.ok(/el aspa, el producto de la diagonal que baja menos el de la que sube/.test(lee('determinante-area')), 'aspa');
  assert.ok(!/Gauss/.test(textoDe(idea('rango').mira.voz)) && !/en medio/.test(textoDe(idea('fila-por-columna').juega.voz)), 'voces');
  assert.ok(/filas de ceros se dejan abajo/.test(textoDe(idea('rango').regla.condicion)), 'la escalonada del dibujo baja la fila de ceros');
  const ej = (id, t) => textoDe(idea(id).ejemplos.find(e => liso(e.titulo) === t).solucion);
  assert.ok(/1·2 \+ 2·1 = 4/.test(ej('fila-por-columna', 'Una potencia')), 'A² con sus cuentas antes de A³');
  assert.ok(/det A · det\(A⁻¹\) = det I = 1/.test(ej('inversa-adjunta', 'La inversa y un número')), 'det(A⁻¹) justificado');
  assert.ok(/x² − x − 6 = 0/.test(ej('determinante-area', 'Sarrus con una letra')), 'paso x² − x − 6 = 0');
  const P = require('../../../nucleo/kit/piezas/alg-matriz.js'), svg = objeto => P.dibujar({ objeto }, {});
  assert.ok(/>S\/</.test(svg('cambio')) && />US\$</.test(svg('cambio')), 'el letrero dice qué moneda es cada círculo');
  assert.ok(!/r="3" fill="currentColor"/.test(svg('pedido')), 'sin el punto negro en la tarjeta de precios');
});

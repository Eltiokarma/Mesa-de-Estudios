// Prueba propia de «Inecuaciones» (algebra.inecuaciones; Etapa 11, docs/etapa11/propuesta-algebra.md). Lo que el
// validador no mira: las Predice que conservan sus ids (el avance), un color fijo por magnitud (ni carmín ni verde), la
// misión, que nada antes de Predice traiga su respuesta, y las cuentas de «Ahora tú» y «Así se resuelve» rehechas en 400
// semillas por un camino propio: cada desigualdad se evalúa aquí en una grilla fina de números, y cada alternativa (un
// intervalo, una unión, ∅, ℝ, un número) se lee de su texto y se compara con esa grilla. Una sola opción cumple, y es la
// marcada. Los ejemplos de nivel 3 reparten sus letras.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const Glosario = require('../../../nucleo/glosario.js');
const Kit = require('../../../nucleo/kit/kit.js');
const def = require('./inecuaciones.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');
const E = require('../../../nucleo/ecuacion.js');
const limpia = x => (Array.isArray(x) ? x.filter(y => y !== undefined && y !== null).map(limpia) : x);
const plano = x => E.texto(x === undefined || x === null ? '' : limpia(x)).replace(/⁠/g, '');
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : [...(typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : []), ...Object.values(x).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['lineales', 'sistemas', 'cuadraticas', 'puntos-criticos', 'fraccionarias'];
const idea = id => def.ideas.find(i => i.id === id);

// ---------- Un lector de conjuntos escritos (camino propio) ----------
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
const REL = { '<': (a, b) => a < b - 1e-12, '>': (a, b) => a > b + 1e-12, '≤': (a, b) => a <= b + 1e-12, '≥': (a, b) => a >= b - 1e-12 };
const GRILLA = []; for (let k = -6000; k <= 6000; k++) GRILLA.push(k / 60);   // de −100 a 100
const GRILLA_K = []; for (let k = -400; k <= 1000; k++) GRILLA_K.push(k / 4);
const enteros = (pred, lo = -60, hi = 60) => { const l = []; for (let n = lo; n <= hi; n++) if (pred(n)) l.push(n); return l; };
const prod = (l, v) => l.reduce((p, k) => p * (v - k.r) ** k.m, 1);
// La verdad de cada tipo, desde los números del caso (no desde el código de la unidad).
function verdad(c) {
  const v = c._v;
  switch (v.tipo) {
    case 'despejar': return { set: x => REL[v.rel](v.a * x + v.b, v.c) };
    case 'dosLados': return { set: x => REL[v.rel](v.a1 * x + v.b1, v.a2 * x + v.b2) };
    case 'fracciones': return { set: x => REL[v.rel](x / v.m - x / v.n, v.c) };
    case 'doble': return { set: x => REL[v.rel1](v.L1, v.q - v.d * x) && REL[v.rel2](v.q - v.d * x, v.R) };
    case 'comun': { const [A, B] = [v.A, v.B].map(([a, b, cc, rel]) => x => REL[rel](a * x + b, cc)); return { set: x => A(x) && B(x) }; }
    case 'contar': { const [A, B] = [v.A, v.B].map(([a, b, cc, rel]) => x => REL[rel](a * x + b, cc)); return { cuenta: enteros(x => A(x) && B(x)).length }; }
    case 'minimo': return { numero: enteros(n => REL[v.mas ? '>' : '≥'](v.F + v.p * n, v.G), 0, 5000)[0] };
    case 'maximo': { const l = enteros(n => v.F + v.p * n <= v.G, 0, 500); return { numero: l[l.length - 1] }; }
    case 'enteroUnico': { const l = enteros(n => v.a1 * n - v.b1 > v.c1 && v.a2 * n + v.b2 < v.c2, -50, 200); assert.equal(l.length, 1); return { numero: l[0] }; }
    case 'factorizada': case 'desarrollada': case 'tres': case 'par': case 'invertido': case 'unaLineal': case 'dosArriba':
      return { set: x => { const d = prod(v.den, x); return d !== 0 && REL[v.rel](v.sg * prod(v.num, x) / d, 0); } };
    case 'sinRaices': return { set: x => REL[v.rel](v.cs[0] * x * x + v.cs[1] * x + v.cs[2], 0) };
    // k sirve si x² + bx + k > 0 en toda la grilla y en el vértice −b/2.
    case 'kIntervalo': return { set: k => [...GRILLA, -v.b / 2].every(x => x * x + v.b * x + k > 0), grilla: GRILLA_K };
    case 'kMenor': return { numero: enteros(k => [...GRILLA, -v.b / 2].every(x => x * x + v.b * x + k > 0), -10, 200)[0] };
    case 'enteros4': return { cuenta: enteros(x => REL[v.rel](prod(v.num, x), 0)).length };
    case 'restando': return { set: x => x !== v.q && REL[v.rel]((x + v.m) / (x - v.q), 1) };
    case 'enteros5': return { cuenta: enteros(x => { const d = prod(v.den, x); return d !== 0 && prod(v.num, x) / d <= 0; }).length };
    default: return null;
  }
}
// ¿La opción dice lo mismo que la verdad? (en la grilla, para conjuntos; el número, para conteos y valores).
function cumple(V, texto) {
  const t = plano(texto).replace(/ (enteros|juegos|licuadoras|mochilas|cocinas)$/, '').replace(/^k = /, '');
  if (V.set) { const s = conjunto(t); return (V.grilla || GRILLA).every(x => s(x) === V.set(x)); }
  if (V.cuenta !== undefined) return t === (V.cuenta > 50 ? 'Infinitos' : String(V.cuenta));
  return num(t) === V.numero;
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

test('las cuatro Predice de antes conservan pregunta, correcta e ids (el avance no las borra)', () => {
  const ANTES = { lineales: ['c', 'no-voltea', 'signo', 'ambos'], cuadraticas: ['c', 'una', 'fuera', 'pm'], 'puntos-criticos': ['c', 'm0', 'm1', 'm2'], fraccionarias: ['c', 'den', 'multiplica', 'dentro'] };
  const CORRECTA = { lineales: 'x < −4', cuadraticas: '⟨−3; 3⟩', 'puntos-criticos': '− y −', fraccionarias: '⟨−∞; −2⟩ ∪ [1; +∞⟩' };
  for (const [id, ops] of Object.entries(ANTES)) {
    assert.deepEqual(idea(id).predice.opciones.map(o => o.id), ops, id);
    assert.equal(plano(idea(id).predice.opciones.find(o => o.correcta).texto), CORRECTA[id], id);
  }
  // Las Predice se comprueban: x² < 9, (x + 2)(x − 1)²(x − 3) en dos tramos y (x − 1)/(x + 2) ≥ 0.
  assert.ok(cumple({ set: x => x * x < 9 }, '⟨−3; 3⟩'));
  assert.ok(cumple({ set: x => x !== -2 && (x - 1) / (x + 2) >= 0 }, '⟨−∞; −2⟩ ∪ [1; +∞⟩'));
  assert.ok([0, 2].every(x => (x + 2) * (x - 1) ** 2 * (x - 3) < 0));
  assert.equal(enteros(x => 2 * x + 3 > 7 && 3 * x - 1 <= 17).length, 4);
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

test('nada antes de Predice trae su respuesta (Lee, consigna, misión, leyenda, glosario, título, pregunta)', () => {
  for (const i of def.ideas) {
    const g = Glosario.porIdea(def)[def.ideas.indexOf(i)] || [];
    assert.ok(g.length >= 2 && g.length <= 4, `${i.id}: ${g.length} términos`);
    const antes = [...i.lee.tarjetas.flatMap(t => [t.titulo, t.texto, t.ecuacion]), i.juega.consigna, i.juega.mision.texto, i.juega.mision.bien,
      ...(i.juega.leyenda || []).flatMap(l => [l.s, l.t]), ...g.flatMap(e => [e.def, e.simple, ...(e.ejemplos || [])]), i.titulo, i.pregunta].map(plano).join(' · ');
    const r = plano(i.predice.opciones.find(o => o.correcta).texto);
    if (r.length >= 2) assert.ok(!antes.includes(r), `${i.id}: «${r}» aparece antes de Predice`);
  }
  // A mano: el juego de la idea 1 no deja poner un negativo delante de x; el de la idea 3 no es x² < 9; el de la idea 5
  // no dice cuál de los dos ceros no entra.
  assert.ok(!/negativo/.test(plano(idea('lineales').lee.tarjetas.map(t => t.texto))));
  assert.ok(!/no entra|nunca/.test(plano([idea('fraccionarias').lee.tarjetas.map(t => t.texto), idea('fraccionarias').juega.consigna])));
  for (const v of Teoria.grilla(idea('fraccionarias').juega.controles)) assert.ok(!/no entra/.test(JSON.stringify(idea('fraccionarias').juega.dibujo(v))));
});

test(`«Ahora tú» en ${SEMILLAS} semillas por idea: una sola opción cumple, y es la correcta`, () => {
  let n = 0;
  for (const i of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = i.ahoraTu.generar(s), ops = c.opciones.map(o => plano(o.texto));
    assert.equal(new Set(ops).size, ops.length, `${i.id} ${s}: opciones repetidas`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1);
    assert.ok(c.opciones.length >= 3, `${i.id} ${s}: ${ops}`);
    const todo = [c.pregunta, c.solucion.texto, c.solucion.ecuacion, ...c.datos, ...c.opciones.map(o => [o.texto, o.siFuera])].map(plano).join(' ');
    assert.ok(!/NaN|undefined|Infinity|\[object|\+ −|− −|\b1x\b|\+ 0\b|− 0\b/.test(todo), `${i.id} ${s}: ${todo}`);
    const V = verdad(c);
    assert.ok(V, `${i.id} ${s}: tipo ${c._v && c._v.tipo} sin comprobación`);
    const buenas = c.opciones.filter(o => cumple(V, o.texto));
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

test('ningún paso principal de un ejemplo encadena tres igualdades en el texto (van en su ecuación)', () => {
  for (const i of def.ideas) for (const e of i.ejemplos) for (const p of e.solucion) {
    const t = plano(p.texto);
    if (/\b[A-E] /.test(t) || /a = .*b = .*c = /.test(t)) continue;
    assert.ok((t.match(/ = /g) || []).length < 3, `${i.id} «${e.titulo}»: ${t}`);
  }
});

test('notación del curso: intervalos con ⟨ ⟩ y «;», nunca «(a, b)»', () => {
  const todo = [def.ideas.map(i => [i.ejemplos, i.predice, i.regla, i.mira]), def.glosario];
  for (const i of def.ideas) for (let s = 0; s < 40; s++) todo.push(i.ahoraTu.generar(s), i.resuelve.generar(s));
  const t = JSON.stringify(todo, (k, v) => (k === 'alt' ? undefined : v));
  assert.ok(!/[([]−?\d+, −?\d+[)\]]|\(−∞|\+∞\)/.test(t), (t.match(/.{20}[([]−?\d+, −?\d+[)\]].{5}/) || [''])[0]);
});

// ---------- Lector en frío y auditoría (1 dic, rutinas/frio y rutinas/auditoria de algebra.inecuaciones) ----------
const puntos = fg => (fg && fg.datos && fg.datos.elementos ? fg.datos.elementos.filter(e => e.tipo === 'punto') : []);
const figurasDe = c => [c.dibujo, c.dibujoAhora, ...((c.pasos || []).map(p => p.dibujo))].filter(Boolean);
test('un cero del denominador va siempre hueco (Predice, Mira, la regla, el juego, «Ahora tú» y «Así se resuelve»)', () => {
  const F = idea('fraccionarias');
  const fijas = [[F.predice.revelar, [-2]], [{ datos: F.mira.datos }, [-2]], [F.regla.dibujo, [-2]]];
  for (const [fg, den] of fijas) for (const p of puntos(fg)) if (den.includes(p.x)) assert.equal(p.abierto, true, `lleno en ${p.x}`);
  assert.equal(puntos(F.predice.dibujo).length, 0, 'Predice no adelanta qué borde entra: sin círculos');
  for (let p = -3; p <= 3; p++) for (let q = -3; q <= 3; q++) {
    const pts = puntos(F.juega.dibujo({ p, q }));
    const enQ = pts.find(e => e.x === q);
    assert.ok(enQ && enQ.abierto, `juego p=${p} q=${q}: q hueco`);
    if (p !== q) { assert.equal(enQ.rotulo, 'q'); assert.equal(pts.find(e => e.x === p).rotulo, 'p'); }
  }
  for (let s = 0; s < 200; s++) for (const c of [F.ahoraTu.generar(s), F.resuelve.generar(s)]) {
    const v = c._v, den = (v.den || (v.q !== undefined ? [{ r: v.q }] : [])).map(k => k.r);
    for (const fg of figurasDe(c)) for (const p of puntos(fg)) if (den.includes(p.x)) assert.equal(p.abierto, true, `semilla ${s}: lleno en ${p.x}`);
  }
});
test('cada punto crítico lleva su número (la pieza ralea los del eje)', () => {
  for (const id of ['puntos-criticos', 'fraccionarias']) for (let s = 0; s < 200; s++) for (const c of [idea(id).ahoraTu.generar(s), idea(id).resuelve.generar(s)]) {
    for (const fg of figurasDe(c)) {
      const d = fg.datos; if (!d || !d.elementos) continue;
      for (const p of puntos(fg)) if (p.color === 'i' && !p.rotulo) assert.fail(`${id} semilla ${s}: el ${p.x} sin número`);
    }
  }
});
test('ningún rayo lleva su rótulo al medio (chocaba con la otra fila): va sobre su borde', () => {
  const todos = [];
  for (const i of def.ideas) {
    todos.push(i.predice.dibujo, i.predice.revelar, i.regla.dibujo, { datos: i.mira.datos });
    for (let s = 0; s < 40; s++) todos.push(...figurasDe(i.ahoraTu.generar(s)), ...figurasDe(i.resuelve.generar(s)));
  }
  todos.push(idea('sistemas').juega.dibujo({ t: 1 }));
  for (const fg of todos) for (const e of (fg && fg.datos && fg.datos.elementos) || []) {
    if (e.tipo === 'intervalo' && (e.a === null) !== (e.b === null)) assert.ok(!e.rotulo, `rayo con rótulo al medio: ${e.rotulo}`);
  }
});
test('textos que el lector en frío no entendió, corregidos', () => {
  const S2 = idea('sistemas');
  for (let t = 0; t <= 10; t += 0.5) assert.ok(!/≤ 5, no|> 9, no/.test(plano(S2.juega.lectura({ t }))), `lectura con t = ${t}`);
  assert.ok(!/«o»/.test(S2.regla.texto + S2.regla.voz), 'la regla no nombra «o» sin ejemplo');
  assert.ok(/Δ = b² − 4ac/.test(idea('cuadraticas').regla.texto), 'la regla presenta Δ');
  assert.ok(!/Yo había/.test(idea('puntos-criticos').mira.voz), 'Nox no se atribuye un error');
  for (const t of [-2, -1.5, -0.5]) assert.ok(plano(idea('lineales').juega.lectura({ t, rel: '≤' })).includes(`2 · (${String(t).replace('-', '−').replace('.', ',')})`), 'un negativo va entre paréntesis');
  // Ningún Datos usa a y b para los bordes de un intervalo (en la idea 3, a y b son coeficientes), y el de invertir dice ≤ y ≥.
  const lineas = [];
  for (const i of def.ideas) {
    i.ejemplos.forEach(e => lineas.push(...(e.datos || [])));
    for (let s = 0; s < 40; s++) lineas.push(...(i.ahoraTu.generar(s).datos || []), ...(i.resuelve.generar(s).datos || []));
  }
  for (const l of lineas.map(plano)) {
    assert.ok(!/⟨a; b⟩|\[a; b\]/.test(l), l);
    if (/invierte el sentido/.test(l)) assert.ok(/≤ pasa a ≥/.test(l), l);
  }
  const ej = (id, n) => idea(id).ejemplos[n - 1];
  assert.ok(ej('lineales', 13).alternativas.includes('12') && !ej('lineales', 13).alternativas.includes('11'), '1.13: no dividir entre 2 da 12');
  assert.ok(!ej('sistemas', 14).datos.some(d => /mitad/.test(plano(d))), '2.14: lo de la mitad entera va en el enunciado');
  assert.ok(/60 < 2x/.test(plano(ej('fraccionarias', 14).solucion.map(p => p.ecuacion)).replace(/\s+/g, ' ')), '5.14: el paso 60 < 2x');
  assert.ok(plano(ej('cuadraticas', 10).datos).includes('invierte el sentido'), '3.10: el resuelto divide entre −5');
});
test('«En el mundo»: R₀ con subíndice de verdad, la cifra del 95 % con su fuente y sin «se forma hielo» como si siempre pasara', () => {
  const M5 = idea('fraccionarias').mundo, M1 = idea('lineales').mundo;
  const cadenas = x => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(cadenas) : x && typeof x === 'object' && !x.sub ? Object.values(x).flatMap(cadenas) : []);
  assert.ok(!cadenas(M5.parrafos).some(t => t.includes('₀')), 'en los párrafos, R₀ va con { sub }');
  assert.ok(/95 %/.test(plano(M5.parrafos[1])) && /OMS/.test(M5.fuente), 'el 95 % con la OMS en la fuente');
  assert.ok(!/12 y 18 personas/.test(plano(M5.parrafos[0])), 'la cifra de 12 a 18 no se atribuye a Guerra como medida exacta');
  assert.ok(/puede formarse hielo/.test(M1.parrafos[0]));
});
test('en los juegos 1, 2 y 5 la manija no tapa el punto que se prueba (su color dice si cumple)', () => {
  for (const [id, v, k, t] of [['lineales', { t: 6, rel: '≤' }, 0, 6], ['sistemas', { t: 1 }, 0, 1], ['fraccionarias', { p: 2, q: -1 }, 0, 2], ['fraccionarias', { p: 2, q: -1 }, 1, -1]]) {
    const J = idea(id).juega, g = Kit.piezas.recta.geometria(J.dibujo(v).datos), m = J.arrastres[k].donde(v);
    const p = puntos(J.dibujo(v)).find(e => e.x === t);
    assert.ok(Math.abs(m.y - g.filaY(p.fila)) > 20, `${id}: la manija está sobre el punto`);
  }
});

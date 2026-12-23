// Prueba propia de «Sucesiones y series» (Álgebra, Etapa 19, 23 dic 2026). Lo que el validador no mira solo: el validador
// con calidad 2 simulada, las seis ideas en orden, los colores (término naranja; d, r y α turquesa; lo pedido violeta; sin
// carmín ni verde), las misiones, el texto crudo, las Predice rehechas, las letras de los ejemplos de nivel 3, la mesa 3D
// que se conserva, y lo más largo: «Ahora tú» y «Así se resuelve» en 400 semillas por idea, rehechos por otro camino, sin
// el código de la unidad (sumas término a término con fracciones exactas, iteraciones de la recurrencia, sumas de muchos
// términos para los límites y las series, búsqueda por fuerza bruta en las progresiones): una sola opción cumple, y es
// la marcada.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./sucesiones-y-series.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');

function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t);
  if (t.sup) return `${plano(t.sup[0])}^${plano(t.sup[1])}`;
  if (t.sub) return `${plano(t.sub[0])}_${plano(t.sub[1])}`;
  if (t.frac) return t.frac.map(plano).join('/');
  if (t.negrita) return plano(t.negrita);
  if (t.linea) return plano(t.linea);
  return t.t !== undefined ? String(t.t) : '';
}
const liso = t => plano(t).replace(/[   ⁠]/g, ' ').trim();
const fichas = v => (v === null || v === undefined || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(fichas)
  : [...(typeof v.v === 'string' && /^c-/.test(v.v) ? [v] : []), ...Object.values(v).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['progresiones', 'suma-parcial', 'telescopica', 'limite', 'recurrencia', 'serie-geometrica'];
const idea = id => def.ideas.find(i => i.id === id);

// ---- Fracciones exactas con BigInt (propias de la prueba) ----
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const suma = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const resta = (a, b) => suma(a, [-b[0], b[1]]);
const por = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const igual = (a, b) => a[0] === b[0] && a[1] === b[1];
// Lee una opción numérica: «−3/4», «12», «2,5»; null si no es un número.
function leer(t) {
  const s = liso(t).replace(/−/g, '-').replace(/\s/g, '');
  let m = s.match(/^(-?\d+)\/(\d+)$/); if (m) return Q(m[1], m[2]);
  m = s.match(/^(-?\d+)$/); if (m) return Q(m[1]);
  return null;
}
const num = q => Number(q[0]) / Number(q[1]);

// ---- La verdad de cada tipo, por otro camino ----
function verdad(v) {
  switch (v.tipo) {
    case 'pa-x': {   // 2·medio = extremos, en x racional: se prueba la opción
      const [[a, b], [c, d], [e, g]] = v.exps;
      return t => { const x = leer(t); if (!x) return false; const ev = (k, l) => suma(por(Q(k), x), Q(l)); return igual(por(Q(2), ev(c, d)), suma(ev(a, b), ev(e, g))); };
    }
    case 'pg-x': return t => { const x = leer(t); if (!x || x[0] === 0n) return false; const m = suma(x, Q(v.p)); return igual(por(m, m), por(x, suma(x, Q(v.q)))); };
    case 'dos': return t => { const x = leer(t); if (!x) return false; const d = Q(v.B - v.A, v.nn - v.m); return igual(x, suma(Q(v.A), por(d, Q(v.k - v.m)))); };
    case 'pa-pg': {
      const s = v.suma / 3, sol = [];
      for (let d = 1; d < s; d++) {
        const [x, y, z] = [s - d + v.add[0], s + v.add[1], s + d + v.add[2]];
        if (x && y && z && y * y === x * z) sol.push(v.menor ? s - d : s + d);
      }
      assert.equal(sol.length, 1, `pa-pg con más de una solución: ${JSON.stringify(v)}`);
      return t => { const x = leer(t); return !!x && igual(x, Q(sol[0])); };
    }
    case 'termino': case 'tramo': case 'primero': case 'expo': {
      const S = k => (v.tipo === 'expo' ? Q(v.c * (v.b ** k - 1)) : Q(v.p * k * k + v.q * k + (v.c || 0)));
      const a = k => (k === 1 ? S(1) : resta(S(k), S(k - 1)));
      let val;
      if (v.tipo === 'termino' || v.tipo === 'expo') val = a(v.m);
      else if (v.tipo === 'primero') val = a(1);
      else { val = Q(0); for (let k = v.m; k <= v.nn; k++) val = suma(val, a(k)); }
      return t => { const x = leer(t); return !!x && igual(x, val); };
    }
    case 'tel': { let val = Q(0); for (let i = 0; i < v.m; i++) { const k = v.a + i * v.s; val = suma(val, Q(1, k * (k + v.s))); } return t => { const x = leer(t); return !!x && igual(x, val); }; }
    case 'salto': { let val = Q(0); for (let k = 1; k <= v.m; k++) val = suma(val, Q(1, k * (k + 2))); return t => { const x = leer(t); return !!x && igual(x, val); }; }
    case 'raiz': { let val = 0; for (let k = 1; k <= v.m; k++) val += 1 / (Math.sqrt(k) + Math.sqrt(k + 1)); return t => { const x = leer(t); return !!x && Math.abs(num(x) - val) < 1e-9; }; }
    case 'cociente': {
      const ev = (cs, n) => cs.reduce((acc, c) => acc * n + c, 0);
      const r6 = ev(v.num, 1e6) / ev(v.den, 1e6), r7 = ev(v.num, 1e7) / ev(v.den, 1e7);
      const crece = Math.abs(r7) > 5 * Math.abs(r6) && Math.abs(r7) > 1e5;
      return t => { if (liso(t) === 'no tiene límite') return crece; const x = leer(t); return !crece && !!x && Math.abs(num(x) - r7) < 1e-4; };
    }
    case 'potencias': { const n = 300; const val = (v.b ** (n + 1) + v.c ** n) / (v.b ** n + v.c ** (n + 1)); return t => { const x = leer(t); return !!x && Math.abs(num(x) - val) < 1e-6; }; }
    case 'terminos': { let a = v.a1; for (let i = 1; i < v.k; i++) a = v.p * a + v.q; return t => { const x = leer(t); return !!x && igual(x, Q(a)); }; }
    case 'fijo': { let a = v.a1; for (let i = 0; i < 400; i++) a = a * v.alfa[0] / v.alfa[1] + v.b; return t => { const x = leer(t); return !!x && Math.abs(num(x) - a) < 1e-6; }; }
    case 'fibo': { const a = [v.a1, v.a2]; while (a.length < v.k) a.push(a[a.length - 1] + a[a.length - 2]); return t => { const x = leer(t); return !!x && igual(x, Q(a[v.k - 1])); }; }
    case 'beta': return t => { const x = leer(t); if (!x) return false; let a = 0; for (let i = 0; i < 400; i++) a = a / v.k + num(x); return Math.abs(a - v.Lv) < 1e-6; };
    case 'cola': { let val = 0; for (let n = v.j; n < v.j + 400; n++) val += (v.p / v.q) ** n; return t => { const x = leer(t); return !!x && Math.abs(num(x) - val) < 1e-9; }; }
    case 'teleInf': { let val = 0; const N = 20000; for (let k = 1; k <= N; k++) val += v.c / (k * (k + v.d)); val += v.c / N; return t => { const x = leer(t); return !!x && Math.abs(num(x) - val) < 1e-5; }; }
    case 'cual': if (v.resuelto) { let val = 0; for (let n = 0; n < 400; n++) val += v.a * (v.p / v.q) ** n; return t => { const x = leer(t); return !!x && Math.abs(num(x) - val) < 1e-9; }; }
      return t => {   // converge solo la lista que es geométrica con |r| < 1
      const ts = liso(t).replace(/ \+ …$/, '').split(' + ').map(leer);
      if (ts.some(x => !x) || ts.length < 3) return false;
      const r1 = num(ts[1]) / num(ts[0]), r2 = num(ts[2]) / num(ts[1]);
      return Math.abs(r1 - r2) < 1e-12 && Math.abs(r1) < 1;
    };
    default: throw new Error(`tipo sin rehacer: ${v.tipo}`);
  }
}
// «dos» se usa en dos ideas (progresiones y serie-geometrica): se separan por sus campos.
function verdadDe(v) {
  if (v.tipo === 'dos' && v.e !== undefined) { let val = 0; for (let n = 1; n < 400; n++) val += (v.b ** n + v.c ** n) / v.e ** n; return t => { const x = leer(t); return !!x && Math.abs(num(x) - val) < 1e-9; }; }
  return verdad(v);
}

test('el validador, con calidad 2 simulada, no encuentra problemas', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const probs = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(probs, []);
});

test('seis ideas, en el orden del árbol; la mesa 3D sigue primera y con su id', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  assert.equal(def.estado, 'completa');
  assert.equal(def.calidad, 2, 'calidad 2 tras la segunda auditoría (23 dic)');
  assert.deepEqual(def.laboratorio.map(m => m.id), ['sumas-3d', 'banda', 'razon', 'aritmetica']);
  assert.equal(def.laboratorio[0].pieza, 'alg-series-3d');
  assert.deepEqual(def.laboratorioIdeas['sumas-3d'], ['serie-geometrica', 'telescopica', 'progresiones']);
});

test('colores: término naranja, paso o factor turquesa, lo pedido violeta; sin carmín ni verde', () => {
  assert.deepEqual(def.colores, { 'término': 'o', 'paso o factor': 'i', 'lo que se pide': 'f' });
  const revisa = x => {
    assert.ok(['c-o', 'c-i', 'c-f'].includes(x.v), `color ${x.v}`);
    if (x.v === 'c-o') assert.equal(x.t, 'a', `naranja en «${x.t}»`);
    if (x.v === 'c-i') assert.ok(['d', 'r', 'α', 'p'].includes(x.t), `turquesa en «${x.t}»`);
    if (x.v === 'c-f') assert.notEqual(x.t, 'a');
  };
  fichas(def.ideas).forEach(revisa);
  for (const I of def.ideas) for (let s = 0; s < 40; s++) fichas([I.ahoraTu.generar(s), I.resuelve.generar(s)]).forEach(revisa);
  const fuente = fs.readFileSync(path.join(__dirname, 'sucesiones-y-series.js'), 'utf8');
  assert.ok(!/'c-h'|'c-d'|color: '[hd]'|#[0-9a-f]{6}\b/i.test(fuente), 'sin carmín, verde ni colores sueltos');
});

test('cada misión se puede lograr en la grilla y no está lograda al empezar', () => {
  for (const I of def.ideas) {
    const j = I.juega, ctr = j.controles || [];
    const inicio = Teoria.inicio(j);
    assert.ok(!j.mision.logrado(inicio), `${I.id}: la misión ya está lograda al empezar`);
    assert.ok(Teoria.grilla(ctr).some(v => j.mision.logrado(Object.assign({}, inicio, v))), `${I.id}: misión imposible`);
  }
});

test('«Ahora tú» en 400 semillas: una sola opción cumple, rehecha por otro camino, y es la marcada', () => {
  const vistos = {};
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s), v = c._v;
    vistos[`${I.id}:${v.tipo}`] = (vistos[`${I.id}:${v.tipo}`] || 0) + 1;
    const textos = c.opciones.map(o => liso(o.texto));
    assert.equal(c.opciones.length, 4, `${I.id} ${s}: ${textos}`);
    assert.equal(new Set(textos).size, textos.length, `${I.id} ${s}: opciones repetidas ${textos}`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1, `${I.id} ${s}: una sola marcada`);
    for (const o of c.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${I.id} ${s}: distractor sin error o sin explicación`);
    const ok = verdadDe(v), buenas = c.opciones.filter(o => ok(o.texto));
    assert.equal(buenas.length, 1, `${I.id} ${s}: ${buenas.length} opciones cumplen (${textos.join(' / ')}) ${JSON.stringify(v)}`);
    assert.ok(buenas[0].correcta, `${I.id} ${s}: la que cumple no está marcada (${textos.join(' / ')})`);
  }
  for (const [k, n] of Object.entries(vistos)) assert.ok(n > 60, `${k}: ${n} casos`);
  assert.equal(Object.keys(vistos).length, 21);
});

test('«Así se resuelve» en 400 semillas: la respuesta es la que se rehace; de 3 a 6 pasos', () => {
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.resuelve.generar(s), v = c._v;
    assert.ok(c.pasos.length >= 3 && c.pasos.length <= 6, `${I.id} ${s}: ${c.pasos.length} pasos`);
    const ok = verdadDe(v), r = liso(c.respuesta);
    const partes = [r, r.split('= ').pop(), r.replace(/^S = /, '')];
    assert.ok(partes.some(x => { try { return ok(x); } catch (e) { return false; } }), `${I.id} ${s}: respuesta «${r}» ${JSON.stringify(v)}`);
  }
});

test('texto crudo: nada de «_», «^», «+ −», «[object», «undefined», «NaN», «1n» ni plural con 1', () => {
  const malo = /[_^]|\+ −|− −|\[object|undefined|NaN|Infinity|(^|[^\d,/])1 (filas|términos|saltos|veces|asientos|monedas)\b|(^|[^\d,./])1n\b/;
  const textos = [];
  const junta = x => { if (x === null || x === undefined) return; if (typeof x === 'string') textos.push(x); else if (Array.isArray(x)) x.forEach(junta); else if (typeof x === 'object') Object.entries(x).forEach(([k, y]) => { if (typeof y !== 'function' && k !== 'v' && k !== '_v' && k !== 'error' && k !== 'id') junta(y); }); };
  for (const I of def.ideas) {
    junta([I.titulo, I.pregunta, I.aprendizaje, I.actividad, I.lee, I.ejemplos, I.predice, I.mira, I.regla, I.juega.consigna, I.juega.mision.texto, I.juega.mision.bien, I.juega.leyenda]);
    for (let s = 0; s < 80; s++) { const a = I.ahoraTu.generar(s), r = I.resuelve.generar(s); junta([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion, r.enunciado, r.datos, r.pasos, r.respuesta]); }
    for (const v of Teoria.grilla(I.juega.controles || []).slice(0, 200)) junta(I.juega.lectura(Object.assign(Teoria.inicio(I.juega), v)));
  }
  junta(def.glosario.map(g => [g.def, g.simple, g.ejemplos]));
  for (const t of textos.map(liso)) assert.ok(!malo.test(t), `texto crudo: «${t}»`);
});

test('las Predice: la correcta es la que da el caso, contada aparte', () => {
  const pred = id => liso(idea(id).predice.opciones.find(o => o.correcta).texto);
  // 1: medio de una geométrica de razón positiva entre 4 y 16.
  const medios = []; for (let x = 1; x < 16; x++) if (x * x === 4 * 16) medios.push(x);
  assert.deepEqual(medios, [8]); assert.equal(pred('progresiones'), '8');
  // 2: la fila 5 de n² + 6n, contando filas: las 5 primeras menos las 4 primeras.
  const S = n => n * n + 6 * n; assert.equal(pred('suma-parcial'), String(S(5) - S(4)));
  // 3: 1/(1·3) + … + 1/(9·11), sumado término a término.
  let t = Q(0); for (let k = 1; k <= 9; k += 2) t = suma(t, Q(1, k * (k + 2)));
  assert.ok(igual(leer(pred('telescopica')), t));
  // 4: (5n + 1)/(n + 2) con n enorme.
  assert.ok(Math.abs((5e9 + 1) / (1e9 + 2) - Number(pred('limite'))) < 1e-6);
  // 5: aₙ₊₁ = aₙ/3 + 6 desde 0, iterado.
  let a = 0; for (let i = 0; i < 100; i++) a = a / 3 + 6; assert.ok(Math.abs(a - Number(pred('recurrencia'))) < 1e-9);
  // 6: la armónica pasa cualquier número: en n = 64 ya pasa de 4 y en 12 367 pasa de 10.
  let h = 0; for (let k = 1; k <= 64; k++) h += 1 / k; assert.ok(h > 4);
  h = 0; for (let k = 1; k <= 12367; k++) h += 1 / k; assert.ok(h > 10);
  assert.match(pred('serie-geometrica'), /^No: crecen sin tope/);
  // La Predice de la idea 6 conserva sus ids (no va en «cambian» de nucleo/avance.js).
  assert.deepEqual(idea('serie-geometrica').predice.opciones.map(o => o.id), ['c', 'cero', 'dos']);
});

test('ejemplos: 15 por idea, 5 por nivel; en nivel 3, cinco alternativas distintas y las cinco letras salen una vez', () => {
  for (const I of def.ideas) {
    assert.equal(I.ejemplos.length, 15, I.id);
    for (const n of [1, 2, 3]) assert.equal(I.ejemplos.filter(e => e.nivel === n).length, 5, `${I.id} nivel ${n}`);
    const letras = [];
    for (const e of I.ejemplos.filter(x => x.nivel === 3)) {
      assert.equal(e.alternativas.length, 5, `${I.id} «${e.titulo}»`);
      assert.equal(new Set(e.alternativas).size, 5);
      const r = liso(e.respuesta), L = r[0], i = 'ABCDE'.indexOf(L);
      letras.push(L);
      assert.match(r, /^[A-E] ?, ./, `${I.id} «${e.titulo}»: «${r}»`);
    }
    assert.deepEqual([...letras].sort(), ['A', 'B', 'C', 'D', 'E'], `${I.id}: ${letras}`);
  }
});

test('avance: la unidad tiene su bloque en REHECHAS_E6 con las ideas de antes y las que cambian', () => {
  const fuente = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'nucleo', 'avance.js'), 'utf8');
  const i = fuente.indexOf("u: 'algebra.sucesiones-y-series'");
  assert.ok(i > 0);
  const linea = fuente.slice(i, fuente.indexOf('] },', i) + 1);
  for (const id of ['progresiones', 'limite', 'recurrencia', 'telescopica']) assert.ok(linea.includes(`'${id}'`));
  assert.ok(!/cambian: \[[^\]]*serie-geometrica/.test(linea), 'serie-geometrica conserva su Predice');
  assert.ok(/antes: \[[^\]]*'gauss'/.test(linea));
});

// ---------- Correcciones del cierre (auditoría y lector en frío, 23 dic 2026; rutinas/auditoria y rutinas/frio) ----------
// Cada prueba falla con la versión anterior a las correcciones.
const ideaC = id => def.ideas.find(i => i.id === id);
const ejC = (id, k) => ideaC(id).ejemplos[k - 1];
const textosGen = id => { const I = ideaC(id), out = []; for (let s = 0; s < 40; s++) out.push(liso(JSON.stringify([I.ahoraTu.generar(s), I.resuelve.generar(s)], (k, v) => (typeof v === 'function' ? undefined : v)))); return out.join('\n'); };
const todo = () => liso(JSON.stringify(def, (k, v) => (typeof v === 'function' ? undefined : v))) + def.ideas.map(i => textosGen(i.id)).join('\n');

test('una letra, un significado: d es solo la diferencia; la separación de la telescópica es p', () => {
  const t = todo();
  assert.ok(!/k \+ d\b|\(1\/d\)|Con d = 2/.test(t), 'la telescópica todavía usa d');
  assert.ok(/k\(k \+ p\)/.test(t));
  assert.ok(!/telesc|factores/.test(def.letras.d), def.letras.d);
  assert.ok(def.letras.p);
});

test('el «Vale si» de la telescópica dice lo que muestra su tabla (k de p en p: uno y uno)', () => {
  const c = ideaC('telescopica').regla.condicion;
  assert.match(c, /de p en p/);
  assert.match(c, /uno al principio y uno al final/);
});

test('la Predice de la telescópica no es una tira de cinco fracciones que se sale de la pantalla', () => {
  const p = liso(ideaC('telescopica').predice.pregunta);
  assert.ok((p.match(/1\/\(/g) || []).length <= 4, p);
});

test('Predice de suma-parcial: el dibujo no muestra los asientos de las filas (la 5 salía de la vista)', () => {
  const filas = ideaC('suma-parcial').predice.dibujo.datos.filas;
  assert.ok(filas.every(f => f.cuenta === '?' && f.n === 0), JSON.stringify(filas));
});

test('Predice de progresiones: sus Datos dicen qué es una geométrica y su razón r', () => {
  assert.ok(ideaC('progresiones').predice.datos.some(d => /geométrica.*razón|r, la razón/.test(liso(d))));
});

test('Datos con herramientas y no con el paso hecho (progresiones 14, suma-parcial 15, límite 8 y 15)', () => {
  assert.ok(!ejC('progresiones', 14).datos.some(d => /9 \+ d/.test(liso(d))));
  assert.ok(!ejC('suma-parcial', 15).datos.some(d => /n² \+ 8n/.test(liso(d))));
  assert.ok(ejC('suma-parcial', 15).datos.some(d => /n\(a_1 \+ a_n\)\/2/.test(liso(d))));
  assert.ok(!ejC('limite', 8).datos.some(d => /= 1\/n/.test(liso(d))));
  assert.ok(!ejC('limite', 15).datos.some(d => /2\/\(n \+ 1\)/.test(liso(d))));
});

test('límite, ejemplo 12: la alternativa «base menor» vale lo que dice su explicación (1/2)', () => {
  const e = ejC('limite', 12);
  assert.ok(e.alternativas.includes('1/2'));
  assert.ok(!e.alternativas.includes('2'));
  assert.ok(e.solucion.some(p => /base menor: 2ⁿ\/\(2 · 2ⁿ\) = 1\/2/.test(liso(p.texto))));
  assert.ok(!/∞\/∞/.test(liso(JSON.stringify(ideaC('limite').ejemplos))), 'sin «∞/∞» sin presentar');
});

test('recurrencia: todo ejercicio que pide el valor fijo o β trae en Datos la herramienta del valor fijo', () => {
  const I = ideaC('recurrencia');
  const conHerr = datos => (datos || []).some(d => /misma regla|se multiplica por α/.test(liso(d)));
  for (const e of I.ejemplos) if (/se acerca|β/.test(liso(e.enunciado))) assert.ok(conHerr(e.datos), liso(e.enunciado));
  for (let s = 0; s < 40; s++) for (const o of [I.ahoraTu.generar(s), I.resuelve.generar(s)]) {
    const q = liso(o.pregunta || o.enunciado);
    if (/se acercan|β/.test(q)) assert.ok(conHerr(o.datos), q);
  }
  assert.ok(!/valor fijo/.test(I.ahoraTu.voz), 'la voz no manda a buscar un valor fijo cuando α puede ser −2');
});

test('recurrencia, ejemplo 14: las cuentas muestran la división y la E dice su cuenta', () => {
  const e = ejC('recurrencia', 14), t = liso(JSON.stringify(e.solucion));
  assert.match(t, /3\/3 \+ 8 = 9/);
  assert.match(t, /3 \+ 1 \+ 1 \+ 1 = 6/);
});

test('generadores: fracciones simplificadas, sin «+ 0», «+ (−» ni un guion por menos', () => {
  for (const id of ['suma-parcial', 'limite', 'serie-geometrica']) {
    const t = textosGen(id);
    for (const [, a, b] of t.matchAll(/\((\d+)\/(\d+)\)/g)) { const g = (x, y) => (y ? g(y, x % y) : x); assert.equal(g(+a, +b), 1, `(${a}/${b}) en ${id}`); }
    assert.ok(!/ \+ 0 \+ | \+ \(−|, -\d/.test(t), id);
  }
});

test('figuras: rótulos que no se enciman (límite), leyenda en la regla de la serie, el tanque y la pared se ven', () => {
  const m = ideaC('limite').mira.datos;
  assert.ok((m.areas || []).every(a => !a.rotulo), 'la banda no lleva su rótulo en el centro, sobre la línea');
  assert.deepEqual(m.curvas.map(c => c.rotulo), ['L = 5', 'a menos de 0,5']);
  const sg = ideaC('serie-geometrica').mira.datos;
  assert.ok(sg.puntos.some(p => /armónica/.test(p.rotulo || '')) && sg.curvas.some(c => /geométrica/.test(c.rotulo || '')));
  assert.ok(sg.puntos.every(p => p.color !== 'o'), 'la armónica no va en el naranja de aₙ');
  assert.ok(ideaC('serie-geometrica').predice.dibujo.datos.x.max <= 10, 'antes de responder, el eje no llega a 64');
  assert.ok(ideaC('recurrencia').lee.tarjetas[0].dibujo, 'el tanque se dibuja');
  assert.ok(ideaC('limite').lee.tarjetas[0].dibujo.datos.curvas.some(c => c.rotulo === 'pared'));
});

// ---------- Segunda auditoría (23 dic 2026): lo que encontró el auditor independiente ----------
test('segunda auditoría: la banda del límite empieza donde los puntos ya están adentro y su rótulo va entre dos líneas de la cuadrícula', () => {
  const m = ideaC('limite').mira.datos, a = n => (5 * n + 1) / (n + 2);
  const x0 = m.areas[0].puntos[0][0];
  assert.ok(Math.abs(5 - a(Math.ceil(x0))) < 0.5 && Math.abs(5 - a(Math.floor(x0))) >= 0.5, `la banda empieza en ${x0}`);
  const r = m.curvas.find(c => c.rotulo === 'a menos de 0,5');
  assert.ok(r.en[1] > 6 && m.y.max >= 7, 'el rótulo va sobre la línea de 6, con sitio hasta la de 7');
});
test('segunda auditoría: los ejes con cientos de unidades no dibujan decenas de líneas', () => {
  const d = ideaC('recurrencia').juega.dibujo({ a1: 1000, b: 400 }).datos;
  assert.ok((d.y.max - d.y.min) / d.y.paso <= 12, `la cuadrícula tiene ${(d.y.max - d.y.min) / d.y.paso} líneas`);
});
test('segunda auditoría: con α = 1 la regla de la recurrencia no habla de un valor fijo que no existe', () => {
  assert.match(ideaC('recurrencia').regla.condicion, /Con α = 1 no hay valor fijo/);
  assert.doesNotMatch(ideaC('recurrencia').regla.condicion, /igual a 1 o más/);
});
test('segunda auditoría: las mesas usan los colores de la teoría (n en tinta, r y d turquesa, términos naranja)', () => {
  const mesa = id => def.laboratorio.find(m => m.id === id), ctl = (m, id) => mesa(m).controles.find(c => c.id === id);
  assert.equal(ctl('sumas-3d', 'n').color, undefined);
  assert.equal(ctl('razon', 'r').color, 'c-i');
  assert.equal(ctl('aritmetica', 'd').color, 'c-i');
  for (const e of [0.05, 0.2, 1]) assert.ok(mesa('banda').dibujo({ s: '3 − 2/n', e }).datos.puntos.every(p => p.color === 'o'), 'los términos no cambian de color al entrar en la banda');
  const rev = ideaC('serie-geometrica').predice.revelar.datos;
  assert.ok(rev.curvas.every(c => c.color !== 'o'), 'la suma de la geométrica no va en el naranja de los términos');
});
test('segunda auditoría: el reto de los cubos no usa palabras que enlazan a otro glosario; la historia dice lo de su fuente', () => {
  const r = def.laboratorio.find(m => m.id === 'sumas-3d').invitaciones[0];
  assert.doesNotMatch(`${r.texto} ${r.bien} ${r.pista}`, /\bpiso\b|\bcompleto\b/);
  assert.match(def.historia.texto, /Cauchy fue el primero en estudiar con rigor/);
  assert.match(def.historia.fuente.url, /mathshistory\.st-andrews\.ac\.uk\/Biographies\/Cauchy/);
});

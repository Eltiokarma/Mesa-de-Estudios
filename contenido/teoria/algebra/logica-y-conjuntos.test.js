// Prueba propia de «Lógica, conjuntos y juegos lógicos» (Etapa 17, 10 dic 2026). Lo que el validador no mira solo: el
// validador con calidad 2 simulada, las seis ideas en orden, los colores (p y A naranja, q y B turquesa, lo pedido
// violeta; sin verde ni rojo), las misiones, el texto crudo, y lo más largo: «Ahora tú» y «Así se resuelve» en 400
// semillas por idea, rehechos por otro camino, sin el código de la unidad (las fórmulas se leen de su texto con un
// analizador propio y se prueban fila por fila; los conjuntos se cuentan elemento por elemento; las condiciones sobre x
// se evalúan en cada elemento; las pistas de la cola se leen de su texto y se prueban en los 24 órdenes; la certeza se
// busca cantidad por cantidad): una sola opción es la correcta y es la que sale de los números del caso. Además, las
// Predice y los ejemplos de la idea 6 rehechos a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./logica-y-conjuntos.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const cat = require('../../../catalogo/cursos/algebra.json');

function plano(t) {
  if (t === null || t === undefined) return '';
  if (Array.isArray(t)) return t.map(plano).join('');
  if (typeof t !== 'object') return String(t);
  if (t.sup) return `${plano(t.sup[0])}^${plano(t.sup[1])}`;
  if (t.sub) return `${plano(t.sub[0])}_${plano(t.sub[1])}`;
  if (t.frac) return t.frac.map(plano).join('/');
  if (t.linea) return plano(t.linea);
  return t.t !== undefined ? String(t.t) : '';
}
const liso = t => plano(t).replace(/[   ]/g, ' ');
const fichas = v => (v === null || v === undefined || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(fichas)
  : [...(typeof v.v === 'string' && /^c-/.test(v.v) ? [v] : []), ...Object.values(v).flatMap(fichas)]);
const SEMILLAS = 400;
const IDS = ['condicional', 'equivalencias', 'operaciones', 'potencia', 'cuantificadores', 'certezas'];
const idea = id => def.ideas.find(i => i.id === id);
const VF = b => (b ? 'V' : 'F');

// ---- Lógica: un analizador propio de fórmulas escritas (~, ∧, ∨, →, ↔ y paréntesis) ----
function analizar(t) {
  const tk = t.replace(/\s+/g, '').split('');
  let i = 0;
  const unaria = () => {
    if (tk[i] === '~') { i++; const a = unaria(); return e => !a(e); }
    if (tk[i] === '(' || tk[i] === '[') { i++; const a = binaria(); i++; return a; }
    const n = tk[i++]; return e => e[n];
  };
  const OPS = { '∧': (a, b) => a && b, '∨': (a, b) => a || b, '→': (a, b) => !a || b, '↔': (a, b) => a === b };
  function binaria() {
    let a = unaria();
    while (OPS[tk[i]]) { const op = OPS[tk[i++]], b = unaria(), x = a; a = e => op(x(e), b(e)); }
    return a;
  }
  const f = binaria();
  if (i !== tk.length) throw new Error(`no leo «${t}»`);
  return f;
}
const letrasDe = t => [...new Set(t.match(/[pqrs]/g))].sort();
const filas = ls => Array.from({ length: 1 << ls.length }, (_, m) => Object.fromEntries(ls.map((n, k) => [n, !!(m & (1 << k))])));
// Condiciones sobre x o n, leídas de su texto.
function condicion(t) {
  const m = t.match(/^(?:x|n) es (par|impar)$/); if (m) return x => (m[1] === 'par' ? x % 2 === 0 : Math.abs(x % 2) === 1);
  const js = t.replace(/x²/g, '(x*x)').replace(/(\d)x/g, '$1*x').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/≠/g, '!=').replace(/(^|[^<>!=])=([^=]|$)/g, '$1==$2');
  if (!/^[\dx\s+\-*()<>=!]+$/.test(js)) throw new Error(`no leo «${t}»`);
  return new Function('x', `return ${js};`);
}
const PROPN = {
  'es múltiplo de 3': n => n % 3 === 0, 'es par': n => n % 2 === 0, 'es mayor que 10': n => n > 10, 'termina en 5': n => n % 10 === 5, 'es múltiplo de 4': n => n % 4 === 0,
  'es impar': n => n % 2 === 1, 'es menor que 20': n => n < 20, 'es múltiplo de 6': n => n % 6 === 0, 'es mayor que 6': n => n > 6, 'es múltiplo de 5': n => n % 5 === 0,
};
const multiplo = t => { const ks = [...t.matchAll(/(\d+)/g)].map(m => +m[1]); assert.ok(/^múltiplo de \d+( y de \d+)?$/.test(t), t); return n => ks.every(k => n % k === 0); };
// Cola: pistas y afirmaciones leídas de su texto.
const GENTE = ['Lía', 'Mario', 'Nico', 'Olga'], ORDS = ['primer', 'segund', 'tercer', 'cuart'];
const perms = l => (l.length <= 1 ? [l] : l.flatMap((y, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map(z => [y, ...z])));
function lee(t) {
  let m;
  if ((m = t.match(/^(\S+) está antes que (\S+)$/))) return o => o.indexOf(m[1]) < o.indexOf(m[2]);
  if ((m = t.match(/^(\S+) está justo detrás de (\S+)$/))) return o => o.indexOf(m[1]) === o.indexOf(m[2]) + 1;
  if ((m = t.match(/^(\S+) y (\S+) no están juntos$/))) return o => Math.abs(o.indexOf(m[1]) - o.indexOf(m[2])) !== 1;
  if ((m = t.match(/^(\S+) no es (?:el|la) (\S+)$/))) { const k = ORDS.findIndex(x => m[2].startsWith(x)); return o => o.indexOf(m[1]) !== k; }
  if ((m = t.match(/^(\S+) es (?:el|la) (\S+)$/))) { const k = ORDS.findIndex(x => m[2].startsWith(x)); return o => o.indexOf(m[1]) === k; }
  throw new Error(`no leo «${t}»`);
}
const llaves = l => (l.length ? `{${l.join(', ')}}` : '∅');
const cuentaSub = n => { let k = 0; for (let m = 0; m < (1 << n); m++) k++; return k; };
const num = t => +liso(t).replace(/−/g, '-').replace(/[^\d-]/g, '');

// La opción que cumple, rehecha por otro camino a partir de _v.
function verdad(v) {
  switch (v.tipo) {
    case 'rompe': { const c = v.casos.find(x => x.p && !x.q); return o => liso(o).startsWith(`${c.nombre}:`) || liso(o) === c.nombre; }
    case 'valor': return o => { const t = liso(o); return analizar(t)(v.e) === false; };
    case 'condicion': {
      const X = multiplo(v.X), Y = multiplo(v.Y), N = Array.from({ length: 1000 }, (_, k) => k + 1);
      const suf = N.every(n => !X(n) || Y(n)), nec = N.every(n => !Y(n) || X(n));
      const clase = suf && nec ? 'Necesaria y suficiente' : suf ? 'Suficiente, pero no necesaria' : nec ? 'Necesaria, pero no suficiente' : 'Ni necesaria ni suficiente';
      return o => liso(o) === clase;
    }
    case 'valores': { const F = analizar(v.formula), ls = ['p', 'q', 'r'].filter(n => v.formula.includes(n)); const falsas = filas(ls).filter(e => !F(e)); return o => falsas.length === 1 && liso(o) === ls.map(n => VF(falsas[0][n])).join(''); }
    case 'tauto': return o => { const t = liso(o), F = analizar(t), fs = filas(letrasDe(t)); return v.pide === 'tautologia' ? fs.every(F) : fs.every(e => !F(e)); };
    case 'equivalente': { const X = analizar(v.X); return o => { const F = analizar(liso(o)); return filas(letrasDe(v.X + liso(o))).every(e => F(e) === X(e)); }; }
    case 'cuentaV': { const F = analizar(v.formula); return o => num(o) === filas(letrasDe(v.formula)).filter(F).length; }
    case 'opera': {
      const R = v.op === 'A ∪ B' ? [...new Set([...v.A, ...v.B])] : v.op === 'A ∩ B' ? v.A.filter(x => v.B.includes(x)) : v.op === 'A − B' ? v.A.filter(x => !v.B.includes(x)) : v.B.filter(x => !v.A.includes(x));
      return o => liso(o) === llaves(R.sort((x, y) => x - y));
    }
    case 'cuenta2': {
      // Se arma el salón: c en los dos, nA − c solo en A, nB − c solo en B, y el resto en ninguno.
      const gente = [...Array(v.c).fill('AB'), ...Array(v.nA - v.c).fill('A'), ...Array(v.nB - v.c).fill('B'), ...Array(Math.max(0, v.N - v.nA - v.nB + v.c)).fill('-')];
      const cuenta = { alMenos: g => g !== '-', uno: g => g === 'A' || g === 'B', ninguno: g => g === '-', soloX: g => g === 'A' }[v.pide];
      assert.ok(cuenta, `cuenta2: pide ${v.pide}`);
      return o => num(o) === gente.filter(cuenta).length;
    }
    case 'traduce': return o => liso(o) === v.correcta;
    case 'cuenta3': {
      const soloA = v.nA - v.nAB - v.nAC + v.n3, soloB = v.nB - v.nAB - v.nBC + v.n3, soloC = v.nC - v.nAC - v.nBC + v.n3;
      const dos = v.nAB + v.nAC + v.nBC - 3 * v.n3, alguno = soloA + soloB + soloC + dos + v.n3;
      const R = { soloA, ninguno: v.N - alguno, dos }[v.pide];
      assert.ok(R !== undefined, `cuenta3: pide ${v.pide}`);
      return o => num(o) === R;
    }
    case 'cuantos': return o => num(o) === cuentaSub(new Set(v.escritos).size);
    case 'propios': { const n = new Set(v.el).size; return o => num(o) === (v.pide === 'propios' ? cuentaSub(n) - 1 : v.pide === 'noVacios' ? cuentaSub(n) - 1 : cuentaSub(n) - 2); }
    case 'unionPot': return o => num(o) === cuentaSub(v.a + v.b - v.c);
    case 'afirma': return o => liso(o) === v.correcta;
    case 'valorCuant': return o => { const m = liso(o).match(/^([∀∃])x ∈ A: (.+)$/), c = condicion(m[2]); return m[1] === '∀' ? v.D.every(c) : v.D.some(c); };
    case 'niegaCuant': return o => liso(o) === v.correcta;
    case 'contraejemplo': return o => { const n = num(o); return v.D.includes(n) && PROPN[v.H](n) && !PROPN[v.C](n); };
    case 'cadena': return o => liso(o) === v.afirmaciones.map(t => { const m = t.match(/^([∀∃])x: (.+)$/), c = condicion(m[2]); return VF(m[1] === '∀' ? v.D.every(c) : v.D.some(c)); }).join('');
    case 'orden': { const ps = v.pistas.map(lee), q = perms(GENTE).filter(o => ps.every(f => f(o))); return o => q.length === 1 && liso(o) === q[0][v.k]; }
    case 'seguro': { const ps = v.pistas.map(lee), q = perms(GENTE).filter(o => ps.every(f => f(o))); return o => q.every(lee(liso(o))); }
    case 'certeza': { const falla = m => m < v.k || m - Math.min(m, v.a + v.b) < v.k; let m = 0; while (falla(m)) m++; return o => num(o) === m; }
    case 'parentesco': {
      const DEF = { padre: [1, 0], abuelo: [2, 0], bisabuelo: [3, 0], hijo: [0, 1], nieto: [0, 2], bisnieto: [0, 3], hermano: [1, 1], tío: [2, 1], 'tío abuelo': [3, 1], sobrino: [1, 2], primo: [2, 2], 'sobrino nieto': [1, 3] };
      let u = 0, d = 0; for (const r of v.cad) { if (r === 'padre') u++; else if (r === 'hijo') d++; else { u++; d++; } }
      const nm = Object.keys(DEF).find(k => DEF[k][0] === u && DEF[k][1] === d);
      return o => liso(o) === `Tu ${nm}`;
    }
    default: throw new Error(`tipo sin rehacer: ${v.tipo}`);
  }
}
// Tipos cuya respuesta se rehace por otro camino (los demás, de frases, se revisan por su forma más abajo).
const REHECHOS = new Set(['rompe', 'valor', 'condicion', 'valores', 'tauto', 'equivalente', 'cuentaV', 'opera', 'cuenta2', 'cuenta3', 'cuantos', 'propios', 'unionPot', 'valorCuant', 'contraejemplo', 'cadena', 'orden', 'seguro', 'certeza', 'parentesco']);

test('el validador, con calidad 2 simulada, no encuentra problemas', () => {
  const u = cat.unidades.find(x => x.id === def.unidad);
  const probs = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { temas: u.temas, semillas: 60 });
  assert.deepEqual(probs, []);
});

test('seis ideas, en el orden del árbol; los mismos ids de antes', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  assert.equal(def.estado, 'completa');
});

test('colores: p y A naranja, q y B turquesa, lo pedido violeta; sin verde ni rojo', () => {
  assert.deepEqual(def.colores, { 'primera proposición o primer conjunto': 'o', 'segunda proposición o segundo conjunto': 'i', 'lo que se pide': 'f' });
  for (const x of fichas(def.ideas)) {
    assert.ok(['c-o', 'c-i', 'c-f'].includes(x.v), `color ${x.v}`);
    if (x.v === 'c-o') assert.ok(['p', 'A'].includes(x.t), `naranja en «${x.t}»`);
    if (x.v === 'c-i') assert.ok(['q', 'B'].includes(x.t), `turquesa en «${x.t}»`);
  }
  for (const I of def.ideas) for (let s = 0; s < 40; s++) for (const x of fichas([I.ahoraTu.generar(s).pregunta, I.resuelve.generar(s).enunciado])) assert.ok(['c-o', 'c-i', 'c-f'].includes(x.v));
  const fuente = require('node:fs').readFileSync(path.join(__dirname, 'logica-y-conjuntos.js'), 'utf8');
  assert.ok(!/'c-h'|'c-d'|#[0-9a-f]{6}\b/i.test(fuente), 'sin c-h, c-d ni colores sueltos');
});

test('cada misión se puede lograr en la grilla y no está lograda al empezar', () => {
  for (const I of def.ideas) {
    const j = I.juega, ctr = j.controles || [];
    const inicio = Teoria.inicio(j);
    assert.ok(!j.mision.logrado(inicio), `${I.id}: la misión ya está lograda al empezar`);
    assert.ok(Teoria.grilla(ctr).some(v => j.mision.logrado(Object.assign({}, inicio, v))), `${I.id}: misión imposible`);
  }
});

test('«Ahora tú» en 400 semillas: una sola correcta, rehecha por otro camino', () => {
  const vistos = {};
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s), v = c._v;
    vistos[v.tipo] = (vistos[v.tipo] || 0) + 1;
    const textos = c.opciones.map(o => liso(o.texto));
    assert.equal(new Set(textos).size, textos.length, `${I.id} ${s}: opciones repetidas ${textos}`);
    assert.equal(c.opciones.filter(o => o.correcta).length, 1, `${I.id} ${s}: una sola marcada`);
    for (const o of c.opciones.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${I.id} ${s}: distractor sin error o sin explicación`);
    if (!REHECHOS.has(v.tipo)) continue;
    const ok = verdad(v), buenas = c.opciones.filter(o => ok(o.texto));
    assert.equal(buenas.length, 1, `${I.id} ${s}: ${buenas.length} opciones cumplen (${textos.join(' / ')}) ${JSON.stringify(v)}`);
    assert.ok(buenas[0].correcta, `${I.id} ${s}: la que cumple no está marcada (${textos.join(' / ')})`);
  }
  for (const t of REHECHOS) assert.ok(vistos[t] > 20, `${t}: ${vistos[t] || 0} casos`);
});

test('«Ahora tú», frases: la negación correcta es la que niega por su forma', () => {
  for (let s = 0; s < SEMILLAS; s++) {
    for (const id of ['equivalencias', 'cuantificadores']) {
      const c = idea(id).ahoraTu.generar(s), v = c._v, ok = liso(c.opciones.find(o => o.correcta).texto);
      if (v.tipo === 'niegaCuant') {
        const t = v.original;
        if (/^(Todos|Todas) /.test(t)) assert.match(ok, /^Al menos (un|una) .* no /);
        else if (/^(Ningún|Ninguna) /.test(t)) assert.match(ok, /^Al menos (un|una) /);
        else if (/^Al menos .* no /.test(t)) assert.match(ok, /^(Todos|Todas) /);
        else if (/^Al menos /.test(t)) assert.match(ok, /^(Ningún|Ninguna) /);
      }
      if (v.tipo === 'niegaFrase' && /^Si /.test(v.orig)) assert.ok(!/^Si /.test(ok) && / no /.test(ok), `${s}: ${ok}`);
    }
  }
});

test('«Así se resuelve» en 400 semillas: la respuesta es la que se rehace; de 3 a 6 pasos', () => {
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.resuelve.generar(s), v = c._v;
    assert.ok(c.pasos.length >= 3 && c.pasos.length <= 6, `${I.id} ${s}: ${c.pasos.length} pasos`);
    if (!REHECHOS.has(v.tipo)) continue;
    const ok = verdad(v), r = liso(c.respuesta).replace(/«|»/g, '');
    const partes = [r, r.split(': ').pop(), r.split('= ').pop(), r.replace(/ (ocupa|es el|caramelos|es el contraejemplo|rompe|es la falsa|es la verdadera|es la tautología|es la contradicción).*$/, ''), r.replace(/ ocupa .*$/, '')];
    assert.ok(partes.some(x => { try { return ok(x); } catch (e) { return false; } }), `${I.id} ${s}: respuesta «${r}» ${JSON.stringify(v)}`);
  }
});

test('texto crudo: nada de «_», «^», «+ −», «[object», «undefined» ni plural con 1', () => {
  const malo = /[_^]|\+ −|\[object|undefined|NaN|(^|[^\d,])1 (filas|elementos|órdenes|pedidos|generaciones|caramelos|veces|pistas|alumnos)\b/;
  const textos = [];
  const junta = x => { if (x === null || x === undefined) return; if (typeof x === 'string') textos.push(x); else if (Array.isArray(x)) x.forEach(junta); else if (typeof x === 'object') Object.entries(x).forEach(([k, y]) => { if (typeof y !== 'function' && k !== 'sup' && k !== 'sub' && k !== '_v') junta(y); }); };
  for (const I of def.ideas) {
    junta([I.titulo, I.pregunta, I.aprendizaje, I.actividad, I.lee, I.ejemplos, I.predice, I.mira, I.regla, I.mundo, I.juega.consigna, I.juega.mision.texto, I.juega.leyenda]);
    for (let s = 0; s < 60; s++) { const a = I.ahoraTu.generar(s), r = I.resuelve.generar(s); junta([a.pregunta, a.datos, a.opciones.map(o => [o.texto, o.siFuera]), a.solucion, r.enunciado, r.datos, r.pasos, r.respuesta]); }
  }
  junta(def.glosario.map(g => [g.def, g.simple, g.ejemplos]));
  for (const t of textos) assert.ok(!malo.test(t), `texto crudo: «${t}»`);
});

test('las Predice: la correcta es la que da el caso, contada aparte', () => {
  const pred = id => liso(idea(id).predice.opciones.find(o => o.correcta).texto);
  // Idea 1 (auditoría, 10 dic): Eva no dejó carné (q F) y nadie rompió la regla (p → q V): de los dos casos con q F,
  // el único con p → q V tiene p F; no se llevó libro.
  const conQF = filas(['p', 'q']).filter(e => !e.q && analizar('p → q')(e));
  assert.deepEqual(conQF.map(e => e.p), [false]);
  assert.equal(pred('condicional'), 'Que no se llevó ningún libro');
  // Idea 2: la contrarrecíproca da igual en las cuatro filas.
  assert.ok(filas(['p', 'q']).every(e => analizar('p → q')(e) === analizar('~q → ~p')(e)));
  assert.match(pred('equivalencias'), /ninguno/i);
  // Idea 3: 12 + 9 − 5 credenciales, armando los dos talleres.
  const A = Array.from({ length: 12 }, (_, i) => i), B = Array.from({ length: 9 }, (_, i) => i + 7);
  assert.equal(new Set([...A, ...B]).size, 16); assert.equal(A.filter(x => B.includes(x)).length, 5);
  assert.equal(pred('operaciones'), '16');
  // Idea 4: pedidos con cuatro cremas, uno por uno.
  assert.equal(cuentaSub(4), 16); assert.equal(pred('potencia'), '16');
  // Idea 5 (auditoría, 10 dic): «todos los que llegaron en bus llegaron tarde» cae solo con quien llegó en bus y temprano.
  const alumnos = { Rosa: { bus: true, tarde: false }, Luis: { bus: true, tarde: true }, Pedro: { bus: false, tarde: false } };
  const tumba = Object.keys(alumnos).filter(n => alumnos[n].bus && !alumnos[n].tarde);
  assert.deepEqual(tumba, ['Rosa']);
  assert.equal(pred('cuantificadores'), 'Rosa');
  for (const n of Object.keys(alumnos)) assert.ok(liso(idea('cuantificadores').predice.datos).includes(n), `${n} está en los datos`);
  // Idea 6: con «Lía antes que Nico» quedan tres órdenes, y en los tres Nico no es el primero.
  const q = perms(['Lía', 'Mario', 'Nico']).filter(o => o.indexOf('Lía') < o.indexOf('Nico'));
  assert.equal(q.length, 3);
  assert.ok(q.every(o => o[0] !== 'Nico'));
  assert.equal(pred('certezas'), 'Nico no es el primero');
  for (const op of idea('certezas').predice.opciones.filter(o => !o.correcta)) {
    const t = liso(op.texto), f = t === 'Lía es la primera' ? o => o[0] === 'Lía' : t === 'Nico es el tercero' ? o => o[2] === 'Nico' : o => o.indexOf('Nico') === o.indexOf('Lía') + 1;
    assert.ok(q.some(f) && !q.every(f), `«${t}» es posible y no seguro`);
  }
});

test('idea 6: el juego deja dos órdenes con las dos pistas; los ejemplos de orden y certeza, rehechos', () => {
  const j = idea('certezas').juega, c = j.controles[0];
  assert.equal(c.opciones.length, 6);
  const buenos = c.opciones.filter(o => j.mision.logrado({ orden: o.valor })).map(o => o.texto);
  assert.deepEqual(buenos.sort(), ['Mario, Nico, Lía', 'Nico, Mario, Lía']);
  const P4 = ['Rosa', 'Sergio', 'Teo', 'Vilma'], pos = (o, x) => o.indexOf(x);
  const e11 = perms(P4).filter(o => pos(o, 'Vilma') === pos(o, 'Sergio') + 1 && pos(o, 'Teo') < pos(o, 'Rosa') && pos(o, 'Rosa') !== 3);
  assert.deepEqual(e11, [['Teo', 'Rosa', 'Sergio', 'Vilma']]);
  const e12 = perms(P4).filter(o => pos(o, 'Rosa') < pos(o, 'Teo') && pos(o, 'Teo') < pos(o, 'Vilma') && pos(o, 'Sergio') !== 0);
  assert.equal(e12.length, 3); assert.ok(e12.every(o => o[0] === 'Rosa'));
  const e6 = perms(['Rosa', 'Sergio', 'Teo']).filter(o => o[0] !== 'Sergio' && pos(o, 'Teo') === pos(o, 'Rosa') + 1);
  assert.deepEqual(e6, [['Rosa', 'Teo', 'Sergio']]);
  const ej = idea('certezas').ejemplos;
  const r = t => liso(ej.find(e => e.titulo === t).respuesta);
  assert.equal(r('Cuatro en la fila'), 'Rosa'); assert.equal(r('Lo que es seguro'), 'Rosa es la primera');
  assert.equal(r('Certeza con tres sabores'), String(6 + 4 + 2)); assert.equal(r('Certeza con dos sabores'), `${5 + 1} caramelos`);
  assert.equal(r('Dos pistas, un orden'), 'Rosa, Teo, Sergio');
});

test('laboratorio: las tres mesas de antes, con sus ids, y cada una en su idea', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['dos-formulas', 'tres-conjuntos', 'contraejemplo']);
  for (const [m, ideas] of Object.entries(def.laboratorioIdeas)) for (const i of ideas) assert.ok(IDS.includes(i), `${m}: ${i}`);
});

// Auditoría (10 dic): las dos unidades de lógica llegan juntas. «En el mundo» no repite ningún hecho de
// aritmetica.logica-proposicional (antes repetía Wason, Shannon y el 641 de Euler), ni sus Predice de las ideas 1 y 5
// preguntan lo mismo (la caja sin etiqueta y con sello; la negación de «todas las cajas…»).
test('idea 1, 5 y «En el mundo»: no repiten lo de la unidad hermana de Aritmética', () => {
  const fs = require('node:fs');
  const her = fs.readFileSync(path.join(__dirname, '..', 'aritmetica', 'logica-proposicional.js'), 'utf8');
  const fuentesHer = [...her.matchAll(/fuente: ['{][^\n]*/g)].map(m => m[0]).join('\n');
  for (const i of def.ideas) {
    // El mismo autor con el mismo año es el mismo hecho (Euler sale en las dos, pero con trabajos distintos: 1738 y 1772).
    const f = liso(i.mundo.fuente), autor = (f.match(/[A-ZÁÉÍÓÚ][a-záéíóúñ]{3,}/) || [''])[0], anio = (f.match(/\d{4}/) || [''])[0];
    const repetida = fuentesHer.split('\n').some(l => l.includes(autor) && (!anio || l.includes(anio)));
    assert.ok(autor && !repetida, `${i.id}: «En el mundo» de ${autor} ${anio} ya está en Aritmética`);
    assert.ok(!her.includes(i.mundo.hecho), `${i.id}: el título de «En el mundo» ya está en Aritmética`);
  }
  for (const [id, re] of [['condicional', /sin etiqueta|antecedente falso|Dana/], ['cuantificadores', /^¿Cuál .*negación/]]) {
    assert.doesNotMatch(liso(def.ideas.find(i => i.id === id).predice.pregunta), re, `${id}: Predice como la de Aritmética`);
  }
});

// Lector en frío (10 dic): «La regla» salía con «,[object Object],» en cuatro ideas. app/teoria.js pinta con esc() (texto
// plano) la regla y su condición, los títulos, la fuente de «En el mundo» y de los ejemplos, las etiquetas y opciones de
// los controles y el glosario: ahí solo van textos, nunca listas con letras de color.
test('los textos que la app pinta como texto plano son textos (sin «[object Object]»)', () => {
  const planos = [];
  for (const i of def.ideas) {
    planos.push([`${i.id} título`, i.titulo], [`${i.id} regla`, i.regla.texto], [`${i.id} condición`, i.regla.condicion]);
    if (i.mundo) planos.push([`${i.id} fuente del mundo`, i.mundo.fuente]);
    for (const t of (i.lee && i.lee.tarjetas) || []) if (t.titulo !== undefined) planos.push([`${i.id} Lee`, t.titulo]);
    for (const c of i.juega.controles || []) {
      planos.push([`${i.id} control`, c.etiqueta]);
      for (const o of c.opciones || []) planos.push([`${i.id} opción de control`, o.texto]);
    }
    for (const e of i.ejemplos) { planos.push([`${i.id} ejemplo`, e.titulo]); if (e.fuente !== undefined) planos.push([`${i.id} fuente`, e.fuente]); }
  }
  for (const g of def.glosario) for (const k of ['termino', 'simple', 'def', 'simbolo']) if (g[k] !== undefined) planos.push([`glosario ${g.termino} ${k}`, g[k]]);
  for (const [donde, t] of planos) {
    assert.equal(typeof t, 'string', `${donde}: la app lo pinta como texto plano y aquí no es un texto`);
    assert.doesNotMatch(String(t), /\[object Object\]/, donde);
  }
});

// Lector en frío (10 dic): con la misma semilla, «Así se resuelve» y «Ahora tú» eran el mismo tipo de ejercicio (en
// potencia, el mismo con el mismo resultado). Ahora son de tipos distintos.
test('«Así se resuelve» y «Ahora tú» de la misma semilla son de tipos distintos', () => {
  for (const i of def.ideas) for (let s = 0; s < 40; s++) {
    assert.notEqual(i.resuelve.generar(s)._v.tipo, i.ahoraTu.generar(s)._v.tipo, `${i.id}, semilla ${s}`);
  }
});

// Pruebas de «Lógica, conjuntos y juegos lógicos» (práctica): casos.json, un recálculo propio en 600 problemas y otro
// por idea en 400 semillas (las fórmulas se evalúan con una tabla escrita aparte, las pistas y las afirmaciones se leen
// de su texto y se prueban en los 24 órdenes, los subconjuntos se cuentan uno por uno, la certeza se busca sacando
// caramelos en todos los órdenes del peor caso; cada alternativa se lee de su texto), fugas, los tipos por idea, los
// colores de la unidad, los códigos de error, el recuadro «Datos», el papel y que la práctica no repite ninguna Predice.
const test = require('node:test');
const assert = require('node:assert/strict');
const gen = require('./generador.js');
const casos = require('./casos.json');
const papel = require('./papel.json');
const { probarGenerador, probarFugas } = require('../../nucleo/probar-generador.js');
const plano = x => (Array.isArray(x) ? x.map(plano).join('') : x && typeof x === 'object' ? String(x.t) : String(x));

// ---- Camino propio ----
const EV = {
  'p → q': (a, b) => (a ? b : true), 'p ∨ q': (a, b) => (a ? true : b), 'p ↔ q': (a, b) => (a && b) || (!a && !b),
  '~p → q': (a, b) => (a ? true : b), '~p ∧ q': (a, b) => (a ? false : b), 'p ∧ ~q': (a, b) => (a ? !b : false),
  'p → (p ∨ q)': () => true, '(p ∧ q) → p': () => true, 'p ∨ ~p': () => true, '~(p ∧ ~p)': () => true, '(p ∧ q) → (p ∨ q)': () => true,
  '(p ∨ q) → p': (a, b) => a || !b, 'p → (p ∧ q)': (a, b) => !a || b, '(p → q) → p': a => a, 'p ∧ ~p': () => false,
  '(p ∨ q) → (p ∧ q)': (a, b) => a === b, 'q → (p ∧ q)': (a, b) => a || !b, '~(p ∨ ~p)': () => false,
};
const VF = b => (b ? 'V' : 'F');
const llaves = l => (l.length ? `{${l.join(', ')}}` : '∅');
const cuentaSub = n => { let k = 0; for (let m = 0; m < (1 << n); m++) k++; return k; };
const propNum = t => {
  if (t === 'número par') return n => n % 2 === 0;
  const m = t.match(/múltiplo de (\d+)/); return n => n % +m[1] === 0;
};
const PROP5 = { 'es par': n => n % 2 === 0, 'es impar': n => n % 2 !== 0, 'es múltiplo de 3': n => n % 3 === 0, 'es mayor que 5': n => n > 5, 'es menor que 20': n => n < 20, 'termina en 5': n => n % 10 === 5 };
const CX = { 'x + 2 < 6': x => x < 4, 'x² > x': x => x * x > x, '2x ≥ 4': x => x >= 2, 'x es par': x => x % 2 === 0, 'x² < 10': x => x * x < 10, 'x > 0': x => x > 0, 'x + 1 > 3': x => x > 2, 'x² = 4': x => x === 2 || x === -2 };
const GENTE = ['Lía', 'Mario', 'Nico', 'Olga'];
const perms = l => (l.length <= 1 ? [l] : l.flatMap((y, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map(z => [y, ...z])));
const ORDS = ['primer', 'segund', 'tercer', 'cuart'];
function lee(t) {   // una pista o una afirmación sobre la cola, leída de su texto
  let m;
  if ((m = t.match(/^(\S+) está antes que (\S+)$/))) return o => o.indexOf(m[1]) < o.indexOf(m[2]);
  if ((m = t.match(/^(\S+) está justo detrás de (\S+)$/))) return o => o.indexOf(m[1]) === o.indexOf(m[2]) + 1;
  if ((m = t.match(/^(\S+) y (\S+) no están juntos$/))) return o => Math.abs(o.indexOf(m[1]) - o.indexOf(m[2])) !== 1;
  if ((m = t.match(/^(\S+) no es (?:el|la) (\S+)$/))) { const k = ORDS.findIndex(x => m[2].startsWith(x)); return o => o.indexOf(m[1]) !== k; }
  if ((m = t.match(/^(\S+) es (?:el|la) (\S+)$/))) { const k = ORDS.findIndex(x => m[2].startsWith(x)); return o => o.indexOf(m[1]) === k; }
  throw new Error(`no leo «${t}»`);
}
// Parentescos con un árbol: tú, tu padre, tu abuelo, tu bisabuelo, y en cada nivel un hermano con hijos y nietos.
function parentescoPorArbol(cad) {
  // Persona = [nivel sobre ti en la rama, cuántos bajó por otra rama]; el nombre sale de una tabla de definiciones.
  let arriba = 0, abajo = 0, otraRama = false;
  for (const r of cad) {
    if (r === 'padre') { arriba++; }
    else if (r === 'hermano') { arriba++; abajo++; otraRama = true; }
    else if (r === 'hijo') { abajo++; }
  }
  const DEF = { 'padre': [1, 0], 'abuelo': [2, 0], 'bisabuelo': [3, 0], 'hijo': [0, 1], 'nieto': [0, 2], 'bisnieto': [0, 3], 'hermano': [1, 1], 'tío': [2, 1], 'tío abuelo': [3, 1], 'sobrino': [1, 2], 'primo': [2, 2], 'sobrino nieto': [1, 3] };
  return Object.keys(DEF).find(k => DEF[k][0] === arriba && DEF[k][1] === abajo && (otraRama || !/hermano|tío|sobrino|primo/.test(k)));
}
const NEGAR = t => {   // la negación de una frase con cuantificador, por su forma
  if (/^(Todos|Todas) /.test(t)) return o => /^Al menos (un|una) /.test(o) && / no /.test(o);
  if (/^Al menos (un|una) /.test(t) && / no /.test(t)) return o => /^(Todos|Todas) /.test(o);
  if (/^Al menos (un|una) /.test(t)) return o => /^(Ningún|Ninguna) /.test(o);
  if (/^(Ningún|Ninguna) /.test(t)) return o => /^Al menos (un|una) /.test(o) && !/ no /.test(o);
  throw new Error(t);
};
const MUY = { llueve: 'la pista se moja', estudias: 'apruebas', 'el número es múltiplo de 6': 'es par', 'hay luz': 'la radio suena', 'el tanque está lleno': 'el auto arranca' };
const NO = { llueve: 'no llueve', 'la pista se moja': 'la pista no se moja', estudias: 'no estudias', apruebas: 'no apruebas', 'el número es múltiplo de 6': 'el número no es múltiplo de 6', 'es par': 'no es par', 'hay luz': 'no hay luz', 'la radio suena': 'la radio no suena', 'el tanque está lleno': 'el tanque no está lleno', 'el auto arranca': 'el auto no arranca' };

function verdad(p) {
  const d = p._datos, txt = plano(p.enunciado);
  switch (d.tipo) {
    case 'valores': return o => o === d.formulas.map(t => VF(EV[t](d.a, d.b))).join('');
    case 'rompe': { const c = d.casos.find(x => x.p && !x.q); return o => o === c.n; }
    case 'suf-nec': {
      const X = propNum(d.x), Y = propNum(d.y), N = Array.from({ length: 1000 }, (_, k) => k + 1);
      const suf = N.every(n => !X(n) || Y(n)), nec = N.every(n => !Y(n) || X(n));
      return o => o === (suf && nec ? 'necesaria y suficiente' : suf ? 'suficiente, pero no necesaria' : nec ? 'necesaria, pero no suficiente' : 'ni necesaria ni suficiente');
    }
    case 'filas': { const n = new Set(d.formula.match(/[pqrst]/g)).size; return o => +o === 2 ** n; }
    case 'contra': return o => o === `Si ${NO[MUY[d.frase]]}, ${NO[d.frase]}`;
    case 'tauto': return o => [[1, 1], [1, 0], [0, 1], [0, 0]].every(([a, b]) => EV[o](!!a, !!b));
    case 'opera': {
      const R = d.op === '∪' ? [...new Set([...d.A, ...d.B])] : d.op === '∩' ? d.A.filter(x => d.B.includes(x)) : d.A.filter(x => !d.B.includes(x));
      return o => o === llaves(R.sort((x, y) => x - y));
    }
    case 'cardinal': return o => +o === d.a + d.b - d.c;
    case 'solo-uno': { const dos = d.a + d.b - (d.N - d.x); return o => +o === (d.a - dos) + (d.b - dos); }
    case 'subconjuntos': return o => +o === cuentaSub(new Set(d.escrito).size);
    case 'propios': return o => +o === cuentaSub(d.n) - 1;
    case 'potencia-union': return o => +o === cuentaSub(new Set([...d.A, ...d.B]).size);
    case 'contraejemplo': return o => d.D.includes(+o) && !PROP5[d.prop](+o) && d.D.filter(n => !PROP5[d.prop](n)).length === 1;
    case 'niega': return NEGAR(d.frase);
    case 'tres-cuant': return o => o === d.afirmaciones.map(t => { const [, q, c] = t.match(/^([∀∃])x: (.+)$/); return VF(q === '∀' ? d.D.every(CX[c]) : d.D.some(CX[c])); }).join('');
    case 'parentesco': { const nm = parentescoPorArbol(d.cad); return o => o === `Tu ${nm}`; }
    case 'certeza': {
      // Se prueba cada cantidad: con m sacados, ¿hay un orden de la bolsa en que salgan menos de k del sabor pedido?
      const falla = m => Math.min(m, d.c) < d.k || (m - Math.min(m, d.a + d.b)) < d.k;
      let m = 0; while (falla(m)) m++;
      return o => +o === m;
    }
    case 'seguro': {
      const ps = d.pistas.map(lee), quedan = perms(GENTE).filter(o => ps.every(f => f(o)));
      return o => quedan.every(lee(o));
    }
    default: throw new Error(d.tipo + txt);
  }
}

function esperado(p) { const ok = verdad(p); const a = p.alternativas.find(x => ok(x.texto)); return a ? a.texto : null; }
probarGenerador(gen, { semillas: 600, recalcular: esperado, igual: (e, valorG) => (typeof valorG === 'number' ? +e === valorG : e === valorG) });
probarFugas(gen, { grupo: p => p._datos.tipo });

test('una sola alternativa cumple, rehecha aparte (400 semillas por idea)', () => {
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 400; s++) {
    const p = gen.generar(s, { idea }), ok = verdad(p);
    const buenas = p.alternativas.filter(a => ok(a.texto));
    assert.equal(buenas.length, 1, `${p._datos.tipo} ${s}: ${plano(p.enunciado)} → ${p.alternativas.map(a => a.texto).join(' / ')}`);
    assert.ok(buenas[0].correcta, `${p._datos.tipo} ${s}: la que cumple no es la correcta`);
    n++;
  }
  assert.equal(n, 2400);
});

for (const c of casos.casos) {
  test(`casos.json: semilla ${c.semilla} (${c.entrada.tipo})`, () => {
    const p = gen.generar(c.semilla, { idea: c.entrada.idea });
    assert.equal(p._datos.tipo, c.entrada.tipo);
    assert.equal(p.alternativas.find(a => a.correcta).texto, c.esperado.texto);
  });
}

test('tipos por idea: las seis ideas de la teoría, y generar(semilla, { idea }) da solo los suyos, con un tipo de examen', () => {
  const teoria = require('../../contenido/teoria/algebra/logica-y-conjuntos.js');
  assert.deepEqual(Object.keys(gen.TIPOS_POR_IDEA), teoria.ideas.map(i => i.id));
  for (const [idea, tipos] of Object.entries(gen.TIPOS_POR_IDEA)) {
    const vistos = new Set();
    for (let s = 0; s < 300; s++) { const p = gen.generar(s, { idea }); assert.equal(p._datos.idea, idea); vistos.add(p._datos.tipo); }
    assert.deepEqual([...vistos].sort(), [...tipos].sort(), idea);
    assert.ok(tipos.some(t => gen.NIVEL[t] === 3), idea);
  }
});

test('cada explicación empieza por lo que el alumno hizo bien; las de números muestran lo que da su error', () => {
  for (let s = 0; s < 1500; s++) {
    const p = gen.generar(s);
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const e = a.error.explicacion;
      assert.match(e, /^Bien/, `semilla ${s}: ${e}`);
      if (/^\d+$/.test(a.texto)) assert.ok(new RegExp(`(^|\\D)${a.texto}(\\D|$)`).test(e), `semilla ${s}: no muestra su valor «${a.texto}»: ${e}`);
      assert.ok(e.split(/\s+/).length <= 40, `semilla ${s}: explicación larga: ${e}`);
    }
  }
});

test('el valor de cada distractor numérico, recalculado desde su error', () => {
  const R = {
    'cardinal|LGC-DOB': d => d.a + d.b, 'cardinal|TAL-RESTA-DOBLE': d => d.a + d.b - 2 * d.c, 'cardinal|TAL-SUMA-INTER': d => d.a + d.b + d.c,
    'subconjuntos|LGC-DUP': d => 2 ** d.escrito.length, 'subconjuntos|LGC-SUB': d => 2 ** new Set(d.escrito).size - 1, 'subconjuntos|TAL-SOLO-UNITARIOS': d => new Set(d.escrito).size,
    'propios|TAL-CUENTA-A': d => 2 ** d.n, 'propios|TAL-QUITA-VACIO': d => 2 ** d.n - 2,
    'potencia-union|TAL-SUMA-POTENCIAS': d => 2 ** d.A.length + 2 ** d.B.length, 'potencia-union|LGC-DOB': d => 2 ** (d.A.length + d.B.length),
    'filas|LGC-DUP': d => 2 ** d.formula.match(/[pqrst]/g).length, 'filas|TAL-CUADRADO': d => new Set(d.formula.match(/[pqrst]/g)).size ** 2,
    'certeza|TAL-MEJOR-CASO': d => d.k, 'certeza|TAL-TODOS': d => d.a + d.b + d.c, 'certeza|TAL-OLVIDA-SABOR': d => Math.max(d.a, d.b) + d.k,
    'solo-uno|LGC-DOB': d => d.a + d.b,
  };
  let n = 0;
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) {
    const p = gen.generar(s, { idea });
    for (const a of p.alternativas.filter(x => !x.correcta)) {
      const fn = R[`${p._datos.tipo}|${a.error.id}`];
      if (fn) { assert.equal(+a.texto, fn(p._datos), `${p._datos.tipo} ${s} ${a.error.id}: ${a.texto}`); n++; }
    }
  }
  assert.ok(n > 600, `recalculados: ${n}`);
});

test('colores: p y A naranja, q y B turquesa, lo pedido violeta; ni carmín ni verde', () => {
  const COLOR = { p: 'o', q: 'i', A: 'o', B: 'i', X: 'f' };
  for (let s = 0; s < 600; s++) for (const [k, vv] of Object.entries(gen.generar(s).variables)) assert.equal(vv.color, COLOR[k], `semilla ${s}: ${k}`);
});

test('texto: signo menos tipográfico, sin «+ −», «− −», null, NaN, «_» suelto (el espacio para completar, «___», sí) ni «^»; plurales con 1 bien puestos', () => {
  for (let s = 0; s < 1200; s++) {
    const p = gen.generar(s), todo = [plano(p.enunciado), plano(p.pregunta), ...p.datos, ...p.alternativas.map(a => a.texto), ...p.alternativas.filter(a => a.error).map(a => a.error.explicacion), ...p.solucion.map(plano)].join(' | ');
    assert.ok(!/\*|\+ −|− −|\d-\d|null|NaN|undefined|\(\)|(?<!_)_(?!_)|\^|(^|\D)1 (generaciones|caramelos|alumnos|órdenes|filas)\b/.test(todo), `semilla ${s}: ${todo}`);
  }
});

test('datos: una lista de líneas cortas, sin la respuesta ni consejos, en 400 semillas', () => {
  for (let s = 0; s < 400; s++) {
    const p = gen.generar(s);
    assert.ok(Array.isArray(p.datos) && p.datos.length >= 1, `semilla ${s}: sin datos`);
    for (const l of p.datos) {
      assert.ok(typeof l === 'string' && l.split(/\s+/).length <= 22, `semilla ${s}: «${l}»`);
      assert.ok(!/^(Recuerda|Ojo|Cuidado|Fíjate|Conviene|No olvides)/.test(l), `semilla ${s}: consejo: ${l}`);
    }
    const c = p.alternativas.find(a => a.correcta).texto;
    if (c.length > 3) assert.ok(!p.datos.join(' ').includes(c), `semilla ${s}: los datos traen la respuesta ${c}`);
  }
});

test('la práctica no repite ninguna Predice de la unidad', () => {
  for (let s = 0; s < 3000; s++) {
    const t = plano(gen.generar(s).enunciado);
    assert.ok(!/Dana|salsa golf|Todos los alumnos del salón aprobaron|Lía está antes que Nico|no te llevas un libro/.test(t), `semilla ${s}: ${t}`);
  }
});

test('nunca se queda sin cuatro alternativas (semillas 0 a 2000, y por idea)', () => {
  for (let s = 0; s < 2000; s++) assert.ok(gen.generar(s).alternativas.length >= 4);
  for (const idea of Object.keys(gen.TIPOS_POR_IDEA)) for (let s = 0; s < 300; s++) assert.ok(gen.generar(s, { idea }).alternativas.length >= 4);
});

test('papel: 8 problemas de las seis ideas, cada uno con sus datos', () => {
  assert.equal(papel.problemas.length, 8);
  for (const q of papel.problemas) assert.match(q.enunciado, / Datos: /, q.id);
  const ideas = new Set(papel.problemas.map((q, k) => gen.generar(`papel-${k + 1}`)._datos.idea));
  assert.equal(ideas.size, 6);
});

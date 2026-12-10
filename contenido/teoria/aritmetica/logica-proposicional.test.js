// Prueba propia de «Lógica proposicional» (aritmetica.logica-proposicional). Lo que el validador común no mira:
// - Un evaluador de fórmulas escrito aquí (sin el motor de la práctica ni val() de la unidad) rehace, en 400 semillas de
//   «Ahora tú» y 200 de «Así se resuelve», lo que se pueda leer del texto: filas, clases, tautologías, equivalencias,
//   el caso que hace falso un condicional, los valores que deja una fórmula, contraejemplos y cuantificadores.
// - En todos los tipos: una sola correcta, opciones distintas, cada distractor con su código y su siFuera, y el valor que
//   dice «así sale …» es el de su opción.
// - Los ejemplos de nivel 3 se resuelven aquí y la letra de la correcta va repartida; las Predice tienen una correcta.
// - Lo que ve el alumno no trae «undefined», «NaN», «[object» ni «null».
// - Colores: p naranja (c-o), q turquesa (c-i), lo pedido violeta (c-f); nada en verde (c-d) ni carmín (c-h).
// - Cada misión se puede cumplir con los controles del juego; «En el mundo» de las ideas 4 y 6 hace bien sus cuentas.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const E = require('../../../nucleo/ecuacion.js');
const def = require('./logica-proposicional.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));

const N = 400;
const txt = x => (x == null ? '' : typeof x === 'string' || typeof x === 'number' ? String(x) : Array.isArray(x) ? x.map(txt).join('') : x.negrita !== undefined ? txt(x.negrita) : x.t !== undefined ? String(x.t) : E.texto([x])).replace(/ /g, ' ');
const idea = id => def.ideas.find(i => i.id === id);
const ROTO = /undefined|NaN|\[object|\bnull\b/;

// ---------- Evaluador propio: texto → función de { p, q, r, s } ----------
const OP = { '∧': (a, b) => a && b, '∨': (a, b) => a || b, 'Δ': (a, b) => a !== b, '→': (a, b) => !a || b, '↔': (a, b) => a === b };
function leerF(t) {
  const tk = t.match(/[pqrs]|~|[∧∨Δ→↔]|[()[\]{}]/g) || [];
  let i = 0;
  const atomo = () => {
    const x = tk[i++];
    if (x === '~') { const a = atomo(); return v => !a(v); }
    if ('([{'.includes(x)) { const e = expr(); i++; return e; }
    if (!/^[pqrs]$/.test(x)) throw new Error(`no leo «${t}»`);
    return v => v[x];
  };
  const expr = () => { const a = atomo(); if (OP[tk[i]]) { const o = OP[tk[i++]], b = atomo(); return v => o(a(v), b(v)); } return a; };
  const e = expr();
  if (i !== tk.length) throw new Error(`sobra algo en «${t}»`);
  return e;
}
const letrasDe = t => [...new Set(t.match(/[pqrs]/g) || [])].sort();
const filas = ls => Array.from({ length: 2 ** ls.length }, (_, k) => Object.fromEntries(ls.map((l, j) => [l, !((k >> (ls.length - 1 - j)) & 1)])));
const columna = (t, ls = letrasDe(t)) => filas(ls).map(leerF(t));
const VF = b => (b ? 'V' : 'F');
const mismas = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// ---------- Lectores: del texto de «Ahora tú» a la opción correcta (null si el tipo no se lee aquí) ----------
const PROP = [
  [/^x es par$/, x => x % 2 === 0], [/^x es impar$/, x => x % 2 === 1], [/^x es múltiplo de 3$/, x => x % 3 === 0],
  [/^x es primo$/, x => x > 1 && Array.from({ length: x - 2 }, (_, k) => k + 2).every(d => x % d)],
  [/^x ([<>]) (\d+)$/, (x, m) => (m[1] === '<' ? x < +m[2] : x > +m[2])],
  [/^x \+ (\d+) ([<>]) (\d+)$/, (x, m) => (m[2] === '<' ? x + +m[1] < +m[3] : x + +m[1] > +m[3])],
  [/^x − (\d+) ([<>]) (\d+)$/, (x, m) => (m[2] === '<' ? x - +m[1] < +m[3] : x - +m[1] > +m[3])],
  [/^x² ([<>]) (\d+)$/, (x, m) => (m[1] === '<' ? x * x < +m[2] : x * x > +m[2])],
  [/^(\d+)x ([<>]) (\d+)$/, (x, m) => (m[2] === '<' ? +m[1] * x < +m[3] : +m[1] * x > +m[3])],
];
const prop = t => { for (const [re, f] of PROP) { const m = t.trim().match(re); if (m) return x => f(x, m); } throw new Error(`propiedad que no leo: «${t}»`); };
const conjunto = t => t.match(/A = \{([^}]*)\}/)[1].split(';').map(Number);
const CLASE = k => (k === 4 ? 'tautología' : k === 0 ? 'contradicción' : 'contingencia');
const LEER = [
  // filas
  t => { const m = t.match(/^Se arma la tabla de verdad de (.+)\. ¿Cuántas filas tiene la tabla\?$/); return m && `${2 ** letrasDe(m[1]).length} filas`; },
  // clasificar
  t => { const m = t.match(/^Se arma la tabla de verdad de (.+)\. ¿En cuántas filas es verdadera, y qué clase de fórmula es\?$/); if (!m) return null;
    const k = columna(m[1], ['p', 'q']).filter(Boolean).length; return `V en ${k} de 4: ${CLASE(k)}`; },
  // cuales
  t => { const m = t.match(/^I\. (.+) II\. (.+) III\. (.+) ¿Cuáles de estas fórmulas son tautologías\?$/); if (!m) return null;
    const c = ['I', 'II', 'III'].filter((_, i) => columna(m[i + 1], ['p', 'q']).every(Boolean));
    return !c.length ? 'Ninguna' : c.length === 3 ? 'Las tres' : c.length === 1 ? `Solo ${c[0]}` : `${c[0]} y ${c[1]}`; },
  // equivalente y simplificar: la opción con la misma columna (se comprueba aparte que sea una sola)
  t => { const m = t.match(/^Se da la fórmula (.+)\. ¿Cuál de estas fórmulas es equivalente a ella\?$/) || t.match(/^Se quiere simplificar (.+)\. ¿A cuál de estas fórmulas es equivalente\?$/);
    return m && { igualA: m[1] }; },
  // falso: el único caso que hace F la fórmula
  t => { const m = t.match(/^Se sabe que (.+) es falsa\. ¿Cuánto valen p, q y r\?$/); if (!m) return null;
    const f = leerF(m[1]), sol = filas(['p', 'q', 'r']).filter(v => !f(v)); assert.equal(sol.length, 1, t);
    return ['p', 'q', 'r'].map(l => `${l} = ${VF(sol[0][l])}`).join(', '); },
  // deducir
  t => { const m = t.match(/^Se sabe que (.+) es (verdadera|falsa)\. ¿Cuánto valen p y q\?$/); if (!m) return null;
    const f = leerF(m[1]), es = m[2] === 'verdadera', sol = filas(['p', 'q']).filter(v => f(v) === es); assert.equal(sol.length, 1, t);
    return `p = ${VF(sol[0].p)} y q = ${VF(sol[0].q)}`; },
  // contraejemplo
  t => { const m = t.match(/^Sea A = \{[^}]*\}\. Se afirma: «∀x ∈ A: (.+)»\. ¿Qué número es un contraejemplo de esa afirmación\?$/); if (!m) return null;
    const A = conjunto(t), f = prop(m[1]), no = A.filter(x => !f(x)); assert.equal(no.length, 1, t); return String(no[0]); },
  // valores con cuantificadores
  t => { const m = t.match(/^Sea A = \{[^}]*\}\. I\. ([∀∃])x ∈ A: (.+) II\. ([∀∃])x ∈ A: (.+) III\. ([∀∃])x ∈ A: (.+) ¿Cuánto valen I, II y III, en ese orden\?$/); if (!m) return null;
    const A = conjunto(t); return [1, 3, 5].map(k => VF((m[k] === '∀' ? A.every : A.some).call(A, prop(m[k + 1])))).join(', '); },
  // negación simbólica con cuantificador
  t => { const m = t.match(/^«([∀∃])x ∈ A: (.+) ([<>]) (.+)» ¿Cuál es la negación de esta proposición\?$/); if (!m) return null;
    return `${m[1] === '∀' ? '∃' : '∀'}x ∈ A: ${m[2]} ${m[3] === '<' ? '≥' : '≤'} ${m[4]}`; },
];
const leer = t => { for (const f of LEER) { const x = f(t); if (x) return x; } return null; };

const IDS = ['proposicion', 'conectivos', 'condicional', 'tautologia', 'de-morgan', 'cuantificadores'];
test('la unidad tiene las seis ideas, en orden, y sus letras', () => {
  assert.deepEqual(def.ideas.map(i => i.id), IDS);
  for (const l of ['p', 'q', 'r', 's', 'V', 'F', 'n', 'x', 'A', 'P']) assert.ok(def.letras[l], `falta la letra ${l}`);
});

for (const id of IDS) {
  test(`${id}: «Ahora tú» tiene una sola correcta, que se rehace aquí cuando el tipo se lee (${N} semillas)`, () => {
    let leidos = 0;
    for (let s = 0; s < N; s++) {
      const a = idea(id).ahoraTu.generar(s), p = txt(a.pregunta), ops = a.opciones.map(o => txt(o.texto));
      const donde = `${id} semilla ${s}: ${p}`;
      assert.ok(!ROTO.test(p + ops.join('|') + a.opciones.map(o => o.siFuera || '').join('|') + txt(a.solucion.texto) + txt(a.solucion.ecuacion)), `texto roto en ${donde}`);
      assert.equal(a.opciones.filter(o => o.correcta).length, 1, donde);
      assert.ok(ops.length >= 4 && ops.length <= 5, `${donde}: ${ops.length} opciones`);
      assert.equal(new Set(ops).size, ops.length, `${donde}: opciones repetidas`);
      for (const o of a.opciones.filter(x => !x.correcta)) {
        assert.ok(o.error && o.siFuera && o.siFuera.length > 20, `${donde}: «${txt(o.texto)}» sin código o sin siFuera`);
        const m = o.siFuera.match(/así sale(?:n)? (?:V en )?([^.:]*?)(?: filas?)?[.:]/);
        if (m && !/[pqr] = |^«/.test(m[1])) assert.ok(txt(o.texto).includes(m[1].split(', los valores')[0].trim()), `${donde}: «${txt(o.texto)}» dice que sale ${m[1]}`);
      }
      const correcta = txt(a.opciones.find(o => o.correcta).texto), x = leer(p);
      if (!x) continue;
      leidos++;
      if (typeof x === 'string') assert.equal(correcta, x, donde);
      else {
        const c = columna(x.igualA, ['p', 'q']), igual = ops.filter(o => mismas(columna(o, ['p', 'q']), c));
        assert.deepEqual(igual, [correcta], `${donde}: equivalentes ${igual.join(' | ')}`);
      }
    }
    // Los tipos que se leen aquí: la idea 4 entera, las de cálculo de las ideas 2, 3, 5 y 6.
    const minimo = { proposicion: 0, conectivos: N / 3 - 2, condicional: N / 3 - 2, tautologia: N - 1, 'de-morgan': 2 * N / 3 - 2, cuantificadores: N / 3 };
    assert.ok(leidos >= minimo[id], `${id}: solo ${leidos} casos leídos`);
  });

  test(`${id}: «Así se resuelve» sale entero y sin texto roto (200 semillas)`, () => {
    for (let s = 0; s < 200; s++) {
      const r = idea(id).resuelve.generar(s), todo = txt(r.enunciado) + r.pasos.map(x => txt(x.texto) + txt(x.ecuacion)).join(' ') + txt(r.respuesta);
      assert.ok(!ROTO.test(todo), `${id} ${s}: ${todo}`);
      assert.ok(r.pasos.length >= 3, `${id} ${s}: pocos pasos`);
      const x = leer(txt(r.enunciado));
      if (typeof x === 'string') assert.ok(txt(r.respuesta).includes(x.replace(/ filas$/, '')), `${id} ${s}: la respuesta «${txt(r.respuesta)}» no es ${x}`);
    }
  });
}

test('las Predice tienen una sola correcta y cada distractor su código y su siFuera', () => {
  for (const i of def.ideas) {
    const ops = i.predice.opciones;
    assert.equal(ops.filter(o => o.correcta).length, 1, i.id);
    for (const o of ops.filter(x => !x.correcta)) assert.ok(o.error && o.siFuera, `${i.id}: ${o.texto}`);
  }
});

// Los ejemplos de nivel 3: la correcta se rehace aquí con el evaluador (o a mano, los verbales y de conjuntos).
const PRIMO = x => x > 1 && Array.from({ length: x - 2 }, (_, k) => k + 2).every(d => x % d);
const N3 = {
  conectivos: [
    () => { const v = { p: true, q: false }; return ['p ∧ q', 'p ∨ ~q', '~p Δ q'].map(f => VF(leerF(f)(v))).join(', '); },
    () => '(p ∨ q) ∧ ~r',
    () => { const cajas = { 1: { p: true, q: true }, 2: { p: false, q: true }, 3: { p: true, q: false }, 4: { p: false, q: false } };
      return Object.keys(cajas).filter(k => leerF('p ∨ ~q')(cajas[k])).join(', ').replace(/, ([^,]*)$/, ' y $1'); },
    () => { const s = filas(['p', 'q', 'r']).filter(leerF('(p ∧ ~q) ∧ r')); assert.equal(s.length, 1); return ['p', 'q', 'r'].map(l => VF(s[0][l])).join(', '); },
    () => `p Δ q, y vale ${VF(leerF('p Δ q')({ p: true, q: true }))}`,
  ],
  condicional: [
    () => { const s = filas(['p', 'q', 'r']).filter(v => !leerF('(p ∧ q) → r')(v)); assert.equal(s.length, 1); return ['p', 'q', 'r'].map(l => VF(s[0][l])).join(', '); },
    () => { const v = { p: true, q: true }; return ['~p → q', 'q → p', 'p ↔ ~q'].map(f => VF(leerF(f)(v))).join(', '); },
    () => 'p → q',
    () => '(p ∧ q) → r',
    () => { const s = filas(['p', 'q', 'r']).filter(v => !leerF('~p → (q ∨ r)')(v)); assert.equal(s.length, 1); return ['p ∨ q', 'q → r', '~r'].map(f => VF(leerF(f)(s[0]))).join(', '); },
  ],
  tautologia: [
    o => o.find(f => columna(f, ['p', 'q']).every(Boolean)),
    () => { const k = columna('(p ∧ q) → (p ∨ q)').filter(Boolean).length; return k === 4 ? 'Tautología: V en las 4 filas' : null; },
    () => String(2 ** letrasDe('[(p → q) ∧ (q → r)] → (p → r)').length),
    () => { const c = ['p → ~p', '(p ∧ q) ∨ ~q', 'p ∨ (q ∨ ~q)'].map((f, i) => [['I', 'II', 'III'][i], columna(f, ['p', 'q'])]).filter(([, x]) => x.some(Boolean) && !x.every(Boolean)).map(([n]) => n);
      return c.join(' y '); },
    () => String(columna('(p ∧ q) → (q ∨ r)').filter(Boolean).length),
  ],
  'de-morgan': [
    () => 'Elías fue al mercado y no compró fruta',   // ~(~p ∨ q) ≡ p ∧ ~q, comprobado abajo
    o => o.find(f => mismas(columna(f, ['p', 'q']), columna('(p → q) ∧ (~p → q)', ['p', 'q']))),
    o => o.find(f => !mismas(columna(f, ['p', 'q']), columna('p → q'))),
    () => 'Hay sol y no hace calor',
    o => o.find(f => mismas(columna(f, ['p', 'q']), columna('~[~p ∨ (p ∧ ~q)]', ['p', 'q']))),
  ],
  cuantificadores: [
    () => { const A = [1, 2, 3, 4, 5]; return [A.every(x => x + 3 < 8), A.some(x => x * x === 16), A.every(PRIMO)].map(VF).join(', '); },
    () => '∀x ∈ A: x + 2 ≤ 7',
    () => 'Algún bus de la mañana llega tarde',
    () => { const A = [2, 3, 5, 7]; return String([A.every(PRIMO), A.some(x => x % 2 === 0), A.every(x => x % 2 === 1), A.some(x => x > 7)].filter(Boolean).length); },
    () => String([1, 3, 4, 6, 8].filter(x => x % 2 === 0 && x % 4 !== 0)[0]),
  ],
};
test('ejemplos de nivel 3: la correcta se rehace aquí y su letra va repartida', () => {
  assert.ok(mismas(columna('~(~p ∨ q)'), columna('p ∧ ~q')), 'De Morgan del ejemplo de Elías');
  for (const i of def.ideas) {
    const n3 = i.ejemplos.filter(e => e.nivel === 3);
    assert.equal(i.ejemplos.length, 15, `${i.id}: 15 ejemplos`);
    assert.equal(n3.length, 5, `${i.id}: cinco de nivel 3`);
    const letras = new Set();
    n3.forEach((e, k) => {
      const alts = (e.alternativas || []).map(a => txt(a.texto !== undefined ? a.texto : a));
      assert.equal(alts.length, 5, `${i.id} ${e.titulo}: cinco alternativas`);
      assert.equal(new Set(alts).size, 5, `${i.id} ${e.titulo}: alternativas repetidas`);
      const k0 = 'ABCDE'.indexOf(e.respuesta[0] && e.respuesta[0].negrita), c = alts[k0];
      assert.ok(k0 >= 0, `${i.id} ${e.titulo}: la respuesta no empieza por su letra`);
      letras.add(k0);
      const f = N3[i.id] && N3[i.id][k];
      if (f) assert.equal(f(alts), c, `${i.id} ${e.titulo}`);
      for (const x of [e.enunciado, e.respuesta, ...(e.solucion || []).map(z => [z.texto, z.ecuacion])]) assert.ok(!ROTO.test(txt(x)), `${i.id} ${e.titulo}: texto roto`);
    });
    assert.equal(letras.size, 5, `${i.id}: la correcta cae en las cinco letras`);
  }
});

test('colores: p naranja, q turquesa, lo pedido violeta; nada en verde ni carmín', () => {
  const vistos = [];
  const juntar = x => { if (Array.isArray(x)) x.forEach(juntar); else if (x && typeof x === 'object') { if (x.v) vistos.push([x.v, String(x.t)]); for (const k of Object.keys(x)) if (k !== 'v' && typeof x[k] === 'object') juntar(x[k]); } };
  for (const i of def.ideas) {
    juntar([i.regla, i.ejemplos.map(e => [e.enunciado, e.solucion, e.respuesta])]);
    for (let s = 0; s < 60; s++) { const a = i.ahoraTu.generar(s), r = i.resuelve.generar(s); juntar([a.pregunta, a.solucion, r.enunciado, r.pasos, r.respuesta]); }
  }
  for (const [v, t] of vistos) {
    assert.ok(!['c-d', 'c-h'].includes(v), `«${t}» en ${v}`);
    if (t === 'p') assert.ok(['c-o', 'c-f'].includes(v), `p en ${v}`);
    if (t === 'q') assert.ok(['c-i', 'c-f'].includes(v), `q en ${v}`);
  }
  assert.ok(vistos.some(([v, t]) => v === 'c-o' && t === 'p') && vistos.some(([v, t]) => v === 'c-i' && t === 'q'));
});

test('cada misión se cumple con los controles del juego, y no con el estado del comienzo', () => {
  for (const i of def.ideas) {
    const J = i.juega, cs = J.controles, valores = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, k) => c.min + k * c.paso));
    const estados = cs.reduce((acc, c) => acc.flatMap(e => valores(c).map(v => Object.assign({}, e, { [c.id]: v }))), [{}]);
    const inicio = Object.fromEntries(cs.map(c => [c.id, c.inicio]));
    assert.ok(estados.some(e => J.mision.logrado(e)), `${i.id}: la misión no se puede cumplir`);
    assert.ok(!J.mision.logrado(inicio), `${i.id}: la misión ya está cumplida al empezar`);
    for (const e of estados) assert.ok(!ROTO.test(txt(J.lectura(e))), `${i.id}: lectura rota con ${JSON.stringify(e)}`);
  }
});

test('«En el mundo»: las cuentas del braille y de Fermat', () => {
  assert.equal(2 ** 6, 64);
  assert.equal(641 * 6700417, 2 ** 32 + 1);
  assert.deepEqual([0, 1, 2, 3, 4].map(n => 2 ** (2 ** n) + 1), [3, 5, 17, 257, 65537]);
  assert.ok([3, 5, 17, 257, 65537].every(PRIMO));
  assert.ok(txt(idea('tautologia').mundo.pregunta.opciones.find(o => o.correcta).texto) === '64');
});

// ---------- Auditoría del 10 dic (rutinas/auditoria/aritmetica.logica-proposicional.md) ----------
const casos = (i, mom, n = 200) => Array.from({ length: n }, (_, s) => i[mom].generar(s));
const sinNB = t => String(t).replace(/\u00a0/g, ' ');
const lineasDe = d => (d || []).map(x => sinNB(txt(x)));

test('auditoría: ningún Dato escribe la negación de la propiedad («la negación de “x > 7” es “x ≤ 7”»)', () => {
  const malo = /La negación de «[^»]*[<>≤≥][^»]*» es «/;
  for (const i of def.ideas) {
    i.ejemplos.forEach((e, k) => assert.ok(!lineasDe(e.datos).some(l => malo.test(l)), `${i.id} ejemplo ${k + 1}: los Datos dan el paso`));
    for (const mom of ['ahoraTu', 'resuelve']) casos(i, mom).forEach((c, s) => assert.ok(!lineasDe(c.datos).some(l => malo.test(l)), `${i.id} ${mom} ${s}: los Datos dan el paso`));
  }
});

test('auditoría: los Datos de un ejemplo no traen «lo que se pregunta ≡ la respuesta»', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const pide = sinNB(txt(e.enunciado)), resp = sinNB(txt(e.respuesta));
    for (const l of lineasDe(e.datos)) for (const tramo of l.replace(/^[^:]*:\s*/, '').split('·')) {
      const [iz, de] = tramo.split('≡').map(x => (x || '').trim());
      if (iz && de) assert.ok(!(pide.includes(iz) && resp.includes(de)), `${i.id} ejemplo ${k + 1}: los Datos dicen ${iz} ≡ ${de}`);
    }
  });
});

test('auditoría: el glosario no responde ninguna Predice (las de una cifra no las ve el validador)', () => {
  const g = def.glosario.map(t => [t.def, t.simple, ...(t.ejemplos || [])].map(txt).join(' | ')).join(' || ');
  assert.ok(!/p, q y r tiene 8/.test(g), 'tabla de verdad: «con p, q y r tiene 8 filas» responde la Predice de la idea 4');
  assert.ok(!/p = F y q = V: p → q es V/.test(g), 'recíproca: F → V = V responde la Predice de la idea 3');
  assert.ok(!/todas tienen etiqueta/.test(g), 'contraejemplo: la caja sin etiqueta responde la Predice de la idea 6');
});

test('auditoría: los Datos de las tablas definen cada conectivo que aparece en el enunciado o en las alternativas', () => {
  const NOMBRE = { '∧': 'Conjunción', '∨': 'Disyunción (∨', 'Δ': 'Disyunción exclusiva', '→': 'Condicional', '↔': 'Bicondicional', '~': 'Negación' };
  const tipos = { tautologia: [1, 2], 'de-morgan': [1] };
  for (const [id, ts] of Object.entries(tipos)) for (const mom of ['ahoraTu', 'resuelve']) casos(idea(id), mom).forEach((c, s) => {
    if (!ts.includes(s % 3)) return;
    const visto = txt(c.pregunta || c.enunciado) + ' ' + (c.opciones || []).map(o => txt(o.texto)).join(' '), dat = lineasDe(c.datos).join(' ');
    for (const [op, nom] of Object.entries(NOMBRE)) if (visto.includes(op)) assert.ok(dat.includes(nom) || dat.includes(`(${op})`), `${id} ${mom} ${s}: falta definir ${op}`);
  });
});

test('auditoría: lo que usa la regla se vio antes en Lee o en Mira', () => {
  const antes = i => [...i.lee.tarjetas.map(t => txt(t.texto)), ...i.mira.pasos.map(p => txt(p.texto) + ' ' + txt(p.ecuacion))].join(' ');
  assert.match(antes(idea('condicional')), /ya que/, 'condicional: la regla dice «q, ya que p» y nadie lo presentó');
  assert.match(antes(idea('condicional')), /si tiene etiqueta»/, 'condicional: la regla dice «q, si p» y nadie lo presentó');
  assert.match(antes(idea('de-morgan')), /~p ∨ q/, 'de-morgan: la regla dice p → q ≡ ~p ∨ q y nadie lo presentó');
});

test('auditoría: ∀ y ∃ siempre con «x ∈ A», y la solución de «Ahora tú» no repite la regla', () => {
  for (const id of ['cuantificadores', 'de-morgan']) for (const mom of ['ahoraTu', 'resuelve']) casos(idea(id), mom).forEach((c, s) => {
    const todo = mom === 'ahoraTu' ? txt(c.solucion.texto) + ' ' + txt(c.solucion.ecuacion) : c.pasos.map(p => txt(p.texto) + ' ' + txt(p.ecuacion)).join(' ');
    assert.ok(!/[∀∃]x:/.test(todo), `${id} ${mom} ${s}: ∀ o ∃ sin «∈ A»`);
    if (mom === 'ahoraTu') assert.ok((todo.match(/se niega/g) || []).length <= 1, `${id} ${s}: la solución dice dos veces lo mismo: ${todo}`);
  });
});

test('auditoría: «En el mundo» de la idea 1 no repite el Collatz de Diagramas de flujo, y sus perfectos lo son', () => {
  const m = idea('proposicion').mundo, todo = [m.hecho, ...m.parrafos, m.fuente].map(txt).join(' ');
  assert.ok(!/Collatz/.test(todo), 'Collatz ya es «En el mundo» de razonamiento-matematico.diagramas-de-flujo');
  const suma = n => Array.from({ length: n - 1 }, (_, k) => k + 1).filter(d => n % d === 0).reduce((a, b) => a + b, 0);
  assert.equal(suma(6), 6); assert.equal(suma(28), 28);
});

test('auditoría: en «contar», el numeral V y el valor V no van en la misma frase', () => {
  casos(idea('proposicion'), 'ahoraTu').forEach((c, s) => c.opciones.forEach(o => assert.ok(!/enunciado V no afirma nada que sea V o F/.test(txt(o.siFuera)), `semilla ${s}: ${txt(o.siFuera)}`)));
});

test('auditoría: un ejemplo con alternativas A–E no nombra cajas con letras (docs/etapa3/decisiones.md)', () => {
  const nombres = x => (Array.isArray(x) ? x.flatMap(nombres) : x && typeof x === 'object' ? [...(x.nombre !== undefined ? [String(x.nombre)] : []), ...Object.values(x).flatMap(nombres)] : []);
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    if (!e.alternativas || !e.figura) return;
    assert.ok(!nombres(e.figura).some(n => /^[A-E]$/.test(n)), `${i.id} ejemplo ${k + 1}: cajas con letras junto a alternativas A–E`);
  });
});

// ---------- Lector en frío, ronda 1 (rutinas/frio/aritmetica.logica-proposicional.md) ----------
test('frío: «Ahora tú» no repite las fórmulas de «Así se resuelve» en las ternas (conectivos y condicional)', () => {
  for (const id of ['conectivos', 'condicional']) {
    const formulas = c => (txt(c.pregunta || c.enunciado).match(/¿Cuánto valen (.+), en ese orden\?/) || [])[1];
    const res = new Set(casos(idea(id), 'resuelve').filter((_, s) => s % 3 === 0).map(formulas));
    casos(idea(id), 'ahoraTu').forEach((c, s) => { if (s % 3 === 0) assert.ok(!res.has(formulas(c)), `${id} ${s}: mismas fórmulas que «Así se resuelve»: ${formulas(c)}`); });
  }
});

test('frío: en Mira, cada columna aparece con su paso (Δ no se ve antes de presentarse)', () => {
  const Pz = require('../../../nucleo/kit/piezas/arit-encomienda.js');
  const m = idea('conectivos').mira, corte0 = m.pasos[0].estado.corte;
  const svg = (Pz.dibujar ? Pz : Pz.default || Object.values(Pz).find(x => x && x.dibujar)).dibujar(m.datos, { corte: corte0 });
  assert.ok(!/Δ/.test(svg.replace(/aria-label="[^"]*"/, '')), 'la columna p Δ q se ve en el paso 1');
});

test('frío: Mira recuerda qué son p y q, y la regla de cuantificadores dice qué son A y P(x)', () => {
  for (const id of ['condicional', 'de-morgan']) assert.match(txt(idea(id).mira.pasos[0].texto), /«tiene etiqueta»/, `${id}: Mira no dice qué es p`);
  assert.match(txt(idea('cuantificadores').regla.texto), /A un conjunto y P\(x\)/);
});

test('frío: las columnas escritas sin tabla traen el orden de las filas, y De Morgan no se parte en Datos', () => {
  for (const i of def.ideas) i.ejemplos.forEach((e, k) => {
    const sol = JSON.stringify(e.solucion), tabla = e.figura && /"tabla"/.test(JSON.stringify(e.figura));
    if (/[VF], [VF], [VF], [VF]/.test(sol) && !tabla) assert.ok(lineasDe(e.datos).some(l => /Orden de las filas/.test(l)), `${i.id} ejemplo ${k + 1}: sin el orden de las filas`);
    for (const l of (e.datos || []).map(String)) if (/^De.Morgan/.test(l)) assert.ok(!/\(p [∧∨]/.test(l), `${i.id} ejemplo ${k + 1}: «~(p ∧ q)» se puede partir`);
  });
  casos(idea('de-morgan'), 'ahoraTu').forEach((c, s) => (c.datos || []).map(String).forEach(l => { if (/^De.Morgan/.test(l)) assert.ok(!/\(p [∧∨]/.test(l), `de-morgan ${s}: De Morgan se puede partir`); }));
});

test('frío: en las fórmulas del resuelto, p y q conservan su color (la flecha no va en violeta)', () => {
  for (const id of ['conectivos', 'condicional']) idea(id).ejemplos.forEach((e, k) => (e.solucion || []).forEach(z => {
    for (const x of [].concat(z.ecuacion || [])) if (x && x.v === 'c-f') assert.ok(!/[pq].*[∧∨→↔Δ]/.test(x.t), `${id} ejemplo ${k + 1}: «${x.t}» entera en violeta`);
  }));
});

test('topes de la regla: texto de 60 palabras o menos y condición de 45 o menos', () => {
  const w = t => txt(t).trim().split(/\s+/).length;
  for (const i of def.ideas) { assert.ok(w(i.regla.texto) <= 60, `${i.id}: regla de ${w(i.regla.texto)} palabras`); assert.ok(w(i.regla.condicion) <= 45, `${i.id}: condición de ${w(i.regla.condicion)} palabras`); }
});

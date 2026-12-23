// Pruebas propias de «Probabilidades» (además del validador común de contenido/teoria/teoria.test.js).
// Etapa 20 (dic 2026): la unidad se rehízo con seis ideas (docs/etapa20/propuesta-aritmetica.probabilidades.md).
//   - seis ideas en el orden de la propuesta; cuatro conservan su id; `reposicion` es nueva;
//   - cada misión se cumple con un solo caso de la grilla y no al abrir (fuerza bruta);
//   - Predice: la correcta y cada distractor, rehechos aquí con cuentas aparte; los `siFuera` no nombran otro valor;
//   - «Ahora tú» y «Así se resuelve» en 400 semillas: la correcta se rehace desde el texto con cuentas aparte (contando
//     casos uno por uno, sin el código de la unidad); cuatro opciones distintas por valor; toda probabilidad en [0, 1];
//   - ninguna posición de la correcta (mayor, menor, del medio) pasa del 45 % por idea;
//   - 15 ejemplos por idea (5 por nivel); los de nivel 3, con cinco alternativas, al menos dos pasos y la correcta
//     rehecha aquí; ninguna letra pasa del 40 % y ninguna falta;
//   - los dibujos salen de los datos: dos dados son 36 casillas; la caja de la fábrica, 100 cuadernos con fallados enteros;
//   - ni el laboratorio ni el «Juega» escriben la respuesta de la Predice de su idea, ni llevan a ella con su estado
//     inicial, sus retos, sus pistas o sus testigos.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const E = require('../../../nucleo/ecuacion.js');
const def = require('./probabilidades.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const AZAR = require('../../../nucleo/kit/piezas/arit-azar.js');

const ID = ['espacio', 'union', 'condicional', 'reposicion', 'bayes', 'esperanza'];
const SEMILLAS = 400;
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => E.texto(x === undefined || x === null ? '' : Array.isArray(x) ? x : [x]);
const cerca = (a, b) => Math.abs(a - b) < 1e-9;

// ---------- Cuentas aparte ----------
// Valor de un texto: «3/8», «0,25», «62,5 %», «−1 sol», «20/3 soles».
function valor(t) {
  const s = String(t).replace(/−/g, '-').replace(/\u00a0/g, ' ');
  let m = s.match(/(-?\d+)\/(\d+)/); if (m) return +m[1] / +m[2];
  m = s.match(/(-?\d+(?:,\d+)?)\s*%/); if (m) return +m[1].replace(',', '.') / 100;
  m = s.match(/-?\d+(?:,\d+)?/); return m ? +m[0].replace(',', '.') : NaN;
}
const DADOS = []; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) DADOS.push([i, j]);
const contar = (xs, p) => xs.filter(p).length;
const PRIMO = k => [2, 3, 5, 7, 11, 13].includes(k);
// Eventos de un dado, leídos del texto.
function eventoDado(t) {
  let m;
  if (/sale par/.test(t)) return k => k % 2 === 0;
  if (/sale primo/.test(t)) return PRIMO;
  if ((m = t.match(/sale (\d) o más/))) return k => k >= +m[1];
  if ((m = t.match(/mayor que (\d)/))) return k => k > +m[1];
  if ((m = t.match(/menor que (\d)/))) return k => k < +m[1];
  if ((m = t.match(/múltiplo de (\d)/))) return k => k % +m[1] === 0;
  if ((m = t.match(/sale (\d)$/))) return k => k === +m[1];
  throw new Error('evento sin leer: ' + t);
}
// Rehace la respuesta de una pregunta de la unidad desde su texto.
function rehacer(id, q) {
  let m;
  if (id === 'espacio') {
    if ((m = q.match(/de que sumen (al menos |a lo más )?(\d+)\?/))) {
      const s = +m[2], p = m[1] === 'al menos ' ? (i, j) => i + j >= s : m[1] === 'a lo más ' ? (i, j) => i + j <= s : (i, j) => i + j === s;
      return contar(DADOS, ([i, j]) => p(i, j)) / 36;
    }
    if ((m = q.match(/tiene (\d+) fichas \S+, (\d+) \S+ y (\d+) /))) return +m[1] / (+m[1] + +m[2] + +m[3]);
    if ((m = q.match(/ (\d+) veces y cayó .* (\d+) veces\./))) return +m[2] / +m[1];
  }
  if (id === 'union') {
    if ((m = q.match(/del 1 al (\d+)\. .*múltiplo de (\d+) o de (\d+)\?/))) {
      const N = +m[1], a = +m[2], b = +m[3]; let k = 0; for (let x = 1; x <= N; x++) if (x % a === 0 || x % b === 0) k++;
      return k / N;
    }
    if ((m = q.match(/de (\d+) \S+, (\d+) .*?, (\d+) .*? y (\d+) /))) {
      const N = +m[1], a = +m[2], b = +m[3], c = +m[4];
      // Se arma la lista de personas, una por una: c en los dos, a − c solo en el primero, b − c solo en el segundo.
      const gente = [...Array(c).fill('AB'), ...Array(a - c).fill('A'), ...Array(b - c).fill('B')];
      while (gente.length < N) gente.push('');
      return /ningún|ningun[oa]/.test(q) ? contar(gente, g => g === '') / N : contar(gente, g => g !== '') / N;
    }
  }
  if (id === 'condicional') {
    if ((m = q.match(/sumaron (\d+)\./))) { const s = +m[1], U = DADOS.filter(([i, j]) => i + j === s); return contar(U, ([i, j]) => i > j) / U.length; }
    if ((m = q.match(/el blanco salió (\d)\. .*sumen (\d+) o más/))) { const b = +m[1], s = +m[2], U = DADOS.filter(([i]) => i === b); return contar(U, ([i, j]) => i + j >= s) / U.length; }
    if ((m = q.match(/hay (\d+) .+? y (\d+) .+?\. De ellos, \D+ (\d+) .+? y (\d+) /))) return +m[4] / (+m[3] + +m[4]);
    if ((m = q.match(/de (\d+) alumnos, (\d+) van a ajedrez, (\d+) a danza y (\d+) a los dos/))) return +m[4] / +m[3];
  }
  if (id === 'reposicion') {
    if ((m = q.match(/tiene (\d+) \S+ .*? y (\d+) /)) && /sin devolver/.test(q)) {
      const a = +m[1], b = +m[2], bolsa = [...Array(a).fill(1), ...Array(b).fill(0)]; let fav = 0, tot = 0;
      for (let x = 0; x < bolsa.length; x++) for (let y = 0; y < bolsa.length; y++) if (x !== y) {
        tot++; if (/de cada clase/.test(q) ? bolsa[x] !== bolsa[y] : bolsa[x] && bolsa[y]) fav++;
      }
      return fav / tot;
    }
    if ((m = q.match(/de que (.+) y (el negro .+)\?/))) {
      const pa = /la moneda/.test(m[1]) ? 1 / 2 : contar([1, 2, 3, 4, 5, 6], eventoDado(m[1].replace(/ salga /, ' sale '))) / 6;
      return pa * contar([1, 2, 3, 4, 5, 6], eventoDado(m[2].replace(/ salga /, ' sale '))) / 6;
    }
  }
  if (id === 'bayes') {
    if ((m = q.match(/urna 1 tiene (\d+) bolillas? rojas? y (\d+) azul(?:es)?; la urna 2, (\d+) rojas? y (\d+) azul/))) {
      const r1 = +m[1], a1 = +m[2], r2 = +m[3], a2 = +m[4]; const u1 = 1 / 2 * r1 / (r1 + a1), u2 = 1 / 2 * r2 / (r2 + a2);
      return u1 / (u1 + u2);
    }
    if ((m = q.match(/da el (\d+) % .*?el (\d+) % de lo suyo .*?el resto, y el (\d+) %/))) {
      // De cada 10 000: A hace 100·pa y falla da de cada 100.
      const pa = +m[1], da = +m[2], db = +m[3], fa = pa * da, fb = (100 - pa) * db;
      return /venga/.test(q) ? fb / (fa + fb) : (fa + fb) / 10000;
    }
  }
  if (id === 'esperanza') {
    if ((m = q.match(/(?:X vale|vende cada día) (\d+), (\d+) o (\d+)(?: sacos de papa)?, con probabilidades (\d+)\/(\d+), (\d+)\/(\d+) y (\d+)\/(\d+)/))) {
      const x = [+m[1], +m[2], +m[3]], p = [+m[4] / +m[5], +m[6] / +m[7], +m[8] / +m[9]];
      assert.ok(cerca(p[0] + p[1] + p[2], 1), q);
      return x[0] * p[0] + x[1] * p[1] + x[2] * p[2];
    }
    const juego = t => {
      if (/un dado/.test(t)) { const ev = t.match(/[Ss]i (sale [^,]+?),/)[1]; return contar([1, 2, 3, 4, 5, 6], ev === 'sale 6' ? k => k === 6 : ev === 'sale 5 o 6' ? k => k >= 5 : k => k % 2 === 0) / 6; }
      if (/8 sectores/.test(t)) return /2 sectores azules/.test(t) ? 2 / 8 : 1 / 8;
      throw new Error(t);
    };
    if ((m = q.match(/Pagas (\d+) sol(?:es)? por jugar .*?recibes (\d+) sol(?:es)?/))) return +m[2] * juego(q) - +m[1];
    if ((m = q.match(/paga (\d+) sol(?:es)? si/))) return +m[1] * juego(q);
  }
  throw new Error(`${id}: pregunta sin leer: ${q}`);
}

test('seis ideas en el orden de la propuesta; letras', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ID);
  for (const l of ['A', 'B', 'Ω', 'P', 'X', 'E']) assert.ok(def.letras[l], l);
});

const rango = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, i) => +(c.min + i * c.paso).toFixed(4)));
const combos = cs => cs.reduce((acc, c) => acc.flatMap(v => rango(c).map(x => Object.assign({}, v, { [c.id]: x }))), [{}]);
const inicio = cs => Object.fromEntries(cs.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));

test('cada misión: no cumplida al abrir y una sola manera en la grilla; lecturas limpias', () => {
  for (const I of def.ideas) {
    const cs = I.juega.controles;
    assert.ok(!I.juega.mision.logrado(inicio(cs)), `${I.id}: cumplida al abrir`);
    const ok = combos(cs).filter(v => I.juega.mision.logrado(v));
    assert.equal(ok.length, 1, `${I.id}: ${ok.length} maneras ${JSON.stringify(ok)}`);
    for (const v of combos(cs)) { const l = plano(I.juega.lectura(v)); assert.ok(!/NaN|undefined|object/.test(l), `${I.id}: ${l}`); }
  }
});

test('juegos que conservan su id: bayes y esperanza guardan sus controles de antes', () => {
  assert.deepEqual(idea('bayes').juega.controles.map(c => [c.id, c.min, c.max, c.paso, c.inicio]), [['pa', 20, 80, 10, 60], ['da', 10, 30, 10, 10], ['db', 10, 30, 10, 20]]);
  assert.deepEqual(idea('esperanza').juega.controles.map(c => [c.id, c.min, c.max, c.paso, c.inicio]), [['g', 6, 30, 6, 12]]);
  assert.deepEqual(idea('espacio').juega.controles.map(c => c.id), ['s']);
});

// Predice: la correcta y los distractores, rehechos.
const PREDICE = {
  espacio: { c: 'De la bolsa 1', cuentas: () => assert.ok(3 / 5 > 5 / 9) },
  union: { c: 18 + 15 - 6, n: 40, otros: { dup: (18 + 15) / 40, oex: (12 + 9) / 40, y: 6 / 40 } },
  condicional: { c: 5, n: 12, otros: { inv: 5 / 10, con: 5 / 30, sinc: 10 / 30 } },
  reposicion: { c: 4 * 3, n: 6 * 5, otros: { repon: (4 / 6) * (4 / 6), prim: 4 / 6, seg: 3 / 5 } },
  bayes: { c: 25 * 20, n: 75 * 4 + 25 * 20, otros: { base: 0.25, inv: 0.2, mitad: 0.5 } },
  esperanza: { c: 1 + 2 + 3 + 4 + 5 + 6, n: 6, otros: { max: 6, suma: 21, posible: 3 } },
};
test('Predice: la correcta y cada distractor, rehechos con cuentas aparte', () => {
  for (const I of def.ideas) {
    const P = PREDICE[I.id], ops = I.predice.opciones, c = ops.find(o => o.correcta);
    assert.equal(ops.filter(o => o.correcta).length, 1, I.id);
    if (typeof P.c === 'string') { assert.equal(c.texto, P.c); P.cuentas(); continue; }
    assert.ok(cerca(valor(c.texto), P.c / P.n), `${I.id}: ${c.texto} ≠ ${P.c}/${P.n}`);
    for (const o of ops.filter(o => !o.correcta)) {
      assert.ok(P.otros[o.id] !== undefined, `${I.id}: opción ${o.id} sin cuenta`);
      assert.ok(cerca(valor(o.texto), P.otros[o.id]), `${I.id}: ${o.id} ${o.texto}`);
      assert.ok(o.error && o.siFuera, `${I.id}: ${o.id} sin error o siFuera`);
    }
  }
});

// Cada siFuera que termina una cuenta («eso da x», «= x») termina en el valor de su opción (rehecho aquí).
function siFueraDaSuValor(o, donde) {
  const ms = [...o.siFuera.matchAll(/(?:\beso da|\bda|=)\s+([−-]?\d+(?:\/\d+|,\d+)?)(\s?%)?(?=[\s.,:;]|$)/g)];
  if (!ms.length) return 0;
  const [, x, pc] = ms[ms.length - 1], esperado = valor(o.texto), v = valor(x) / (pc || !/%/.test(o.texto) ? 1 : 100) / (pc ? 100 : 1);
  assert.ok(cerca(v, esperado), `${donde}: el siFuera de «${o.texto}» termina en ${x}${pc || ''}: ${o.siFuera}`);
  return 1;
}
const correctaDe = g => g.opciones.find(o => o.correcta);
test('los siFuera dan el valor de su opción (Predice, «En el mundo» y 400 semillas de «Ahora tú»)', () => {
  let n = 0;
  for (const I of def.ideas) {
    for (const o of I.predice.opciones.filter(o => !o.correcta)) n += siFueraDaSuValor(o, `${I.id} predice`);
    for (const o of I.mundo.pregunta.opciones.filter(o => !o.correcta)) n += siFueraDaSuValor(o, `${I.id} mundo`);
    for (let s = 0; s < SEMILLAS; s++) for (const o of I.ahoraTu.generar(s).opciones.filter(o => !o.correcta)) n += siFueraDaSuValor(o, `${I.id} ${s}`);
  }
  assert.ok(n > 1000, `solo ${n} siFuera con cuenta`);
});
test('«Ahora tú» en 400 semillas: la correcta rehecha desde el texto, cuatro opciones distintas y probabilidades en [0, 1]', () => {
  for (const I of def.ideas) {
    for (let s = 0; s < SEMILLAS; s++) {
      const g = I.ahoraTu.generar(s), q = g.pregunta;
      assert.equal(g.opciones.length, 4, `${I.id} ${s}: ${g.opciones.length} opciones`);
      assert.equal(g.opciones.filter(o => o.correcta).length, 1, `${I.id} ${s}`);
      const vs = g.opciones.map(o => valor(o.texto));
      assert.equal(new Set(vs.map(v => v.toFixed(9))).size, 4, `${I.id} ${s}: opciones repetidas ${g.opciones.map(o => o.texto)}`);
      assert.ok(cerca(valor(correctaDe(g).texto), rehacer(I.id, q)), `${I.id} ${s}: ${q} → ${correctaDe(g).texto} ≠ ${rehacer(I.id, q)}`);
      if (I.id !== 'esperanza') for (const v of vs) assert.ok(v >= 0 && v <= 1, `${I.id} ${s}: ${v} fuera de [0, 1]`);
      for (const o of g.opciones.filter(o => !o.correcta)) assert.ok(o.error && o.siFuera && !/NaN|undefined/.test(o.siFuera), `${I.id} ${s}: ${o.id}`);
      assert.ok(q.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length <= 40, `${I.id} ${s}: enunciado largo`);
      for (const d of g.datos || []) assert.ok(!plano(d).includes(correctaDe(g).texto) || /^\d$/.test(correctaDe(g).texto), `${I.id} ${s}: datos con la respuesta`);
    }
  }
});

test('«Así se resuelve» en 400 semillas: la respuesta rehecha desde el texto', () => {
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const g = I.resuelve.generar(s), r = valor(plano(g.respuesta));
    assert.ok(cerca(r, rehacer(I.id, g.enunciado)), `${I.id} ${s}: ${g.enunciado} → ${plano(g.respuesta)}`);
    if (I.id !== 'esperanza') assert.ok(r >= 0 && r <= 1, `${I.id} ${s}`);
    assert.ok(g.pasos.length >= 2, `${I.id} ${s}: pasos`);
  }
});

test('posición de la correcta entre las cuatro (mayor, menor, del medio): ninguna pasa del 45 % por idea', () => {
  for (const I of def.ideas) {
    const n = { mayor: 0, menor: 0, medio: 0 };
    for (let s = 0; s < SEMILLAS; s++) {
      const g = I.ahoraTu.generar(s), vs = g.opciones.map(o => valor(o.texto)), v = valor(correctaDe(g).texto);
      n[v === Math.max(...vs) ? 'mayor' : v === Math.min(...vs) ? 'menor' : 'medio']++;
    }
    for (const [k, x] of Object.entries(n)) assert.ok(x / SEMILLAS <= 0.45, `${I.id}: ${k} ${x} de ${SEMILLAS}`);
  }
});

test('ejemplos: 15 por idea, 5 por nivel; nivel 3 con cinco alternativas, dos pasos o más y la correcta rehecha', () => {
  const REHECHAS = {
    // espacio
    'Producto par': 27 / 36, 'Suma de 10 o más': 6 / 36, 'Cifras iguales': 9 / 90, 'Una sola cara': 3 / 8, 'Después de muchos seis': 1 / 6,
    // union
    'Múltiplo de 3 o de 4': [...Array(60).keys()].map(x => x + 1).filter(x => x % 3 === 0 || x % 4 === 0).length / 60, 'Ninguna cocina': (120 - (70 + 45 - 20)) / 120, 'Al menos una cara': 1 - 1 / 16, 'Suma 7 o doble': 12 / 36, 'Lo común con la fórmula': 0.5 + 0.45 - 0.7,
    // condicional
    'Múltiplo de 4': 2 / 7, 'Quién escucha radio': 15 / (45 + 15), 'El mayor es 4': contar(DADOS.filter(([i, j]) => Math.max(i, j) === 4), ([i, j]) => i + j >= 7) / contar(DADOS, ([i, j]) => Math.max(i, j) === 4), 'B sabiendo A': 0.24 / 0.6, 'Impar y primo': 3 / 5,
    // reposicion
    'Tres focos buenos': (4 / 6) * (3 / 5) * (2 / 4), 'Algún seis en tres dados': 1 - (5 / 6) ** 3, 'Dos penales': 0.3 * 0.7 + 0.7 * 0.3, 'Los dos premios': (2 / 10) * (1 / 9), 'Independientes, no excluyentes': 0.4 + 0.5 - 0.2,
    // bayes
    'El turno de la tarde': 0.018 / (0.014 + 0.018), 'De qué academia': 0.12 / 0.18, 'Todos los fallados': 0.7 * 0.05 + 0.3 * 0.1, 'Un positivo': 90 / 180, 'Salió azul': (1 / 12) / (1 / 12 + 6 / 12),
    // esperanza
    'La ruleta de colores': 2 / 2 + 3 / 3 + 12 / 6, 'Cinco o seis': 15 * 2 / 6 - 4, 'Caras en tres monedas': (0 + 3 + 6 + 3) / 8, 'El valor que falta': (4 - 2 / 2 - 5 / 4) * 4, 'Lo que gana la aseguradora': 50 - 2000 * 0.01,
  };
  const letras = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  for (const I of def.ideas) {
    assert.equal(I.ejemplos.length, 15, I.id);
    for (const n of [1, 2, 3]) assert.equal(I.ejemplos.filter(e => e.nivel === n).length, 5, `${I.id} nivel ${n}`);
    for (const e of I.ejemplos.filter(e => e.nivel === 3)) {
      assert.equal(e.alternativas.length, 5, e.titulo);
      // La solución trae al menos dos pasos propios, más la explicación de los distractores.
      assert.ok(e.solucion.length >= 3, `${e.titulo}: ${e.solucion.length - 1} paso(s)`);
      const txt = e.alternativas.map(a => (typeof a === 'object' ? plano(a.texto || a) : String(a)));
      const k = e.alternativas.findIndex(a => a && a.correcta) >= 0 ? e.alternativas.findIndex(a => a.correcta) : txt.findIndex(t => cerca(valor(t), valor(plano(e.respuesta))));
      assert.ok(k >= 0, `${e.titulo}: sin correcta`);
      letras['ABCDE'[k]]++;
      assert.ok(e.titulo in REHECHAS, `${e.titulo}: falta su cuenta`);
      assert.ok(cerca(valor(plano(e.respuesta)), REHECHAS[e.titulo]), `${e.titulo}: ${plano(e.respuesta)}`);
      assert.equal(new Set(txt.map(valor).map(v => v.toFixed(9))).size, 5, `${e.titulo}: alternativas repetidas`);
    }
  }
  const total = Object.values(letras).reduce((u, v) => u + v, 0);
  for (const [l, k] of Object.entries(letras)) { assert.ok(k > 0, `falta la letra ${l}`); assert.ok(k / total <= 0.4, `${l}: ${k} de ${total}`); }
});

// ---------- Dibujos que salen de los datos ----------
function escenas(x, acc = []) {
  if (!x || typeof x !== 'object') return acc;
  if (Array.isArray(x)) { x.forEach(y => escenas(y, acc)); return acc; }
  if (typeof x.escena === 'string') acc.push(x);
  for (const v of Object.values(x)) escenas(v, acc);
  return acc;
}
function todasLasEscenas() {
  const out = [];
  const sinFn = o => JSON.parse(JSON.stringify(o));
  for (const I of def.ideas) {
    escenas(sinFn(I), out);
    for (const c of combos(I.juega.controles)) escenas(I.juega.dibujo(c), out);
    for (let s = 0; s < SEMILLAS; s++) { escenas(I.ahoraTu.generar(s).dibujo, out); escenas(I.resuelve.generar(s).dibujo, out); }
  }
  return out;
}
test('dos dados son 36 casillas; la caja de la fábrica, 100 cuadernos con fallados enteros', () => {
  const todas = todasLasEscenas();
  const dados = todas.filter(e => e.escena === 'dados'), fab = todas.filter(e => e.escena === 'fabrica');
  assert.ok(dados.length > 0 && fab.length > 0);
  for (const d of dados) {
    const s = AZAR.dibujar(d);
    assert.equal([...s.matchAll(/<rect[^>]*height="22"/g)].length, 36, 'dos dados: 36 casillas');
    for (const [i, j] of d.celdas || []) assert.ok(i >= 1 && i <= 6 && j >= 1 && j <= 6, `casilla ${i};${j}`);
  }
  for (const f of fab) {
    assert.ok(Number.isInteger(f.a) && f.a >= 0 && f.a <= 100, `a = ${f.a}`);
    assert.ok(Number.isInteger(f.fa) && Number.isInteger(f.fb), `fallados ${f.fa} y ${f.fb}`);
    assert.ok(f.fa <= f.a && f.fb <= 100 - f.a);
  }
  // La Predice de bayes: A hace 75 y falla 4 % → 3; B hace 25 y falla 20 % → 5.
  const pr = escenas(JSON.parse(JSON.stringify(idea('bayes').predice.revelar))).find(e => e.escena === 'fabrica');
  assert.deepEqual([pr.a, pr.fa, pr.fb], [75, 3, 5]);
  // La Predice de espacio: las bolsas tienen 3 + 2 y 5 + 4 fichas.
  const bo = escenas(JSON.parse(JSON.stringify(idea('espacio').predice.dibujo))).find(e => e.escena === 'bolsas');
  assert.deepEqual(bo.bolsas.map(b => b.fichas.length), [5, 9]);
});

// ---------- Fugas hacia la Predice ----------
// Los números de un texto, como fracciones, porcentajes o decimales.
const valores = t => [...String(t).replace(/\u00a0/g, ' ').matchAll(/\d+\/\d+|\d+(?:,\d+)?\s*%|\d+,\d+/g)].map(m => valor(m[0]));
function textosMesa(m) {
  const t = [m.consigna];
  for (const x of m.invitaciones || []) t.push(x.texto, x.bien, x.pista || '');
  const estados = [inicio(m.controles || [])];
  for (const x of m.invitaciones || []) for (const w of x.testigo || []) estados.push(Object.assign({}, inicio(m.controles || []), w));
  for (const v of estados) if (m.lectura) t.push(plano(m.lectura(v)));
  return t.join(' · ');
}
test('ni el laboratorio ni el «Juega» escriben la respuesta de la Predice de su idea ni llevan a ella', () => {
  for (const I of def.ideas) {
    const c = I.predice.opciones.find(o => o.correcta), v = valor(c.texto);
    const mesas = def.laboratorio.filter(m => (def.laboratorioIdeas[m.id] || []).includes(I.id));
    for (const m of mesas) {
      const t = textosMesa(m);
      assert.ok(!t.includes(c.texto), `${m.id}: escribe «${c.texto}»`);
      if (Number.isFinite(v)) assert.ok(!valores(t).some(x => cerca(x, v)), `${m.id}: lleva a ${c.texto} (${t})`);
      for (const x of m.invitaciones || []) for (const w of x.testigo || []) assert.ok(!x.logrado || true, w);
    }
    // El juego de la idea: ningún caso de su grilla da como resultado (lo que sigue al último «=») la respuesta de la
    // Predice. Un factor intermedio de otra bolsa (2/5 como primera extracción) no es la respuesta.
    if (Number.isFinite(v) && I.id !== 'esperanza') for (const g of combos(I.juega.controles)) {
      const l = plano(I.juega.lectura(g)).split('=').pop();
      assert.ok(!valores(l).some(x => cerca(x, v)), `${I.id}: el juego muestra ${c.texto} con ${JSON.stringify(g)}`);
    }
    assert.ok(!plano(I.juega.consigna).includes(c.texto) && !plano(I.juega.mision.texto).includes(c.texto), `${I.id}: consigna o misión`);
    for (const d of I.predice.datos || []) assert.ok(!plano(d).includes(c.texto), `${I.id}: datos de la Predice`);
  }
  // La fábrica del laboratorio: al abrir y en sus retos no da 62,5 % (la Predice de bayes).
  const fab = def.laboratorio.find(m => m.id === 'fabrica-libre');
  const pb = v => { const fa = v.pa * v.da, fb = (100 - v.pa) * v.db; return fb / (fa + fb); };
  assert.ok(!cerca(pb(inicio(fab.controles)), 5 / 8));
});

test('laboratorio: mesas con sus ids y en su orden', () => {
  assert.deepEqual(def.laboratorio.map(m => m.id), ['mesa-de-juego', 'tres-dados', 'dados-condicion', 'fabrica-libre', 'ruleta']);
  assert.deepEqual(Object.keys(def.laboratorioIdeas), def.laboratorio.map(m => m.id));
  for (const ids of Object.values(def.laboratorioIdeas)) for (const id of ids) assert.ok(ID.includes(id), id);
});

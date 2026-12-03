// Pruebas propias de «Sucesiones y series numéricas» (además del validador común de contenido/teoria/teoria.test.js).
// Etapa 10 (1 dic): las seis ideas pasan por el contrato, con la propuesta docs/etapa10/propuesta-aritmetica.md como guion.
//   - seis ideas en el orden de la propuesta (cinco conservan su id; `sumas-notables` es nueva);
//   - un color fijo por magnitud (propuesta §7): cada ficha de color dice su magnitud (m) y lleva el color de def.colores;
//     nada en verde; letras de alternativa en negrita y sin color;
//   - cada misión se cumple con un solo caso de la grilla y no al abrir (fuerza bruta);
//   - Predice: la correcta, rehecha aquí paso a paso (sumando término a término), y el valor de cada distractor;
//   - «Ahora tú» en 400 semillas por idea: cuatro opciones distintas, con datos; la correcta se rehace desde el texto de
//     la pregunta con cuentas aparte (se recorre la sucesión término a término, sin fórmulas ni el código de la unidad), y
//     es la única que cumple;
//   - toda igualdad entre números escrita es cierta (validador con calidad 2 simulada, 400 semillas);
//   - 15 ejemplos por idea que suben de nivel, con datos; los de nivel 3, con cinco alternativas y una sola que cuadra,
//     rehecha aquí; la letra correcta repartida (6 de cada una);
//   - notación: × y nunca «·».
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const E = require('../../../nucleo/ecuacion.js');
const Teoria = require('../../../nucleo/teoria.js');
const def = require('./sucesiones-y-series.js');
for (const r of def.requiere) require(path.join(__dirname, '..', '..', '..', r));
const ID = ['progresion-aritmetica', 'suma-rectangulo', 'sumas-notables', 'diferencias', 'progresion-geometrica', 'suma-infinita'];
const SEMILLAS = 400;
const idea = id => def.ideas.find(i => i.id === id);
const plano = x => E.texto(x === undefined || x === null ? '' : Array.isArray(x) ? x : [x]);
const fichas = x => (x === null || x === undefined || typeof x !== 'object' ? [] : Array.isArray(x) ? x.flatMap(fichas)
  : typeof x.v === 'string' && /^c-/.test(x.v) ? [x] : Object.values(x).flatMap(fichas));
// Los números de un texto: «1 071» → 1071, «−6» → −6, «3,75» → 3.75.
const nums = t => [...String(t).replace(/(\d)[\s  ](?=\d{3}(?!\d))/g, '$1').replace(/−/g, '-').matchAll(/-?\d+(?:,\d+)?/g)].map(m => Number(m[0].replace(',', '.')));
const num = t => nums(t)[0];
const correcta = c => c.opciones.find(o => o.correcta);
const cerca = (a, b) => Math.abs(a - b) < 1e-6;

// ---------- Cuentas aparte (no usan la unidad): se recorre la sucesión término a término ----------
const terminosPA = (a, d, k) => { const t = [a]; while (t.length < k) t.push(t[t.length - 1] + d); return t; };
const sumar = xs => xs.reduce((u, v) => u + v, 0);
// Sigue una lista con segundas diferencias constantes, sumando aumentos.
function seguir2(t, k) {
  const xs = t.slice(); let dif = xs[xs.length - 1] - xs[xs.length - 2]; const dd = (xs[2] - xs[1]) - (xs[1] - xs[0]);
  while (xs.length < k) { dif += dd; xs.push(xs[xs.length - 1] + dif); }
  return xs;
}
const parcialGeo = (a, r, k = 4000) => { let s = 0, t = a; for (let i = 0; i < k; i++) { s += t; t *= r; } return s; };

test('seis ideas en el orden de la propuesta; tabla de letras y colores', () => {
  assert.deepEqual(def.ideas.map(i => i.id), ID);
  assert.deepEqual(def.colores, { termino: 'o', paso: 'i', lugar: 'h', suma: 'f' });
  for (const l of ['a', 'n', 'm', 'k', 'd', 'δ', 'r', 'S']) assert.ok(def.letras[l], l);
});

test('colores: cada ficha dice su magnitud y lleva su color; nada en verde; nunca «·»', () => {
  const mirar = (x, donde) => {
    for (const f of fichas(x)) {
      assert.ok(f.m && def.colores[f.m], `${donde}: ficha sin magnitud ${JSON.stringify(f)}`);
      assert.equal(f.v, `c-${def.colores[f.m]}`, `${donde}: ${f.m} con otro color`);
    }
  };
  const sinFunciones = o => JSON.parse(JSON.stringify(o));
  for (const I of def.ideas) {
    mirar(sinFunciones(I), I.id);
    for (let s = 0; s < 40; s++) { mirar(I.ahoraTu.generar(s), `${I.id} ahoraTu ${s}`); mirar(I.resuelve.generar(s), `${I.id} resuelve ${s}`); }
    const txt = JSON.stringify(sinFunciones(I));
    assert.ok(!/c-d\b|var\(--c-d\)/.test(txt), `${I.id}: verde`);
    assert.ok(!txt.replace(/   ·   /g, '').includes('·'), `${I.id}: «·»`);
  }
});

test('cada misión: no cumplida al abrir y una sola manera en la grilla', () => {
  for (const I of def.ideas) {
    const cs = I.juega.controles;
    const rango = c => (c.opciones ? c.opciones.map(o => o.valor) : Array.from({ length: Math.round((c.max - c.min) / c.paso) + 1 }, (_, i) => +(c.min + i * c.paso).toFixed(4)));
    const combos = cs.reduce((acc, c) => acc.flatMap(v => rango(c).map(x => Object.assign({}, v, { [c.id]: x }))), [{}]);
    const inicio = Object.fromEntries(cs.map(c => [c.id, c.inicio !== undefined ? c.inicio : c.opciones[0].valor]));
    assert.ok(!I.juega.mision.logrado(inicio), `${I.id}: cumplida al abrir`);
    const ok = combos.filter(v => I.juega.mision.logrado(v));
    assert.equal(ok.length, 1, `${I.id}: ${ok.length} maneras`);
    for (const v of combos) { const l = plano(I.juega.lectura(v)); assert.ok(!/NaN|undefined|object/.test(l), `${I.id}: ${l}`); }
  }
  // Rehechas: 2, 6, …, 30 en 8 filas; 5 + 15 = 20 en 6 filas; 55 cubitos con 5 pisos (30 con 4); 3, 4, 7, 12, 19, 28;
  // 2 × 3 × 3 × 3 = 54; con r = 1/3, faltan 0,0185 con 4 trozos y 0,0062 con 5.
  assert.equal(terminosPA(2, 4, 8)[7], 30);
  assert.equal(terminosPA(5, 2, 6)[5] + 5, 20);
  assert.equal(sumar([1, 4, 9, 16, 25]), 55); assert.equal(sumar([1, 4, 9, 16]), 30);
  assert.deepEqual(seguir2([3, 4, 7], 6), [3, 4, 7, 12, 19, 28]);
  assert.equal(2 * 3 * 3 * 3, 54);
  const falta = k => 1.5 - sumar(Array.from({ length: k }, (_, i) => (1 / 3) ** i));
  assert.ok(falta(4) > 0.01 && falta(5) < 0.01);
});

test('Predice: la correcta, rehecha aquí, y el valor de cada distractor', () => {
  const op = id => Object.fromEntries(idea(id).predice.opciones.map(o => [o.id, o.texto]));
  // Idea 1: de 12 en 3 hasta 57 hay 16 filas (15 aumentos; 57 ÷ 3 = 19; 57 − 12 + 1 = 46).
  const g1 = terminosPA(12, 3, 16); assert.equal(g1[15], 57); assert.equal(num(op('progresion-aritmetica').c), 16);
  assert.deepEqual(['aumentos', 'divide', 'uno'].map(k => num(op('progresion-aritmetica')[k])), [15, 19, 46]);
  // Idea 2: 3, 7, …, 39 son 10 filas y suman 210 (420 sin la mitad; 9 filas: 189; 10 × 39 = 390).
  const g2 = terminosPA(3, 4, 10); assert.equal(g2[9], 39); assert.equal(sumar(g2), 210); assert.equal(num(op('suma-rectangulo').c), 210);
  assert.deepEqual(['mitad', 'fila', 'ultimo'].map(k => num(op('suma-rectangulo')[k])), [420, 189, 390]);
  // Idea 3: 1 + 4 + … + 100 = 385 (2 × 55 = 110; 10³ = 1 000; 55² = 3 025).
  assert.equal(sumar(Array.from({ length: 10 }, (_, i) => (i + 1) ** 2)), 385); assert.equal(num(op('sumas-notables').c), 385);
  assert.deepEqual(['doble', 'cubo', 'cuadsuma'].map(k => num(op('sumas-notables')[k])), [110, 1000, 3025]);
  // Idea 4: 2, 5, 10, 17, 26 siguen hasta 101 el día 10 (26 + 5 × 9 = 71; 2 × 26 = 52; 2 + 9 × 3 = 29).
  assert.equal(seguir2([2, 5, 10, 17, 26], 10)[9], 101); assert.equal(num(op('diferencias').c), 101);
  assert.deepEqual(['lineal', 'doble', 'pa'].map(k => num(op('diferencias')[k])), [71, 52, 29]);
  // Idea 5: 1 + 3 + 9 + 27 + 81 = 121 (3⁵ − 1 = 242; 81; 3 × 5 = 15).
  assert.equal(sumar([1, 3, 9, 27, 81]), 121); assert.equal(num(op('progresion-geometrica').c), 121);
  assert.deepEqual(['sindiv', 'ultimo', 'mul'].map(k => num(op('progresion-geometrica')[k])), [242, 81, 15]);
  // Idea 6: las sumas parciales de 1 − 1 + 1 − … saltan entre 1 y 0.
  const ps = []; let s = 0; for (let i = 0; i < 8; i++) { s += i % 2 ? -1 : 1; ps.push(s); }
  assert.deepEqual(ps, [1, 0, 1, 0, 1, 0, 1, 0]); assert.match(op('suma-infinita').c, /ninguno/);
});

// La correcta de «Ahora tú», rehecha desde el texto de la pregunta, por cada idea. Devuelve el valor (número o texto).
const REHACER = {
  'progresion-aritmetica'(p) {
    let m;
    if ((m = p.match(/^En la progresión (.+), …, ¿cuál es el término de lugar (\d+)\?$/))) { const t = nums(m[1]); return terminosPA(t[0], t[1] - t[0], Number(m[2]))[Number(m[2]) - 1]; }
    if ((m = p.match(/^¿Cuántos términos tiene la progresión (.+)\?$/))) { const t = nums(m[1]), u = t[t.length - 1]; let x = t[0], c = 1; while (x < u) { x += t[1] - t[0]; c++; } assert.equal(x, u); return c; }
    if ((m = p.match(/a(\d+) = (-?\d+) y a(\d+) = (-?\d+)\. ¿Cuánto vale a(\d+)\?/))) {
      const [, i, X, j, Y, t] = m.map(Number), d = (Y - X) / (j - i); let x = X; for (let k = i; k < t; k++) x += d; return x;
    }
    if ((m = p.match(/pierde S\/ (\d+) el día 1, y cada día su resultado mejora S\/ (\d+)/))) { const P = Number(m[1]), q = Number(m[2]); let dia = 1, res = -P; while (res <= 0) { res += q; dia++; } return dia; }
    if ((m = p.match(/tres cifras tiene la progresión (.+), …\?/))) { const t = nums(m[1]); let c = 0; for (let x = t[0]; x <= 999; x += t[1] - t[0]) if (x >= 100) c++; return c; }
    throw new Error(`tipo no reconocido: ${p}`);
  },
  'suma-rectangulo'(p) {
    let m;
    if ((m = p.match(/^¿Cuánto suma (.+)\?$/))) { const t = nums(m[1]), d = t[1] - t[0], u = t[t.length - 1]; let s = 0; for (let x = t[0]; x <= u; x += d) s += x; return s; }
    if ((m = p.match(/suman los (\d+) primeros términos de (.+), …\?/))) { const t = nums(m[2]); return sumar(terminosPA(t[0], t[1] - t[0], Number(m[1]))); }
    if ((m = p.match(/^¿Cuánto es 1 \+ 2 \+ 3 \+ … \+ (\d+)\?$/))) { let s = 0; for (let x = 1; x <= Number(m[1]); x++) s += x; return s; }
    if ((m = p.match(/desde (\d+) hasta (\d+)\?/))) { let s = 0; for (let x = Number(m[1]); x <= Number(m[2]); x++) s += x; return s; }
    if (/Se reparten/.test(p)) { const [T, a, d] = nums(p); let s = 0, x = a, c = 0; while (s < T) { s += x; x += d; c++; } assert.equal(s, T); return c; }
    throw new Error(`tipo no reconocido: ${p}`);
  },
  'sumas-notables'(p) {
    let m;
    if ((m = p.match(/^¿Cuánto es 1 \+ 3 \+ 5 \+ … \+ (\d+)\?$/))) { let s = 0; for (let x = 1; x <= Number(m[1]); x += 2) s += x; return s; }
    if ((m = p.match(/al cuadrado \+ … \+ (\d+) al cuadrado/))) { let s = 0; for (let x = 1; x <= Number(m[1]); x++) s += x * x; return s; }
    if ((m = p.match(/al cubo \+ … \+ (\d+) al cubo/))) { let s = 0; for (let x = 1; x <= Number(m[1]); x++) s += x ** 3; return s; }
    if ((m = p.match(/elevado a (\d+) \((\d*)k(²?) \+ (\d*)k?\)/))) {
      const n = Number(m[1]), a = m[2] ? Number(m[2]) : 1, cuad = m[3] === '²', b = m[4] ? Number(m[4]) : 1, conK = /k\)$/.test(p.replace(/\?$/, ''));
      let s = 0; for (let k = 1; k <= n; k++) s += cuad ? a * k * k + b * k : a * k + (conK ? b * k : b); return s;
    }
    throw new Error(`tipo no reconocido: ${p}`);
  },
  diferencias(p) {
    let m;
    const lista = s => nums(s);
    if ((m = p.match(/^Las segundas diferencias de (.+) son siempre iguales\. ¿Qué término sigue\?$/))) { const t = lista(m[1]); return seguir2(t, t.length + 1)[t.length]; }
    if ((m = p.match(/^En la sucesión (.+), … las segundas diferencias .+ lugar (\d+)\?$/))) return seguir2(lista(m[1]), Number(m[2]))[Number(m[2]) - 1];
    if ((m = p.match(/^Las segundas diferencias de (.+), … .+ suman sus (\d+) primeros/))) return sumar(seguir2(lista(m[1]), Number(m[2])));
    if ((m = p.match(/^Las segundas diferencias de (.+), … .+ ocupa el término (-?[\d\s ]+)\?$/))) { const X = num(m[2]), xs = seguir2(lista(m[1]), 60); return xs.indexOf(X) + 1; }
    if ((m = p.match(/alcancía (.+), … monedas .+ junta ([\d\s ]+) monedas/))) { const T = num(m[2]), xs = seguir2(lista(m[1]), 60); let s = 0, c = 0; while (s < T) s += xs[c++]; assert.equal(s, T); return c; }
    throw new Error(`tipo no reconocido: ${p}`);
  },
  'progresion-geometrica'(p) {
    let m;
    if ((m = p.match(/^En la progresión (.+), …, ¿cuál es el término de lugar (\d+)\?$/))) { const t = nums(m[1]); let x = t[0]; for (let k = 1; k < Number(m[2]); k++) x *= t[1] / t[0]; return x; }
    if ((m = p.match(/a(\d+) = ([\d\s ]+) y a(\d+) = ([\d\s ]+)\. ¿Cuál es la razón\?/))) { const i = Number(m[1]), X = num(m[2]), j = Number(m[3]), Y = num(m[4]); for (let r = 2; r < 20; r++) { let x = X; for (let k = i; k < j; k++) x *= r; if (x === Y) return r; } return null; }
    if ((m = p.match(/suman los (\d+) primeros términos de (.+), …\?/))) { const t = nums(m[2]); let x = t[0], s = 0; for (let k = 0; k < Number(m[1]); k++) { s += x; x *= t[1] / t[0]; } return s; }
    if (/bacterias/.test(p)) { const [H, P, T] = nums(p); const min = /horas?\?/.test(p) ? T * 60 : T; let x = P; for (let t = H; t <= min; t += H) x *= 2; return x; }
    if (/niveles hacen falta/.test(p)) { const [, q, T] = nums(p); let s = 0, x = 1, c = 0; while (s <= T) { s += x; x *= q; c++; } return c; }
    throw new Error(`tipo no reconocido: ${p}`);
  },
  'suma-infinita'(p, c) {
    let m;
    if ((m = p.match(/se acerca la suma sin fin (.+) \+ …\?/))) { const t = nums(m[1]); return parcialGeo(t[0], t[1] / t[0]); }
    if (/¿Cuál de estas sumas sin fin/.test(p)) {
      const converge = txt => { if (/1\/2 \+ 1\/3/.test(txt)) return false; const t = nums(txt.replace(/ − /g, ' + −').replace(/−/g, '-')); const r = t[1] / t[0]; return Math.abs(r) < 1; };
      const ok = c.opciones.filter(o => converge(o.texto)); assert.equal(ok.length, 1, p); return ok[0].texto;
    }
    if ((m = p.match(/razón (\d+)\/(\d+) y se acerca a (\d+)\./))) { const r = m[1] / m[2], S = Number(m[3]); for (let a = 1; a <= S; a++) if (cerca(parcialGeo(a, r), S)) return a; return null; }
    if ((m = p.match(/^¿Qué fracción es 0,(\d+)…/))) { const per = m[1].slice(0, m[1].length / 3); const v = Number(`0.${per.repeat(8)}`); const ok = c.opciones.filter(o => /^\d+\/\d+$/.test(o.texto) && Math.abs(eval(o.texto) - v) < 1e-6); assert.equal(ok.length, 1, p); return ok[0].texto; } // eslint-disable-line no-eval
    if (/pelota/.test(p)) { const [H, qn, qd] = nums(p); let h = H, s = H; for (let i = 0; i < 4000; i++) { h *= qn / qd; s += 2 * h; } return Math.round(s * 1e6) / 1e6; }
    throw new Error(`tipo no reconocido: ${p}`);
  },
};

test('«Ahora tú» en 400 semillas: cuatro opciones, datos y una sola que cumple, rehecha aparte', () => {
  const preds = new Set(def.ideas.map(I => plano(I.predice.pregunta)));
  for (const I of def.ideas) for (let s = 0; s < SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s), p = plano(c.pregunta);
    assert.equal(c.opciones.length, 4, `${I.id} ${s}`);
    assert.equal(new Set(c.opciones.map(o => o.texto)).size, 4, `${I.id} ${s}: opciones repetidas`);
    assert.ok(c.datos && c.datos.length, `${I.id} ${s}: sin datos`);
    assert.ok(!preds.has(p), `${I.id} ${s}: repite una predicción`);
    assert.ok(!/NaN|undefined|object/.test(JSON.stringify(c)), `${I.id} ${s}`);
    const v = REHACER[I.id](p, c);
    const igual = o => (typeof v === 'number' ? !/[a-z]{4,}/i.test(o.texto.replace(/términos|personas|niveles|días|El día|El lugar|En|m$/g, '')) && cerca(num(o.texto), v) : o.texto === v);
    const ok = c.opciones.filter(igual);
    assert.equal(ok.length, 1, `${I.id} ${s}: ${p} → ${v} en ${c.opciones.map(o => o.texto).join(' / ')}`);
    assert.ok(ok[0].correcta, `${I.id} ${s}: ${p} → ${v}, marcada ${correcta(c).texto}`);
    for (const o of c.opciones) if (!o.correcta) assert.ok(o.error && o.siFuera, `${I.id} ${s}: distractor sin error o siFuera`);
  }
});

test('«Así se resuelve»: sin NaN, no repite la predicción ni los primeros casos de «Ahora tú»', () => {
  for (const I of def.ideas) {
    const ahora = new Set(Array.from({ length: 12 }, (_, s) => plano(I.ahoraTu.generar(s).pregunta)));
    for (let s = 0; s < 100; s++) {
      const c = I.resuelve.generar(s), txt = JSON.stringify(c);
      assert.ok(!/NaN|undefined|\[object/.test(txt), `${I.id} ${s}`);
      assert.notEqual(plano(c.enunciado), plano(I.predice.pregunta));
      if (s < 4) assert.ok(!ahora.has(plano(c.enunciado)), `${I.id} ${s}: repite «Ahora tú»`);
    }
  }
});

test('toda igualdad escrita es cierta y las reglas de calidad 2 pasan (400 semillas, marca simulada)', () => {
  const p = Teoria.problemas(Object.assign({}, def, { calidad: 2 }), { semillas: SEMILLAS });
  assert.deepEqual(p, []);
});

test('ejemplos: 15 por idea, 5 por nivel, con datos; nivel 3 con una sola alternativa que cuadra; letras repartidas', () => {
  // La respuesta de cada nivel 3, rehecha aquí recorriendo la sucesión (en el orden de la unidad).
  const pa = (a, d, k) => terminosPA(a, d, k)[k - 1];
  const N3 = {
    'progresion-aritmetica': [
      (() => { const d = (61 - 11) / 10; let x = 11; for (let k = 2; k < 30; k++) x += d; return x; })(),
      (() => { let dia = 1, r = -84; while (r <= 0) { r += 12; dia++; } return `El día ${dia}`; })(),
      (() => { let c = 0; for (let x = 3; x <= 999; x += 7) if (x >= 100) c++; return c; })(),
      `S/ ${13 + 7 * 2}`,
      (50 - 8) / 7],
    'suma-rectangulo': [
      (() => { let s = 0, x = 30, c = 0; while (s < 690) { s += x; x += 5; c++; } return c; })(),
      `S/ ${sumar(terminosPA(14 - 3 * 3, 3, 10))}`,
      (() => { let s = 0, x = 6, c = 0; while (s < 336) { s += x; x += 4; c++; } return c; })(),
      (() => { let s = 0; for (let x = 10; x <= 99; x++) if (x % 3 === 0) s += x; return s; })(),
      sumar(terminosPA(34 - 7 * 3, 3, 15))],
    'sumas-notables': [
      (() => { let s = 0; for (let k = 1; k <= 12; k++) s += k * k + 3 * k; return s; })(),
      (() => { let s = 0; for (let x = 1; x <= 99; x += 2) s += x; return s; })(),
      (() => { let s = 0; for (let x = 1; x <= 9; x++) s += x ** 3; return s; })(),
      (() => { let s = 0, n = 0; while (s < 225) { n++; s += 2 * n - 1; } return n; })(),
      (() => { let c = 0; for (let t = 1; t <= 7; t++) c += (8 - t) ** 2; return c; })()],
    diferencias: [
      (() => { const xs = seguir2([4, 6, 10, 16, 24], 20); let s = 0, c = 0; while (s < 200) s += xs[c++]; return c; })(),
      seguir2([5, 8, 13, 20, 29], 20)[19],
      sumar(seguir2([3, 5, 9, 15, 23], 10)),
      seguir2([2, 7, 14], 10)[9],
      seguir2([5, 6, 9, 14, 21], 40).indexOf(230) + 1],
    'progresion-geometrica': [
      (() => { let s = 0; for (let x = 1; x <= 256; x *= 2) s += x; return s; })(),
      (() => { let x = 3000; for (let t = 8; t <= 40; t += 8) x *= 2; return x; })(),
      (() => { for (let x = 1; x < 18; x++) if (x / 2 === 18 / x) return (x + 20) / 2; return null; })(),
      sumar([64, 32, 16, 8, 4, 2]),
      (() => { let s = 0, x = 1, c = 0; while (s <= 1000) { s += x; x *= 3; c++; } return c; })()],
    'suma-infinita': [
      (() => { let h = 9, s = 9; for (let i = 0; i < 4000; i++) { h *= 2 / 3; s += 2 * h; } return Math.round(s); })(),
      '8 − 4 + 2 − 1 + …',
      (() => { const r = 1 - 5 / 20; return 5 * r; })(),
      '5/11',
      (() => { let mejor = 0; for (let a = 1; a < 18; a++) { const r = 1 - a / 18; if (cerca(a * r, 4)) mejor = Math.max(mejor, a); } return mejor; })()],
  };
  assert.ok(pa(11, 5, 29) === 151 && N3['progresion-aritmetica'][0] === 151 && N3['suma-infinita'][4] === 12);
  const letras = {};
  for (const I of def.ideas) {
    assert.equal(I.ejemplos.length, 15, I.id);
    for (const n of [1, 2, 3]) assert.equal(I.ejemplos.filter(e => e.nivel === n).length, 5);
    I.ejemplos.filter(e => e.nivel === 3).forEach((e, i) => {
      assert.equal(e.alternativas.length, 5, `${I.id}: ${e.titulo}`);
      const esperado = N3[I.id][i];
      const ok = e.alternativas.map((a, j) => [j, a]).filter(([, a]) => (typeof esperado === 'number' ? !/[a-zñ]{3,}/i.test(String(a).replace(/^El día |^S\/ | m$/g, '')) && cerca(num(a), esperado) : a === esperado));
      assert.equal(ok.length, 1, `${I.id}: ${e.titulo} (${esperado})`);
      const L = 'ABCDE'[ok[0][0]];
      assert.ok(plano(e.respuesta).startsWith(L), `${I.id}: ${e.titulo}: la respuesta no dice ${L}`);
      letras[L] = (letras[L] || 0) + 1;
    });
    for (const e of I.ejemplos) assert.ok(e.datos && e.datos.length, `${I.id}: ${e.titulo} sin datos`);
  }
  assert.deepEqual(letras, { A: 6, B: 6, C: 6, D: 6, E: 6 });
});

test('lo previo no delata: Lee, consigna, misión y leyenda no traen el número de la Predice', () => {
  for (const I of def.ideas) {
    const c = correcta(I.predice), n = num(c.texto);
    const antes = JSON.stringify([I.lee, I.juega.consigna, I.juega.mision.texto, I.juega.mision.bien, I.juega.leyenda]);
    if (Number.isFinite(n) && n >= 10) assert.ok(!new RegExp(`(^|[^\\d])${n}([^\\d]|$)`).test(antes), `${I.id}: ${n} antes de predecir`);
  }
});

// ---------- Auditoría (1 dic, rutinas/auditoria/aritmetica.sucesiones-y-series.md): cada una falla con la versión anterior ----------
test('auditoría: las ecuaciones de «Lee» y «Mira» van en su línea, no dentro del texto', () => {
  for (const I of def.ideas) {
    const textos = [...I.lee.tarjetas.map(t => t.texto), ...I.mira.pasos.map(p => p.texto)];
    for (const t of textos) assert.ok(!/\d\s*[=÷]|[=÷]\s*\d|\d\s*×\s*\d/.test(plano(t)), `${I.id}: «${plano(t)}»`);
  }
});

test('auditoría: Σ sin «1k» ni «1 veces» (400 semillas de «Ahora tú» y «Así se resuelve»)', () => {
  const I = idea('sumas-notables');
  for (let s = 1; s <= SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s), r = I.resuelve.generar(s);
    const t = plano(c.pregunta) + JSON.stringify(c.opciones) + JSON.stringify(c.solucion || '') + JSON.stringify(r);
    assert.ok(!/(^|[^\d,])1k|(^|[^\d])1 veces/.test(t), `semilla ${s}: ${plano(c.pregunta)}`);
  }
});

test('auditoría: los datos no traen el paso hecho ni repiten el enunciado', () => {
  const r3 = idea('progresion-geometrica').ejemplos.find(e => /dos términos/.test(e.titulo));
  assert.ok(!r3.datos.some(d => /r\s*=\s*3/.test(plano(d))), 'la razón ya despejada en Datos');
  const I = idea('progresion-geometrica');
  for (let s = 1; s <= SEMILLAS; s++) {
    const c = I.ahoraTu.generar(s);
    for (const d of c.datos) assert.ok(!/^Se duplica/.test(plano(d)), `semilla ${s}: «${plano(d)}» repite el enunciado`);
  }
});

test('auditoría: cada alternativa de «Un reparto que se agota» sale de una cuenta exacta', () => {
  const e = idea('suma-rectangulo').ejemplos.find(x => x.titulo === 'Un reparto que se agota');
  const ult = n => 30 + (n - 1) * 5, suma = n => (30 + ult(n)) * n / 2;
  const esperadas = [11, 13, 690 / 30, 12, 690 / (30 + ult(12))];   // 605 y 780 no llegan a 690; 23 con S/ 30; sin el ÷ 2
  assert.equal(suma(11), 605); assert.equal(suma(13), 780); assert.equal(suma(12), 690);
  assert.deepEqual(e.alternativas.map(Number), esperadas);
});

test('auditoría: «Dos razones posibles» se resuelve sin ecuación de segundo grado (no está en Datos)', () => {
  const e = idea('suma-infinita').ejemplos.find(x => x.titulo === 'Dos razones posibles');
  assert.ok(!/r²/.test(JSON.stringify(e.solucion)), 'el resuelto usa r², que ni Datos ni la unidad dan');
  // Las dos que cumplen: a₁ con r = 4/a₁ y a₁ ÷ (1 − r) = 18.
  const cumplen = e.alternativas.map(Number).filter(a => cerca(a / (1 - 4 / a), 18));
  assert.deepEqual(cumplen.sort((x, y) => x - y), [6, 12]);
});

test('auditoría: «En el mundo» con los hechos verificados (Kepler y Hales, Knuth, HDR10, Koch)', () => {
  const m = id => idea(id).mundo, txt = id => JSON.stringify(m(id));
  assert.match(m('sumas-notables').fuente, /math\/9811071/);
  assert.match(m('sumas-notables').fuente, /Flyspeck/);
  assert.match(m('suma-rectangulo').fuente, /pp\. 138–141/);
  assert.match(m('progresion-geometrica').fuente, /Consumer Technology Association/);
  assert.match(plano(m('progresion-geometrica').pregunta.texto), /cabe en esos 10 bits/);
  // El artículo de 1904 trae la curva sobre un segmento; el copo cerrado no aparece en él.
  assert.ok(!/Koch dibujó una figura así: a cada lado de un triángulo/.test(txt('suma-infinita')));
  assert.match(m('suma-infinita').fuente, /segmento/);
});

// ---------- Lector en frío, ronda 1 (1 dic, rutinas/frio/aritmetica.sucesiones-y-series.md) ----------
test('lector: «Bacterias en dos horas» usa el término 7 y la fórmula de Datos (6 factores, del 1 al 7)', () => {
  const e = idea('progresion-geometrica').ejemplos.find(x => x.titulo === 'Bacterias en dos horas');
  const ec = e.solucion.map(p => p.ecuacion).filter(Boolean).flat();
  const termino = ec.find(x => typeof x === 'object' && x.sub), pot = ec.find(x => typeof x === 'object' && x.sup);
  assert.equal(Number(termino.sub[1]) - 1, Number(pot.sup[1]), 'el exponente es el lugar menos 1, como en aₙ = a₁rⁿ⁻¹');
  let x = 100; for (let t = 20; t <= 120; t += 20) x *= 2;
  assert.ok(plano(e.respuesta).includes(String(x).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')));
});
test('lector: cada trampa vale lo que dice su explicación (razón de un medio, tres términos)', () => {
  const m = idea('progresion-geometrica').ejemplos.find(x => x.titulo === 'Una razón de un medio');
  assert.equal(num(m.alternativas[1]), 64 * (1 / 64 - 1), 'B no divide entre r − 1: −63');
  const t = idea('diferencias').ejemplos.find(x => x.titulo === 'Con tres términos');
  assert.equal(num(t.alternativas[3]), 2 + 10 * 5 + 2 * 10 * 9 / 2);
  assert.match(plano(t.enunciado), /segundas diferencias son siempre iguales/);
});
test('lector: los datos no resuelven el ejercicio ni el título responde la pregunta', () => {
  const m7 = idea('progresion-aritmetica').ejemplos.find(x => x.titulo === 'Múltiplos de 7 en un tramo');
  assert.ok(!/105|294/.test(JSON.stringify(m7.datos)));
  const I5 = idea('progresion-geometrica');
  for (let s = 0; s < 50; s++) for (const d of I5.resuelve.generar(s).datos) assert.ok(!/^\d+ × \d+ × \d+ = \d+$/.test(plano(d)), plano(d));
  const M = idea('suma-rectangulo').mundo;
  assert.ok(!/cuatro/.test(M.hecho)); assert.equal(M.pregunta.opciones.length, 4);
  const f = idea('diferencias').ejemplos.find(x => x.titulo === 'Después del 21').figura;
  assert.ok(!JSON.stringify(f).includes('crece'), 'la figura no trae la fila «crece»');
});
test('lector: la lectura del juego 1 no usa dos «4» distintos', () => {
  const t = plano(idea('progresion-aritmetica').juega.lectura({ a: 4, d: 2, n: 5 }));
  assert.match(t, /\(5 − 1\)/);
});

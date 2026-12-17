// Pruebas de nucleo/notables3d.js (Mesa 2.0, «Arma y desarma» de productos notables): lo que miden los bloques es la
// identidad. Cálculo aparte: evaluar() del motor de cuadrado-crece con los dos lados escritos como texto, y la cuenta
// directa en JavaScript.
const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('./notables3d.js');
const M = require('../plantillas/cuadrado-crece/motor.js');

const PARES = [];
for (let a = 2; a <= N.A_MAX; a++) for (let b = 1; b <= N.B_MAX; b++) PARES.push([a, b]);
const LADOS = {
  suma2: ['(a + b)^2', 'a^2 + 2*a*b + b^2'],
  resta2: ['(a - b)^2', 'a^2 - 2*a*b + b^2'],
  sxd: ['(a + b)*(a - b)', 'a^2 - b^2'],
  cubo: ['(a + b)^3', 'a^3 + 3*a^2*b + 3*a*b^2 + b^3'],
  difcubos: ['a^3 - b^3', '(a - b)*(a^2 + a*b + b^2)'],
};

test('cinco casos, cada uno con su identidad', () => {
  assert.deepEqual(N.CASOS, ['suma2', 'resta2', 'sxd', 'cubo', 'difcubos']);
  for (const id of N.CASOS) {
    const c = N.caso(id);
    assert.match(c.identidad, /=/);
    assert.ok(c.dim === 2 || c.dim === 3);
    assert.ok(M.identidad(...LADOS[id]).identidad, `${id}: la identidad de prueba es identidad`);
  }
  assert.throws(() => N.caso('otro'));
});

test('los casos con resta piden a > b: si no, b baja a a − 1', () => {
  assert.deepEqual(N.ajustar('resta2', 3, 4), { a: 3, b: 2, ajustado: true });
  assert.deepEqual(N.ajustar('sxd', 4, 4), { a: 4, b: 3, ajustado: true });
  assert.deepEqual(N.ajustar('suma2', 3, 4), { a: 3, b: 4, ajustado: false });
  assert.deepEqual(N.ajustar('difcubos', 5, 2), { a: 5, b: 2, ajustado: false });
  assert.throws(() => N.ajustar('suma2', 0, 1));
});

test('lo que miden los bloques es la identidad, en toda la mesa (cálculo aparte con evaluar)', () => {
  for (const id of N.CASOS) for (const [a0, b0] of PARES) {
    const { a, b } = N.ajustar(id, a0, b0), m = N.medir(id, a0, b0), v = N.valores(id, a0, b0);
    const [iz, de] = LADOS[id], ei = M.evaluar(iz, { a, b }).valor, ed = M.evaluar(de, { a, b }).valor;
    const donde = `${id} a = ${a}, b = ${b}`;
    assert.equal(m.izq, ei, `${donde}: lado izquierdo medido`);
    assert.equal(m.der, ed, `${donde}: lado derecho medido`);
    assert.equal(m.izq, m.der, donde);
    assert.equal(v.izq, ei, `${donde}: valores()`);
    assert.equal(v.der, ed, `${donde}: valores()`);
  }
});

test('cada término es la suma de sus bloques (cuenta directa)', () => {
  for (const [a0, b0] of PARES) {
    let a = a0, b = b0;
    assert.deepEqual(N.medir('suma2', a, b).terminos, { a2: a * a, ab2: 2 * a * b, b2: b * b });
    assert.deepEqual(N.medir('cubo', a, b).terminos, { a3: a ** 3, a2b3: 3 * a * a * b, ab23: 3 * a * b * b, b3: b ** 3 });
    ({ a, b } = N.ajustar('resta2', a0, b0));
    assert.deepEqual(N.medir('resta2', a, b).terminos, { a2: a * a, ab2: 2 * a * b, b2: b * b });
    assert.deepEqual(N.medir('sxd', a, b).terminos, { a2: a * a, b2: b * b });
    assert.deepEqual(N.medir('difcubos', a, b).terminos, { resta: a - b, a2: a * a, ab: a * b, b2: b * b });
  }
});

test('las piezas no cambian de tamaño en la animación; solo se mueven', () => {
  for (const id of N.CASOS) {
    const vols = t => N.escena(id, 5, 2, t).bloques.map(q => `${q.id}:${q.volumen}`).join(' ');
    const v0 = vols(0);
    for (const t of [0.1, 0.3, 0.5, 0.7, 0.95, 1]) assert.equal(vols(t), v0, `${id} t = ${t}`);
  }
});

test('armado al empezar y desarmado al final, quieto en los extremos', () => {
  for (const id of N.CASOS) {
    const pos = t => JSON.stringify(N.escena(id, 4, 2, t).bloques.map(q => [q.cx, q.cy, q.cz, q.rx, q.ry, q.rz, q.escala]));
    assert.equal(pos(0), pos(0.05), `${id}: quieto al empezar`);
    assert.equal(pos(1), pos(0.95), `${id}: quieto al final`);
    assert.notEqual(pos(0), pos(1), `${id}: algo se mueve`);
  }
  // (a + b)² y (a + b)³: al final, las piezas separadas no se tocan.
  for (const id of ['suma2', 'cubo']) {
    const bs = N.escena(id, 4, 2, 1).bloques;
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const p = N.esquinas(bs[i]), q = N.esquinas(bs[j]);
      const lejos = [0, 1, 2].some(k => Math.min(...p.map(x => x[k])) >= Math.max(...q.map(x => x[k])) + 0.5 || Math.min(...q.map(x => x[k])) >= Math.max(...p.map(x => x[k])) + 0.5);
      assert.ok(lejos, `${id}: ${bs[i].id} y ${bs[j].id} se tocan`);
    }
  }
});

test('(a − b)²: la esquina b² aparece después de quitar la primera tira', () => {
  const e = t => Object.fromEntries(N.escena('resta2', 5, 2, t).bloques.map(q => [q.id, q]));
  assert.equal(e(0).esq.escala, 0);
  assert.ok(e(0.3).tira1.cy < e(0).tira1.cy, 'la tira 1 se va hacia atrás');
  assert.equal(e(0.3).esq.escala, 0);
  assert.equal(e(1).esq.escala, 1);
  assert.ok(e(1).tira2.cx > e(0).tira2.cx, 'la tira 2 se va a la derecha');
  assert.equal(e(1).esq.cx, e(1).tira2.cx, 'la esquina se va con la tira 2');
});

test('a³ − b³: al final, tres losas del mismo alto a − b, con bases a², ab y b²', () => {
  for (const [a, b] of [[4, 1], [5, 2], [6, 4]]) {
    const bs = N.escena('difcubos', a, b, 1).bloques.filter(q => /^losa/.test(q.id));
    for (const q of bs) {
      const es = N.esquinas(q), alto = Math.max(...es.map(x => x[2])) - Math.min(...es.map(x => x[2]));
      assert.ok(Math.abs(alto - (a - b)) < 1e-9, `${q.id}: alto ${alto}`);
      assert.ok(Math.min(...es.map(x => x[2])) > -1e-9, `${q.id}: en el piso`);
    }
  }
});

test('la caja de la animación contiene a los bloques en todo momento y el alcance encuadra la mesa', () => {
  for (const id of N.CASOS) for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    const e = N.escena(id, 6, 3, t);
    for (const q of e.bloques) for (const p of N.esquinas(q)) for (let k = 0; k < 3; k++) {
      assert.ok(p[k] >= e.caja.lo[k] - 0.6 && p[k] <= e.caja.hi[k] + 0.6, `${id} t = ${t}: ${q.id} sale de la caja`);
    }
    assert.ok(N.alcance(id) >= 8 && N.alcance(id) <= 18, id);
  }
});

test('los rótulos: texto, color de la unidad y posición finita', () => {
  for (const id of N.CASOS) for (const t of [0, 0.5, 1]) for (const r of N.escena(id, 4, 1, t).rotulos) {
    assert.ok(r.texto && r.id);
    assert.ok([null, 'c-o', 'c-i', 'c-f'].includes(r.color), `${id}: ${r.color}`);
    assert.ok(r.pos.every(Number.isFinite));
  }
});

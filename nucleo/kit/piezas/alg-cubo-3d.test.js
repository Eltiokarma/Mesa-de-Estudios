// Pruebas de la pieza «alg-cubo-3d»: el respaldo plano y el alt muestran las ocho piezas que calcula
// plantillas/cuadrado-crece/motor.js (piezasCubo); abrir separa sin cambiar volúmenes; girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./alg-cubo-3d.js');
const M = require('../../../plantillas/cuadrado-crece/motor.js');

const C = { a: 2, b: 1, abrir: 0 };

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['alg-cubo-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('ocho piezas: 1, 3, 3, 1, y suman (a + b)³', () => {
  for (const [a, b] of [[2, 1], [3, 2], [1, 4], [2, 2]]) {
    const c = P.cuenta({ a, b });
    assert.deepEqual(['a3', 'a2b', 'ab2', 'b3'].map(k => c.tipos[k].n), [1, 3, 3, 1]);
    assert.equal(c.tipos.a2b.volumen, a * a * b);
    assert.equal(c.tipos.ab2.volumen, a * b * b);
    assert.equal(c.suma, (a + b) ** 3);                   // cálculo aparte: el cubo entero
    assert.equal(c.suma, M.piezasCubo({ a, b }).volumen);
  }
});

test('el alt nombra las piezas con sus volúmenes y la suma', () => {
  const t = P.alt(C);
  assert.match(t, /arista 2 \+ 1 = 3/);
  assert.match(t, /a³ = 8, tres a²b de 4, tres ab² de 2 y b³ = 1; suman 27/);
  assert.match(P.alt(Object.assign({}, C, { solo: 'ab2' })), /solo las 3 piezas ab²/);
});

test('el respaldo es un SVG con ocho piezas y de una a tres caras visibles cada una', () => {
  const s = P.dibujar(C), pl = P.plano(C);
  assert.match(s, /^<svg/);
  assert.equal(pl.piezas.length, 8);
  for (const p of pl.piezas) assert.ok(p.caras.length >= 1 && p.caras.length <= 3);
  assert.match(s, /var\(--c-d\)/);                         // a²b en su color
  assert.match(s, /var\(--c-f\)/);                         // ab² en el suyo
});

test('con un tipo solo a la vista, las demás piezas quedan tenues', () => {
  const pl = P.plano(Object.assign({}, C, { solo: 'a2b' }));
  assert.equal(pl.piezas.filter(p => !p.tenue).length, 3);
  assert.ok(pl.piezas.filter(p => !p.tenue).every(p => p.tipo === 'a2b'));
});

test('abrir separa las piezas, pero no cambia sus volúmenes', () => {
  const cerrado = M.piezasCubo({ a: 3, b: 2, hueco: 1.4, f: 0 }), abierto = M.piezasCubo({ a: 3, b: 2, hueco: 1.4, f: 1 });
  assert.deepEqual(cerrado.piezas.map(p => p.volumen), abierto.piezas.map(p => p.volumen));
  assert.notDeepEqual(cerrado.piezas.map(p => p.x), abierto.piezas.map(p => p.x));
});

test('girar conserva el largo (la vista no cambia la figura)', () => {
  const v = [0.7, -0.2, 1.1], g = P.girar(v, 40, -25);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const otra = P.cuenta(Object.assign({}, C, { vista: { giro: 120, inclinacion: -40 } }));
  assert.equal(otra.suma, 27);
});

test('una unidad puede dar su paleta: Productos notables pinta a²b violeta y ab² en tinta, sin verde', () => {
  const s = P.dibujar(Object.assign({}, C, { colores: { a3: 'c-o', a2b: 'c-f', ab2: 'ink', b3: 'c-i' } }));
  assert.ok(!/var\(--c-[hd]\)/.test(s), 'sin carmín ni verde');
  assert.match(s, /var\(--c-f\)/);
  assert.match(s, /var\(--ink\)/);
});

// Mesa 2.0 (17 dic): con datos.caso, los bloques de nucleo/notables3d.js.
const N = require('../../notables3d.js');
test('con caso: un polígono por cara visible de cada bloque a la vista, en los colores de la unidad', () => {
  for (const caso of N.CASOS) for (const t of [0, 0.5, 1]) {
    const d = { caso, a: 4, b: 2, t }, s = P.dibujar(d), pl = P.planoCaso(d);
    const vistos = N.escena(caso, 4, 2, t).bloques.filter(q => q.escala > 0);
    assert.equal(pl.piezas.length, vistos.length, `${caso} t = ${t}`);
    for (const p of pl.piezas) assert.ok(p.caras.length >= 1 && p.caras.length <= 3, `${caso} ${p.id}: ${p.caras.length} caras`);
    assert.equal((s.match(/<polygon/g) || []).length, pl.piezas.reduce((x, p) => x + p.caras.length, 0));
    assert.ok(!/var\(--c-[hd]\)/.test(s), `${caso}: sin carmín ni verde`);
  }
});

test('con caso: el alt dice los términos con los números del motor', () => {
  assert.match(P.alt({ caso: 'suma2', a: 4, b: 2, t: 0 }), /a² = 16, dos ab de 8 y b² = 4; suman 36\. Armado\./);
  assert.match(P.alt({ caso: 'resta2', a: 5, b: 2, t: 1 }), /a² = 25 .* dos tiras ab de 10 .* b² = 4: queda 9\. Desarmado\./);
  assert.match(P.alt({ caso: 'sxd', a: 5, b: 2, t: 0.5 }), /tablero de 7 por 3 = 21/);
  assert.match(P.alt({ caso: 'cubo', a: 2, b: 1, t: 0 }), /a³ = 8, tres a²b de 4, tres ab² de 2 y b³ = 1; suman 27/);
  assert.match(P.alt({ caso: 'difcubos', a: 5, b: 2, t: 1 }), /alto a − b = 3, con bases a² = 25, ab = 10 y b² = 4: 117/);
  // b ≥ a en un caso con resta: el motor baja b y el alt lo dice.
  assert.match(P.alt({ caso: 'resta2', a: 3, b: 4, t: 0 }), /a = 3 y b = 2/);
});

test('con caso: la forma no cambia con t (la animación mueve sin rearmar); girar no cambia los bloques', () => {
  const S = P.spec;
  assert.equal(S.forma({ caso: 'cubo', a: 3, b: 2, t: 0 }), S.forma({ caso: 'cubo', a: 3, b: 2, t: 0.7 }));
  assert.notEqual(S.forma({ caso: 'cubo', a: 3, b: 2, t: 0 }), S.forma({ caso: 'cubo', a: 3, b: 1, t: 0 }));
  assert.equal(S.forma({ a: 3, b: 2, abrir: 0 }), null);               // la mesa de siempre se rearma como antes
  const d = { caso: 'difcubos', a: 5, b: 2, t: 1 }, g = { ...d, vista: { giro: 120, inclinacion: 10 } };
  const area = pl => pl.piezas.map(p => p.id).sort().join(' ');
  assert.equal(area(P.planoCaso(g)), area(P.planoCaso(d)));
  assert.ok(S.distancia({ caso: 'difcubos' }) > S.distancia({ caso: 'suma2' }));
});

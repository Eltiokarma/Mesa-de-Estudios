// Pruebas de la pieza «geo-espacio-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/solidos3d.js
// (sombra y altura de la varilla; PH y el pie del diedro); girar la vista no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./geo-espacio-3d.js');

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['geo-espacio-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('varilla a 60°: la sombra es la mitad del largo, también en el alt', () => {
  const d = { modo: 'varilla', a: 60, L: 2 };
  assert.ok(Math.abs(P.figura(d).g.sombra - 1) < 1e-12);
  assert.match(P.alt(d), /sombra AH mide 1 y su altura BH, 1,73/);
  const s = P.dibujar(d);
  assert.match(s, /^<svg/);
  assert.ok(!/NaN|undefined/.test(s));
  assert.equal((s.match(/<polyline /g) || []).length, 1);                // el arco del ángulo α
});

test('la varilla y el diedro no usan verde ni violeta: la sombra, su pie y la otra cara van en tinta, como en la teoría', () => {
  for (const d of [{ modo: 'varilla', a: 30, L: 2 }, { modo: 'diedro', phi: 60, p: 2 }, { modo: 'diedro', phi: 120, p: 2 }]) {
    const F = P.figura(d);
    assert.ok(![...F.segs, ...F.caras, ...F.puntos, ...F.arcos, ...F.rotulos].some(x => x.color === 'c-d' || x.color === 'c-f'), JSON.stringify(d));
    assert.doesNotMatch(P.dibujar(d), /--c-[df]/);
  }
  const F = P.figura({ modo: 'varilla', a: 30, L: 2 });
  assert.equal(F.segs.find(s => s.a === F.g.H).color, 'tinta');
});

test('varilla parada: sin sombra ni arco, y el alt lo dice', () => {
  const d = { modo: 'varilla', a: 90, L: 2.5 };
  assert.equal(P.figura(d).segs.length, 1);
  assert.doesNotMatch(P.dibujar(d), /<polyline /);
  assert.match(P.alt(d), /solo un punto/);
});

test('diedro: PH = p · sen φ y, si es obtuso, H cae fuera de la cara', () => {
  const agudo = { modo: 'diedro', phi: 30, p: 2 }, obtuso = { modo: 'diedro', phi: 150, p: 2 };
  assert.match(P.alt(agudo), /a 1 del plano del piso.*sobre la cara/);
  assert.match(P.alt(obtuso), /a 1 del plano del piso.*fuera de la cara/);
  assert.equal(P.figura(obtuso).caras.length, 3);                       // la prolongación del piso, discontinua
  assert.match(P.dibujar(obtuso), /stroke-dasharray="5 4"/);
});

test('girar la vista no cambia lo que dice la figura', () => {
  const a = { modo: 'diedro', phi: 75, p: 1.5 }, b = Object.assign({ vista: { giro: -60, inclinacion: 40 } }, a);
  assert.equal(P.alt(a), P.alt(b));
  assert.notEqual(P.dibujar(a), P.dibujar(b));
});

// El aula (mesa «Rectas y planos en el aula»): siete situaciones; los rótulos llevan el número del motor.
const S = require('../../solidos3d.js');
test('aula: cada situación dibuja sin NaN, el alt y los rótulos dicen lo que calcula el motor', () => {
  for (const sit of S.AULA) for (const [a, b, c] of [[6, 4, 3], [3, 4, 5], [8, 3, 2]]) {
    const d = { modo: 'aula', sit, a, b, c }, s = P.dibujar(d), F = P.figura(d);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${sit} ${a} ${b} ${c}`);
    assert.ok(P.alt(d).length > 40);
    assert.equal(F.rotulos.filter(r => r.vertice).length, 8);
    assert.ok(F.segs.length >= 2 && F.aristas.length === 12);
    // Sin verde ni violeta en el aula (como la teoría de la unidad).
    assert.ok(![...F.segs, ...F.caras, ...F.arcos, ...F.rotulos].some(x => x.color === 'c-d' || x.color === 'c-f'), sit);
  }
  const x = P.figura({ modo: 'aula', sit: 'cruzadas', a: 4, b: 4, c: 3 });
  assert.ok(x.rotulos.some(r => r.texto === 'φ = 45°') && x.rotulos.some(r => r.texto === 'AE = 3 m'));
  assert.ok(P.figura({ modo: 'aula', sit: 'proyeccion', a: 3, b: 4, c: 5 }).rotulos.some(r => r.texto === 'θ = 45°'));
  assert.ok(P.figura({ modo: 'aula', sit: 'tres', a: 6, b: 4, c: 3 }).rotulos.some(r => r.texto === 'EB ≈ 6,71 m'));
  assert.match(P.alt({ modo: 'aula', sit: 'diedro', a: 6, b: 3, c: 3 }), /mide 45°/);
});

test('aula: la escala del dibujo no cambia los ángulos (la más larga ocupa 3,2)', () => {
  const F = P.figura({ modo: 'aula', sit: 'secantes', a: 8, b: 3, c: 2 });
  assert.ok(Math.abs(F.V.B[0] - 3.2) < 1e-12 && Math.abs(F.V.E[1] - 0.8) < 1e-12);
});

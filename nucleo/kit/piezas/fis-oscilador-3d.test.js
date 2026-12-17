// Pruebas de la pieza «fis-oscilador-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/osciladores3d.js;
// girar no cambia la escena; la forma solo cambia con el caso (la animación mueve sin rearmar).
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-oscilador-3d.js');
const O = require('../../osciladores3d.js');

const base = { caso: 'acostado', lugar: 'lima', m: 0.5, k: 50, L: 1, A: 8, t: 0 };
const con = o => O.escena(Object.assign({}, base, o));

test('se registra en el kit con su parte viva y la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['fis-oscilador-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.ok(P.SPEC.ambiente);
  assert.equal(typeof P.SPEC.mover, 'function');
});

test('el respaldo dibuja cada caso con el período del motor, en violeta', () => {
  for (const c of O.CASOS) {
    const d = con({ caso: c.id }), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    if (c.id !== 'sombra') assert.ok(s.includes(`T = ${Kit.formatear(d.T, c.id === 'pendulo' ? 3 : 2)} s`), c.id);
  }
  assert.match(P.dibujar(con({ caso: 'colgado' })), /δ = 9,8 cm/);       // 0,5 · 9,782 / 50 = 9,78 cm
  assert.match(P.dibujar(con({ caso: 'acostado' })), /fill="var\(--c-f/);
});

test('el alt cuenta lo que calcula el motor', () => {
  assert.match(P.alt(con({})), /T = 0,63 s/);
  assert.match(P.alt(con({ caso: 'pendulo', lugar: 'luna' })), /Luna: T = 4,967 s; al lado, en Lima: T = 2,009 s/);
  assert.match(P.alt(con({ caso: 'serie', k: 100, m: 1 })), /50 N\/m/);
  assert.match(P.alt(con({ caso: 'colgado', lugar: 'luna', m: 1 })), /se estira 3,2 cm/);
});

test('el respaldo sigue al motor: la pesa se corre x · escala y el péndulo se abre θ', () => {
  const d0 = con({}), T = d0.T, d1 = con({ t: T / 2 });
  const b0 = P.plano(d0).cosas.find(q => q.t === 'riel'), b1 = P.plano(d1).cosas.find(q => q.t === 'riel');
  assert.ok(Math.abs((b0.xb - b1.xb) - 2 * 0.08 * P.ESC.acostado * 52) < 1e-6);
  const p = P.plano(con({ caso: 'pendulo' })).cosas.find(q => q.t === 'pend');
  const ang = Math.atan2(p.bx - p.px, p.by - p.py) * 180 / Math.PI;
  assert.ok(Math.abs(ang - 8) < 1e-6);
});

test('girar no cambia la escena: la forma depende solo del caso, no del tiempo ni de la vista', () => {
  const a = con({ t: 0 }), b = con({ t: 1.3, m: 2 });
  assert.equal(P.forma(a), P.forma(b));
  assert.equal(P.forma(Object.assign({}, a, { vista: { giro: 80, inclinacion: 40 } })), P.forma(a));
  assert.notEqual(P.forma(con({ caso: 'serie' })), P.forma(a));
  assert.equal(P.dibujar(Object.assign({}, a, { vista: { giro: 80, inclinacion: 40 } })), P.dibujar(a));
});

// Pruebas de la pieza «rm-reloj-3d»: el respaldo plano (lo que se ve sin WebGL 2, en las miniaturas y en Node) y el alt
// muestran lo que calcula el motor de relojes (agujas); el sector abre el ángulo menor; la vista no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./rm-reloj-3d.js');
const Motor = require('../../../plantillas/relojes-calendarios/motor.js');

const datos = (t, vista) => {
  const a = Motor.agujas(t), r = Motor.reloj12(t);
  return { horario: a.horario, minutero: a.minutero, menor: a.menor, hora: `${r.h}:${String(r.m).padStart(2, '0')}`, rotAngulo: `θ = ${a.menor}°`, vista };
};
// Ángulo (grados del reloj) de la recta del centro (160, 130) a un punto del SVG.
const rumbo = (x, y) => ((Math.atan2(x - 160, 130 - y) * 180 / Math.PI) + 360) % 360;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['rm-reloj-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('2:30: el alt dice lo del motor (horario 75°, minutero 180°, menor 105°) y el sector abre 105°', () => {
  const d = datos(150);
  assert.match(P.alt(d), /2:30/);
  assert.match(P.alt(d), /horario apunta a 75°/);
  assert.match(P.alt(d), /minutero a 180°/);
  assert.match(P.alt(d), /mide 105°/);
  assert.deepEqual(P.sector(d), { desde: 75, abre: 105 });
});

test('el respaldo dibuja las agujas hacia los grados del motor y el arco del ángulo menor', () => {
  for (const t of [0, 150, 180, 610, 263, 719]) {
    const d = datos(t), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.match(s, /data-prueba="si"/);
    assert.doesNotMatch(s, /NaN|undefined/);
    const lineas = [...s.matchAll(/<line x1="160" y1="130" x2="([\d.-]+)" y2="([\d.-]+)" stroke="var\(--c-(i|o)/g)];
    assert.equal(lineas.length, 2, `${t}: dos agujas`);
    for (const [, x, y, c] of lineas) {
      const esperado = c === 'i' ? d.horario : d.minutero, g = rumbo(+x, +y);
      assert.ok(Math.min(Math.abs(g - esperado), 360 - Math.abs(g - esperado)) < 0.5, `${t}: aguja ${c} a ${g}°, el motor dice ${esperado}°`);
    }
    if (d.menor > 0.01) assert.match(s, /<path d="M160 130/); else assert.doesNotMatch(s, /<path /);
    assert.equal(P.sector(d).abre, d.menor);
  }
});

test('10:10: el sector va del minutero al horario por el lado corto (115°)', () => {
  const d = datos(610);
  assert.deepEqual(P.sector(d), { desde: 305, abre: 115 });
  assert.match(P.dibujar(d), /θ = 115°/);
});

test('girar no cambia la figura: la vista solo cambia el encuadre, no las agujas ni el ángulo', () => {
  const a = datos(150), b = datos(150, { giro: 70, inclinacion: -30 });
  assert.equal(P.dibujar(a), P.dibujar(b));
  assert.equal(P.alt(a), P.alt(b));
});

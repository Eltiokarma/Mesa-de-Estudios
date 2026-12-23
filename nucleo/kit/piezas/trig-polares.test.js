// Pruebas de la pieza «trig-polares»: el objeto cae en el punto que marca el plano, los rótulos de «En el mundo» caben y
// no se pisan, la distancia del robot sale de su cuarto, y el dibujo es puro, sin NaN ni verde de marca.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
require('./trig-plano.js');
const P = require('./trig-polares.js');

const V = k => ({ ventana: { x: [-k, k], y: [-k, k] } });
const PLANOS = [
  Object.assign(V(2.4), { objeto: { tipo: 'grua', t: 120, r: 1.5 }, alt: 'grúa' }), Object.assign(V(3.4), { objeto: { tipo: 'dron', x: 2, y: -3 }, alt: 'dron' }),
  Object.assign(V(3.4), { objeto: { tipo: 'foto', lados: [{ r: 1.5, t: 30, tenue: true }, { r: 3, t: 180 }] }, alt: 'foto' }),
  Object.assign(V(2.6), { objeto: { tipo: 'caracol', r: 1.2, t: 45, n: 5 }, alt: 'caracol' }), Object.assign(V(2.4), { objeto: { tipo: 'rueda', r: 2, t: 150 }, alt: 'rueda' }),
];
const MUNDO = [{ mundo: 'robot', ang: 60 }, { mundo: 'tono', ang: 45 }, { mundo: 'foto', giro: 12, escala: 1.25 }, { mundo: 'motor', paso: 1.8, n: 40 }, { mundo: 'helicoptero', ang: 50, radio: '0,6 m' }].map(d => Object.assign({ alt: d.mundo }, d));

test('puro, con texto alternativo, sin NaN ni verde de marca (c-d)', () => {
  for (const d of [...PLANOS, ...MUNDO]) {
    const s = P.dibujar(d, {});
    assert.equal(s, P.dibujar(d, {})); assert.match(s, /^<svg/); assert.ok(P.alt(d));
    assert.ok(!/NaN|undefined|Infinity/.test(s), d.alt); assert.ok(!/--c-d\b/.test(s), d.alt);
  }
});

test('el objeto se dibuja detrás del plano y no quita nada de él', () => {
  for (const d of PLANOS) {
    const sin = Object.assign({}, d); delete sin.objeto;
    const s = P.dibujar(d, {}); assert.match(s, /data-prueba/); assert.ok(s.length > P.dibujar(sin, {}).length + 100, d.alt);
    assert.ok(s.indexOf('data-prueba') < s.indexOf('<line'), `${d.alt}: detrás de los ejes`);
  }
});

test('las manijas usan la geometría del plano', () => {
  const d = PLANOS[0], p = P.enPx(d, 1, -2), q = P.delPx(d, p);
  assert.ok(Math.abs(q.x - 1) < 1e-9 && Math.abs(q.y + 2) < 1e-9);
});

test('«En el mundo»: los rótulos caben en la figura y no se pisan', () => {
  for (const d of MUNDO) {
    const c = P.cajas(d); assert.ok(c.length >= 2, d.alt);
    for (const a of c) assert.ok(a.x0 >= -1 && a.x1 <= 323, `${d.alt}: ${JSON.stringify(a)}`);
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) assert.ok(c[i].x1 <= c[j].x0 || c[j].x1 <= c[i].x0 || c[i].y1 <= c[j].y0 || c[j].y1 <= c[i].y0, `${d.alt}: ${JSON.stringify(c[i])} pisa ${JSON.stringify(c[j])}`);
  }
});

test('el robot mide lo que hay hasta la pared', () => {
  // A mano: la pared de arriba está a 2,1 m del láser, y a 60° el rayo recorre 2,1 ÷ sen 60° = 2,42 m.
  assert.equal(Kit.formatear(P.alcance(60), 2), '2,42');
  for (let a = 0; a < 360; a += 15) assert.ok(P.alcance(a) > 0.3 && P.alcance(a) < 6, `${a}`);
});

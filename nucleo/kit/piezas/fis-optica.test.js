// Pruebas de la pieza «fis-optica» (fisica.optica-geometrica, etapa 19): se registra en el kit; cada escena de muestra
// cabe en el lienzo con margen y ningún rótulo pisa a otro; la mesa tiene una sola escala (un rayo dibujado con un
// ángulo forma ese ángulo en la pantalla); el arco de un ángulo va del lado que le dan; la vela invertida queda bajo su
// base y la imagen va punteada; sin NaN ni colores fijos, alto fijo, pureza, texto alternativo y marca de dibujo de
// prueba. Las figuras de la unidad se prueban en contenido/teoria/fisica/optica-geometrica.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-optica.js');

const V = { x0: -10, x1: 10, y0: -7, y1: 7 };
const CASOS = [
  { vista: V, medios: [{ x0: -10, x1: 10, y0: -7, y1: 0, texto: 'agua' }], lineas: [{ puntos: [[0, 6], [0, -6]], punteada: true }, { puntos: [[-5, 5], [0, 0], [3, -5]], puntas: [0.25, 0.8] }],
    lasers: [{ x: -5, y: 5, ang: -45 }], arcos: [{ c: [0, 0], r: 30, de: 90, a: 135, color: 'o', texto: 'θ_{1}' }, { c: [0, 0], r: 30, de: 270, a: 301, color: 'i', texto: 'θ_{2}' }] },
  { vista: V, medios: [{ x0: -10, x1: 10, y0: -7, y1: 2, texto: 'agua' }], linternas: [{ x: -2, y: -3, ang: 60 }], lineas: [{ puntos: [[-2, -3], [1, 2]] }] },
  { vista: { x0: -24, x1: 16, y0: -10, y1: 13 }, espejos: [{ x: 0, y: 0, alto: 16, tipo: 'plano', mira: 'izq' }], velas: [{ x: -10, y: 0, alto: 5 }, { x: 10, y: 0, alto: 5, imagen: true }],
    cotas: [{ de: [-10, -3], a: [0, -3], texto: 'd_{o} = 10 cm', lado: -1 }] },
  { vista: { x0: -34, x1: 10, y0: -12, y1: 12 }, espejos: [{ x: 0, y: 0, alto: 18, tipo: 'concavo', mira: 'izq' }], velas: [{ x: -30, y: 0, alto: 4 }, { x: -15, y: 0, alto: -2, imagen: true }],
    lineas: [{ puntos: [[-34, 0], [10, 0]], grosor: 1 }], puntos: [{ x: -10, y: 0, color: 'i' }] },
  { vista: { x0: -30, x1: 40, y0: -12, y1: 12 }, lentes: [{ x: 0, y: 0, alto: 16, tipo: 'convergente', tapa: 'arriba' }], velas: [{ x: -20, y: 0, alto: 4 }] },
  { vista: V, lentes: [{ x: 0, y: 0, alto: 10, tipo: 'divergente' }], ojos: [{ x: 6, y: 0, ang: 180 }], personas: [{ x: -6, y: -6, alto: 10, mira: 'der' }] },
  { pasos: [{ vista: V, velas: [{ x: 0, y: 0, alto: 3 }] }, { vista: V, flechas: [{ de: [0, 0], ang: 0, largo: 4, color: 'f', texto: 'd_{i}' }] }] },
];

test('se registra en el kit', () => assert.equal(Kit.piezas['fis-optica'], P));

test('cada escena de muestra cabe con margen y ningún rótulo pisa a otro', () => {
  const { W, ALTO } = P.constantes;
  CASOS.forEach((d, k) => {
    const pasos = d.pasos ? d.pasos.map((_, j) => ({ paso: j })) : [{}];
    for (const e of pasos) {
      const { cajas, formas } = P.cajas(d, e);
      for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 0 && c.x1 <= W && c.y0 >= 0 && c.y1 <= ALTO, `caso ${k}: «${c.t || 'objeto'}» se sale ${JSON.stringify(c)}`);
      for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i], b = cajas[j];
        assert.ok(!(a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1), `caso ${k}: «${a.t}» pisa «${b.t}»`);
      }
    }
  });
});

test('una sola escala: un rayo de 37° con la vertical se ve con 37° en la pantalla', () => {
  for (const v of [V, { x0: -30, x1: 40, y0: -12, y1: 12 }]) {
    const g = P.geometria({ vista: v });
    assert.ok(Math.abs((g.X(1) - g.X(0)) - (g.Y(0) - g.Y(1))) < 1e-9);
    const x = 3, y = 4, a = Math.atan2(g.X(x) - g.X(0), g.Y(0) - g.Y(y)) * 180 / Math.PI;
    assert.ok(Math.abs(a - 36.87) < 0.01, `ángulo en pantalla ${a}`);
  }
});

test('el arco de un ángulo empieza y termina en los ángulos que le dan', () => {
  const d = { vista: V, arcos: [{ c: [0, 0], r: 30, de: 90, a: 143 }] }, s = P.dibujar(d), g = P.geometria(d);
  const m = s.match(/data-prueba="angulo" d="M([\d.-]+) ([\d.-]+)A[\d.]+ [\d.]+ 0 0 0 ([\d.-]+) ([\d.-]+)"/);
  assert.ok(m);
  const ang = (x, y) => Math.atan2(g.Y(0) - y, x - g.X(0)) * 180 / Math.PI;
  assert.ok(Math.abs(ang(+m[1], +m[2]) - 90) < 0.5 && Math.abs(ang(+m[3], +m[4]) - 143) < 0.5);
});

test('la vela invertida queda bajo su base; la imagen virtual va punteada y la real, con trazo continuo', () => {
  const d = { vista: V, velas: [{ x: 0, y: 0, alto: -4, imagen: true }] }, g = P.geometria(d), f = P.cajas(d).formas[0];
  assert.ok(f.y0 >= g.Y(0) - 1 && f.y1 > g.Y(0) + 3 * g.k);
  const s = P.dibujar(d);
  assert.match(s, /data-imagen="virtual"><rect [^>]*fill="none"[^>]*stroke-dasharray/);
  const r = P.dibujar({ vista: V, velas: [{ x: 0, y: 0, alto: -4, imagen: true, real: true }] });
  assert.match(r, /data-imagen="real"><rect [^>]*fill="none"/);
  assert.ok(!/stroke-dasharray/.test(r), 'la imagen real no va punteada');
});

test('sin NaN ni colores fijos, alto fijo, puro, con texto alternativo y marca de prueba', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { vista: V }]) {
    const s = P.dibujar(d, { paso: 1 });
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), JSON.stringify(d).slice(0, 50));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), 'solo tokens de color');
    for (const m of s.matchAll(/<text [^>]*font-size="([\d.]+)"/g)) assert.ok(+m[1] >= 12);
    assert.equal(s, P.dibujar(d, { paso: 1 }));
    assert.match(s, /data-prueba="fis-optica"/);
    altos.add(s.match(/viewBox="0 0 320 ([\d.]+)"/)[1]);
    assert.ok(P.alt(d).length > 15);
  }
  assert.equal(altos.size, 1);
});

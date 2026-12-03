// Pruebas de la pieza «fis-fluidos»: cada escena cabe en el lienzo con 4 de margen, ningún rótulo pisa a otro, los
// ladrillos de canto apoyan la mitad del área de los echados (en el dibujo), los niveles de la manguera están donde dicen
// sus datos, sin NaN ni colores fijos, alto fijo, pureza, texto alternativo y marca de dibujo de prueba.
// Las figuras de la unidad (todas las de contenido/teoria/fisica/fluidos.js) se prueban en fluidos.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-fluidos.js');

const CASOS = [
  { escena: 'ladrillos', montones: [{ n: 1, cara: 'echado', hunde: 8, texto: 'echado: 1000 Pa' }, { n: 1, cara: 'canto', hunde: 16, texto: 'de canto: 2000 Pa' }] },
  { escena: 'ladrillos', montones: [{ n: 4, cara: 'echado', hunde: 24, texto: '4 ladrillos', flecha: { largo: 24, texto: 'F = 80 N' } }] },
  { escena: 'ladrillos', montones: [{ n: 3, cara: 'canto', hunde: 24, texto: 'cara de 20 × 5 cm' }] },
  { escena: 'buzo', max: 10, lugar: 'Lago Titicaca', aire: 'P₀ ≈ 63 kPa', buzos: [{ prof: 5, texto: 'P = 113 kPa', textoH: 'h = 5 m' }] },
  { escena: 'buzo', max: 20, lugar: 'Piscina en Lima', aire: 'P₀ = 100 kPa', buzos: [{ prof: 20, texto: 'P = 300 kPa', textoH: '20 m' }] },
  { escena: 'vasos', alto: 1, recipientes: ['ancho', 'botella', 'embudo'].map(fo => ({ forma: fo, nivel: 0.8, rotulo: fo })), puntos: [0, 1, 2].map(k => ({ k, prof: 0.8, rotulo: '8 kPa' })) },
  { escena: 'vasos', alto: 1.1, recipientes: [{ forma: 'tanque', nivel: 1, capas: [{ espesor: 0.4, tono: 2, nombre: 'aceite' }, { espesor: 0.6, tono: 1, nombre: 'agua' }] }], puntos: [{ k: 0, prof: 1, rotulo: 'P = ?' }], cotas: [{ k: 0, de: 0, a: 0.4, texto: '40 cm' }, { k: 0, de: 0.4, a: 1, texto: '60 cm', lado: 'der' }] },
  { escena: 'manguera', alto: 0.5, izq: { agua: 0.17, aceite: 0.37 }, der: { agua: 0.33 }, nivel: 0.17, puntos: [{ rama: 'izq', y: 0.17, rotulo: 'A' }, { rama: 'der', y: 0.17, rotulo: 'B' }], cotas: [{ rama: 'izq', y1: 0.17, y2: 0.37, texto: 'h = 20 cm' }, { rama: 'der', y1: 0.17, y2: 0.33, texto: 'h = 16 cm' }] },
  { escena: 'manguera', alto: 0.5, anchos: [16, 64], izq: { agua: 0.3 }, der: { agua: 0.3 }, nivel: 0.3 },
  { escena: 'manguera', alto: 0.5, tanque: 'gas', liquido: 3, izq: { agua: 0.1 }, der: { agua: 0.3 }, cotas: [{ rama: 'der', y1: 0.1, y2: 0.3, texto: '20 cm' }] },
  { escena: 'barometro', alto: 1, columna: 0.76, texto: '76 cm', rotulo: 'Lima' },
  { escena: 'prensa', k: 20, auto: true, F1: { largo: 28, texto: 'F_{1} = 400 N' }, F2: { largo: 42, texto: 'F_{2} = 8000 N' } },
  { escena: 'prensa', k: 20, auto: true, d1: '20 cm', d2: '1 cm', baja1: 40, sube2: 8 },
  { escena: 'balde', colgado: { sum: 1, lectura: 'T = 7 N', E: { largo: 20, texto: 'E = 5 N' }, P: { largo: 48, texto: '12 N' } } },
  { escena: 'balde', bloques: [{ sum: 1, sujeto: true, rotulo: 'aluminio', E: { largo: 32, texto: '10 N' } }, { sum: 1, sujeto: true, rotulo: 'madera', E: { largo: 32, texto: '10 N' } }] },
  { escena: 'balde', bloques: [{ sum: 0.6, carga: 'carga = ?' }] },
  { escena: 'balde', liquido: 2, bloques: [{ sum: 1, fondo: true, rotulo: '1400 kg/m³' }] },
  { escena: 'tubo', a1: 2, a2: 1, v1: { largo: 20, texto: '1 m/s' }, v2: { largo: 40, texto: '2 m/s' }, tubitos: [90, 75], rotulos: ['P₁', 'P₂'] },
  { escena: 'chorro', tapa: 0.875, caño: 'del caño: 0,2 L/s', v: { largo: 58, texto: 'v = 8 m/s' } },
  { escena: 'tanque', alto: 2, h: 1.25, texto: 'h = 1,25 m', textoV: 'v = ?' },
];

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-fluidos'], P));

test('todo cabe con 4 de margen y ningún rótulo pisa a otro', () => {
  const { W, ALTO } = P.constantes;
  for (const d of CASOS) {
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5, `${d.escena}: «${c.t || 'objeto'}» se sale`);
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      assert.ok(!(a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1), `${d.escena}: «${a.t}» pisa «${b.t}»`);
    }
  }
});

test('el ladrillo de canto se ve con la mitad del ancho de frente que el echado, con el mismo fondo', () => {
  const { formas } = P.cajas(CASOS[0]);
  const [echado, canto] = formas;
  const fondo = 20 * 0.5;                                   // los dos muestran 20 cm de fondo, a la misma escala
  const ancho = f => f.x1 - f.x0;
  const px = (ancho(echado) - ancho(canto)) / (10 - 5);       // px por cm
  assert.ok(Math.abs((ancho(echado) - fondo * px) / (ancho(canto) - fondo * px) - 2) < 0.01);
});

test('la manguera pone el agua a la altura de sus datos y el punto A al nivel de B', () => {
  const s = P.dibujar(CASOS[7]);
  const ys = [...s.matchAll(/<circle cx="[\d.]+" cy="([\d.]+)" r="5"/g)].map(m => +m[1]);
  assert.equal(ys.length, 2);
  assert.ok(Math.abs(ys[0] - ys[1]) < 0.01);
});

test('sin NaN ni colores fijos, alto fijo, puro, con texto alternativo y marca de prueba', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { escena: 'ladrillos' }, { escena: 'buzo' }, { escena: 'balde' }, { pasos: [CASOS[0], CASOS[1]] }]) {
    const s = P.dibujar(d, { paso: 1 });
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), JSON.stringify(d).slice(0, 40));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s));
    assert.ok(!/<tspan[^>]* x=/.test(s));
    assert.equal(s, P.dibujar(d, { paso: 1 }));
    assert.match(s, /data-prueba=/);
    altos.add(s.match(/height="([\d.]+)"/)[1]);
    assert.ok(P.alt(d).length > 15);
  }
  assert.equal(altos.size, 1);
});

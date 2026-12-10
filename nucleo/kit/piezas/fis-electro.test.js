// Pruebas de la pieza «fis-electro»: cada escena cabe en el lienzo con 4 de margen, ningún rótulo pisa a otro, las
// esferas están en su centímetro de la regla, las flechas de una figura comparten escala (y cambian de sentido con el
// signo), la separación de las placas es proporcional a d, sin NaN ni colores fijos, alto fijo, pureza, texto alternativo
// y marca de dibujo de prueba. Las figuras de la unidad se prueban en contenido/teoria/fisica/electrostatica.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-electro.js');

const CASOS = [
  { escena: 'frotar', marcas: 3, chompa: 'chompa: +6 nC', globo: 'globo: −6 nC' },
  { escena: 'frotar', marcas: 8, chompa: 'chompa: +16 nC', globo: 'globo: −16 nC', papel: { texto: 'papelitos: 0 nC' } },
  { escena: 'frotar', marcas: 8, globo: 'globo: −16 nC', papel: { texto: 'papelitos: 0 nC', pegados: true } },
  { escena: 'papel', cerca: 'cerca', lejos: 'lejos', flechas: true, abajo: 'carga total del papel: 0 nC' },
  { escena: 'mesa', vista: [0, 12], esferas: [{ x: 3, signo: '+', abajo: '+4 nC' }, { x: 9, signo: '+', abajo: '+4 nC' }], flechas: [{ x: 3, valor: -40, texto: 'F = 40 μN', color: 'h' }, { x: 9, valor: 40, texto: 'F = 40 μN', color: 'h' }], escala: 0.4, cotas: [{ de: 3, a: 9, texto: 'r = 6 cm' }] },
  { escena: 'mesa', vista: [-1.5, 14.5], esferas: [{ x: 0, signo: '+', abajo: 'Q = +4 nC', r: 14 }, { x: 6, signo: '+', sonda: true, abajo: 'q = +2 nC' }], flechas: [{ x: 6, valor: 20, texto: 'F = 20 μN', color: 'h' }], escala: 1.2, cotas: [{ de: 0, a: 6, texto: 'r = 6 cm' }] },
  { escena: 'mesa', vista: [-13, 13], esferas: [{ x: 0, signo: '+', abajo: 'Q = +2 nC', r: 14 }, { x: -6, sonda: true }], flechas: [{ x: -6, valor: -5, texto: 'E', nivel: 1 }], escala: 4, arriba: [{ x: -6, texto: 'V = 300 V', color: 'f' }], cotas: [{ de: -6, a: 0, texto: 'r = 6 cm' }] },
  { escena: 'mesa', vista: [0, 12], esferas: [{ x: 0, signo: '+', abajo: '+2 nC' }, { x: 12, signo: '−', abajo: '−2 nC' }], puntos: [{ x: 6, nombre: 'P' }], flechas: [{ x: 6, valor: 5, texto: 'E_{1}', nivel: 1 }, { x: 6, valor: 5, texto: 'E_{2}', nivel: 2 }], escala: 6 },
  { escena: 'mesas', filas: [{ titulo: 'antes', vista: [0, 12], esferas: [{ x: 3, signo: '+', abajo: '+8 nC' }, { x: 9, abajo: '0 nC' }] }, { titulo: 'después de tocarse', vista: [0, 12], esferas: [{ x: 3, signo: '+', abajo: '+4 nC' }, { x: 9, signo: '+', abajo: '+4 nC' }] }] },
  { escena: 'placas', casos: [{ d: 2, dmax: 5, fuente: '20 V', izq: '+1 nC', der: '−1 nC', lineas: 5, cota: 'd = 2 mm', abajo: 'C = 50 pF' }] },
  { escena: 'placas', casos: [{ d: 1, dmax: 2, titulo: 'antes', arriba: 'ΔV = 20 V', fuente: null, izq: '+2 nC', der: '−2 nC', cota: '1 mm' }, { d: 2, dmax: 2, titulo: 'después', arriba: 'ΔV = ?', fuente: null, izq: '+2 nC', der: '−2 nC', cota: '2 mm' }] },
  { escena: 'placas', casos: [{ d: 4, dmax: 4, fuente: '200 V', lineas: 4, cota: 'd = 4 cm', particula: { en: 0.3, signo: '−', valor: -30, texto: 'F' }, iguales: [{ en: 0.5, texto: '100 V' }] }] },
  { escena: 'lata', texto: '100 μF · 25 V' },
];

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-electro'], P));

test('todo cabe con 4 de margen y ningún rótulo pisa a otro', () => {
  const { W, ALTO } = P.constantes;
  CASOS.forEach((d, k) => {
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) assert.ok(c.x0 >= 3.5 && c.x1 <= W - 3.5 && c.y0 >= 3.5 && c.y1 <= ALTO - 3.5, `caso ${k} ${d.escena}: «${c.t || 'objeto'}» se sale ${JSON.stringify(c)}`);
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      assert.ok(!(a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1), `caso ${k} ${d.escena}: «${a.t}» pisa «${b.t}»`);
    }
  });
});

test('cada esfera está en su centímetro de la regla', () => {
  const xs = d => [...P.dibujar(d).matchAll(/data-prueba="(?:esfera|sonda)" data-x="([\d.]+)"/g)].map(m => +m[1]);
  const marca = (d, cm) => +P.dibujar(d).match(new RegExp(`data-cm="${cm}" d="M([\\d.]+) `))[1];
  const d = { escena: 'mesa', vista: [0, 12], esferas: [{ x: 2 }, { x: 5 }, { x: 11 }] };
  const [a, b, c] = xs(d);
  assert.ok(Math.abs((c - a) - 3 * (b - a)) < 0.05, `${a} ${b} ${c}`);
  for (const [k, cm] of [[0, 2], [1, 5], [2, 11]]) assert.ok(Math.abs(xs(d)[k] - marca(d, cm)) < 0.05);
});

test('las flechas comparten escala y cambian de sentido con el signo', () => {
  const largos = d => [...P.dibujar(d).matchAll(/data-flecha="(-?[\d.]+)"/g)].map(m => +m[1]);
  const d = { escena: 'mesa', vista: [0, 12], esferas: [{ x: 6 }], flechas: [{ x: 6, valor: 10 }, { x: 6, valor: -40, nivel: 1 }, { x: 6, valor: 20, nivel: 2 }], escala: 1.5 };
  assert.deepEqual(largos(d), [15, -60, 30]);
  assert.deepEqual(largos(Object.assign({}, d, { flechas: [{ x: 6, valor: 4 }] })), [6], 'una flecha corta conserva su largo');
});

test('la separación de las placas es proporcional a d', () => {
  const sep = d => +P.dibujar({ escena: 'placas', casos: [{ d, dmax: 5 }] }).match(/data-sep="([\d.]+)"/)[1];
  const s = [1, 2, 3, 5].map(sep);
  assert.ok(Math.abs((s[1] - s[0]) - (s[2] - s[1])) < 0.05 && Math.abs((s[3] - s[2]) - 2 * (s[1] - s[0])) < 0.05, s.join(' '));
});

test('las marcas del globo y de la chompa son tantas como se piden, «−» en el globo y «+» en la chompa', () => {
  for (const k of [0, 3, 10]) {
    const s = P.dibujar({ escena: 'frotar', marcas: k });
    assert.equal((s.match(/data-signo="menos"/g) || []).length, k);
    assert.equal((s.match(/data-signo="mas"/g) || []).length, k);
  }
});

test('sin NaN ni colores fijos, alto fijo, puro, con texto alternativo y marca de prueba', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { escena: 'mesas' }, { escena: 'placas' }, { escena: 'frotar' }, { escena: 'papel' }, { pasos: [CASOS[0], CASOS[4]] }]) {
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

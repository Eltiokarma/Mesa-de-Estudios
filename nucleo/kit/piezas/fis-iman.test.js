// Pruebas de la pieza «fis-iman» (fisica.magnetismo, etapa 17): se registra en el kit; cada escena de muestra cabe en el
// lienzo con margen y ningún rótulo pisa a otro; la mesa tiene una sola escala (un centímetro mide lo mismo en x y en y);
// la punta marcada de la brújula apunta al ángulo que le dan; ⊙ lleva un punto y ⊗ una cruz; la zona de campo pone
// × si entra, puntos si sale y flechas si va en el plano, y deja libres sus huecos; sin NaN ni colores fijos, alto fijo,
// pureza, texto alternativo y marca de dibujo de prueba. Las figuras de la unidad se prueban en
// contenido/teoria/fisica/magnetismo.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-iman.js');

const V = { x0: -10, x1: 10, y0: -7, y1: 7 };
const CASOS = [
  { vista: V, imanes: [{ x: 0, y: 0, largo: 6, alto: 1.6, norte: 'der' }], brujulas: [{ x: 6, y: 3, ang: 30 }], textos: [{ x: 6, y: 4.6, t: 'B = 1,4 mT', color: 'i', peso: 600 }] },
  { vista: V, cables: [{ x: 0, y: 0, sale: true }], brujulas: [{ x: 4, y: 0, ang: 90 }], cotas: [{ de: [0, -1.2], a: [4, -1.2], texto: 'd = 4 cm', lado: -1 }],
    circulos: [{ c: [0, 0], r: 4, color: 'i', punteada: true, puntas: [{ ang: 135, giro: 1 }] }], textos: [{ x: -0.8, y: 0, t: 'I = 4 A', ancla: 'end' }] },
  { vista: V, bobinas: [{ x: 0, y: 1, largo: 12, alto: 2.4, vueltas: 20 }], pilas: [{ x: 0, y: -4 }], textos: [{ x: 0, y: 3.5, t: 'N = 200 vueltas' }] },
  { vista: V, zonas: [{ x0: -6, x1: 6, y0: -4, y1: 4, sentido: 'entra', paso: 3 }], puntos: [{ x: 0, y: 0, r: 8, signo: '+' }],
    flechas: [{ de: [0.7, 0], ang: 0, largo: 2.8, color: 'o', texto: 'v⃗' }, { de: [0, 0.7], ang: 90, largo: 2.8, color: 'h', texto: 'F⃗' }] },
  { vista: V, zonas: [{ x0: -6, x1: 6, y0: -4, y1: 4, sentido: 'derecha', paso: 3 }], lineas: [{ puntos: [[-8, 0], [0, 0], [3, 2]], puntas: [0.5] }] },
  { vista: V, zonas: [{ x0: -6, x1: 6, y0: -4, y1: 4, sentido: 'sale', paso: 3 }], rects: [{ x: 0, y: 5, w: 4, h: 1, relleno: 'card' }],
    contornos: [{ puntos: [[-4, -5], [4, -5], [4, -6], [-4, -6]], cerrar: true, punteada: true }] },
  { pasos: [{ vista: V, cables: [{ x: -2, y: 0, sale: true }, { x: 2, y: 0, sale: false }] }, { vista: V, imanes: [{ x: 0, y: 0, largo: 6, alto: 1.6, norte: 'izq' }] }] },
];

test('se registra en el kit', () => assert.equal(Kit.piezas['fis-iman'], P));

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

test('una sola escala: un centímetro mide lo mismo en x y en y, y la vista queda centrada', () => {
  for (const v of [V, { x0: -7.5, x1: 7.5, y0: -5.3, y1: 5.3 }, { x0: -8, x1: 8, y0: -3.5, y1: 6.5 }]) {
    const g = P.geometria({ vista: v });
    assert.ok(Math.abs((g.X(1) - g.X(0)) - (g.Y(0) - g.Y(1))) < 1e-9);
    assert.ok(Math.abs(g.Xi(g.X(3.3)) - 3.3) < 1e-9 && Math.abs(g.Yi(g.Y(-2.1)) + 2.1) < 1e-9);
    const { W, ALTO } = P.constantes, cx = g.X((v.x0 + v.x1) / 2), cy = g.Y((v.y0 + v.y1) / 2);
    assert.ok(Math.abs(cx - W / 2) < 1e-6 && Math.abs(cy - ALTO / 2) < 1e-6);
  }
});

test('la punta marcada (turquesa) de la brújula apunta al ángulo que le dan', () => {
  for (const ang of [0, 37, 90, 180, 233, 300]) {
    const d = { vista: V, brujulas: [{ x: 0, y: 0, ang }] }, s = P.dibujar(d), g = P.geometria(d);
    const m = s.match(/<path d="M([\d.-]+) ([\d.-]+)L[^"]*" fill="var\(--c-i\)"/);
    assert.ok(m, `ang ${ang}: sin punta turquesa`);
    const a = Math.atan2(g.Y(0) - +m[2], +m[1] - g.X(0)) * 180 / Math.PI;
    assert.ok(Math.abs(((a - ang) % 360 + 540) % 360 - 180) < 1, `ang ${ang}: la punta apunta a ${a.toFixed(1)}°`);
  }
});

test('un cable que sale lleva un punto; uno que entra, una cruz', () => {
  const sale = P.dibujar({ vista: V, cables: [{ x: 0, y: 0, sale: true }] }), entra = P.dibujar({ vista: V, cables: [{ x: 0, y: 0, sale: false }] });
  assert.match(sale, /data-sale="1"><circle [^>]*\/><circle [^>]*fill="currentColor"\/><\/g>/);
  assert.match(entra, /data-sale="0"><circle [^>]*\/><path d="M[^"]*M[^"]*"/);
});

test('la zona de campo: × si entra, puntos si sale, flechas si va en el plano; los huecos quedan libres', () => {
  const z = (sentido, huecos) => P.dibujar({ vista: V, zonas: [{ x0: -6, x1: 6, y0: -4, y1: 4, sentido, paso: 3, huecos }] });
  assert.equal((z('entra').match(/data-campo="entra"/g) || []).length, 8);
  assert.equal((z('sale').match(/data-campo="sale"/g) || []).length, 8);
  assert.equal((z('derecha').match(/data-campo="derecha"/g) || []).length, 8);
  assert.equal((z('entra', [[1.5, 2], [-4.5, -2]]).match(/data-campo="entra"/g) || []).length, 6);
});

test('sin NaN ni colores fijos, alto fijo, puro, con texto alternativo y marca de prueba', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { vista: V }]) {
    const s = P.dibujar(d, { paso: 1 });
    assert.ok(!/NaN|undefined|Infinity|_\{/.test(s), JSON.stringify(d).slice(0, 50));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), 'solo tokens de color');
    for (const m of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+m[1] >= 12);
    assert.equal(s, P.dibujar(d, { paso: 1 }));
    assert.match(s, /data-prueba="fis-iman"/);
    altos.add(s.match(/viewBox="0 0 320 ([\d.]+)"/)[1]);
    assert.ok(P.alt(d).length > 15);
  }
  assert.equal(altos.size, 1);
});

// Lector en frío de magnetismo (10 dic): la pila dice de qué lado está su «+». `mas: 'der'` la dibuja al revés: el
// borne (el rectángulo chico) y el «+» a la derecha.
test('fis-iman: la pila pone su «+» a la izquierda o, con mas: «der», a la derecha', () => {
  const svg = mas => P.dibujar({ vista: V, pilas: [{ x: 0, y: 0, mas }] });
  const izq = svg(undefined), der = svg('der');
  assert.match(der, /data-prueba="pila"[^>]*transform="[^"]*scale\(-1,\s*1\)/);
  assert.ok(!/data-prueba="pila"[^>]*transform/.test(izq));
});

// Lector en frío de magnetismo (10 dic): en un pedazo de 3 cm dibujado de cerca (el «Mira» del imán partido) «norte» y
// «sur» van dentro de su mitad, y los rótulos de dentro del imán no llevan halo (sobre el gris se leía como letra con borde).
test('fis-iman: los rótulos de un pedazo de imán van dentro de su mitad y sin halo', () => {
  const s = P.dibujar({ vista: { x0: -6, x1: 6, y0: -4.5, y1: 3.5 }, imanes: [{ x: 0, y: 0, largo: 3, alto: 1.6, norte: 'der' }] });
  const caja = /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/.exec(s).slice(1).map(Number);
  for (const t of ['norte', 'sur']) {
    const m = new RegExp(`<text[^>]*x="([\\d.]+)" y="([\\d.]+)"([^>]*)>${t}<`).exec(s);
    assert.ok(m, t);
    const x = +m[1], y = +m[2];
    assert.ok(x > caja[0] && x < caja[0] + caja[2] && y > caja[1] && y < caja[1] + caja[3], `${t} fuera del pedazo`);
    assert.ok(!/stroke=/.test(m[3]) && /stroke:none/.test(m[3]), `${t} con halo (kit.css lo pone si no se quita en línea)`);
  }
});

// Pruebas de la pieza «fis-mas»: cada escena cabe en el lienzo con 4 de margen, ningún rótulo pisa a otro, el
// carrito y la pesa están donde dicen sus datos, las flechas apuntan con su signo, el texto corre seguido (un solo
// <text> por rótulo, sin tspan con x propio), sin NaN ni colores fijos, alto fijo y pureza.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-mas.js');

const CASOS = [
  { escena: 'resorte', A: 0.1, carros: [{ x: 0.06, F: -3, textoF: 'F = −3 N' }], regla: [{ x: -0.1, t: '−10 cm' }, { x: 0, t: '0' }, { x: 0.1, t: '+10 cm' }], unidad: 'm' },
  { escena: 'resorte', A: 0.1, carros: [{ x: -0.1, F: 5, textoF: 'F = 5 N' }], regla: [{ x: -0.1, t: '−10 cm' }, { x: 0, t: '0' }, { x: 0.1, t: '+10 cm' }] },
  { escena: 'resorte', A: 0.2, carros: [{ x: 0.1, v: -1.7, a: -10, textoV: 'v', textoA: 'a = −10 m/s²', fantasmas: [0.2] }] },
  { escena: 'resorte', A: 0.2, carros: [{ x: 0.1, v: -1, etiqueta: 'A = 10 cm' }, { x: 0.2, v: 0, textoV: 'v = 0', etiqueta: 'A = 20 cm' }], crono: '0,63 s' },
  { escena: 'resorte', A: 0.2, carros: [{ x: 0.1 }], crono: 'm × 4: T ≈ 1,26 s', textos: [{ x: 8, y: 22, t: 'k = 50 N/m · m = 0,5 kg' }] },
  { escena: 'resorte', A: 0.2, carros: [{ x: 0.1, cotaX: 'x = 10 cm' }], barras: { EPE: 0.5, EC: 1.5, EM: 2, textoPE: 'E_{PE} = 0,5 J', textoC: 'E_{C} = 1,5 J' } },
  { escena: 'vertical', delta: 0.08, escala: 600, textoDelta: 'δ = 8 cm', pesa: '0,4 kg', textoNat: 'sin pesa', fuerzas: { arriba: 'k·δ', abajo: 'm·g' } },
  { escena: 'vertical', delta: 0.08, escala: 600, x: 0.04, A: 0.05, regla: true, pesa: '0,4 kg' },
  { escena: 'pendulo', pendulos: [{ L: 1, ang: 12, tam: 9, textoL: 'L = 1 m', arco: 12, textoAng: 'θ' }] },
  { escena: 'pendulo', pendulos: [{ L: 1, ang: 10, tam: 7, texto: '50 g' }, { L: 1, ang: 10, tam: 12, texto: '200 g' }] },
  { escena: 'pendulo', pendulos: [{ L: 0.25, ang: -8, tam: 8, textoL: 'L = 0,25 m' }, { L: 1, ang: 8, tam: 8, textoL: 'L = 1 m' }] },
  { escena: 'sombra', fase: Math.PI / 4, textoFase: 'ω·t + φ', pesa: true, flechas: { v: 40, a: 30, textoV: 'v', textoA: 'a' } },
  { escena: 'sombra', fase: 3 * Math.PI / 4, textoFase: '135°', textoA: 'A = 20 cm', sombraV: 30, textoSV: 'v' },
  { escena: 'sombra', fase: 3 * Math.PI / 2, textoFase: '270°', pesa: true },
  // Lector en frío (1 dic): la pesa liviana del Juega de la idea 3 (se leía «k · δ sa»), fantasmas con rótulo, el
  // resorte sin pesa y dos bolitas del mismo tamaño que se distinguen por el relleno.
  { escena: 'vertical', delta: 0.02, escala: 600, textoDelta: 'δ = 2 cm', pesa: '0,1 kg', textoNat: 'sin pesa', fuerzas: { arriba: 'k · δ', abajo: 'm · g' } },
  { escena: 'vertical', delta: 0.1, escala: 600, textoDelta: 'δ = 10 cm', pesa: '0,5 kg', textoNat: 'sin pesa', fuerzas: { arriba: 'k · δ', abajo: 'm · g' } },
  { escena: 'resorte', A: 0.2, carros: [{ x: 0.1, fantasmas: [{ x: 0.2, t: 'suelta aquí' }] }] },
  { escena: 'resorte', A: 0.2, carros: [{ x: 0.2, fantasmas: [{ x: 0, t: 'centro' }] }] },
  { escena: 'vertical', delta: 0, sinPesa: true },
  { escena: 'pendulo', pendulos: [{ L: 1, ang: 8, tam: 10, relleno: 0.3, texto: '50 g' }, { L: 1, ang: 8, tam: 10, relleno: 0.95, texto: '200 g' }] },
];

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-mas'], P));

test('todo cabe en el lienzo con 4 de margen', () => {
  for (const d of CASOS) {
    const { cajas, formas } = P.cajas(d);
    for (const c of [...cajas, ...formas]) {
      assert.ok(c.x0 >= 4 - 0.5 && c.x1 <= P.constantes.W - 4 + 0.5 && c.y0 >= 4 - 0.5 && c.y1 <= P.constantes.ALTO - 4 + 0.5,
        `${d.escena}: «${c.t || 'objeto'}» se sale (${c.x0.toFixed(1)}, ${c.y0.toFixed(1)}, ${c.x1.toFixed(1)}, ${c.y1.toFixed(1)})`);
    }
  }
});

test('ningún rótulo pisa a otro', () => {
  for (const d of CASOS) {
    const { cajas } = P.cajas(d);
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      const pisa = a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1;
      assert.ok(!pisa, `${d.escena}: «${a.t}» pisa «${b.t}»`);
    }
  }
});

test('el cronómetro no pisa su texto', () => {
  for (const crono of ['T = ?', '0,63 s', 'm × 4: T ≈ 1,26 s', '10 vaivenes en 6,3 s']) {
    const { cajas, formas } = P.cajas({ escena: 'resorte', A: 0.1, carros: [{ x: 0 }], crono });
    const t = cajas.find(c => c.t === crono), f = formas[formas.length - 1];
    assert.ok(t.x0 >= f.x1, crono);
  }
});

test('el carrito está donde dice x y la flecha apunta con su signo', () => {
  for (const x of [-0.1, -0.04, 0, 0.06, 0.1]) {
    const s = P.dibujar({ escena: 'resorte', A: 0.1, carros: [{ x, F: -50 * x }] });
    const cx = +s.match(/class="kit-carro" x="([\d.-]+)"/)[1] + P.constantes.CW / 2;
    assert.ok(Math.abs(cx - P.posX({ A: 0.1 }, x)) < 0.6, `x = ${x}`);
    if (x !== 0) {
      const m = s.match(/<line x1="([\d.-]+)" y1="[\d.-]+" x2="([\d.-]+)"[^>]*stroke="var\(--c-o\)" stroke-width="3"/);
      assert.equal(Math.sign(+m[2] - +m[1]), -Math.sign(x), 'la fuerza apunta al equilibrio');
    }
  }
});

test('la sombra está a la altura de la clavija', () => {
  for (const fa of [0, Math.PI / 6, Math.PI / 2, 4]) {
    const s = P.dibujar({ escena: 'sombra', fase: fa });
    const y = +s.match(/class="kit-sombra" cx="[\d.-]+" cy="([\d.-]+)"/)[1];
    assert.ok(Math.abs(y - (P.constantes.rueda.y - P.constantes.rueda.R * Math.sin(fa))) < 0.6);
  }
});

test('el texto corre seguido: un tspan solo para el subíndice, sin x propio', () => {
  for (const d of CASOS) {
    const s = P.dibujar(d);
    assert.ok(!/<tspan[^>]* x=/.test(s), d.escena);
  }
  assert.match(P.dibujar(CASOS.find(c => c.barras)), /E<tspan dy="4"[^>]*>PE<\/tspan>/);
});

test('sin NaN ni colores fijos, alto fijo, puro y con texto alternativo', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { escena: 'pendulo' }, { escena: 'vertical' }, { escena: 'sombra' }]) {
    const s = P.dibujar(d);
    assert.ok(!/NaN|undefined|Infinity/.test(s));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s.replace(/url\(#fis-mas-raya\)|id="fis-mas-raya"/g, '')));
    assert.equal(s, P.dibujar(d));
    assert.match(s, /data-prueba=/);
    altos.add(s.match(/height="([\d.]+)"/)[1]);
    assert.ok(P.alt(d).length > 15);
  }
  assert.equal(altos.size, 1);
});

test('lector en frío (1 dic): fantasma con rótulo, resorte sin pesa, relleno de la bolita y la gráfica x–t delegada en «ejes»', () => {
  const f = P.dibujar({ escena: 'resorte', A: 0.2, carros: [{ x: 0.1, fantasmas: [{ x: 0.2, t: 'suelta aquí' }] }] });
  assert.match(f, /suelta aquí/);
  assert.ok(!/pesa-colgada/.test(P.dibujar({ escena: 'vertical', delta: 0, sinPesa: true })), 'sin pesa no dibuja la pesa');
  const b = P.dibujar({ escena: 'pendulo', pendulos: [{ L: 1, ang: 8, tam: 10, relleno: 0.3 }, { L: 1, ang: 8, tam: 10, relleno: 0.95 }] });
  assert.match(b, /fill-opacity="0.3"/); assert.match(b, /fill-opacity="0.95"/);
  require('./ejes.js');
  const ejes = { x: { min: 0, max: 8, paso: 1, nombre: 't', unidad: 's' }, y: { min: -30, max: 30, paso: 10, nombre: 'x', unidad: 'cm' }, curvas: [{ puntos: [[0, 20], [4, 20]] }] };
  const g = P.dibujar({ pasos: [{ escena: 'sombra', fase: 1 }, { escena: 'grafica', ejes }] }, { paso: 1 });
  assert.equal(g, Kit.piezas.ejes.dibujar(ejes, {}));
  // La linterna ya no es una caja con embudo: tiene mango, cabeza y rayos de luz.
  assert.equal((P.dibujar({ escena: 'sombra', fase: 1 }).match(/data-prueba="linterna"[\s\S]*?<\/g>/)[0].match(/<line /g) || []).length, 4);
});

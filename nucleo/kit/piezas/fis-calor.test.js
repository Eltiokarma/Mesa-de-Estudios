// Pruebas de la pieza «fis-calor»: cada escena cabe en el lienzo con 4 de margen, ningún rótulo pisa a otro, la columna
// del termómetro está a la altura de su temperatura (y el lado Fahrenheit lee lo mismo), la junta de la lupa mide 6 px por
// milímetro, sin NaN ni colores fijos, alto fijo, pureza, texto alternativo y marca de dibujo de prueba.
// Las figuras de la unidad (todas las de contenido/teoria/fisica/temperatura-y-calor.js) se prueban en su propia prueba.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-calor.js');

const CASOS = [
  { escena: 'termometro', termos: [{ T: 50, leeC: '50 °C', leeF: '122 °F', abajo: '323 K' }] },
  { escena: 'termometro', termos: [{ T: 20, leeC: '20 °C', leeF: '68 °F', titulo: 'antes' }, { T: 30, leeC: '30 °C', leeF: '86 °F', titulo: 'después' }] },
  { escena: 'termometro', marcasF: true, termos: [{ T: 0, leeC: '0 °C', titulo: 'hielo' }, { T: 100, leeC: '100 °C', titulo: 'hierve' }] },
  { escena: 'riel', junta: 3, material: 'riel de acero', dT: 'ΔT = 25 °C', largo: 'ℓ₀ = 10 m' },
  { escena: 'riel', junta: 0, cerrada: true, material: 'riel de aluminio', dT: 'ΔT = 40 °C', largo: 'ℓ₀ = 10 m' },
  { escena: 'barras', barras: [{ largo: 0.6, titulo: 'un largo', crece: 12 }, { largo: 0.6, titulo: 'un área', crece: 24 }, { largo: 0.6, titulo: 'un volumen', crece: 36 }], nota: 'exagerado' },
  { escena: 'placa', agujero: '20 mm', placa: 'placa de acero', nota: 'se calienta toda por igual' },
  { escena: 'placa', caliente: true, agujero: 'crece', nota: 'punteada: antes de calentar' },
  { escena: 'olla', recipientes: [{ tipo: 'olla', lee: '45 °C', fuego: true, titulo: '200 g de agua', abajo: 'Q = 5000 cal' }] },
  { escena: 'olla', recipientes: [{ tipo: 'vaso', lee: '30 °C', titulo: 'agua', abajo: '200 g' }, { tipo: 'vaso', contenido: 'arena', lee: '?', titulo: 'arena', abajo: '200 g' }] },
  { escena: 'olla', recipientes: [{ tipo: 'termo', contenido: 'hielo-agua', hielo: 0.5, lee: 'T_{e} = ?', titulo: 'termo' }, { tipo: 'bloque', titulo: 'cobre', abajo: '500 g' }] },
  { escena: 'fase', hielo: 0.5, agua: 0.38, lee: '0 °C', puntos: [[0, -20], [1, 0], [9, 0], [16, 70]], qmax: 16, tmin: -20, tmax: 100, q: 5, T: 0 },
  { escena: 'termo', izq: { arriba: 'fierro', abajo: '200 g a 80 °C' }, der: { arriba: 'agua', abajo: '200 g a 20 °C' }, lee: 'T_{e} = ?', metal: 'izq' },
  { escena: 'pared', e: 0.6, dentro: '23 °C', fuera: '3 °C', P: 'P = 200 W', textoE: 'e = 60 cm', area: 'pared de adobe de 10 m²' },
  { escena: 'pared', e: 0.15, dentro: '13 °C', fuera: '3 °C', P: 'P = 400 W', textoE: 'e = 15 cm' },
  { escena: 'tacto', fierro: '8 °C', madera: '8 °C', nota: 'toda la noche afuera' },
  { escena: 'caminos' },
];

test('registrada en el kit', () => assert.equal(Kit.piezas['fis-calor'], P));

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

test('la columna del termómetro llega a la marca de su temperatura, la misma en °C y en °F', () => {
  for (const T of [0, 25, 50, 100]) {
    const s = P.dibujar({ escena: 'termometro', termos: [{ T }] });
    const yCol = +s.match(/<rect x="[\d.]+" y="([\d.]+)" width="5"/)[1];
    // Marcas de 0 y 100 °C a la misma altura que 32 y 212 °F; la columna, en proporción.
    const y0 = +s.match(/<text[^>]*y="([\d.]+)"[^>]*>0<\/text>/)[1] - 5, y100 = +s.match(/<text[^>]*y="([\d.]+)"[^>]*>100<\/text>/)[1] - 5;
    const y212 = +s.match(/<text[^>]*y="([\d.]+)"[^>]*>212<\/text>/)[1] - 5;
    assert.ok(Math.abs(y100 - y212) < 0.01);
    assert.ok(Math.abs(yCol - (y0 - (y0 - y100) * T / 100)) < 0.02, `T = ${T}`);
  }
});

test('la junta de la lupa mide 6 px por milímetro', () => {
  for (const j of [1, 3, 6]) {
    const s = P.dibujar({ escena: 'riel', junta: j });
    const xs = [...s.matchAll(/<line x1="([\d.]+)" y1="46" x2="[\d.]+" y2="52"/g)].map(m => +m[1]);
    assert.equal(xs.length, 2);
    assert.ok(Math.abs(xs[1] - xs[0] - 6 * j) < 0.02, `junta ${j}`);
  }
});

test('sin NaN ni colores fijos, alto fijo, puro, con texto alternativo y marca de prueba', () => {
  const altos = new Set();
  for (const d of [...CASOS, {}, { escena: 'termometro' }, { escena: 'riel' }, { escena: 'pared' }, { pasos: [CASOS[0], CASOS[1]] }]) {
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

// Lector en frío (3 dic): rótulos encimados y dibujos que no se reconocían.
test('la lectura del termómetro no queda pegada a un número de la escala («20 °C 20»)', () => {
  for (const d of [CASOS[0], CASOS[1], { escena: 'termometro', termos: [{ T: 20, leeC: '20 °C', leeF: '68 °F' }] }]) {
    const { cajas } = P.cajas(d);
    const lecturas = cajas.filter(c => /°/.test(c.t) && /\d/.test(c.t) && !/^°/.test(c.t));
    const numeros = cajas.filter(c => /^\d+$/.test(c.t));
    for (const l of lecturas) for (const m of numeros) {
      const mismaAltura = Math.abs((l.y0 + l.y1) / 2 - (m.y0 + m.y1) / 2) < 10;
      assert.ok(!(mismaAltura && Math.min(Math.abs(l.x1 - m.x0), Math.abs(m.x1 - l.x0)) < 30), `«${l.t}» junto a «${m.t}»`);
    }
  }
});

test('la curva de cambio de fase tiene números en el eje Q', () => {
  const { cajas } = P.cajas(CASOS[11]);
  const enEje = cajas.filter(c => /^\d+$/.test(c.t) && c.y0 > 192);
  assert.ok(enEje.length >= 3, enEje.map(c => c.t).join(' '));
});

test('la potencia de la pared va en su recuadro, separada de la flecha', () => {
  const s = P.dibujar(CASOS[13]);
  const caja = P.cajas(CASOS[13]).cajas.find(c => /W/.test(c.t));
  assert.ok(caja.y1 < 120 - 8, 'el rótulo baja hasta la flecha');
  assert.match(s, /<rect [^>]*fill="var\(--card\)"[^>]*\/><text[^>]*>P = 200 W/);
});

test('los objetos se reconocen: baranda con barrotes, perno, termo con boca, bloque en relieve y cocinero', () => {
  const barrotes = (P.dibujar(CASOS[15]).match(/<g data-prueba="baranda">.*?<\/g>/)[0].match(/<rect/g) || []).length;
  assert.ok(barrotes >= 8, `baranda con ${barrotes} piezas`);
  assert.match(P.dibujar(CASOS[3]), /data-prueba="perno"/);
  assert.match(P.dibujar(CASOS[3]), />perno</);
  const termo = P.dibujar(CASOS[12]);
  assert.match(termo, />termo</);
  assert.match(termo, /data-prueba="termo"><path/);
  assert.ok((termo.match(/<g data-prueba="vaso">.*?<\/g>/)[0].match(/<path/g) || []).length >= 2, 'el fierro no está en relieve');
  const cam = P.dibujar(CASOS[16]);
  assert.match(cam, /data-prueba="cocinero"/);
  // Las ondas de radiación terminan junto a la cara del cocinero (círculo en x = 24, y = 166).
  const fin = [...cam.matchAll(/<path d="M(\d+) (\d+) q-3 -6 -10 -3 t-10 -3 t-10 -3"/g)].map(m => [+m[1] - 30, +m[2] - 9]);
  assert.equal(fin.length, 2);
  for (const [x, y] of fin) assert.ok(Math.hypot(x - 24, y - 166) < 36, `onda termina en ${x}, ${y}`);
});

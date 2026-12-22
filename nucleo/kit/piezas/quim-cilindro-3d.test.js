// Pruebas de la pieza «quim-cilindro-3d»: el respaldo plano (sin WebGL 2, miniaturas y Node) dibuja lo que calcula
// nucleo/gases3d.js (una molécula cada 0,01 mol, la aguja en la presión, la regla a la altura del gas, la columna en T);
// el alt dice esos números; girar no cambia la figura.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-cilindro-3d.js');
const G = require('../../gases3d.js');

const BASE = { n: 0.2, V: 4, T: 300 };
const esc = (caso, t, v = BASE) => G.escena(Object.assign({ caso, t }, v));
const cuenta = (s, re) => (s.match(re) || []).length;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['quim-cilindro-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo dibuja una molécula por cada 0,01 mol de gas, marcado como objeto de prueba', () => {
  const s = P.dibujar(esc('boyle', 0));
  assert.match(s, /^<svg/);
  assert.match(s, /data-prueba="si"/);
  assert.equal(cuenta(s, /class="kit-molecula kit-el-N"/g), 20);
  const d = P.dibujar(esc('dalton', 6));
  assert.equal(cuenta(d, /kit-el-N"/g), 20);
  assert.equal(cuenta(d, /kit-el-He"/g), 20);
  assert.doesNotMatch(d, /kit-termometro/);              // en «Entra helio» la T no cambia: no hay termómetro
});

test('la aguja del respaldo apunta al ángulo que da el motor', () => {
  for (const [caso, t] of [['boyle', 0], ['boyle', 6], ['gay', 3], ['general', 6]]) {
    const d = esc(caso, t), pl = P.plano(d), [c, punta] = pl.mano.aguja;
    const ang = Math.atan2(punta[0] - c[0], -(punta[1] - c[1])) * 180 / Math.PI;
    assert.ok(Math.abs(ang - d.manometro.angulo) < 1e-6, `${caso}: ${ang} ≠ ${d.manometro.angulo}`);
  }
});

test('la regla del volumen llega a la altura del gas: la mitad al apretar a la mitad (Boyle)', () => {
  const largo = d => { const [a, b] = P.plano(d).regla; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
  const a = largo(esc('boyle', 0)), b = largo(esc('boyle', 6));
  assert.ok(Math.abs(b / a - 0.5) < 1e-9);
  // Charles: el doble de volumen al doble de T.
  assert.ok(Math.abs(largo(esc('charles', 6)) / largo(esc('charles', 0)) - 2) < 1e-9);
});

test('la columna del termómetro sigue a T: el doble de alto al doble de temperatura', () => {
  const alto = d => { const [a, b] = P.plano(d).termo.columna; return Math.hypot(b[0] - a[0], b[1] - a[1]); };
  assert.ok(Math.abs(alto(esc('gay', 6)) / alto(esc('gay', 0)) - 2) < 1e-9);
});

test('el alt dice la presión, el volumen y la temperatura del motor', () => {
  assert.match(P.alt(esc('boyle', 6)), /2,0 L a 300 K; presión 2,46 atm/);
  assert.match(P.alt(esc('gay', 6)), /4,0 L a 600 K; presión 2,46 atm/);
  assert.match(P.dibujar(esc('gay', 6)), /aria-label="[^"]*presión 2,46 atm/);
});

test('girar conserva las distancias (la vista no cambia la figura)', () => {
  const v = [0.7, -0.2, 1.1], g = P.girar(v, 40, -25);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const d = esc('charles', 4);
  const a = d.particulas[0].pos, b = d.particulas[1].pos;
  const ga = P.girar(a, 75, 30), gb = P.girar(b, 75, 30);
  assert.ok(Math.abs(Math.hypot(ga[0] - gb[0], ga[1] - gb[1], ga[2] - gb[2]) - Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])) < 1e-12);
});

test('la forma no cambia mientras corre el tiempo (mover, sin rearmar); sí al cambiar de caso o de cantidad', () => {
  assert.equal(P.forma(esc('boyle', 0)), P.forma(esc('boyle', 5.5)));
  assert.equal(P.forma(esc('dalton', 0)), P.forma(esc('dalton', 6)));
  assert.notEqual(P.forma(esc('boyle', 0)), P.forma(esc('gay', 0)));
  assert.notEqual(P.forma(esc('boyle', 0)), P.forma(esc('boyle', 0, { n: 0.3, V: 4, T: 300 })));
});

test('tocar dice lo que marca cada objeto', () => {
  const d = esc('boyle', 6);
  assert.equal(P.notas.manometro(d), 'Manómetro: marca 2,46 atm (escala de 0 a 3 atm).');
  assert.match(P.notas.N2(d), /20 \(cada una, 0,01 mol\)/);
  assert.match(P.notas.placa(esc('gay', 6)), /600 K/);
});

test('presupuesto: a lo sumo 80 átomos de N y 40 de helio', () => {
  const d = esc('dalton', 6, { n: 0.4, V: 6, T: 500 });
  assert.equal(d.particulas.filter(p => p.gas === 'N2').length * 2, 80);
  assert.equal(d.particulas.filter(p => p.gas === 'He').length, 40);
  assert.equal(d.V, 6);
});

test('antes y después en el respaldo: aro punteado del émbolo de partida, aguja tenue y la huella de una molécula', () => {
  const s = P.dibujar(esc('boyle', 6));
  assert.equal(cuenta(s, /class="kit-antes"/g), 1);
  assert.equal(cuenta(s, /class="kit-aguja-antes"/g), 1);
  assert.equal(cuenta(s, /class="kit-huella"/g), 1);
  assert.equal(cuenta(P.dibujar(esc('dalton', 6)), /class="kit-huella"/g), 2);
  // La aguja tenue apunta a la presión del inicio.
  const d = esc('boyle', 6), [c, pu] = P.plano(d).antes.aguja;
  assert.ok(Math.abs(Math.atan2(pu[0] - c[0], -(pu[1] - c[1])) * 180 / Math.PI - esc('boyle', 0).manometro.angulo) < 1e-6);
});

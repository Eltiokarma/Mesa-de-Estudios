// Pruebas de nucleo/termo3d.js con números hechos a mano. Gas: P1 · V1 = 100 J a 300 K, así que nR = 1/3 J/K.
// Aire: cv = 2,5 · R; helio: cv = 1,5 · R. ΔT a volumen fijo = E ÷ (cv · n): 1,2 K por joule en el aire y 2 K en el helio.
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('./termo3d.js');
const casi = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const GASES = ['diatomico', 'monoatomico'], ES = [20, 30, 40, 50, 60], TS = Array.from({ length: 21 }, (_, k) => k / 20);
const fin = (caso, gas, E) => D.final({ caso, gas, E });

test('pistón libre: con 50 J, el helio da 20 J de trabajo y el aire, 100/7 J', () => {
  const h = fin('libre', 'monoatomico', 50); casi(h.W, 20); casi(h.dU, 30); casi(h.V, 0.6); casi(h.T, 360); casi(h.P, 200);
  const a = fin('libre', 'diatomico', 35); casi(a.W, 10); casi(a.dU, 25); casi(a.V, 0.55); casi(a.T, 330);
});
test('pistón trabado: todo el calor es ΔU; 50 J en aire y 30 J en helio suben 60 K, a 240 kPa', () => {
  for (const [g, E] of [['diatomico', 50], ['monoatomico', 30]]) { const r = fin('trabado', g, E); casi(r.W, 0); casi(r.dU, E); casi(r.T, 360); casi(r.P, 240); casi(r.V, 0.5); }
});
test('baño de agua: todo el calor es trabajo, T fija y V = 0,5 · e^(E/100), con cualquier gas', () => {
  for (const g of GASES) { const r = fin('bano', g, 60); casi(r.W, 60); casi(r.dU, 0); casi(r.T, 300); casi(r.V, 0.9110594, 1e-6); casi(r.P, 109.762327, 1e-5); }
});
test('inflador: sin calor; 60 J del brazo calientan el aire a 372 K y lo dejan en 0,584 L', () => {
  const r = fin('inflador', 'diatomico', 60); casi(r.Q, 0); casi(r.W, -60); casi(r.dU, 60); casi(r.T, 372); casi(r.V, 0.5841, 1e-3); casi(r.P, 212.3, 0.1);
});
test('motor entre 600 K y 300 K: la mitad es trabajo, sin importar el gas, y ese trabajo es el que sube la carga', () => {
  for (const g of GASES) for (const E of ES) { const r = fin('motor', g, E); casi(r.W, E / 2); casi(r.Qf, E / 2); casi(r.motor.masa * 10 * 0.3, E / 2); casi(r.motor.sube, 0.3); }
});
test('la energía cuadra en cada instante y las columnas miden lo mismo: lo que entra es lo que sale', () => {
  for (const caso of D.CASOS) for (const gas of GASES) for (const E of ES) for (const t of TS) {
    const r = D.escena({ caso, gas, E, t }), c = r.datos.columnas;
    casi(r.entra.J, E * t); casi(r.sale.reduce((s, x) => s + x.J, 0), E * t);
    casi(c.entra.alto, c.sale.reduce((s, x) => s + x.alto, 0));
    if (caso !== 'motor') { casi(r.Q, r.dU + r.W); casi(r.P * r.V / r.T, 1 / 3); }
    for (const p of r.particulas) assert.ok(Math.hypot(p[0], p[2]) <= 0.901 && p[1] > 0 && p[1] < 1);
  }
});
test('medidas reales: 0,5 L en un cilindro de 3,2 cm de radio son 15,5 cm, y las pesas de 100 kPa, unos 18 cm de plomo', () => {
  casi(D.altura(0.5, 0.032), 0.15542, 1e-4); casi(D.pesas(200, 0.032), 0.1843, 1e-3); casi(D.pesas(100, 0.032), 0);
});
test('el reloj a medio paso: las energías salen de t redondeado al centésimo y lo que se rotula cuadra', () => {
  // Pistón libre, aire, 50 J, t = 0,1388 → 0,14: Q = 7 J, ΔU = 5/7 · 7 = 5 J, W = 2 J (antes: «6,9 J = 5 J + 2 J»).
  const r = D.escena({ caso: 'libre', gas: 'diatomico', E: 50, t: 0.1388 });
  casi(r.Q, 7); casi(r.dU, 5); casi(r.W, 2);
  assert.deepEqual([r.entra.rotulo].concat(r.sale.map(s => s.rotulo)), ['Q = 7 J', 'ΔU = 5 J', 'W = 2 J']);
  // Motor, 50 J, t = 0,7312 → 0,73: Qcal = 36,5 J; W = Qfrío = 18,25 J, con las letras de la unidad. El volante sigue a t.
  const m = D.escena({ caso: 'motor', gas: 'diatomico', E: 50, t: 0.7312 });
  casi(m.Q, 36.5); casi(m.W, 18.25); casi(m.Qf, 18.25); casi(m.motor.giro, 2 * Math.PI * 0.7312);
  assert.deepEqual([m.entra.rotulo].concat(m.sale.map(s => s.rotulo)), ['Qcal = 36,5 J', 'Qfrío = 18,25 J', 'W = 18,25 J']);
});

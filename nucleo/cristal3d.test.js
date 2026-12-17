// Pruebas de nucleo/cristal3d.js (Mesa 4, 17 dic 2026): partículas por celda, número de coordinación y densidad de los
// cinco cristales, rehechos aparte (cuentas a mano aquí; en Python, en el scratchpad ql4-verif/verif.py, con los mismos
// resultados: Fe 2, 8, 7,874; Cu 4, 12, 8,935; NaCl 4 + 4, 6, 2,164; diamante 8, 4, 3,515; hielo 8, 4, 0,931).
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('./cristal3d.js');

const NA = 6.02214076e23;
const rho = (masaCelda, aPm) => masaCelda / (NA * Math.pow(aPm * 1e-10, 3));
const ESPERADO = {
  fe: { z: { Fe: 2 }, nc: 8, rho: rho(2 * 55.845, 286.65), red: 'cúbica centrada en el cuerpo' },
  cu: { z: { Cu: 4 }, nc: 12, rho: rho(4 * 63.546, 361.49), red: 'cúbica centrada en las caras' },
  nacl: { z: { Cl: 4, Na: 4 }, nc: 6, rho: rho(4 * (22.990 + 35.453), 564.02) },
  diamante: { z: { C: 8 }, nc: 4, rho: rho(8 * 12.011, 356.71) },
  hielo: { z: { H2O: 8 }, nc: 4, rho: rho(8 * 18.015, 635.8) },
};

test('partículas por celda, vecinos y densidad: las cuentas hechas aparte', () => {
  assert.deepEqual(C.ORDEN.slice().sort(), Object.keys(ESPERADO).sort());
  for (const k of C.ORDEN) {
    const c = C.cristal(k), e = ESPERADO[k];
    assert.deepEqual(c.porCelda, e.z, k);
    assert.equal(c.coordinacion, e.nc, k);
    assert.ok(Math.abs(c.densidad - e.rho) < 1e-9, `${k}: ${c.densidad} y ${e.rho}`);
    if (e.red) assert.equal(c.red, e.red);
  }
});

test('la densidad calculada cae a menos de 0,5 % de la medida', () => {
  for (const k of C.ORDEN) {
    const c = C.cristal(k);
    assert.ok(Math.abs(c.densidad / c.densidadMedida - 1) < 0.005, `${k}: ${c.densidad} frente a ${c.densidadMedida}`);
  }
  // Valores redondeados, como los lee el alumno.
  const r = k => Math.round(C.cristal(k).densidad * 100) / 100;
  assert.deepEqual(C.ORDEN.map(r), [2.16, 7.87, 8.94, 3.52, 0.93]);
});

test('fracciones: ⅛ en vértices, ¼ en aristas, ½ en caras, 1 adentro; la sal tiene las cuatro', () => {
  const s = C.cristal('nacl').sitios, cuenta = {};
  for (const x of s) cuenta[`${x.especie} ${x.tipo} ${x.fraccion}`] = (cuenta[`${x.especie} ${x.tipo} ${x.fraccion}`] || 0) + 1;
  assert.deepEqual(cuenta, { 'Cl vértice 0.125': 8, 'Cl cara 0.5': 6, 'Na arista 0.25': 12, 'Na adentro 1': 1 });
  assert.equal(C.cristal('nacl').errores['cuenta-enteros'], 27);       // contar cada esfera entera da 27, no 8
  assert.equal(C.cristal('diamante').sitios.filter(x => x.tipo === 'adentro').length, 4);
});

test('el hielo es el único que flota, y se hunde el 93 %', () => {
  for (const k of C.ORDEN) assert.equal(C.cristal(k).flota, k === 'hielo', k);
  assert.ok(Math.abs(C.cristal('hielo').hundido - 0.931) < 0.001);
});

test('vecinos: en la sal, cada Na⁺ toca solo Cl⁻; los radios de las esferas que se tocan', () => {
  assert.deepEqual(C.cristal('nacl').especiesVecinas, ['Cl']);
  const r = C.cristal('nacl').radios;
  assert.ok(Math.abs(r.Na + r.Cl - 0.5) < 0.005, 'Na⁺ y Cl⁻ casi se tocan a lo largo de la arista');
  assert.ok(Math.abs(C.cristal('fe').radios.Fe - Math.sqrt(3) / 4) < 1e-12);
  assert.ok(Math.abs(C.cristal('cu').radios.Cu - Math.SQRT2 / 4) < 1e-12);
  assert.ok(Math.abs(C.cristal('diamante').distancia - 356.71 * Math.sqrt(3) / 4) < 1e-9);   // 154 pm, el enlace C–C
});

test('el bloque: el sitio elegido tiene todos sus vecinos adentro, a la menor distancia', () => {
  for (const k of C.ORDEN) {
    const b = C.bloque(k), c = C.cristal(k), p = b.puntos[b.centro];
    assert.equal(b.vecinos.length, c.coordinacion, k);
    assert.equal(new Set(b.vecinos).size, b.vecinos.length);
    for (const i of b.vecinos) assert.ok(Math.abs(Math.hypot(...b.puntos[i].map((x, j) => x - p[j])) - b.distancia) < 1e-9, k);
  }
  assert.ok(C.bloque('cu').puntos.length <= 63 && C.bloque('nacl').puntos.length === 27);
});

test('el recorrido: objeto, acercamiento, conteo uno por uno y cuenta completa', () => {
  const r0 = C.recorrido(0, 10), r1 = C.recorrido(25, 10), r2 = C.recorrido(50, 10), r3 = C.recorrido(90, 10);
  assert.deepEqual([r0.objeto, r0.red, r0.contados, r0.fase], [1, 0, 0, 'objeto']);
  assert.ok(r1.red > 0 && r1.red < 1 && r1.contados === 0);
  assert.equal(r2.fase, 'contar'); assert.ok(r2.contados > 0 && r2.contados < 10);
  assert.deepEqual([r3.objeto, r3.red, r3.contados], [0, 1, 10]);
  let antes = 0;
  for (let t = 0; t <= 100; t += 1) { const x = C.recorrido(t, 27).contados; assert.ok(x >= antes); antes = x; }
  // La suma parcial de la celda termina en las partículas por celda.
  for (const k of C.ORDEN) {
    assert.equal(C.conteo(k, 'celda', 100).parcial, C.cristal(k).particulasPorCelda);
    assert.equal(C.conteo(k, 'vecinos', 100).parcial, C.cristal(k).coordinacion);
  }
  // Se cuentan primero los vértices.
  const o = C.ordenCelda('cu'), s = C.cristal('cu').sitios;
  assert.deepEqual(o.slice(0, 8).map(i => s[i].tipo), Array(8).fill('vértice'));
});

test('un cristal que no existe avisa', () => {
  assert.throws(() => C.cristal('oro'), /no conozco/);
});

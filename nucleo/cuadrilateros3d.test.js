// Pruebas de nucleo/cuadrilateros3d.js: los valores salen de cuentas a mano (en los comentarios), no del motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./cuadrilateros3d.js');
const casi = (a, b, e = 0.02) => assert.ok(Math.abs(a - b) < e, `${a} no es ${b}`);
const esq = (caso, g, b) => M.escena({ caso, g, b }).esquinas.map(e => e.grados);

test('toldo: con cuatro esquinas a la misma altura es un rectángulo; al subir dos, suman menos de 360°', () => {
  esq('toldo', 0, 5).forEach(x => casi(x, 90));
  // Lado 4, g = 45°: A y C suben 4 m. Los lados desde A son (4, −4, 0) y (0, −4, −4): cos = 16/32 = 0,5 → 60°.
  esq('toldo', 45, 4).forEach(x => casi(x, 60));
  casi(M.escena({ caso: 'toldo', g: 45, b: 4 }).suma, 240);
  // Lado 4, g = 30°: cos = sen² 30° = 0,25 → 75,52°.
  esq('toldo', 30, 4).forEach(x => casi(x, 75.52));
  assert.equal(M.escena({ caso: 'toldo', g: 0, b: 5 }).esPlano, true);
  assert.equal(M.escena({ caso: 'toldo', g: 5, b: 5 }).esPlano, false);
  // Los puntos medios quedan a la misma altura: (2 + 4 + 2) / 2 = 4 m, con g = 45°.
  for (const p of M.escena({ caso: 'toldo', g: 45, b: 6 }).medios) casi(p[1], 4, 1e-9);
});
test('cometa: B y D no cambian al doblar; A y C se cierran', () => {
  // Ancho 3, sin doblar. A: 2 · arctan(1,5/1,5) = 90°. C: 2 · arctan(1,5/3) = 53,13°. B y D: 180 − 45 − 26,57 = 108,43°.
  const r = esq('cometa', 0, 3); casi(r[0], 90); casi(r[1], 108.43); casi(r[2], 53.13); casi(r[3], 108.43);
  // Doblada 45°: AB = (1,0607; −1,5; −1,0607), AD con x opuesta: producto = −1,125 + 2,25 + 1,125 = 2,25; AB² = 4,5 → cos = 0,5 → 60°.
  // En C: (±1,0607; 3; −1,0607): producto = 9; largo² = 11,25 → cos = 0,8 → 36,87°.
  const s = esq('cometa', 45, 3); casi(s[0], 60); casi(s[1], 108.43); casi(s[2], 36.87); casi(s[3], 108.43);
});
test('carpa: plana, las cuatro telas dan una vuelta; levantada, juntan menos', () => {
  // Ancho 4 y fondo 4, plana: cuatro ángulos de 90°.
  esq('carpa', 0, 4).forEach(x => casi(x, 90));
  casi(M.escena({ caso: 'carpa', g: 0, b: 6 }).suma, 360);
  // g = 45°, ancho 4: O sube 2 m. OA = (−2, −2, 2) y OB = (2, −2, 2): producto = 4, largo² = 12 → cos = 1/3 → 70,53°.
  esq('carpa', 45, 4).forEach(x => casi(x, 70.53));
});
test('caseta: el frente es un paralelogramo y el costado conserva sus ángulos rectos', () => {
  for (const g of [0, 10, 30, 45]) {
    const r = M.escena({ caso: 'caseta', g, b: 5 }), e = r.esquinas.map(x => x.grados);
    casi(e[0], 90 - g); casi(e[1], 90 + g); casi(e[2], 90 - g); casi(e[3], 90 + g); casi(r.suma, 360);
    r.costado.forEach(x => casi(x, 90)); assert.equal(r.esPlano, true);
  }
});
test('huaca: cada pared es un trapecio plano', () => {
  // g = 45°, base 5: la pared entra 1,5 m a cada lado → cima 2 m. Tan A = (1,5·√2)/1,5 = 1,4142 → 54,74°; B = 125,26°.
  const r = M.escena({ caso: 'huaca', g: 45, b: 5 }), e = r.esquinas.map(x => x.grados);
  casi(r.cima, 2); casi(e[0], 54.74); casi(e[1], 125.26); casi(e[2], 125.26); casi(e[3], 54.74); casi(r.suma, 360);
  assert.equal(r.esPlano, true);
  // g = 30°: tan A = 1/sen 30° = 2 → 63,43°.
  casi(esq('huaca', 30, 4)[0], 63.43);
});
test('la escena no cambia de cuerpos ni de rótulos al mover los controles, y todo es finito', () => {
  for (const caso of M.CASOS) {
    const forma = (g, b) => { const d = M.escena({ caso, g, b }).datos; assert.doesNotMatch(JSON.stringify(d), /null|NaN/); return JSON.stringify([d.cuerpos.map(c => c.id), d.rotulos.length, d.centro, d.vista]); };
    const base = forma(20, 5);
    for (let g = 0; g <= 45; g += 5) for (let b = 4; b <= 6; b++) assert.equal(forma(g, b), base);
  }
});

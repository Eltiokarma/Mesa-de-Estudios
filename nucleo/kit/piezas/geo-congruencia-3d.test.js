// Pieza 3D de congruencia (Mesa 8): el respaldo plano y el alt dicen lo que calcula el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../../congruencia3d.js');
const P = require('./geo-congruencia-3d.js');
const datos = v => M.escena(v);
const TIPOS = Object.keys(M.TIPOS);

test('respaldo plano: un SVG limpio y puro en todos los casos, con las medidas del motor', () => {
  for (const tipo of TIPOS) for (const k of [1, 6]) for (const giro of [0, 90, 270]) for (const volteo of [0, 90, 180]) {
    const d = datos({ tipo, k, giro, volteo }), s = P.dibujar(d);
    assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), `${tipo} ${k} ${giro} ${volteo}`);
    assert.equal(s, P.dibujar(d));
    d.lados.forEach((l, q) => { if (!d.callados.includes(q)) assert.ok(s.includes(P.medida(l))); });
  }
});
test('la tela no escribe su borde largo (Regla 3: largo ÷ corto daría la regla k√2 de la Predice de la idea 6)', () => {
  for (let k = 1; k <= 6; k++) for (const [giro, volteo] of [[90, 0], [270, 0], [0, 180], [30, 60]]) {
    const d = datos({ tipo: '45-45', k, giro, volteo }), largo = P.medida(k * Math.SQRT2);     // k = 6: 6 × 1,4142 = 8,49 → «≈ 8,5 cm»
    const medidas = P.rotulos(d).map(r => r.texto).filter(t => !t.endsWith('°'));
    assert.deepEqual(medidas, [`${k} cm`, `${k} cm`, '?']);
    for (const s of [P.dibujar(d), P.alt(d)]) assert.ok(!s.includes(largo) && !/≈|√/.test(s), `${k} ${giro} ${volteo}: ${largo}`);
    assert.match(P.alt(d), new RegExp(`bordes cortos miden ${k} cm y ${k} cm;`));
  }
  // Los otros tres casos siguen con sus tres medidas.
  assert.deepEqual(P.rotulos(datos({ tipo: '30-60', k: 5 })).slice(0, 3).map(r => r.texto), ['5 cm', '≈ 8,7 cm', '10 cm']);   // 5 × 1,7321 = 8,66
  assert.deepEqual(P.rotulos(datos({ tipo: 'techo', k: 2 })).slice(0, 3).map(r => r.texto), ['6 cm', '8 cm', '10 cm']);
});
test('medidas: exactas sin «≈» y las demás con un decimal', () => {
  assert.equal(P.medida(9), '9 cm');
  assert.equal(P.medida(5 * Math.SQRT2), '≈ 7,1 cm');           // 5 × 1,4142 = 7,071
  assert.equal(P.medida(2 * Math.sqrt(3)), '≈ 3,5 cm');         // 2 × 1,7321 = 3,464
});
test('alt: dice si calza', () => {
  assert.match(P.alt(datos({ tipo: 'techo', k: 2, giro: 0, volteo: 180 })), /maqueta.*6 cm, 8 cm, 10 cm.*calza en el hueco/);
  assert.match(P.alt(datos({ tipo: 'techo', k: 2, giro: 0, volteo: 0 })), /no calza/);
});
test('mover la pieza no rearma la escena; cambiar de caso o de tamaño, sí', () => {
  const f = v => P.forma(datos(v));
  assert.equal(f({ tipo: 'techo', k: 2, giro: 0, volteo: 0 }), f({ tipo: 'techo', k: 2, giro: 150, volteo: 60 }));
  assert.notEqual(f({ tipo: 'techo', k: 2 }), f({ tipo: 'techo', k: 3 }));
});
test('los rótulos que se pisan se separan', () => {
  const y = P.separar([{ x: 50, y: 50, w: 40, h: 20 }, { x: 60, y: 55, w: 40, h: 20 }, { x: 55, y: 60, w: 40, h: 20 }]).sort((a, b) => a - b);
  assert.ok(y[1] - y[0] >= 20 && y[2] - y[1] >= 20);
});
test('girar no cambia la figura: conserva las distancias', () => {
  const a = P.girar([1, 2, 3], 40, 25); assert.ok(Math.abs(Math.hypot(...a) - Math.sqrt(14)) < 1e-9);   // 1 + 4 + 9 = 14
});

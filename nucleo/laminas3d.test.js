// Pruebas de nucleo/laminas3d.js. Los valores están calculados a mano; la cuenta va al lado.
const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('./laminas3d.js');
const cerca = (a, b, m) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < 1e-5, `${m || ''} ${a} ≠ ${b}`));

test('alturas de las cinco curvas', () => {
  const T = {
    rieles: [[-4, -2], [-2, 2], [0, 0], [2, -2], [4, 2]],       // (8 − 24)/8 = −2; (64 − 48)/8 = 2
    puente: [[-4, 2], [-2, -1], [0, -2], [2, -1], [4, 2]],       // 16/4 − 2 = 2; 4/4 − 2 = −1
    tobogan: [[-4, 4], [-2, 0.5], [0, -2], [2, -3.5], [4, -4]],  // 2 + 4 − 2 = 4; 0,5 + 2 − 2 = 0,5; 0,5 − 2 − 2 = −3,5; 2 − 4 − 2 = −4
    termo: [[-4, 3], [-2, 2], [0, 1], [2, 0], [4, -1]],          // 1 + 2 = 3; 1 − 2 = −1
    escalera: [[-4, 4], [0, 0], [2, -2]],
  };
  for (const c of L.CASOS) for (const [x, y] of T[c]) assert.equal(L.f(c, x), y, `${c}(${x})`);
});
test('a dónde llega cada punto', () => {
  assert.deepEqual(L.llega('eje-y', [2, -1]), [-2, -1]);
  assert.deepEqual(L.llega('media', [2, -2]), [-2, 2]);
  assert.deepEqual(L.llega('recta', [-4, 3]), [3, -4]);
});
test('el camino por el aire: empieza en P, termina en su imagen y no cambia la distancia al origen', () => {
  // Al voltear 90° sobre el eje y, (2; −1) queda a 2 unidades hacia quien mira, sobre el eje: (0; −1; 2).
  cerca(L.enAire('eje-y', [2, -1], 90), [0, -1, 2]);
  // Media vuelta: a 90° sigue en el plano. (2; −2) girado 90° en sentido antihorario es (2; 2).
  cerca(L.enAire('media', [2, -2], 90), [2, 2, 0]);
  // Sobre y = x: el pie de (4; 0) en la recta es (2; 2) y dista 2√2 = 2,828427; a 90° está justo delante de ese pie.
  cerca(L.enAire('recta', [4, 0], 90), [2, 2, 2.828427]);
  for (const m of L.MOVS) for (const p of [[2, -1], [-4, 3], [0, 1]]) {
    cerca(L.enAire(m, p, 0), [...p, 0]); cerca(L.enAire(m, p, 180), [...L.llega(m, p), 0], m);
    for (const g of [15, 60, 135]) assert.ok(Math.abs(Math.hypot(...L.enAire(m, p, g)) - Math.hypot(...p)) < 1e-5);
  }
});
test('qué curva calza con qué movimiento', () => {
  // puente: solo x², par · rieles: solo x³ y x, impar · tobogán: x²/8 (par) con −x (impar), ninguna ·
  // termo: −x/2 (impar) + 1 (par), ninguna; su inversa es y = 2 − 2x, otra recta · escalera: −x, impar; x = −y es la misma.
  const T = { rieles: ['media'], puente: ['eje-y'], tobogan: [], termo: [], escalera: ['media', 'recta'] };
  for (const c of L.CASOS) assert.deepEqual(L.MOVS.filter(m => L.calza(c, m)), T[c], c);
});
test('la curva volteada sobre y = x es función solo si f no repite alturas', () => {
  // El tobogán baja siempre en [−4; 4]: su vértice está en x = 4. El puente repite y = 2 en x = ±4.
  assert.deepEqual(L.CASOS.filter(c => L.esFuncion(c, 'recta')), ['tobogan', 'termo', 'escalera']);
  assert.equal(L.alturas('puente', 'recta', -1), 2);   // x²/4 − 2 = −1 → x = ±2
  assert.equal(L.alturas('rieles', 'recta', 1), 3);    // x³ − 12x = 8 tiene tres raíces en [−4; 4]
  assert.equal(L.alturas('termo', 'recta', 0), 1);     // 1 − x/2 = 0 → x = 2
  for (const c of L.CASOS) assert.ok(L.esFuncion(c, 'eje-y') && L.esFuncion(c, 'media'));
});
test('la escena trae el punto, su imagen y un texto sin valores rotos', () => {
  const e = L.escena({ caso: 'termo', mov: 'recta', g: 180, a: -4 });
  assert.deepEqual([e.P, e.Q, e.datos.rotP, e.datos.rotQ], [[-4, 3], [3, -4], '(−4; 3)', '(3; −4)']);
  assert.match(e.datos.alt, /no calza con la turquesa y es función/);
  assert.equal(L.escena({ caso: 'puente', mov: 'eje-y', g: 180, a: 0 }).quieto, true);    // está sobre el eje
  for (const caso of L.CASOS) for (const mov of L.MOVS) for (const a of [-4, 0, 4]) for (const g of [0, 75, 180])
    assert.ok(!/NaN|undefined|null,null/.test(JSON.stringify(L.escena({ caso, mov, a, g }).datos)), `${caso} ${mov}`);
});
test('la maqueta queda detrás de la curva y la figura de x = a está en su lugar', () => {
  for (const caso of L.CASOS) for (const c of L.escena({ caso, mov: 'media', g: 0, a: 2 }).datos.maqueta) {
    const z = c.de ? Math.max(c.de[2], c.a[2]) : c.pts ? c.pts[0][2] : c.en[2]; assert.ok(z < 0, `${caso} ${c.tipo}`);
  }
});

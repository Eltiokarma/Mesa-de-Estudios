// Pruebas del motor angulos3d. Los valores se calcularon a mano, con la cuenta en cada comentario.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('./angulos3d.js');
const cerca = (x, y, t = 0.01) => assert.ok(Math.abs(x - y) < t, `${x} ≠ ${y}`);
const e = (caso, a, g) => M.escena({ caso, a, g });

test('sin giro, la sombra mide lo mismo que el ángulo', () => {
  for (const c of ['laptop', 'grua', 'letreros']) for (const a of [40, 75, 90, 140]) { cerca(e(c, a, 0).real, a); cerca(e(c, a, 0).sombra, a); }
});
test('girar no cambia el ángulo; sí su sombra', () => {
  // Con 45° y giro de 60° (cos 60° = 1/2):
  // laptop: el teclado se acorta a la mitad y el alto no: tan = 1/(1/2) = 2 → 63,43°
  cerca(e('laptop', 45, 60).real, 45); cerca(e('laptop', 45, 60).sombra, 63.435);
  // grúa: lo horizontal se acorta a la mitad: tan = (1/2)/1 → 26,57°
  cerca(e('grua', 45, 60).real, 45); cerca(e('grua', 45, 60).sombra, 26.565);
  // 135°, los suplementos: 180 − 63,43 = 116,57 y 180 − 26,57 = 153,43
  cerca(e('laptop', 135, 60).sombra, 116.565); cerca(e('grua', 135, 60).sombra, 153.435);
});
test('el ángulo recto con un lado vertical u horizontal da siempre una sombra de 90°', () => {
  for (const g of [15, 45, 75]) { cerca(e('laptop', 90, g).sombra, 90); cerca(e('grua', 90, g).sombra, 90); }
});
test('los letreros forman el mismo ángulo con el poste, pero solo son paralelos sin giro', () => {
  assert.equal(e('letreros', 70, 0).paralelos, true);
  const r = e('letreros', 45, 60);
  assert.equal(r.paralelos, false);
  cerca(M.angulo(r.abajo.u1, r.abajo.u2), 45); cerca(r.real, 45);
  // entre sus direcciones: cos = cos²45° + sin²45° · cos 60° = 0,5 + 0,25 = 0,75 → 41,41°
  cerca(r.entre, 41.41);
  cerca(r.sombra, 26.565);
});
test('la cinta de la mampara: recta sin doblez, con quiebre al doblar', () => {
  cerca(e('mampara', 65, 0).real, 180); cerca(e('mampara', 65, 0).sombra, 180);
  // 45° y 60°: cos = −(0,5 + 0,5 · 0,5) = −0,75 → 138,59°. Sombra: 45° de un lado de la vertical y 26,57° del otro:
  // 180° − (45° − 26,57°) = 161,57°
  const r = e('mampara', 45, 60);
  cerca(r.real, 138.59); cerca(r.sombra, 161.565);
  // En cada hoja, la cinta sigue formando 45° con la bisagra.
  cerca(M.angulo(r.u1, [0, -1, 0]), 45); cerca(M.angulo(r.u2, [0, 1, 0]), 45);
  // Cinta horizontal (90°) y doblez de 60°: quiebre de 180° − 60° = 120° y sombra recta.
  cerca(e('mampara', 90, 60).real, 120); cerca(e('mampara', 90, 60).sombra, 180);
});
test('en toda la mesa hay números y la cinta no sale de su hoja', () => {
  for (const c of M.CASOS) for (let a = 40; a <= 140; a += 5) for (let g = 0; g <= 75; g += 15) {
    const r = e(c, a, g);
    assert.ok([r.real, r.sombra, ...r.u1, ...r.u2, r.largo].every(Number.isFinite), `${c} ${a} ${g}`);
    if (r.hoja) { const p = M.por(r.u1, r.largo); assert.ok(Math.abs(p[0]) <= r.hoja.ancho + 1e-9 && Math.abs(p[1]) <= r.hoja.alto / 2 + 1e-9); }
  }
});
test('grados, contorno y arco', () => {
  assert.equal(M.grados(90), '90°'); assert.equal(M.grados(63.4), '≈ 63°');
  assert.equal(M.contorno([[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]]).length, 4);
  const p = M.enArco([0, 0, 0], [1, 0, 0], [0, 1, 0], 2, 90); cerca(p[0], 0); cerca(p[1], 2);
});

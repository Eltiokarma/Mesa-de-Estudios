// La letra de quien escribe en la pizarra (docs/pizarra-viva.md).
const test = require('node:test'), assert = require('node:assert'), L = require('./letra-de-mano.js');
test('tiene todo lo que hace falta para escribir en castellano y hacer cuentas', () => { for (const c of 'abcdefghijklmnñopqrstuvwxyzáéíóúüABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789,.:;¿?¡!+−-×÷=≈()/°·²³%<> ') assert.ok(L.tiene(c), c); assert.throws(() => L.escribe('€'), /todavía no tiene trazos/); });
test('cada letra cabe en su renglón y ningún trazo da un salto', () => {
  for (const c of L.letras) { const e = L.escribe(c, { alto: 10 }); assert.ok(e.trazos.length && e.trazos.length <= 5, c); for (const t of e.trazos) { assert.ok(t.length >= 2, c); for (const [x, y] of t) assert.ok(x > -1.2 && x < e.ancho + 1.2 && y > -4.2 && y < 11.4, `${c} ${x} ${y}`); if (t.length > 3) for (let i = 1; i < t.length; i++) assert.ok(Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]) < 6.5, c); } }
});
test('se escribe de izquierda a derecha, y el tamaño y el sitio salen de lo que se pide', () => {
  const a = L.escribe('v = 4 m/s', { x: 10, y: 5, alto: 7 }), b = L.escribe('v = 4 m/s', { alto: 14 }); assert.ok(Math.abs(b.ancho - 2 * a.ancho) < 1e-9); a.letras.slice(1).forEach((l, i) => assert.ok(l.x > a.letras[i].x && l.i > a.letras[i].i)); assert.ok(a.trazos[0][0][0] >= 10);
  const f = L.escribe('4', { x: 50, fin: true, alto: 7 }), m = L.escribe('4', { x: 50, centro: true, alto: 7 }); assert.ok(f.x + f.ancho <= 50.001 && Math.abs(m.x + m.ancho / 2 - 50) < 1e-9);
});

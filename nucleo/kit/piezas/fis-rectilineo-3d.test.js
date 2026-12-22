// Pruebas de la pieza fis-rectilineo-3d (docs/3d.md §2): respaldo sano, alt con los números del motor, la animación no
// rearma la escena, la recta x–t sale de los quiebres del motor y los rótulos se separan.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('./fis-rectilineo-3d.js');
const R = require('../../rectilineo3d.js');
const todos = fn => { for (const caso of R.CASOS) for (const v of R.NIVELES) for (const d of R.NIVELES) for (const mira of ['pista', 'grafica']) fn({ caso, v, d, mira }); };

test('el respaldo es un SVG sano y puro en todos los casos', () => todos(c => {
  for (const t of [0, 7.3, 30]) { const d = R.escena({ ...c, t }).datos, s = P.dibujar(d); assert.ok(s.startsWith('<svg') && !/NaN|undefined|Infinity/.test(s), JSON.stringify(c)); assert.equal(s, P.dibujar(d)); }
}));
test('el alt dice los números del motor', () => {
  assert.match(P.alt(R.escena({ caso: 'frente', v: 'media', d: 'media', t: 5 }).datos), /180 m.*10 m\/s.*−8 m\/s.*x = 50 m y x = 140 m/);
  assert.match(P.alt(R.escena({ caso: 'tren', v: 'media', d: 'media', t: 4 }).datos), /90 m.*15 m\/s.*120 m.*x = 60 m y x = −30 m/);
});
test('mientras corre t la forma no cambia (solo se mueve)', () => todos(c => {
  const f0 = P.forma(R.escena({ ...c, t: 0 }).datos); for (const t of [0.1, 9, 21, 30]) assert.equal(P.forma(R.escena({ ...c, t }).datos), f0);
}));
test('la recta dibujada termina en el punto del móvil y no se adelanta al reloj', () => todos(c => {
  for (const t of [3, 12.4, 30]) { const d = R.escena({ ...c, t }).datos; for (const m of d.moviles) { const s = P.trozos(d, m).filter(Boolean), u = s[s.length - 1][1]; assert.ok(s.length && s.length <= 30 && u[0] <= t + 1e-9); if (!m.punteada) assert.ok(Math.abs(u[1] - m.x) < 1e-6, JSON.stringify([c, t, u, m.x])); } }
}));
test('los rótulos que se pisan se separan', () => {
  const y = P.separar([{ x: 50, y: 50, w: 40, h: 16 }, { x: 55, y: 52, w: 40, h: 16 }, { x: 60, y: 48, w: 40, h: 16 }]).sort((a, b) => a - b);
  assert.ok(y[1] - y[0] >= 16 && y[2] - y[1] >= 16);
});

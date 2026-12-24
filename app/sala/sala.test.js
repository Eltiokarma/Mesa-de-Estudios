// Pruebas de la base de la sala: el resorte, la pose del arco y el contraste de los paneles.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Sala = require('./sala.js');
const css = fs.readFileSync(path.join(__dirname, 'sala.css'), 'utf8');
const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = h => { const [r, g, b] = h.replace('#', '').match(/../g).map(x => lin(parseInt(x, 16) / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const v = n => css.match(new RegExp(`${n}:(#[0-9a-f]{6})`))[1];

test('el resorte sale de donde estaba, con su velocidad, y llega sin pasarse cuando parte quieto', () => {
  const r0 = Sala.resorte(3, 2, 5, 0);
  assert.equal(r0.x, 3); assert.equal(r0.v, 2);
  let max = 0; for (let t = 0; t < 2; t += 0.01) max = Math.max(max, Sala.resorte(0, 0, 1, t).x);
  assert.ok(max <= 1); assert.ok(Math.abs(Sala.resorte(0, 0, 1, 0.6).x - 1) < 0.01);
});
test('el arco es simétrico, deja el centro de frente y solo muestra los cercanos', () => {
  const c = Sala.pose(0, 300); assert.equal(Math.abs(c.giro), 0); assert.equal(Math.abs(c.x), 0); assert.equal(c.lejos, 0);
  for (const d of [0.4, 1, 2, 2.6]) { const a = Sala.pose(d, 300), b = Sala.pose(-d, 300); assert.equal(a.x, -b.x); assert.equal(a.giro, -b.giro); assert.equal(a.z, b.z); }
  assert.ok(Sala.pose(-1, 300).giro > 0, 'el de la izquierda abre hacia quien mira');
  assert.equal(Sala.pose(3, 300).visible, false);
});
test('al soltar, va al panel más cercano al gesto y nunca fuera del arco', () => {
  assert.equal(Sala.destino(2.4, 0, 8), 2); assert.equal(Sala.destino(2.4, 4, 8), 3);
  assert.equal(Sala.destino(10, 90, 30), 13, "un tirón fuerte avanza tres, no media rama");
  assert.equal(Sala.destino(0, -20, 8), 0); assert.equal(Sala.destino(7, 20, 8), 7);
});
test('las tintas pasan AA sobre todas las superficies y la luz de cada curso sirve de botón y de texto', () => {
  for (const s of ['--s-panel', '--s-panel-2', '--s-hueco']) for (const t of ['--s-tinta', '--s-tinta-2', '--s-tinta-3']) assert.ok(contraste(v(t), v(s)) >= 4.5, `${t} sobre ${s}: ${contraste(v(t), v(s)).toFixed(2)}`);
  const cursos = [...css.matchAll(/data-sala-curso="([^"]+)"\]\{--luz:(#\w{6});--luz-tinta:(#\w{6})/g)];
  assert.equal(cursos.length, 8);
  for (const [, id, luz, tinta] of cursos) { assert.ok(contraste(luz, tinta) >= 7, id); assert.ok(contraste(luz, v('--s-panel-2')) >= 4.5, id); }
});
test('un arco que da la vuelta muestra cada panel por el lado más cercano', () => {
  assert.equal(Sala.lado(7, 0, 8, true), -1); assert.equal(Sala.lado(0, 7, 8, true), 1); assert.equal(Sala.lado(1, 8, 8, true), 1);
  assert.equal(Sala.lado(7, 0, 8, false), 7); assert.equal(Sala.destino(-1.4, 0, 8, true), -1);
});

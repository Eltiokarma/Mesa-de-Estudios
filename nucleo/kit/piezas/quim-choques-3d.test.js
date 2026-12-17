// Pruebas de la pieza «quim-choques-3d»: el respaldo plano y el alt muestran lo que calcula nucleo/choques3d.js (un
// círculo por átomo de cada partícula a la vista, una ficha por reacción, los rótulos con los valores del motor); las
// partículas van con tonos propios y nunca con un color de variable; girar no cambia la figura; t no cambia la forma.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-choques-3d.js');
const C = require('../../choques3d.js');

const val = (caso, extra) => Object.assign({ caso, T: 75, n: 8, trozos: 8, cat: 'no', t: 6 }, extra || {});
const cuenta = (s, re) => (s.match(re) || []).length;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['quim-choques-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('el respaldo dibuja lo que da el motor: átomos, trozos, fichas y rótulos', () => {
  for (const caso of ['temperatura', 'concentracion', 'superficie', 'catalizador']) for (const t of [0, 4, 12]) {
    const d = C.escena(val(caso, { t, cat: caso === 'catalizador' ? 'si' : 'no', n: 12 })), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.doesNotMatch(s, /NaN|undefined|null/);
    const atomos = d.cajas.reduce((n, c) => n + c.moleculas.reduce((m, x) => m + P.atomos(x).length, 0), 0);
    assert.equal(cuenta(s, /class="kit-part /g), atomos, `${caso} ${t}`);
    assert.equal(cuenta(s, /class="kit-ficha"/g), d.cajas[0].formados + d.cajas[1].formados);
    assert.equal(cuenta(s, /class="kit-trozo"/g), caso === 'superficie' ? 1 + 8 : 0);
    for (const c of d.cajas) {
      assert.ok(s.includes(`>${P.factor(c, caso).texto}<`), P.factor(c, caso).texto);
      assert.ok(s.includes(`>${c.formados} ${c.formados === 1 ? 'reaccionó' : 'reaccionaron'}<`));
    }
    assert.match(P.alt(d), new RegExp(`${d.cajas[1].formados} reaccion`));
  }
  // Los factores con su color de variable: temperatura carmín, concentración naranja, superficie verde, Eₐ turquesa.
  assert.match(P.dibujar(C.escena(val('temperatura'))), /fill="var\(--c-h\)"[^>]*>75 °C</);
  assert.match(P.dibujar(C.escena(val('concentracion'))), /fill="var\(--c-o\)"[^>]*>8 A \+ 8 B</);
  assert.match(P.dibujar(C.escena(val('superficie'))), /fill="var\(--c-d\)"[^>]*>sólido entero</);
  assert.match(P.dibujar(C.escena(val('catalizador', { cat: 'si' }))), /fill="var\(--c-i\)"[^>]*>Eₐ 3 kJ\/mol</);
});

test('la barrera: una partícula por bola del motor, Eₐ, RT y cuántas pasaron', () => {
  for (const [cat, T] of [['no', 25], ['si', 150]]) {
    const d = C.escena(val('barrera', { cat, T, t: 7 })), s = P.dibujar(d), B = d.barrera;
    assert.equal(cuenta(s, /class="kit-bola"/g), B.bolas.length);
    assert.ok(s.includes(`>Eₐ = ${Kit.formatear(B.alto, 0)} kJ/mol<`));
    assert.ok(s.includes(`>energía típica ${Kit.formatear(B.rt, 1)} kJ/mol<`));
    assert.ok(s.includes(`>pasaron ${B.pasan} de ${B.lanzadas}<`));
    assert.match(P.alt(d), new RegExp(`pasaron ${B.pasan} de ${B.lanzadas}`));
    assert.doesNotMatch(s, /NaN|undefined/);
  }
});

test('las partículas no usan colores de variable; los objetos son dibujo de prueba', () => {
  const s = P.dibujar(C.escena(val('temperatura', { t: 12 })));
  for (const m of s.match(/<circle [^>]*class="kit-part[^"]*"/g)) assert.doesNotMatch(m, /--c-[a-z]/);
  assert.match(s, /data-prueba="1"/);
  for (const c of Object.values(P.TONO)) assert.match(c, /^#[0-9a-f]{6}$/);
});

test('girar no cambia la figura: conserva las distancias', () => {
  const p = [0.3, -0.7, 0.9], q = P.girar(p, 37, -22);
  assert.ok(Math.abs(Math.hypot(...p) - Math.hypot(...q)) < 1e-12);
  const a = [0.1, 0.2, 0.3], b = [-0.4, 0.5, 0.2], ga = P.girar(a, 120, 40), gb = P.girar(b, 120, 40);
  assert.ok(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - Math.hypot(ga[0] - gb[0], ga[1] - gb[1], ga[2] - gb[2])) < 1e-12);
});

test('la animación mueve sin rearmar: t no cambia la forma; un control sí', () => {
  for (const caso of C.CASOS) {
    const f0 = P.forma(C.escena(val(caso, { t: 0 })));
    assert.equal(P.forma(C.escena(val(caso, { t: 9.5 }))), f0);
    assert.notEqual(P.forma(C.escena(val(caso, { t: 0, T: 150 }))), f0);
  }
});

test('los átomos de una partícula: A tiene punta y cola, C junta A con B', () => {
  assert.deepEqual(P.atomos({ tipo: 'A', pos: [0, 0, 0], eje: [1, 0, 0] }).map(a => a.tono), ['punta', 'cola']);
  assert.deepEqual(P.atomos({ tipo: 'C', pos: [0, 0, 0], eje: [1, 0, 0], nace: 1 }).map(a => a.tono), ['cola', 'punta', 'B']);
  assert.ok(P.atomos({ tipo: 'A', pos: [0, 0, 0], eje: [1, 0, 0] })[0].p[0] > 0, 'la punta reactiva va hacia el eje');
});

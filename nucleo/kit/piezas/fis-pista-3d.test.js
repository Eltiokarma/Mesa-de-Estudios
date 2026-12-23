// Pruebas de la pieza «fis-pista-3d» (Mesa 1.0): el respaldo plano y el alt muestran lo que calcula el motor de la pista
// (plantillas/energia/motor.js) a través de la mesa «La pista» de fisica.trabajo-y-energia, en cada una de sus pistas;
// girar no cambia la figura; el arrastre lee la altura del dedo; la escena cabe en el presupuesto de docs/3d.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-pista-3d.js');
const M = require('../../../plantillas/energia/motor.js');
const U = require('../../../contenido/teoria/fisica/trabajo-y-energia.js');

const mesa = U.laboratorio.find(m => m.id === 'pista');
const PISTAS = mesa.controles.find(c => c.id === 'pista').opciones.map(o => o.valor);
const base = { pista: 'lomas', h: 4, mu: 0.2, m: 2, t: 0 };
const datos = v => mesa.dibujo(Object.assign({}, base, v)).datos;

test('se registra en el kit con su parte viva', () => {
  assert.equal(Kit.piezas['fis-pista-3d'], P);
  assert.equal(typeof P.montar, 'function');
});

test('seis pistas: las dos lomas y las cinco del motor', () => {
  assert.deepEqual(PISTAS, ['lomas', ...M.FORMAS]);
});

test('la caja y las barras siguen al motor en cada pista: las energías suman m·g·h', () => {
  for (const pista of PISTAS) for (const v of [{ t: 0 }, { t: 1.1 }, { t: 3.7, mu: 0.3 }, { t: 9, m: 5, h: 2.6 }]) {
    const val = Object.assign({}, base, { pista }, v), e = M.pista({ forma: pista, m: val.m, h: val.h, mu: val.mu, hasta: 14 }).en(val.t), d = datos(val);
    assert.ok(Math.abs(d.caja.x - e.x) < 1e-12 && Math.abs(d.caja.y - e.y) < 1e-12, `${pista}: la caja donde dice el motor`);
    const suma = d.barras.reduce((s, b) => s + b.alto, 0);
    assert.ok(Math.abs(suma - val.h) < 1e-9, `${pista}: las barras suman h (${suma})`);
    assert.ok(Math.abs(d.barras[0].alto - e.y) < 1e-9, `${pista}: la barra de E_PG mide la altura de la caja`);
    assert.equal(d.barras.length, pista === 'resorte' ? 4 : 3);
    const js = d.barras.reduce((s, b) => s + parseInt(b.valor, 10), 0);
    assert.equal(js, Math.round(val.m * 10 * val.h), `${pista}: los joules de los rótulos suman el total`);
  }
});

test('el respaldo dibuja cada pista, la caja de prueba, la línea de partida y sus barras con joules', () => {
  for (const pista of PISTAS) {
    const s = P.dibujar(datos({ pista, t: 1.1 }));
    assert.match(s, /^<svg/);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${pista}: sin NaN`);
    assert.match(s, /class="kit-pista"/);
    assert.match(s, /class="kit-caja" data-prueba="1"/);
    assert.match(s, /class="kit-nivel"/);
    assert.match(s, /class="kit-aspero"/);
    assert.equal((s.match(/ J<\/text>/g) || []).length, pista === 'resorte' ? 4 : 3);
  }
  assert.match(P.dibujar(datos({})), /μₖ = 0,2/);
  assert.doesNotMatch(P.dibujar(datos({ mu: 0 })), /kit-aspero/);
  assert.match(P.dibujar(datos({ pista: 'resorte' })), /class="kit-resorte"/);
  assert.match(P.dibujar(datos({ pista: 'rizo' })), /R = 1,6 m/);
});

test('al empezar todo es potencial; al final, todo es calor', () => {
  assert.match(P.alt(datos({ t: 0 })), /potencial 80 J, cinética 0 J, calor 0 J: suman 80 J/);
  assert.match(P.alt(datos({ t: 12, mu: 0.5 })), /potencial 0 J, cinética 0 J, calor 80 J/);
  assert.match(P.alt(datos({ pista: 'meseta', h: 3.8, t: 12 })), /\(meseta\)/);
});

test('el resorte se encoge con la compresión que da el motor', () => {
  const p = M.pista({ forma: 'resorte', m: 2, h: 4, mu: 0.2, hasta: 14 });
  let t = 0, ee = 0; for (let x = 0; x < 6; x += 0.1) { const e = p.en(x); if (e.Ee > ee) { ee = e.Ee; t = Math.round(x * 10) / 10; } }
  const d = datos({ pista: 'resorte', t }), libre = P.helice(datos({ pista: 'resorte', t: 0 }))[0][0], ahora = P.helice(d)[0][0];
  assert.ok(ahora > libre + 0.3, `el extremo libre se movió ${ahora - libre} m`);
});

test('girar conserva el largo (la vista no cambia la figura)', () => {
  const v = [0.7, -0.2, 1.1], g = P.girar(v, 40, -25);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  assert.equal(P.forma(datos({ t: 0 })), P.forma(datos({ t: 3, h: 2.2, m: 4 })), 'mover la caja no rearma la escena');
  assert.notEqual(P.forma(datos({ mu: 0 })), P.forma(datos({ mu: 0.4 })));
  assert.notEqual(P.forma(datos({})), P.forma(datos({ pista: 'rizo' })), 'otra pista sí rearma');
});

test('arrastrar la caja: la altura del dedo sobre el plano de la pista, dentro de los límites', () => {
  const d = datos({}), rayo = y => ({ origin: { x: 0, y: y * 0.4 - 0.55, z: 5 }, direction: { x: 0, y: 0, z: -1 } });
  const r = P.arrastrar(null, rayo(3), d);
  assert.ok(Math.abs(r.h - 3) < 1e-9 && r.t === 0);
  assert.deepEqual(P.arrastrar(null, rayo(9), d), { h: 5, t: 0 });
  assert.deepEqual(P.arrastrar(null, rayo(-1), d), { h: 1, t: 0 });
  assert.equal(P.arrastrar(null, { origin: { x: 0, y: 0, z: 5 }, direction: { x: 1, y: 0, z: 0 } }, d), null);
});

test('cada pista cabe en el presupuesto de docs/3d.md', () => {
  for (const pista of PISTAS) assert.ok(P.mallas(datos({ pista })) <= 60, pista);
});

test('el mundo (cielo, arena, pista, caja) no se parece a ningún color de variable, en claro ni en oscuro (regla 4)', () => {
  const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const oklab = h => { const [r, g, b] = lin(h);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
  const dist = (a, b) => Math.hypot(...oklab(a).map((x, i) => x - oklab(b)[i]));
  const VARS = { claro: ['#c02a5c', '#07746e', '#a95300', '#2d2340'], oscuro: ['#f17384', '#3dcdc3', '#f0a04a', '#f1ebf7'] };
  for (const tema of ['claro', 'oscuro']) for (const que of ['pista', 'caja', 'cuerpo', 'arena']) for (const v of VARS[tema]) {
    const c = P.MUNDO[tema][que];
    assert.ok(dist(c, v) >= 0.1, `${tema}: ${que} ${c} queda a ${dist(c, v).toFixed(3)} de ${v}`);
  }
});

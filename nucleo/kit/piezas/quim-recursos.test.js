// Pruebas de la pieza «quim-recursos»: lo que se cuenta en el dibujo es lo que dan sus funciones; y las comunes del kit.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
require('./quim-particulas.js'); require('./quim-composicion.js');
const P = require('./quim-recursos.js');
const cuenta = (s, c) => (s.match(new RegExp(`class="[^"]*\\b${c}\\b(?!-)`, 'g')) || []).length;
const FR = [{ n: 'gases', a: null, b: 30 }, { n: 'gasolina', a: 30, b: 200 }, { n: 'queroseno', a: 150, b: 275 }, { n: 'diésel', a: 250, b: 350 }, { n: 'residuo', a: 350, b: null }];
const TODOS = [];
for (let T = 0; T <= 400; T += 25) TODOS.push({ modo: 'torre', fracciones: FR, T });
for (const partes of [['separa'], ['separa', 'craquea'], ['craquea']]) for (const duda of [false, true]) TODOS.push({ modo: 'moleculas', partes, duda });
for (let oct = 80; oct <= 100; oct += 5) for (const pide of [85, 90, 95]) TODOS.push({ modo: 'motor', oct, pide, nombre: 'motor B' });
TODOS.push({ modo: 'patrones', cols: [{ oct: 100, titulo: 'vale 100', desde: 1 }, { oct: 0, titulo: 'vale 0', desde: 2 }] });
for (const objeto of ['hornilla', 'brasa', 'mena']) TODOS.push({ modo: 'sobre', objeto, base: { pieza: 'quim-composicion', datos: { filas: [{ titulo: 'a', tramos: [{ valor: 2, texto: '2 %', color: 'o' }, { valor: 98, texto: 'roca' }] }] } } });
TODOS.push({ modo: 'ruta', filas: [[{ icono: 'roca', a: 'mena', b: '1 % Cu', color: 'o' }, { icono: 'celda', a: 'refinación', desde: 2 }]] }, { modo: 'ficha', titulo: 'Gasohol regular', lineas: [['Octano', 'mínimo 91']] }, { modo: 'vela' }, { modo: 'tonelada', lado: 0.0945, metal: 'cobre' });

test('se registra en el kit', () => assert.equal(Kit.piezas['quim-recursos'], P));
test('comunes: sana, pura, con alt, sin colores fijos y con letra de 14 px o más', () => {
  for (const d of TODOS) for (let corte = 0; corte <= 4; corte++) {
    const s = P.dibujar(d, { corte });
    assert.ok(!/NaN|undefined|null|Infinity/.test(s), JSON.stringify(d)); assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s)); assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(s));
    for (const [, t] of s.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14);
    assert.equal(s, P.dibujar(d, { corte })); assert.match(s, /aria-label="[^"]{20,}"/);
    assert.equal((s.match(/<svg/g) || []).length, 1, 'la franja no anida otro <svg>');
    assert.equal(/viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(s)[1], /viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(P.dibujar(d, { corte: 0 }))[1], 'el alto no cambia con el paso');
  }
});
test('torre: los tramos marcados son los que cubren la temperatura, y su alto es proporcional al intervalo', () => {
  for (let T = 0; T <= 400; T += 5) { const n = FR.filter(x => (x.a === null || T >= x.a) && (x.b === null || T <= x.b)).length; assert.equal(cuenta(P.dibujar({ modo: 'torre', fracciones: FR, T }), 'rec-activo'), n, `${T}`); assert.ok(Math.abs(P.tDe(P.yDe(T)) - T) < 1e-9); }
  const altos = [...P.dibujar({ modo: 'torre', fracciones: FR, T: 0 }).matchAll(/class="rec-tramo[^>]*?\sheight="([\d.]+)"/g)].map(m => +m[1]);
  assert.ok(Math.abs(altos[1] / altos[3] - 170 / 100) < 0.01);
});
test('destilar no crea ni rompe cadenas: las que salen son las que entraron', () => {
  const largos = s => [...s.matchAll(/data-c="(\d+)"/g)].map(m => +m[1]);
  const d = { modo: 'moleculas', partes: ['separa'] }, antes = largos(P.dibujar(d, { corte: 1 })), todo = largos(P.dibujar(d, { corte: 2 }));
  const orden = l => l.slice().sort((a, b) => a - b).join(); assert.equal(orden(todo.slice(antes.length)), orden(antes)); assert.equal(antes.length, 6);
});
test('craquear conserva los carbonos y cambia las cadenas', () => {
  const l = [...P.dibujar({ modo: 'moleculas', partes: ['craquea'] }, { corte: 4 }).matchAll(/data-c="(\d+)"/g)].map(m => +m[1]); assert.deepEqual(l, [10, 8, 2]);
});
test('motor: golpea si el octanaje es menor que el que pide, y la mezcla patrón cuenta 5 % por círculo', () => {
  for (const d of TODOS.filter(x => x.modo === 'motor')) { const s = P.dibujar(d); assert.equal(cuenta(s, 'rec-golpe') > 0, d.oct < d.pide); assert.equal(/>golpea</.test(s), d.oct < d.pide); assert.equal(5 * cuenta(s, 'rec-iso'), d.oct); assert.equal(cuenta(s, 'rec-iso') + cuenta(s, 'rec-hep'), 20); }
});
test('tonelada: los lados guardan la razón pedida', () => {
  const s = P.dibujar({ modo: 'tonelada', lado: 0.0945, metal: 'cobre' }), l = [...s.matchAll(/data-l="([\d.]+)"/g)].map(m => +m[1]); assert.ok(Math.abs(l[1] / l[0] - 0.0945) < 0.001);
});
test('ningún rótulo sale del lienzo', () => {
  const T = require('../trazo.js');
  for (const d of TODOS) for (const [, x, y, resto, t] of P.dibujar(d, { corte: 4 }).matchAll(/<text[^>]* x="([-\d.]+)" y="([-\d.]+)"([^>]*)>([^<]*)</g)) { const w = T.ancho(t, 14, /font-weight="[67]00"/.test(resto) ? 700 : 400), a = /text-anchor="(\w+)"/.exec(resto), i = !a ? +x : a[1] === 'end' ? +x - w : +x - w / 2; assert.ok(i >= -1 && i + w <= 321, `${d.modo}: ${t}`); }
});

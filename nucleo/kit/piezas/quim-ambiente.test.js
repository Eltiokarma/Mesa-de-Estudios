// Pruebas de la pieza «quim-ambiente»: lo que se cuenta en el dibujo es lo que dan sus funciones; y las comunes del kit.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./quim-ambiente.js');
const cuenta = (s, c) => (s.match(new RegExp(`class="[^"]*\\b${c}\\b(?!-)`, 'g')) || []).length;
function sana(svg) {
  assert.ok(!/NaN|undefined|null|Infinity/.test(svg), (svg.match(/.{30}(NaN|undefined|null|Infinity).{10}/) || [''])[0]);
  assert.ok(!/#[0-9a-f]{3,6}\b/i.test(svg), 'sin colores fijos');
  assert.ok(!/<script|\son[a-z]+\s*=|\sid=/i.test(svg));
  for (const [, t] of svg.matchAll(/font-size="([\d.]+)"/g)) assert.ok(+t >= 14, `texto de ${t}`);
  for (const [, c] of svg.matchAll(/var\(--c-([a-z])\)/g)) assert.ok('oihdf'.includes(c));
}
const TODOS = [];
for (const dosis of ['nada', 'poca', 'justa']) for (const etapa of [1, 2, 3]) for (const lupa of [null, 'activos', 'inactivos']) TODOS.push({ modo: 'planta', dosis, etapa, lupa });
for (const nutrientes of ['pocos', 'regular', 'muchos']) for (let semana = 0; semana <= 6; semana += 0.5) TODOS.push({ modo: 'lago', nutrientes, semana });
for (const a of [1, 3]) for (let k = 1; k <= 10; k++) TODOS.push({ modo: 'cubo', a, k });
test('se registra en el kit', () => assert.equal(Kit.piezas['quim-ambiente'], P));
test('comunes: sana, pura y con alt', () => {
  for (const d of TODOS) { const s = P.dibujar(d); sana(s); assert.equal(s, P.dibujar(d)); assert.match(s, /aria-label="[^"]{20,}"/); }
  for (let c = 0; c <= 5; c++) sana(P.dibujar({ modo: 'lago', escena: true }, { corte: c }));
});
test('planta: los 24 granos se conservan y los que salen se cuentan en el vaso', () => {
  for (const d of TODOS.filter(x => x.modo === 'planta')) {
    const p = P.planta(d), s = P.dibujar(d);
    assert.equal(p.asentados + p.filtrados + p.enAgua, 24); assert.equal(4 * p.flocs + p.sueltos, 24);
    assert.equal(cuenta(s, 'amb-sale'), d.etapa === 3 ? p.enAgua : 0);
    // Cada grano se dibuja una sola vez en toda la planta, en cualquier etapa (auditoría, 23 dic).
    assert.equal(cuenta(s, 'amb-floculo'), p.flocs, JSON.stringify(d)); assert.equal(cuenta(s, 'amb-grano'), 24, JSON.stringify(d));
    assert.equal(cuenta(s, 'amb-microbio'), d.lupa ? 5 : 0);
  }
  assert.deepEqual(['nada', 'poca', 'justa'].map(dosis => P.planta({ dosis, etapa: 3 }).enAgua), [24, 12, 0]);
});
test('lago: las algas se cuentan; el fondo se tapa solo con muchos nutrientes', () => {
  for (const d of TODOS.filter(x => x.modo === 'lago')) { const s = P.dibujar(d), m = P.algas(d.nutrientes, d.semana); assert.equal(cuenta(s, 'amb-alga'), m); assert.equal(cuenta(s, 'amb-fondo') === 1, P.seVe(m)); assert.equal(cuenta(s, 'amb-pez'), 3); assert.equal(cuenta(s, 'amb-o2'), 0); }
  assert.ok(P.seVe(P.algas('pocos', 6)) && P.seVe(P.algas('regular', 6)) && !P.seVe(P.algas('muchos', 4)));
  assert.deepEqual([3, 4, 5].map(corte => cuenta(P.dibujar({ modo: 'lago', escena: true }, { corte }), 'amb-o2')), [10, 3, 1]);
});
test('planta y cubo por pasos: el corte del estado manda', () => {
  const D = { modo: 'planta', dosis: 'justa', escena: true };
  assert.deepEqual([1, 2, 3, 4, 5].map(corte => cuenta(P.dibujar(D, { corte }), 'amb-microbio')), [0, 0, 0, 5, 5]);
  assert.match(P.dibujar(D, { corte: 5 }), /inactivados/); for (let corte = 0; corte <= 5; corte++) { sana(P.dibujar(D, { corte })); assert.match(P.dibujar(D, { corte }), /viewBox="0 0 320 250"/); }
  assert.deepEqual([1, 2, 3].map(corte => cuenta(P.dibujar({ modo: 'cubo', a: 1, serie: [1, 10, 10] }, { corte }), 'amb-corte')), [0, 54, 54]);
});
test('cubo: la barra mide el área, el volumen no se mueve y los cortes son 6(k − 1)', () => {
  const ancho = (s, c) => +new RegExp(`class="${c}"[^>]*?\\swidth="([\\d.]+)"`).exec(s)[1];
  const base = P.dibujar({ modo: 'cubo', a: 1, k: 1 });
  for (let k = 1; k <= 10; k++) { const s = P.dibujar({ modo: 'cubo', a: 1, k }); assert.equal(P.areaCubo(1, k), k ** 3 * 6 / k ** 2 > 0 ? 6 * k : 0); assert.ok(Math.abs(ancho(s, 'amb-area') / ancho(base, 'amb-area') - k) < 0.01); assert.equal(ancho(s, 'amb-volumen'), ancho(base, 'amb-volumen')); assert.equal(cuenta(s, 'amb-corte'), 6 * (k - 1)); assert.ok(Math.abs(P.extremo({ a: 1, k }).x - 14 - ancho(s, 'amb-area')) < 0.01); }
});
test('lago por pasos: el desagüe, las algas muertas y las bacterias llevan su rótulo (lector en frío, 23 dic)', () => {
  const D = { modo: 'lago', escena: true }, s = c => P.dibujar(D, { corte: c });
  assert.match(s(1), /desagüe: nitratos y fosfatos/); assert.doesNotMatch(s(2), /algas muertas|bacterias/);
  assert.match(s(3), />algas muertas</); assert.doesNotMatch(s(3), />bacterias</); assert.match(s(4), />bacterias</);
  for (let c = 0; c <= 5; c++) assert.match(s(c), /viewBox="0 0 320 236"/);
});

// Pruebas del motor nucleo/recursos3d.js. Los valores esperados están calculados a mano.
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('./recursos3d.js');
const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('torre: qué hierve en cada plato, con los traslapes', () => {
  assert.deepEqual(R.hierven(0), ['gases']);
  assert.deepEqual(R.hierven(100), ['gasolina']);
  assert.deepEqual(R.hierven(175), ['gasolina', 'queroseno']);
  assert.deepEqual(R.hierven(225), ['queroseno']);
  assert.deepEqual(R.hierven(275), ['queroseno', 'diésel']);
  assert.deepEqual(R.hierven(350), ['diésel', 'residuo']);
  assert.ok(R.yDe(30) > R.yDe(350), 'arriba, lo más frío');
});
test('torre: en el plato se recoge lo que se condensa; los gases salen por arriba y el residuo por el fondo', () => {
  // A mano, con los intervalos de la idea 1 (gases hasta 30, gasolina 30–200, queroseno 150–275, diésel 250–350, residuo
  // sobre 350 °C): los gases nunca se condensan en la torre y el residuo nunca se evapora, así que ninguno «se recoge».
  const p = T => R.enPlato(T);
  assert.deepEqual(p(0), { recogen: [], arriba: true, fondo: false });
  assert.deepEqual(p(25), { recogen: [], arriba: true, fondo: false });
  assert.deepEqual(p(50).recogen, ['gasolina']);
  assert.deepEqual(p(175).recogen, ['gasolina', 'queroseno']);
  assert.deepEqual(p(225).recogen, ['queroseno']);
  assert.deepEqual(p(250).recogen, ['queroseno', 'diésel']);
  assert.deepEqual(p(300).recogen, ['diésel']);
  assert.deepEqual(p(350), { recogen: ['diésel'], arriba: false, fondo: false });
  assert.deepEqual(p(375), { recogen: [], arriba: false, fondo: true });
  assert.deepEqual(p(400), { recogen: [], arriba: false, fondo: true });
  // En cada temperatura del control (de 25 en 25) hay algo que señalar, y los tanques marcados son esos.
  for (let T = 0; T <= 400; T += 25) {
    const e = R.escena({ caso: 'torre', T }), q = p(T);
    assert.deepEqual(e.datos.activos, q.arriba ? ['gases'] : q.fondo ? ['residuo'] : q.recogen, `${T} °C`);
    assert.ok(e.datos.activos.length >= 1 && e.datos.activos.length <= 2);
    assert.ok(!/hierv/.test(e.datos.alt), e.datos.alt);
  }
  assert.match(R.escena({ caso: 'torre', T: 400 }).datos.alt, /A 400 °C el residuo sigue líquido y sale por el fondo\./);
  assert.match(R.escena({ caso: 'torre', T: 0 }).datos.alt, /A 0 °C nada se condensa: los gases salen por arriba\./);
});
test('torre: los cinco tanques quedan por delante o a los lados, y separados entre sí', () => {
  // Tanque de radio 0,42 (0,5 cuando se marca) a 1,9 del eje. Los vecinos más juntos (gases y diésel, a 30°) distan
  // 2 · 1,9 · sen(15°) = 0,98: más que 0,42 + 0,5 = 0,92, así que no se tocan ni con uno marcado.
  assert.deepEqual(R.GRADOS, [35, 100, -80, 65, -35]);
  for (const g of R.GRADOS) assert.ok(Math.abs(g) <= 100);
  for (const a of R.SALIDA) for (const b of R.SALIDA) if (a !== b) assert.ok(Math.hypot(a.tanque[0] - b.tanque[0], a.tanque[2] - b.tanque[2]) > 0.92);
});
test('los intervalos son los de la teoría de la unidad', () => {
  require('./kit/piezas/recta.js');
  const u = require('../contenido/teoria/quimica/recursos-naturales.js'), m = u.laboratorio.find(x => x.id === 'dos-platos');
  for (let T = 0; T <= 400; T += 5) assert.equal(m.lectura({ a: T, b: T })[0].split(': ')[1], R.hierven(T).join(', '), `${T} °C`);
});
test('flotación: 1 000 kg al 2 % con 90 % dan 18 kg y pierden 2; suben 9 de 10 granos', () => {
  const e = R.escena({ caso: 'flotacion', w: 2, r: 90, t: 1 });
  cerca(e.roca, 20); cerca(e.sale, 18); cerca(e.pierde, 2);
  const min = e.datos.bolas.filter(b => b.mat === 'mineral');
  assert.equal(min.length, 10);
  assert.equal(min.filter(b => b.p[1] > 1.8).length, 9);
});
test('flotación: el cubo de 8 kg tiene el doble de lado que el de 1 kg', () => {
  const l = (w, r) => R.escena({ caso: 'flotacion', w, r, t: 0 }).datos.cajas[0].tam[0];
  cerca(l(8, 100) / l(1, 100), 2);
});
test('electrorrefinación: a la mitad del tiempo se deposita la mitad, y lo que pierde el ánodo lo gana el cátodo', () => {
  const a = R.escena({ caso: 'refino', w: 2, r: 90, t: 0 }), b = R.escena({ caso: 'refino', w: 2, r: 90, t: 0.5 });
  cerca(a.dep, 0); cerca(b.dep, 9);
  for (let i = 0; i < 6; i += 2) cerca(a.datos.cajas[i].tam[0] - b.datos.cajas[i].tam[0], b.datos.cajas[i + 1].tam[0] - a.datos.cajas[i + 1].tam[0]);
  // Caso más cargado de la mesa (ley 3 %, recuperación 100 %: 30 kg): el ánodo baja de 0,42 a 0,42 − 0,36 = 0,06.
  cerca(R.escena({ caso: 'refino', w: 3, r: 100, t: 1 }).datos.cajas[0].tam[0], 0.06);
});
test('alto horno: 2 Fe, 3 C y 6 O en todo momento; al final cada C tiene dos O y los Fe están abajo', () => {
  for (const t of [0, 0.3, 0.5, 0.6, 1]) {
    const n = {}; R.escena({ caso: 'horno', t }).datos.bolas.forEach(b => { n[b.e] = (n[b.e] || 0) + 1; });
    assert.deepEqual(n, { Fe: 2, C: 3, O: 6 });
  }
  const b = R.escena({ caso: 'horno', t: 1 }).datos.bolas, dist = (p, q) => Math.hypot(...p.map((x, i) => x - q[i]));
  for (const c of b.filter(x => x.e === 'C')) assert.equal(b.filter(x => x.e === 'O' && dist(x.p, c.p) < 0.2).length, 2);
  for (const x of b.filter(x => x.e === 'Fe')) assert.ok(x.p[1] < 0.5);
});

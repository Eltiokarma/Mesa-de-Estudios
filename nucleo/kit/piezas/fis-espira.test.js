// Pruebas de la pieza «fis-espira»: los tres montajes dibujan sin NaN ni colores fijos, el texto mide 14 o más,
// el alto no cambia, la barra cae sobre su metro de la regla y los cortes de la corriente siguen el sentido pedido.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-espira.js');

const IMAN = s => ({ modo: 'iman', iman: { x: 0.5, polo: 'N', mueve: 'acerca' }, corriente: s, inducido: 'izq' });
const BARRA = x => ({ modo: 'barra', barra: { largo: 10, x, l: 0.5, sentido: 'entra', v: 2, corriente: 'arriba', brillo: 0.5 }, rotulo: 'ε = 1 V' });
const TRAFO = { modo: 'transformador', bobinas: { np: 100, ns: 400, vp: '220 V', vs: '880 V' } };

test('se registra en el kit', () => assert.equal(Kit.piezas['fis-espira'], P));

test('sin NaN, undefined ni hex; texto de 14 o más; alto fijo; puro', () => {
  const altos = new Set();
  for (const d of [IMAN('horario'), IMAN(null), BARRA(0), BARRA(10), TRAFO, { modo: 'iman' }, { modo: 'barra' }, { modo: 'transformador' }]) {
    const s = P.dibujar(d, {});
    assert.ok(!/NaN|undefined|Infinity/.test(s));
    assert.ok(!/#[0-9a-f]{3,6}\b/i.test(s), 'solo tokens de color');
    for (const m of s.matchAll(/font-size="(\d+)"/g)) assert.ok(+m[1] >= 14);
    altos.add(s.match(/viewBox="0 0 320 (\d+)"/)[1]);
    assert.equal(s, P.dibujar(d, {}));
    assert.ok(P.alt(d).length > 20);
  }
  assert.equal(altos.size, 1);
});

test('fidelidad: la barra cae sobre la rayita de su metro', () => {
  for (const x of [0, 2, 4, 10]) {
    const s = P.dibujar(BARRA(x));
    const xb = +s.match(/<rect x="([\d.]+)" y="38" width="8"/)[1] + 4;
    const reg = s.match(/<g class="kit-regla">(.*?)<\/g>/)[1];
    const ray = [...reg.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="\1"/g)].map(m => +m[1]);
    assert.ok(ray.some(r => Math.abs(r - xb) < 1), `x = ${x}`);
  }
});

test('horario visto desde el imán: ⊙ arriba y ⊗ abajo; antihorario al revés', () => {
  const punto = s => [...s.matchAll(/<circle cx="236" cy="([\d.]+)" r="2.4"/g)].map(m => +m[1]);
  assert.deepEqual(punto(P.dibujar(IMAN('horario'))), [48]);
  assert.deepEqual(punto(P.dibujar(IMAN('antihorario'))), [152]);
});

test('barra con escalaV: la flecha de v crece con la rapidez y geometria la ubica', () => {
  const Pz = require('./fis-espira.js');
  const d = v => ({ modo: 'barra', barra: { largo: 10, x: 6, l: 0.5, v, escalaV: 18 } });
  const punta = v => +Pz.dibujar(d(v)).match(/<path d="M([\d.]+) 24L/)[1];
  for (const v of [2, 5, -3]) {
    const g = Pz.geometria(d(v)), p = g.puntaV(v);
    assert.ok(Math.abs(g.vDe(p) - v) < 1e-9, 'vDe(puntaV(v)) = v');
    assert.ok(p.x > 0 && p.x < 320);
  }
  assert.ok(Pz.geometria(d(5)).puntaV(5).x > Pz.geometria(d(2)).puntaV(2).x);
  // Sin escalaV la flecha no cambia (dato opcional).
  const sin = { modo: 'barra', barra: { largo: 10, x: 6, l: 0.5, v: 2 } };
  assert.equal(Pz.dibujar(sin), Pz.dibujar(JSON.parse(JSON.stringify(sin))));
  assert.match(Pz.dibujar(sin), /<path d="M240.4 24L/, 'sin escalaV, la flecha mide 30 px como antes');
  assert.equal(punta(5), Pz.geometria(d(5)).puntaV(5).x, 'la punta dibujada es la de geometria');
});

// Etapa 19 (Inducción electromagnética): dos opciones nuevas, que no cambian lo que se dibujaba sin ellas.
test('opciones F y colores.V: la flecha F aparece solo si se pide, y los voltajes del transformador toman colores.V', () => {
  const sin = P.dibujar(BARRA(4)), con = P.dibujar({ ...BARRA(4), barra: { ...BARRA(4).barra, F: true } });
  assert.ok(!/>F</.test(sin) && />F</.test(con), 'la F solo con barra.F');
  assert.equal(P.dibujar(BARRA(4)), sin, 'sin F, igual que antes');
  const naranja = P.dibujar({ ...TRAFO, colores: { V: 'o' } });
  assert.ok(/var\(--c-o\)[^<]*>220 V|fill="var\(--c-o\)"/.test(naranja), 'vp y vs en naranja con colores.V');
  assert.ok(!/NaN|undefined/.test(naranja));
});

test('transformador: cada bobina tiene al menos dos vueltas dibujadas, y la de arriba y la de abajo tocan sus cables (23 dic)', () => {
  for (const [np, ns] of [[1000, 100], [100, 1000], [400, 100], [200, 200]]) {
    const svg = P.dibujar({ modo: 'transformador', bobinas: { np, ns, vp: '220 V' } });
    for (const x of [112, 208]) {
      const ys = [...svg.matchAll(new RegExp(`<ellipse cx="${x}" cy="([\\d.]+)"`, 'g'))].map(m => +m[1]);
      assert.ok(ys.length >= 2, `${np}/${ns}: la bobina en x = ${x} tiene ${ys.length} vuelta(s)`);
      assert.equal(Math.min(...ys), 56, `${np}/${ns}: la vuelta de arriba no toca su cable`);
      assert.equal(Math.max(...ys), 144, `${np}/${ns}: la vuelta de abajo no toca su cable`);
    }
  }
});

test('barra: la regla dice «m» y el rótulo de ℓ no toca el foco, aunque la barra esté cerca de él (23 dic)', () => {
  for (const x of [0.5, 1, 2, 4, 8]) {
    const svg = P.dibujar({ modo: 'barra', barra: { largo: 10, x, l: 0.5, v: 2, sentido: 'entra', corriente: 'arriba' } });
    assert.match(svg, />m<\/text>/, 'la regla no dice su unidad');
    const t = (svg.match(/<text[^>]*>ℓ = 0,5 m<\/text>/) || [])[0];
    assert.ok(t, `x = ${x}: no encontré el rótulo de ℓ`);
    const xs = +t.match(/ x="([\d.]+)"/)[1], ancla = (t.match(/text-anchor="(\w+)"/) || [, 'start'])[1];
    const ancho = require('../trazo.js').ancho('ℓ = 0,5 m');
    const izq = ancla === 'end' ? xs - ancho : xs;
    assert.ok(izq > 56 + 14 + 10, `x = ${x}: el rótulo de ℓ empieza en ${izq.toFixed(0)}, encima del foco`);
  }
});

test('barra: con regla: false no se dibuja la regla de metros (mesa con la barra fija; segunda auditoría, 23 dic)', () => {
  const d = { modo: 'barra', barra: { largo: 10, x: 4, l: 0.6, v: 3, sentido: 'entra', corriente: 'arriba' } };
  assert.match(P.dibujar(d), /class="kit-regla"/);
  const sin = P.dibujar({ ...d, barra: { ...d.barra, regla: false } });
  assert.ok(!/class="kit-regla"/.test(sin) && !/>m<\/text>/.test(sin), 'la regla sigue ahí');
  assert.match(sin, /ℓ = 0,6 m/);
});

test('barra: la «v» va en la cola de la flecha, lejos de su punta (donde va el círculo del arrastre)', () => {
  for (const v of [-5, -1, 1, 2, 5]) {
    const d = { modo: 'barra', barra: { largo: 10, x: 4, l: 0.5, v, escalaV: 14, sentido: 'entra' } };
    const svg = P.dibujar(d), g = P.geometria(d), punta = g.puntaV(v);
    const m = svg.match(/<text[^>]*x="([\d.]+)"[^>]*>v<\/text>/);
    assert.ok(m, 'sin rótulo de v');
    assert.ok(Math.abs(+m[1] - punta.x) > 30, `v = ${v}: la «v» queda a ${Math.abs(+m[1] - punta.x)} px de la punta`);
    assert.ok(Math.sign(+m[1] - g.xb) === -Math.sign(v), 'la «v» no está del lado de la cola');
  }
});

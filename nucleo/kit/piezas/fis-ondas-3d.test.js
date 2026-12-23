// Pruebas de la pieza «fis-ondas-3d»: el respaldo plano y el alt muestran lo que calcula plantillas/ondas/motor.js
// (mesa3d), con los datos que arma la mesa «Cinco ondas»; girar no cambia la onda; la forma no cambia con t (así la
// animación solo mueve); presupuesto de mallas; los colores de objeto no se confunden con los de variable.
const test = require('node:test');
const assert = require('node:assert/strict');
const Kit = require('../kit.js');
const P = require('./fis-ondas-3d.js');
const M = require('../../../plantillas/ondas/motor.js');

// Los datos como los arma la mesa «Cinco ondas» (contenido/teoria/fisica/ondas-mecanicas.js): todo sale del motor.
const ESC = { soga: 0.8, dos: 0.8, resorte: 1.15, estanque: 1.2, fija: 1.5 }, ALTO = { soga: 4, dos: 4, resorte: 1, estanque: 4, fija: 4 };
const m_ = x => `${Kit.formatear(x, 2)} m`;
function datos(o) {
  const val = Object.assign({ caso: 'soga', f: 1, A: 6, t: 0 }, o), c = val.caso;
  const r = M.mesa3d({ caso: c, f: val.f, A: val.A / 100, t: val.t });
  return { caso: c, A: val.A / 100, escala: ESC[c], alto: ALTO[c], largo: r.medio.largo, radio: r.medio.radio,
    perfil: r.perfil, espiras: r.espiras, compresiones: r.compresiones, envolvente: r.envolvente, nodos: r.nodos, union: r.union, fuente: r.fuente, P: r.P,
    marcas: r.marcas.map(m => Object.assign({}, m, { texto: `λ = ${m_(m.a - m.de)}` })),
    rot: { f: `f = ${val.f} Hz`, v: `v = ${r.v} m/s`, v2: r.v2 ? `v₂ = ${r.v2} m/s` : undefined, A: `A = ${val.A} cm`, P: 'P',
      n: c === 'fija' ? `${r.n} vientres` : undefined },
    alt: `λ = ${m_(r.lambda)}${c === 'fija' ? `; modo ${r.n}, con ${r.n + 1} nodos` : ''}` };
}
const CASOS = ['soga', 'resorte', 'estanque', 'fija', 'dos'];

test('se registra en el kit con su parte viva y con la atmósfera de las mesas', () => {
  assert.equal(Kit.piezas['fis-ondas-3d'], P);
  assert.equal(typeof P.montar, 'function');
  assert.equal(P.spec.ambiente, 'mesa');
  assert.equal(typeof P.spec.forma, 'function'); assert.equal(typeof P.spec.mover, 'function');
});

test('cada caso, en todo el bucle, da un SVG sano y puro con la λ del motor', () => {
  for (const caso of CASOS) for (const f of [0.5, 1.5, 3]) for (const t of [0, 0.35, 1.9]) {
    const d = datos({ caso, f, t }), s = P.dibujar(d);
    assert.match(s, /^<svg/);
    assert.ok(!/NaN|undefined|Infinity/.test(s), `${caso} f=${f} t=${t}`);
    assert.equal(s, P.dibujar(datos({ caso, f, t })));
    const r = M.mesa3d({ caso, f, A: 0.06, t });
    assert.ok(P.alt(d).includes(`λ = ${Kit.formatear(r.lambda, 2)} m`), P.alt(d));
    if (r.marcas.length) assert.match(s, /var\(--c-f/);                       // la marca de λ, violeta como en la teoría
    assert.doesNotMatch(s, /var\(--c-d/);                                    // el verde no se usa en la unidad
    if (caso !== 'fija') assert.match(s, /var\(--c-o/);                       // la flecha de v, naranja
  }
});

test('el respaldo pone P donde lo pone el motor y la cuerda fija muestra su modo', () => {
  const d = datos({ caso: 'soga', f: 1.5, t: 0.25 }), r = M.mesa3d({ caso: 'soga', f: 1.5, A: 0.06, t: 0.25 });
  assert.equal(d.P.y, r.P.y);
  const fija = datos({ caso: 'fija', f: 2 });
  assert.equal(fija.rot.n, '4 vientres'); assert.equal(fija.nodos.length, 5);
  assert.match(P.alt(fija), /modo 4, con 5 nodos/);
});

test('girar no cambia la onda: la vista mueve la proyección, no los largos', () => {
  const v = [0.3, -0.5, 0.81], g = P.girar(v, 37, -22);
  assert.ok(Math.abs(Math.hypot(...g) - Math.hypot(...v)) < 1e-12);
  const d = datos({ caso: 'estanque' }), a = P.plano(d), b = P.plano(Object.assign({}, d, { vista: { giro: 70, inclinacion: 10 } }));
  assert.notDeepEqual(a.lineas[0].puntos, b.lineas[0].puntos);
});

test('la forma no cambia con t, f ni A dentro de un caso (la animación solo mueve), y cambia con el caso', () => {
  for (const caso of CASOS.filter(c => c !== 'fija')) {
    const base = P.forma(datos({ caso }));
    for (const f of [0.5, 2, 3]) for (const A of [2, 10]) for (const t of [0.1, 1.3, 3.95]) assert.equal(P.forma(datos({ caso, f, A, t })), base, `${caso} f=${f}`);
  }
  // En la cuerda fija la forma cambia solo con el modo (cuántos nodos), no con t ni A.
  assert.equal(P.forma(datos({ caso: 'fija', f: 1.5, t: 0.2 })), P.forma(datos({ caso: 'fija', f: 1.5, A: 2, t: 3 })));
  assert.equal(new Set(CASOS.map(caso => P.forma(datos({ caso })))).size, 5);
});

test('presupuesto: 60 mallas como máximo en todos los casos', () => {
  for (const caso of CASOS) for (const f of [0.5, 3]) assert.ok(P.mallas(datos({ caso, f })) <= 60, caso);
});

test('los colores de objeto (soga, madera, acero, agua, piedra) quedan lejos de los de variable', () => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  for (const [k, o] of Object.entries(P.OBJ)) for (const [c, v] of Object.entries(P.VAR)) {
    const [a, b] = [rgb(o), rgb(v)];
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 70, `${k} ${o} se parece a ${c} ${v}`);
  }
});

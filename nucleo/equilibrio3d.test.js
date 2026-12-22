// Pruebas del equilibrio en un recipiente (nucleo/equilibrio3d.js), para la mesa 3D de Equilibrio químico.
// Los valores de referencia se calculan aparte: a mano (la cuadrática del N₂O₄) o con el motor de la plantilla
// (equilibrio, perturbar, vantHoff), que no comparte código con la integración de este módulo.
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./equilibrio3d.js');
const MQ = require('../plantillas/equilibrio-quimico/motor.js');

const cerca = (a, b, tol, que) => assert.ok(Math.abs(a - b) <= tol, `${que}: ${a} contra ${b} (tolerancia ${tol})`);
const R = id => E.receta(id);

test('N₂O₄ ⇌ 2 NO₂ llega al equilibrio de la cuadrática hecha a mano', () => {
  // 4x² / (1 − x) = 0,36 → 4x² + 0,36x − 0,36 = 0 → x = (−0,36 + √(0,36² + 16·0,36)) / 8 = 0,25836
  const x = (-0.36 + Math.sqrt(0.36 * 0.36 + 16 * 0.36)) / 8;
  const I = E.instante({ r: 'no2', c: 'nada', t: 24 });
  cerca(I.conc.N2O4, 1 - x, 1e-4, '[N₂O₄]');
  cerca(I.conc.NO2, 2 * x, 1e-4, '[NO₂]');
  assert.equal(I.fase, 'equilibrio');
  // Al inicio no hay NO₂: Q = 0 y la mezcla avanza hacia los productos.
  const I0 = E.instante({ r: 'no2', c: 'nada', t: 0 });
  assert.equal(I0.Q, 0); assert.equal(I0.sentido, 'directa');
});

test('sin cambio, cada reacción termina en el equilibrio que da el motor de la plantilla', () => {
  for (const id of ['no2', 'nh3', 'hi']) {
    const r = R(id), ref = MQ.equilibrio(r.ec, { moles: r.n0, V: r.V0, K: r.K0 });
    const I = E.instante({ r: id, c: 'nada', t: 24 });
    for (const sp of Object.keys(ref.conc)) cerca(I.conc[sp], ref.conc[sp], 2e-3 * Math.max(1, ref.conc[sp]), `${id} [${sp}]`);
    assert.equal(I.fase, 'equilibrio', id);
  }
});

test('agregar, quitar y comprimir: el salto y el equilibrio nuevo coinciden con perturbar del motor', () => {
  for (const id of ['no2', 'nh3', 'hi']) for (const c of ['agrega', 'quita', 'comprime']) {
    const r = R(id), P = E.pelicula(id, c), antes = P.nAntes, cambio = {};
    const ev = P.eventos.find(e => e.tipo === 'entra' || e.tipo === 'sale');
    if (c === 'agrega') cambio.agregar = { [ev.sp]: ev.n * r.unidad };
    if (c === 'quita') cambio.quitar = { [ev.sp]: ev.n * r.unidad };
    if (c === 'comprime') cambio.V = r.V0 / 2;
    const ref = MQ.perturbar(r.ec, { moles: antes, V: r.V0, K: r.K0 }, cambio);
    const J = E.instante({ r: id, c, t: E.TC });
    cerca(J.Q, ref.instante.Q, 1e-9 * Math.max(1, ref.instante.Q), `${id} ${c} Q tras el cambio`);
    assert.equal(J.sentido, ref.sentido, `${id} ${c} sentido`);
    const F = E.instante({ r: id, c, t: 24 });
    for (const sp of Object.keys(ref.final.conc)) cerca(F.conc[sp], ref.final.conc[sp], 3e-3 * Math.max(1, ref.final.conc[sp]), `${id} ${c} [${sp}] final`);
  }
});

test('comprimir: Q se multiplica por 2^(−Δn); con Δn = 0 (HI) no se desplaza', () => {
  // Q justo antes del cambio, con los moles de TC y el volumen de partida.
  const antes = id => MQ.cociente(R(id).ec, Object.fromEntries(Object.entries(E.pelicula(id, 'comprime').nAntes).map(([k, n]) => [k, n / R(id).V0])));
  const salto = id => E.instante({ r: id, c: 'comprime', t: E.TC }).Q / antes(id);
  cerca(salto('no2'), 2, 1e-9, 'N₂O₄ (Δn = +1)');
  cerca(salto('nh3'), 0.25, 1e-9, 'NH₃ (Δn = −2)');
  cerca(salto('hi'), 1, 1e-9, 'HI (Δn = 0)');
  assert.equal(E.instante({ r: 'no2', c: 'comprime', t: E.TC }).sentido, 'inversa');
  assert.equal(E.instante({ r: 'nh3', c: 'comprime', t: E.TC }).sentido, 'directa');
  const H = E.instante({ r: 'hi', c: 'comprime', t: E.TC + 4 });
  assert.equal(H.fase, 'equilibrio');
  // Con H₂ e I₂ iguales, [HI]/[H₂] = √Kc = √54 ≈ 7,348, antes y después de comprimir.
  cerca(H.conc.HI / H.conc.H2, Math.sqrt(54), 5e-3, 'HI/H₂');
});

test('calentar: K sigue a van \'t Hoff; sube en la endotérmica y baja en las exotérmicas', () => {
  for (const id of ['no2', 'nh3', 'hi']) {
    const r = R(id), I = E.instante({ r: id, c: 'calienta', t: 24 });
    cerca(I.K, MQ.vantHoff(r.K0, r.T0, r.dH, r.T0 + E.SUBE), 1e-12, `${id} K`);
    assert.equal(I.T, r.T0 + 30);
    if (r.dH > 0) assert.ok(I.K > r.K0, id); else assert.ok(I.K < r.K0, id);
    const P = E.pelicula(id, 'calienta'), ref = MQ.equilibrio(r.ec, { moles: P.nAntes, V: r.V0, K: I.K });
    for (const sp of Object.keys(ref.conc)) cerca(I.conc[sp], ref.conc[sp], 3e-3 * Math.max(1, ref.conc[sp]), `${id} [${sp}]`);
  }
  // A mano: N₂O₄ a 130 °C, ln(K₂/0,36) = (57 000 / 8,314)·(1/373 − 1/403) = 1,3683 → K₂ ≈ 1,413.
  cerca(E.instante({ r: 'no2', c: 'calienta', t: 24 }).K, 1.413, 2e-3, 'K del N₂O₄ a 130 °C');
  assert.equal(E.instante({ r: 'no2', c: 'calienta', t: E.TC }).sentido, 'directa');
  assert.equal(E.instante({ r: 'nh3', c: 'calienta', t: E.TC }).sentido, 'inversa');
});

test('el catalizador llega antes al mismo equilibrio', () => {
  for (const id of ['no2', 'nh3', 'hi']) {
    const con = E.instante({ r: id, c: 'cataliza', t: 4 }), sin = E.instante({ r: id, c: 'nada', t: 4 });
    assert.equal(con.fase, 'equilibrio', `${id} con catalizador en t = 4`);
    assert.notEqual(sin.fase, 'equilibrio', `${id} sin catalizador en t = 4`);
    assert.equal(con.K, sin.K);
    const a = E.instante({ r: id, c: 'cataliza', t: 24 }), b = E.instante({ r: id, c: 'nada', t: 24 });
    for (const sp of Object.keys(a.conc)) cerca(a.conc[sp], b.conc[sp], 1e-3, `${id} [${sp}]`);
  }
});

test('las moléculas conservan los átomos y siguen la cuenta continua', () => {
  const atomos = (d) => {
    const n = {};
    for (const m of d.moleculas) if (!m.gasta) for (const [el] of d.formas[m.f]) n[el] = (n[el] || 0) + 1;
    return n;
  };
  for (const id of ['no2', 'nh3', 'hi']) {
    const r = R(id), base = atomos(E.escena({ r: id, c: 'nada', t: 0 }).datos);
    for (let t = 0; t <= 24; t += 0.7) {
      const S = E.escena({ r: id, c: 'nada', t: Math.round(t * 10) / 10 });
      // Mientras una molécula nace (escala < 1) ya cuenta; la que se gasta, ya no. Los átomos no cambian.
      assert.deepEqual(atomos(S.datos), base, `${id} t = ${t}`);
      for (const x of r._esp) {
        const continuo = S.moles[x.sp] / r.unidad;
        assert.ok(Math.abs(S.datos.conteo[x.sp] - continuo) <= Math.abs(x.nu) + 1, `${id} ${x.sp} t = ${t}: ${S.datos.conteo[x.sp]} contra ${continuo}`);
      }
    }
  }
});

test('en el equilibrio siguen ocurriendo las dos reacciones, en pares', () => {
  for (const id of ['no2', 'nh3', 'hi']) {
    const a = E.escena({ r: id, c: 'nada', t: 12 }).datos.hechas, b = E.escena({ r: id, c: 'nada', t: 22 }).datos.hechas;
    const d = b.d - a.d, i = b.i - a.i;
    assert.ok(d >= 4 && i >= 4, `${id}: ${d} directas y ${i} inversas en 10 s`);
    assert.ok(Math.abs(d - i) <= 2, `${id}: ${d} contra ${i}`);
  }
});

test('las moléculas quedan dentro del recipiente, también al comprimir', () => {
  for (const c of ['nada', 'comprime', 'agrega', 'quita']) for (let t = 0; t <= 24; t += 0.5) {
    const d = E.escena({ r: 'no2', c, t }).datos;
    for (const m of d.moleculas) {
      assert.ok(Math.hypot(m.pos[0], m.pos[2]) < d.radio - 0.2, `${c} t = ${t} radio`);
      if (!m.gasta) assert.ok(m.pos[1] > 0.1 && m.pos[1] < d.alto - 0.1, `${c} t = ${t} alto ${m.pos[1]} de ${d.alto}`);
    }
  }
  assert.equal(E.escena({ r: 'no2', c: 'comprime', t: 20 }).datos.alto, E.escena({ r: 'no2', c: 'comprime', t: 0 }).datos.alto / 2);
});

test('agregar y quitar cambian las moléculas enteras; el alt dice los números', () => {
  const a = E.escena({ r: 'no2', c: 'agrega', t: 9.9 }).datos.conteo, b = E.escena({ r: 'no2', c: 'agrega', t: 10.7 }).datos.conteo;
  assert.ok(b.N2O4 >= a.N2O4 + 4, `${a.N2O4} → ${b.N2O4}`);
  const q0 = E.escena({ r: 'no2', c: 'quita', t: 9.9 }).datos.conteo, q1 = E.escena({ r: 'no2', c: 'quita', t: 10.4 }).datos.conteo;
  assert.ok(q1.NO2 <= q0.NO2 - 2, `${q0.NO2} → ${q1.NO2}`);
  const S = E.escena({ r: 'no2', c: 'nada', t: 24 });
  assert.match(S.datos.alt, /N₂O₄ 0,74 mol\/L, NO₂ 0,52 mol\/L/);
  assert.match(S.datos.alt, /Kc = 0,36/);
  assert.equal(E.cifras(0.0123), '0,012'); assert.equal(E.cifras(54.2), '54'); assert.equal(E.cifras(1.413), '1,4');
});

test('errores claros con una reacción o un cambio que no existen', () => {
  assert.throws(() => E.instante({ r: 'so3', c: 'nada', t: 0 }), /reacción desconocida/);
  assert.throws(() => E.instante({ r: 'no2', c: 'enfria', t: 0 }), /cambio desconocido/);
});

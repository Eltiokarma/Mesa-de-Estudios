// Pruebas del motor de «Choques que reaccionan» (nucleo/choques3d.js). Los valores esperados se calcularon aparte, a mano
// y con Python (R = 8,314 J/(mol·K), T(K) = T(°C) + 273):
//   f(6 kJ/mol, 25 °C) = e^(−6000/(8,314·298)) = e^(−2,4217) = 0,088768
//   gas, 8 + 8 a 25 °C: Z = 8/s, v = 8 · (1/3) · 0,088768 = 0,23672 choques eficaces/s
//   150 °C: Z = 8·√(423/298) = 9,5313; f = e^(−1,70607) = 0,181575; v = 0,57688
//   12 + 12: Z = 8 · 1,5 · 1,5 = 18; v = 0,53261 · sólido en 27 trozos: Z = 4 · 3 = 12, p = 1, v = 1,06522
//   catalizador (Eₐ = 3): f = 0,297940; v = 0,79451 · 125 °C contra 25 °C: v₁₂₅/v₂₅ = 2,1237
const test = require('node:test');
const assert = require('node:assert');
const C = require('./choques3d.js');

const cerca = (a, b, tol = 1e-4) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const base = { T: 25, n: 8, trozos: 1, cat: 'no' };
const con = (caso, extra) => Object.assign({ caso }, base, extra || {});

test('fracción con energía suficiente: e^(−Eₐ/RT)', () => {
  cerca(C.fraccion(6, 25), 0.0887683);
  cerca(C.fraccion(6, 150), 0.1815751);
  cerca(C.fraccion(3, 25), 0.2979401);
  cerca(C.fraccion(6, 0), 0.0711123);
  cerca(C.fraccion(3, 0), 0.2666688);
  assert.strictEqual(C.ea('no'), 6); assert.strictEqual(C.ea('si'), 3);
});

test('rapidez v = Z · p · f en cada factor', () => {
  const r = C.rapidez(con('temperatura'));
  cerca(r.Z, 8); cerca(r.p, 1 / 3); cerca(r.v, 0.2367154);
  cerca(C.rapidez(con('temperatura', { T: 150 })).Z, 9.5312978);
  cerca(C.rapidez(con('temperatura', { T: 150 })).v, 0.5768822);
  cerca(C.rapidez(con('concentracion', { n: 12 })).v, 0.5326097);
  cerca(C.rapidez(con('concentracion', { n: 4 })).Z, 2);
  const s = C.rapidez(con('superficie', { trozos: 27 }));
  cerca(s.Z, 12); assert.strictEqual(s.p, 1); cerca(s.v, 1.0652195);
  cerca(C.rapidez(con('catalizador', { cat: 'si' })).v, 0.7945069);
  cerca(C.rapidez(con('temperatura', { T: 125 })).v / C.rapidez(con('temperatura')).v, 2.1236856);
});

test('superficie: k³ trozos exponen k veces el área', () => {
  assert.deepStrictEqual([1, 8, 27].map(C.area), [1, 2, 3]);
  for (const k of [1, 8, 27]) {
    const b = C.bloques(k);
    assert.strictEqual(b.length, k);
    const area = b.reduce((s, q) => s + 6 * q.lado * q.lado, 0);
    cerca(area / (6 * 0.9 * 0.9), C.area(k));
    for (const q of b) assert.ok(q.c[1] - q.lado / 2 >= -1 - 1e-9, 'el trozo se apoya en el piso, no lo atraviesa');
  }
});

test('la caja de la izquierda es la misma con el factor del caso en su base', () => {
  const v = { T: 100, n: 12, trozos: 27, cat: 'si' };
  assert.deepStrictEqual(C.referencia('temperatura', v), { caso: 'temperatura', T: 25, n: 12, trozos: 27, cat: 'si' });
  assert.strictEqual(C.referencia('concentracion', v).n, 4);
  assert.strictEqual(C.referencia('superficie', v).trozos, 1);
  assert.strictEqual(C.referencia('catalizador', v).cat, 'no');
});

test('la serie de choques: cuentas que cuadran, siempre igual y sin pasar lo que hay', () => {
  for (const caso of ['temperatura', 'concentracion', 'superficie', 'catalizador']) for (const T of [0, 75, 150]) for (const n of [4, 12]) {
    const p = con(caso, { T, n, trozos: 27, cat: 'si' });
    const S = C.simular(p);
    let antes = -1;
    for (let t = 0; t <= 12; t += 0.5) {
      const c = C.caja(p, t);
      const k = c.cuenta;
      assert.strictEqual(k.eficaces + k.energia + k.orientacion, k.choques);
      assert.ok(k.eficaces >= antes, 'lo formado no baja');
      antes = k.eficaces;
      assert.ok(k.eficaces <= n);
      if (c.modo === 'gas') { assert.strictEqual(c.quedan.A, n - k.eficaces); assert.strictEqual(c.quedan.B, n - k.eficaces); }
      else { assert.strictEqual(c.quedan.B, n - k.eficaces); assert.strictEqual(k.orientacion, 0); }
      for (const m of c.moleculas) for (const x of m.pos) assert.ok(Math.abs(x) <= 1.12, `${m.tipo} fuera de la caja: ${x}`);
    }
    for (const ev of S.eventos) {
      if (ev.tipo === 'eficaz') { assert.ok(ev.E >= S.ea); if (S.m === 'gas') assert.ok(ev.cos >= C.COS - 1e-12); }
      if (ev.tipo === 'energia') assert.ok(ev.E < S.ea);
      if (ev.tipo === 'orientacion') { assert.ok(ev.E >= S.ea); assert.ok(ev.cos < C.COS); }
    }
    assert.deepStrictEqual(JSON.stringify(C.caja(p, 7.5)), JSON.stringify(C.caja(Object.assign({}, p), 7.5)));
  }
});

test('lo que se ve sigue a la rapidez: más rápida, al menos tantas reacciones', () => {
  const formados = p => C.caja(p, 12).formados;
  assert.ok(formados(con('temperatura', { T: 150 })) > formados(con('temperatura', { T: 25 })));
  assert.ok(formados(con('concentracion', { n: 12 })) > formados(con('concentracion', { n: 4 })));
  assert.ok(formados(con('superficie', { trozos: 27 })) > formados(con('superficie', { trozos: 1 })));
  assert.ok(formados(con('catalizador', { cat: 'si' })) > formados(con('catalizador', { cat: 'no' })));
  // La fracción eficaz contada se acerca a p·f (muestreo sistemático): base, menos de un choque de diferencia.
  const k = C.caja(con('temperatura'), 12).cuenta;
  assert.ok(Math.abs(k.eficaces - k.choques * C.P * C.fraccion(6, 25)) < 1);
});

test('la barrera: pasan las que traen E ≥ Eₐ, en la proporción e^(−Eₐ/RT)', () => {
  for (const T of [0, 25, 150]) for (const cat of ['no', 'si']) {
    const B = C.barrera(con('barrera', { T, cat }), 12);
    assert.strictEqual(B.alto, C.ea(cat));
    cerca(B.altura(0), C.ea(cat));
    cerca(B.altura(-2.1), 0, 1e-3);
    cerca(B.altura(2.1), C.DH, 1e-3);
    assert.ok(Math.abs(B.pasan - B.lanzadas * B.frac) < 1);
    cerca(B.rt, 8.314 * (T + 273) / 1000);
    for (const b of B.bolas) {
      if (!b.pasa) { assert.ok(b.E < B.alto); assert.ok(b.x <= 0 && B.altura(b.x) <= b.E + 1e-6, 'una que no pasa no sube más que su energía'); }
      else assert.ok(b.E >= B.alto);
    }
  }
  assert.ok(C.barrera(con('barrera', { cat: 'si' }), 12).pasan > C.barrera(con('barrera'), 12).pasan);
  assert.ok(C.barrera(con('barrera', { T: 150 }), 12).pasan > C.barrera(con('barrera', { T: 0 }), 12).pasan);
});

test('escena: dos cajas para los factores, una barrera para el perfil', () => {
  const e = C.escena(con('temperatura', { T: 100, t: 4 }));
  assert.strictEqual(e.cajas.length, 2);
  assert.strictEqual(e.cajas[0].p.T, 25); assert.strictEqual(e.cajas[1].p.T, 100);
  const b = C.escena(con('barrera', { t: 4 }));
  assert.ok(b.barrera && !b.cajas);
  assert.strictEqual(C.escena(con('nada', { t: 0 })).caso, 'temperatura');
});

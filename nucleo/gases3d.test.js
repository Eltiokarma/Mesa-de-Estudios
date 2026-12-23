// Pruebas del cilindro de gas en 3D (nucleo/gases3d.js). Las cuentas a mano usan R = 0,082 atm·L/(mol·K), como el motor.
const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('./gases3d.js');
const MG = require('../plantillas/gases/motor.js');
const E = require('./elementos.js');

const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const BASE = { n: 0.2, V: 4, T: 300 };
const TS = [0, 0.5, 1.5, 3, 4.5, 6, 7.5, 9, 11.5];

test('la fase va y vuelve en 12 s: 0 al inicio, 1 a los 6 s, 0 a los 12 s', () => {
  cerca(G.fase(0), 0); cerca(G.fase(6), 1); cerca(G.fase(12), 0); cerca(G.fase(3), 0.5);
  for (const s of [0.1, 0.25, 0.5, 0.9]) cerca(G.fase(G.tDeFase(s)), s);
});

test('estado inicial: 0,2 mol, 4 L y 300 K dan 1,23 atm (0,2 · 0,082 · 300 / 4)', () => {
  for (const caso of G.CASOS) {
    const e = G.estado(Object.assign({ caso, t: 0 }, BASE));
    cerca(e.P0, 1.23); cerca(e.P, 1.23); cerca(e.V, 4); cerca(e.T, 300);
  }
});

test('Boyle: a los 6 s el volumen es la mitad (2 L) y la presión el doble (2,46 atm); P·V no cambia', () => {
  const e = G.estado(Object.assign({ caso: 'boyle', t: 6 }, BASE));
  cerca(e.V, 2); cerca(e.P, 2.46); cerca(e.T, 300);
  for (const t of TS) { const x = G.estado(Object.assign({ caso: 'boyle', t }, BASE)); cerca(x.P * x.V, 4.92); cerca(x.T, 300); }
});

test('Charles: con el émbolo libre, a los 6 s hay 600 K y 8 L; la presión queda en 1,23 atm y V/T no cambia', () => {
  const e = G.estado(Object.assign({ caso: 'charles', t: 6 }, BASE));
  cerca(e.T, 600); cerca(e.V, 8); cerca(e.P, 1.23);
  for (const t of TS) { const x = G.estado(Object.assign({ caso: 'charles', t }, BASE)); cerca(x.V / x.T, 4 / 300); cerca(x.P, 1.23); }
});

test('Gay-Lussac: con el émbolo trabado, 600 K dan 2,46 atm; P/T no cambia', () => {
  const e = G.estado(Object.assign({ caso: 'gay', t: 6 }, BASE));
  cerca(e.T, 600); cerca(e.V, 4); cerca(e.P, 2.46);
  for (const t of TS) { const x = G.estado(Object.assign({ caso: 'gay', t }, BASE)); cerca(x.P / x.T, 1.23 / 300); }
});

test('ley general: doble de T y mitad de V dan cuatro veces la presión (4,92 atm); P·V/T = n·R siempre', () => {
  const e = G.estado(Object.assign({ caso: 'general', t: 6 }, BASE));
  cerca(e.T, 600); cerca(e.V, 2); cerca(e.P, 4.92); cerca(e.razon.P, 4);
  for (const t of TS) { const x = G.estado(Object.assign({ caso: 'general', t }, BASE)); cerca(x.P * x.V / x.T, 0.2 * 0.082); }
});

test('Dalton: el N₂ sigue en 1,23 atm; el helio entra de a 0,01 mol y la total es la suma', () => {
  const e = G.estado(Object.assign({ caso: 'dalton', t: 6 }, BASE));
  cerca(e.gases[0].P, 1.23); cerca(e.gases[1].n, 0.2); cerca(e.gases[1].P, 1.23); cerca(e.P, 2.46);
  for (const t of TS) {
    const x = G.estado(Object.assign({ caso: 'dalton', t }, BASE));
    cerca(x.gases[0].P, 1.23); cerca(x.P, x.gases[0].P + x.gases[1].P);
    const k = x.gases[1].n / 0.01; cerca(k, Math.round(k));                 // partículas enteras
    cerca(x.gases[1].P, x.gases[1].n * 0.082 * 300 / 4);
  }
  // A los 3 s (fase 0,5) entraron 10 de las 20 partículas: 0,1 mol, 0,615 atm.
  const m = G.estado(Object.assign({ caso: 'dalton', t: 3 }, BASE));
  cerca(m.gases[1].n, 0.1); cerca(m.gases[1].P, 0.615);
});

test('las cuentas coinciden con el motor de Gases (estado y cambio)', () => {
  const x = G.estado({ caso: 'general', n: 0.3, V: 5, T: 400, t: 2 });
  cerca(x.P, MG.estado({ n: 0.3, V: x.V, T: x.T }).P);
  cerca(x.P, MG.cambio({ P: x.P0, V: 5, n: 0.3, T: 400 }, { V: x.V, T: x.T }, 'P').P);
});

test('una partícula cada 0,01 mol, siempre dentro del cilindro y bajo el émbolo', () => {
  for (const caso of G.CASOS) for (const t of TS) for (const v of [{ n: 0.1, V: 2, T: 200 }, { n: 0.4, V: 6, T: 500 }]) {
    const d = G.escena(Object.assign({ caso, t }, v));
    const nN = d.particulas.filter(p => p.gas === 'N2').length, nHe = d.particulas.filter(p => p.gas === 'He').length;
    assert.equal(nN, Math.round(v.n / 0.01));
    assert.equal(nHe, caso === 'dalton' ? Math.round(d.gases[1].n / 0.01) : 0);
    for (const p of d.particulas) {
      assert.ok(Math.hypot(p.pos[0], p.pos[2]) <= G.RADIO - G.R_AT + 1e-9, 'se sale por el costado');
      assert.ok(p.pos[1] >= G.R_AT - 1e-9 && p.pos[1] <= d.alto - G.R_AT + 1e-9, 'se sale por arriba o por abajo');
      assert.ok(p.choque >= 0 && p.choque <= 1 && p.escala > 0 && p.escala <= 1);
    }
    cerca(d.alto, d.V * G.kh(caso));
  }
});

test('el mismo instante da siempre la misma figura (sin estado escondido)', () => {
  const a = G.escena({ caso: 'charles', n: 0.3, V: 3, T: 250, t: 4.5 });
  G.escena({ caso: 'charles', n: 0.3, V: 3, T: 250, t: 9 });
  assert.deepEqual(G.escena({ caso: 'charles', n: 0.3, V: 3, T: 250, t: 4.5 }), a);
});

test('la rapidez sigue al motor: √2 más rápido al doble de T; el helio, √7 más rápido que el N₂', () => {
  cerca(G.rapidez(600, 'N2') / G.rapidez(300, 'N2'), Math.SQRT2);
  cerca(G.rapidez(300, 'He') / G.rapidez(300, 'N2'), Math.sqrt(7));
  cerca(G.rapidez(300, 'N2'), MG.rapidez(300, 'N2') * 2 * G.RADIO);
  // Con T fija, el recorrido es rapidez × t.
  const e = G.estado(Object.assign({ caso: 'boyle', t: 5 }, BASE));
  cerca(G.recorrido(e, 'N2'), G.rapidez(300, 'N2') * 5);
});

test('al calentar, el recorrido es la integral de la rapidez (comparado con 20 000 tramos)', () => {
  const e = G.estado(Object.assign({ caso: 'gay', t: 7 }, BASE));
  let s = 0; const N = 20000, h = 7 / N;
  for (let i = 0; i < N; i++) s += G.rapidez(300 * (1 + G.fase((i + 0.5) * h)), 'N2') * h;
  cerca(G.recorrido(e, 'N2'), s, 1e-6);
  // Calentar hace ir más lejos en el mismo tiempo que sin calentar.
  assert.ok(G.recorrido(e, 'N2') > G.rapidez(300, 'N2') * 7);
});

test('billar circular: los rebotes caen en la pared y el camino es continuo', () => {
  const sd = G.semilla('N2', 3);
  let antes = G.billar(0, sd, 1);
  for (let L = 0.01; L < 20; L += 0.01) {
    const p = G.billar(L, sd, 1);
    assert.ok(Math.hypot(p.x - antes.x, p.z - antes.z) <= 0.0101, 'salto en el camino');
    assert.ok(Math.hypot(p.x, p.z) <= 1 + 1e-9);
    antes = p;
  }
  // En un rebote (fr = 0) la partícula está en la pared.
  const c = 2 * Math.sin(Math.acos(sd.b)), L = (3 - sd.l0) * c, p = G.billar(L, sd, 1);
  cerca(Math.hypot(p.x, p.z), 1, 1e-6);
});

test('manómetro: el fondo de escala cubre la presión más alta del proceso', () => {
  for (const caso of G.CASOS) {
    const d = G.escena(Object.assign({ caso, t: 6 }, { n: 0.4, V: 2, T: 500 }));
    assert.ok(d.manometro.fondo >= d.P);
    cerca(d.manometro.angulo, -135 + 270 * d.P / d.manometro.fondo);
  }
  assert.equal(G.escalaManometro(2.46), 3);
});

test('el alt dice lo que calcula el motor', () => {
  assert.match(G.escena(Object.assign({ caso: 'boyle', t: 6 }, BASE)).alt, /2,0 L a 300 K; presión 2,46 atm/);
  assert.match(G.escena(Object.assign({ caso: 'dalton', t: 6 }, BASE)).alt, /20 átomos de helio.*N₂ 1,23 atm, del helio 1,23 atm, total 2,46 atm/);
});

test('colores: las partículas se separan de las variables que salen con ellas (ΔE00 ≥ 20)', () => {
  // P naranja, V turquesa, T carmín, n violeta (app/estilos.css). En «Entra helio» no hay nada carmín: T queda fija.
  const V = { 'c-o': ['#a95300', '#f0a04a'], 'c-i': ['#07746e', '#3dcdc3'], 'c-h': ['#c02a5c', '#f17384'], 'c-f': ['#6b3dbd', '#ab8cf2'] };
  const par = (el, v) => Math.min(E.deltaE00(E.COLORES[el].claro, V[v][0]), E.deltaE00(E.COLORES[el].oscuro, V[v][1]));
  for (const v of Object.keys(V)) assert.ok(par('N', v) >= 20, `N contra ${v}`);
  for (const v of ['c-o', 'c-i', 'c-f']) assert.ok(par('He', v) >= 20, `He contra ${v}`);
  assert.ok(E.distancia('N', 'He') >= 20);
});

test('antes y después: el estado del inicio queda para comparar (émbolo, aguja y termómetro)', () => {
  const d = G.escena(Object.assign({ caso: 'boyle', t: 6 }, BASE)), d0 = G.escena(Object.assign({ caso: 'boyle', t: 0 }, BASE));
  cerca(d.inicio.alto, d0.alto); cerca(d.inicio.alto, 2 * d.alto);             // Boyle: el émbolo bajó a la mitad
  cerca(d.inicio.angulo, d0.manometro.angulo); cerca(d.inicio.termometro, d0.termometro);
});

test('huella: termina donde está la molécula y es más larga cuanto más caliente (o más liviano)', () => {
  const largo = r => r.puntos.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r.puntos[i][0], p[1] - r.puntos[i][1], p[2] - r.puntos[i][2]), 0);
  const fria = G.escena({ caso: 'gay', n: 0.2, V: 4, T: 200, t: 2 }), caliente = G.escena({ caso: 'gay', n: 0.2, V: 4, T: 500, t: 2 });
  assert.deepEqual(fria.rastros[0].puntos[fria.rastros[0].puntos.length - 1], fria.particulas[0].pos);
  assert.equal(fria.rastros[0].puntos.length, G.RASTRO.pasos + 1);
  // La huella sigue el camino de rebotes: su largo crece con la rapidez (aquí, √(500/200) ≈ 1,58 veces; el vertical se
  // dobla en el émbolo, así que se pide «más largo», no la razón exacta).
  assert.ok(largo(caliente.rastros[0]) > 1.3 * largo(fria.rastros[0]));
  const he = G.escena(Object.assign({ caso: 'dalton', t: 6 }, BASE));
  assert.equal(he.rastros.length, 2);
  assert.ok(largo(he.rastros[1]) > 1.8 * largo(he.rastros[0]));
});

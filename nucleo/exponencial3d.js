/*
 * Motor de la mesa 3D «¿Cuántos pasos hicieron falta?» (Mesa 7, 22 dic 2026): cuatro situaciones en las que cada paso
 * multiplica por el mismo número b. Sin DOM; sirve en el navegador y en Node. La pieza alg-exponencial-3d solo dibuja.
 *   papel   · cada doblez duplica las capas y deja la mitad del área        y = 2ⁿ capas
 *   tablero · cada casilla tiene el doble de granos que la anterior         y = 2ⁿ granos (n: casillas avanzadas)
 *   pelota  · cada bote llega a una fracción b de la altura anterior        y = 2 · bⁿ metros
 *   cafe    · cada 10 minutos queda una fracción b de lo que supera al ambiente   y = 60 · bⁿ °C sobre 20 °C
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Exponencial3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['papel', 'tablero', 'pelota', 'cafe'], N_MAX = 7, AMBIENTE = 20;
  const INICIAL = { papel: 1, tablero: 1, pelota: 2, cafe: 60 };
  const HOJA = { largo: 4, ancho: 3, capa: 0.018 };      // en unidades de escena: el grosor va ampliado (la mesa lo dice)
  const base = val => (val.caso === 'papel' || val.caso === 'tablero' ? 2 : val.b);
  const limpio = y => Number(y.toPrecision(12));
  const valor = (caso, b, n) => limpio(INICIAL[caso] * Math.pow(b, n));
  // El logaritmo: cuántos pasos llevan del valor inicial a y. Puede no ser entero.
  const pasos = (caso, b, y) => limpio(Math.log(y / INICIAL[caso]) / Math.log(b));
  // La hoja tras n dobleces: se dobla siempre el lado más largo. largo × ancho × alto no cambia.
  function papel(n) {
    return { capas: 2 ** n, x: HOJA.largo / 2 ** Math.ceil(n / 2), z: HOJA.ancho / 2 ** Math.floor(n / 2), alto: HOJA.capa * 2 ** n };
  }
  // La pelota con u continuo: en cada u entero está arriba (altura 2 · bᵘ) y a la mitad toca el piso. Cada tramo es una parábola.
  function pelota(b, u) {
    const n = Math.floor(u), s = u - n;
    return s < 0.5 ? valor('pelota', b, n) * (1 - 4 * s * s) : valor('pelota', b, n + 1) * (1 - 4 * (1 - s) * (1 - s));
  }
  // Montón de `cuantos` granos: capas en cuadrícula, los más bajos y centrados primero (forma de cono).
  function monton(cuantos, d) {
    const c = [];
    for (let j = 0; j < 9; j++) { const o = j % 2 ? 0.5 : 0; for (let a = -7; a <= 7; a++) for (let e = -7; e <= 7; e++) {
      const x = (a + o) * d, z = (e + o) * d, y = (j + 0.5) * d * 0.7; c.push([x, y, z, Math.hypot(x, z) + 1.3 * y]); } }
    return c.sort((p, q) => p[3] - q[3] || p[0] - q[0] || p[2] - q[2]).slice(0, cuantos).map(p => p.slice(0, 3));
  }
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'papel', u = Math.max(0, Math.min(N_MAX, +val.n || 0)), n = Math.floor(u + 1e-9), b = base({ caso, b: val.b });
    const y = valor(caso, b, n), serie = Array.from({ length: N_MAX + 1 }, (_, k) => valor(caso, b, k));
    return { caso, n, u, b, y, serie, inicial: INICIAL[caso], temperatura: caso === 'cafe' ? limpio(AMBIENTE + y) : null,
      altura: caso === 'pelota' ? pelota(b, u) : null, pasos: pasos(caso, b, y) };
  }
  return { CASOS, N_MAX, AMBIENTE, INICIAL, HOJA, valor, pasos, papel, pelota, monton, escena };
});

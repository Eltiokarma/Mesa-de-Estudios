/*
 * Cuatro cajas y su determinante (Mesa 7, 22 dic 2026; docs/3d.md). Sin DOM: da las columnas u, v y w de cada caso y
 * ubica sus piezas. El determinante lo calcula det3 de plantillas/matrices/motor.js (regla 1).
 *   escena({ caso, n }) con n = 0, 1, 2, 3 → { caso, n, u, v, w, det, datos }   (x a la derecha, y al fondo, z arriba)
 *     cubos   n pisos de 3 × 2 cubos de lado 1: w = (0; 0; n)
 *     mazo    20 naipes que se deslizan: w = (n; 0; 2), la altura no cambia
 *     carton  una caja sin frente ni fondo que se dobla: w siempre mide 5 y se acuesta (0; 5), (3; 4), (4; 3), (5; 0)
 *     espejo  el bloque w = (1; 0; n) y su reflejo en el plano x = 0; u, v, w y det son los del bloque; detReflejo, el otro
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const M = nodo ? require('../plantillas/matrices/motor.js') : null;
  const api = fabrica(() => M || root.MotorMatrices);
  if (nodo) module.exports = api; else root.Volumen3d = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['cubos', 'mazo', 'carton', 'espejo'];
  const DOBLEZ = [[0, 5], [3, 4], [4, 3], [5, 0]];
  const NAIPES = 20;
  const det = (u, v, w) => motor().det3({ M: [0, 1, 2].map(i => [u[i], v[i], w[i]]) }).valor;
  const refleja = p => [p[0] === 0 ? 0 : -p[0], p[1], p[2]];
  const VISTA = { cubos: [[1.5, 1, 1.4], 0.72], mazo: [[2.6, 1, 0.9], 0.62], carton: [[3.1, 1, 2.1], 0.45], espejo: [[0, 1, 1.4], 0.55] };
  function columnas(caso, n) {
    const u = [caso === 'espejo' ? 2 : 3, 0, 0], v = [0, 2, 0];
    const w = caso === 'cubos' ? [0, 0, n] : caso === 'mazo' ? [n, 0, 2] : caso === 'carton' ? [DOBLEZ[n][0], 0, DOBLEZ[n][1]] : [1, 0, n];
    return { u, v, w };
  }
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'cubos', n = Math.max(0, Math.min(3, Math.round(val.n || 0)));
    const { u, v, w } = columnas(caso, n), D = det(u, v, w);
    const detReflejo = caso === 'espejo' ? det(refleja(u), refleja(v), refleja(w)) : null;
    const cubos = [], naipes = [];
    if (caso === 'cubos') for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) cubos.push([i + 0.5, j + 0.5, k + 0.5]);
    if (caso === 'mazo') for (let i = 0; i < NAIPES; i++) { const s = (i + 0.5) / NAIPES; naipes.push([1.5 + s * w[0], 1, s * w[2]]); }
    const datos = { caso, n, u, v, w, det: D, detReflejo, origen: caso === 'espejo' ? [0.6, 0, 0] : [0, 0, 0], cubos, naipes, centro: VISTA[caso][0], escala: VISTA[caso][1] };
    return { caso, n, u, v, w, det: D, detReflejo, datos };
  }
  return { CASOS, NAIPES, escena, refleja };
});

/*
 * Movimiento parabólico en 3D (docs/holograma.md, «Taller del lanzamiento»): la peña del lago, la patada en el patio, la
 * manguera del huerto y el dron sobre las calles salen de Holo.tiro. Aquí se ponen las manijas de «Juega»: la punta de la
 * flecha cambia la rapidez si se jala a lo largo, y el ángulo si se jala de costado.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, ti = () => (nodo ? require('../../../app/sala/holo-tiro.js') : root.Holo.tiro); if (nodo) module.exports = f(ti); else (root.EscenasDe = root.EscenasDe || {})['fisica.movimiento-parabolico-y-circular'] = f(ti); })(typeof self !== 'undefined' ? self : this, ti => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const asas = (d, { p, u, k, L }) => { const giro = { control: 'ang', dir: [-u[2] * L * M.R, 0, u[0] * L * M.R] }, rapidez = { control: 'v0', dir: u.map(c => c * k) }; return [M.asa('pu', p, d.vista ? [] : q.idea === 'altura-y-alcance' ? [giro] : q.idea === 'tiro-oblicuo' ? [rapidez, giro] : [rapidez], 'o')]; };
  return ti()(M, q, { asas }).escena();
});

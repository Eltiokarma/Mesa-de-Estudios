/*
 * Movimiento circular en 3D (docs/holograma.md, «Taller del giro»): la rueda de la fortuna, el ventilador, el carrusel, el
 * óvalo y la cadena de la bicicleta salen de Holo.giro. Aquí se pone la manija de tu cabina: jalarla por el borde es girar.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, gi = () => (nodo ? require('../../../app/sala/holo-giro.js') : root.Holo.giro); if (nodo) module.exports = f(gi); else (root.EscenasDe = root.EscenasDe || {})['fisica.movimiento-circular'] = f(gi); })(typeof self !== 'undefined' ? self : this, gi => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const asas = q.idea === 'arco-y-radian' ? (d, en, { R }) => { const a = d.puntos[0].ang, r = a * M.R; return [M.asa('ca', en(a, 1), [{ control: 'th', dir: [-Math.sin(r) * R, 0, Math.cos(r) * R] }], 'f')]; } : undefined;
  return gi()(M, q, { asas }).escena();
});

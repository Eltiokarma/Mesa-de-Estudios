/*
 * Inducción electromagnética en 3D (docs/holograma.md, «Taller de los imanes»): la espira con su sombra, los imanes, la barra en sus rieles,
 * el generador y el transformador salen de Holo.iman, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-iman.js') : root.Holo.iman); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.induccion-electromagnetica'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});

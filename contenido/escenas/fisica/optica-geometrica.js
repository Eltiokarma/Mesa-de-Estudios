/*
 * Óptica geométrica en 3D (docs/holograma.md, «Taller de la óptica»): la pecera, el láser, la vela, la lupa,
 * los espejos y los rayos salen de Holo.optica, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-optica.js') : root.Holo.optica); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.optica-geometrica'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});

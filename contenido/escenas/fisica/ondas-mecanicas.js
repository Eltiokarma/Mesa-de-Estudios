/*
 * Ondas mecánicas y sonido en 3D (docs/holograma.md, «Taller de las ondas»): la soga, el resorte, la guitarra y el parlante
 * salen de Holo.onda, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-onda.js') : root.Holo.onda); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.ondas-mecanicas'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});

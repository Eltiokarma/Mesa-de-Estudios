/*
 * Números primos y divisores en 3D (docs/holograma.md, «Taller del puesto»): la vitrina, la rifa y el móvil de los factores salen de Holo.puesto, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-puesto.js') : root.Holo.puesto); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.numeros-primos-y-divisores'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});

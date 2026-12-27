/*
 * Ondas electromagnéticas en 3D (docs/holograma.md, «Taller de la luz»): la lámpara, el láser, los campos cruzados,
 * las gráficas y sus objetos salen de Holo.luz, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-luz.js') : root.Holo.luz); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['fisica.ondas-electromagneticas'] = f(va); })(typeof self !== 'undefined' ? self : this, va => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  return va()(M, q).escena();
});

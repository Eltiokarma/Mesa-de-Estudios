/*
 * Análisis combinatorio en 3D (docs/holograma.md, «Taller de la tienda»): las bandejas del menú, el candado, el podio, las mesas, las fichas y la fila
 * salen de Holo.azar, con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-azar.js')] : [root.Holo.tienda, root.Holo.azar]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.analisis-combinatorio'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  return tienda(M, q, { bloques }).escena();
});

/*
 * Ecuaciones polinomiales en 3D: la caja de cartón con sus tres medidas, los huertos, el cuaderno y la regla de madera
 * (docs/holograma.md, «Taller del pupitre» y «Taller de la vereda»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-pupitre.js'), require('../../../app/sala/holo-vereda.js')] : [root.Holo.plano, root.Holo.pupitre, root.Holo.vereda]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['algebra.ecuaciones-polinomiales'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, pupitre, vereda] = va();
  return plano(M, q, pupitre.de(q, vereda)).escena();
});

/*
 * Binomio de Newton en 3D: las cenefas de losetas, el tablero con tarjetas y las calculadoras
 * (docs/holograma.md, «Taller del pupitre» y «Taller de la vereda»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-pupitre.js'), require('../../../app/sala/holo-vereda.js'), require('../../../app/sala/holo-puesto.js')] : [root.Holo.plano, root.Holo.pupitre, root.Holo.vereda, root.Holo.puesto]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['algebra.binomio-de-newton'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, pupitre, vereda, puesto] = va();
  if (q.pieza === 'arit-calculadora') return puesto(M, q).escena();
  return plano(M, q, pupitre.de(q, vereda)).escena();
});

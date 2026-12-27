/*
 * Exponentes y radicales en 3D (docs/holograma.md, «Taller del pupitre»): las losetas, el cuaderno, el tablero de corcho y la regla salen de Holo.pupitre y la calculadora, de Holo.puesto,
 * con las medidas y los números de la figura de siempre.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-pupitre.js'), require('../../../app/sala/holo-puesto.js')] : [root.Holo.plano, root.Holo.pupitre, root.Holo.puesto]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['algebra.exponentes-y-productos-notables'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, pupitre, puesto] = va();
  return q.pieza === 'arit-calculadora' ? puesto(M, q).escena() : plano(M, q, pupitre.de(q)).escena();
});

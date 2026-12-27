/*
 * Números complejos en 3D: el barrio con su plaza, el molinete, el cerro con su lago, el radar, la rueda de la feria y el aspersor; y las
 * gráficas y tablas con los objetos del pupitre (docs/holograma.md, «Taller del barrio»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-pupitre.js'), require('../../../app/sala/holo-vereda.js'), require('../../../app/sala/holo-barrio.js')] : [root.Holo.plano, root.Holo.pupitre, root.Holo.vereda, root.Holo.barrio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['algebra.numeros-complejos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, pupitre, , barrio] = va();
  return plano(M, q, pupitre.de(q, barrio)).escena();
});

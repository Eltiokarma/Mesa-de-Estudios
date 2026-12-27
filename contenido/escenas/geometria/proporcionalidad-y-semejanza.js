/*
 * Congruencia en 3D: las vigas del taller, los retazos de tela, los caseríos y su pozo, la escalera en la pared y las escuadras
 * (docs/holograma.md, «Taller de geometría»). Las medidas son las de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-maqueta.js')] : [root.Holo.plano, root.Holo.maqueta]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['geometria.proporcionalidad-y-semejanza'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, maqueta] = va();
  return plano(M, q, maqueta.de(q.datos)).escena();
});

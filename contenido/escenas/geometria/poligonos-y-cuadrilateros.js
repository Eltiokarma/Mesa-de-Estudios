/*
 * Polígonos y cuadriláteros en 3D: el terreno con sus estacas, la plaza, el geoplano, los marcos del taller y el canal
 * (docs/holograma.md, «Taller de geometría»). Las medidas son las de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-maqueta.js')] : [root.Holo.plano, root.Holo.maqueta]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['geometria.poligonos-y-cuadrilateros'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, maqueta] = va();
  return plano(M, q, maqueta.de(q.datos)).escena();
});

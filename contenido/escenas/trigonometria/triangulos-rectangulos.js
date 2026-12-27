/*
 * Triángulos rectángulos en 3D: la cometa, la antena con su cable, el globo, la combi que se acerca al cerro y el letrero alto
 * (docs/holograma.md, «Taller de geometría»). Las alturas, las distancias y los ángulos son los de la figura de siempre (trig-vista).
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-obra.js')] : [root.Holo.plano, root.Holo.obra]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['trigonometria.triangulos-rectangulos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, obra] = va();
  return plano(M, q, obra.de(q)).escena();
});

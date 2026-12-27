/*
 * Reducción al primer cuadrante en 3D: la veleta, la rueda de la fortuna, el reloj, la rueda de la bicicleta y el ventilador
 * de techo (docs/holograma.md, «Taller de geometría»). Los ángulos, los lados y los
 * números son los de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-noria.js')] : [root.Holo.plano, root.Holo.noria]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['trigonometria.reduccion-al-primer-cuadrante'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, noria] = va();
  return plano(M, q, noria.de(q)).escena();
});

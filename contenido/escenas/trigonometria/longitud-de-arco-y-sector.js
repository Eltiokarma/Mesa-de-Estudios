/*
 * Longitud de arco y sector en 3D: el columpio, el abanico plegado, el limpiaparabrisas, la rueda pintada, las dos monedas y la
 * cadena de la bicicleta (docs/holograma.md, «Taller de geometría»). Las medidas son las de la figura de siempre (trig-arco).
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-obra.js')] : [root.Holo.plano, root.Holo.obra]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['trigonometria.longitud-de-arco-y-sector'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, obra] = va();
  return plano(M, q, obra.de(q)).escena();
});

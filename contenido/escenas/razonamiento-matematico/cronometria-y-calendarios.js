/*
 * Relojes y calendarios en 3D: el tubo de arena del día, el reloj de pared, el celular, el pastillero de la semana, el calendario y la lista en su tablilla.
 * (docs/holograma.md, «Taller del patio»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-patio.js')] : [root.Holo.plano, root.Holo.patio]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.cronometria-y-calendarios'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, patio] = va();
  return plano(M, q, patio.de(q)).escena();
});

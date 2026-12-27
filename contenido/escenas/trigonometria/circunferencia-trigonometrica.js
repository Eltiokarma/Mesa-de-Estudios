/*
 * La circunferencia trigonométrica en 3D: el carrete de hilo, el pedal, la pared con su lámpara, la pileta, el molino y la ventana redonda (docs/holograma.md, «Taller de geometría»). Los ángulos, los lados y los
 * números son los de la figura de siempre: aquí solo se dice qué objeto es cada cosa.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-ronda.js')] : [root.Holo.plano, root.Holo.ronda]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['trigonometria.circunferencia-trigonometrica'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, ronda] = va();
  return plano(M, q, ronda.de(q)).escena();
});

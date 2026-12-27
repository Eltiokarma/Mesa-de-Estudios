/*
 * Razones trigonométricas en 3D: la escalera en la pared, el poste con su sombra, las escuadras, la señal de tránsito, la cuerda del
 * albañil y el techo de calamina (docs/holograma.md, «Taller de geometría»). Las medidas son las de la figura de siempre (trig-objeto).
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-obra.js')] : [root.Holo.plano, root.Holo.obra]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['trigonometria.razones-trigonometricas-agudas'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, obra] = va();
  return plano(M, q, obra.de(q)).escena();
});

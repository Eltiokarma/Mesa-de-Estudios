/*
 * Verdades y mentiras en 3D: quien habla con su globo y su tarjeta, la ventana rota, las mochilas, el mural y el podio.
 * (docs/holograma.md, «Taller del aniversario»). Con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-plano.js'), require('../../../app/sala/holo-fichero.js'), require('../../../app/sala/holo-aniversario.js')] : [root.Holo.plano, root.Holo.fichero, root.Holo.aniversario]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['razonamiento-matematico.verdades-y-mentiras'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [plano, fichero, aniversario] = va(), o = aniversario.de(q, fichero);
  return o ? plano(M, q, o).escena() : null;
});

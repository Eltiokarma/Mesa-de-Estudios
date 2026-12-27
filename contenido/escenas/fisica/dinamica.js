/*
 * Dinámica en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). El taller de mecánica (app/sala/holo-mecanica.js) arma
 * los datos de cada figura: el carrito lleva papas, el costal y el balde cuelgan de una polea, el ascensor tiene su balanza y el
 * auto pasa por una loma de asfalto. Las fuerzas son las flechas de siempre, y el DCL es una vitrina con la misma cosa adentro.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, me = () => (nodo ? require('../../../app/sala/holo-mecanica.js') : root.Holo.mecanica); if (nodo) module.exports = f(me); else (root.EscenasDe = root.EscenasDe || {})['fisica.dinamica'] = f(me); })(typeof self !== 'undefined' ? self : this, me => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos || !(q.datos.objetos || q.datos.cortes)) return null;
  // Sobre la mesa lisa va un costal: la figura plana lo dibuja como caja.
  const px = q.idea === 'plano-y-polea' ? d => ({ ...d, objetos: (d.objetos || []).map(o => (o.tipo === 'caja' ? { ...o, tipo: 'costal' } : o)) }) : undefined;
  return me()(M, q, { px }).escena();
});

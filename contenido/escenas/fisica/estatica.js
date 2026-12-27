/*
 * Estática en 3D (docs/holograma.md, «El molde» y «Objetos de verdad»). El taller de mecánica (app/sala/holo-mecanica.js) arma
 * los datos de cada figura: el costal en la balanza, el letrero de la bodega, el ropero, el resorte que se estira a escala, el sube
 * y baja y el tablón del pintor.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, me = () => (nodo ? require('../../../app/sala/holo-mecanica.js') : root.Holo.mecanica); if (nodo) module.exports = f(me); else (root.EscenasDe = root.EscenasDe || {})['fisica.estatica'] = f(me); })(typeof self !== 'undefined' ? self : this, me => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos || !(q.datos.objetos || q.datos.cortes)) return null;
  return me()(M, q, q.idea === 'nudo-en-equilibrio' ? { cable: 'hierro', frente: -5 } : {}).escena();
});

/*
 * Estadística en 3D (docs/holograma.md, «Taller de la tienda»): los papelitos, la lámina, la torta, las cajas, la fila, el sube y baja, la regla, el camino y las losetas,
 * con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-censo.js')] : [root.Holo.tienda, root.Holo.censo]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.estadistica'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  // La tabla de frecuencias se escribe en la pizarra.
  return tienda(M, q.pieza === 'arit-tabla' ? { ...q, datos: { ...q.datos, escena: 'pizarra' } } : q, { bloques }).escena();
});

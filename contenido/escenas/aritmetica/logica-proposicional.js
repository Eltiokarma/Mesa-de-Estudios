/*
 * Lógica proposicional en 3D (docs/holograma.md, «Taller de la tienda»): las cajas de la agencia, su cartel, la nota y la pizarra de la tabla de verdad,
 * con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-oficina.js')] : [root.Holo.tienda, root.Holo.oficina]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.logica-proposicional'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  // La tabla de verdad se escribe en la pizarra.
  const d = q.datos, E = (d.escenas || [d]).map(e => (e.escena === 'tabla' ? { ...e, escena: 'pizarra' } : e));
  return tienda(M, { ...q, datos: { escenas: E, nota: d.nota } }, { bloques }).escena();
});

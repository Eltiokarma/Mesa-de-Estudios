/*
 * Conjuntos en 3D (docs/holograma.md, «Taller de la tienda»): la tómbola, las loncheras, las credenciales, la carta, los aros y la pizarra,
 * con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-kermes.js')] : [root.Holo.tienda, root.Holo.kermes]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.conjuntos'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  // Los aros y la pizarra vienen de sus propias piezas (arit-venn y arit-tabla).
  const escena = { 'arit-venn': 'venn', 'arit-tabla': 'pizarra' }[q.pieza];
  return tienda(M, escena ? { ...q, datos: { ...q.datos, escena } } : q, { bloques }).escena();
});

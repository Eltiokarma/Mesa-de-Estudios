/*
 * Razones y proporciones en 3D (docs/holograma.md, «Taller de la tienda»): las jarras, la receta, los útiles, los ramos, las cintas, la combi y la reunión,
 * con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-bazar.js')] : [root.Holo.tienda, root.Holo.bazar]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.razones-y-proporciones'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  const { meta, ...d } = q.datos, escena = { etiquetas: 'tarjetas', pizarra: 'cuenta', rondas: 'pizarra' }[d.escena] || d.escena;
  return tienda(M, { ...q, datos: { nota: d.nota, escenas: [...(meta ? [{ escena: 'meta', t: meta }] : []), { ...d, desde: undefined, turno: d.desde, escena }] } }, { bloques }).escena();
});

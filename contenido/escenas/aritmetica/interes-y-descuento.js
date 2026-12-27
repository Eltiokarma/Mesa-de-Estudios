/*
 * Interés y descuento en 3D (docs/holograma.md, «Taller de la tienda»): la libreta con su pila de monedas, el aviso, la letra de cambio, el calendario y los rollos de monedas,
 * con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-oficina.js')] : [root.Holo.tienda, root.Holo.oficina]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.interes-y-descuento'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  // La letra y el aviso del banco son los dos datos de una misma cuenta: van juntos.
  const d = q.datos, E = (d.escenas || [d]).map(e => (e.escena === 'tabla' ? { ...e, escena: 'pizarra' } : e)), a = E.findIndex((e, i) => e.escena === 'letra' && (E[i + 1] || {}).escena === 'aviso');
  if (a >= 0) E.splice(a, 2, { escena: 'trato', letra: E[a], aviso: E[a + 1] });
  return tienda(M, { ...q, datos: { escenas: E, nota: d.nota } }, { bloques }).escena();
});

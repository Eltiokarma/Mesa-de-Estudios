/*
 * Magnitudes proporcionales en 3D (docs/holograma.md, «Taller de la tienda»): la balanza, el tanque, la olla común, la cuadrilla y los sobres salen de Holo.feria,
 * con los mismos datos de la figura. Aquí solo se dice qué acompaña a cada fila de una tabla: su tanque, su tramo de muro o su alumno.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-feria.js')] : [root.Holo.tienda, root.Holo.feria]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.magnitudes-proporcionales'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va(), t = (q.datos.escenas || [q.datos]).find(e => e.escena === 'tabla'), F = t ? t.filas.map(f => (Array.isArray(f) ? f : f.celdas).map(c => parseFloat(c && c.t !== undefined ? c.t : c))) : [];
  const filas = !t ? undefined : q.idea === 'inversa' ? F.map(f => ({ icono: 'tanque', tam: f[0] > 600 ? 1.15 : 0.85, lleno: 1 }))
    : q.idea === 'compuesta' ? (() => { const hecho = F[1][0] * F[1][1] / (F[0][0] * F[0][1]); return [{ icono: 'muro', a: 0, b: 1 }, { icono: 'muro', a: 0, b: hecho }, { icono: 'muro', a: hecho, b: 1 }]; })()
      : q.idea === 'inverso-compuesto' ? [{ icono: 'gente', m: 'teja', tam: 1.1 }, { icono: 'gente', m: 'sulfato', tam: 1.1 }] : undefined;
  return tienda(M, q, { bloques, filas }).escena();
});

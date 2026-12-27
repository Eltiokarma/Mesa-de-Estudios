/*
 * Tanto por ciento en 3D (docs/holograma.md, «Taller de la tienda»): el aula, las etiquetas, los rollos de monedas y la boleta salen de Holo.tienda, con los mismos
 * datos de la figura. Aquí solo se dice qué se vende cuando la figura no lo dibuja: las dos mochilas, el celular y el polo.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-tienda.js') : root.Holo.tienda); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.porcentajes'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const caso = q.momento === 'predice' || q.momento === 'mira', o = {
    variacion: { cosas: caso && q.datos.escena ? [{ icono: 'mochila', tam: 0.8 }, { icono: 'mochila' }] : undefined, cosa: caso && q.datos.escenas ? 'mochila' : undefined },
    sucesivos: { cosa: caso ? 'celular' : 'casaca' },
    'costo-venta': { cosa: caso ? 'polo' : 'chompa' },
    grupos: { filas: caso ? [{ icono: 'colegio', tam: 0.62 }, { icono: 'colegio' }] : undefined },
    igv: { cosa: 'cuaderno' },
  }[q.idea];
  return va()(M, q, o).escena();
});

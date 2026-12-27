/*
 * Mezclas y aleaciones en 3D (docs/holograma.md, «Taller de la tienda»): los sacos, las jarras y el oro salen de Holo.tienda, con los mismos datos de la figura.
 * Aquí solo se dice de qué es cada cosa: café, quinua, maracuyá, almíbar, frutos secos u oro y cobre.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? require('../../../app/sala/holo-tienda.js') : root.Holo.tienda); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.mezclas-y-aleaciones'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const S = (lleva, tam) => ({ icono: 'saco', lleva, tam });
  const o = {
    'precio-medio': { lleva: q.momento === 'predice' ? ['turbia', 'oxido', 'turbia'] : ['barro', 'oxido', 'turbia'], filas: [S('turbia'), S('oxido', 0.8), S('turbia', 1.1)] },
    concentracion: { liquido: q.momento === 'predice' || q.momento === 'mira' ? 'aceite' : 'naranja', puro: q.momento === 'mira' ? 'azucar' : 'naranja', tira: q.momento === 'mira' ? (t, i) => ({ icono: 'olla', nivel: 0.86 * t.total / 20, cargado: i > 0 }) : q.momento === 'lee' ? t => ({ icono: 'jarra', nivel: 0.8, tono: t.puro / t.total }) : undefined },
    aspa: { lleva: ['queso', 'teja', 'naranja'] },
    'retirar-reponer': { liquido: 'naranja', tira: q.momento === 'juega' ? undefined : t => ({ icono: 'bidon', tono: 0.9 * t.puro / t.total }) },
    venta: { lleva: q.momento === 'lee' ? ['turbia'] : ['oxido', 'hueso', 'turbia'], filas: [{ icono: 'jarra', tono: 0.5, nivel: 0.8 }, { icono: 'jarra', tono: 0.06, nivel: 0.8, tam: 0.7 }, { icono: 'bidon', tam: 1.1 }] },
    quilates: { puro: 'bronce', resto: 'cobre', tira: (t, i) => (i ? { icono: 'anillo' } : { icono: 'lingote', tono: 0.45, tam: 0.9 }) },
  }[q.idea];
  return va()(M, q, o).escena();
});

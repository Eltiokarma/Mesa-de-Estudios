/*
 * Sucesiones y series en 3D (docs/holograma.md, «Taller de la tienda»): la gradería, los cubos de chocolate, las pilas de monedas, la cadena de avisos y la barra de chocolate,
 * con los mismos datos de la figura.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, va = () => (nodo ? [require('../../../app/sala/holo-tienda.js'), require('../../../app/sala/holo-coliseo.js')] : [root.Holo.tienda, root.Holo.coliseo]); if (nodo) module.exports = f(va); else (root.EscenasDe = root.EscenasDe || {})['aritmetica.sucesiones-y-series'] = f(va); })(typeof self !== 'undefined' ? self : this, va => (q, M) => {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const [tienda, bloques] = va();
  // La figura se reconoce por sus datos; en «Mira», el paso cambia los de la bandeja y los de la calculadora, igual que en la pieza.
  const P = q.datos.pasos || [], paso = (q.estado && q.estado.paso) | 0, d = P.length ? { ...q.datos, ...P[Math.max(0, Math.min(P.length - 1, paso))] } : q.datos;
  const escena = d.bandejas ? 'bandejas' : d.calcs ? 'calculadora' : d.elementos ? 'regla' : d.bloques ? 'cubitos' : d.columnas ? 'pizarra' : d.objeto === 'cadena' ? 'avisos' : d.objeto;
  return tienda(M, { ...q, datos: { ...d, escena, pasos: undefined } }, { bloques }).escena();
});

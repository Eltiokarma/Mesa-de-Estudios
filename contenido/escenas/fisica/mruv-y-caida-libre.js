/*
 * MRUV y caída libre en 3D (docs/holograma.md, «Taller de la avenida»): la combi con su rastro de cada segundo, la pista de los
 * 100 m, la regla que cae entre los dedos y el patio del colegio salen de Holo.avenida. Aquí se elige quién acompaña a una
 * gráfica suelta: la pelota a la altura de ese paso, el atleta, o la combi y el mototaxi.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, av = () => (nodo ? require('../../../app/sala/holo-avenida.js') : root.Holo.avenida); if (nodo) module.exports = f(av); else (root.EscenasDe = root.EscenasDe || {})['fisica.mruv-y-caida-libre'] = f(av); })(typeof self !== 'undefined' ? self : this, av => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const movil = (d, corte, { movil: m, l, atleta, pelota }) => {
    if (d.x.max === 4) { const alto = corte >= 2 && corte < 5 ? 20 : 0, z = alto * 0.17; return { nombre: 'la pelota', cuerpos: [M.b('pv', -4.5, 0.1, 0, -4.38, 0.2, 3.9, undefined, { m: 'madera' }), M.b('pp', -4.7, -0.7, -0.1, -2.75, 0.7, 0, undefined, { m: 'losa' }), ...[0, 10, 20].map(v => M.l(`pm${v}`, [-4.3, 0, v * 0.17 + 0.05], `${v} m`, { tam: 13, ancla: 'izq' })), ...pelota('pe', [-3.1, -0.1, z], 0.26)] }; }
    if (d.y.nombre === 'x') return { nombre: 'la combi y el mototaxi', cuerpos: [...m('la', 'combi', [-3.85, 0.3, 1.9], 1.55), l('lat', [-3.85, 0, 1.9], 'la combi', { dy: 13 }), ...m('lb', 'mototaxi', [-3.85, 0, 0], 1.55), l('lbt', [-3.85, 0, 0], 'el mototaxi', { dy: 15 })] };
    return { nombre: 'quien corre', cuerpos: atleta('at', [-3.75, 0, 0], 2, corte >= 2 && corte !== Infinity ? -1 : 1) };
  };
  return av()(M, q, { movil }).escena();
});

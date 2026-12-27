/*
 * Movimiento rectilíneo en 3D (docs/holograma.md, «Taller de la avenida»): la combi, el mototaxi, la pista del colegio, las dos
 * carreteras y el río salen de Holo.avenida. Aquí solo se elige quién acompaña a una gráfica suelta: el ciclista, que tiene una
 * recta, o la combi y el mototaxi, que tienen dos.
 */
(function (root, f) { const nodo = typeof module === 'object' && module.exports, av = () => (nodo ? require('../../../app/sala/holo-avenida.js') : root.Holo.avenida); if (nodo) module.exports = f(av); else (root.EscenasDe = root.EscenasDe || {})['fisica.movimiento-rectilineo'] = f(av); })(typeof self !== 'undefined' ? self : this, av => function (q, M) {
  'use strict';
  if (!['lee', 'juega', 'predice', 'mira'].includes(q.momento) || !q.datos) return null;
  const movil = (d, corte, { movil: m, l }) => (d.lineas.length > 1
    ? { nombre: 'la combi y el mototaxi', cuerpos: [...m('la', 'combi', [-3.85, 0.3, 1.9], 1.55), l('lat', [-3.85, 0, 1.9], 'A: combi', { dy: 13 }), ...m('lb', 'mototaxi', [-3.85, 0, 0], 1.55), l('lbt', [-3.85, 0, 0], 'B: mototaxi', { dy: 15 })] }
    : { nombre: 'la bicicleta', cuerpos: [...m('bi', 'bici', [-3.8, 0, 0], 2), l('bit', [-3.8, 0, 0], 'el ciclista', { dy: 15 })] });
  return av()(M, q, { movil }).escena();
});

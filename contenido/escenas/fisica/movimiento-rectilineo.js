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
  // Las mismas manijas que declara la unidad (`arrastres`): la salida y los 5 s, el punto de los 4 s, la vuelta y el primer segundo.
  const asas = (d, V) => {
    const v = q.valores || {}, u = V.Z ? 0 : V.X(1) - V.X(0), en = x => [Math.max(-4.8, Math.min(4.8, V.X(x))), V.y - 0.42, 0.08];
    if (V.Z) return [M.asa('a4', [V.X(4), V.y, V.Z(4 * d.avenida.v)], [{ control: 'v', dir: [0, 0, V.Z(4) - V.Z(0)] }], 'o')];
    if (d.largo) { const x = d.largo - (v.r || 0); return [M.asa('ar', [V.X(x), -0.3, 1.93], [{ control: 'r', dir: [-u, 0, 0] }], 't')]; }
    if (d.segundo) return [M.asa('aa', [V.X(d.x0 + d.v), -0.5, 0.05], [{ control: 'va', dir: [u, 0, 0] }], 'o'), M.asa('ab', [V.X(d.segundo.x0 + d.segundo.v), -0.85, 0.05], [{ control: 'vb', dir: [-u, 0, 0] }], 'o')];
    return [M.asa('a0', en(d.x0), [{ control: 'x0', dir: [u, 0, 0] }], 'f'), M.asa('a5', en(d.x0 + d.segundos * d.v), [{ control: 'v', dir: [d.segundos * u, 0, 0] }], 'o')];
  };
  return av()(M, q, { movil, asas }).escena();
});

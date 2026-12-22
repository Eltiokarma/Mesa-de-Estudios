/*
 * Escenas 3D de «Ángulos en posición normal» (Mesa 7, 22 dic 2026; docs/3d.md): convierten un punto P(x; y) en lo que
 * dibuja la pieza «trig-posicion-3d» y en lo que miden su lectura y sus retos. Sin DOM: window.Posicion3D o require.
 *
 *   escena({ caso, x, y, t }) → { datos, x, y, r, cuad, ang, px, py, llego, sinLado, lee }
 *     caso  'faro'    el rayo barre el mar hasta un barco; x e y se miden sobre el agua, desde el pie del faro
 *           'grua'    la pluma gira hasta dejar la carga sobre P; x e y se miden en el piso de la obra
 *           'molino'  P es una cinta atada a un aspa: plano vertical, y se mide desde el eje, no desde el suelo
 *           'robot'   un brazo de dos tramos doblado: r es la distancia recta de la base a P, no el largo del brazo
 *     x, y  coordenadas de P (enteros de −4 a 4); t de 0 a 1: el lado final gira de 0° a θ hasta T_GIRO y ahí se queda
 *   (px, py) es el punto a la distancia r sobre el lado final en el instante t: r no cambia y los signos sí.
 *   lee = { x, y, r } son los textos de P («x = −3»), los de la lectura. Los rótulos de la figura dan esos mismos valores
 *   cuando el lado final llegó; mientras gira dan solo el signo del punto que viaja («x < 0»), para que no haya dos
 *   valores de x a la vez (auditoría del 22 dic).
 * Coordenadas de la escena (three.js): en los planos horizontales, x a la derecha e y hacia el fondo (−z).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Posicion3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['faro', 'grua', 'molino', 'robot'], T_GIRO = 0.7;
  const GRADOS = 180 / Math.PI;
  const f = (x, d = 1) => { const q = Math.round(x * 10 ** d) / 10 ** d; return (Object.is(q, -0) ? 0 : q).toString().replace('-', '−').replace('.', ','); };
  const ROM = ['', 'I', 'II', 'III', 'IV'];
  const cuadrante = (x, y) => (!x || !y ? 0 : x > 0 ? (y > 0 ? 1 : 4) : y > 0 ? 2 : 3);
  // r exacto en texto: entero o raíz (√13).
  const rTexto = (x, y) => { const c = x * x + y * y, r = Math.sqrt(c); return Number.isInteger(r) ? String(r) : `√${c}`; };
  // Signo de una coordenada del punto que viaja; sobre el eje (a menos de 0,05) no dice nada.
  const signo = (letra, v) => (Math.abs(v) < 0.05 ? '' : `${letra} ${v > 0 ? '>' : '<'} 0`);
  const angulo = (x, y) => { const a = Math.atan2(y, x) * GRADOS; return a < 0 ? a + 360 : a; };
  const OBJETO = {
    faro: 'Un faro en el origen y un barco en P', grua: 'Una grúa torre en el origen y su carga en P',
    molino: 'Un molino con su eje en el origen y una cinta atada al aspa en P', robot: 'Un brazo robótico en el origen y una pieza en P',
  };
  // Brazo del robot: hombro a 1,1 de alto, dos tramos de 3,2 y la pinza a 0,75 sobre la mesa. El codo queda arriba.
  const BRAZO = { hombro: 1.1, tramo: 3.2, pinza: 0.75 };
  function codo(r) {
    const dy = BRAZO.pinza - BRAZO.hombro, L = Math.hypot(r, dy), alto = Math.sqrt(Math.max(0, BRAZO.tramo ** 2 - L * L / 4));
    return { u: r / 2 - dy / L * alto, h: (BRAZO.hombro + BRAZO.pinza) / 2 + r / L * alto };
  }
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'faro', x = val.x || 0, y = val.y || 0, t = val.t === undefined ? 1 : val.t;
    const r = Math.hypot(x, y), sinLado = r === 0, ang = sinLado ? 0 : angulo(x, y), llego = t >= T_GIRO - 1e-9;
    const g = llego ? ang : ang * t / T_GIRO, px = llego ? x : r * Math.cos(g / GRADOS), py = llego ? y : r * Math.sin(g / GRADOS);
    const cuad = cuadrante(x, y), vertical = caso === 'molino';
    const donde = cuad ? `en el cuadrante ${ROM[cuad]}` : 'sobre un eje';
    const alt = sinLado ? `${OBJETO[caso]}: P está en el origen y no hay lado final.`
      : `${OBJETO[caso]}(${f(x)}; ${f(y)}), ${donde}: x = ${f(x)}, y = ${f(y)} y r = ${rTexto(x, y)}, siempre positivo.`;
    const lee = { x: `x = ${f(x)}`, y: `y = ${f(y)}`, r: `r = ${rTexto(x, y)}` };
    const datos = {
      escena: `posicion-${caso}`, caso, vertical, sinLado, llego, P: [x, y], vivo: [px, py], r, ang: g,
      codo: caso === 'robot' && !sinLado ? codo(r) : null,
      // Mientras gira, el punto que viaja solo dice su signo (los valores son los de P: así no hay dos x a la vez).
      rotulos: { x: llego ? lee.x : signo('x', px), y: llego ? lee.y : signo('y', py), r: lee.r, ang: 'θ' },
      vista: vertical ? { giro: -24, inclinacion: 8 } : { giro: -18, inclinacion: 42 }, alt,
    };
    return { datos, caso, x, y, r, cuad, ang, px, py, llego, sinLado, lee };
  }
  return { CASOS, T_GIRO, BRAZO, ROM, escena, codo, cuadrante, rTexto, angulo, signo };
});

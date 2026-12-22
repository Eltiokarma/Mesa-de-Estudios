/*
 * Escenas 3D de la reducción al primer cuadrante (Mesa 8, 22 dic 2026; docs/3d.md): convierten los valores de la mesa
 * «P viaja al primer cuadrante» (trigonometria.reduccion-al-primer-cuadrante) en lo que dibuja la pieza «trig-reduccion-3d»
 * y en lo que miden su lectura y sus retos (regla 1). Sin DOM: en el navegador es window.Reduccion3D.
 *
 *   escena({ caso, phi, t }) → { datos, theta, alfa, P: [x, y], Pf: [x, y], giros: [g1, g2], altura }
 *     caso  'rampa'      θ = 720° + φ   un auto en una rampa de caracol: baja 2 pisos (2 vueltas) y queda justo debajo
 *           'cuaderno'   θ = 90° + φ    la hoja izquierda se pasa sobre el eje y (el lomo)
 *           'quiosco'    θ = −90° + φ   la tapa cuelga del eje x (las bisagras) y se levanta media vuelta
 *           'mapa'       θ = 180° + φ   dos dobleces: sobre el eje y y luego sobre el eje x
 *           'servilleta' θ = 90° + φ    un doblez sobre el eje y y luego una volteada sobre la diagonal y = x
 *     phi   ángulo agudo φ, en grados
 *     t     avance del movimiento, de 0 a 100: descansa en los extremos (y entre los dos movimientos, si son dos)
 *
 * Marco de la hoja: (x, y) en el plano de la hoja y h, lo que se levanta de ella (en la rampa, la altura). P está siempre a
 * R = 10 unidades del origen (m, cm o dm según el objeto). Todo movimiento es rígido: ninguna medida cambia en el viaje.
 *
 * lugar(caso, giros, [x, y, h], zona) → [x, y, h] ya movido. zona: el trozo de la hoja al que pertenece el punto, según el
 * cuadrante donde empezó (1 a 4). marco(caso, giros, zona) → { o, u, v, w }: el mismo movimiento como marco (origen y ejes).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Reduccion3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const R = 10, LADO = 11, PISO = 3, CAPA = 0.06;   // radio, medio lado de la hoja, alto de un piso (m) y grosor de una capa
  const CASO = {
    rampa: { base: 720, unidad: 'm', zona: 1, dos: false, vista: [-22, 33], distancia: 8.2, escala: 0.165, centro: [0, 0, 2.6] },
    cuaderno: { base: 90, unidad: 'cm', zona: 2, dos: false, vista: [-24, 44], distancia: 7.6, escala: 0.19, centro: [0, 0, 1.6] },
    quiosco: { base: -90, unidad: 'dm', zona: 4, dos: false, vista: [-34, 12], distancia: 8, escala: 0.165, centro: [0, 0, 2] },
    mapa: { base: 180, unidad: 'cm', zona: 3, dos: true, vista: [-24, 44], distancia: 7.8, escala: 0.19, centro: [0, 0, 1.6] },
    servilleta: { base: 90, unidad: 'cm', zona: 2, dos: true, vista: [-20, 38], distancia: 7.8, escala: 0.19, centro: [0, 3, 2.6] },
  };
  const CASOS = Object.keys(CASO);
  const rad = g => g * Math.PI / 180, lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const f = (x, d = 1) => { const r = Math.round(x * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ','); };
  const suave = x => { const u = lim(x, 0, 1); return u * u * (3 - 2 * u); };

  // Avance de cada movimiento, de 0 a 1. Uno solo: de t = 12 a 88. Dos: de 8 a 46 y de 54 a 92.
  function avances(caso, t) {
    if (!CASO[caso].dos) return [suave((t - 12) / 76), 0];
    return [suave((t - 8) / 38), suave((t - 54) / 38)];
  }
  const girosDe = (caso, t) => { const [a, b] = avances(caso, t); return caso === 'rampa' ? [720 * a, 0] : [180 * a, 180 * b]; };

  // Media vuelta alrededor de una recta por el origen: `lejos` es lo que el punto se aparta de ella; se levanta y pasa al otro lado.
  const vuelta = (lejos, h, g) => [lejos * Math.cos(rad(g)) + h * Math.sin(rad(g)), -lejos * Math.sin(rad(g)) + h * Math.cos(rad(g))];
  function lugar(caso, giros, p, zona) {
    let [x, y, h] = [p[0], p[1], p[2] || 0];
    const [g1, g2] = giros;
    if (caso === 'cuaderno' || caso === 'mapa' || caso === 'servilleta') {
      if (zona === 2 || zona === 3) { [x, h] = vuelta(x, h, g1); h += CAPA * g1 / 180; }
    }
    if (caso === 'mapa' && (zona === 3 || zona === 4)) { [y, h] = vuelta(y, h, g2); h += 3 * CAPA * g2 / 180; }
    if (caso === 'quiosco' && (zona === 3 || zona === 4)) { [y, h] = vuelta(y, h, g1); h += 3 * CAPA * g1 / 180; }
    if (caso === 'servilleta' && g2) {
      // La diagonal y = x es el eje; la servilleta sube mientras gira, para no atravesar la mesa.
      const s = (x + y) / Math.SQRT2; let w = (x - y) / Math.SQRT2;
      [w, h] = vuelta(w, h, g2); h += LADO / Math.SQRT2 * Math.sin(rad(g2)) + CAPA * g2 / 180;
      x = (s + w) / Math.SQRT2; y = (s - w) / Math.SQRT2;
    }
    return [x, y, h];
  }
  function marco(caso, giros, zona) {
    const o = lugar(caso, giros, [0, 0, 0], zona), eje = e => lugar(caso, giros, e, zona).map((v, i) => v - o[i]);
    return { o, u: eje([1, 0, 0]), v: eje([0, 1, 0]), w: eje([0, 0, 1]) };
  }
  const polar = (g, r) => [(r === undefined ? R : r) * Math.cos(rad(g)), (r === undefined ? R : r) * Math.sin(rad(g))];
  const alturaRampa = g => PISO * g / 360;

  const NOMBRE = {
    rampa: ['Un auto en una rampa de caracol', 'baja 2 pisos y queda justo debajo de donde estaba'],
    cuaderno: ['Un cuaderno abierto de hojas cuadriculadas', 'la hoja izquierda pasa sobre el lomo hasta el lado derecho'],
    quiosco: ['Un quiosco con una tapa que cuelga de sus bisagras', 'la tapa se levanta media vuelta hasta la pared de arriba'],
    mapa: ['Un mapa de papel abierto', 'se dobla sobre el eje y y después sobre el eje x'],
    servilleta: ['Una servilleta de tela', 'se dobla sobre el eje y y después se voltea sobre su diagonal'],
  };

  function escena(v) {
    const caso = CASO[v.caso] ? v.caso : 'rampa', c = CASO[caso], phi = lim(Math.round(v.phi), 0, 90), t = lim(v.t || 0, 0, 100);
    const theta = c.base + phi, P = polar(theta), giros = girosDe(caso, t), fin = girosDe(caso, 100);
    const Pf = caso === 'rampa' ? polar(theta - 720) : lugar(caso, fin, [P[0], P[1], 0], c.zona).slice(0, 2);
    const alfa = Math.round(Math.atan2(Math.abs(P[1]), Math.abs(P[0])) * 180 / Math.PI);
    const u = c.unidad, enInicio = giros[0] === 0, llego = giros[0] === fin[0] && giros[1] === fin[1];
    const alto = caso === 'rampa' ? alturaRampa(theta - giros[0]) : lugar(caso, giros, [P[0], P[1], 0], c.zona)[2];
    const par = q => `(${f(q[0])}; ${f(q[1])})`;
    const datos = {
      caso, phi, theta, t, alfa, P, Pf, giros, enInicio, llego, zona: c.zona, base: c.base, r: R, lado: LADO, piso: PISO,
      vista: { giro: c.vista[0], inclinacion: c.vista[1] }, distancia: c.distancia, escala: c.escala, centro: c.centro, parado: caso === 'quiosco',
      rotulos: {
        theta: `θ = ${f(theta)}°`, alfa: `α = ${f(alfa)}°`,
        x: `x = ${f(P[0])} ${u}`, y: `y = ${f(P[1])} ${u}`, xf: `x = ${f(Pf[0])} ${u}`, yf: `y = ${f(Pf[1])} ${u}`,
        lx: `${f(Math.abs(P[0]))} ${u}`, ly: `${f(Math.abs(P[1]))} ${u}`,
      },
      alt: `${NOMBRE[caso][0]}. P está a ${R} ${u} del origen, con θ = ${f(theta)}°, en ${par(P)}. Al moverse, ${NOMBRE[caso][1]}, y P llega a P′ ${par(Pf)}.`,
    };
    return { datos, caso, phi, theta, alfa, P, Pf, giros, altura: alto, base: c.base, unidad: u };
  }
  return { escena, lugar, marco, polar, alturaRampa, girosDe, f, CASO, CASOS, R, LADO, PISO, CAPA };
});

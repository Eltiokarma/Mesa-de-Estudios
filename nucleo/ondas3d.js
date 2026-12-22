/*
 * Escenas 3D de Funciones trigonométricas (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «Cuatro
 * lugares, una misma onda» (trigonometria.funciones-trigonometricas) en lo que dibuja la pieza «trig-ondas-3d» y en lo
 * que miden su lectura y sus retos. El seno y el coseno salen del motor de plantillas/circunferencia-trig (regla 1);
 * aquí solo se escala y se ubica, así la figura, la lectura y los retos usan el mismo número. Sin DOM: en el navegador es
 * window.Ondas3D (con MotorCircTrig ya cargado por `requiere`) y en Node, require('./ondas3d.js').
 *
 *   escena({ caso, A, B, C, D, x }) → { datos, y, alto, bajo, medio, T, inicio, real, periodo, unidad, sujeto }
 *     sujeto: lo que sube y baja, para la lectura («El agua», «El foco», «El bloque», «La cuerda»).
 *     y = A sen(Bx + C) + D, con x y C en grados. En los cuatro casos x = 360° es una vuelta entera del reloj del lugar:
 *     'marea'    altura del agua en un muelle, en metros;                 360° = 1 día
 *     'rueda'    altura de un foco atado a un rayo de una bicicleta que gira en su soporte, en decímetros; 360° = 1 s
 *     'resorte'  altura de un bloque que cuelga y deja su trazo, en decímetros;                            360° = 2 s
 *     'cuerda'   altura del centro de una cuerda de guitarra sobre el mástil, en milímetros;               360° = 1/110 s
 *
 * Coordenadas de la escena: 1 unidad = 1 unidad de y. El objeto está en X = 0; el papel, detrás (Z = Z_PAPEL), pasa hacia
 * la izquierda, así que el valor de hace s grados está en X = −s · LARGO/360. En la rueda, el trazo del foco es una
 * hélice: su altura es la onda y su fondo (Z) es A cos(Bx + C).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/circunferencia-trig/motor.js') : () => root.MotorCircTrig;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Ondas3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const LARGO = 7.2, Z_PAPEL = -2.7, ALTO_PAPEL = 6.4, N = 96;
  // vuelta: lo que dura x = 360° en el lugar; cuanto: escribe esa duración dividida entre B.
  const LUGARES = {
    marea: { nombre: 'la marea en el muelle', unidad: 'm', que: 'altura del agua', sujeto: 'El agua', vuelta: 24, tiempo: 'h' },
    rueda: { nombre: 'el foco en la rueda', unidad: 'dm', que: 'altura del foco', sujeto: 'El foco', vuelta: 1, tiempo: 's' },
    resorte: { nombre: 'el bloque en el resorte', unidad: 'dm', que: 'altura del bloque', sujeto: 'El bloque', vuelta: 2, tiempo: 's' },
    cuerda: { nombre: 'la cuerda de guitarra', unidad: 'mm', que: 'altura de la cuerda', sujeto: 'La cuerda', vuelta: 1 / 110, tiempo: 's' },
  };
  const CASOS = Object.keys(LUGARES);
  const f = (v, d = 2) => {
    const r = Math.round(v * 10 ** d) / 10 ** d;
    return String(Object.is(r, -0) ? 0 : r).replace('.', ',').replace('-', '−');
  };
  const alturaEn = (v, x) => v.A * motor().valor('sen', v.B * x + v.C) + v.D;
  const fondoEn = (v, x) => v.A * motor().valor('cos', v.B * x + v.C);

  function escena(o) {
    const v = { caso: o.caso, A: Number(o.A), B: Number(o.B), C: Number(o.C || 0), D: Number(o.D), x: Number(o.x || 0) };
    const L = LUGARES[v.caso];
    if (!L) throw new Error(`caso desconocido: ${v.caso}`);
    if (!(v.A > 0) || !(v.B > 0)) throw new Error('A y B deben ser positivos');
    const y = alturaEn(v, v.x), T = 360 / v.B, inicio = alturaEn(v, 0), real = L.vuelta / v.B;
    const puntos = [], helice = [];
    for (let k = 0; k <= N; k++) {
      const s = 360 * k / N, X = -s * LARGO / 360, h = alturaEn(v, v.x - s);
      puntos.push([X, h, Z_PAPEL]);
      if (v.caso === 'rueda') helice.push([X, h, fondoEn(v, v.x - s)]);
    }
    // La cuerda: cada 15° hacia atrás, su forma entera; quieta en los extremos y con todo el vaivén en el centro.
    const cuerdas = [];
    if (v.caso === 'cuerda') for (let k = 0; k <= 24; k++) {
      const h = puntos[k * N / 24][1] - v.D, fila = [];
      for (let j = 0; j <= 12; j++) fila.push([puntos[k * N / 24][0], v.D + h * motor().valor('sen', 15 * j), 2.4 - 4.8 * j / 12]);
      cuerdas.push(fila);
    }
    const u = L.unidad;
    const periodo = v.caso === 'cuerda' ? `${f(110 * v.B, 0)} veces por segundo` : `cada ${f(real)} ${L.tiempo}`;
    const datos = {
      escena: `onda-${v.caso}`, caso: v.caso, A: v.A, B: v.B, C: v.C, D: v.D, x: v.x, y, T, largo: LARGO, zPapel: Z_PAPEL, altoPapel: ALTO_PAPEL,
      foco: v.caso === 'rueda' ? [0, y, fondoEn(v, v.x)] : [0, y, 0], giro: v.B * v.x + v.C,
      puntos, helice, cuerdas, anchoT: T * LARGO / 360,
      marca: [-v.x * LARGO / 360, inicio, Z_PAPEL],        // el punto x = 0, donde C decide la altura
      textos: { A: `A = ${f(v.A)} ${u}`, D: `D = ${f(v.D)} ${u}`, T: `T = ${f(T)}°`, C: `x = 0: C = ${f(v.C)}°`, y: `y = ${f(y)} ${u}` },
      alt: `${L.nombre[0].toUpperCase()}${L.nombre.slice(1)}: la ${L.que} va de ${f(v.D - v.A)} a ${f(v.D + v.A)} ${u} y se repite ${periodo}. En x = ${f(v.x)}° está a ${f(y)} ${u}; detrás, un papel que avanza guarda la onda.`,
    };
    return { datos, caso: v.caso, y, alto: v.D + v.A, bajo: v.D - v.A, medio: v.D, T, inicio, real, periodo, unidad: u, sujeto: L.sujeto };
  }
  return { escena, alturaEn, LUGARES, CASOS, LARGO, Z_PAPEL, ALTO_PAPEL, f };
});

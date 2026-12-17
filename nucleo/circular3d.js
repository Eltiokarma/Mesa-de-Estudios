/*
 * Escenas 3D del movimiento circular (Mesa 4, 17 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco cosas
 * que giran» de fisica.movimiento-circular en lo que dibuja la pieza «fis-giro-3d» y en lo que miden su lectura y sus
 * retos. Toda la física sale del motor de la plantilla (plantillas/movimiento-circular/motor.js, window.MotorCircular):
 * mcu da ω, v, T, f y a_c; vectorial da la posición y la velocidad del punto en cada instante. Lo único propio de aquí es
 * la piedra que se suelta de la honda: después de soltarse no la jala nada, así que sigue derecho (MRU) con la velocidad
 * que tenía, P = P_s + v⃗_s · (t − t_s). Sin DOM: funciona en el navegador (window.Circular3D) y en Node.
 *
 *   CASOS                       los cinco casos: nombre, radio mayor R (m), período T con ritmo ×1 (s), plano del giro
 *   escena({ caso, p, ritmo, t })
 *     caso    'bici' | 'fortuna' | 'carrusel' | 'honda' | 'curva'
 *     p       distancia del punto al eje, en % de R (25 a 100)
 *     ritmo   multiplica la velocidad angular del caso (0,5 a 2)
 *     t       tiempo en pantalla (s). Cada caso va en cámara lenta o rápida para que, con ritmo ×1, una vuelta dure
 *             VUELTA_PANTALLA s en pantalla: el tiempo real es t · T / VUELTA_PANTALLA.
 *   → { datos, caso, nombre, r, omega, T, f, v, ac, tReal, vueltas, suelta, fuera, factor }
 *
 * Coordenadas de física, z hacia arriba (la pieza las pasa a three.js). El eje de giro pasa por el origen: horizontal (y)
 * en las ruedas que giran de pie, vertical (z) en lo que gira acostado. El radio mayor de cada caso mide rs en la escena (RS, salvo
 * en la honda, más chica para que se vea volar la piedra).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/movimiento-circular/motor.js') : () => root.MotorCircular;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Circular3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const TAU = 2 * Math.PI;
  const VUELTA_PANTALLA = 4;          // s de pantalla por vuelta, con ritmo ×1
  const SUELTA_PANTALLA = 6.5;        // la honda suelta la piedra a los 6,5 s de pantalla (1,625 vueltas con ritmo ×1)
  const RS = 1.6;                     // radio mayor de cada caso en la escena (la honda, 1: su piedra vuela lejos)
  const L_FLECHA = 1.5;               // la flecha más larga de un caso (p = 100 %, ritmo ×2) mide esto en la escena
  const LEJOS = 3.4;                  // la piedra suelta deja de verse más allá de esta distancia del eje (escena)
  // sentido: +1 contra las agujas del reloj, visto de frente (las de pie) o desde arriba (las acostadas); la bicicleta
  // avanza hacia +x, así que su rueda gira a favor de las agujas (−1). ang0: dónde arranca el punto (grados).
  const CASOS = {
    bici: { nombre: 'Rueda de bicicleta', R: 0.35, T: 0.4, plano: 'vertical', sentido: -1, ang0: 90, distancia: 8,
      vista: { giro: 22, inclinacion: 12 } },
    fortuna: { nombre: 'Rueda de la fortuna', R: 8, T: 40, plano: 'vertical', sentido: 1, ang0: -90, distancia: 7.6,
      vista: { giro: 24, inclinacion: 10 } },
    carrusel: { nombre: 'Carrusel', R: 4, T: 12, plano: 'horizontal', sentido: 1, ang0: -90, distancia: 7.2,
      vista: { giro: 18, inclinacion: 34 } },
    honda: { nombre: 'Honda', R: 0.8, T: 0.4, plano: 'horizontal', sentido: 1, ang0: -90, distancia: 8.4, rs: 1,
      vista: { giro: 10, inclinacion: 42 } },
    curva: { nombre: 'Auto en una rotonda', R: 48, T: 24, plano: 'horizontal', sentido: 1, ang0: -90, distancia: 6.6,
      vista: { giro: 16, inclinacion: 38 } },
  };
  const ORDEN = ['bici', 'fortuna', 'carrusel', 'honda', 'curva'];
  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  // Del plano del giro (u a lo largo del radio inicial, w a 90°) al espacio.
  const enPlano = (c, u, w, alto = 0) => (c.plano === 'vertical' ? [u, alto, w] : [u, w, alto]);

  function escena(o) {
    const c = CASOS[o.caso];
    if (!c) throw new Error(`caso desconocido: ${o.caso}`);
    const M = motor(), p = Number(o.p), ritmo = Number(o.ritmo), t = Math.max(0, Number(o.t) || 0);
    if (!(p > 0 && p <= 100)) throw new Error(`p fuera de rango: ${o.p}`);
    if (!(ritmo > 0)) throw new Error(`ritmo inválido: ${o.ritmo}`);
    const r = c.R * p / 100, T = c.T / ritmo;
    const m = M.mcu({ r, periodo: T });
    const omega = c.sentido * m.omega;                            // con signo: + contra las agujas del reloj
    const factor = c.T / VUELTA_PANTALLA;                         // s reales por s de pantalla
    const tReal = t * factor;
    const RSc = c.rs || RS, k = RSc / c.R;                                           // escena por metro
    const tS = o.caso === 'honda' ? SUELTA_PANTALLA * factor : Infinity;
    const suelta = tReal > tS + 1e-12;
    // Posición y velocidad del punto (el motor, forma vectorial del MCU; en la honda suelta, en el instante de soltar).
    const vec = M.vectorial({ r, omega, theta0: c.ang0, t1: suelta ? tS : tReal, t2: (suelta ? tS : tReal) + 1 });
    let P = [vec.p1.x, vec.p1.y];
    const V = [vec.v1.x, vec.v1.y], A = suelta ? [0, 0] : [vec.a1.x, vec.a1.y];
    if (suelta) P = [P[0] + V[0] * (tReal - tS), P[1] + V[1] * (tReal - tS)];   // MRU: nada la jala al centro
    const ac = suelta ? 0 : m.ac;
    const fuera = suelta && Math.hypot(P[0], P[1]) * k > LEJOS;
    // Flechas: proporcionales dentro del caso (la más larga, con p = 100 % y ritmo ×2, mide L_FLECHA).
    const vMax = TAU * c.R * 2 / c.T, acMax = (TAU * 2 / c.T) ** 2 * c.R;
    const lv = L_FLECHA * m.v / vMax, la = L_FLECHA * ac / acMax;
    const uv = m.v > 0 ? [V[0] / m.v, V[1] / m.v] : [0, 0], amod = Math.hypot(A[0], A[1]);
    const ua = amod > 0 ? [A[0] / amod, A[1] / amod] : [0, 0];
    const Pe = [P[0] * k, P[1] * k];
    const punto = enPlano(c, Pe[0], Pe[1]);
    const ang = Math.atan2(P[1], P[0]);                           // ángulo del rotor (rad) mientras no se suelte
    const angRotor = suelta ? Math.atan2(vec.p1.y, vec.p1.x) : ang;
    // Arco recorrido en la vuelta actual (desde que el punto pasó por su arranque), 48 puntos siempre.
    const girado = Math.abs(omega) * (suelta ? tS : tReal), enVuelta = girado % TAU;
    const arco = [];
    for (let n = 0; n <= 48; n++) {
      const a = c.ang0 * Math.PI / 180 + Math.sign(omega) * enVuelta * n / 48;
      arco.push(enPlano(c, p / 100 * RSc * Math.cos(a), p / 100 * RSc * Math.sin(a)));
    }
    const recta = suelta ? (() => {
      const S = [vec.p1.x * k, vec.p1.y * k];
      return [enPlano(c, S[0], S[1]), enPlano(c, S[0] + uv[0] * LEJOS * 1.6, S[1] + uv[1] * LEJOS * 1.6)];
    })() : null;
    const datos = {
      escena: o.caso, objeto: o.caso, plano: c.plano, RS: RSc, rS: RSc * p / 100, p, ang: angRotor, sentido: c.sentido,
      vista: c.vista, distancia: c.distancia, punto, fuera, suelta,
      v: { de: punto, a: enPlano(c, Pe[0] + uv[0] * lv, Pe[1] + uv[1] * lv) },
      ac: { de: punto, a: enPlano(c, Pe[0] + ua[0] * la, Pe[1] + ua[1] * la) },
      arco, recta,
      rotuloR: `r = ${f(r, r < 1 ? 2 : 0)} m`,
    };
    const vueltas = girado / TAU;
    datos.alt = suelta
      ? `${c.nombre}: la piedra ya se soltó a ${f(m.v, 1)} m/s y sigue en línea recta, tangente al círculo de ${f(r, 2)} m; ya nada la jala al centro.`
      : `${c.nombre}: un punto a ${f(r, r < 1 ? 2 : 1)} m del eje da una vuelta cada ${f(T, 2)} s (ω = ${f(m.omega, 2)} rad/s). `
        + `Va a ${f(m.v, 1)} m/s, tangente al círculo, y su aceleración centrípeta, de ${f(m.ac, m.ac < 10 ? 2 : 0)} m/s², apunta al centro.`;
    return { datos, caso: o.caso, nombre: c.nombre, r, omega: m.omega, T, f: m.frecuencia, v: m.v, ac, tReal, vueltas,
      suelta, fuera, factor, tSuelta: tS };
  }

  return { CASOS, ORDEN, escena, VUELTA_PANTALLA, SUELTA_PANTALLA, RS, f };
});

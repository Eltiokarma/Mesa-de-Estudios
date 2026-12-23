/*
 * Inducción en 3D (Mesa 6, 17 dic 2026; docs/3d.md): las escenas de la mesa «Donde nace la corriente» de
 * fisica.induccion-electromagnetica. Convierte los valores de la mesa (montaje, rapidez, vueltas y el tiempo que corre
 * solo) en lo que dibuja la pieza fis-induccion-3d y en lo que miden su lectura y sus retos, con el mismo número (regla 1).
 *
 *   escena({ caso, v, N, t }) → { datos, medidas }
 *     caso: 'iman' | 'generador' | 'barra' | 'entra' | 'trafo' | 'bateria'   (CASOS)
 *     v: rapidez en m/s (1 a 4): la del imán, la del chorro de agua que mueve la turbina, la de la varilla o la de la espira
 *     N: vueltas (100 a 400): de la bobina del imán, de la espira del generador, de la espira que cruza el campo o de la
 *        secundaria del transformador (la primaria tiene NP = 200). La varilla es una sola vuelta.
 *     t: el tiempo de la animación (0 a 4 s), en cámara lenta: 1 s de la mesa es 0,1 s de verdad (TRANSFORMADOR: 1/120)
 *   medidas = { Phi (Wb, por vuelta), fem (V, con signo), I (A, con signo), quieto (el flujo no cambia),
 *               femPico (V: el mayor |ε| del montaje con esa v y N), ... lo propio de cada montaje }
 *
 * De dónde sale cada número (plantillas/induccion/motor.js, MotorInduccion, con sus casos):
 *   - imán y bobina: movimientoIman (entra, se queda, sale), flujoIman y femIman (ε = −N·dΦ/dt), lenz (qué cara de la
 *     bobina mira al imán y si lo repele o lo atrae).
 *   - generador: generador y femGenerador (ε = N·B·A·ω·sen ωt).
 *   - varilla sobre rieles: femMovimiento (ε = B·L·v, la corriente y su sentido).
 *   - espira que cruza el campo y batería: faraday con el flujo un instante antes y uno después (ε = −N·ΔΦ/Δt).
 *   - transformador: transformador (Vs = Vp·Ns/Np; con continua, Vs = 0).
 * Las cargas que avanzan (puntos claros, en el sentido de la corriente) recorren su circuito una distancia proporcional
 * a la carga que pasó, Q = N·(Φ0 − Φ)/R: van rápido cuando el flujo cambia rápido y se quedan quietas cuando no cambia.
 * El camino de cada circuito va en el sentido de la mano derecha respecto de la normal con que se mide Φ, así el sentido
 * en que avanzan cumple la ley de Lenz (lo comprueban las pruebas contra motor.lenz y motor.femMovimiento).
 *
 * Coordenadas: centímetros, z hacia arriba, el tablero del taller en z = 0. Sin DOM: corre en el navegador
 * (window.Induccion3D, con window.MotorInduccion ya cargado por `requiere`) y en Node.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/induccion/motor.js') : () => root.MotorInduccion;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Induccion3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const M = () => motor();
  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const TAU = 2 * Math.PI;

  const CASOS = [
    { valor: 'iman', texto: 'Imán y bobina' },
    { valor: 'generador', texto: 'Central (maqueta)' },
    { valor: 'barra', texto: 'Varilla en rieles' },
    { valor: 'entra', texto: 'Espira que cruza' },
    { valor: 'trafo', texto: 'Transformador' },
    { valor: 'bateria', texto: 'Con batería' },
  ];
  const LENTO = 10;                       // cámara lenta: 1 s de la mesa = 0,1 s de verdad
  const T_FIN = 4;                        // la animación dura 4 s y vuelve a empezar

  // ---------- Medidas de los montajes (cm salvo que se diga) ----------
  const IMAN = { d0: 0.10, tIn: 0.4, tOut: 2.4, R: 200, largo: 7, ancho: 1.6, z: 4 };   // d0 en m; R del galvanómetro (Ω)
  const BOB = { x0: -3, x1: 3, r: 2.3, z: 4, vueltas: 12 };                              // bobina del imán (vueltas del dibujo)
  const GALV = { en: [-9.5, 3, 0], esc: 0.08 };                                           // escala del galvanómetro: ±80 mA
  // ω = 5π·v rad/s: en una turbina Pelton las cucharas van a la mitad de la rapidez del chorro, así el borde está a 1/(10π) m ≈ 3,2 cm.
  const GEN = { B: 0.1, lado: 6, z: 6, R: 10, rueda: 100 / (10 * Math.PI), yRueda: 10 };
  const BAR = { B: 0.75, L: 20, x0: 6, x1: 38, largo: 42, R: 1 };                       // L en cm (0,2 m)
  const ENT = { B: 0.05, lado: 10, xa: 0, xb: 24, ancho: 18, xi: -13, xf: 27, R: 5 };    // región del campo de xa a xb
  const TRA = { Np: 200, Vp: 220, f: 60, R: 100, vueltasP: 10, lento: 120 };            // la red de 60 Hz, 120 veces más lenta
  const BAT = { V: 12, tOn: 0.4, tOff: 2.4, tau: 0.02, PhiF: 1e-3, R: 100 };            // tau y PhiF de verdad (s, Wb)
  const NUC = { x0: -8, x1: 8, z0: 1, z1: 17, g: 3 };                                   // núcleo de hierro (patas de 3 cm)

  // ---------- Geometría compartida ----------
  // Hélice de una bobina alrededor de un eje (x o z), de a a b, con `vueltas` vueltas. Sentido: mano derecha respecto
  // de +eje si sentido = 1 (respecto de −eje si −1). Devuelve puntos en cm.
  function helice(eje, centro, a, b, r, vueltas, sentido, pasos) {
    const n = pasos || Math.max(24, Math.round(vueltas * 14)), pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, ang = sentido * TAU * vueltas * u, s = a + (b - a) * u;
      if (eje === 'x') pts.push([s, centro[1] + r * Math.cos(ang), centro[2] + r * Math.sin(ang)]);
      else pts.push([centro[0] + r * Math.cos(ang), centro[1] + r * Math.sin(ang), s]);
    }
    return pts;
  }
  // Largo acumulado de una polilínea y el punto a la distancia s (cerrada: s da la vuelta; abierta: rebota en los
  // extremos, como las cargas que van y vuelven por una bobina que sigue el circuito).
  function largos(pts, cerrada) {
    const p = cerrada ? pts.concat([pts[0]]) : pts, L = [0];
    for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]));
    return { p, L, total: L[L.length - 1] };
  }
  function puntoEn(m, s) {
    let i = 1; while (i < m.L.length - 1 && m.L[i] < s) i++;
    const u = (s - m.L[i - 1]) / ((m.L[i] - m.L[i - 1]) || 1);
    return m.p[i - 1].map((x, k) => x + (m.p[i][k] - x) * u);
  }
  // Cargas repartidas cada `paso` cm a lo largo del camino, corridas `avance` cm en el sentido del camino.
  function cargasEn(pts, cerrada, avance, paso) {
    const m = largos(pts, cerrada), n = Math.max(2, Math.floor(m.total / paso)), d = m.total / n, out = [];
    for (let i = 0; i < n; i++) {
      let s = i * d + avance;
      if (cerrada) s = ((s % m.total) + m.total) % m.total;
      else { const per = 2 * m.total; s = ((s % per) + per) % per; if (s > m.total) s = per - s; }
      out.push(puntoEn(m, s).map(x => Math.round(x * 1e4) / 1e4));
    }
    return out;
  }
  const girarY = (p, c, a) => {           // giro de un punto alrededor del eje y que pasa por c (ángulo a, en rad)
    const x = p[0] - c[0], z = p[2] - c[2], co = Math.cos(a), si = Math.sin(a);
    return [c[0] + x * co + z * si, p[1], c[2] - x * si + z * co];
  };

  // Líneas del imán de barra en 3D: las del plano (motor.lineasIman) giradas alrededor de su eje. En el marco del imán:
  // centro en el origen, el norte hacia −x (mira a la bobina). Se calculan una vez.
  let lineasImanCache = null;
  function lineasIman() {
    if (lineasImanCache) return lineasImanCache;
    const L = IMAN.largo / 100, planas = M().lineasIman({ x: 0, y: 0, largo: L, ang: 180 }, 8, { x0: -0.13, x1: 0.13, y0: -0.07, y1: 0.07 });
    const out = [];
    for (const az of [0, 60, 120]) {
      const a = az * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      for (const l of planas) {
        const paso = Math.max(1, Math.floor(l.length / 18)), pts = [];
        for (let i = 0; i < l.length; i += paso) pts.push(l[i]);
        if (pts[pts.length - 1] !== l[l.length - 1]) pts.push(l[l.length - 1]);
        out.push(pts.map(P => [P.x * 100, P.y * 100 * c, P.y * 100 * s].map(x => Math.round(x * 1000) / 1000)));
      }
    }
    lineasImanCache = out;
    return out;
  }
  const recta = (de, a, n) => Array.from({ length: n + 1 }, (_, i) => de.map((x, k) => x + (a[k] - x) * i / n));

  // ---------- 1. Imán y bobina ----------
  // El imán entra (de 10 cm a 0 cm del centro de la bobina), se queda quieto adentro y vuelve a salir. La normal de la
  // bobina apunta a −x (alejándose del imán): Φ > 0 con el norte mirando la bobina (la convención del motor).
  function movIman(v, t) {
    const T = 1 / v;                                         // en la mesa; de verdad, 0,1/v s: rapidez media v (m/s)
    const m = t < IMAN.tOut ? M().movimientoIman(t, { d0: IMAN.d0, d1: 0, t0: IMAN.tIn, T }) : M().movimientoIman(t, { d0: 0, d1: IMAN.d0, t0: IMAN.tOut, T });
    return { d: m.d, vd: m.vd * LENTO, quieto: m.quieto };   // vd de verdad (m/s)
  }
  function medIman(v, N, t) {
    const m = movIman(v, t), e = M().femIman(m.d, m.vd, { polo: 'N' }, N, IMAN.R), Phi0 = M().flujoIman(IMAN.d0, { polo: 'N' });
    const h = 0.002, Pa = M().flujoIman(movIman(v, Math.max(0, t - h)).d, { polo: 'N' }), Pb = M().flujoIman(movIman(v, t + h).d, { polo: 'N' });
    const lz = Pa !== Pb ? M().lenz(Pa, Pb) : null;
    const pico = M().serieIman({ d0: IMAN.d0, d1: 0, t0: 0, T: 0.1 / v }, { polo: 'N' }, N, IMAN.R, 0.1 / v, 200).femMax;
    return { d: m.d, vd: m.vd, quieto: m.quieto || e.fem === 0, Phi: e.Phi, fem: e.fem, I: e.I, Q: N * (Phi0 - e.Phi) / IMAN.R, lenz: lz, femPico: pico, dentro: m.d < 0.005 };
  }
  function escenaIman(v, N, t) {
    const me = medIman(v, N, t), xp = me.d * 100, ang = lim(-me.I / GALV.esc, -1, 1) * 60 + 0;
    const c = [0, 0, BOB.z], bob = helice('x', c, BOB.x0, BOB.x1, BOB.r, BOB.vueltas, -1);
    // Camino de las cargas: la hélice de la bobina, en el sentido de la mano derecha respecto de −x (su normal).
    const Qref = 400 * M().IMAN.Phimax / IMAN.R, avance = 60 * me.Q / Qref;
    const G = GALV.en, borneA = [G[0] - 1, G[1] - 1.6, 2.2], borneB = [G[0] + 1, G[1] - 1.6, 2.2];
    const dentroX = xp + IMAN.largo / 2;                      // centro del imán
    const datos = {
      caso: 'iman', fondo: 'taller', escala: 0.2, centro: [2.5, 1.5, 3.5], vista: { giro: -16, inclinacion: 18 }, distancia: 8, pared: 12,
      grupos: { iman: { en: [dentroX, 0, IMAN.z] } },
      lineas: { puntos: lineasIman(), grupo: 'iman' },
      iman: { grupo: 'iman', largo: IMAN.largo, ancho: IMAN.ancho, norte: -1 },
      bobinas: [{ puntos: bob, r: 0.2, nucleo: { eje: 'x', de: BOB.x0 - 0.6, a: BOB.x1 + 0.6, r: BOB.r - 0.45, z: BOB.z } }],
      cables: [[[BOB.x0, 0.4, BOB.z - BOB.r], [BOB.x0 - 1.4, 0, 0.3], [-7, 0, 0.3], borneA], [[BOB.x1, 0.4, BOB.z - BOB.r], [BOB.x1 + 0.6, 2.4, 0.3], [-2, 3.6, 0.3], [-6.5, 2.4, 0.4], borneB]],
      soportes: [{ en: [-2, 0, 0], tam: [1.2, 4.4, BOB.z - BOB.r + 0.3] }, { en: [2, 0, 0], tam: [1.2, 4.4, BOB.z - BOB.r + 0.3] }],
      galva: { en: G, ang },
      flujo: [{ tipo: 'disco', centro: c, normal: [1, 0, 0], r: BOB.r - 0.5, k: lim(Math.abs(me.Phi) / M().IMAN.Phimax, 0, 1) }],
      cargas: cargasEn(bob, false, avance, 7),
      flechas: [],
      rotulos: [
        { en: [1.5, -2, BOB.z + BOB.r + 3.4], texto: `Φ = ${f(me.Phi * 1e3, 3)} mWb`, color: 'c-f' },
        { en: [G[0] - 0.5, G[1], 6.4], texto: `ε = ${f(me.fem, 2)} V`, color: 'c-o' },
      ],
      alt: '',
    };
    // La flecha de v va siempre (oculta con el imán quieto): así la animación no rearma la escena.
    const sv = me.vd > 0 ? 1 : -1, lv = 1.2 + 2.2 * Math.min(1, Math.abs(me.vd) / 6), xv = sv > 0 ? xp + IMAN.largo + 0.6 : xp - 0.6;
    datos.flechas.push({ de: [xv, 0, IMAN.z + 1.8], a: [xv + sv * lv, 0, IMAN.z + 1.8], color: 'tinta', rotulo: 'v', oculta: Math.abs(me.vd) < 1e-6 });
    const cara = me.lenz && Math.abs(me.I) > 1e-4;
    datos.rotulos.push({ en: [BOB.x1 + 1.2, -1, BOB.z - BOB.r - 1.4], texto: cara ? `cara ${me.lenz.cara}: ${me.lenz.fuerza}` : '', color: 'tinta', oculta: !cara });
    const que = me.quieto ? (me.dentro ? 'El imán quieto dentro de la bobina: el flujo no cambia y la aguja marca cero.' : 'El imán quieto lejos de la bobina: no hay corriente.')
      : `El imán ${me.vd < 0 ? 'entra a' : 'sale de'} una bobina de ${N} vueltas: el flujo cambia y el galvanómetro marca ${f(Math.abs(me.I) * 1e3, 1)} mA (ε = ${f(me.fem, 2)} V).`;
    datos.alt = `${que} Φ por vuelta = ${f(me.Phi * 1e3, 3)} mWb.`;
    return { datos, medidas: me };
  }

  // ---------- 2. Central (maqueta): turbina, generador y foco ----------
  function medGen(v, N, t) {
    const w = 5 * Math.PI * v, A = (GEN.lado / 100) ** 2, g = M().generador(N, GEN.B, A, w), e = M().femGenerador(N, GEN.B, A, w, t / LENTO);
    return { omega: w, f: g.f, femPico: g.femMax, eficaz: g.eficaz, theta: e.theta, Phi: e.Phi, fem: e.fem, I: e.fem / GEN.R, Q: N * (GEN.B * A - e.Phi) / GEN.R, quieto: false, ang: w * t / LENTO };
  }
  function escenaGen(v, N, t) {
    const me = medGen(v, N, t), s = GEN.lado / 2, c = [0, 0, GEN.z], a = me.ang;
    // Espira en el plano yz a θ = 0 (normal +x), recorrida con la mano derecha respecto de +x; gira alrededor de y.
    const cuadro = [[0, -s, GEN.z - s], [0, s, GEN.z - s], [0, s, GEN.z + s], [0, -s, GEN.z + s]];
    const Qref = 400 * GEN.B * (GEN.lado / 100) ** 2 / GEN.R, avance = 10 * me.Q / Qref;
    const cargas = cargasEn(cuadro, true, avance, 3).map(p => girarY(p, c, a).map(x => Math.round(x * 1e4) / 1e4));
    const pts = [], n = 120;
    for (let i = 0; i <= n; i++) { const tt = T_FIN * i / n; pts.push([i / n, M().femGenerador(N, GEN.B, (GEN.lado / 100) ** 2, me.omega, tt / LENTO).fem / me.femPico]); }
    const yR = GEN.yRueda, rR = GEN.rueda;
    const lineas = [];
    for (const y of [-2, 0, 2]) for (const z of [GEN.z - 2.5, GEN.z, GEN.z + 2.5]) lineas.push(recta([-3.8, y, z], [3.8, y, z], 6));
    const datos = {
      caso: 'generador', fondo: 'ventana', escala: 0.165, centro: [0, 3, 5.5], vista: { giro: -12, inclinacion: 30 }, distancia: 9, pared: 15,
      grupos: { espira: { en: c, eje: [0, 1, 0], ang: a }, rueda: { en: [0, yR, GEN.z], eje: [0, 1, 0], ang: a } },
      lineas: { puntos: lineas },
      herradura: { x: 5, ancho: 2.4, fondo: 4.4, z0: 0, z1: GEN.z + 3.8 },
      espira: { grupo: 'espira', lado: GEN.lado, vueltas: 4 },
      eje: { de: [0, -GEN.lado / 2 - 0.5, GEN.z], a: [0, yR + 1.4, GEN.z] },
      anillos: [4, 5.2].map(y => ({ en: [0, y, GEN.z], r: 0.9 })),
      rueda: { grupo: 'rueda', r: rR, cucharas: 12 },
      tubo: { puntos: [[-rR - 7, yR, GEN.z + rR + 9], [-rR - 7, yR, GEN.z + rR + 2.5], [-rR - 5.5, yR, GEN.z + rR + 0.6], [-rR - 1.6, yR, GEN.z + rR + 0.6]], r: 0.9 },
      chorro: { de: [-rR - 1.4, yR, GEN.z + rR + 0.6], a: [0.4, yR, GEN.z + rR + 0.3], k: lim(v / 4, 0.25, 1), fase: (t * v * 0.6) % 1 },
      cables: [[[0.9, 4, GEN.z - 1.6], [3, 4, 0.6], [8, -2, 0.3], [9.4, -6, 0.9]], [[0.9, 5.2, GEN.z - 1.6], [4, 5.6, 0.6], [10, -1, 0.3], [10.6, -6, 0.9]], [[-8, -2, 2], [-6, 2, 0.4], [-1, 4.2, 0.4], [-0.9, 4, GEN.z - 1.6]]],
      escobillas: [4, 5.2].map(y => ({ de: [0, y, GEN.z - 0.9], a: [0.9, y, GEN.z - 1.6] })),
      foco: { en: [10, -6, 0], brillo: lim(Math.abs(me.fem) / 9.05, 0, 1) },
      osci: { en: [-8, -6, 0], ancho: 7, alto: 4.6, puntos: pts, hasta: Math.round(lim(t / T_FIN, 0, 1) * n) },
      flujo: [{ tipo: 'rect', grupo: 'espira', esquinas: cuadro.map(p => [p[0], p[1], p[2] - GEN.z]), k: lim(Math.abs(me.Phi) / (GEN.B * (GEN.lado / 100) ** 2), 0, 1) }],
      cargas,
      polos: [{ en: [-5, 0, GEN.z + 4.8], texto: 'N' }, { en: [5, 0, GEN.z + 4.8], texto: 'S' }],
      // v es la rapidez del chorro de agua (la flecha naranja va sobre el chorro).
      flechas: [{ de: [-rR - 4, yR - 3, GEN.z + rR + 2.4], a: [-rR - 4 + 1.6 + 1.1 * v, yR - 3, GEN.z + rR + 2.4], color: 'tinta', rotulo: `v chorro = ${f(v, 0)} m/s` }],
      rotulos: [
        { en: [0, -s - 2.5, 1.2], texto: `Φ = ${f(me.Phi * 1e3, 2)} mWb`, color: 'c-f' },
        { en: [10, -6, 6.4], texto: `ε = ${f(me.fem, 2)} V`, color: 'c-o' },
      ],
    };
    datos.alt = `Una turbina de agua hace girar una espira de ${N} vueltas entre los polos de un imán, a ${f(me.f, 1)} vueltas por segundo (en cámara lenta). Ahora Φ = ${f(me.Phi * 1e3, 2)} mWb y ε = ${f(me.fem, 2)} V; el pico es ${f(me.femPico, 2)} V, cuando la espira queda paralela al campo y el foco brilla más.`;
    return { datos, medidas: me };
  }

  // ---------- 3. Varilla sobre rieles ----------
  // B hacia abajo (entra). Normal del circuito: −z, para que Φ = B·L·x > 0. Camino: mano derecha respecto de −z
  // (horario visto desde arriba). La varilla corre de x0 a x1 y se detiene al final de los rieles.
  function medBarra(v, t) {
    const x = Math.min(BAR.x1, BAR.x0 + v * LENTO * t), mueve = x < BAR.x1, L = BAR.L / 100;
    const r = M().femMovimiento(BAR.B, L, mueve ? v : 0, BAR.R, { campo: 'entra', haciaDerecha: true });
    const Phi = BAR.B * L * x / 100, Phi0 = BAR.B * L * BAR.x0 / 100;
    return { x, quieto: !mueve, Phi, fem: r.fem, I: r.I, F: r.F, sentido: r.sentido, Q: (Phi0 - Phi) / BAR.R, femPico: M().femMovimiento(BAR.B, L, v, BAR.R).fem };
  }
  function escenaBarra(v, t) {
    const me = medBarra(v, t), x = me.x, y = BAR.L / 2, z = 1.2;
    const camino = [[0, y, z], [x, y, z], [x, -y, z], [0, -y, z]];
    const Qref = BAR.B * (BAR.L / 100) * (BAR.x1 - BAR.x0) / 100 / BAR.R, avance = 34 * me.Q / Qref;
    const lineas = [];
    for (const lx of [4, 13, 22, 31, 40]) for (const ly of [-5, 5]) lineas.push(recta([lx, ly, 13], [lx, ly, 0.3], 5));
    const datos = {
      caso: 'barra', fondo: 'taller', escala: 0.105, centro: [19, 2, 3], vista: { giro: -18, inclinacion: 30 }, distancia: 8.8,
      grupos: { varilla: { en: [x, 0, z] } },
      lineas: { puntos: lineas },
      rieles: [{ de: [-0.5, y, z], a: [BAR.largo, y, z] }, { de: [-0.5, -y, z], a: [BAR.largo, -y, z] }],
      durmientes: [2, 14, 26, 38].map(dx => ({ en: [dx, 0, 0], tam: [2, BAR.L + 6, 0.7] })),
      varilla: { grupo: 'varilla', largo: BAR.L + 3 },
      cables: [[[0, y, z], [-1.5, y - 2, z + 0.4], [-2.4, 1.2, 0.9]], [[0, -y, z], [-1.5, -y + 2, z + 0.4], [-2.4, -1.2, 0.9]]],
      foco: { en: [-2.4, 0, 0], brillo: lim(Math.abs(me.fem) / 0.6, 0, 1) },
      flujo: [{ tipo: 'rect', esquinas: [[0, -y, 0.7], [x, -y, 0.7], [x, y, 0.7], [0, y, 0.7]], k: 0.8 }],
      cargas: cargasEn(camino, true, avance, 4),
      flechas: [{ de: [x + 1, -y - 3, z + 0.6], a: [x + 1 + 2.5 + 1.5 * v, -y - 3, z + 0.6], color: 'tinta', rotulo: `v = ${f(v, 0)} m/s`, oculta: me.quieto }],
      rotulos: [
        { en: [x / 2, 0, 3.4], texto: `Φ = ${f(me.Phi, 3)} Wb`, color: 'c-f' },
        { en: [-2.4, 0, 7.4], texto: `ε = ${f(me.fem, 2)} V`, color: 'c-o' },
        { en: [40, 5, 15.2], texto: 'B', color: 'c-i' },
      ],
    };
    datos.alt = me.quieto
      ? `La varilla llegó al final de los rieles y se detuvo: el área ya no crece, ε = 0 y el foco se apaga. Φ = ${f(me.Phi, 3)} Wb.`
      : `Una varilla de 20 cm corre a ${v} m/s sobre dos rieles, en un campo de 0,75 T hacia abajo (en cámara lenta). El área del circuito crece: Φ = ${f(me.Phi, 3)} Wb, ε = B·ℓ·v = ${f(me.fem, 2)} V y el foco se enciende.`;
    return { datos, medidas: me };
  }

  // ---------- 4. Espira que cruza una región con campo ----------
  // B hacia arriba en la región xa < x < xb. Normal de la espira: +z. Camino: mano derecha respecto de +z (antihorario
  // visto desde arriba). La fem sale de motor.faraday con el flujo un instante antes y uno después.
  const dentroDe = xl => Math.max(0, Math.min(xl + ENT.lado, ENT.xb) - Math.max(xl, ENT.xa));
  const xEntra = (v, t) => Math.min(ENT.xf, ENT.xi + v * LENTO * t);
  function medEntra(v, N, t) {
    const xl = xEntra(v, t), L = ENT.lado / 100, Phi = ENT.B * L * dentroDe(xl) / 100, h = 1e-3;
    const Pa = ENT.B * L * dentroDe(xEntra(v, Math.max(0, t - h))) / 100, Pb = ENT.B * L * dentroDe(xEntra(v, t + h)) / 100;
    const dt = (t + h - Math.max(0, t - h)) / LENTO, fa = M().faraday(N, Pa, Pb, dt, ENT.R);
    const fem = Math.abs(fa.fem) < 1e-9 ? 0 : Math.round(fa.fem * 1e9) / 1e9;
    const borde = xl < ENT.xa ? 'entra' : xl + ENT.lado > ENT.xb ? 'sale' : 'dentro';
    return { x: xl, Phi, fem, I: fem / ENT.R, Q: N * (0 - Phi) / ENT.R, quieto: fem === 0, parte: Phi > 0 ? borde : 'fuera', femPico: N * ENT.B * L * v };
  }
  function escenaEntra(v, N, t) {
    const me = medEntra(v, N, t), x = me.x, s = ENT.lado / 2, z = 1.2;
    const camino = [[0, -s, 0], [ENT.lado, -s, 0], [ENT.lado, s, 0], [0, s, 0]];          // en el marco de la espira
    const Qref = 400 * ENT.B * (ENT.lado / 100) ** 2 / ENT.R, avance = 30 * me.Q / Qref;
    const lineas = [];
    for (const lx of [3, 9, 15, 21]) for (const ly of [-6, 0, 6]) lineas.push(recta([lx, ly, 0.2], [lx, ly, 11], 5));
    const xa = Math.max(x, ENT.xa), xb = Math.min(x + ENT.lado, ENT.xb);
    const datos = {
      caso: 'entra', fondo: 'taller', escala: 0.118, centro: [11, 0, 3], vista: { giro: -12, inclinacion: 30 }, distancia: 8.8, pared: 16,
      grupos: { movil: { en: [x, 0, z] } },
      lineas: { puntos: lineas },
      region: { x0: ENT.xa, x1: ENT.xb, ancho: ENT.ancho },
      espira: { grupo: 'movil', lado: ENT.lado, vueltas: Math.max(2, Math.round(N / 100) + 1), plana: true },
      foco: { en: [0, 0, 0], grupo: 'movil', brillo: lim(Math.abs(me.fem) / 8, 0, 1), chico: true },
      flujo: [{ tipo: 'rect', esquinas: xb > xa ? [[xa, -s, z + 0.1], [xb, -s, z + 0.1], [xb, s, z + 0.1], [xa, s, z + 0.1]] : [[x, -s, z], [x, -s, z], [x, s, z], [x, s, z]], k: 0.85 }],
      cargas: cargasEn(camino, true, avance, 5).map(p => [p[0] + x, p[1], p[2] + z + 0.35]),
      flechas: [{ de: [x + ENT.lado + 1, 0, z + 1], a: [x + ENT.lado + 3.5 + 1.2 * v, 0, z + 1], color: 'tinta', rotulo: `v = ${f(v, 0)} m/s`, oculta: x >= ENT.xf }],
      rotulos: [
        { en: [x - 0.5, 0, z + 5.2], texto: `ε = ${f(me.fem, 2)} V`, color: 'c-o' },
        { en: [x + s, -s - 6, z], texto: `Φ = ${f(me.Phi * 1e3, 2)} mWb`, color: 'c-f' },
        { en: [21, 6, 12.4], texto: 'B', color: 'c-i' },
      ],
    };
    const dice = { fuera: 'fuera del campo: Φ = 0 y no hay corriente', entra: 'entrando al campo: Φ crece y el foco se enciende',
      dentro: 'toda dentro del campo: Φ no cambia y el foco se apaga', sale: 'saliendo del campo: Φ baja y la corriente se invierte' }[me.parte];
    datos.alt = `Una espira de ${N} vueltas y 10 cm de lado cruza una región con B = 0,05 T hacia arriba, a ${v} m/s (en cámara lenta). Está ${dice}. Φ = ${f(me.Phi * 1e3, 2)} mWb por vuelta y ε = ${f(me.fem, 2)} V.`;
    return { datos, medidas: me };
  }

  // ---------- 5 y 6. Transformador: con la red (alterna) o con una batería (continua) ----------
  // El flujo del núcleo circula subiendo por la pata izquierda (primaria) y bajando por la derecha (secundaria). La
  // secundaria se recorre con la mano derecha respecto de −z (la normal con que su Φ es positivo); la primaria, respecto
  // de +z, con la carga opuesta en la razón de vueltas (su corriente compensa la de la secundaria).
  const PATA = { izq: NUC.x0 + NUC.g / 2, der: NUC.x1 - NUC.g / 2, z0: 5, z1: 13 };
  function medTrafo(N, t) {
    const tr = M().transformador(TRA.Np, N, TRA.Vp), w = TAU * TRA.f, PhiMax = TRA.Vp * Math.SQRT2 / (TRA.Np * w);
    const tr0 = t / TRA.lento, Phi = PhiMax * Math.sin(w * tr0), h = 1e-6;
    const fa = M().faraday(N, PhiMax * Math.sin(w * (tr0 - h)), PhiMax * Math.sin(w * (tr0 + h)), 2 * h, TRA.R);
    return { Vs: tr.Vs, tipo: tr.tipo, Phi, PhiMax, fem: fa.fem, I: fa.fem / TRA.R, Q: N * (0 - Phi) / TRA.R, femPico: tr.Vs * Math.SQRT2, quieto: false };
  }
  function PhiBat(t) {
    const b = BAT, tr = t / LENTO, on = b.tOn / LENTO, off = b.tOff / LENTO;
    if (tr < on) return 0;
    const subir = x => b.PhiF * (1 - Math.exp(-x / b.tau));
    if (tr < off) return subir(tr - on);
    return subir(off - on) * Math.exp(-(tr - off) / (b.tau / 3));       // al abrir, la corriente cae más rápido
  }
  function medBateria(N, t) {
    const tr = M().transformador(TRA.Np, N, BAT.V, undefined, { continua: true }), h = 0.002;
    const Pa = PhiBat(Math.max(0, t - h)), Pb = PhiBat(t + h), dt = (t + h - Math.max(0, t - h)) / LENTO;
    const fa = M().faraday(N, Pa, Pb, dt, BAT.R), fem = Math.abs(fa.fem) < 0.05 ? 0 : fa.fem, Phi = PhiBat(t);   // bajo 0,05 V ya no enciende nada: se lee 0
    const cerrado = t >= BAT.tOn && t < BAT.tOff;
    return { Vs: tr.Vs, Phi, PhiMax: BAT.PhiF, fem, I: fem / BAT.R, Q: N * (0 - Phi) / BAT.R, cerrado, quieto: fem === 0, femPico: N * BAT.PhiF / (BAT.tau / 3) };
  }
  function escenaTrafo(caso, N, t) {
    const bat = caso === 'bateria', me = bat ? medBateria(N, t) : medTrafo(N, t);
    const vs = Math.max(2, Math.round(TRA.vueltasP * N / TRA.Np));
    const prim = helice('z', [PATA.izq, 0, 0], PATA.z0, PATA.z1, 2.3, TRA.vueltasP, 1);
    const sec = helice('z', [PATA.der, 0, 0], PATA.z1, PATA.z0, 2.3, vs, -1);
    const Qref = 400 * (bat ? BAT.PhiF : medTrafo(400, 0).PhiMax) / (bat ? BAT.R : TRA.R);
    const avS = 40 * me.Q / Qref, avP = -avS * N / TRA.Np;
    // Marcas del flujo (Φ, violeta) sobre la cara del núcleo: el sentido sigue al signo de Φ y el tamaño, a |Φ|.
    const cx = [PATA.izq, PATA.der], cz = [NUC.z0 + NUC.g / 2, NUC.z1 - NUC.g / 2], y = -NUC.g / 2 - 0.15, k = lim(me.Phi / me.PhiMax, -1, 1);
    const marcas = [
      { en: [cx[0], y, 9], dir: [0, 0, 1] }, { en: [0, y, cz[1]], dir: [1, 0, 0] },
      { en: [cx[1], y, 15.2], dir: [0, 0, -1] }, { en: [cx[1], y, 3], dir: [0, 0, -1] },
      { en: [0, y, cz[0]], dir: [-1, 0, 0] }, { en: [cx[0], y, 3], dir: [0, 0, 1] }, { en: [cx[0], y, 15.2], dir: [0, 0, 1] },
    ].map(m => ({ en: m.en, dir: m.dir.map(x => x * Math.sign(k || 1)), k: Math.abs(k) }));
    const fuente = bat ? { tipo: 'bateria', en: [-17, 2, 0] } : { tipo: 'enchufe', en: [-13, 14.6, 9] };
    const datos = {
      caso, fondo: 'taller', escala: 0.15, centro: [-1.5, 3, 7.5], vista: { giro: -14, inclinacion: 14 }, distancia: 8.8, pared: 14.6,
      grupos: bat ? { cuchilla: { en: [-14, -7, 1.6], eje: [0, 1, 0], ang: me.cerrado ? 0 : -1.05 } } : {},
      nucleo: NUC,
      bobinas: [{ puntos: prim, r: 0.24 }, { puntos: sec, r: 0.24 }],
      marcas,
      fuente,
      interruptor: bat ? { en: [-12, -7, 0], largo: 4, grupo: 'cuchilla' } : null,
      cables: bat
        ? [[prim[0], [-8, -4, 0.8], [-10, -7, 0.9]], [[-14.6, -7, 0.9], [-16.5, -4, 0.6], [-17.8, 0.4, 3.6]], [[-16.2, 3.6, 3.6], [-12, 7, 0.6], [-9, 3, 9], prim[prim.length - 1]]]
        : [[prim[0], [-9, 2, 1], [-11, 9, 2], [-13.2, 13.2, 7.6]], [prim[prim.length - 1], [-9.5, 3, 12], [-12, 10, 9], [-12.8, 13.2, 7.8]]],
      cables2: [[sec[0], [10.5, 0, 11], [12.6, -4, 1], [13, -6.6, 0.9]], [sec[sec.length - 1], [10, -2, 4], [13.2, -5, 0.6], [14, -6.6, 0.9]]],
      foco: { en: [13.5, -6.6, 0], brillo: lim(Math.abs(me.fem) / (bat ? 400 * BAT.PhiF / (BAT.tau / 3) * 0.6 : 440 * Math.SQRT2), 0, 1) },
      cargas: cargasEn(sec, false, avS, 6.5).concat(cargasEn(prim, false, avP, 6.5)),
      flechas: [],
      rotulos: [
        { en: [PATA.izq - 4.6, -2, PATA.z1 + 0.4], texto: `Np = ${TRA.Np}`, color: 'tinta' },
        { en: [PATA.der + 4.6, -2, PATA.z1 + 0.4], texto: `Ns = ${N}`, color: 'tinta' },
        { en: [13.5, -6.6, 7]  , texto: bat ? `ε = ${f(me.fem, 1)} V` : `Vs = ${f(me.Vs, 0)} V`, color: 'c-o' },
        { en: [0, -2, NUC.z1 + 1.8], texto: `Φ = ${f(me.Phi * 1e3, 2)} mWb`, color: 'c-f' },
        bat ? { en: [-17, 2, 7.2], texto: `${BAT.V} V continua`, color: 'tinta' } : { en: [-17, 2, 7.2], texto: `${TRA.Vp} V alterna`, color: 'tinta' },
      ],
    };
    datos.alt = bat
      ? (me.fem !== 0 ? `Transformador con una batería de 12 V: el interruptor se ${me.cerrado ? 'cerró' : 'abrió'} y el flujo del núcleo está cambiando; en la secundaria de ${N} vueltas aparece ε = ${f(me.fem, 1)} V por un instante y el foco destella.`
        : `Transformador con una batería de 12 V y el interruptor ${me.cerrado ? 'cerrado' : 'abierto'}: el flujo del núcleo no cambia (Φ = ${f(me.Phi * 1e3, 2)} mWb), así que la secundaria da 0 V y el foco está apagado.`)
      : `Transformador con 200 vueltas en la primaria, conectada a 220 V alterna, y ${N} en la secundaria: Vs = 220 · ${N} / 200 = ${f(me.Vs, 0)} V. El flujo del núcleo sube y baja (en cámara muy lenta) y el foco brilla con él.`;
    return { datos, medidas: me };
  }

  function escena(val) {
    const v = val.v, N = val.N, t = lim(val.t || 0, 0, T_FIN);
    if (val.caso === 'iman') return escenaIman(v, N, t);
    if (val.caso === 'generador') return escenaGen(v, N, t);
    if (val.caso === 'barra') return escenaBarra(v, t);
    if (val.caso === 'entra') return escenaEntra(v, N, t);
    if (val.caso === 'trafo' || val.caso === 'bateria') return escenaTrafo(val.caso, N, t);
    throw new Error('montaje desconocido: ' + val.caso);
  }
  // Solo las medidas (para la lectura y los retos, sin armar la escena).
  function medidas(val) {
    const v = val.v, N = val.N, t = lim(val.t || 0, 0, T_FIN);
    if (val.caso === 'iman') return medIman(v, N, t);
    if (val.caso === 'generador') return medGen(v, N, t);
    if (val.caso === 'barra') return medBarra(v, t);
    if (val.caso === 'entra') return medEntra(v, N, t);
    if (val.caso === 'trafo') return medTrafo(N, t);
    if (val.caso === 'bateria') return medBateria(N, t);
    throw new Error('montaje desconocido: ' + val.caso);
  }

  return { CASOS, LENTO, T_FIN, IMAN, BOB, GALV, GEN, BAR, ENT, TRA, BAT, NUC, escena, medidas, helice, cargasEn, largos, girarY, lineasIman, f };
});

/*
 * Escenas 3D de Dinámica (Mesa 4, 17 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco cuerpos y sus
 * fuerzas» (fisica.dinamica) en lo que dibuja la pieza «fis-dinamica-3d» y en lo que miden su lectura y sus retos. Toda
 * la física sale del motor de la plantilla dinamica (plantillas/dinamica/motor.js: piso, plano, ascensor, mesaPolea) y
 * de su cinemática de aceleración constante (regla 1). Aquí solo se ubican los objetos y las flechas, así la figura, la
 * lectura y los retos usan el mismo número. Sin DOM: en el navegador es window.Dinamica3D (con MotorDinamica ya cargado
 * por `requiere`) y en Node, require('./dinamica3d.js').
 *
 *   escena({ caso, m, mu, t }) → { datos, a, neta, masa, fuerzas, v, x, quieto, ... }
 *     caso  'jalado'    un cajón de madera en el piso, jalado por un motor con F = 12 N (horizontal)
 *           'rampa'     una caja de cartón suelta en una rampa de madera de 37°, con μs = μk = μ
 *           'ascensor'  un costal de arroz sobre una balanza de baño, en un ascensor que arranca, sube parejo y frena
 *                       (a = +5, 0 y −5 m/s² en tres tramos de 0,3, 0,4 y 0,3 s)
 *           'polea'     un cajón en una mesa, unido por una cuerda que pasa por una polea a un balde de 1 kg que cuelga
 *           'frena'     una piedra de curling lanzada a 3 m/s, que solo frena por el rozamiento
 *     m     masa del cuerpo principal (kg); mu el coeficiente de rozamiento (μs = μk); t el tiempo desde que empieza (s)
 *   CASOS, F_JALON, ANG_RAMPA, M_BALDE, V0_FRENA, A_ASC, T_ASC: los números fijos de cada caso.
 *
 * Coordenadas de la escena, en metros: x a la derecha, y hacia arriba, z hacia el que mira (las de three.js).
 * Las flechas de fuerza miden K_F metros por newton (una escala por caso, la misma para toda masa: así se comparan);
 * la aceleración, K_A metros por m/s², y la velocidad, K_V metros por m/s.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/dinamica/motor.js') : () => root.MotorDinamica;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Dinamica3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const G = 10, EPS = 1e-9;
  const CASOS = ['jalado', 'rampa', 'ascensor', 'polea', 'frena'];
  const F_JALON = 12, ANG_RAMPA = 37, M_BALDE = 1, V0_FRENA = 3;
  // Ascensor: arranca subiendo con +5 m/s² durante 0,3 s, sube parejo 0,4 s y frena con −5 m/s² otros 0,3 s.
  const A_ASC = 5, T_ASC = [0.3, 0.7, 1];
  const K_F = { jalado: 0.025, rampa: 0.025, ascensor: 0.014, polea: 0.022, frena: 0.025 };
  const K_A = 0.3, K_V = 0.3;
  const SEN = 0.6, COS = 0.8;                    // 37°, como el motor (triángulo notable)
  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const lado = m => 0.45 * Math.cbrt(m);        // lado del cajón (m): de 0,57 m (2 kg) a 0,9 m (8 kg)
  const mas = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
  // Movimiento con aceleración constante desde x = 0 con v0; si frena hasta 0 se queda quieto (tParada).
  function mruv(a, v0, t, tParada) {
    const te = tParada === null || tParada === undefined ? t : Math.min(t, tParada);
    return { x: v0 * te + a * te * te / 2, v: v0 + a * te, quieto: tParada !== null && tParada !== undefined && t >= tParada - EPS };
  }
  // Una flecha: de, a (puntos), color de su variable, rótulo, si se oculta (vale cero: la escena no cambia de forma) y
  // dónde va su rótulo respecto de la punta (etq, en metros), para que no se pisen.
  const flecha = (id, de, dir, largo, color, rotulo, extra) => Object.assign({ id, de, a: mas(de, dir, largo), color, rotulo, oculta: Math.abs(largo) < EPS }, extra || {});
  const N_ = x => `${f(x)} N`, A_ = x => `${f(x)} m/s²`;
  // P hacia abajo y N hacia arriba desde el centro, con sus rótulos fuera de las flechas.
  // Si las dos son verticales, se separan 7 cm a cada lado del centro para que no se tapen.
  const pesoNormal = (c, P, N, k, normal, etqP) => [
    flecha('P', normal ? c : mas(c, [-0.07, 0, 0]), [0, -1, 0], P * k, 'c-h', `P = ${N_(P)}`, { etq: etqP || [0.35, -0.3, 0] }),
    flecha('N', normal ? c : mas(c, [0.07, 0, 0]), normal || [0, 1, 0], N * k, 'c-f', `N = ${N_(N)}`, { etq: normal ? mas([0, 0, 0], normal, 0.22) : [-0.5, 0.1, 0] }),   // a la izquierda: v y a van a la derecha
  ];
  const nombreRoce = r => (r.tipoRoce === 'estatico' ? 'fₛ' : 'fₖ');

  // ---------- 1. El cajón jalado por el motor ----------
  function jalado(val) {
    const M = motor(), r = M.piso({ m: val.m, F: F_JALON, angulo: 0, mus: val.mu, muk: val.mu }), s = lado(val.m), k = K_F.jalado;
    const mv = mruv(r.a, 0, val.t, null), x = -2.1 + s / 2 + mv.x, c = [x, s / 2, 0];
    const f_ = Math.abs(r.roce), neta = F_JALON - f_;
    const flechas = pesoNormal(c, r.P, r.N, k).concat([
      flecha('F', [x + s / 2, 0.22, 0], [1, 0, 0], F_JALON * k, 'c-o', `F = ${N_(F_JALON)}`, { etq: [0.35, 0.05, 0] }),
      flecha('f', [x, 0.02, s / 2 + 0.04], [-1, 0, 0], f_ * k, 'c-i', `${nombreRoce(r)} = ${N_(f_)}`, { etq: [-0.55, -0.05, 0.4] }),
    ]);
    return {
      cuerpo: { tipo: 'cajon', en: c, giro: 0, tam: [s, s, s] }, cuerda: [[x + s / 2, 0.22, 0], [2.33, 0.22, 0]],
      flechas, dirMov: [1, 0, 0], a: r.a, v: mv.v, x: mv.x, neta, masa: val.m, quieto: r.sentido === 'quieto',
      fuerzas: { P: r.P, N: r.N, F: F_JALON, f: f_ }, tipoRoce: r.tipoRoce, sobre: [x + s / 2 + 0.4, s + 0.3, 0],
      alt: `Un cajón de ${val.m} kg jalado con ${F_JALON} N por un piso con μ = ${f(val.mu, 1)}: `
        + (r.sentido === 'quieto' ? `no se mueve, el rozamiento estático iguala los ${F_JALON} N.` : `${f_ > 0 ? `el rozamiento le quita ${N_(f_)}, ` : 'sin rozamiento, '}sobran ${N_(neta)} y acelera a ${A_(r.a)}.`),
    };
  }

  // ---------- 2. La caja en la rampa ----------
  const ARRIBA = [-2, 3, 0], BAJA = [COS, -SEN, 0], NORMAL = [SEN, COS, 0];
  function rampa(val) {
    const M = motor(), r = M.plano({ m: val.m, angulo: ANG_RAMPA, mus: val.mu, muk: val.mu }), s = lado(val.m) * 0.9, k = K_F.rampa;
    const mv = mruv(r.a, 0, val.t, null), d = 0.2 + s / 2 + mv.x;
    const apoyo = mas(ARRIBA, BAJA, d), c = mas(apoyo, NORMAL, s / 2);
    const f_ = Math.abs(r.roce);
    const flechas = pesoNormal(c, r.P, r.N, k, NORMAL, [0, -0.1, 0.9]).concat([
      flecha('f', mas(mas(apoyo, NORMAL, 0.02), [0, 0, s / 2 + 0.04]), BAJA.map(q => -q), f_ * k, 'c-i', `${nombreRoce(r)} = ${N_(f_)}`, { etq: [-0.1, 0.1, 0.35] }),
    ]);
    return {
      cuerpo: { tipo: 'carton', en: c, giro: -ANG_RAMPA, tam: [s, s * 0.8, s] }, flechas, dirMov: BAJA,
      a: r.a, v: mv.v, x: mv.x, neta: r.Ppar - f_, masa: val.m, quieto: r.sentido === 'quieto',
      fuerzas: { P: r.P, N: r.N, f: f_, Ppar: r.Ppar }, tipoRoce: r.tipoRoce, sobre: mas(mas(c, BAJA, s / 2 + 0.15), NORMAL, s / 2 + 0.1),
      alt: `Una caja de ${val.m} kg suelta en una rampa de ${ANG_RAMPA}° con μ = ${f(val.mu, 1)}: `
        + (r.sentido === 'quieto' ? `se queda quieta, el rozamiento estático iguala los ${N_(r.Ppar)} que la jalan rampa abajo.` : `baja con a = ${A_(r.a)}.`),
    };
  }

  // ---------- 3. El costal en el ascensor ----------
  // Aceleración de la cabina en el instante t (positiva hacia arriba) y su cinemática por tramos.
  function aAscensor(t) { return t < T_ASC[0] - EPS ? A_ASC : t < T_ASC[1] - EPS ? 0 : t < T_ASC[2] - EPS ? -A_ASC : 0; }
  function cabina(t) {
    const [t1, t2, t3] = T_ASC, v1 = A_ASC * t1, y1 = A_ASC * t1 * t1 / 2, y2 = y1 + v1 * (t2 - t1);
    if (t < t1) return { y: A_ASC * t * t / 2, v: A_ASC * t };
    if (t < t2) return { y: y1 + v1 * (t - t1), v: v1 };
    const s = Math.min(t, t3) - t2;
    return { y: y2 + v1 * s - A_ASC * s * s / 2, v: v1 - A_ASC * s };
  }
  function ascensor(val) {
    const M = motor(), a = aAscensor(val.t), r = M.ascensor({ m: val.m, a }), k = K_F.ascensor, cb = cabina(val.t);
    const s = lado(val.m) * 1.3, piso = cb.y + 0.1 + 0.09, c = [-0.15, piso + s * 0.45, 0];
    const flechas = pesoNormal(c, r.P, r.N, k, null, [0, -0.15, 0.8]);
    const fase = val.t < T_ASC[0] - EPS ? 'arranca' : val.t < T_ASC[1] - EPS ? 'parejo' : val.t < T_ASC[2] - EPS ? 'frena' : 'llego';
    return {
      cuerpo: { tipo: 'costal', en: c, giro: 0, tam: [s, s * 0.9, s * 0.8] }, cabina: cb.y, flechas, dirMov: [0, 1, 0],
      a, v: cb.v, x: cb.y, neta: r.N - r.P, masa: val.m, quieto: fase === 'llego', fase,
      fuerzas: { P: r.P, N: r.N }, marca: r.N, sobre: [1.05, cb.y + 0.9, 0],
      alt: `Un costal de ${val.m} kg sobre una balanza, en un ascensor que ${{ arranca: 'arranca hacia arriba', parejo: 'sube a velocidad constante', frena: 'frena al subir', llego: 'ya se detuvo' }[fase]}`
        + ` (a = ${A_(a)}): la balanza marca ${N_(r.N)} y el peso es ${N_(r.P)}.`,
    };
  }

  // ---------- 4. El cajón en la mesa y el balde que cuelga ----------
  const MESA = 2.2, POLEA = [0.85, 2.25, 0], RP = 0.15, CUERDA_Y = MESA + 0.2, BALDE_Y = 1.9;
  function polea(val) {
    const M = motor(), r = M.mesaPolea({ m1: val.m, m2: M_BALDE, mus: val.mu, muk: val.mu }), s = lado(val.m) * 0.85, k = K_F.polea;
    const mv = mruv(r.a, 0, val.t, null), x = -1.9 + s / 2 + mv.x, c = [x, MESA + s / 2, 0];
    const bx = POLEA[0] + RP, asa = BALDE_Y - mv.x + 0.24, b = [bx, BALDE_Y - mv.x, 0];
    const f_ = Math.abs(r.roce), P2 = M_BALDE * G;
    const flechas = pesoNormal(c, r.P1, r.N, k).concat([
      flecha('T', [x + s / 2, CUERDA_Y, 0], [1, 0, 0], r.T * k, 'c-o', `T = ${N_(r.T)}`, { etq: [0.05, 0.22, 0] }),
      flecha('f', [x, MESA + 0.02, s / 2 + 0.04], [-1, 0, 0], f_ * k, 'c-i', `${nombreRoce(r)} = ${N_(f_)}`, { etq: [-0.45, 0.08, 0.35] }),
      flecha('P2', b, [0, -1, 0], P2 * k, 'c-h', `P = ${N_(P2)}`, { etq: [0, -0.18, 0] }),
      flecha('T2', [bx, asa, 0], [0, 1, 0], r.T * k, 'c-o', null),
    ]);
    return {
      cuerpo: { tipo: 'cajon', en: c, giro: 0, tam: [s, s, s] }, balde: b,
      cuerda: [[x + s / 2, CUERDA_Y, 0], [POLEA[0], CUERDA_Y, 0], [POLEA[0] + RP * 0.71, POLEA[1] + RP * 0.71, 0], [bx, POLEA[1], 0], [bx, asa, 0]],
      flechas, dirMov: [1, 0, 0], dirMov2: [0, -1, 0], a: r.a, v: mv.v, x: mv.x, neta: P2 - f_, masa: val.m + M_BALDE,
      quieto: r.sentido === 'quieto', fuerzas: { P: r.P1, N: r.N, T: r.T, f: f_, P2 }, tipoRoce: r.tipoRoce, sobre: [x + s / 2 + 0.4, MESA + s + 0.3, 0],
      alt: `Un cajón de ${val.m} kg en una mesa con μ = ${f(val.mu, 1)}, unido a un balde de ${M_BALDE} kg que cuelga de una polea: `
        + (r.sentido === 'quieto' ? `no se mueven, el rozamiento estático iguala los ${N_(P2)} del balde.` : `los dos aceleran a ${A_(r.a)} y la cuerda jala con ${N_(r.T)}.`),
    };
  }

  // ---------- 5. La piedra de curling que frena ----------
  function frena(val) {
    const M = motor(), r = M.piso({ m: val.m, F: 0, angulo: 0, mus: val.mu, muk: val.mu, v0: V0_FRENA }), k = K_F.frena;
    const R = 0.22 * Math.cbrt(val.m), alto = R * 0.75;
    const mv = mruv(r.a, V0_FRENA, val.t, r.tParada), x = -2.1 + R + mv.x, c = [x, alto / 2, 0];
    const f_ = mv.quieto ? 0 : Math.abs(r.roce), a = mv.quieto ? 0 : r.a;
    const dParada = r.tParada === null ? null : V0_FRENA * V0_FRENA / (2 * Math.abs(r.a));
    const flechas = pesoNormal(c, r.P, r.N, k).concat([
      flecha('f', [x, 0.02, R + 0.04], [-1, 0, 0], f_ * k, 'c-i', `fₖ = ${N_(f_)}`, { etq: [-0.1, 0.08, 0.35] }),
    ]);
    return {
      cuerpo: { tipo: 'piedra', en: c, giro: 0, tam: [R * 2, alto, R * 2] }, flechas, dirMov: [1, 0, 0],
      a, v: mv.v, x: mv.x, neta: f_ > 0 ? -f_ : 0, masa: val.m, quieto: mv.quieto, dParada, tParada: r.tParada,
      fuerzas: { P: r.P, N: r.N, f: f_ }, sobre: [x + R + 0.45, alto + 0.25, 0],
      alt: `Una piedra de curling de ${val.m} kg lanzada a ${V0_FRENA} m/s por un piso con μ = ${f(val.mu, 1)}: `
        + (dParada === null ? 'sin rozamiento no frena y sigue igual de rápido.' : `frena con ${A_(r.a)} y se detiene después de recorrer ${f(dParada)} m.`),
    };
  }

  const VISTA = {
    jalado: { giro: -30, inclinacion: 20 }, rampa: { giro: -28, inclinacion: 18 }, ascensor: { giro: -26, inclinacion: 10 },
    polea: { giro: -28, inclinacion: 14 }, frena: { giro: -30, inclinacion: 24 },
  };
  // Distancia de cámara de cada caso (encuadre propio): el ascensor y la polea son altos; la pista de curling, larga.
  const DIST = { jalado: 5.3, rampa: 5.8, ascensor: 5.9, polea: 5.8, frena: 5.1 };
  const CENTRO = { jalado: [0.2, 0.45, 0], rampa: [0.1, 1.4, 0], ascensor: [0.2, 1.85, 0], polea: [-0.35, 1.35, 0], frena: [0.25, 0.2, 0] };

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'jalado';
    const t = Math.max(0, Number(val.t) || 0), v = { caso, m: val.m, mu: val.mu, t };
    const r = { jalado, rampa, ascensor, polea, frena }[caso](v);
    // La velocidad (continua) y la aceleración (punteada), en tinta, delante del cuerpo; en la polea, también junto al
    // balde. En el ascensor van al lado de la cabina, una junto a otra.
    const dir = r.dirMov, sobre = r.sobre, vertical = Math.abs(dir[1]) > 0.99;
    r.flechas.push(flecha('v', sobre, dir, r.v * K_V, 'tinta', 'v', { grosor: 0.7, etq: vertical ? [0.18, 0, 0] : [0.12, 0, 0] }));
    // Si frena (a contra el movimiento), la flecha de a arranca adelante y vuelve hacia el cuerpo: su rótulo no cae sobre N.
    const baseA = mas(sobre, vertical ? [0.45, 0, 0] : [0, 0.5, 0]), atras = !vertical && r.a < 0;
    r.flechas.push(flecha('a', atras ? mas(baseA, dir, -r.a * K_A) : baseA, dir, r.a * K_A, 'tinta', 'a', { punteada: true, grosor: 0.7, etq: vertical ? [0.18, 0, 0] : atras ? [0, 0.2, 0] : [0.12, 0, 0] }));
    if (r.dirMov2) r.flechas.push(flecha('a2', [r.balde[0] + 0.6, r.balde[1] + 0.15, 0], r.dirMov2, r.a * K_A, 'tinta', 'a', { punteada: true, grosor: 0.7, etq: [0.15, 0, 0] }));
    const datos = {
      escena: caso, caso, vista: VISTA[caso], distancia: DIST[caso], centro: CENTRO[caso], aspero: val.mu,
      cuerpo: r.cuerpo, cuerda: r.cuerda || null, cabina: r.cabina === undefined ? null : r.cabina, balde: r.balde || null,
      flechas: r.flechas, quieto: !!r.quieto, alt: r.alt,
    };
    return Object.assign(r, { datos, caso });
  }

  return { escena, CASOS, F_JALON, ANG_RAMPA, M_BALDE, V0_FRENA, A_ASC, T_ASC, K_F, K_A, K_V, POLEA, RP, MESA, BALDE_Y, ARRIBA, aAscensor, cabina, lado, f };
});

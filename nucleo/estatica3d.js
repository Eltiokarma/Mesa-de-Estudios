/*
 * Escenas 3D de estática (Mesa 4, 17 dic 2026; docs/3d.md): convierten los valores de la mesa «Cinco cosas en
 * equilibrio» de fisica.estatica en lo que dibuja la pieza «fis-equilibrio-3d» y en lo que leen su lectura y sus retos.
 * Toda la física sale de plantillas/estatica/motor.js (regla 1): colgado, barra, bisagra, escalera y momentos2D. Aquí
 * solo se ubican los objetos, se elige la escala de las flechas y se arma la lista de fuerzas con su punto de aplicación,
 * para que el motor sume los torques. Sin DOM: en el navegador es window.Estatica3D (con window.MotorEstatica ya cargado
 * por `requiere`) y en Node, require('./estatica3d.js').
 *
 *   escena({ caso, m, x }) → { datos, medidas }
 *     caso: 'semaforo' | 'balancin' | 'bisagra' | 'escalera' | 'tablon'
 *     m:    la masa de lo que se mueve (kg): el semáforo, el niño, el balde, la persona o el pintor
 *     x:    dónde está (m, de 0 a 4): el nudo entre los postes, a lo largo de la barra, desde el pie de la escalera
 *   CASOS: la lista de casos con su nombre (para el control de la mesa).
 *
 * Coordenadas de física: x a la derecha, y hacia arriba, z hacia el que mira (en metros); el plano de las fuerzas es z = 0.
 *   (un rótulo con texto vacío está armado pero no se ve: así la forma no cambia cuando aparece «¡Resbala!»)
 * datos = { caso, vista, escala, centro: [x, y], distancia, cosas: [...], flechas: [...], arcos: [...], rotulos: [...], alt }
 *   cosas:   objetos armados con código, cada uno con su tipo y sus puntos (ver la pieza)
 *   flechas: [{ id, de, a, color, rotulo, fantasma? }]   largo proporcional a la fuerza (escala de cada caso, en m/N)
 *   arcos:   [{ centro, r, sentido: 1 (antihorario) | −1 (horario), parte (0…1 de vuelta), rotulo, lugar?: 'abajo' | 'der' }]   la suma de los
 *            torques de cada sentido respecto del punto que se elige en cada caso; en equilibrio, iguales
 *   rotulos: [{ en, texto, color? }]
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/estatica/motor.js') : () => root.MotorEstatica);
  if (nodo) module.exports = api;
  else root.Estatica3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const G = 10;
  const rad = g => g * Math.PI / 180;
  const f = (x, d = 0) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toFixed(d).replace('-', '−').replace('.', ',');
  };
  const N_ = x => `${f(x)} N`;
  const CASOS = [
    { valor: 'semaforo', texto: 'Semáforo' }, { valor: 'balancin', texto: 'Sube y baja' }, { valor: 'bisagra', texto: 'Pescante' },
    { valor: 'escalera', texto: 'Escalera' }, { valor: 'tablon', texto: 'Tablón' },
  ];
  // Una flecha de largo F · k que sale de p en la dirección (ux, uy), en un plano un poco adelante de los objetos
  // (z = 0,5 m): así no se esconde dentro de una tabla, un cable o una persona.
  const ZF = 0.5;
  const flecha = (id, p, ux, uy, F, k, color, rotulo, extra) => Object.assign({ id, de: [p[0], p[1], ZF],
    a: [p[0] + ux * F * k, p[1] + uy * F * k, ZF], color, rotulo, F }, extra || {});
  // Torques de cada sentido respecto de un punto, con el motor (momentos2D); la lista lleva { x, y, Fx, Fy }.
  function torques(fuerzas, punto) {
    const r = motor().momentos2D(fuerzas, punto);
    const anti = r.lista.filter(t => t > 0).reduce((s, t) => s + t, 0), hor = -r.lista.filter(t => t < 0).reduce((s, t) => s + t, 0);
    return { anti, hor, neto: r.neto, Rx: r.Rx, Ry: r.Ry };
  }
  // Los dos arcos de torque alrededor de un punto, como una balanza: los dos salen de arriba, el antihorario hacia la
  // izquierda y el horario hacia la derecha; el mayor mide un cuarto de vuelta y el otro, en proporción. En equilibrio,
  // iguales. Un solo rótulo, sobre la balanza, con los dos números.
  const arcos = (c, r, t, tope = 0.25, lugar) => { const M = Math.max(t.anti, t.hor, 1e-9); return [
    { centro: [c[0], c[1], ZF], r, sentido: 1, parte: tope * t.anti / M, rotulo: `↺ ${f(t.anti)} · ↻ ${f(t.hor)} N·m`, lugar },
    { centro: [c[0], c[1], ZF], r, sentido: -1, parte: tope * t.hor / M, rotulo: '' },
  ]; };
  const persona = (pie, alto, polo, extra) => Object.assign({ tipo: 'persona', pie, alto, polo }, extra || {});
  // Un punto a lo largo de una barra que va de p a q (s en metros desde p), y la normal hacia arriba.
  const sobre = (p, q, s) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; return { p: [p[0] + ux * s, p[1] + uy * s, 0], ux, uy, nx: -uy, ny: ux }; };

  // ---------- 1. Semáforo colgado de dos cables, entre dos postes ----------
  // Postes en x = −1 y x = 5, amarres a 5,5 m; el nudo, 2,25 m más abajo (en el centro, 37° con la horizontal).
  const SEM = { x0: -1, ancho: 6, caida: 2.25, alto: 5.5, k: 1 / 220 };
  function semaforo(m, x) {
    const r = motor().colgado({ m, x, x0: SEM.x0, ancho: SEM.ancho, caida: SEM.caida });
    const yn = SEM.alto - SEM.caida, nudo = [x, yn, 0], caja = [x, yn - 0.85, 0];
    const u1 = [Math.cos(rad(180 - r.a1)), Math.sin(rad(180 - r.a1))], u2 = [Math.cos(rad(r.a2)), Math.sin(rad(r.a2))];
    const flechas = [
      flecha('T1', nudo, u1[0], u1[1], r.T1, SEM.k, 'c-o', `T₁ ${N_(r.T1)}`),
      flecha('T2', nudo, u2[0], u2[1], r.T2, SEM.k, 'c-o', `T₂ ${N_(r.T2)}`),
      flecha('P', [caja[0], caja[1] - 0.55, 0], 0, -1, r.P, SEM.k, 'c-h', `P ${N_(r.P)}`),
    ];
    const cosas = [
      { tipo: 'pista', x0: -2.2, x1: 6.2 },
      { tipo: 'poste', x: SEM.x0, alto: SEM.alto + 0.3, lado: 1 }, { tipo: 'poste', x: SEM.x0 + SEM.ancho, alto: SEM.alto + 0.3, lado: -1 },
      { tipo: 'cable', de: [SEM.x0, SEM.alto, 0], a: nudo }, { tipo: 'cable', de: nudo, a: [SEM.x0 + SEM.ancho, SEM.alto, 0] },
      { tipo: 'cable', de: nudo, a: [x, yn - 0.3, 0] },
      { tipo: 'semaforo', en: caja },
    ];
    return { datos: { cosas, flechas, arcos: [], rotulos: [], vista: { giro: -18, inclinacion: 8 }, escala: 0.5, centro: [2, 2.7], distancia: 6.2,
      alt: `Un semáforo de ${m} kg (P = ${N_(r.P)}) cuelga de dos cables entre dos postes, con el nudo a ${f(x + 1, 1)} m del poste izquierdo. `
        + `El cable izquierdo forma ${f(r.a1)}° con la horizontal y jala ${N_(r.T1)}; el derecho, ${f(r.a2)}° y ${N_(r.T2)}.` },
    medidas: { T1: r.T1, T2: r.T2, P: r.P, a1: r.a1, a2: r.a2, equilibrio: true } };
  }

  // ---------- 2. Sube y baja: Ana (30 kg) fija en la punta izquierda; el otro niño camina ----------
  // Tabla de 4 m y 10 kg con el eje en su centro, a 0,6 m del suelo. Se inclina hacia el lado que gana, hasta 12°
  // (la inclinación solo dice hacia dónde gira; no es un cálculo).
  const BAL = { L: 4, mb: 10, mA: 30, eje: 2, y: 0.6, k: 1 / 380 };
  function balancin(m, x) {
    const M = motor(), r = M.barra({ L: BAL.L, m: BAL.mb, apoyos: [{ x: BAL.eje, nombre: 'eje' }], cargas: [{ x: 0, m: BAL.mA, nombre: 'Ana' }, { x, m, nombre: 'niño' }] });
    const neto = r.momentoApoyo, inc = Math.max(-12, Math.min(12, neto / 25));     // + : baja la izquierda
    const piv = [BAL.eje, BAL.y, 0], c = Math.cos(rad(inc)), s = Math.sin(rad(inc));
    const A = [piv[0] - BAL.eje * c, piv[1] - BAL.eje * s, 0], B = [piv[0] + (BAL.L - BAL.eje) * c, piv[1] + (BAL.L - BAL.eje) * s, 0];
    const pA = sobre(A, B, 0.15), pN = sobre(A, B, Math.min(3.85, Math.max(0.15, x))), pX = sobre(A, B, x), pC = sobre(A, B, BAL.eje);
    const top = (q, h) => [q.p[0] + q.nx * h, q.p[1] + q.ny * h, 0];
    const t = torques([{ x: 0, y: 0, Fx: 0, Fy: -BAL.mA * G }, { x, y: 0, Fx: 0, Fy: -m * G }, { x: BAL.eje, y: 0, Fx: 0, Fy: -BAL.mb * G }], { x: BAL.eje, y: 0 });
    const flechas = [
      flecha('PA', [top(pA, 0.35)[0], top(pA, 0.35)[1], 0], 0, -1, BAL.mA * G, BAL.k, 'c-h', `P ${N_(BAL.mA * G)}`),
      flecha('P', [top(pN, 0.35)[0], top(pN, 0.35)[1], 0], 0, -1, m * G, BAL.k, 'c-h', `P ${N_(m * G)}`),
      flecha('Pb', [pC.p[0], pC.p[1], 0.35], 0, -1, BAL.mb * G, BAL.k, 'c-h', ''),
      flecha('R', [piv[0], piv[1] - 0.04, -0.35], 0, 1, r.R, BAL.k, 'c-f', `N ${N_(r.R)}`),
    ];
    const cosas = [
      { tipo: 'arena', x0: -1.2, x1: 5.2 },
      { tipo: 'pivote', en: piv },
      { tipo: 'tabla', de: A, a: B, material: 'tabla', grueso: 0.08, ancho: 0.34 },
      { tipo: 'asa', en: top(sobre(A, B, 0.55), 0.04), nx: pA.nx, ny: pA.ny }, { tipo: 'asa', en: top(sobre(A, B, 3.45), 0.04), nx: pA.nx, ny: pA.ny },
      persona(top(pA, 0.04), 1.3, 'celeste', { sentado: true, mira: 1 }),
      persona(top(pN, 0.04), 1.1 + m / 200, 'mostaza', { sentado: true, mira: -1 }),
    ];
    const lado = r.equilibrio ? 'horizontal' : r.gira === 'antihorario' ? 'baja Ana' : 'baja el niño';
    return { datos: { cosas, flechas, arcos: arcos([piv[0], piv[1], 0], 0.6, t), rotulos: [], vista: { giro: -20, inclinacion: 10 }, escala: 0.62, centro: [2, 1.2], distancia: 5.4,
      alt: `Sube y baja: Ana, de 30 kg, en la punta izquierda, a 2 m del eje; un niño de ${m} kg a ${f(Math.abs(x - 2), 1)} m del eje, ${x < 2 ? 'del mismo lado' : 'del otro lado'}. `
        + `Torques: ${f(t.anti)} N·m antihorario y ${f(t.hor)} N·m horario: ${lado}.` },
    medidas: { tauAnti: t.anti, tauHor: t.hor, neto, equilibrio: r.equilibrio, gira: r.gira, R: r.R, lado } };
  }

  // ---------- 3. Pescante: barra de acero de 4 m y 10 kg con bisagra en la pared y un cable a 37°; un balde cuelga del carrito ----------
  const BIS = { L: 4, mb: 10, y: 2.2, ang: 37, k: 1 / 420 };
  function bisagra(m, x) {
    const r = motor().bisagra({ L: BIS.L, m: BIS.mb, cargas: [{ x, m }], cable: { x: BIS.L, angulo: BIS.ang } });
    const y = BIS.y, alto = y + BIS.L * 0.75, ux = -0.8, uy = 0.6;
    const xb = Math.max(0.25, Math.min(3.75, x)), balde = [x, y - 1.05, 0];
    const t = torques([{ x: 2, y, Fx: 0, Fy: -BIS.mb * G }, { x, y, Fx: 0, Fy: -m * G }, { x: BIS.L, y, Fx: r.Tx, Fy: r.Ty }], { x: 0, y });
    const flechas = [
      flecha('T', [BIS.L, y, 0], ux, uy, r.T, BIS.k, 'c-o', `T ${N_(r.T)}`, { lugar: 'abajo' }),
      flecha('Pb', [2, y, 0.3], 0, -1, r.P, BIS.k, 'c-h', ''),
      flecha('P', [x, y - 1.35, 0], 0, -1, m * G, BIS.k, 'c-h', `P ${N_(m * G)}`),
      flecha('R', [0, y, 0.3], r.Rx / (r.R || 1), r.Ry / (r.R || 1), r.R, BIS.k, 'c-f', `R ${N_(r.R)}`, { lugar: 'abajo' }),
    ];
    const cosas = [
      { tipo: 'piso', x0: -0.6, x1: 5.2, material: 'cemento' },
      { tipo: 'pared', x: 0, alto: alto + 0.6 },
      { tipo: 'bisagra', en: [0, y, 0] },
      { tipo: 'viga', de: [0, y, 0], a: [BIS.L, y, 0], material: 'acero' },
      { tipo: 'cable', de: [BIS.L, y, 0], a: [0, alto, 0], grueso: true },
      { tipo: 'carrito', en: [xb, y, 0] },
      { tipo: 'cable', de: [x, y - 0.06, 0], a: [x, y - 0.75, 0] },
      { tipo: 'balde', en: balde },
    ];
    return { datos: { cosas, flechas, arcos: arcos([0, y, 0], 0.5, t), rotulos: [], vista: { giro: 18, inclinacion: 8 }, escala: 0.52, centro: [2.1, 2.7], distancia: 5.9,
      alt: `Pescante: barra de 4 m y 10 kg con bisagra en la pared y un cable a 37° en la punta; un balde de ${m} kg cuelga a ${f(x, 1)} m de la pared. `
        + `El cable jala ${N_(r.T)} y la bisagra empuja ${N_(r.R)}. Torques respecto de la bisagra: ${f(t.hor)} N·m de los pesos y ${f(t.anti)} N·m del cable.` },
    medidas: { T: r.T, R: r.R, Rx: r.Rx, Ry: r.Ry, tauAnti: t.anti, tauHor: t.hor, equilibrio: true } };
  }

  // ---------- 4. Escalera de 4 m y 10 kg a 53° del piso, en una pared lisa; μs = 0,5 con el piso ----------
  const ESC = { L: 4, me: 10, ang: 53, mus: 0.5, k: 1 / 330 };
  function escalera(m, x) {
    const r = motor().escalera({ L: ESC.L, m: ESC.me, angulo: ESC.ang, mus: ESC.mus, carga: { d: x, m } });
    const pie = [2.4, 0, 0], tope = [0, 3.2, 0], pt = s => [pie[0] - 0.6 * s, 0.8 * s, 0];
    const f_ = r.resbala ? r.fMax : r.f;
    const t = torques([{ x: pt(2)[0], y: pt(2)[1], Fx: 0, Fy: -r.P }, { x: pt(x)[0], y: pt(x)[1], Fx: 0, Fy: -r.F }, { x: 0, y: 3.2, Fx: r.Np, Fy: 0 }], { x: pie[0], y: 0 });
    const flechas = [
      flecha('Pe', [pt(2)[0], pt(2)[1], 0.32], 0, -1, r.P, ESC.k, 'c-h', ''),
      flecha('P', [pt(x)[0] + 0.28, pt(x)[1] + 0.95, 0], 0, -1, r.F, ESC.k, 'c-h', `P ${N_(r.F)}`, x < 2.5 ? { lugar: 'izq' } : {}),
      flecha('N', [pie[0], 0, 0.32], 0, 1, r.N, ESC.k, 'c-f', `N ${N_(r.N)}`),
      flecha('Np', [0, 3.2, 0], 1, 0, r.Np, ESC.k, 'c-f', `N_p ${N_(r.Np)}`, { lugar: 'arriba' }),
      flecha('fmax', [pie[0], 0.02, -0.32], -1, 0, r.fMax, ESC.k, 'c-i', '', { fantasma: true }),
      flecha('f', [pie[0], 0.02, -0.32], -1, 0, f_, ESC.k, 'c-i', `f ${N_(f_)}`, { lugar: 'arriba' }),
    ];
    const cosas = [
      { tipo: 'piso', x0: -0.6, x1: 4.8, material: 'losetas' },
      { tipo: 'pared', x: 0, alto: 4.2 },
      { tipo: 'escalera', de: pie, a: tope, peldanos: 9 },
      persona([pt(x)[0] + 0.28, pt(x)[1], 0], 1.7, 'obrero', { mira: -1, casco: true }),
    ];
    const rotulos = [{ en: [pie[0] + 0.7, 2.1, 0.5], texto: r.resbala ? '¡Resbala!' : '', color: 'c-i' }];   // vacío: no se ve
    return { datos: { cosas, flechas, arcos: arcos([pie[0], 0, 0], 0.6, t, 0.2, 'der'), rotulos, vista: { giro: -26, inclinacion: 8 }, escala: 0.6, centro: [1.5, 2.0], distancia: 5.4,
      alt: `Escalera de 4 m y 10 kg apoyada a 53° en una pared lisa; una persona de ${m} kg a ${f(x, 1)} m del pie. La pared empuja ${N_(r.Np)} y el piso ${N_(r.N)}. `
        + (r.resbala ? `El piso tendría que frenar ${N_(r.f)}, pero su tope es ${N_(r.fMax)}: la escalera resbala.` : `El rozamiento del piso vale ${N_(r.f)}, de un tope de ${N_(r.fMax)}: no resbala.`) },
    medidas: { Np: r.Np, N: r.N, f: r.f, fMax: r.fMax, resbala: r.resbala, dMax: r.dMax, tauAnti: t.anti, tauHor: t.hor, equilibrio: !r.resbala } };
  }

  // ---------- 5. Tablón de 4 m y 20 kg sobre dos caballetes (en x = 0 y x = 3); el pintor camina ----------
  const TAB = { L: 4, mb: 20, A: 0, B: 3, y: 0.9, k: 1 / 400 };
  function tablon(m, x) {
    const r = motor().barra({ L: TAB.L, m: TAB.mb, apoyos: [{ x: TAB.A, nombre: 'A' }, { x: TAB.B, nombre: 'B' }], cargas: [{ x, m, nombre: 'pintor' }] });
    const vuelca = r.vuelca, NA = vuelca ? 0 : r.R, NB = vuelca ? r.P + m * G : r.R2;
    // Si se voltea, el tablón gira 9° alrededor del caballete B (baja la punta derecha): solo dice hacia dónde gira.
    const inc = vuelca ? -9 : 0, c = Math.cos(rad(inc)), s = Math.sin(rad(inc)), pB = [TAB.B, TAB.y, 0];
    const en = u => [pB[0] + (u - TAB.B) * c, pB[1] + (u - TAB.B) * s, 0];
    const t = torques([{ x: 2, y: 0, Fx: 0, Fy: -r.P }, { x, y: 0, Fx: 0, Fy: -m * G }, { x: TAB.A, y: 0, Fx: 0, Fy: NA }], { x: TAB.B, y: 0 });
    const pX = en(x);
    const flechas = [
      flecha('Pb', [en(2)[0], en(2)[1], 0.3], 0, -1, r.P, TAB.k, 'c-h', ''),
      flecha('P', [pX[0], pX[1] + 0.95, 0], 0, -1, m * G, TAB.k, 'c-h', `P ${N_(m * G)}`),
      flecha('NA', [TAB.A, TAB.y - 0.05, 0.3], 0, 1, NA, TAB.k, 'c-f', `N_A ${N_(NA)}`),
      flecha('NB', [TAB.B, TAB.y - 0.05, 0.3], 0, 1, NB, TAB.k, 'c-f', `N_B ${N_(NB)}`),
    ];
    const cosas = [
      { tipo: 'piso', x0: -1, x1: 5, material: 'cemento' },
      { tipo: 'muro', x0: -1, x1: 5 },
      { tipo: 'caballete', x: TAB.A, alto: TAB.y }, { tipo: 'caballete', x: TAB.B, alto: TAB.y },
      { tipo: 'tabla', de: en(0), a: en(TAB.L), material: 'tablon', grueso: 0.07, ancho: 0.4 },
      persona([pX[0] - s * 0.035, pX[1] + c * 0.035, 0], 1.7, 'pintor', { mira: 1, gorra: true, balde: true }),
    ];
    const rotulos = [{ en: [4.2, 0.4, 0.4], texto: vuelca ? '¡Se voltea!' : '' }];   // vacío: no se ve
    return { datos: { cosas, flechas, arcos: arcos([TAB.B, TAB.y, 0], 0.42, t, 0.25, 'abajo'), rotulos, vista: { giro: -20, inclinacion: 10 }, escala: 0.6, centro: [2, 1.3], distancia: 5.6,
      alt: `Tablón de 4 m y 20 kg sobre dos caballetes, en la punta izquierda y a 3 m; un pintor de ${m} kg a ${f(x, 1)} m de la punta izquierda. `
        + (vuelca ? 'Pasó el caballete y su torque le gana al del tablón: el tablón se voltea.' : `El caballete A empuja ${N_(NA)} y el B, ${N_(NB)}.`) },
    medidas: { NA, NB, vuelca, tauAnti: t.anti, tauHor: t.hor, equilibrio: !vuelca } };
  }

  const FN = { semaforo, balancin, bisagra, escalera, tablon };
  function escena(v) {
    const fn = FN[v.caso];
    if (!fn) throw new Error(`caso desconocido: ${v.caso}`);
    const m = Number(v.m), x = Number(v.x);
    if (!(m > 0) || !(x >= 0 && x <= 4)) throw new Error('m debe ser mayor que cero y x ir de 0 a 4');
    const r = fn(m, x);
    r.datos.caso = v.caso;
    // El estado (para que la pieza haga latir lo que se mueve cuando cambia): equilibrio, hacia dónde gira, resbala o se voltea.
    r.datos.estado = r.medidas.lado || (r.medidas.resbala ? 'resbala' : r.medidas.vuelca ? 'vuelca' : 'equilibrio');
    return r;
  }
  return { CASOS, escena, SEM, BAL, BIS, ESC, TAB };
});

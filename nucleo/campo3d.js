/*
 * Campos magnéticos en 3D (Mesa 3.0, 17 dic 2026; docs/3d.md): las escenas de la mesa «Imanes, cables y cargas» de
 * fisica.magnetismo. Convierte los valores de la mesa (situación, corriente, sentido, ángulo, avance) en lo que dibuja la
 * pieza fis-campo-3d y en lo que miden su lectura y sus retos, con el mismo número (regla 1).
 *
 *   escena({ caso, I, s, th, t }) → { datos, medidas }
 *     caso: 'cable' | 'espira' | 'solenoide' | 'iman' | 'carga' | 'iguales' | 'opuestos'   (CASOS)
 *     I: corriente en A (de 2 a 10); s: 1 o −1 (sentido de la corriente; en el imán, qué punta es el norte)
 *     th: ángulo en grados entre la velocidad del electrón y el campo (solo 'carga'); t: avance de 0 a 100 (la animación)
 *
 * De dónde sale cada número:
 *   - Los valores que lee el alumno salen de plantillas/magnetismo/motor.js: campoHilo y brujula (cable recto y brújulas,
 *     con el campo de la Tierra de 25 μT hacia el norte, el que trae la unidad), espira, solenoideNL, campoIman y
 *     lineasIman (imán de barra), movimientoCircular, trayectoria y fuerzaCarga (el electrón), cablesParalelos.
 *   - La FORMA de las líneas de campo de la espira, del solenoide y de las dos bobinas sale de la ley de Biot y Savart
 *     integrada aquí, tramo por tramo (biotSavart). Las pruebas comprueban que da lo mismo que las fórmulas del motor
 *     (centro de la espira, interior del solenoide, cable largo, par de bobinas separadas un radio).
 *   - El campo entre las dos bobinas que desvían al electrón: biotSavart de dos anillos de 50 vueltas (radio 5 cm,
 *     separados 5 cm). Ahí el campo es casi parejo; la trayectoria se calcula con ese valor como campo uniforme.
 *
 * Coordenadas de la escena: centímetros, z hacia arriba, el tablero de la mesa de laboratorio en z = 0. Sin DOM: corre en
 * el navegador (window.Campo3D, con window.MotorMagnetismo ya cargado por `requiere`) y en Node.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/magnetismo/motor.js') : () => root.MotorMagnetismo;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Campo3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const M = () => motor();
  const rad = g => g * Math.PI / 180, grados = r => r * 180 / Math.PI;
  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));
  const suave = x => { const u = lim(x, 0, 1); return u * u * (3 - 2 * u); };

  const CASOS = [
    { valor: 'cable', texto: 'Cable recto' },
    { valor: 'espira', texto: 'Espira' },
    { valor: 'solenoide', texto: 'Solenoide' },
    { valor: 'iman', texto: 'Imán de barra' },
    { valor: 'carga', texto: 'Electrón en el campo' },
    { valor: 'iguales', texto: 'Dos cables, mismo sentido' },
    { valor: 'opuestos', texto: 'Dos cables, sentidos opuestos' },
  ];
  const TIERRA = 25e-6;                 // campo de la Tierra, horizontal y hacia el norte (+y): unos 25 μT cerca del ecuador magnético
  // Medidas de los objetos (cm).
  const CABLE = { alto: 8, carton: 3.2, anillo: 2 };                     // brújulas a 2 cm del cable
  const ESPIRA = { R: 3, zc: 4 };
  const SOL = { R: 1.5, largo: 8, N: 20, zc: 3.6 };
  const IMAN = { largo: 8, ancho: 1.4, zc: 2 };  
  const BOB = { R: 5, N: 50, z1: 1, z2: 6 };                              // separadas un radio: el campo del medio es casi parejo
  const ELEC = { v: 1.2e7 };                                               // rapidez del electrón (m/s), la de una ampolla de laboratorio
  const PAR = { d: 4, alto: 8, carton: 3.2 };                            // dos cables a 4 cm
  // Avance de la animación: con la corriente apagada (t < 12) no hay campo; de 12 a 40 las líneas crecen y las brújulas
  // giran; después la corriente sigue (los puntos que avanzan por el cable) y todo queda quieto.
  const T_ENCIENDE = 12, T_LLENO = 40;

  // ---------- Biot y Savart: campo (T) de un alambre hecho de tramos, en un punto; todo en cm ----------
  // B = (μ0/4π) · I · Σ dl × r / |r|³, con dl y r en metros: 1e-7 · I · Σ (en cm) · 100.
  function biotSavart(alambres, P) {
    let bx = 0, by = 0, bz = 0;
    for (const a of alambres) {
      const pts = a.puntos, n = pts.length - (a.cerrado ? 0 : 1);
      let sx = 0, sy = 0, sz = 0;
      for (let k = 0; k < n; k++) {
        const p = pts[k], q = pts[(k + 1) % pts.length];
        const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2];
        const rx = P[0] - (p[0] + q[0]) / 2, ry = P[1] - (p[1] + q[1]) / 2, rz = P[2] - (p[2] + q[2]) / 2;
        const r2 = rx * rx + ry * ry + rz * rz, r3 = r2 * Math.sqrt(r2);
        if (r3 < 1e-12) continue;
        sx += (dy * rz - dz * ry) / r3; sy += (dz * rx - dx * rz) / r3; sz += (dx * ry - dy * rx) / r3;
      }
      const k = 1e-7 * a.I * 100 * (a.N || 1);
      bx += k * sx; by += k * sy; bz += k * sz;
    }
    return [bx, by, bz];
  }
  // Anillo de radio R con centro c y eje 'x' o 'z'; el sentido +1 da campo hacia +eje en el centro (mano derecha).
  function anillo(c, R, eje, sentido, n) {
    const N = n || 96, pts = [];
    for (let k = 0; k < N; k++) {
      const a = sentido * 2 * Math.PI * k / N, u = R * Math.cos(a), w = R * Math.sin(a);
      pts.push(eje === 'x' ? [c[0], c[1] + u, c[2] + w] : [c[0] + u, c[1] + w, c[2]]);
    }
    return pts;
  }
  // Hélice del solenoide a lo largo de x, del extremo −largo/2 al +largo/2.
  function helice(sentido, porVuelta) {
    const pts = [], n = SOL.N * (porVuelta || 24);
    for (let k = 0; k <= n; k++) {
      const u = k / n, a = sentido * 2 * Math.PI * SOL.N * u;
      pts.push([-SOL.largo / 2 + SOL.largo * u, SOL.R * Math.cos(a), SOL.zc + SOL.R * Math.sin(a)]);
    }
    return pts;
  }

  // Línea de campo desde una semilla: se sigue B (y, si no cierra, también hacia atrás) hasta salir de la caja o cerrar.
  function lineaCampo(campo, semilla, caja, o) {
    const h = (o && o.paso) || 0.08, MAX = (o && o.max) || 700;
    const dentro = p => p[0] > caja[0][0] && p[0] < caja[0][1] && p[1] > caja[1][0] && p[1] < caja[1][1] && p[2] > caja[2][0] && p[2] < caja[2][1];
    const dir = (p, s) => { const b = campo(p), m = Math.hypot(b[0], b[1], b[2]); return m ? [s * b[0] / m, s * b[1] / m, s * b[2] / m] : null; };
    const evita = (o && o.evitar) || (() => false);
    const seguir = s => {
      const pts = [semilla.slice()]; let p = semilla.slice(), recorrido = 0, cierra = false;
      for (let k = 0; k < MAX; k++) {
        const d1 = dir(p, s); if (!d1) break;
        const m = [p[0] + d1[0] * h / 2, p[1] + d1[1] * h / 2, p[2] + d1[2] * h / 2], d2 = dir(m, s); if (!d2) break;
        p = [p[0] + d2[0] * h, p[1] + d2[1] * h, p[2] + d2[2] * h]; recorrido += h;
        if (!dentro(p) || evita(p)) break;
        pts.push(p);
        if (recorrido > 1 && Math.hypot(p[0] - semilla[0], p[1] - semilla[1], p[2] - semilla[2]) < h * 1.2) { cierra = true; pts.push(semilla.slice()); break; }
      }
      return { pts, cierra };
    };
    const ad = seguir(1);
    if (ad.cierra) return { puntos: ad.pts, cerrada: true };
    const at = seguir(-1);
    return { puntos: at.pts.slice(1).reverse().concat(ad.pts), cerrada: false };
  }
  // Menos puntos para dibujar (uno de cada k, con el último).
  const ralear = (pts, k) => pts.filter((p, i) => i % k === 0 || i === pts.length - 1);
  // Semillas en planos que contienen el eje (eje x, centro c): a distancia rho del eje, en los planos a 0° y 90°.
  function semillasEje(c, rhos, x0) {
    const s = [[x0 || 0, c[1], c[2]]];
    for (const fi of [0, 90]) for (const r of rhos) s.push([x0 || 0, c[1] + r * Math.cos(rad(fi)), c[2] + r * Math.sin(rad(fi))]);
    return s;
  }

  // ---------- Formas de las líneas (dependen solo de la situación y el sentido: se guardan) ----------
  const memo = {};
  function lineasDe(caso, s) {
    const k = `${caso},${s}`;
    if (memo[k]) return memo[k];
    let res = [];
    if (caso === 'espira') {
      const al = [{ puntos: anillo([0, 0, ESPIRA.zc], ESPIRA.R, 'x', s), cerrado: true, I: 1 }];
      const campo = p => biotSavart(al, p), caja = [[-6.5, 6.5], [-5, 5], [0.3, 8.6]];
      // En el plano vertical que contiene el eje: el eje, dos líneas que se abren lejos y dos que se cierran cerca del
      // alambre; en el plano horizontal, dos más. Así se ve que todas pasan por dentro de la espira.
      const R = ESPIRA.R, c = ESPIRA.zc;
      const semillas = [[0, 0, c], [0, 0, c + 0.25 * R], [0, 0, c - 0.25 * R], [0, 0, c + 0.5 * R], [0, 0, c - 0.5 * R], [0, 0.4 * R, c], [0, -0.4 * R, c]];
      res = semillas.map(se => lineaCampo(campo, se, caja, { paso: 0.06, max: 1200 }));
    } else if (caso === 'solenoide') {
      const al = [{ puntos: helice(s, 16), cerrado: false, I: 1 }];
      const campo = p => biotSavart(al, p), caja = [[-7.5, 7.5], [-4.5, 4.5], [0.3, 8]];
      const c = SOL.zc, semillas = [[0, 0, c], [0, 0, c + 0.6], [0, 0, c - 0.6], [0, 0, c + 1.1], [0, 0, c - 1.1], [0, 0.85, c], [0, -0.85, c]];
      res = semillas.map(se => lineaCampo(campo, se, caja, { paso: 0.1, max: 1200 }));
    } else if (caso === 'carga') {
      const al = bobinas(s, 1);
      const campo = p => biotSavart(al, p), caja = [[-7, 7], [-7, 7], [-0.4, 7.4]];
      res = [0, 90, 180, 270].map(fi => lineaCampo(campo, [4 * Math.cos(rad(fi + 45)), 4 * Math.sin(rad(fi + 45)), (BOB.z1 + BOB.z2) / 2], caja, { paso: 0.1 }));
    } else if (caso === 'iman') {
      const MM = M(), im = imanDe(s);
      // Solo las líneas de la mitad de arriba, giradas alrededor del eje del imán: un domo sobre el vidrio (por debajo
      // del vidrio son iguales y no se dibujan).
      const L2 = MM.lineasIman(im, 8, { x0: -0.09, x1: 0.09, y0: -0.055, y1: 0.055 }, { desdeS: true }).filter(l => l.every(q => q.y >= -1e-6));
      for (const fi of [0, 45, 90, 135, 180]) for (const l of L2) {
        const pts = l.map(q => [q.x * 100, q.y * 100 * Math.cos(rad(fi)), IMAN.zc + q.y * 100 * Math.sin(rad(fi))]);
        if (pts.length > 2) res.push({ puntos: pts, cerrada: false });
      }
    }
    res = res.filter(l => l.puntos.length > 3).map(l => ({ puntos: ralear(l.puntos, caso === 'iman' ? 3 : 2), cerrada: l.cerrada }));
    memo[k] = res;
    return res;
  }
  // Las dos bobinas horizontales que desvían al electrón (eje z). sentido +1: campo hacia arriba.
  function bobinas(s, I) {
    return [BOB.z1, BOB.z2].map(z => ({ puntos: anillo([0, 0, z], BOB.R, 'z', s, 72), cerrado: true, I, N: BOB.N }));
  }
  const imanDe = s => ({ x: 0, y: 0, largo: IMAN.largo / 100, ang: s > 0 ? 0 : 180 });
  // Campo (T) en el centro del par de bobinas con corriente I: Biot y Savart (casi parejo entre las dos).
  const memoB = {};
  function campoBobinas(I) {
    if (!memoB[I]) memoB[I] = Math.abs(biotSavart(bobinas(1, I), [0, 0, (BOB.z1 + BOB.z2) / 2])[2]);
    return memoB[I];
  }

  // Circunferencia de radio r alrededor de un cable vertical en (cx, cy), a la altura z, recorrida como gira su campo.
  function circulo(cx, cy, r, z, sube, n) {
    const N = n || 48, pts = [];
    for (let k = 0; k <= N; k++) { const a = (sube ? 1 : -1) * 2 * Math.PI * k / N; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]); }
    return pts;
  }
  const recta = (x, y, z0, z1, sube) => (sube ? [[x, y, z0], [x, y, z1]] : [[x, y, z1], [x, y, z0]]);
  const microT = B => `${f(B * 1e6, 0)} μT`;
  const miliT = B => `${f(B * 1e3, 1)} mT`;
  const fase = t => ({ enciende: suave((t - T_ENCIENDE) / (T_LLENO - T_ENCIENDE)), encendida: t >= T_ENCIENDE, llena: t >= T_LLENO });
  // Ángulo (en el plano, desde +x) que va de «al norte» (90°) al final por el camino corto, con la fracción k.
  function girarDesdeNorte(final, k) {
    let d = ((final - 90) % 360 + 540) % 360 - 180;
    return 90 + d * k;
  }

  // ---------- Las siete situaciones ----------
  function escena(v) {
    const caso = CASOS.some(c => c.valor === v.caso) ? v.caso : 'cable';
    const I = v.I || 6, s = v.s === -1 ? -1 : 1, t = v.t === undefined ? 100 : v.t, ph = fase(t);
    const MM = M();
    const datos = { caso, escena: caso, sentido: s, flechas: [], rotulos: [], brujulas: [], cables: [], lineas: [], crecer: ph.enciende,
      corriente: ph.encendida ? t / 100 : null, destello: ph.llena };
    const med = { caso, I, s };
    if (caso === 'cable') {
      const sube = s > 0, hilos = [{ I: sube ? I : -I, x: 0, y: 0 }];
      datos.vista = { giro: 24, inclinacion: 26 }; datos.centro = [0, 0, 4.2]; datos.escala = 0.62;
      datos.cables.push({ puntos: recta(0, 0, 0, CABLE.alto, sube), rotulo: `I = ${f(I, 0)} A`, rotuloEn: [0.6, 0, CABLE.alto - 0.4] });
      datos.carton = { z: CABLE.carton, lado: 8.4 };
      for (const [r, z] of [[1.1, CABLE.carton + 0.04], [3.1, CABLE.carton + 0.04], [1.6, 5.4], [2.4, 7]]) datos.lineas.push({ puntos: circulo(0, 0, r, z, sube), cerrada: true });
      const B = MM.campoHilo(I, CABLE.anillo / 100).B;
      for (let k = 0; k < 8; k++) {
        const a = 2 * Math.PI * k / 8 + Math.PI / 8, p = [CABLE.anillo * Math.cos(a), CABLE.anillo * Math.sin(a)];
        const b = MM.brujula(hilos, { x: p[0] / 100, y: p[1] / 100 }, { x: 0, y: TIERRA });
        datos.brujulas.push({ en: [p[0], p[1], CABLE.carton + 0.05], ang: girarDesdeNorte(b.angulo, ph.enciende), final: b.angulo });
      }
      // La brújula más alejada del rumbo norte: cuánto se aparta del círculo (sigue el círculo si está cerca de 0°).
      const desvio = Math.max(...datos.brujulas.map(b => { const tg = grados(Math.atan2(b.en[1], b.en[0])) + (sube ? 90 : -90); return Math.abs(((b.final - tg) % 360 + 540) % 360 - 180); }));
      datos.norte = [-3.4, 1.6, CABLE.carton + 0.05];
      if (ph.encendida) datos.rotulos.push({ en: [-3.1 * Math.cos(rad(35)), -3.1 * Math.sin(rad(35)), CABLE.carton + 0.3], texto: `B = ${microT(B)}`, color: 'c-i' });
      Object.assign(med, { B, Btierra: TIERRA, razon: B / TIERRA, desvio });
      datos.alt = `Cable recto vertical con ${f(I, 0)} A hacia ${sube ? 'arriba' : 'abajo'}: su campo da vueltas alrededor del cable. A 2 cm vale ${microT(B)}; las ocho brújulas se desvían del norte y siguen casi el círculo.`;
    } else if (caso === 'espira') {
      const r = MM.espira(I, ESPIRA.R / 100);
      datos.vista = { giro: 38, inclinacion: 16 }; datos.centro = [0, 0, ESPIRA.zc]; datos.escala = 0.58;
      datos.cables.push({ puntos: anillo([0, 0, ESPIRA.zc], ESPIRA.R, 'x', s, 64), cerrado: true, rotulo: `I = ${f(I, 0)} A`, rotuloEn: [0, 0, ESPIRA.zc + ESPIRA.R + 0.7] });
      datos.lineas = lineasDe('espira', s);
      datos.soporte = { de: [0, 0, 0], a: [0, 0, ESPIRA.zc - ESPIRA.R] };
      if (ph.encendida) datos.flechas.push({ de: [-1.3 * s, 0, ESPIRA.zc], a: [1.3 * s, 0, ESPIRA.zc], color: 'c-i', grosor: 1.3, rotulo: `B = ${microT(r.B)}`, crece: true });
      Object.assign(med, { B: r.B });
      datos.alt = `Espira de 3 cm de radio con ${f(I, 0)} A: las líneas de campo pasan por dentro de la espira y vuelven por fuera. En el centro, B = ${microT(r.B)} a lo largo del eje.`;
    } else if (caso === 'solenoide') {
      const r = MM.solenoideNL(I, SOL.N, SOL.largo / 100);
      datos.vista = { giro: 30, inclinacion: 20 }; datos.centro = [0, 0, SOL.zc]; datos.escala = 0.55;
      datos.cables.push({ puntos: helice(s, 18), rotulo: `I = ${f(I, 0)} A`, rotuloEn: [-SOL.largo / 2, 0, SOL.zc + SOL.R + 0.8], grosor: 0.05 });
      datos.lineas = lineasDe('solenoide', s);
      datos.soportes = [[-SOL.largo / 2 + 0.6, SOL.zc - SOL.R], [SOL.largo / 2 - 0.6, SOL.zc - SOL.R]];
      datos.rotulos.push({ en: [SOL.largo / 2 - 1.2, 0, SOL.zc - SOL.R - 0.7], texto: `${SOL.N} vueltas en ${SOL.largo} cm`, color: null });
      if (ph.encendida) datos.rotulos.push({ en: [s * (SOL.largo / 2 + 1.6), 0, SOL.zc + 0.5], texto: `B = ${miliT(r.B)}`, color: 'c-i' });
      Object.assign(med, { B: r.B, n: r.n });
      datos.alt = `Solenoide de ${SOL.N} vueltas en ${SOL.largo} cm con ${f(I, 0)} A: por dentro las líneas van casi paralelas (B = ${miliT(r.B)}) y por fuera vuelven abiertas, como en un imán de barra.`;
    } else if (caso === 'iman') {
      const im = imanDe(s), cerca = MM.campoIman(Object.assign({ B0: 0.01, a: 0.01 }, im), { x: (s * IMAN.largo / 2 + s) / 100, y: 0 });
      datos.vista = { giro: 22, inclinacion: 30 }; datos.centro = [0, 0, IMAN.zc + 1.5]; datos.escala = 0.6;
      datos.iman = { centro: [0, 0, IMAN.zc], largo: IMAN.largo, ancho: IMAN.ancho, norte: s };
      datos.lineas = lineasDe('iman', s);
      datos.crecer = suave(t / 30); datos.corriente = null; datos.destello = t >= 30;
      for (const [x, y] of [[-5.4, 2.6], [5.4, 2.6], [0, 3], [-5.4, -2.6], [5.4, -2.6], [0, -3]]) {
        const b = MM.campoIman(im, { x: x / 100, y: y / 100 }), ang = grados(Math.atan2(b.y, b.x));
        datos.brujulas.push({ en: [x, y, IMAN.zc - IMAN.ancho / 2 + 0.02], ang, final: ang });
      }
      datos.vidrio = { z: IMAN.zc - IMAN.ancho / 2, lado: [16, 11] };
      Object.assign(med, { norteDerecha: s > 0, B1cm: cerca.modulo });
      datos.alt = `Imán de barra con el norte a la ${s > 0 ? 'derecha' : 'izquierda'}: las líneas de campo salen del norte, dan la vuelta por fuera y entran por el sur, en todas direcciones alrededor del imán. Seis brújulas siguen las líneas.`;
    } else if (caso === 'carga') {
      const th = v.th === undefined ? 90 : v.th, B = campoBobinas(I), q = -MM.E_CARGA, m = MM.M_ELECTRON, Bz = s * B;
      datos.vista = { giro: 20, inclinacion: 12 }; datos.centro = [0, 0, (BOB.z1 + BOB.z2) / 2]; datos.escala = 0.56;
      for (const z of [BOB.z1, BOB.z2]) datos.cables.push({ puntos: anillo([0, 0, z], BOB.R, 'z', s, 64), cerrado: true, grosor: 0.32, bobina: true });
      datos.cables[1].rotulo = `I = ${f(I, 0)} A`; datos.cables[1].rotuloEn = [BOB.R * 0.7, BOB.R * 0.7, BOB.z2 + 0.7];
      datos.lineas = lineasDe('carga', s);
      datos.crecer = 1; datos.destello = false;
      const zA = 2, zB = 5;
      let r = 0, paso = 0, pts = [], vp = 0, vl = ELEC.v, T = 0, pos, vel;
      if (th > 0) {
        const mc = MM.movimientoCircular(q, m, ELEC.v, B, th);
        r = mc.r; T = mc.T; vp = mc.vPerp; vl = mc.vParalela; paso = th === 90 ? 0 : mc.paso;
      }
      const z0 = th === 90 ? (zA + zB) / 2 : zA;
      const tFin = th === 90 ? T : (zB - zA) / 100 / vl;
      // Velocidad de partida en el plano: elegida para que el círculo tenga su centro en el eje de las bobinas.
      const w = q * Bz / m, vy0 = -Math.sign(q * Bz) * vp;
      const en = tt => {
        if (th === 0) return { p: [0, 0, z0 + vl * tt * 100], u: [0, 0, vl] };
        const e = MM.trayectoria(q, m, { x: 0, y: vy0 }, Bz, tt, { x: r, y: 0 });
        return { p: [e.x * 100, e.y * 100, z0 + vl * tt * 100], u: [e.vx, e.vy, vl], centro: e.centro };
      };
      const NP = 140;
      for (let k = 0; k <= NP; k++) pts.push(en(tFin * k / NP).p);
      const ahora = en(tFin * lim(t, 0, 100) / 100);
      pos = ahora.p; vel = ahora.u;
      const Fv = MM.fuerzaCarga(q, { x: vel[0], y: vel[1], z: vel[2] }, { x: 0, y: 0, z: Bz });
      const Fref = MM.E_CARGA * ELEC.v * campoBobinas(10);
      const vm = Math.hypot(...vel), LV = 1.9, LF = 2.4 * Fv.modulo / Fref;
      datos.trayecto = { puntos: pts, hasta: lim(t, 0, 100) / 100 };
      datos.electron = { en: pos, rotulo: 'electrón' };
      datos.flechas.push({ de: pos, a: pos.map((x, i) => x + LV * vel[i] / vm), color: 'c-o', rotulo: 'v', grosor: 0.9 });
      if (Fv.modulo > 0) {
        const Fm = Math.hypot(Fv.F.x, Fv.F.y, Fv.F.z), Fd = [Fv.F.x / Fm, Fv.F.y / Fm, Fv.F.z / Fm];
        datos.flechas.push({ de: pos, a: pos.map((x, i) => x + LF * Fd[i]), color: 'c-h', rotulo: 'F', grosor: 0.9 });
      }
      datos.rotulos.push({ en: [-BOB.R * 0.75, -BOB.R * 0.75, BOB.z1 - 0.2], texto: `B = ${miliT(B)}`, color: 'c-i' });
      // El radio se rotula bien por debajo del círculo: el nombre del electrón va bajo la bolita y pasaba por encima.
      if (th > 0) datos.rotulos.push({ en: [0, -r * 100 - 0.9, Math.max(0.2, z0 - 2.3)], texto: `r = ${f(r * 100, 2)} cm`, color: null });
      if (th > 0) datos.radio = { de: [0, 0, z0], a: pts[0] };
      const forma = th === 0 ? 'recta' : th === 90 ? 'círculo' : 'hélice';
      Object.assign(med, { th, B, r, paso, T, F: MM.fuerzaModulo(MM.E_CARGA, ELEC.v, B, th).F, forma, sentidoGiro: w > 0 ? 'horario' : 'antihorario' });
      datos.alt = `Un electrón entra a ${f(th, 0)}° del campo de dos bobinas (B = ${miliT(B)} hacia ${s > 0 ? 'arriba' : 'abajo'}): `
        + (th === 0 ? 'va a lo largo del campo, no siente fuerza y sigue recto.' : th === 90 ? `la fuerza F apunta siempre al centro y la carga da vueltas en un círculo de ${f(r * 100, 2)} cm de radio.` : `gira en un círculo de ${f(r * 100, 2)} cm mientras avanza: una hélice de paso ${f(paso * 100, 1)} cm.`);
    } else {
      const iguales = caso === 'iguales', sube1 = s > 0, sube2 = iguales ? sube1 : !sube1;
      const cp = MM.cablesParalelos(sube1 ? I : -I, sube2 ? I : -I, PAR.d / 100);
      datos.vista = { giro: 16, inclinacion: 30 }; datos.centro = [0, 0, 4]; datos.escala = 0.58;
      const x1 = -PAR.d / 2, x2 = PAR.d / 2;
      datos.cables.push({ puntos: recta(x1, 0, 0, PAR.alto, sube1), rotulo: `${f(I, 0)} A`, rotuloEn: [x1 - 0.5, 0, PAR.alto + 0.3] });
      datos.cables.push({ puntos: recta(x2, 0, 0, PAR.alto, sube2), rotulo: `${f(I, 0)} A`, rotuloEn: [x2 + 0.5, 0, PAR.alto + 0.3] });
      datos.carton = { z: PAR.carton, lado: 9 };
      for (const [cx, sb] of [[x1, sube1], [x2, sube2]]) for (const [r, z] of [[0.8, PAR.carton + 0.04], [1.5, PAR.carton + 0.04], [1.1, 6.6]]) datos.lineas.push({ puntos: circulo(cx, 0, r, z, sb), cerrada: true });
      // Fuerza por metro sobre cada cable: la misma en los dos; hacia el otro si se atraen.
      // Largo proporcional a la fuerza (con 10 A, 1,9 cm: las dos flechas no se cruzan entre los cables). El rótulo F va
      // debajo de la punta, sin tapar la flecha (con poca corriente la flecha es corta).
      const L = 1.9 * cp.porLargo / M().cablesParalelos(10, 10, PAR.d / 100).porLargo, zF = 5.2, hacia = cp.tipo === 'atraccion' ? 1 : -1;
      if (ph.encendida) {
        const k = ph.enciende;
        datos.flechas.push({ de: [x1, 0, zF], a: [x1 + hacia * L * k, 0, zF], color: 'c-h', rotulo: 'F', rotuloEn: [x1 + hacia * (L * k + 0.7), 0, zF - 1.05], grosor: 1.3, crece: true });
        datos.flechas.push({ de: [x2, 0, zF], a: [x2 - hacia * L * k, 0, zF], color: 'c-h', rotulo: 'F', rotuloEn: [x2 - hacia * (L * k + 0.7), 0, zF - 1.05], grosor: 1.3, crece: true });
        datos.rotulos.push({ en: [0, 0, zF + 1.9], texto: `${f(cp.porLargo * 1000, 2)} mN/m`, color: 'c-h' });
      }
      Object.assign(med, { porLargo: cp.porLargo, tipo: cp.tipo, iguales });
      datos.alt = `Dos cables paralelos a 4 cm, cada uno con ${f(I, 0)} A, ${iguales ? 'en el mismo sentido: se atraen' : 'en sentidos opuestos: se repelen'}. Cada cable siente F = ${f(cp.porLargo * 1000, 2)} mN por metro, la misma en los dos.`;
    }
    return { datos, medidas: med };
  }

  // Lectura (12 palabras o menos): lo que la mesa mide en vivo.
  function lectura(r, t) {
    const m = r.medidas, apagada = t !== undefined && t < T_ENCIENDE && m.caso !== 'iman' && m.caso !== 'carga';
    if (apagada) return m.caso === 'cable' ? 'Corriente apagada: las brújulas miran al norte.' : 'Corriente apagada: todavía no hay campo.';
    switch (m.caso) {
      case 'cable': return { B: `${microT(m.B)} a 2 cm (Tierra: 25 μT)` };
      case 'espira': return { B: `${microT(m.B)} en el centro de la espira` };
      case 'solenoide': return { B: `${miliT(m.B)} dentro: casi parejo` };
      case 'iman': return `Las líneas salen del norte y entran al sur.`;
      case 'carga': return m.forma === 'recta' ? 'θ = 0°: sin fuerza, el electrón sigue recto.'
        : `θ = ${f(m.th, 0)}°: ${m.forma} de radio ${f(m.r * 100, 2)} cm`;
      default: return { F: `${f(m.porLargo * 1000, 2)} mN por metro: ${m.tipo === 'atraccion' ? 'se atraen' : 'se repelen'}` };
    }
  }

  return { CASOS, TIERRA, CABLE, ESPIRA, SOL, BOB, ELEC, PAR, IMAN, T_ENCIENDE, T_LLENO, escena, lectura, biotSavart, anillo, helice, lineaCampo, lineasDe, campoBobinas, circulo, girarDesdeNorte };
});

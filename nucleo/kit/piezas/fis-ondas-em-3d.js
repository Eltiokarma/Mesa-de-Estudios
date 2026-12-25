/*
 * Pieza «fis-ondas-em-3d» (Mesa 7, 22 dic 2026; docs/3d.md §2, §6 y §7): la misma onda electromagnética en cinco lugares
 * reales. Una antena en un cerro y una radio portátil, un horno microondas, un control remoto y un televisor, el Sol y un
 * girasol, y un tubo de rayos X con una mano y su placa. No calcula física (regla 1): los campos, las direcciones, la λ y la
 * f los da nucleo/ondasem3d.js con el motor de plantillas/ondas-electromagneticas; aquí solo se arma y se mueve.
 *
 * datos = {
 *   escena, caso: 'radio' | 'horno' | 'remoto' | 'sol' | 'placa'
 *   vista: { giro, inclinacion }, distancia, inclina (grados de E respecto de la vertical; se inclina con él la fuente)
 *   puntos: [{ eje, E, B }]  la onda: el punto del eje y las puntas de los dos campos
 *   prueba, campoE, campoB, dirE, dirB, amp, enCero   el punto de prueba, con sus tres flechas gruesas y su ventana
 *   regla: [cresta, cresta], rotuloL   la λ, que viaja con las crestas          fin: donde llega la onda
 *   cuenta (cuántas λ caben de verdad, para el toque)   alt
 * }
 * Unidades de escena, y hacia arriba. Los objetos son de prueba (data-prueba en el respaldo), armados con código. Las partes
 * de igual forma y material van en una sola malla (InstancedMesh), para no pasar de 60 mallas.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const Kit = nodo ? require('../kit.js') : root.Kit;
  if (nodo) require('../vivo3d.js');
  const api = fabrica(Kit);
  Kit.registrar(api);
  if (nodo) module.exports = api;
})(typeof self !== 'undefined' ? self : this, function (Kit) {
  'use strict';
  const rad = g => g * Math.PI / 180;
  const VAR = { 'c-o': '#a95300', 'c-i': '#07746e', 'c-h': '#c02a5c', 'c-d': '#3d6b0c', 'c-f': '#6b3dbd' };
  // Colores de los objetos: apagados y claros (o casi negros), lejos de los de las variables; la prueba lo comprueba.
  const OBJ = {
    pasto: '#c3cda6', cerro: '#aebb92', lejos: '#ccd5c0', copa: '#9cae84', tronco: '#857b7c', acero: '#a3adb7', aceroOsc: '#41474f', blanco: '#f4f1ec',
    pared: '#ecdcc4', techo: '#c99a86', ventana: '#a9cbdc', madera: '#c9a272', maderaOsc: '#5a4a3e', crema: '#ece2cf', parlante: '#4b4450',
    mica: '#d8c598', vidrio: '#cfe3ea', taza: '#e8b9a4', agua: '#8cbfe0', mesada: '#d9d3cc', pantalla: '#2f343a', tecla: '#c8c4cc',
    piso: '#ddd3c6', alfombra: '#cdbfd6', cielo: '#a8cfe4', sofa: '#93a4bd', lampara: '#f3dfa8',
    sol: '#ffd34d', petalo: '#f3c93f', semilla: '#4a3526', hoja: '#a5bd72', nube: '#fbfaf7',
    loseta: '#d5dde0', placa: '#28323c', hueso: '#f6f3ea', piel: '#dcb193', equipo: '#e9edf0',
  };
  const vistaDe = d => d.vista || { giro: 28, inclinacion: 16 };
  const lista = x => (Array.isArray(x) ? x : []);
  function alt(d) { return d.alt || 'Una onda electromagnética en 3D: se gira con el dedo.'; }
  // Misma rotación que la escena viva (giro alrededor del eje vertical y después inclinación).
  function girar(p, giro, inc) {
    const a = rad(giro || 0), b = rad(inc || 0);
    const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
    return [x, p[1] * Math.cos(b) - z * Math.sin(b), p[1] * Math.sin(b) + z * Math.cos(b)];
  }

  // ---------- Escenario de cada lugar, compartido por el plano y el 3D ----------
  // Parte: { f: 'caja' | 'cil' | 'esf' | 'cono' | 'techo', en, tam, mat, eje?, op?, de? }. `eje` acuesta el cilindro ('x' o
  // 'z'); un palo (cilindro entre dos puntos) lleva a y b. de: 'fuente' | 'recibe' (se tocan) | 'gira' (se inclina con E).
  const Y0 = -1.35, SUBE = 0.32;                      // suelo; y cuánto sube el conjunto para quedar al medio del cuadro
  const caja = (en, tam, mat, o) => Object.assign({ f: 'caja', en, tam, mat }, o);
  const cil = (en, d, h, mat, o) => Object.assign({ f: 'cil', en, tam: [d, h, d], mat }, o);
  const esf = (en, tam, mat, o) => Object.assign({ f: 'esf', en, tam: typeof tam === 'number' ? [tam, tam, tam] : tam, mat }, o);
  const palo = (a, b, r, mat, o) => Object.assign({ f: 'cil', a, b, en: a.map((x, i) => (x + b[i]) / 2), tam: [2 * r, Math.hypot(...a.map((x, i) => b[i] - x)), 2 * r], mat }, o);
  const arbol = (x, z, e) => [palo([x, Y0, z], [x, Y0 + 0.4 * e, z], 0.04 * e, 'tronco'), esf([x, Y0 + 0.62 * e, z], [0.5 * e, 0.6 * e, 0.5 * e], 'copa')];
  const F = { de: 'fuente' }, R = { de: 'recibe' };

  const LUGARES = {
    radio() {
      const s = [caja([0.05, Y0 - 0.06, -0.3], [5.4, 0.12, 3.4], 'pasto'),
        esf([-1.95, Y0, -0.15], [2.3, 1.5, 2.1], 'cerro'), esf([-0.5, Y0, -1.5], [2.2, 0.9, 0.9], 'lejos'), esf([1, Y0, -1.6], [2, 0.6, 0.8], 'lejos')];
      // Torre de cuatro patas con travesaños, en la cima del cerro; arriba, la antena, que se inclina con E.
      const xT = -1.72, abajo = -0.68, arriba = 0.02, w = y => 0.24 - 0.19 * (y - abajo) / (arriba - abajo);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.push(palo([xT + sx * w(abajo), abajo, sz * w(abajo)], [xT + sx * w(arriba), arriba, sz * w(arriba)], 0.018, 'aceroOsc', F));
      const nivel = [-0.68, -0.45, -0.25, -0.08];
      nivel.forEach((y, i) => {
        const q = w(y), c = [[-q, -q], [q, -q], [q, q], [-q, q]], y2 = nivel[i + 1], q2 = y2 === undefined ? 0 : w(y2);
        c.forEach(([x, z], j) => {
          const [x2, z2] = c[(j + 1) % 4];
          s.push(palo([xT + x, y, z], [xT + x2, y, z2], 0.011, 'acero', F));
          if (y2 !== undefined) s.push(palo([xT + x, y, z], [xT + x2 / q * q2, y2, z2 / q * q2], 0.009, 'acero', F));
        });
      });
      s.push(palo([-1.6, -0.5, 0], [-1.6, 0.5, 0], 0.03, 'aceroOsc', { de: 'gira' }), palo([xT, 0, 0], [-1.6, 0, 0], 0.03, 'aceroOsc', F));
      // La casa, los árboles y, adelante, la radio portátil sobre una mesa.
      s.push(caja([1.15, Y0 + 0.3, -1.05], [0.9, 0.6, 0.7], 'pared'), { f: 'techo', en: [1.15, Y0 + 0.79, -1.05], tam: [1.1, 0.38, 0.9], mat: 'techo' },
        caja([1.0, Y0 + 0.33, -0.69], [0.2, 0.2, 0.02], 'ventana'), caja([1.35, Y0 + 0.2, -0.69], [0.18, 0.4, 0.02], 'maderaOsc'),
        ...arbol(0.3, -1, 1), ...arbol(2.15, -1.2, 1.2), ...arbol(-0.2, -0.75, 0.7));
      s.push(caja([1.98, -0.78, 0], [1.15, 0.07, 0.8], 'madera'));
      for (const x of [1.5, 2.46]) for (const z of [-0.32, 0.32]) s.push(caja([x, (Y0 - 0.8) / 2, z], [0.07, 0.56, 0.07], 'maderaOsc'));
      s.push(caja([2.0, -0.47, 0], [0.86, 0.55, 0.26], 'crema', R), cil([1.8, -0.5, 0.14], 0.38, 0.03, 'parlante', { eje: 'z', de: 'recibe' }),
        cil([1.8, -0.5, 0.16], 0.13, 0.03, 'acero', { eje: 'z', de: 'recibe' }), caja([2.2, -0.35, 0.135], [0.32, 0.12, 0.02], 'pantalla', R),
        cil([2.12, -0.58, 0.14], 0.11, 0.04, 'aceroOsc', { eje: 'z', de: 'recibe' }), cil([2.3, -0.58, 0.14], 0.11, 0.04, 'aceroOsc', { eje: 'z', de: 'recibe' }),
        palo([1.64, -0.2, 0], [1.62, 0.55, 0], 0.016, 'acero', R), esf([1.62, 0.56, 0], 0.06, 'acero', R));
      return s;
    },
    horno() {
      const s = [caja([0.3, Y0 + 0.02, 0], [5.3, 0.16, 3.2], 'mesada')];
      // Caja de metal abierta adelante: piso, fondo, lado cercano y techo translúcidos para ver adentro. El fondo también
      // deja ver: al girar el horno, la onda no queda tapada por su pared.
      s.push(caja([0, -1.12, -0.1], [3.3, 0.07, 2.3], 'blanco'), caja([0, 0, -1.24], [3.3, 2.2, 0.06], 'blanco', { op: 0.5 }),
        caja([-1.65, 0, -0.1], [0.06, 2.2, 2.3], 'acero', { op: 0.28 }), caja([0, 1.12, -0.1], [3.36, 0.06, 2.3], 'acero', { op: 0.28 }),
        caja([1.95, 0, -0.1], [0.7, 2.3, 2.3], 'aceroOsc'), caja([0, -1.12, 1.06], [3.3, 0.09, 0.05], 'aceroOsc'), caja([0, 1.12, 1.06], [3.3, 0.09, 0.05], 'aceroOsc'),
        caja([-1.65, 0, 1.06], [0.08, 2.3, 0.05], 'aceroOsc'));
      // Tablero: pantalla, teclas y botón grande.
      s.push(caja([1.95, 0.78, 1.06], [0.5, 0.24, 0.03], 'agua'));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) s.push(caja([1.79 + 0.16 * i, 0.44 - 0.17 * j, 1.06], [0.12, 0.1, 0.03], 'tecla'));
      s.push(cil([1.95, -0.62, 1.07], 0.36, 0.06, 'blanco', { eje: 'z' }));
      // Por aquí entran las microondas (tapa de mica): se inclina con E. Abajo, el plato y una taza con agua.
      s.push(caja([-1.6, 0, 0], [0.04, 0.46, 0.95], 'mica', { de: 'gira' }));
      s.push(cil([0, -1.0, -0.1], 2.0, 0.05, 'vidrio'), cil([0.55, -0.66, -0.55], 0.66, 0.62, 'taza', R), cil([0.55, -0.355, -0.55], 0.56, 0.02, 'agua', R),
        palo([0.86, -0.5, -0.5], [1.04, -0.5, -0.42], 0.035, 'taza', R), palo([1.04, -0.5, -0.42], [1.04, -0.82, -0.42], 0.035, 'taza', R), palo([1.04, -0.82, -0.42], [0.86, -0.82, -0.5], 0.035, 'taza', R));
      return s;
    },
    remoto() {
      const s = [caja([0, Y0 - 0.05, -0.2], [5.4, 0.1, 3.4], 'piso'), cil([0, Y0 + 0.01, 0], 2.3, 0.03, 'alfombra')];
      // Mesita alta con el control remoto; la punta mira al televisor.
      s.push(caja([-2.1, -0.12, 0], [0.95, 0.07, 0.95], 'madera'));
      for (const x of [-2.5, -1.7]) for (const z of [-0.4, 0.4]) s.push(caja([x, (Y0 - 0.15) / 2, z], [0.07, 1.2, 0.07], 'maderaOsc'));
      s.push(caja([-2.1, -0.02, 0], [0.92, 0.13, 0.3], 'pantalla', F), esf([-1.63, -0.01, 0], 0.09, 'vidrio', F), cil([-1.78, 0.05, 0], 0.09, 0.03, 'taza', F));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) s.push(cil([-1.98 - 0.12 * i, 0.05, -0.08 + 0.08 * j], 0.055, 0.03, 'tecla', F));
      // Televisor sobre su mueble, con un paisaje en la pantalla.
      s.push(caja([2.05, -1.02, 0], [0.6, 0.62, 2.4], 'madera'), caja([1.74, -1.02, -0.6], [0.02, 0.48, 1.05], 'crema'), caja([1.74, -1.02, 0.6], [0.02, 0.48, 1.05], 'crema'),
        caja([1.95, -0.66, 0], [0.3, 0.06, 0.7], 'aceroOsc', R), caja([1.95, -0.58, 0], [0.08, 0.14, 0.2], 'aceroOsc', R), caja([1.74, 0.12, 0], [0.09, 1.3, 2.15], 'pantalla', R),
        caja([1.69, 0.12, 0], [0.02, 1.16, 2.0], 'cielo', R), caja([1.675, -0.28, 0], [0.02, 0.36, 2.0], 'cerro', R), cil([1.675, 0.4, -0.6], 0.3, 0.02, 'lampara', { eje: 'x', de: 'recibe' }),
        esf([1.68, -0.1, 0.45], [0.03, 0.5, 0.9], 'cerro', R));
      // Al fondo, un sofá y una lámpara de pie.
      s.push(caja([-0.35, -1.05, -1.35], [1.9, 0.4, 0.7], 'sofa'), caja([-0.35, -0.75, -1.65], [1.9, 0.8, 0.2], 'sofa'), caja([-1.35, -0.9, -1.35], [0.2, 0.6, 0.75], 'sofa'), caja([0.65, -0.9, -1.35], [0.2, 0.6, 0.75], 'sofa'),
        caja([-0.75, -0.72, -1.45], [0.4, 0.34, 0.16], 'crema'), palo([1.15, Y0, -1.4], [1.15, 0.2, -1.4], 0.025, 'aceroOsc'), cil([1.15, Y0 + 0.03, -1.4], 0.4, 0.05, 'aceroOsc'),
        { f: 'cono', en: [1.15, 0.33, -1.4], tam: [0.6, 0.42, 0.6], mat: 'lampara' });
      return s;
    },
    sol() {
      const s = [caja([0.05, Y0 - 0.06, -0.3], [5.4, 0.12, 3.4], 'pasto'), esf([-2.1, 0, 0], 1.0, 'sol', F), esf([-2.1, 0, 0], 1.32, 'sol', { op: 0.22, de: 'fuente' }),
        esf([-1.9, Y0, -0.5], [2.2, 1.2, 1.6], 'cerro'), esf([-0.3, Y0, -1.5], [2.6, 0.95, 0.9], 'lejos'), esf([1.4, Y0, -1.6], [2.2, 0.7, 0.8], 'lejos'),
        esf([0.1, 0.95, -1.4], [0.9, 0.3, 0.4], 'nube'), esf([0.4, 1.08, -1.4], [0.6, 0.36, 0.4], 'nube'), esf([-0.2, 1.05, -1.42], [0.5, 0.3, 0.36], 'nube')];
      // Girasoles: el grande recibe la onda; los demás, más chicos, atrás. Todos miran al Sol (hacia −x).
      const flor = (x, y, z, e, o) => {
        s.push(palo([x + 0.12 * e, Y0, z], [x + 0.06 * e, y, z], 0.045 * e, 'hoja', o), cil([x, y, z], 0.62 * e, 0.12 * e, 'semilla', Object.assign({ eje: 'x' }, o)));
        for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI, r = 0.42 * e, u = [0, Math.cos(a), Math.sin(a)]; s.push(Object.assign({ f: 'esf', en: [x + 0.03 * e, y + u[1] * r, z + u[2] * r], tam: [0.06 * e, 0.36 * e, 0.17 * e], mat: 'petalo', gx: i / 16 * 360 }, o)); }
        for (const [q, l] of [[0.32, 1], [0.55, -1]]) s.push(Object.assign({ f: 'esf', en: [x + 0.1 * e, Y0 + (y - Y0) * q, z + l * 0.24 * e], tam: [0.24 * e, 0.06 * e, 0.5 * e], mat: 'hoja', gx: -l * 25 }, o));
      };
      flor(1.68, 0, 0, 1, R); flor(2.1, -0.45, -1.05, 0.65); flor(1.1, -0.6, -1.15, 0.55); flor(2.35, -0.6, 0.85, 0.55);
      return s;
    },
    placa() {
      const s = [caja([0, Y0 - 0.05, -0.1], [5.4, 0.1, 3.2], 'loseta')];
      // Equipo de rayos X: columna, brazo, cabezal y la boca por donde salen.
      s.push(caja([-2.4, Y0 + 0.05, -0.75], [0.7, 0.1, 0.7], 'aceroOsc'), caja([-2.4, -0.1, -0.75], [0.22, 2.5, 0.22], 'acero'), caja([-2.4, 0, -0.45], [0.16, 0.16, 0.5], 'acero', F),
        cil([-2.28, 0, 0], 0.66, 0.8, 'equipo', { eje: 'x', de: 'fuente' }), cil([-1.86, 0, 0], 0.7, 0.06, 'aceroOsc', { eje: 'x', de: 'fuente' }), caja([-1.73, 0, 0], [0.24, 0.36, 0.36], 'aceroOsc', F));
      // La placa en su soporte.
      s.push(caja([1.72, 0, 0], [0.1, 2.0, 1.7], 'placa', R), caja([1.79, 0, 0], [0.08, 2.1, 1.8], 'acero'), palo([1.88, Y0, 0], [1.88, 0.9, 0], 0.05, 'aceroOsc'), caja([1.88, Y0 + 0.04, 0], [0.6, 0.08, 1.0], 'aceroOsc'));
      // La mano: piel translúcida delante; sus huesos, dibujados en la placa.
      const dedos = [[-0.27, 0.36, -0.36], [-0.1, 0.5, -0.12], [0.08, 0.54, 0.1], [0.25, 0.48, 0.34]], xm = 1.02, xh = 1.655, pi = { op: 0.8 };
      s.push(esf([xm, -0.18, 0], [0.2, 0.72, 0.72], 'piel', pi), palo([xm, Y0, 0], [xm, -0.42, 0], 0.17, 'piel', pi), palo([xm, -0.3, 0.25], [xm, 0.08, 0.58], 0.085, 'piel', pi));
      for (const [z, l, z2] of dedos) {
        const y1 = 0.05, y2 = y1 + l; s.push(palo([xm, y1, z], [xm, y2, z2], 0.075, 'piel', pi));
        const en = q => [xh, y1 + (y2 - y1) * q, z + (z2 - z) * q];
        s.push(palo([xh, -0.36, z * 0.45], [xh, 0.01, z * 0.97], 0.03, 'hueso', R), palo(en(0.02), en(0.42), 0.03, 'hueso', R), palo(en(0.5), en(0.74), 0.026, 'hueso', R), palo(en(0.81), en(0.98), 0.022, 'hueso', R));
      }
      s.push(palo([xh, -0.32, 0.2], [xh, -0.14, 0.36], 0.03, 'hueso', R), palo([xh, -0.09, 0.41], [xh, 0.07, 0.57], 0.026, 'hueso', R));
      for (const z of [-0.12, 0, 0.12]) s.push(esf([xh, -0.44, z], [0.06, 0.1, 0.11], 'hueso', R));
      s.push(palo([xh, -0.95, -0.08], [xh, -0.53, -0.09], 0.045, 'hueso', R), palo([xh, -0.95, 0.09], [xh, -0.53, 0.09], 0.035, 'hueso', R));
      return s;
    },
  };
  const escenario = d => (LUGARES[d.caso] || LUGARES.radio)();
  const TOCA = {
    radio: ['La antena: sus electrones suben y bajan 1,5 millones de veces por segundo y de ahí sale la onda.', 'La radio: el campo E de la onda empuja los electrones de su antena.'],
    horno: ['', 'La taza: el agua absorbe la energía de la onda y se calienta. En un horno real la onda rebota en las paredes; aquí se dibuja una sola pasada.'],
    remoto: ['El control remoto: su punta emite infrarrojo, que tus ojos no ven.', 'El televisor: un sensor recibe los destellos de infrarrojo.'],
    sol: ['El Sol: emite luz de muchas longitudes de onda y con E en todas las inclinaciones. Aquí se dibuja una sola onda.', 'El girasol: recibe luz que salió del Sol unos 8 minutos antes.'],
    placa: ['El tubo de rayos X: electrones muy rápidos chocan con un metal y sale la onda.', 'La placa: donde el hueso frenó los rayos X queda más clara.'],
  };
  const CENTRO = { fuente: [-1.9, 0, 0], recibe: [1.7, 0, 0], gira: [-1.6, 0, 0] };

  // ---------- Respaldo plano ----------
  const n = x => Math.round(x * 10) / 10;
  const col = c => (c && VAR[c] ? `var(--${c}, ${VAR[c]})` : 'currentColor');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const giraX = (p, g) => { const a = rad(g), c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
  // Puntos del borde de una parte (para su silueta en el plano).
  function borde(p, inclina) {
    const loc = [], t = p.tam;
    if (p.f === 'caja') for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) loc.push([x * t[0], y * t[1], z * t[2]]);
    else if (p.f === 'esf') for (let i = 0; i < 12; i++) for (const b of [-60, -30, 0, 30, 60, 90]) { const a = i * Math.PI / 6; loc.push([Math.cos(a) * Math.cos(rad(b)) * t[0] / 2, Math.sin(rad(b)) * t[1] / 2, Math.sin(a) * Math.cos(rad(b)) * t[2] / 2]); }
    else for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; loc.push([Math.cos(a) * t[0] / 2, -t[1] / 2, Math.sin(a) * t[2] / 2], p.f === 'cil' ? [Math.cos(a) * t[0] / 2, t[1] / 2, Math.sin(a) * t[2] / 2] : [0, t[1] / 2, 0]); }
    let u = null;
    if (p.a) { const v = p.b.map((x, i) => x - p.a[i]), L = Math.hypot(...v) || 1; u = v.map(x => x / L); } else if (p.eje) u = p.eje === 'x' ? [1, 0, 0] : [0, 0, 1];
    return loc.map(q => {
      if (u) {                                        // lleva el eje y local a la dirección u
        const w = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
        let e1 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = Math.hypot(...e1); e1 = e1.map(x => x / m);
        const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]];
        q = [0, 1, 2].map(i => u[i] * q[1] + e1[i] * q[0] + e2[i] * q[2]);
      }
      if (p.gx) q = giraX(q, p.gx);
      const r = q.map((x, i) => x + p.en[i]);
      return p.de === 'gira' ? giraX(r, inclina || 0) : r;
    });
  }
  function envolvente(P) {
    P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
    for (const p of P) { while (lo.length >= 2 && cruz(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of P.slice().reverse()) { while (hi.length >= 2 && cruz(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  function plano(d) {
    const v = vistaDe(d), W = 320, H = 260, E = 56;
    const g3 = p => girar(p, v.giro, v.inclinacion), p2 = p => { const q = g3(p); return [W / 2 + q[0] * E, H / 2 - q[1] * E]; };
    const partes = escenario(d).map(p => ({ mat: p.mat, op: p.op, z: g3(p.en)[2], puntos: envolvente(borde(p, d.inclina).map(p2)) }));
    // Del fondo hacia adelante; el suelo (la primera parte) va siempre atrás.
    const suelo = partes.shift(); partes.sort((a, b) => a.z - b.z); partes.unshift(suelo);
    const pts = lista(d.puntos);
    return {
      W, H, partes, E: pts.map(q => p2(q.E)), B: pts.map(q => p2(q.B)), eje: pts.map(q => p2(q.eje)), prueba: p2(d.prueba), campoE: p2(d.campoE), campoB: p2(d.campoB),
      nomE: p2(nombre(d, 'E')), nomB: p2(nombre(d, 'B')), avance: p2([d.prueba[0] + 0.75, d.prueba[1], d.prueba[2]]), regla: d.regla.map(p2),
    };
  }
  // Dónde va el nombre de un campo: un poco más allá de la punta de su flecha (si vale cero, del lado positivo).
  function nombre(d, c) {
    const u = c === 'E' ? d.dirE : d.dirB, q = c === 'E' ? d.campoE : d.campoB, s = u.reduce((t, x, i) => t + x * (q[i] - d.prueba[i]), 0);
    return d.prueba.map((x, i) => x + u[i] * (s + (s < -1e-9 ? -0.24 : 0.24)));
  }
  const pts = l => l.map(p => `${n(p[0])},${n(p[1])}`).join(' ');
  function flechaPlana(a, b, c, w) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.5) return '';
    const ux = dx / L, uy = dy / L, s = Math.min(9, L * 0.45);
    return `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0] - ux * s * 0.8)}" y2="${n(b[1] - uy * s * 0.8)}" stroke="${col(c)}" stroke-width="${w}"/><polygon points="${n(b[0])},${n(b[1])} ${n(b[0] - ux * s - uy * s * 0.45)},${n(b[1] - uy * s + ux * s * 0.45)} ${n(b[0] - ux * s + uy * s * 0.45)},${n(b[1] - uy * s - ux * s * 0.45)}" fill="${col(c)}"/>`;
  }
  function dibujar(d) {
    const pl = plano(d), s = [];
    for (const p of pl.partes) s.push(`<polygon class="kit-escenario" data-prueba="1" points="${pts(p.puntos)}" fill="${OBJ[p.mat]}"${p.op ? ` fill-opacity="${p.op}"` : ''} stroke="currentColor" stroke-opacity="0.25" stroke-width="0.6"/>`);
    s.push(`<polyline points="${pts(pl.eje)}" fill="none" stroke="currentColor" stroke-width="1"/>`);
    for (const [k, c] of [['B', 'c-i'], ['E', 'c-o']]) {
      pl[k].forEach((q, i) => { if (i % 2 === 0) s.push(`<line x1="${n(pl.eje[i][0])}" y1="${n(pl.eje[i][1])}" x2="${n(q[0])}" y2="${n(q[1])}" stroke="${col(c)}" stroke-width="1.2" stroke-opacity="0.7"/>`); });
      s.push(`<polyline class="kit-onda-${k}" points="${pts(pl[k])}" fill="none" stroke="${col(c)}" stroke-width="2.2"/>`);
    }
    s.push(`<line x1="${n(pl.regla[0][0])}" y1="${n(pl.regla[0][1])}" x2="${n(pl.regla[1][0])}" y2="${n(pl.regla[1][1])}" stroke="${col('c-d')}" stroke-width="2.4"/>`);
    s.push(flechaPlana(pl.prueba, pl.avance, '', 3), flechaPlana(pl.prueba, pl.campoB, 'c-i', 4), flechaPlana(pl.prueba, pl.campoE, 'c-o', 4));
    const t = (p, x, c, dy) => s.push(`<text x="${n(p[0])}" y="${n(p[1] + (dy || 4))}" text-anchor="middle" fill="${col(c)}" stroke="var(--tarjeta, #fff)" stroke-width="3" paint-order="stroke" font-size="13" font-weight="700">${esc(x)}</text>`);
    t(pl.nomE, 'E', 'c-o'); t(pl.nomB, 'B', 'c-i'); t(pl.avance, 'c', '', -5);
    t([(pl.regla[0][0] + pl.regla[1][0]) / 2, (pl.regla[0][1] + pl.regla[1][1]) / 2], d.rotuloL, 'c-d', -7);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${pl.W} ${pl.H}" width="${pl.W}" height="${pl.H}" role="img" aria-label="${esc(alt(d)).replace(/"/g, '&quot;')} Vista plana." class="kit-svg" font-family="inherit">${s.join('')}</svg>`;
  }

  // Partes agrupadas: las de igual grupo, forma, material y opacidad van en una sola malla.
  function mazos(d) {
    const m = new Map();
    for (const p of escenario(d)) { const k = [p.de || '', p.f, p.mat, p.op || 1].join('|'); if (!m.has(k)) m.set(k, []); m.get(k).push(p); }
    return [...m.values()];
  }
  const MALLAS_ONDA = 18;                             // dos campos (asta, punta, curva), eje, tres flechas, ventana y regla
  const mallas = d => mazos(d).length + MALLAS_ONDA + 1;   // y la sombra de la atmósfera
  const forma = d => JSON.stringify([d.escena || '', d.caso, lista(d.puntos).length]);

  // ---------- En vivo ----------
  const SPEC = {
    inclinacionMin: -85,   // figura suelta, sin mesa: también se mira desde abajo (nucleo/kit/vivo3d.js)
    ambiente: 'mesa',
    plano: d => dibujar(d),
    vista: d => vistaDe(d),
    clave: d => JSON.stringify([d.escena || '', d.vista || null]),
    distancia: d => d.distancia || 8.4,
    mesa: { copias: true },  // el cerro y los árboles son copias: en la mesa nueva también cuentan para el tamaño del plato
    construir(T, raiz, d, e, h) {
      const grupo = new T.Group(); grupo.position.y = SUBE; raiz.add(grupo);
      const tinta = h.varCss('--ink', '#2d2340'), color = c => (VAR[c] ? h.varCss(`--${c}`, VAR[c]) : tinta);
      const V = p => new T.Vector3(...p), arriba = new T.Vector3(0, 1, 0), nada = () => {};
      const GEO = {
        caja: () => new T.BoxGeometry(1, 1, 1), cil: () => new T.CylinderGeometry(0.5, 0.5, 1, Math.max(10, h.SEG * 0.6 | 0)), disco: () => new T.CylinderGeometry(0.5, 0.5, 1, h.SEG * 2),
        esf: () => new T.SphereGeometry(0.5, h.SEG, Math.max(8, h.SEG / 2)), cono: () => new T.CylinderGeometry(0.28, 0.5, 1, h.SEG),
        techo: () => { const g = new T.CylinderGeometry(0, Math.SQRT1_2, 1, 4); g.rotateY(Math.PI / 4); return g; },
      };
      const grupos = {};
      for (const [k, c] of Object.entries(CENTRO)) { const g = new T.Group(); g.position.copy(V(c)); grupo.add(g); grupos[k] = g; }
      const M4 = new T.Matrix4(), giroX = new T.Quaternion(), ejeX = new T.Vector3(1, 0, 0);
      for (const ps of mazos(d)) {
        const p0 = ps[0], g = grupos[p0.de] || grupo, c0 = p0.de ? CENTRO[p0.de] : [0, 0, 0];
        const material = p0.mat === 'sol' ? new T.MeshBasicMaterial({ color: new T.Color(OBJ.sol) }) : h.material(OBJ[p0.mat]);
        if (p0.op) { material.transparent = true; material.opacity = p0.op; material.depthWrite = false; }
        // Las esferas muy repetidas (los pétalos) son chicas: les bastan menos caras.
        const geo = p0.f === 'esf' && ps.length > 20 ? new T.SphereGeometry(0.5, 10, 6) : GEO[p0.f === 'cil' && p0.tam[0] > 1.5 ? 'disco' : p0.f]();
        const m = new T.InstancedMesh(geo, material, ps.length);
        ps.forEach((p, i) => {
          const q = new T.Quaternion();
          if (p.a) q.setFromUnitVectors(arriba, V(p.b).sub(V(p.a)).normalize());
          else if (p.eje) q.setFromUnitVectors(arriba, p.eje === 'x' ? ejeX : new T.Vector3(0, 0, 1));
          if (p.gx) q.premultiply(giroX.setFromAxisAngle(ejeX, rad(p.gx)));
          m.setMatrixAt(i, M4.compose(V(p.en.map((x, j) => x - c0[j])), q, V(p.tam)));
        });
        m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; g.add(m);
      }
      const [tf, tr] = TOCA[d.caso] || ['', ''];
      grupos.fuente.userData = { dice: true, texto: tf }; grupos.recibe.userData = { dice: true, texto: `${tr} ${d.cuenta || ''}`.trim() };

      // La onda: por cada campo, astas y puntas (una malla cada una) y la curva que une las puntas.
      const N = d.puntos.length, cuantas = Math.floor((N + 1) / 2);
      const inst = (geo, c, k) => { const m = new T.InstancedMesh(geo, h.material(c), k); m.frustumCulled = false; m.raycast = nada; grupo.add(m); return m; };
      const campo = c => ({ astas: inst(new T.CylinderGeometry(0.011, 0.011, 1, 6), color(c), cuantas), puntas: inst(new T.CylinderGeometry(0, 0.036, 1, 8), color(c), cuantas), curva: inst(new T.CylinderGeometry(0.02, 0.02, 1, 8), color(c), N - 1) });
      const malla = (geo, c) => { const m = new T.Mesh(geo, h.material(c)); m.raycast = nada; grupo.add(m); return m; };
      const gruesa = c => ({ asta: malla(new T.CylinderGeometry(0.04, 0.04, 1, 12), color(c)), cono: malla(new T.CylinderGeometry(0, 0.105, 1, 14), color(c)) });
      const varilla = (c, r) => malla(new T.CylinderGeometry(r, r, 1, 8), color(c));
      const eje = varilla('', 0.011);
      const ventana = new T.Mesh(new T.PlaneGeometry(1.7, 1.7), new T.MeshBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false }));
      ventana.rotation.y = Math.PI / 2; ventana.raycast = nada; ventana.position.copy(V(d.prueba)); grupo.add(ventana);
      const marco = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1.7, 1.7)), new T.LineBasicMaterial({ color: new T.Color(tinta), transparent: true, opacity: 0.45 }));
      marco.raycast = nada; ventana.add(marco);
      raiz.userData.vivos = {
        gira: grupos.gira, E: campo('c-o'), B: campo('c-i'), eje, ventana, fE: gruesa('c-o'), fB: gruesa('c-i'), fK: gruesa(''), regla: [varilla('c-d', 0.022), varilla('c-d', 0.016), varilla('c-d', 0.016)],
        nE: h.etiqueta(V(nombre(d, 'E')), 'E', { color: 'c-o', letra: true }), nB: h.etiqueta(V(nombre(d, 'B')), 'B', { color: 'c-i', letra: true }),
        nK: h.etiqueta(V(d.prueba), 'c', { letra: true }), nL: h.etiqueta(V(d.regla[0]), d.rotuloL, { color: 'c-d' }),
      };
      SPEC.mover(T, raiz, d, e, h);
      return { tocables: [grupos.fuente, grupos.recibe].filter(g => g.userData.texto), aria: alt(d) };
    },
    tocar: o => (o && o.userData && o.userData.texto) || '',
    forma: d => forma(d),
    mover(T, grupo, d, e, h) {
      const q = grupo.userData.vivos;
      if (!q) return false;
      const V = p => new T.Vector3(...p), arriba = new T.Vector3(0, 1, 0), M4 = new T.Matrix4(), Q = new T.Quaternion(), CERO = new T.Matrix4().makeScale(0, 0, 0);
      // Matriz de un cilindro de largo 1 puesto de a hasta b.
      const entre = (a, b) => { const v = b.clone().sub(a), L = v.length(); if (L < 1e-5) return CERO; return M4.compose(a.clone().addScaledVector(v, 0.5), Q.setFromUnitVectors(arriba, v.normalize()), new T.Vector3(1, L, 1)); };
      const tubo = (m, a, b) => { const v = b.clone().sub(a), L = v.length(); m.visible = L > 1e-5; if (!m.visible) return; m.position.copy(a).addScaledVector(v, 0.5); m.quaternion.setFromUnitVectors(arriba, v.normalize()); m.scale.set(1, L, 1); };
      const gruesa = (w, a, b) => { const v = b.clone().sub(a), L = v.length(), c = a.clone().addScaledVector(v, 1 - Math.min(0.22, L * 0.45) / (L || 1)); w.cono.visible = L > 1e-5; tubo(w.asta, a, c); if (w.cono.visible) tubo(w.cono, c, b); };
      q.gira.rotation.x = rad(d.inclina || 0);
      for (const k of ['E', 'B']) {
        const w = q[k], P = d.puntos;
        for (let i = 0; i < P.length - 1; i++) w.curva.setMatrixAt(i, entre(V(P[i][k]), V(P[i + 1][k])));
        for (let i = 0, j = 0; i < P.length; i += 2, j++) {
          const a = V(P[i].eje), b = V(P[i][k]), L = a.distanceTo(b), c = b.clone().lerp(a, L > 1e-5 ? Math.min(0.11, L * 0.45) / L : 0);
          w.astas.setMatrixAt(j, entre(a, c)); w.puntas.setMatrixAt(j, entre(c, b));
        }
        for (const m of [w.curva, w.astas, w.puntas]) m.instanceMatrix.needsUpdate = true;
      }
      const p = V(d.prueba), ejeA = V(d.puntos[0].eje);
      tubo(q.eje, ejeA, V(d.fin));
      gruesa(q.fE, p, V(d.campoE)); gruesa(q.fB, p, V(d.campoB)); gruesa(q.fK, p, p.clone().add(new T.Vector3(0.8, 0, 0)));
      const [a, b] = d.regla.map(V), u = V(d.dirE).multiplyScalar(0.09);
      tubo(q.regla[0], a, b); tubo(q.regla[1], a.clone().sub(u), a.clone().add(u)); tubo(q.regla[2], b.clone().sub(u), b.clone().add(u));
      // Los rótulos van en coordenadas de la escena: suben con el conjunto.
      const S = v => v.add(new T.Vector3(0, SUBE, 0));
      h.moverEtiqueta(q.nE, S(V(nombre(d, 'E')))); h.moverEtiqueta(q.nB, S(V(nombre(d, 'B'))));
      h.moverEtiqueta(q.nK, S(p.clone().add(new T.Vector3(0.95, 0.16, 0))));
      h.moverEtiqueta(q.nL, S(a.clone().lerp(b, 0.2).addScaledVector(V(d.dirE), 0.34).add(new T.Vector3(-0.2 - 0.5 * Math.abs(d.dirE[2]), 0, 0))), d.rotuloL);
      return true;
    },
  };
  const montar = (el, op) => Kit.vivo3d.montar(el, SPEC, op);

  return { id: 'fis-ondas-em-3d', dibujar, alt, montar, plano, girar, forma, mallas, escenario, OBJ, VAR, TOCA };
});

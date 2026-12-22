/*
 * Escenas 3D de Sistemas de ecuaciones (Mesa 7, 22 dic 2026; docs/3d.md): cinco lugares hechos con tres planos, uno por
 * ecuación. Convierte los valores de la mesa «Tres planos en cinco lugares» (algebra.sistemas-de-ecuaciones) en lo que
 * dibuja la pieza «alg-sistemas-3d» y en lo que usan su lectura y sus retos. Qué comparten los planos (un punto, una
 * recta, un plano o nada) lo calcula plantillas/matrices/motor.js (tresPlanos, recortarRecta); el pedazo de plano que
 * cabe en la escena, nucleo/geometria3d.js (seccion). Aquí solo se eligen las ecuaciones y se ubican los objetos.
 * Sin DOM: en el navegador es window.Sistemas3D y en Node, require('./sistemas3d.js').
 *
 *   escena({ caso, k }) → { datos, planos, r, coinciden }
 *     caso  'cuarto'    dos paredes y un techo inclinado: x = 2; y = 2; x + 2z = 6 + k         → un punto
 *           'libro'     dos tapas y una hoja: x − y = 0; x + y = 0; 3x + y = 0 + k             → el lomo (k = 0) o nada
 *           'edificio'  dos pisos y un montacargas: z = 4; z = 2; z = 0 + k                    → nada
 *           'carpa'     dos lonas y una estera: −x + z = 2; x + z = 2; 2z = 0 + k              → nada, o la cumbre (k = 4)
 *           'panel'     el marco, las celdas y el vidrio: x + z = 2; 2x + 2z = 4; 3x + 3z = 6 + k → un plano (k = 0) o nada
 *     k     lo que se suma al total de la ecuación 3 (de 0 a 4): el plano 3 se mueve sin inclinarse.
 *     r     lo que da tresPlanos; coinciden: grupos de ecuaciones que son el mismo plano.
 * Coordenadas de la matemática: x a la derecha, y hacia el fondo, z hacia arriba.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/matrices/motor.js') : () => root.MotorMatrices,
    nodo ? () => require('./geometria3d.js') : () => root.Geo3D);
  if (nodo) module.exports = api;
  else root.Sistemas3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor, geo) {
  'use strict';
  const CASOS = ['cuarto', 'libro', 'edificio', 'carpa', 'panel'];
  const K_MAX = 4;
  const PLANOS = {
    cuarto: k => [[1, 0, 0, 2], [0, 1, 0, 2], [1, 0, 2, 6 + k]],
    libro: k => [[1, -1, 0, 0], [1, 1, 0, 0], [3, 1, 0, k]],
    edificio: k => [[0, 0, 1, 4], [0, 0, 1, 2], [0, 0, 1, k]],
    carpa: k => [[-1, 0, 1, 2], [1, 0, 1, 2], [0, 0, 2, k]],
    panel: k => [[1, 0, 1, 2], [2, 0, 2, 4], [3, 0, 3, 6 + k]],
  };
  // Hasta dónde se dibuja cada plano (los planos siguen sin fin): [mínimo, máximo] de x, y, z.
  const CAJA = {
    cuarto: [[-2.4, 2.5], [-1.9, 2.5], [0, 5]],
    libro: [[-2.3, 2.3], [-2.3, 2.3], [0, 3]],
    edificio: [[-2.4, 2.4], [-1.8, 1.8], [-0.5, 4.5]],
    carpa: [[-2.6, 2.6], [-1.9, 1.9], [-0.05, 2.6]],
    panel: [[-1.3, 1.6], [-1.7, 1.7], [0.4, 4.7]],
  };
  const f = x => { const r = Math.round(x * 100) / 100; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ','); };
  function ecuacion([a, b, c, d]) {
    const s = [];
    [[a, 'x'], [b, 'y'], [c, 'z']].forEach(([n, l]) => {
      if (!n) return;
      const m = `${Math.abs(n) === 1 ? '' : f(Math.abs(n))}${l}`;
      s.push(s.length ? `${n < 0 ? '−' : '+'} ${m}` : `${n < 0 ? '−' : ''}${m}`);
    });
    return `${s.join(' ') || '0'} = ${f(d)}`;
  }
  const medio = C => C.map(([a, b]) => (a + b) / 2);
  function pedazo(C, p) {
    const c = medio(C), n = Math.hypot(p[0], p[1], p[2]);
    const s = geo().seccion({ a: C[0][1] - C[0][0], b: C[1][1] - C[1][0], c: C[2][1] - C[2][0] }, p.slice(0, 3), (p[3] - p[0] * c[0] - p[1] * c[1] - p[2] * c[2]) / n);
    return s.puntos.map(q => q.map((x, i) => x + c[i]));
  }
  // La caja no es un cubo: se lleva a |x|, |y|, |z| ≤ 1, se recorta y se vuelve.
  function tramo(C, r) {
    const c = medio(C), h = C.map(([a, b]) => (b - a) / 2);
    const t = motor().recortarRecta({ punto: r.punto.map((x, i) => (x - c[i]) / h[i]), dir: r.dir.map((x, i) => x / h[i]), lado: 1 });
    return t && t.map(q => q.map((x, i) => x * h[i] + c[i]));
  }
  // Dos ecuaciones son el mismo plano si una es la otra multiplicada por un número.
  const mismo = (p, q) => { for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (Math.abs(p[i] * q[j] - p[j] * q[i]) > 1e-9) return false; return true; };
  function grupos(P) {
    const g = [];
    P.forEach((p, i) => { const y = g.find(x => mismo(P[x[0]], p)); if (y) y.push(i); else g.push([i]); });
    return g;
  }

  // ---------- Objetos de cada lugar ----------
  // caja: centro y tamaño [x, y, z]; giro (grados, alrededor de z) e inclina (sube el lado de x positiva). cil: centro,
  // radio de abajo r y de arriba r2, alto h. esf: centro y radio. `mat` es un material de la pieza, o 'ec1'…'ec3'.
  const caja = (en, tam, mat, o) => Object.assign({ t: 'caja', en, tam, mat }, o || {});
  const cil = (en, r, h, mat, r2) => ({ t: 'cil', en, r, r2: r2 === undefined ? r : r2, h, mat });
  const esf = (en, r, mat) => ({ t: 'esf', en, r, mat });
  const OBJETOS = {
    cuarto: () => [
      caja([0.05, 0.3, -0.06], [4.9, 4.4, 0.12], 'madera'),
      caja([-0.9, 1.92, 1.7], [1.5, 0.08, 1.2], 'maderaOsc'), caja([-0.9, 1.87, 1.7], [1.34, 0.06, 1.04], 'vidrio'),
      caja([-0.9, 1.83, 1.7], [0.06, 0.06, 1.04], 'maderaOsc'), caja([-0.9, 1.83, 1.7], [1.34, 0.06, 0.06], 'maderaOsc'),
      caja([-1, 1, 0.22], [2.1, 1.1, 0.3], 'maderaOsc'), caja([-1, 1, 0.45], [2, 1.04, 0.2], 'tela'),
      caja([-0.65, 1, 0.53], [1.3, 1.1, 0.12], 'colcha'), caja([-1.7, 1, 0.62], [0.4, 0.8, 0.16], 'almohada'),
      caja([1.55, 1.2, 0.35], [0.6, 0.6, 0.7], 'maderaOsc'), cil([1.55, 1.2, 0.73], 0.13, 0.06, 'metal'), cil([1.55, 1.2, 0.9], 0.03, 0.3, 'metal'), cil([1.55, 1.2, 1.12], 0.24, 0.28, 'lampara', 0.14),
      caja([1.93, -0.9, 0.95], [0.08, 0.9, 1.9], 'maderaOsc'), esf([1.86, -1.2, 0.95], 0.05, 'metal'),
      caja([0.2, -0.7, 0.02], [1.9, 1.2, 0.04], 'colcha'),
      caja([-1.7, -1.2, 0.4], [0.7, 0.9, 0.06], 'maderaOsc'), ...[[-2, -1.6], [-1.4, -1.6], [-2, -0.8], [-1.4, -0.8]].map(([x, y]) => caja([x, y, 0.19], [0.06, 0.06, 0.38], 'maderaOsc')),
      cil([-1.7, -1.2, 0.53], 0.12, 0.2, 'adobe', 0.16), esf([-1.7, -1.2, 0.78], 0.22, 'copa'),
    ],
    libro: k => {
      const R2 = Math.SQRT1_2, L = 2.1, sep = [0.3 * k, 0.1 * k], u = [1 / Math.sqrt(10), -3 / Math.sqrt(10)];
      return [
        caja([0, -0.3, -0.09], [5.4, 4.6, 0.16], 'mesa'),
        caja([-R2 * L / 2, -R2 * L / 2, 1.3], [L, 0.07, 2.6], 'ec1', { giro: 45 }), caja([R2 * L / 2, -R2 * L / 2, 1.3], [L, 0.07, 2.6], 'ec2', { giro: -45 }),
        caja([sep[0] + u[0] * 1.1, sep[1] + u[1] * 1.1, 1.3], [1.8, 0.03, 2.45], 'papel', { giro: -71.5651 }),
        // Las hojas pegadas a cada tapa.
        caja([-R2 * 1.1 + 0.06, -R2 * 1.1 - 0.06, 1.3], [1.7, 0.12, 2.45], 'papel', { giro: 45 }), caja([R2 * 1.1 - 0.06, -R2 * 1.1 - 0.06, 1.3], [1.7, 0.12, 2.45], 'papel', { giro: -45 }),
        // Renglones en la página izquierda y un dibujo con su pie en la derecha.
        ...[2.2, 1.9, 1.6, 1.3, 1, 0.7].map((z, i) => caja([-R2 * 1.05 + R2 * 0.147, -R2 * 1.05 - R2 * 0.147, z], [i ? 1.3 : 0.7, 0.02, 0.07], 'cafe', { giro: 45 })),
        caja([R2 * 1.15 - R2 * 0.147, -R2 * 1.15 - R2 * 0.147, 1.75], [1.2, 0.02, 0.9], 'vidrio', { giro: -45 }),
        ...[1, 0.7].map(z => caja([R2 * 1.15 - R2 * 0.147, -R2 * 1.15 - R2 * 0.147, z], [1.2, 0.02, 0.07], 'cafe', { giro: -45 })),
        cil([2.25, -2, 0.33], 0.3, 0.66, 'loza', 0.34), cil([2.25, -2, 0.65], 0.29, 0.04, 'cafe'),
        caja([-1.7, -2.15, 0.04], [1.3, 0.09, 0.09], 'lapiz', { giro: 12 }), caja([-1.02, -2.005, 0.04], [0.14, 0.08, 0.08], 'maderaOsc', { giro: 12 }),
      ];
    },
    edificio: k => {
      const o = [caja([0.1, -0.2, -0.3], [6, 4.8, 0.12], 'asfalto'), caja([0, 0, -0.18], [5, 3.8, 0.12], 'concreto'), caja([0, 1.55, 1.95], [4, 0.1, 4.1], 'ladrillo')];
      for (const x of [-1.95, 1.95]) for (const y of [-1.45, 1.45]) o.push(caja([x, y, 1.95], [0.16, 0.16, 4.1], 'concreto'));
      for (const z of [1, 3]) for (const x of [-1, 1]) o.push(caja([x, 1.48, z + 0.1], [0.9, 0.06, 0.9], 'vidrio'));
      o.push(caja([-1, 0.5, 2.36], [1.2, 0.7, 0.08], 'maderaOsc'), caja([-1, 0.5, 2.18], [0.9, 0.5, 0.28], 'maderaOsc'), caja([-1, 0.6, 2.62], [0.5, 0.06, 0.4], 'negro'));
      o.push(cil([1.2, 0.7, 4.5], 0.5, 0.9, 'negro'), cil([1.2, 0.7, 5], 0.5, 0.16, 'negro', 0.2));
      // Parapeto de la azotea, puerta de la calle, línea de la pista y dos macetas.
      o.push(caja([0, 1.55, 4.2], [4.1, 0.1, 0.4], 'ladrillo'), caja([-1.95, 0, 4.2], [0.08, 2.9, 0.4], 'ladrillo'), caja([-0.1, 1.48, 0.75], [0.7, 0.06, 1.5], 'maderaOsc'));
      for (const x of [-2, -0.6, 0.8, 2.2]) o.push(caja([x, -2.3, -0.23], [0.8, 0.09, 0.02], 'papel'));
      for (const x of [-1.5, -0.9]) o.push(cil([x, -1.1, 2.18], 0.12, 0.3, 'adobe', 0.17), esf([x, -1.1, 2.45], 0.22, 'copa'));
      // La fachada de atrás también tiene ventanas.
      for (const z of [1, 3]) for (const x of [-1, 1]) o.push(caja([x, 1.62, z + 0.1], [0.9, 0.06, 0.9], 'vidrio'));
      // El montacargas lleva dos cajas: suben con el plano 3.
      o.push(caja([0.7, -0.2, k + 0.33], [0.7, 0.7, 0.6], 'carton'), caja([1.3, 0.1, k + 0.22], [0.42, 0.42, 0.4], 'carton'));
      o.push(cil([-2.75, -1.5, 0.3], 0.09, 1.1, 'maderaOsc'), esf([-2.75, -1.5, 1.2], 0.5, 'copa'));
      return o;
    },
    carpa: () => {
      const L = 2 * Math.SQRT2, d = 0.035;
      return [
        cil([0, 0, -0.16], 3.2, 0.12, 'pasto'),
        caja([-1 - d, 0, 1 + d], [L, 3, 0.04], 'ec1', { inclina: 45 }), caja([1 + d, 0, 1 + d], [L, 3, 0.04], 'ec2', { inclina: -45 }),
        cil([0, -1.45, 0.95], 0.04, 1.9, 'maderaOsc'), cil([0, 1.45, 0.95], 0.04, 1.9, 'maderaOsc'),
        caja([0.55, 0.3, 0.12], [0.6, 1.7, 0.2], 'colcha'), caja([0.55, 0.95, 0.27], [0.45, 0.3, 0.12], 'almohada'), caja([-0.6, 0.7, 0.3], [0.5, 0.4, 0.6], 'mochila'),
        ...[0, 72, 144, 216, 288].map(g => esf([1.5 + 0.32 * Math.cos(g * Math.PI / 180), -2.35 + 0.32 * Math.sin(g * Math.PI / 180), -0.05], 0.13, 'asfalto')),
        cil([1.5, -2.35, 0.1], 0.18, 0.4, 'lampara', 0.01),
        // Bosque alrededor, para que se vea fondo desde cualquier lado.
        ...[[-2.5, 1.5, 1], [2.55, 1.6, 0.8], [0.3, 2.75, 1], [-2.7, -0.9, 0.6]].flatMap(([x, y, e]) => [cil([x, y, 0.2 * e], 0.1 * e, 0.6 * e, 'maderaOsc'),
          cil([x, y, e], 0.6 * e, 1.2 * e, 'pino', 0.03), cil([x, y, 1.7 * e], 0.42 * e, e, 'pino', 0.02)]),
      ];
    },
    panel: () => {
      const L = 2.6, b = 0.09, sobre = (x, y) => [x - b, y, 2 - x - b], o = [
        caja([0.15, 0, -0.95], [3.9, 3.6, 1.8], 'adobe'), caja([0.15, 0, -0.03], [4.3, 4, 0.12], 'concreto'), caja([0.15, 0, -1.9], [5.6, 5, 0.12], 'pasto'),
        caja([-0.8, -1.82, -1.2], [0.8, 0.08, 1.3], 'maderaOsc'), caja([1, -1.82, -0.8], [0.9, 0.08, 0.7], 'vidrio'),
        // La parte de atrás: otra ventana y la batería que carga el panel; al costado, un cactus en su maceta.
        caja([1, 1.82, -0.8], [0.9, 0.08, 0.7], 'vidrio'), caja([-0.9, 1.9, -1.1], [0.7, 0.3, 0.9], 'metal'), cil([-0.95, 1.9, -0.25], 0.04, 0.9, 'negro'),
        cil([2.4, -1.5, -1.65], 0.2, 0.4, 'ladrillo', 0.28), cil([2.4, -1.5, -1.1], 0.14, 0.8, 'pino'), esf([2.4, -1.5, -0.7], 0.14, 'pino'),
        caja(sobre(0.15, 0), [L * 1.39, 3, 0.06], 'metal', { inclina: -45 }),
      ];
      for (const x of [-0.72, 0.15, 1.02]) for (const y of [-0.98, 0, 0.98]) o.push(caja([x - 0.05, y, 2 - x - 0.05], [1.12, 0.88, 0.05], 'celda', { inclina: -45 }));
      for (const y of [-1.3, 1.3]) o.push(cil([-0.95, y, 1.35], 0.06, 2.7, 'metal'), cil([1.2, y, 0.3], 0.06, 0.6, 'metal'));
      return o;
    },
  };
  const NOMBRE = {
    cuarto: ['la pared derecha', 'la pared del fondo', 'el techo inclinado'], libro: ['la tapa izquierda', 'la tapa derecha', 'una hoja'],
    edificio: ['la azotea', 'el segundo piso', 'el montacargas'], carpa: ['la lona izquierda', 'la lona derecha', 'la estera'],
    panel: ['el marco', 'las celdas', 'el vidrio'],
  };
  // Dónde va el rótulo de cada ecuación: un punto de su plano, elegido para que no se pise con los otros al girar.
  const ROTULO = {
    cuarto: k => [[2, -1.68, 0.25], [-2.16, 2, 3.63], [2.24, -1.68, (3.76 + k) / 2]],
    libro: k => [[2.07, 2.07, 2.85], [-2.07, 2.07, 2.17], [0.69 + 0.3 * k, -2.07 + 0.1 * k, 2.85]],
    edificio: k => [[-2.3, -1, 4], [-2.3, -1, 2], [2.3, -1.7, k]],
    carpa: k => [[-1.7, -1.9, 0.3], [1.7, -1.9, 0.3], [2.4, 1.5, k / 2]],
    panel: k => [[-0.25, 0.94, 2.25], [1.46, 0.76, 0.54], [-1.16, 1.53, 3.16 + k / 3]],
  };
  const QUE = {
    punto: r => `Comparten un punto: (${r.punto.map(f).join('; ')})`, recta: () => 'Comparten una recta: infinitas soluciones',
    plano: () => 'Son el mismo plano: infinitas soluciones', paralelos: () => 'Hay planos paralelos: ninguna solución',
    prisma: () => 'Se cortan de dos en dos: ninguna solución',
  };
  const que = r => QUE[r.caso](r);

  function escena({ caso, k }) {
    const c = CASOS.includes(caso) ? caso : 'cuarto', C = CAJA[c], planos = PLANOS[c](k || 0);
    const r = motor().tresPlanos({ planos }), g = grupos(planos);
    // Las rectas de dos en dos, una sola vez cada una y sin repetir la recta común.
    const rectas = r.recta ? [] : r.pares.filter(p => !(mismo(planos[p.i], planos[p.j]))).map(p => ({ i: p.i, j: p.j, tramo: tramo(C, p) })).filter(p => p.tramo);
    const nombres = NOMBRE[c];
    return {
      planos, r, coinciden: g.filter(x => x.length > 1),
      datos: {
        caso: c, k: k || 0, caja: C, centro: medio(C),
        planos: planos.map((p, i) => ({ ec: ecuacion(p), nombre: nombres[i], rotulo: ROTULO[c](k || 0)[i], puntos: pedazo(C, p) })),
        grupos: g, rectas, comun: r.recta ? tramo(C, r.recta) : null, punto: r.punto, objetos: OBJETOS[c](k || 0),
        que: que(r),
        alt: `Tres planos, uno por ecuación: ${planos.map((p, i) => `${nombres[i]}, ${ecuacion(p)}`).join('; ')}. ${que(r)}.`,
      },
    };
  }
  return { escena, CASOS, K_MAX, NOMBRE, ecuacion, que };
});

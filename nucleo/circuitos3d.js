/*
 * Escenas 3D de circuitos (Mesa 6, 17 dic 2026; docs/3d.md): convierten los valores de la mesa «El tablero de los
 * focos» de fisica.corriente-y-circuitos en lo que dibuja la pieza «fis-tablero-3d» y en lo que leen su lectura y sus
 * retos. Toda la física sale de plantillas/circuitos-cc/motor.js (MotorCircuito.resolver, análisis nodal con sus casos y
 * pruebas): corriente, voltaje y potencia de cada foco, de cada cable y de los dos medidores (regla 1). Aquí solo se
 * ubican las piezas sobre el tablero, se arma el circuito para el motor y se reparten las cargas a lo largo de los
 * cables. Sin DOM: en el navegador es window.Circuitos3D (con window.MotorCircuito ya cargado por `requiere`) y en
 * Node, require('./circuitos3d.js').
 *
 *   escena({ caso, p, q, t }) → { datos, medidas }
 *     caso: 'uno' | 'serie' | 'paralelo' | 'mixto' | 'navidad' | 'casa'
 *     p:    pilas de 1,5 V en el portapilas (1 a 4), sin resistencia interna
 *     q:    el foco quemado (0: ninguno; 1 o 2: ese foco, si el montaje lo tiene)
 *     t:    tiempo de la animación (s, de 0 a T_VUELTA): solo corre las cargas
 *   montaje(caso, p) → { puntos, ramas, focos, casa }     dónde va cada cosa (sin física)
 *   resolver({ caso, p, q }) → medidas                 lo que da el motor, por foco, por cable y en los medidores
 *   cargasEn(cable, t) → [[x, y]…]                     las cargas de un cable en el tiempo t
 *   CASOS, QUEMADOS, R_FOCO, V_PILA, T_VUELTA, ESCALA_A, ESCALA_V
 *
 * Coordenadas del tablero, en decímetros: x a la derecha, y hacia el fondo; el tablero va de −4,2 a 4,2 en x y de −2,6
 * a 2,6 en y. La pila (portapilas) va a la izquierda, con el borne − adelante; el amperímetro, en el cable de adelante;
 * el voltímetro, sobre el banco, delante del tablero, con sus dos puntas en los bornes del foco 1.
 *
 * Las cargas: puntos parejos a lo largo de cada cable, que avanzan en el sentido de la corriente (del + de la pila al −,
 * por fuera). En una vuelta de la animación (T_VUELTA = 24 s) cada carga avanza `pasos` lugares, con pasos = 48 · I
 * (I en amperes). Con focos de 6 Ω y pilas de 1,5 V toda corriente de estos montajes es un múltiplo de 1/24 A (la
 * prueba lo comprueba), así que pasos es entero: la vuelta empalma sin salto y la rapidez es proporcional a I. (La
 * vuelta es larga porque el lector se detiene un momento al final de cada pasada: así pasa una vez cada 24 s.)
 * Sin corriente, las cargas siguen en el cable pero quietas (el cable no se vacía: la corriente no se gasta).
 *
 * El brillo de un foco sale de su potencia: brillo = √(P / 6 W), hasta 1 (6 W es un foco solo con 6 V). La raíz es
 * solo para que un foco con poca potencia se alcance a ver; el orden de los brillos es el de las potencias.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/circuitos-cc/motor.js') : () => root.MotorCircuito);
  if (nodo) module.exports = api;
  else root.Circuitos3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const R_FOCO = 6, V_PILA = 1.5, T_VUELTA = 24, POR_A = 48, P_REF = 6, ESCALA_A = 3, ESCALA_V = 6, PASO_CARGA = 0.24;
  const CASOS = [
    { valor: 'uno', texto: 'Un foco' }, { valor: 'serie', texto: 'Dos en serie' }, { valor: 'paralelo', texto: 'Dos en paralelo' },
    { valor: 'mixto', texto: 'Uno y dos en paralelo' }, { valor: 'navidad', texto: 'Luces de Navidad' }, { valor: 'casa', texto: 'Una casa' },
  ];
  const QUEMADOS = [{ valor: 0, texto: 'Ninguno' }, { valor: 1, texto: 'El foco 1' }, { valor: 2, texto: 'El foco 2' }];
  const f = (x, d = 2) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return String(Object.is(r, -0) ? 0 : r).replace('-', '−').replace('.', ',');
  };
  const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];

  // ---------- Dónde va cada cosa ----------
  // Rieles: arriba en y = 2 (sale del + de la pila), abajo en y = −2 (vuelve al −); en los montajes con ramas en paralelo,
  // un riel del medio en y = 0,2 junta las salidas de los focos.
  const Y_ARR = 2, Y_ABA = -2, Y_MED = 0.2, X_PILA = -3.5, X_DER = 3.6;
  // El portapilas crece con las pilas (0,66 dm cada una): sus bornes − y + van en sus puntas.
  const mitadPila = p => 0.33 * p + 0.1;
  function montaje(caso, np = 4) {
    const puntos = {
      n: [X_PILA, -mitadPila(np)], p: [X_PILA, mitadPila(np)], TL: [X_PILA, Y_ARR], BL: [X_PILA, Y_ABA], BR: [X_DER, Y_ABA],
      r1: [0.45, Y_ABA], r0: [-1.05, Y_ABA],                          // bornes del amperímetro (la corriente entra por r1)
      va: [2.3, -3.6], vb: [3.1, -3.6],                           // bornes del voltímetro, sobre el banco
    };
    const ramas = [
      { id: 'pila', tipo: 'pila', a: 'n', b: 'p' },
      { id: 'c-p', tipo: 'cable', a: 'p', b: 'TL' },
      { id: 'c-dr', tipo: 'cable', a: 'BR', b: 'r1' },
      { id: 'A', tipo: 'amperimetro', a: 'r1', b: 'r0' },
      { id: 'c-ab', tipo: 'cable', a: 'r0', b: 'BL' },
      { id: 'c-n', tipo: 'cable', a: 'BL', b: 'n' },
    ];
    const focos = [];
    let nc = 0;
    const cable = (a, b) => ramas.push({ id: `c${++nc}`, tipo: 'cable', a, b });
    const foco = (k, a, b, de, hasta, mini) => {
      puntos[a] = de; puntos[b] = hasta;
      ramas.push({ id: `F${k}`, tipo: 'foco', a, b });
      focos.push({ id: `F${k}`, n: k, a, b, mini: !!mini });
    };
    // Una fila de focos en serie por el riel de arriba, desde el nodo `desde` (centros cs, ancho w); deja el último borne.
    const fila = (desde, cs, w, k0, mini) => {
      let ant = desde;
      cs.forEach((c, i) => {
        const k = k0 + i, a = `f${k}a`, b = `f${k}b`;
        foco(k, a, b, [c - w / 2, Y_ARR], [c + w / 2, Y_ARR], mini);
        cable(ant, a); ant = b;
      });
      return ant;
    };
    // Focos en paralelo: peldaños entre el riel de arriba (desde `desde`) y el del medio, en los x dados.
    const peldanos = (desde, xs, k0) => {
      let arr = desde, med = null;
      xs.forEach((x, i) => {
        const k = k0 + i, J = `J${k}`, K = `K${k}`;
        puntos[J] = [x, Y_ARR]; puntos[K] = [x, Y_MED];
        cable(arr, J); arr = J;
        foco(k, `f${k}a`, `f${k}b`, [x, Y_ARR - 0.3], [x, Y_MED + 0.3]);
        cable(J, `f${k}a`); cable(`f${k}b`, K);
        if (med) cable(med, K);                                        // el riel del medio corre hacia la derecha
        med = K;
      });
      // el riel del medio sigue hasta el borde derecho y baja al riel de adelante
      puntos.M = [X_DER, Y_MED];
      return med;
    };
    if (caso === 'uno' || caso === 'serie' || caso === 'navidad') {
      const cs = caso === 'uno' ? [0] : caso === 'serie' ? [-1.3, 1.5] : [-2.55, -1.5, -0.45, 0.6, 1.65, 2.7];
      const fin = fila('TL', cs, caso === 'navidad' ? 0.6 : 1.4, 1, caso === 'navidad');
      puntos.TR = [X_DER, Y_ARR];
      cable(fin, 'TR'); cable('TR', 'BR');
    } else {
      let desde = 'TL', k0 = 1;
      if (caso === 'mixto') { desde = fila('TL', [-1.9], 1.4, 1); k0 = 2; }
      const xs = caso === 'casa' ? [-1.6, 0.4, 2.4] : caso === 'mixto' ? [0.4, 2.4] : [-0.6, 1.8];
      const ult = peldanos(desde, xs, k0);
      cable(ult, 'M'); cable('M', 'BR');
    }
    // Las puntas del voltímetro van a los bornes del foco 1 (no llevan corriente: el voltímetro ideal no la deja pasar).
    ramas.push({ id: 'pV1', tipo: 'cable', a: 'f1a', b: 'va', punta: true }, { id: 'pV2', tipo: 'cable', a: 'f1b', b: 'vb', punta: true });
    ramas.push({ id: 'V', tipo: 'voltimetro', a: 'va', b: 'vb' });
    return { puntos, ramas, focos, casa: caso === 'casa', navidad: caso === 'navidad' };
  }

  const largo = pts => pts.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);

  // ---------- La física: el motor de circuitos ----------
  const cache = new Map();
  function resolver(val) {
    const caso = val.caso, p = val.p, q = val.q || 0;
    const clave = [caso, p, q].join('|');
    if (cache.has(clave)) return cache.get(clave);
    const mt = montaje(caso, p), eps = V_PILA * p;
    const quemado = mt.focos.some(x => x.n === q) ? q : 0;
    const circuito = { tierra: 'n', ramas: mt.ramas.map(r => {
      if (r.tipo === 'foco') return { id: r.id, tipo: 'resistencia', a: r.a, b: r.b, R: R_FOCO, abierta: r.id === `F${quemado}` };
      if (r.tipo === 'pila') return { id: r.id, tipo: 'pila', a: r.a, b: r.b, fem: eps, r: 0 };
      return { id: r.id, tipo: r.tipo, a: r.a, b: r.b };
    }) };
    const sol = motor().resolver(circuito);
    if (!sol.ok) throw new Error(`circuitos3d: el motor no resolvió ${clave}`);
    const I = Math.abs(sol.ramas.pila.I);
    const focos = mt.focos.map(x => {
      const r = sol.ramas[x.id] || { I: 0, V: 0, P: 0 }, de = mt.puntos[x.a], a = mt.puntos[x.b];
      const P = Math.max(0, r.P || 0);
      return { id: x.id, n: x.n, mini: x.mini, de, a, en: [(de[0] + a[0]) / 2, (de[1] + a[1]) / 2], I: Math.abs(r.I || 0), V: Math.abs(r.V || 0), P,
        quemado: x.n === quemado, brillo: Math.min(1, Math.sqrt(P / P_REF)),
        dice: x.n === quemado ? `Foco ${x.n}: quemado, su filamento se cortó.` : `Foco ${x.n}: ${f(Math.abs(r.V || 0))} V, ${f(Math.abs(r.I || 0))} A y ${f(P)} W.` };
    });
    const cables = mt.ramas.filter(r => r.tipo === 'cable').map(r => {
      const Ic = sol.ramas[r.id] ? sol.ramas[r.id].I : 0, pasos = Math.round(Math.abs(Ic) * POR_A);
      const pts = Ic < 0 ? [mt.puntos[r.b], mt.puntos[r.a]] : [mt.puntos[r.a], mt.puntos[r.b]];   // en el sentido de la corriente
      return { id: r.id, puntos: pts, I: Math.abs(Ic), pasos: r.punta ? 0 : pasos, punta: !!r.punta, exacto: Math.abs(Math.abs(Ic) * POR_A - pasos) };
    });
    const Va = sol.ramas.V.lectura, Ia = sol.ramas.A.lectura;
    const r = {
      caso, p, q: quemado, eps, I, abierto: I < 1e-12, Req: I < 1e-12 ? Infinity : eps / I,
      focos, cables, Ptotal: focos.reduce((s, x) => s + x.P, 0),
      amperimetro: { de: mt.puntos.r1, a: mt.puntos.r0, I: Math.abs(Ia), fraccion: Math.min(1, Math.abs(Ia) / ESCALA_A) },
      voltimetro: { de: mt.puntos.va, a: mt.puntos.vb, V: Math.abs(Va), fraccion: Math.min(1, Math.abs(Va) / ESCALA_V) },
      pila: { de: mt.puntos.n, a: mt.puntos.p, n: p, eps },
      casa: mt.casa, navidad: mt.navidad,
    };
    if (cache.size > 200) cache.clear();
    cache.set(clave, r);
    return r;
  }

  // Las cargas de un cable en el tiempo t: n puntos parejos (separación cerca de PASO_CARGA) que avanzan `pasos` lugares
  // en cada vuelta de T_VUELTA segundos. Las puntas del voltímetro no llevan cargas que se vean.
  function cargasEn(c, t) {
    if (c.punta) return [];
    const L = largo(c.puntos);
    if (L < 1e-9) return [];
    const n = Math.max(1, Math.round(L / PASO_CARGA)), s = L / n;
    const fase = ((c.pasos * (t || 0) / T_VUELTA) % 1 + 1) % 1;
    const out = [];
    for (let k = 0; k < n; k++) {
      let d = ((k + fase) % n) * s;
      for (let i = 1; i < c.puntos.length; i++) {
        const a = c.puntos[i - 1], b = c.puntos[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d <= l || i === c.puntos.length - 1) { const w = l ? Math.min(1, d / l) : 0; out.push([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]); break; }
        d -= l;
      }
    }
    return out;
  }

  // ---------- La escena para la pieza ----------
  const A_ = x => `${f(x)} A`, V_ = x => `${f(x)} V`, W_ = x => `${f(x)} W`;
  function escena(val) {
    const r = resolver(val), t = val.t || 0;
    const nombre = CASOS.find(c => c.valor === val.caso).texto;
    const rotulos = [];
    // P de cada foco, sobre su foco, a la altura de los de la fila de arriba (un foco más adelante va más alto); con
    // focos vecinos, uno más alto que el otro, para que no se pisen.
    const conRotulo = r.navidad ? r.focos.filter(x => x.n === 1) : r.focos;
    conRotulo.forEach((x, i) => rotulos.push({ en: [x.en[0], x.en[1], (x.mini ? 1.75 : 2.2) + 0.7 * (Y_ARR - x.en[1]) + (i % 2 ? 0.85 : 0)],
      texto: `P${SUB[x.n]} = ${W_(x.P)}${x.quemado ? ', quemado' : ''}`, color: 'c-f', foco: x.n }));
    const datos = {
      caso: val.caso, t,
      pila: r.pila, focos: r.focos, casa: r.casa, navidad: r.navidad,
      cables: r.cables.map(c => ({ id: c.id, puntos: c.puntos, punta: c.punta, pasos: c.pasos, cargas: cargasEn(c, t) })),
      amperimetro: Object.assign({ rotulo: `I = ${A_(r.amperimetro.I)}` }, r.amperimetro),
      voltimetro: Object.assign({ rotulo: `V${SUB[1]} = ${V_(r.voltimetro.V)}` }, r.voltimetro),
      fem: { rotulo: `ε = ${V_(r.eps)}` },
      rotulos,
      vista: { giro: -8, inclinacion: 34 },
      distancia: 9.8,
      alt: `${nombre}, con ${r.p} pila${r.p > 1 ? 's' : ''} de 1,5 V (ε = ${V_(r.eps)}). `
        + (r.abierto ? `El circuito está abierto: no pasa corriente y ningún foco brilla. `
          : `Desde la pila salen ${A_(r.I)}; `
            + r.focos.map(x => (x.quemado ? `el foco ${x.n} está quemado` : `el foco ${x.n} recibe ${V_(x.V)} y da ${W_(x.P)}`)).join('; ') + '. ')
        + `El voltímetro marca ${V_(r.voltimetro.V)} en el foco 1. Las cargas avanzan más rápido donde pasa más corriente.`,
    };
    return { datos, medidas: r };
  }

  return { escena, montaje, resolver, cargasEn, largo, CASOS, QUEMADOS, R_FOCO, V_PILA, T_VUELTA, POR_A, P_REF, ESCALA_A, ESCALA_V };
});

/*
 * Escenas 3D de Termodinámica (Mesa 7, 22 dic 2026; docs/3d.md): convierten los valores de la mesa «La misma energía, cinco
 * destinos» (fisica.termodinamica) en lo que dibuja la pieza «fis-termo-3d» y en lo que miden su lectura y sus retos. Toda la
 * física sale del motor de la plantilla (plantillas/termodinamica/motor.js: proceso y carnot; regla 1). Sin DOM: en el
 * navegador es window.Termo3D (con MotorTermodinamica ya cargado por `requiere`) y en Node, require('./termo3d.js').
 *
 *   escena({ caso, gas, E, t }) → { datos, Q, W, dU, P, V, T, entra, sale, ... }
 *     caso  'libre'     cilindro sobre una hornilla, con pesas encima del pistón (isobárico)
 *           'trabado'   el mismo cilindro con el pistón trabado por una barra (isocórico)
 *           'bano'      el cilindro en una tina de agua a 300 K, mientras se saca plomo del balde (isotérmico)
 *           'inflador'  un inflador de pie con la salida tapada, que se baja de golpe (adiabático)
 *           'motor'     un motor ideal entre un horno a 600 K y una tina de agua a 300 K, que sube una carga
 *     gas   'diatomico' (aire) o 'monoatomico' (helio)
 *     E     energía que entra (J): calor en los cilindros y en el motor, trabajo del brazo en el inflador
 *     t     de 0 a 1: la fracción de la energía que ya entró (en el motor, la fracción de una vuelta). El reloj corre con
 *           más decimales de los que se leen: las energías y el estado salen de t redondeado al centésimo (v.tn), así
 *           lo que se lee cuadra (Q = ΔU + W con un decimal; en el motor, las dos mitades con dos). Lo que solo se
 *           mueve (partículas, volante, carga) sigue a t tal cual.
 *   final(val) → la misma escena con t = 1.
 *
 * Unidades: kPa, L, K y J (1 kPa · 1 L = 1 J); medidas de la escena en metros. La cantidad de gas es la misma en todos los
 * cilindros: P1 · V1 / T1 = 100 J ÷ 300 K. Signos de la unidad: Q > 0 si el gas recibe calor, W > 0 si se expande, Q = ΔU + W.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/termodinamica/motor.js') : () => root.MotorTermodinamica;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Termo3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['libre', 'trabado', 'bano', 'inflador', 'motor'];
  const T1 = 300, P_AIRE = 100, T_CAL = 600, T_FRIO = 300, G = 10;
  // Radio interior de cada cilindro (m) y su estado inicial (kPa, L).
  const CIL = { libre: { r: 0.032, P: 200, V: 0.5 }, trabado: { r: 0.032, P: 200, V: 0.5 }, bano: { r: 0.032, P: 200, V: 0.5 }, inflador: { r: 0.036, P: 100, V: 1 } };
  const TIPO = { libre: 'isobarico', trabado: 'isocorico', bano: 'isotermico', inflador: 'adiabatico' };
  // Pesas de plomo (11 340 kg/m³) en un balde de 7 cm de radio: equilibran lo que la presión del gas pasa a la del aire.
  const R_BALDE = 0.07, PLOMO = 11340;
  // Motor: en una vuelta la carga sube 30 cm (el contorno del tambor); su masa es la que ese trabajo levanta.
  const SUBE = 0.3, R_TAMBOR = SUBE / (2 * Math.PI), BIELA = 0.035;
  const J_M = 0.0055;                              // columnas de energía: metros por joule
  const N_PART = 36;
  const f = (x, d = 1) => {
    const r = Math.round(x * 10 ** d) / 10 ** d;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const area = r => Math.PI * r * r;               // m²
  const altura = (V, r) => V / 1000 / area(r);     // m, con V en litros
  const pesas = (P, r) => Math.max(0, (P - P_AIRE) * 1000 * area(r)) / (PLOMO * G * area(R_BALDE));

  // Partículas: van y vienen en línea recta dentro del cilindro (x, z en radios; y en fracción de la altura). Su avance es
  // la integral de √(T/300), porque la rapidez crece con la raíz de la temperatura: más caliente, más rápido.
  const zigzag = u => { const q = ((u % 2) + 2) % 2; return q < 1 ? q : 2 - q; };
  const avance = (Tf, t) => { const a = (Tf - T1) / T1; return Math.abs(a) < 1e-9 ? t : (2 / (3 * a)) * (Math.pow(1 + a * t, 1.5) - 1); };
  function particulas(av) {
    const out = [];
    for (let i = 0; i < N_PART; i++) {
      const g = i * 2.39996, d = 0.75 * Math.sqrt((i * 0.618) % 1), c = Math.sqrt(0.81 - d * d);
      const s = (2 * zigzag(i * 0.37 + av * (1.6 + (i % 5) * 0.35)) - 1) * c;
      const y = zigzag(i * 0.29 + av * (1.3 + (i % 7) * 0.25));
      out.push([d * Math.cos(g) - s * Math.sin(g), 0.05 + 0.9 * y, d * Math.sin(g) + s * Math.cos(g)]);
    }
    return out;
  }

  function cilindro(v) {
    const M = motor(), c = CIL[v.caso], base = { tipo: TIPO[v.caso], P1: c.P, V1: c.V, T1, gas: v.gas };
    const cv = v.gas === 'monoatomico' ? 1.5 : 2.5, nR = c.P * c.V / T1;
    // En el inflador entra trabajo y nada de calor: ΔU = E, así que el estado se pide por su temperatura.
    const en = e => M.proceso(Object.assign({}, base, v.caso === 'inflador' ? { T2: T1 + e / (cv * nR) } : { Q: e }));
    const leer = p => ({ Q: p.Q, W: p.W, dU: p.dU, P2: p.final.P, V2: p.final.V, T2: p.final.T });
    const r = leer(en(v.E * v.tn)), todo = leer(en(v.E)), Tf = todo.T2;
    const entra = v.caso === 'inflador' ? { id: 'W', J: -r.W, rotulo: `−W = ${f(-r.W)} J` } : { id: 'Q', J: r.Q, rotulo: `Q = ${f(r.Q)} J` };
    const sale = v.caso === 'inflador' ? [{ id: 'dU', J: r.dU, rotulo: `ΔU = ${f(r.dU)} J` }]
      : [{ id: 'dU', J: r.dU, rotulo: `ΔU = ${f(r.dU)} J` }, { id: 'W', J: r.W, rotulo: `W = ${f(r.W)} J` }];
    return {
      Q: r.Q, W: r.W, dU: r.dU, P: r.P2, V: r.V2, T: r.T2, entra, sale, flujo: { Q: todo.Q, W: todo.W },
      cil: { r: c.r, h: altura(r.V2, c.r), h0: altura(c.V, c.r), pesas: v.caso === 'libre' || v.caso === 'bano' ? pesas(r.P2, c.r) : 0 },
      particulas: particulas(avance(Tf, v.t)),
      rotulos: { P: `P = ${f(r.P2, 0)} kPa`, V: `V = ${f(r.V2, 2)} L`, T: `T = ${f(r.T2, 0)} K` },
    };
  }
  function maquina(v) {
    const r = motor().carnot({ Tc: T_CAL, Tf: T_FRIO, Qc: v.E }), Q = r.Qc * v.tn, W = r.W * v.tn, Qf = r.Qf * v.tn;
    const giro = 2 * Math.PI * v.t;
    return {
      Q, W, Qf, dU: 0, eta: r.eta, flujo: { Q: r.Qc, W: r.W, Qf: r.Qf }, entra: { id: 'Q', J: Q, rotulo: `Qcal = ${f(Q)} J` },
      // Las letras de la unidad (Q_cal y Q_frío), las mismas que usa la lectura; las mitades, con dos decimales para que cuadren.
      sale: [{ id: 'Qf', J: Qf, rotulo: `Qfrío = ${f(Qf, 2)} J` }, { id: 'W', J: W, rotulo: `W = ${f(W, 2)} J` }],
      motor: { giro, sube: SUBE * v.t, masa: r.W / (G * SUBE), biela: BIELA, tambor: R_TAMBOR },
      particulas: [], rotulos: { Tcal: `${T_CAL} K`, Tfrio: `${T_FRIO} K` },
    };
  }
  const GAS = { diatomico: 'aire', monoatomico: 'helio' };
  function alt(v, r) {
    const g = GAS[v.gas], e = `${f(v.E * v.tn)} J`;
    if (v.caso === 'motor') return `Un motor ideal con ${g} recibe ${e} de calor de un horno a ${T_CAL} K, hace ${f(r.W, 2)} J de trabajo al subir una carga y echa ${f(r.Qf, 2)} J a una tina de agua a ${T_FRIO} K.`;
    const fin = `El gas queda a ${f(r.T, 0)} K, ${f(r.P, 0)} kPa y ${f(r.V, 2)} L.`;
    return {
      libre: `Un cilindro con ${g} sobre una hornilla, con pesas en el pistón libre. Entran ${e} de calor: ${f(r.dU)} J suben su energía interna y ${f(r.W)} J levantan el pistón. ${fin}`,
      trabado: `Un cilindro con ${g} sobre una hornilla, con el pistón trabado. Entran ${e} de calor y los ${f(r.dU)} J quedan como energía interna: el gas no hace trabajo. ${fin}`,
      bano: `Un cilindro con ${g} en una tina de agua a 300 K, mientras se saca plomo del balde. Entran ${e} de calor y los ${f(r.W)} J salen como trabajo: la energía interna no cambia. ${fin}`,
      inflador: `Un inflador con ${g} y la salida tapada se baja de golpe. El brazo hace ${e} de trabajo, no pasa calor y la energía interna sube ${f(r.dU)} J. ${fin}`,
    }[v.caso];
  }
  function escena(val) {
    const v = { caso: CASOS.includes(val.caso) ? val.caso : 'libre', gas: val.gas === 'monoatomico' ? 'monoatomico' : 'diatomico',
      E: Number(val.E) || 40, t: Math.min(1, Math.max(0, Number(val.t) || 0)) };
    v.tn = Math.round(v.t * 100) / 100;
    const r = v.caso === 'motor' ? maquina(v) : cilindro(v);
    r.caso = v.caso;
    r.datos = { escena: v.caso, caso: v.caso, E: v.E, flujo: r.flujo, cil: r.cil || null, motor: r.motor || null, T: r.T === undefined ? null : r.T,
      P: r.P === undefined ? null : r.P, particulas: r.particulas, rotulos: r.rotulos,
      columnas: { entra: Object.assign({ alto: r.entra.J * J_M }, r.entra), sale: r.sale.map(s => Object.assign({ alto: s.J * J_M }, s)), tope: v.E * J_M },
      alt: alt(v, r) };
    return r;
  }
  const final = val => escena(Object.assign({}, val, { t: 1 }));
  return { escena, final, CASOS, CIL, T1, T_CAL, T_FRIO, R_BALDE, R_TAMBOR, SUBE, J_M, f, altura, pesas };
});

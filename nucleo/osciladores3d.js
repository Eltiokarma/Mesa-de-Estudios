/*
 * Osciladores de la mesa 3D «Seis osciladores en el laboratorio» (fisica.oscilaciones, Mesa 3.0, 17 dic 2026).
 *
 * Arma cada caso de la mesa con el motor del MAS (plantillas/mas/motor.js, regla 1): período, frecuencia angular,
 * posición en el instante t, vueltas completas y, en el resorte colgado, el estiramiento de equilibrio. La pieza
 * fis-oscilador-3d solo dibuja lo que este módulo devuelve. Sin DOM: sirve en el navegador (window.Osciladores3D) y en
 * Node (pruebas en osciladores3d.test.js).
 *
 * Casos (v.caso):
 *   acostado   bloque y resorte sobre un riel, sin rozamiento                    T = 2π · √(m/k)
 *   colgado    la misma pesa colgada de un soporte: se estira δ = m · g / k       T igual que acostado (no depende de g)
 *   serie      dos resortes iguales uno tras otro (k/2), junto a uno solo         T = 2π · √(m/(k/2))
 *   paralelo   dos resortes iguales lado a lado (2k), junto a uno solo            T = 2π · √(m/(2k))
 *   pendulo    péndulo simple de largo L en el lugar elegido; fuera de Lima, junto al mismo péndulo en Lima
 *   sombra     una clavija que gira en un disco (círculo de referencia) y su sombra en la pared, junto al bloque con
 *              resorte de la misma ω: la sombra y el bloque van juntos
 *
 * Valores (los controles de la mesa): { caso, lugar, m (kg), k (N/m), L (m), A (cm), t (s) }.
 * Todos salen del extremo +A, quietos (fase inicial 90°, como «se suelta desde el extremo»).
 *
 * Gravedad de cada lugar. Luna: 1,6 m/s², la de la unidad. Lima y Juliaca: valores estimados con la fórmula de la
 * gravedad normal (GRS80) a su latitud, con la corrección de aire libre y la de Bouguer por su altura (Lima, 12,05° S y
 * unos 150 m: 9,782; Juliaca, 15,5° S y 3825 m: 9,777). Son estimaciones redondeadas, no mediciones; lo que muestran es
 * que la altura de Juliaca cambia g en milésimas y el período en una milésima de segundo.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? require('../plantillas/mas/motor.js') : root.MotorMAS);
  if (nodo) module.exports = api;
  else root.Osciladores3D = api;
})(typeof self !== 'undefined' ? self : this, function (M) {
  'use strict';
  const LUGARES = {
    lima: { id: 'lima', nombre: 'Lima', g: 9.782 },
    juliaca: { id: 'juliaca', nombre: 'Juliaca', g: 9.777 },
    luna: { id: 'luna', nombre: 'Luna', g: 1.6 },
  };
  const CASOS = [
    { id: 'acostado', texto: 'Resorte acostado' },
    { id: 'colgado', texto: 'Resorte colgado' },
    { id: 'serie', texto: 'Dos en serie' },
    { id: 'paralelo', texto: 'Dos en paralelo' },
    { id: 'pendulo', texto: 'Péndulo' },
    { id: 'sombra', texto: 'Sombra de un giro' },
  ];
  // Qué controles usa cada caso (la mesa esconde los demás).
  const USA = {
    acostado: ['m', 'k', 'A'], colgado: ['m', 'k', 'A', 'lugar'], serie: ['m', 'k', 'A'], paralelo: ['m', 'k', 'A'],
    pendulo: ['L', 'm', 'lugar'], sombra: ['m', 'k', 'A'],
  };
  const THETA0 = 8;     // grados: el péndulo se abre poco, como pide T = 2π · √(L/g)
  const lugarDe = id => LUGARES[id] || LUGARES.lima;
  const casoDe = id => (USA[id] ? id : 'acostado');
  const num = (x, d) => (Number.isFinite(+x) ? +x : d);

  // Lo común a todo oscilador: período, fracción del período que ya pasó (la aguja del cronómetro) y vueltas.
  function reloj(o, t) {
    const vueltas = o.oscilaciones(t);
    const fr = (t - vueltas * o.T) / o.T;
    return { vueltas, fraccion: Math.min(1, Math.max(0, fr)) };
  }
  function bloque(id, rotulo, m, k, A, t, extra) {
    const o = M.resorte({ m, k, A, phi: 90 });
    const e = o.estado(t);
    return Object.assign({ id, rotulo, m, k, A, T: o.T, omega: o.omega, x: e.x, v: e.v, fase: e.fase, Ec: e.Ec, Ep: e.Ep, E: o.E }, reloj(o, t), extra || {});
  }

  function escena(v) {
    // El lugar solo cuenta en el resorte colgado y en el péndulo: en los demás casos la escena no cambia con él, y así
    // el laboratorio marca el control «Lugar» como «No cambia nada en este caso».
    const caso = casoDe(v.caso), lugar = USA[caso].includes('lugar') ? lugarDe(v.lugar) : LUGARES.lima, t = Math.max(0, num(v.t, 0));
    const m = num(v.m, 0.5), k = num(v.k, 50), L = num(v.L, 1), A = num(v.A, 8) / 100;
    const r = { caso, lugar: lugar.id, nombreLugar: lugar.nombre, g: lugar.g, t, osc: [] };
    if (caso === 'acostado') r.osc.push(bloque('principal', 'Acostado', m, k, A, t, { tipo: 'acostado', resortes: 1 }));
    else if (caso === 'colgado') {
      const o = M.resorte({ m, k, A, phi: 90, orientacion: 'vertical', g: lugar.g });
      const e = o.estado(t);
      r.osc.push(Object.assign({ id: 'principal', rotulo: `Colgado en ${lugar.nombre}`, tipo: 'colgado', resortes: 1, m, k, A, T: o.T, omega: o.omega,
        x: e.x, v: e.v, fase: e.fase, deq: o.deq, estiramiento: e.estiramiento, g: lugar.g }, reloj(o, t)));
    } else if (caso === 'serie' || caso === 'paralelo') {
      const q = M.resortes({ k: [k, k], modo: caso, m });
      r.osc.push(bloque('principal', caso === 'serie' ? 'Dos en serie' : 'Dos en paralelo', m, q.keq, A, t, { tipo: caso, resortes: 2, kCada: k, keq: q.keq }));
      r.osc.push(bloque('referencia', 'Uno solo', m, k, A, t, { tipo: 'acostado', resortes: 1, kCada: k, keq: k }));
    } else if (caso === 'pendulo') {
      const pend = (id, lg) => {
        const o = M.pendulo({ L, g: lg.g, theta0: THETA0, m });
        const e = o.estado(t);
        return Object.assign({ id, rotulo: lg.nombre, tipo: 'pendulo', L, m, g: lg.g, lugar: lg.id, T: o.T, omega: o.omega, theta: e.theta, s: e.s,
          theta0: THETA0, fase: e.fase }, reloj(o, t));
      };
      r.osc.push(pend('principal', lugar));
      if (lugar.id !== 'lima') r.osc.push(pend('referencia', LUGARES.lima));
    } else {
      const o = M.resorte({ m, k, A, phi: 90 });
      const c = o.circulo(t);
      r.osc.push(bloque('principal', 'Sombra', m, k, A, t, { tipo: 'sombra', resortes: 1, clavija: [c.px, c.py], angulo: c.angulo, sombra: c.px }));
    }
    r.T = r.osc[0].T;
    return r;
  }

  // Período del caso, sin armar la escena entera (lo usan los retos).
  const periodo = v => escena(Object.assign({}, v, { t: 0 })).T;
  const usa = caso => USA[casoDe(caso)].slice();

  return { LUGARES, CASOS, USA, THETA0, escena, periodo, usa };
});

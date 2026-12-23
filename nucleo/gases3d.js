/*
 * El cilindro de gas en 3D (Mesa 2.0, 17 dic 2026, docs/3d.md): convierte los valores de la mesa «El cilindro que
 * respira» de quimica.gases en lo que dibuja la pieza quim-cilindro-3d y en lo que leen su lectura y sus retos. La
 * figura, la lectura y los retos usan el mismo número (regla 1). Sin DOM: funciona en el navegador (window.Gases3D, con
 * el motor de Gases ya cargado por `requiere`) y en Node.
 *
 * Las cuentas de la ecuación de estado y la rapidez de las partículas salen del motor de la plantilla de Gases
 * (plantillas/gases/motor.js: R, estado, rapidez, masaMolar). Aquí solo se arma el proceso de cada caso y se ubican las
 * partículas en el cilindro.
 *
 *   estado({ caso, n, V, T, t }) → lo que vale en el instante t
 *     caso   uno de CASOS: cada uno es un proceso que el tiempo hace ir y volver (fase s de 0 a 1 y de vuelta a 0 en
 *            PERIODO s) a partir del estado inicial que dan los controles n (mol de N₂), V (L) y T (K):
 *              boyle    se aprieta el émbolo, T y n quedan: V = V₀(1 − s/2), P sube (P·V no cambia)
 *              charles  se calienta con el émbolo libre (pesas encima), P y n quedan: T = T₀(1 + s), V = V₀(1 + s)
 *              gay      se calienta con el émbolo trabado, V y n quedan: T = T₀(1 + s), P = P₀(1 + s)
 *              general  se calienta y se aprieta a la vez, n queda: T = T₀(1 + s), V = V₀(1 − s/2), P·V/T no cambia
 *              dalton   entra helio con el émbolo trabado y T fija: el helio entra de a una partícula (0,01 mol), hasta
 *                       tantas como de N₂; cada gas empuja por su cuenta y la total es la suma
 *     Devuelve { caso, s, n, V, T, P, n0, V0, T0, P0, gases: [{ gas, n, P }], razon: { P, V, T } }.
 *
 *   escena(valores) → datos de la pieza: lo de estado más { alto (altura del gas en u), particulas, manometro, calor,
 *            termometro, inicio: { alto, angulo, termometro } (el estado de t = 0, para el antes y después),
 *            rastros: [{ gas, puntos }] (huella de la primera molécula de cada gas en los últimos 0,84 s), alt }. Cada partícula: { gas, pos: [x, y, z], giro (rad), escala (0..1), choque (0..1) }.
 *
 * Partículas (modelo, no a escala): una cada 0,01 mol. Se mueven en línea recta y rebotan en las paredes, sin chocar
 * entre sí: en el plano del piso siguen un billar circular (cuerdas iguales, cada rebote gira la cuerda en 2β) y en la
 * altura van y vuelven entre el piso y el émbolo. Su camino es una función cerrada de la distancia recorrida, y la
 * distancia es la integral de la rapidez del motor (∝ √(T/M)) en el tiempo: si la temperatura sube, cada partícula va
 * más rápido; el helio, a la misma T, va √(28/4) ≈ 2,6 veces más rápido que el N₂. Nada se integra cuadro a cuadro: el
 * mismo t da siempre la misma figura. `choque` vale 1 justo en un rebote y baja a 0 lejos de la pared (la pieza aclara
 * la partícula: los choques son la presión).
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const motor = nodo ? () => require('../plantillas/gases/motor.js') : () => root.MotorGas;
  const api = fabrica(motor);
  if (nodo) module.exports = api;
  else root.Gases3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const CASOS = ['boyle', 'charles', 'gay', 'general', 'dalton'];
  const NOMBRES = { boyle: 'Se aprieta', charles: 'Se calienta, émbolo libre', gay: 'Se calienta, émbolo trabado',
    general: 'Se calienta y se aprieta', dalton: 'Entra helio' };
  const PERIODO = 12;                 // s: ida y vuelta del proceso
  const POR_PARTICULA = 0.01;         // mol por partícula
  const RADIO = 0.85;                 // radio interior del cilindro (u de la escena)
  // u de altura por litro. Con el émbolo libre (charles) el gas llega al doble del inicio: ahí cada litro mide la mitad,
  // para que el cilindro sea el mismo y el gas no quede como una capa delgada en los otros casos. Dentro de un caso, la
  // altura es proporcional al volumen (la regla turquesa lo muestra); el número va siempre en el rótulo.
  const KH = { boyle: 0.6, charles: 0.3, gay: 0.6, general: 0.6, dalton: 0.6 };
  const kh = caso => KH[caso];
  const R_AT = 0.1;                   // radio de un átomo dibujado (N y He)
  const RASTRO = { pasos: 14, dt: 0.06 };   // huella de una molécula: dónde estuvo en los últimos 0,84 s
  const HREF = 2;                     // altura de referencia para el vaivén vertical (u)
  const ESCALAS = [1, 2, 3, 5, 10, 20, 30, 50];   // fondo de escala del manómetro, atm
  const TMAX = 1000;                  // K: tope del termómetro
  const CRECE = 0.4;                  // s: lo que tarda en aparecer (o irse) una partícula de helio
  const BORDE = 0.12;                 // u: a esta distancia de una pared (o menos) la partícula se aclara

  const fase = t => (1 - Math.cos(2 * Math.PI * t / PERIODO)) / 2;
  // Instante (en la ida) en que la fase llega a s.
  const tDeFase = s => PERIODO / (2 * Math.PI) * Math.acos(Math.max(-1, Math.min(1, 1 - 2 * s)));
  const num = (x, que) => { const v = Number(x); if (!Number.isFinite(v)) throw new Error(`${que} inválido: ${x}`); return v; };
  const ent = x => Math.round(x / POR_PARTICULA + 1e-9);        // partículas de una cantidad en mol
  const presion = (n, V, T) => motor().estado({ n, V, T }).P;

  function estado(v) {
    const caso = v.caso === undefined ? 'boyle' : v.caso;
    if (!CASOS.includes(caso)) throw new Error(`caso desconocido: ${caso}`);
    const n0 = num(v.n, 'n'), V0 = num(v.V, 'V'), T0 = num(v.T, 'T'), t = num(v.t || 0, 't');
    const s = fase(t), P0 = presion(n0, V0, T0);
    let n = n0, V = V0, T = T0, nHe = 0;
    if (caso === 'boyle') V = V0 * (1 - s / 2);
    if (caso === 'charles') { T = T0 * (1 + s); V = V0 * (1 + s); }
    if (caso === 'gay') T = T0 * (1 + s);
    if (caso === 'general') { T = T0 * (1 + s); V = V0 * (1 - s / 2); }
    if (caso === 'dalton') { nHe = Math.floor(s * ent(n0) + 1e-9) * POR_PARTICULA; n = n0 + nHe; }
    const gases = [{ gas: 'N2', n: n0, P: presion(n0, V, T) }];
    if (caso === 'dalton') gases.push({ gas: 'He', n: nHe, P: nHe > 0 ? presion(nHe, V, T) : 0 });
    const P = gases.reduce((a, g) => a + g.P, 0);
    return { caso, t, s, n, V, T, P, n0, V0, T0, P0, gases, razon: { P: P / P0, V: V / V0, T: T / T0 } };
  }

  // Lo más alto que llega la presión en el proceso (s = 1), para el fondo de escala del manómetro.
  const presionMaxima = v => estado(Object.assign({}, v, { t: PERIODO / 2 })).P;
  const escalaManometro = p => ESCALAS.find(e => e >= p * 1.05) || ESCALAS[ESCALAS.length - 1];

  // Azar con semilla para el arranque de cada partícula (siempre el mismo para el mismo índice).
  function azar(sem) { let s = (sem * 2654435761 + 977) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; }; }
  const semillas = {};
  function semilla(gas, k) {
    const c = gas + k;
    if (semillas[c]) return semillas[c];
    const r = azar(k * 7 + (gas === 'He' ? 5003 : 11));
    // Rapidez propia con forma de Maxwell (Rayleigh en 2D, media ≈ 1, como el motor) y dirección: cuánto va de lado y
    // cuánto de arriba abajo.
    const f = Math.sqrt(-2 * Math.log(1 - r() * 0.98)) / 1.2533;
    const el = (r() - 0.5) * Math.PI * 0.9;
    return (semillas[c] = { f, lado: Math.cos(el), alto: Math.sin(el), b: 0.05 + 0.8 * r(), sentido: r() < 0.5 ? -1 : 1,
      a0: r() * 2 * Math.PI, l0: r(), y0: r() * 2, g0: r() * 2 * Math.PI, gv: 0.8 + r() * 1.2 });
  }

  // Rapidez en la escena (u/s): la del motor está en anchos de caja por segundo; aquí el ancho es el diámetro.
  const rapidez = (T, gas) => motor().rapidez(T, gas) * 2 * RADIO;
  // Distancia que recorre una partícula de rapidez propia 1 hasta el instante t: ∫ rapidez(T(τ)) dτ (Simpson, 64 tramos).
  function recorrido(e, gas) {
    const T = tau => (e.caso === 'charles' || e.caso === 'gay' || e.caso === 'general') ? e.T0 * (1 + fase(tau)) : e.T0;
    if (!(e.t > 0)) return 0;
    if (T(0) === T(e.t / 2) && T(0) === T(e.t)) return rapidez(e.T0, gas) * e.t;
    const N = 64, h = e.t / N;
    let suma = rapidez(T(0), gas) + rapidez(T(e.t), gas);
    for (let i = 1; i < N; i++) suma += (i % 2 ? 4 : 2) * rapidez(T(i * h), gas);
    return suma * h / 3;
  }
  // Ida y vuelta entre 0 y 1 (rebote en las dos puntas).
  const vaiven = u => { const x = ((u % 2) + 2) % 2; return x <= 1 ? x : 2 - x; };
  // Billar circular de radio r: cuerdas a distancia b·r del centro (b = cos β), de largo 2r·sen β; cada rebote gira 2β.
  function billar(L, sd, r) {
    const beta = Math.acos(sd.b), c = 2 * r * Math.sin(beta), d = sd.sentido * 2 * beta;
    const u = L / c + sd.l0, k = Math.floor(u), fr = u - k;
    const A = sd.a0 + k * d, B = A + d;
    return { x: r * ((1 - fr) * Math.cos(A) + fr * Math.cos(B)), z: r * ((1 - fr) * Math.sin(A) + fr * Math.sin(B)), fr, c };
  }
  const cerca = (fr, largo) => { const m = Math.min(fr, 1 - fr) * largo; return Math.max(0, 1 - m / BORDE); };

  function escena(v) {
    const e = estado(v), d = ubicar(e);
    // Antes y después: dónde estaba el émbolo, la aguja y el termómetro al empezar (t = 0), para comparar a la vista.
    const e0 = estado(Object.assign({}, v, { t: 0 }));
    // Huella de la primera molécula de cada gas: sus posiciones en los instantes anteriores (más larga si va más rápido).
    const rastros = [];
    for (const gas of e.caso === 'dalton' ? ['N2', 'He'] : ['N2']) {
      const puntos = [];
      if (gas === 'He' && !(e.gases[1].n > 0)) continue;
      for (let i = RASTRO.pasos; i >= 0; i--) {
        const ti = Math.max(0, e.t - i * RASTRO.dt);
        if (gas === 'He' && estado(Object.assign({}, v, { t: ti })).gases[1].n < POR_PARTICULA) continue;
        const p = ubicar(estado(Object.assign({}, v, { t: ti })), gas, 1).particulas;
        if (p.length) puntos.push(p[0].pos);
      }
      rastros.push({ gas, puntos });
    }
    const pmax = presionMaxima(v), fondo = escalaManometro(pmax);
    const ang = P => -135 + 270 * Math.min(1, P / fondo);
    const manometro = { fondo, fraccion: Math.min(1, e.P / fondo), angulo: ang(e.P) };
    const calor = e.caso === 'dalton' ? 0 : Math.max(0, Math.min(1, (e.T - 150) / (TMAX - 150)));
    const termometro = Math.max(0, Math.min(1, e.T / TMAX));
    const inicio = { alto: e0.V * kh(e.caso), angulo: ang(e0.P), termometro: Math.max(0, Math.min(1, e0.T / TMAX)) };
    return Object.assign({}, e, { alto: d.alto, radio: RADIO, radioAtomo: R_AT, particulas: d.particulas, manometro, calor, termometro, inicio, rastros, alt: alt(e, fondo) });
  }

  // Las moléculas del instante del estado e (todas, o solo las primeras `cuantas` de un gas).
  function ubicar(e, soloGas, cuantas) {
    const alto = e.V * kh(e.caso), ri = RADIO - R_AT * 1.9, hy = Math.max(0.01, alto - 2 * R_AT * 1.9);
    const particulas = [];
    const poner = (gas, k, D, escala) => {
      const sd = semilla(gas, k), L = sd.f * D;
      const b = billar(L * sd.lado, sd, ri);
      const uy = sd.y0 + L * sd.alto / HREF, y = R_AT * 1.9 + hy * vaiven(uy);
      const fy = ((uy % 1) + 1) % 1;
      const choque = Math.max(cerca(b.fr, b.c), cerca(fy, hy));
      particulas.push({ gas, pos: [b.x, y, b.z], giro: sd.g0 + L * sd.gv, escala, choque: Math.round(choque * 1000) / 1000 });
    };
    const tope = (gas, N) => (soloGas === undefined ? N : soloGas === gas ? Math.min(N, cuantas) : 0);
    const DN = recorrido(e, 'N2');
    for (let k = 0; k < tope('N2', ent(e.n0)); k++) poner('N2', k, DN, 1);
    if (e.caso === 'dalton') {
      const DH = recorrido(e, 'He'), N = ent(e.n0), visibles = ent(e.gases[1].n);
      for (let k = 0; k < tope('He', visibles); k++) {
        // Aparece cuando la fase pasa (k + 1)/N y se va al cruzarla de vuelta: crece y se encoge en CRECE s.
        const on = tDeFase((k + 1) / N - 1e-9), off = PERIODO - on;
        const esc = Math.max(0, Math.min(1, Math.min(e.t - on, off - e.t) / CRECE));
        poner('He', k, DH, Math.round(Math.max(0.15, esc) * 1000) / 1000);
      }
    }
    return { alto, particulas };
  }

  const f = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace('.', ',');
  function alt(e, fondo) {
    const base = `Cilindro de vidrio con émbolo y ${ent(e.n0)} moléculas de N₂ que rebotan en las paredes (cada una, 0,01 mol; tamaño no real)`;
    const gas = e.caso === 'dalton'
      ? `; ${ent(e.gases[1].n)} átomos de helio, más rápidos. Presión del N₂ ${f(e.gases[0].P)} atm, del helio ${f(e.gases[1].P)} atm, total ${f(e.P)} atm`
      : `. ${f(e.V, 1)} L a ${f(e.T, 0)} K; presión ${f(e.P)} atm`;
    return `${base}${gas}. El manómetro va de 0 a ${fondo} atm.`;
  }

  return { CASOS, NOMBRES, PERIODO, POR_PARTICULA, RADIO, KH, kh, R_AT, RASTRO, TMAX, fase, tDeFase, estado, escena, presionMaxima,
    escalaManometro, rapidez, recorrido, billar, vaiven, semilla };
});

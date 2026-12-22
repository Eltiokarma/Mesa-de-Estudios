/*
 * Escenas 3D de MRUV y caída libre (Mesa 7, 22 dic 2026; docs/3d.md): ubican lo que dibuja la pieza «fis-mruv-3d» y lo
 * que miden la lectura y los retos de la mesa «Fotos de un movimiento». La física sale de plantillas/mruv/motor.js
 * (regla 1): movil() da x(t) y v(t). Sin DOM: window.Mruv3D en el navegador (con MotorMRUV ya cargado) o require en Node.
 *
 *   escena({ caso, op, dt, t }) → { datos, h, v, a, tFin, dist, quieto, ... }
 *     caso  'balcon' maceta que cae de un balcón · 'pelota' lanzada hacia arriba en un patio · 'pozo' piedra en un pozo de
 *           12 m · 'luna' martillo que se suelta en la Luna (g = 1,6 m/s²) · 'auto' auto que frena con 5 m/s² (la pelota y
 *           el auto no dibujan su aceleración: la preguntan dos Predice de la unidad)
 *     op    'a' | 'b' | 'c': la altura (balcón, Luna) o la rapidez de salida (pelota, pozo, auto) de OPCIONES
 *     dt    cada cuánto se toma una foto (s); t, el tiempo desde que empieza (s)
 *
 * El movimiento ocurre en z = 0. Cada foto se aparta hacia el que mira (z) según su instante: de frente, las fotos caen
 * sobre la trayectoria; de costado, dibujan la gráfica posición–tiempo. Todo sale en unidades de la escena (metros · K).
 * v se mide K_V unidades por m/s y a, K_A unidades por m/s², iguales en los cinco casos.
 */
(function (root, fabrica) {
  const nodo = typeof module === 'object' && module.exports;
  const api = fabrica(nodo ? () => require('../plantillas/mruv/motor.js') : () => root.MotorMRUV);
  if (nodo) module.exports = api; else root.Mruv3D = api;
})(typeof self !== 'undefined' ? self : this, function (motor) {
  'use strict';
  const G = 10, G_LUNA = 1.6, POZO = 12, FRENO = 5, EPS = 1e-9;
  const CASOS = ['balcon', 'pelota', 'pozo', 'luna', 'auto'];
  const OPCIONES = {
    balcon: { a: 3.2, b: 5, c: 7.2 }, luna: { a: 0.8, b: 1.8, c: 3.2 },          // altura (m)
    pelota: { a: 4, b: 6, c: 8 }, pozo: { a: 0, b: 4, c: 7 }, auto: { a: 8, b: 10, c: 12 },   // rapidez de salida (m/s)
  };
  const K = { balcon: 0.29, pelota: 0.5, pozo: 0.185, luna: 0.62, auto: 0.19 };   // unidades por metro
  const CENTRO = { balcon: [0, 4], pelota: [0, 1.2], pozo: [0, -5.4], luna: [0, 1.7], auto: [6.6, 1.2] };
  const VISTA = { balcon: { giro: -34, inclinacion: 12 }, pelota: { giro: -34, inclinacion: 12 }, pozo: { giro: -36, inclinacion: 14 }, luna: { giro: -34, inclinacion: 12 }, auto: { giro: -24, inclinacion: 34 } };
  const DIST = { balcon: 5.4, pelota: 5.2, pozo: 7.7, luna: 5, auto: 6.3 };   // el pozo, más lejos: sus fotos bajan hacia el que mira y la última salía del marco
  const K_V = 0.045, K_A = 0.07, Z0 = 0.4, K_T = 0.5;                             // el riel del tiempo: unidades por segundo
  const f = (x, d = 2) => { const r = Math.round(x * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ','); };

  // Cada caso como un móvil del motor. `s` es lo que se mide: hacia abajo si cae, hacia arriba en la pelota y hacia
  // adelante en el auto; `dir` lo lleva a la escena desde `origen` (m).
  function caso_(caso, op) {
    const val = OPCIONES[caso][op], M = motor();
    if (caso === 'pelota') {
      const L = M.lanzamientoVertical({ v0: val, y0: 0, g: G });
      return { m: M.movil(L.movil), tFin: L.tSuelo, dir: [0, 1], origen: [0, 0], largo: L.H, a: -G, v0: val };
    }
    if (caso === 'auto') {
      const m = M.movil({ x0: 0, v0: val, a: -FRENO, frena: true });
      return { m, tFin: m.tParada, dir: [1, 0], origen: [0, 0], largo: m.x(m.tParada), a: -FRENO, v0: val };
    }
    const g = caso === 'luna' ? G_LUNA : G, h = caso === 'pozo' ? POZO : val, v0 = caso === 'pozo' ? val : 0;
    // Lanzar hacia abajo es un lanzamiento vertical con v₀ negativa.
    const L = M.lanzamientoVertical({ v0: -v0, y0: h, g });
    return { m: M.movil({ x0: 0, v0, a: g }), tFin: L.tSuelo, dir: [0, -1], origen: [0, caso === 'pozo' ? 0 : h], largo: h, a: g, v0 };
  }
  const NOMBRE = { balcon: 'Una maceta que cae de un balcón', pelota: 'Una pelota lanzada hacia arriba en un patio', pozo: 'Una piedra que baja por un pozo de 12 m', luna: 'Un martillo que se suelta en la Luna', auto: 'Un auto que frena en una pista' };

  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'balcon', op = OPCIONES[caso][val.op] === undefined ? 'b' : val.op;
    const dt = Math.max(0.2, Number(val.dt) || 0.2), t = Math.max(0, Number(val.t) || 0);
    const c = caso_(caso, op), k = K[caso], [cx, cy] = CENTRO[caso];
    // El reloj corre con más decimales de los que se leen: el instante se redondea al centésimo, así el recorrido y la
    // velocidad son los de la t que se muestra.
    const quieto = t >= c.tFin - EPS, te = quieto ? c.tFin : Math.min(c.tFin, Math.round(t * 100) / 100), s = c.m.x(te);
    const v = caso === 'auto' && quieto ? 0 : c.m.v(te), a = caso === 'auto' && quieto ? 0 : c.a;
    const U = (q, z = 0) => [(c.origen[0] + c.dir[0] * q - cx) * k, (c.origen[1] + c.dir[1] * q - cy) * k, z];
    const suma = (p, x, y) => [p[0] + x, p[1] + y, p[2]], en = U(s);
    const flecha = (id, de, val_, kk, color, rotulo) => ({ id, de, a: suma(de, c.dir[0] * val_ * kk, c.dir[1] * val_ * kk), color, rotulo, oculta: Math.abs(val_) < 1e-6 });
    const horizontal = caso === 'auto';
    const flechas = [flecha('v', horizontal ? suma(en, 0.42, 0.1) : suma(en, 0.24, 0), v, K_V, 'c-o', `v = ${f(v, 1)} m/s`)];
    // En la pelota no se dibuja a: cuánto vale en la cima es lo que pregunta la Predice de «Lanzamiento vertical» (regla 3).
    // En el auto tampoco: el signo de la aceleración de un móvil que frena lo pregunta la Predice de «Aceleración».
    if (caso !== 'pelota' && caso !== 'auto') flechas.push(flecha('a', horizontal ? suma(en, 0, 0.42) : suma(en, -0.24, 0), a, K_A, 'c-h', `a = ${f(a, 1)} m/s²`));
    const n = Math.floor(c.tFin / dt + 1e-6), fotos = [];
    for (let i = 0; i <= n; i++) {
      const ti = i * dt, z = Z0 + ti * K_T, p = U(c.m.x(ti), z), vi = c.m.v(ti);
      fotos.push({ t: ti, s: c.m.x(ti), v: vi, en: p, punta: suma(p, c.dir[0] * vi * K_V, c.dir[1] * vi * K_V), vista: ti <= t + 1e-6 });
    }
    // La vara violeta mide el recorrido total (altura, profundidad o distancia de frenado); el riel turquesa, el tiempo.
    const lado = horizontal ? [0, 0, -0.42] : [caso === 'pozo' ? -0.62 : -0.55, 0, 0], v0 = U(0), v1 = U(c.largo);
    const mas = (p, q) => p.map((x, i) => x + q[i]);
    const letra = caso === 'pelota' ? 'H' : horizontal ? 'd' : 'h';
    const abajo = horizontal ? U(0) : caso === 'pelota' ? U(0) : U(c.largo), rx = horizontal ? -0.45 : 0.42;
    const datos = {
      escena: 'mruv', caso, op, dt, k, centro: [cx, cy], vista: VISTA[caso], distancia: DIST[caso], alto: c.origen[1], en, flechas, fotos, quieto, horizontal,
      vara: { de: mas(v0, lado), a: mas(v1, lado), rotulo: `${letra} = ${f(c.largo)} m` },
      // El riel lleva una marca por foto: es el eje del tiempo de la gráfica que se ve de costado.
      riel: { de: [abajo[0] + rx, abajo[1], Z0], a: [abajo[0] + rx, abajo[1], Z0 + c.tFin * K_T], ahora: [abajo[0] + rx, abajo[1], Z0 + te * K_T], rotulo: `t = ${f(te, 2)} s`,
        marcas: fotos.map(q => [abajo[0] + rx, abajo[1], q.en[2]]) },
      alt: `${NOMBRE[caso]}, con una foto cada ${f(dt, 1)} s. A los ${f(te)} s `
        + (caso === 'pelota' ? `está a ${f(s)} m de la mano y su velocidad es ${f(v, 1)} m/s.` : horizontal ? `avanzó ${f(s)} m y va a ${f(v, 1)} m/s.` : `bajó ${f(s)} m y va a ${f(v, 1)} m/s.`),
    };
    return { datos, caso, op, t: te, s, v, a, v0: c.v0, tFin: c.tFin, largo: c.largo, quieto, fotos };
  }
  return { escena, CASOS, OPCIONES, G, G_LUNA, POZO, FRENO, K_V, K_A, K_T, Z0, K, f };
});

/*
 * Motor de la mesa «El camino que se despliega» (Mesa 7, 22 dic 2026; pieza rm-despliegue-3d). Sin DOM.
 * Tres casos de máximos y mínimos en el espacio, todos con x (lo que se elige) y u (0 armado, 1 desplegado):
 *   cuarto: la araña está en el piso a 2,25 m de la pared; la mosca, en la pared a 3,75 m de alto; a lo largo, 8 m.
 *           x = a cuántos metros del pie de la araña cruza del piso a la pared.
 *   lata:   etiqueta de 24 cm de vuelta; la miel está media vuelta más allá y 9 cm más arriba que la hormiga.
 *           x = altura (cm) a la que el camino cruza el cuarto de vuelta.
 *   caja:   cartón de 18 × 18 cm; se corta un cuadrado de lado x en cada esquina y se doblan los lados.
 * Desplegar no estira nada: las longitudes sobre la superficie son las mismas para todo u (lo comprueba la prueba).
 */
(function (root, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica(); else root.Caminos3d = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['cuarto', 'lata', 'caja'], h = Math.hypot;
  const CUARTO = { a: 2.25, b: 3.75, d: 8, alto: 4.4, fondo: 4 }, LATA = { vuelta: 24, sube: 9, alto: 11 }, CAJA = { lado: 18 };
  const f = (x, n) => String(Number(x.toFixed(n === undefined ? 2 : n))).replace('.', ',');
  const largoCuarto = x => h(x, CUARTO.a) + h(CUARTO.d - x, CUARTO.b);
  const largoLata = x => h(LATA.vuelta / 4, x) + h(LATA.vuelta / 4, LATA.sube - x);
  const volumen = x => x * (CAJA.lado - 2 * x) * (CAJA.lado - 2 * x);
  const valor = (caso, x) => (caso === 'caja' ? volumen(x) : caso === 'lata' ? largoLata(x) : largoCuarto(x));
  const XS = Array.from({ length: 16 }, (_, i) => 0.5 + i * 0.5);
  const OPTIMO = {};
  for (const c of CASOS) OPTIMO[c] = XS.reduce((m, x) => ((c === 'caja' ? valor(c, x) > valor(c, m) : valor(c, x) < valor(c, m)) ? x : m), XS[0]);

  // --- Superficies: (s, t) medidos sobre la superficie → punto del espacio y su normal ---
  function enCuarto(s, t, u) { // t < 0: piso (metros delante de la pared); t > 0: altura en la pared
    if (t <= 0) return { p: [s, 0, -t], n: [0, 1, 0] };
    const g = u * Math.PI / 2;
    return { p: [s, t * Math.cos(g), -t * Math.sin(g)], n: [0, Math.sin(g), Math.cos(g)] };
  }
  const RL = LATA.vuelta / (2 * Math.PI);
  function enLata(s, t, u) { // s: arco desde el frente; la etiqueta se abre alrededor de su línea del frente
    const k = (1 - u) / RL;
    if (k < 1e-6) return { p: [s, t, RL], n: [0, 0, 1] };
    return { p: [Math.sin(s * k) / k, t, RL + (Math.cos(s * k) - 1) / k], n: [Math.sin(s * k), 0, Math.cos(s * k)] };
  }
  const malla = (fn, s0, s1, t0, t1, ns, nt, sep) => Array.from({ length: nt + 1 }, (_, j) => Array.from({ length: ns + 1 }, (_, i) => {
    const q = fn(s0 + (s1 - s0) * i / ns, t0 + (t1 - t0) * j / nt); return q.p.map((v, e) => v + (sep || 0) * q.n[e]);
  }));
  // Camino recto por tramos sobre la superficie, levantado un poco para que se vea.
  const camino = (fn, puntos, n, sep) => puntos.slice(1).flatMap((b, i) => Array.from({ length: n + 1 }, (_, j) => {
    const a = puntos[i], w = j / n, q = fn(a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w); return q.p.map((v, e) => v + sep * q.n[e]);
  }));
  const bicho = (tipo, q, tam) => ({ tipo, en: q.p, normal: q.n, tam });

  function cuarto(x, u) {
    const fn = (s, t) => enCuarto(s, t, u), { a, b, d, alto, fondo } = CUARTO, L = largoCuarto(x), cruce = fn(x, 0).p;
    return {
      valor: L, vista: { giro: -24, inclinacion: 30 }, distancia: 8.6, escala: 0.42, centro: [4, 0.9, -0.3],
      superficies: [
        { id: 'piso', mat: 'parquet', puntos: malla(fn, -1, 9, -fondo, 0, 1, 1) },
        { id: 'pared', mat: 'pared', puntos: malla(fn, -1, 9, 0.001, alto, 1, 1) },
        { id: 'zocalo', mat: 'zocalo', puntos: malla(fn, -1, 9, 0.02, 0.22, 1, 1, 0.02) },
        { id: 'marco', mat: 'zocalo', puntos: malla(fn, 0.1, 2.5, 1.5, 3.7, 1, 1, 0.02) },
        { id: 'vidrio', mat: 'cielo', puntos: malla(fn, 0.25, 2.35, 1.65, 3.55, 1, 1, 0.04) },
        { id: 'cruzV', mat: 'zocalo', puntos: malla(fn, 1.25, 1.35, 1.65, 3.55, 1, 1, 0.06) },
        { id: 'alfombra', mat: 'alfombra', puntos: malla(fn, 2.8, 6.6, -3.5, -1.2, 1, 1, 0.02) },
      ],
      cajas: [[7.6, 0.9, 3.0, 1.5, 0.1, 1.1], [7, 0.42, 2.6, 0.1, 0.85, 0.1], [8.2, 0.42, 2.6, 0.1, 0.85, 0.1], [7, 0.42, 3.4, 0.1, 0.85, 0.1], [8.2, 0.42, 3.4, 0.1, 0.85, 0.1]].map(c => ({ en: c.slice(0, 3), tam: c.slice(3), mat: 'madera' })),
      cilindros: [{ en: [7.6, 1.15, 3], r: 0.18, alto: 0.4, mat: 'florero' }],
      lineas: [{ id: 'camino', color: 'c-f', grosor: 0.07, puntos: camino(fn, [[0, -a], [x, 0], [d, b]], 4, 0.07) },
        { id: 'x', color: 'c-i', grosor: 0.06, puntos: camino(fn, [[0, 0], [x, 0]], 2, 0.06) }],
      bichos: [bicho('arana', fn(0, -a), 0.34), bicho('mosca', fn(d, b), 0.3)],
      rotulos: [{ texto: 'araña', en: [0, 0.75, a] }, { texto: 'mosca', en: fn(d, b + 0.65).p }, { texto: `x = ${f(x)} m`, color: 'c-i', en: [cruce[0], 0.35, 0.95] }],
      alt: `Un cuarto: la araña camina por el piso, cruza a la pared a ${f(x)} m y llega a la mosca. Camino de ${f(L)} m.`,
    };
  }
  function lata(x, u) {
    const fn = (s, t) => enLata(s, t, u), q = LATA.vuelta / 4, L = largoLata(x);
    return {
      valor: L, vista: { giro: -16, inclinacion: 16 }, distancia: 8.6, escala: 0.17, centro: [0, 5.2, 0],
      superficies: [{ id: 'etiqueta', mat: 'etiqueta', puntos: malla(fn, -12, 12, 0.3, 10.7, 48, 1, 0.05) },
        { id: 'franja1', mat: 'franja', puntos: malla(fn, -12, 12, 0.3, 0.9, 48, 1, 0.1) }, { id: 'franja2', mat: 'franja', puntos: malla(fn, -12, 12, 10.1, 10.7, 48, 1, 0.1) }],
      cajas: [{ en: [0, -0.5, 0], tam: [27, 1, 16], mat: 'madera' }],
      cilindros: [{ en: [0, 5.5, 0], r: RL - 0.08, alto: 11, mat: 'acero' }, { en: [0, 11.05, 0], r: RL + 0.1, alto: 0.3, mat: 'aceroOsc' }, { en: [9.5, 1.8, -5], r: 1.9, alto: 3.6, mat: 'florero' }],
      lineas: [{ id: 'camino', color: 'c-f', grosor: 0.2, puntos: camino(fn, [[-q, 0.5], [0, 0.5 + x], [q, 0.5 + LATA.sube]], 12, 0.25) },
        { id: 'x', color: 'c-i', grosor: 0.16, puntos: camino(fn, [[0, 0.5], [0, 0.5 + x]], 2, 0.22) }],
      bichos: [bicho('hormiga', fn(-q, 0.5), 0.9), bicho('miel', fn(q, 0.5 + LATA.sube), 1.1)],
      rotulos: [{ texto: 'hormiga', en: fn(-q, 0).p.map((v, e) => v + [-3.4, 1.9, 1][e]) }, { texto: 'miel', en: fn(q + 0.6, 11.7).p }, { texto: `x = ${f(x)} cm`, color: 'c-i', en: [3, 1.9, RL + 1.2] }],
      alt: `Una lata con etiqueta: la hormiga da media vuelta y sube 9 cm hasta la miel, cruzando el frente a ${f(x)} cm. Camino de ${f(L)} cm.`,
    };
  }
  function caja(x, u) {
    const m = CAJA.lado / 2, b = m - x, g = (1 - u) * Math.PI / 2, c = Math.cos(g), s = Math.sin(g), V = volumen(x);
    // Una pestaña: de la base al borde, girada g; dir es hacia afuera y lado, a lo largo.
    const pest = (dx, dz) => [0, 1].map(j => [-1, 1].map(i => { const r = b + j * x * c; return [dx * r + dz * i * b, 0.1 + j * x * s, dz * r - dx * i * b]; }));
    const esquina = (sx, sz) => [0, 1].map(j => [0, 1].map(i => [sx * (b + i * x + 0.6), 0.06, sz * (b + j * x + 0.6)]));
    const borde = [[1, 1], [-1, 1], [-1, -1], [1, -1], [1, 1]].map(([i, k]) => [i * b, 0.1 + x, k * b]);
    return {
      valor: V, vista: { giro: -30, inclinacion: 38 }, distancia: 8.6, escala: 0.17, centro: [0, 1.5, 0],
      superficies: [{ id: 'base', mat: 'carton', puntos: [[[-b, 0.1, -b], [b, 0.1, -b]], [[-b, 0.1, b], [b, 0.1, b]]] },
        ...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, k]) => ({ id: `lado${i}${k}`, mat: 'cartonLado', puntos: pest(i, k) })),
        ...[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([i, k]) => ({ id: `corte${i}${k}`, mat: 'recorte', puntos: esquina(i, k) }))],
      cajas: [{ en: [0, -0.5, 0], tam: [25, 1, 23], mat: 'madera' }, { en: [0, 0.12, 10.7], tam: [18, 0.24, 1.1], mat: 'florero' }],
      cilindros: [],
      lineas: [{ id: 'camino', color: 'c-f', grosor: 0.16, puntos: borde, oculta: u > 0.05 },
        { id: 'x', color: 'c-i', grosor: 0.2, puntos: [[b, 0.2, b], [b + x * c, 0.2 + x * s, b]] }],
      bichos: [],
      rotulos: [{ texto: `x = ${f(x)} cm`, color: 'c-i', en: [b + x * c / 2 + 1, 0.4 + x * s / 2, b + 2] }, { texto: `V = ${f(V)} cm³`, color: 'c-f', en: [0, 0.1 + x + 3, 0], oculto: u > 0.05 }],
      alt: `Un cartón de 18 cm por 18 cm con cuadrados de ${f(x)} cm cortados en las esquinas: la caja mide ${f(18 - 2 * x)} por ${f(18 - 2 * x)} por ${f(x)} cm y su volumen es ${f(V)} cm³.`,
    };
  }
  function escena(val) {
    const caso = CASOS.includes(val.caso) ? val.caso : 'cuarto', x = Math.min(8, Math.max(0.5, Number(val.x) || 0.5)), u = Math.min(1, Math.max(0, Number(val.u) || 0));
    const r = { cuarto, lata, caja }[caso](x, u);
    return { caso, x, u, valor: r.valor, esOptimo: Math.abs(x - OPTIMO[caso]) < 1e-9, datos: Object.assign({ escena: caso, caso }, r) };
  }
  return { escena, valor, OPTIMO, CASOS, CUARTO, LATA, CAJA };
});

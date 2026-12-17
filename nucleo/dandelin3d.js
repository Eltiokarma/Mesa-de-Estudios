/*
 * Las esferas de Dandelin (Mesa 5, 17 dic 2026; docs/3d.md): el cálculo de la mesa 3D «Las esferas del cono» de
 * trigonometria.conicas. Un cono doble con el vértice en el origen y el eje vertical (y), con la generatriz a G grados
 * de la horizontal (radio |y| / tan G a la altura y), y un plano y = tan(φ)·x − d que corta la hoja de abajo. Dentro
 * del cono caben una o dos esferas que tocan el cono en una circunferencia y el plano en un punto: ese punto es un foco
 * de la cónica, y el plano de la circunferencia de contacto corta al plano del corte en la directriz. Con eso se ve por
 * qué la suma (elipse) o la diferencia (hipérbola) de distancias a los focos no cambia: desde P, los dos tramos de
 * tangente a una esfera miden lo mismo (PF₁ = PA₁ por el plano, PA₁ por la generatriz).
 *
 * Sin DOM: funciona en el navegador (window.Dandelin3D) y en Node. La pieza trig-dandelin-3d solo dibuja lo que da aquí,
 * y la mesa usa los mismos números en la lectura y en los retos (regla 1). Coordenadas de three.js: y hacia arriba.
 *
 *   CASOS                        los cinco cortes de la mesa: { id, texto, fi } (φ en grados); G, la generatriz
 *   escena({ caso, d, t })       d: cuánto baja el plano bajo el vértice (0,6 a 1,2); t: dónde va P en la curva (0 a 1)
 *     → { caso, tipo, nombre, fi, g, d, e, A,                    A = tan²G·cos²φ − sen²φ (su signo da el tipo)
 *         param: { a, b, c, p, r, u0, uv },                      semiejes, distancia focal, p de la parábola, centro y
 *                                                                vértice sobre el eje u del plano
 *         plano: { origen, U, V, esquinas },                     marco del plano: punto(u, v) = origen + u·U + v·V
 *         esferas: [{ centro, r, contacto: { y, radio }, foco }], F₁ (la chica, entre el vértice y el plano) y F₂
 *         focos, directrices: [{ u, de, a }],                    la directriz de cada esfera (si el plano se inclina)
 *         curva: [[p…]…],                                         trozos de la curva (ramas), recortados al cono dibujado
 *         P, A: [A₁, A₂?], D,                                    P, sus puntos de contacto por la generatriz y su pie
 *                                                                en la directriz (parábola)
 *         medidas: { PF1, PF2?, PD?, PA1, PA2?, suma?, dif? },
 *         barras: { izq: [{ alto, color }], der: [{ alto, color }] },  dos columnas que siempre igualan
 *         ecuacion, alto: { arriba, abajo }, encuadre }           la ecuación en el plano; alto del cono dibujado;
 *                                                                encuadre(caso): la caja que centra la pieza
 *   punto(esc, u, v)             punto del plano de esa escena
 *   enPlano(esc, p) → { u, v }   coordenadas de un punto del plano
 *   dentro(esc, p) → true/false  si el punto está dentro del cono (la mancha de luz sobre el plano)
 *   margen(esc, p)               cuánto adentro del cono está (radio a su altura − distancia al eje; < 0 afuera)
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Dandelin3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const GR = Math.PI / 180, T = 1e-9;
  const G = 65;                                   // generatriz con la horizontal: un cono angosto, como el haz de una lámpara
  // Alto de la hoja de arriba: la hipérbola corta las dos hojas y necesita más; en los demás casos basta que se vea doble.
  const arribaDe = fi => (fi > G ? 1.6 : 0.9);
  const D = { min: 0.6, max: 1.2 };
  const CASOS = [
    { id: 'circunferencia', texto: 'Circunferencia', fi: 0 },
    { id: 'elipse', texto: 'Elipse', fi: 30 },
    { id: 'alargada', texto: 'Elipse alargada', fi: 45 },
    { id: 'parabola', texto: 'Parábola', fi: 65 },
    { id: 'hiperbola', texto: 'Hipérbola', fi: 80 },
  ];
  const NOMBRE = { circunferencia: 'circunferencia', elipse: 'elipse', parabola: 'parábola', hiperbola: 'hipérbola' };
  const f = (x, dec = 2) => {
    const r = Math.round(x * 10 ** dec) / 10 ** dec;
    return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ',');
  };
  const sumar = (p, q, k = 1) => [p[0] + k * q[0], p[1] + k * q[1], p[2] + k * q[2]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

  function casoDe(id) {
    const c = CASOS.find(x => x.id === id);
    if (!c) throw new Error(`caso desconocido: ${id}`);
    return c;
  }
  const marco = (fi, d) => ({ origen: [0, -d, 0], U: [Math.cos(fi * GR), Math.sin(fi * GR), 0], V: [0, 0, 1] });
  const punto = (esc, u, v) => sumar(sumar(esc.plano.origen, esc.plano.U, u), esc.plano.V, v);
  const enPlano = (esc, p) => ({ u: (p[0] - esc.plano.origen[0]) * esc.plano.U[0] + (p[1] - esc.plano.origen[1]) * esc.plano.U[1], v: p[2] });
  // Dentro del cono doble (radio |y| / tan G): x² + z² ≤ y² / tan² G.
  const dentro = (esc, p) => p[0] * p[0] + p[2] * p[2] <= p[1] * p[1] / (Math.tan(esc.g * GR) ** 2) + 1e-12;
  // Cuánto adentro del cono está un punto: el radio del cono a su altura menos su distancia al eje (negativo, afuera).
  const margen = (esc, p) => Math.abs(p[1]) / Math.tan(esc.g * GR) - Math.hypot(p[0], p[2]);

  // Hoja de abajo que hace falta dibujar: que entre la esfera grande (con d máximo, para que el cono del caso no cambie
  // al mover d). En las curvas abiertas, hasta donde se recortan (1,9 bajo el vértice).
  const ABIERTA = 1.9;
  function abajoDe(fi, d) {
    const cg = Math.cos(G * GR), cf = Math.cos(fi * GR);
    if (fi < G - T) { const c2 = -d * cf / (cf - cg), r2 = Math.abs(c2) * cg; return r2 - c2 + 0.1; }
    return ABIERTA;
  }

  function escena(o) {
    o = o || {};
    const caso = casoDe(o.caso), d = Number(o.d), t = Number(o.t === undefined ? 0 : o.t);
    if (!(d >= D.min - T && d <= D.max + T)) throw new Error(`d va de ${D.min} a ${D.max}`);
    if (!(t >= -T && t <= 1 + T)) throw new Error('t va de 0 a 1');
    const fi = caso.fi, g = G, sf = Math.sin(fi * GR), cf = Math.cos(fi * GR), sg = Math.sin(g * GR), cg = Math.cos(g * GR), tg = Math.tan(g * GR);
    const tipo = fi < T ? 'circunferencia' : Math.abs(fi - g) < T ? 'parabola' : fi < g ? 'elipse' : 'hiperbola';
    const A = tipo === 'parabola' ? 0 : tg * tg * cf * cf - sf * sf;
    const esc = { caso: caso.id, tipo, nombre: NOMBRE[tipo], fi, g, d, A, plano: marco(fi, d) };
    const abajo = abajoDe(fi, D.max), arriba = arribaDe(fi);
    esc.alto = { arriba, abajo };

    // Esferas: centro (0; c; 0) en el eje, tangente al cono (distancia |c|·cos G) y al plano (|c + d|·cos φ).
    const cs = [-d * cf / (cg + cf)];
    if (tipo !== 'parabola') cs.push(-d * cf / (cf - cg));            // negativa en la elipse, positiva en la hipérbola
    esc.esferas = cs.map(c => {
      const s = cf * (c + d);                                          // distancia con signo al plano (normal (−sen φ; cos φ; 0))
      return { centro: [0, c, 0], r: Math.abs(c) * cg, contacto: { y: c * sg * sg, radio: Math.abs(c) * sg * cg }, foco: [sf * s, c - cf * s, 0] };
    });
    esc.focos = esc.esferas.map(s => s.foco);

    // Parámetros en el plano (u a lo largo de la pendiente, v = z). Del cono x² + z² = y²/tan² G con x = u cos φ e
    // y = −d + u sen φ sale A·u² + 2d·sen φ·u + tan² G·v² − d² = 0.
    const P = {};
    if (tipo === 'parabola') {
      P.p = d * sf / (2 * tg * tg); P.uv = d / (2 * sf);
    } else {
      P.u0 = -d * sf / A;
      P.a = d * tg * cf / Math.abs(A);
      P.b = d * cf / Math.sqrt(Math.abs(A));
      P.c = tipo === 'circunferencia' ? 0 : Math.sqrt(tipo === 'hiperbola' ? P.a * P.a + P.b * P.b : P.a * P.a - P.b * P.b);
      if (tipo === 'circunferencia') P.r = P.a;
    }
    esc.param = P;
    esc.e = tipo === 'parabola' ? 1 : P.c / P.a;

    // Directrices: el plano de cada circunferencia de contacto (y fijo) corta al plano del corte en u = (y + d)/sen φ.
    const V = 1;
    esc.directrices = tipo === 'circunferencia' ? [] : esc.esferas.map(s => {
      const u = (s.contacto.y + d) / sf;
      return { u, de: punto(esc, u, -V), a: punto(esc, u, V) };
    });

    // La curva: puntos del plano con su parámetro; se recorta al cono dibujado (−abajo ≤ y ≤ arriba).
    const yDe = u => -d + u * sf, vale = u => yDe(u) >= -abajo - T && yDe(u) <= arriba + T;
    const N = 160, curva = [];
    let enUV;                                                          // t → (u, v) del punto P
    if (tipo === 'circunferencia' || tipo === 'elipse') {
      enUV = s => [P.u0 + P.a * Math.cos(2 * Math.PI * s), P.b * Math.sin(2 * Math.PI * s)];
      curva.push(Array.from({ length: N + 1 }, (_, k) => enUV(k / N)));
    } else if (tipo === 'parabola') {
      const umin = (d - abajo) / sf, vmax = Math.sqrt(4 * P.p * (P.uv - umin));
      enUV = s => { const v = (2 * s - 1) * vmax; return [P.uv - v * v / (4 * P.p), v]; };
      curva.push(Array.from({ length: N + 1 }, (_, k) => enUV(k / N)));
    } else {
      // Rama de abajo (u = u0 − a·ch s) hasta y = −abajo; rama de arriba (u0 + a·ch s) hasta y = arriba.
      const sAbajo = Math.acosh((P.u0 - (d - abajo) / sf) / P.a), sArriba = Math.acosh(((arriba + d) / sf - P.u0) / P.a);
      enUV = s => { const w = (2 * s - 1) * sAbajo; return [P.u0 - P.a * Math.cosh(w), P.b * Math.sinh(w)]; };
      curva.push(Array.from({ length: N + 1 }, (_, k) => enUV(k / N)));
      curva.push(Array.from({ length: N + 1 }, (_, k) => { const w = (2 * k / N - 1) * sArriba; return [P.u0 + P.a * Math.cosh(w), P.b * Math.sinh(w)]; }));
    }
    const enUVs = curva.map(tr => tr.filter(([u]) => vale(u)));
    esc.curva = enUVs.map(tr => tr.map(([u, v]) => punto(esc, u, v)));
    // La pizarra: lo justo alrededor de la curva (y de la directriz de la parábola), con un margen.
    const us = enUVs.flat().map(x => x[0]).concat(tipo === 'parabola' ? [P.uv + P.p] : []), vs = enUVs.flat().map(x => Math.abs(x[1]));
    const ancho = Math.max(...us) - Math.min(...us), m = 0.18 * Math.max(ancho, 2 * Math.max(...vs)) + 0.12;
    const uMin = Math.min(...us) - m, uMax = Math.max(...us) + m, vMax = Math.max(...vs) + m;

    // P, sus contactos por la generatriz (la recta del vértice por P) y las distancias.
    const [uP, vP] = enUV(t);
    const Pp = punto(esc, uP, vP);
    esc.P = Pp;
    esc.A = esc.esferas.map(s => Pp.map(x => x * s.contacto.y / Pp[1]));
    const M = { PF1: dist(Pp, esc.focos[0]), PA1: dist(Pp, esc.A[0]) };
    if (esc.focos[1]) { M.PF2 = dist(Pp, esc.focos[1]); M.PA2 = dist(Pp, esc.A[1]); }
    if (tipo === 'parabola') { M.PD = Math.abs(uP - esc.directrices[0].u); esc.D = punto(esc, esc.directrices[0].u, vP); }
    if (tipo === 'elipse' || tipo === 'circunferencia') M.suma = M.PF1 + M.PF2;
    if (tipo === 'hiperbola') M.dif = M.PF2 - M.PF1;
    esc.medidas = M;
    esc.t = t; esc.uv = { u: uP, v: vP };

    // Dos columnas que siempre igualan: lo que la definición dice que no cambia.
    const VI = 'c-i', VD = 'c-d', VO = 'c-o';
    if (tipo === 'parabola') esc.barras = { izq: [{ alto: M.PF1, color: VI, nombre: 'PF' }], der: [{ alto: M.PD, color: VD, nombre: 'PD' }] };
    else if (tipo === 'hiperbola') esc.barras = { izq: [{ alto: M.PF1, color: VI, nombre: 'PF₁' }, { alto: 2 * P.a, color: VO, nombre: '2a' }], der: [{ alto: M.PF2, color: VD, nombre: 'PF₂' }] };
    else esc.barras = { izq: [{ alto: M.PF1, color: VI, nombre: 'PF₁' }, { alto: M.PF2, color: VD, nombre: 'PF₂' }], der: [{ alto: 2 * P.a, color: VO, nombre: '2a' }] };

    // La ecuación en el plano, con el origen en el centro (o en el vértice de la parábola) y x a lo largo de la pendiente.
    esc.ecuacion = tipo === 'circunferencia' ? `x² + y² = ${f(P.r)}²`
      : tipo === 'elipse' ? `x²/${f(P.a)}² + y²/${f(P.b)}² = 1`
        : tipo === 'hiperbola' ? `x²/${f(P.a)}² − y²/${f(P.b)}² = 1` : `y² = 4·${f(P.p)}·x`;
    // El centro de la curva (para el rótulo de la ecuación).
    esc.centro = tipo === 'parabola' ? punto(esc, P.uv, 0) : punto(esc, P.u0, 0);

    esc.plano.u = [uMin, uMax]; esc.plano.v = [-vMax, vMax];
    esc.plano.esquinas = [[uMin, -vMax], [uMax, -vMax], [uMax, vMax], [uMin, vMax]].map(([u, v]) => punto(esc, u, v));
    for (const dr of esc.directrices) { dr.de = punto(esc, dr.u, -vMax); dr.a = punto(esc, dr.u, vMax); }
    if (!o.sinEncuadre) esc.encuadre = encuadre(caso.id);
    return esc;
  }

  // Encuadre de un caso (con d máximo, igual para todo t y todo d): la caja de lo que importa (esferas, curva, pizarra)
  // y, a su derecha, las dos columnas con su alto máximo. La pieza centra y escala la escena con esto.
  const cache = {};
  function encuadre(id) {
    if (cache[id]) return cache[id];
    const ts = Array.from({ length: 41 }, (_, k) => k / 40), es = ts.map(t => escena({ caso: id, d: D.max, t, sinEncuadre: true })), e = es[0];
    const xs = [], ys = [];
    for (const s of e.esferas) { xs.push(s.centro[0] - s.r, s.centro[0] + s.r); ys.push(s.centro[1] - s.r, s.centro[1] + s.r); }
    for (const p of [...e.curva.flat(), ...e.plano.esquinas]) { xs.push(p[0]); ys.push(p[1]); }
    const alto = l => l.reduce((x, b) => x + b.alto, 0);
    const barras = Math.max(...es.map(x => Math.max(alto(x.barras.izq), alto(x.barras.der))));
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(y0 + barras, Math.max(...ys));
    // medio: media anchura de lo que importa; tam: el lado del cuadro que lo contiene con las columnas al costado.
    const medio = (x1 - x0) / 2;
    cache[id] = { x0, x1, y0, y1, base: y0, barras, medio, centro: [(x0 + x1) / 2, (y0 + y1) / 2, 0], tam: Math.max(2 * medio * 1.55, y1 - y0) };
    return cache[id];
  }

  return { CASOS, G, D, escena, encuadre, punto, enPlano, dentro, margen, f };
});

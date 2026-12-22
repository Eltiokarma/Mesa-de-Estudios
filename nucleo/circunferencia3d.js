/*
 * Motor de la mesa «La circunferencia en cinco lugares» (geometria.circunferencia; Mesa 7, 22 dic 2026). Sin DOM.
 * Calcula cada caso y ubica sus puntos para la pieza «geo-circunferencia-3d». Un solo parámetro por caso, elegido con
 * k = 1…5 (la «medida» de la mesa), y t de 0 a 1 es una vuelta de la animación:
 *   teatro   m del arco AB: 40, 60, 80, 100, 120° (radio 10 m); la butaca P recorre el arco grande.
 *   carreta  pendiente del camino: 0, 5, 10, 15, 20° (radio de la rueda 40 cm); la rueda avanza sin resbalar.
 *   puente   radio del arco: 12, 13, 15, 20, 37 m (cuerda de 24 m); flecha f = r − √(r² − 12²).
 *   helado   ángulo del cono: 40, 50, 60, 70, 80° (bola de radio 3 cm); tangente VT = r ÷ tan(α/2).
 *   faja     radio de la polea grande: 20, 52, 70, 86, 98 cm (chica 20 cm, d = 130 cm); tramo √(d² − (r₁ − r₂)²).
 * Los ángulos y largos se miden sobre los puntos ya ubicados, no solo con la fórmula. Colores de la unidad: ángulo en
 * carmín (h); arco, cuerda y tangentes iguales en naranja (o); radio en turquesa (i); lo que no es dato, en tinta.
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Circunferencia3D = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const RAD = Math.PI / 180, DPI = 2 * Math.PI;
  const CASOS = ['teatro', 'carreta', 'puente', 'helado', 'faja'];
  const MEDIDAS = { teatro: [40, 60, 80, 100, 120], carreta: [0, 5, 10, 15, 20], puente: [12, 13, 15, 20, 37], helado: [40, 50, 60, 70, 80], faja: [20, 52, 70, 86, 98] };
  const R_TEATRO = 10, R_RUEDA = 40, CUERDA = 24, R_BOLA = 3, R_CHICA = 20, D_POLEAS = 130;
  const f = (x, d = 1) => { const r = Math.round(x * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−').replace('.', ','); };
  const mas = (p, q, s = 1) => [p[0] + q[0] * s, p[1] + q[1] * s, p[2] + q[2] * s];
  const menos = (p, q) => mas(p, q, -1);
  const largo = v => Math.hypot(v[0], v[1], v[2]);
  const dist = (p, q) => largo(menos(p, q));
  const uni = v => { const L = largo(v) || 1; return v.map(x => x / L); };
  const punto = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  // Ángulo AVB, en grados, medido en el espacio.
  const angulo = (V, A, B) => Math.acos(Math.max(-1, Math.min(1, punto(uni(menos(A, V)), uni(menos(B, V)))))) / RAD;
  // Arco para marcar el ángulo AVB, a distancia s del vértice; con 90° se marca la escuadra.
  function marca(V, A, B, s) {
    const u = uni(menos(A, V)), w0 = uni(menos(B, V)), a = angulo(V, A, B) * RAD;
    if (Math.abs(a - Math.PI / 2) < 1e-6) return [mas(V, u, s), mas(mas(V, u, s), w0, s), mas(V, w0, s)];
    const w = uni(mas(w0, u, -punto(u, w0)));
    return Array.from({ length: 13 }, (_, i) => mas(mas(V, u, s * Math.cos(a * i / 12)), w, s * Math.sin(a * i / 12)));
  }
  const linea = (id, de, a, color, rotulo, etq, extra) => Object.assign({ id, de, a, color, rotulo: rotulo || '', etq: etq || [0, 0, 0] }, extra || {});
  const medio = (p, q) => mas(p, q).map(x => x / 2);

  function teatro(m, t) {
    // Planta horizontal: el escenario al fondo (−z) y las butacas delante (+z).
    const en = g => [R_TEATRO * Math.cos(g * RAD), 0, R_TEATRO * Math.sin(g * RAD)];
    const O = [0, 0, 0], A = en(270 - m / 2), B = en(270 + m / 2), gP = 90 + 80 * Math.sin(DPI * t), P = en(gP);
    const ang = angulo(P, A, B), central = angulo(O, A, B);
    return {
      A, B, O, P, ang, central,
      lineas: [linea('OA', O, A, 'c-i'), linea('OB', O, B, 'c-i'), linea('PA', P, A, 'tinta'), linea('PB', P, B, 'tinta')],
      arcos: [{ id: 'arco', pts: Array.from({ length: 25 }, (_, i) => en(270 - m / 2 + m * i / 24)), color: 'c-o', grosor: 1.7 }, { id: 'P', pts: marca(P, A, B, 2.6), color: 'c-h' }, { id: 'O', pts: marca(O, A, B, 1.6), color: 'c-h' }],
      rotulos: [{ p: mas(A, [-0.9, 0.4, 0]), t: 'A' }, { p: mas(B, [0.9, 0.4, 0]), t: 'B' }, { p: mas(P, [0, 2.4, 0]), t: `P: ${f(ang)}°`, color: 'c-h' }, { p: [0, 0.3, 1.1], t: `O: ${f(central)}°`, color: 'c-h' }, { p: [0, 0.3, A[2] + 1.1], t: `arco ${f(m)}°`, color: 'c-o' }],
      puntos: [A, B, O, P],
      alt: `Anfiteatro de 10 m de radio. El arco AB del escenario mide ${f(m)}°; desde la butaca P se ve con ${f(ang)}° y desde el centro O, con ${f(central)}°.`,
    };
  }
  function carreta(b, t) {
    const u = [Math.cos(b * RAD), Math.sin(b * RAD), 0], n = [-u[1], u[0], 0], s = 45 * Math.sin(DPI * t);
    const T = [u[0] * s, u[1] * s, 0], O = mas(T, n, R_RUEDA), Q = mas(T, u, 75), ang = angulo(T, O, Q);
    return {
      T, O, ang, u, n, radio: dist(O, T), giro: -s / R_RUEDA,
      lineas: [linea('OT', O, T, 'c-i', `r = ${f(dist(O, T))} cm`, mas([0, 6, 14], u, -30)), linea('camino', mas(T, u, -75), Q, 'c-o')],
      arcos: [{ id: 'T', pts: marca(T, O, Q, 9), color: 'c-h' }],
      rotulos: [{ p: mas(mas(O, n, 9), [0, 0, 14]), t: 'O' }, { p: mas(mas(mas(T, u, -11), n, 5), [0, 0, 14]), t: 'T' }, { p: mas(mas(mas(T, u, 26), n, 9), [0, 0, 14]), t: `${f(ang)}°`, color: 'c-h' }],
      puntos: [O, T],
      alt: `Una carreta en un camino con ${f(b)}° de pendiente. El radio OT, de 40 cm, y el camino forman ${f(ang)}° en el punto de contacto T.`,
    };
  }
  function puente(r, t) {
    const c = CUERDA / 2, h = Math.sqrt(r * r - c * c), z = 2.6, O = [0, -h, z], A = [-c, 0, z], B = [c, 0, z], M = [0, 0, z], C = [0, r - h, z];
    const a0 = Math.atan2(h, c), arco = Array.from({ length: 33 }, (_, i) => { const g = Math.PI - a0 - (Math.PI - 2 * a0) * i / 32; return [r * Math.cos(g), r * Math.sin(g) - h, z]; });
    // El radio OB se dibuja hasta donde alcanza la vista (5 m bajo la cuerda); si el centro queda más abajo, sale cortado.
    const corta = h > 5 + 1e-9, D = corta ? mas(B, uni(menos(O, B)), 5 / (h / r)) : O;
    return {
      A, B, M, C, O, arco, flecha: dist(M, C), cuerda: dist(A, B), radio: dist(O, B), centroLejos: corta, bote: 15 - 30 * t,
      lineas: [linea('AB', A, B, 'c-o', `cuerda ${f(dist(A, B))} m`, [-6.5, -1.1, 0]), linea('MC', M, C, 'tinta', `flecha ${f(dist(M, C))} m`, [0, (r - h) / 2 + 2.6, 0]), linea('OB', D, B, 'c-i', `r = ${f(r)} m`, corta ? [-2.4, 0.4, 3] : [-2, -1.2, 3])],
      arcos: [{ id: 'arco', pts: arco.map(p => mas(p, [0, 0, 0.05])), color: 'tinta', grosor: 0.8 }],
      rotulos: [{ p: mas(A, [-1.1, 0.6, 0]), t: 'A' }, { p: mas(B, [1.1, 0.6, 0]), t: 'B' }].concat(corta ? [] : [{ p: mas(O, [-1.1, -0.9, 0]), t: 'O' }]),
      puntos: corta ? [A, B] : [A, B, O],
      alt: `Un puente de piedra en arco. La cuerda AB mide 24 m, el radio ${f(r)} m y la flecha, del medio de la cuerda a lo más alto del arco, ${f(dist(M, C))} m.`,
    };
  }
  function helado(al, t) {
    const m = al / 2 * RAD, vo = R_BOLA / Math.sin(m), vt = R_BOLA / Math.tan(m), g = DPI * t, w = [Math.cos(g), 0, Math.sin(g)];
    const V = [0, 0, 0], O = [0, vo, 0], T = [w[0] * vt * Math.sin(m), vt * Math.cos(m), w[2] * vt * Math.sin(m)], S = [-T[0], T[1], -T[2]];
    const ang = angulo(V, T, S);
    return {
      V, O, T, S, ang, vt: dist(V, T), vs: dist(V, S), radio: dist(O, T), vo,
      lineas: [linea('VT', V, T, 'c-o', `VT = ${f(dist(V, T))} cm`, mas([0, -0.6, 0], w, 1.9)), linea('VS', V, S, 'c-o', `VS = ${f(dist(V, S))} cm`, mas([0, -0.6, 0], w, -1.9)), linea('OT', O, T, 'c-i'), linea('OS', O, S, 'c-i')],
      arcos: [{ id: 'V', pts: marca(V, T, S, 1.1), color: 'c-h' }, { id: 'T', pts: marca(T, O, V, 0.42), color: 'c-h' }, { id: 'S', pts: marca(S, O, V, 0.42), color: 'c-h' }],
      rotulos: [{ p: [0, -0.7, 0], t: `V: ${f(ang)}°`, color: 'c-h' }, { p: mas(O, [0, 0.6, 0]), t: 'O' }, { p: mas(T, w, 0.7), t: 'T' }, { p: mas(S, w, -0.7), t: 'S' }],
      puntos: [V, O, T, S],
      alt: `Una bola de helado de 3 cm de radio apoyada en un cono de ${f(ang)}°. Las tangentes VT y VS miden igual: ${f(dist(V, T))} cm.`,
    };
  }
  // Contorno de la faja: punto a un largo s desde T₁, en sentido horario visto de frente, y su dirección.
  function enFaja(r1, s) {
    const th = Math.acos((r1 - R_CHICA) / D_POLEAS), L = Math.sqrt(D_POLEAS ** 2 - (r1 - R_CHICA) ** 2), a2 = 2 * th * R_CHICA, a1 = (DPI - 2 * th) * r1, tot = 2 * L + a1 + a2;
    let q = ((s % tot) + tot) % tot;
    const T1 = [r1 * Math.cos(th), r1 * Math.sin(th), 0], T2 = [D_POLEAS + R_CHICA * Math.cos(th), R_CHICA * Math.sin(th), 0];
    const reflejo = p => [p[0], -p[1], p[2]];
    if (q < L) return { p: mas(T1, menos(T2, T1), q / L), g: th - Math.PI / 2, tot };
    q -= L;
    if (q < a2) { const g = th - q / R_CHICA; return { p: [D_POLEAS + R_CHICA * Math.cos(g), R_CHICA * Math.sin(g), 0], g: g - Math.PI / 2, tot }; }
    q -= a2;
    if (q < L) return { p: mas(reflejo(T2), menos(reflejo(T1), reflejo(T2)), q / L), g: -th - Math.PI / 2, tot };
    q -= L;
    const g = -th - q / r1; return { p: [r1 * Math.cos(g), r1 * Math.sin(g), 0], g: g - Math.PI / 2, tot };
  }
  // n: hacia afuera de la faja (la dirección de avance girada 90° a la izquierda).
  const conNormal = q => Object.assign(q, { n: [-Math.sin(q.g), Math.cos(q.g), 0] });
  function faja(r1, t) {
    // Con la polea grande chica (20 cm), su rótulo va a la izquierda: encima tapaba la polea y la escuadra en T₁.
    const z = 8, th = Math.acos((r1 - R_CHICA) / D_POLEAS), en = p => [p[0], p[1], z];
    const O1 = [0, 0, z], O2 = [D_POLEAS, 0, z], T1 = [r1 * Math.cos(th), r1 * Math.sin(th), z], T2 = en(enFaja(r1, Math.sqrt(D_POLEAS ** 2 - (r1 - R_CHICA) ** 2)).p);
    const tot = enFaja(r1, 0).tot, N = 18, s = t * tot;   // una vuelta completa de la faja en cada ciclo
    return {
      O1, O2, T1, T2, r1, tramo: dist(T1, T2), a1: angulo(T1, O1, T2), a2: angulo(T2, O2, T1),
      giro1: -s / r1, giro2: -s / R_CHICA, dientes: Array.from({ length: N }, (_, i) => conNormal(enFaja(r1, s + tot * i / N))),
      contorno: Array.from({ length: 96 }, (_, i) => conNormal(enFaja(r1, tot * i / 96))),
      lineas: [linea('O1T1', O1, T1, 'c-o', `r₁ = ${f(dist(O1, T1))} cm`, [r1 < 40 ? -62 : -24, -r1 * 0.2, 0]), linea('O2T2', O2, T2, 'c-i', `r₂ = ${f(dist(O2, T2))} cm`, [6, -32, 0]), linea('T1T2', T1, T2, 'tinta', `T₁T₂ = ${f(dist(T1, T2))} cm`, [6, 15, 0]), linea('d', O1, O2, 'tinta', `d = ${D_POLEAS} cm`, [6, -9, 0], { grosor: 0.5 })],
      arcos: [{ id: 'T1', pts: marca(T1, O1, T2, 6), color: 'c-h' }, { id: 'T2', pts: marca(T2, O2, T1, 6), color: 'c-h' }],
      rotulos: [{ p: mas(T1, [0, 10, 0]), t: 'T₁' }, { p: mas(T2, [6, 10, 0]), t: 'T₂' }],
      puntos: [O1, O2, T1, T2],
      alt: `Una faja une dos poleas de ${f(r1)} cm y 20 cm de radio, con sus centros a 130 cm. El tramo recto T₁T₂ mide ${f(dist(T1, T2))} cm y forma 90° con los dos radios.`,
    };
  }
  const ARMA = { teatro, carreta, puente, helado, faja };
  const VISTA = { teatro: { giro: -18, inclinacion: 48 }, carreta: { giro: -28, inclinacion: 14 }, puente: { giro: -24, inclinacion: 14 }, helado: { giro: -20, inclinacion: 12 }, faja: { giro: -22, inclinacion: 12 } };
  const ESCALA = { teatro: 0.17, carreta: 0.018, puente: 0.125, helado: 0.36, faja: 0.0168 };
  const CENTRO = { teatro: [0, 0, 0.5], carreta: [0, 30, 0], puente: [0, 3.5, 0], helado: [0, 5.1, 0], faja: [30, -8, 0] };
  const DIST = { teatro: 8.6, carreta: 8.2, puente: 8.8, helado: 8.6, faja: 9 };
  const medida = v => MEDIDAS[v.caso][Math.max(1, Math.min(5, Math.round(v.k))) - 1];
  function escena(v) {
    const m = medida(v), r = ARMA[v.caso](m, v.t || 0);
    r.caso = v.caso; r.medida = m;
    r.datos = Object.assign({}, r, { escena: v.caso, vista: VISTA[v.caso], escala: ESCALA[v.caso], centro: CENTRO[v.caso], distancia: DIST[v.caso] });
    return r;
  }
  return { escena, CASOS, MEDIDAS, R_TEATRO, R_RUEDA, CUERDA, R_BOLA, R_CHICA, D_POLEAS, angulo, dist, enFaja, medida, f };
});

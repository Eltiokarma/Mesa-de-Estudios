/*
 * Motor «cuadrilateros3d» (Mesa 8, 22 dic 2026; docs/3d.md): cinco objetos de cuatro esquinas que se salen de su plano o se
 * inclinan sin dejar de ser planos. Lo dibuja nucleo/kit/piezas/geo-cuadrilatero-3d.js. Sin DOM.
 *
 * escena({ caso, g, b }) → { caso, esquinas: [{ id, grados }], suma, datos, … }
 *   g: inclinación en grados (0 a 45)      b: ancho en metros (4 a 6)
 *   toldo    tela entre cuatro postes; A y C suben 4 · tan g sobre B y D. No es plano: sus esquinas suman menos de 360°.
 *   cometa   cometa gigante doblada por su varilla central AC; g es lo que se dobla cada ala.
 *   carpa    techo de cuatro telas que se juntan en la punta O; g es la inclinación de la tela del frente.
 *   caseta   armazón con bisagras que se ladea: el frente es un paralelogramo y el costado sigue siendo un rectángulo.
 *   huaca    plataforma de paredes inclinadas: cada pared es un trapecio plano.
 * Los ángulos se miden entre los lados que salen de cada esquina, con sus coordenadas en el espacio (x a la derecha,
 * y hacia arriba, z hacia quien mira; en metros).
 */
(function (root, fabrica) {
  const api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Cuadrilateros3d = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CASOS = ['toldo', 'cometa', 'carpa', 'caseta', 'huaca'];
  const FONDO = 4, POSTE = 2, EJE = 4.5, CRUCE = 1.5, ALTO_CASETA = 2.6, ALTO_HUACA = 1.5;
  const rad = x => x * Math.PI / 180, gra = x => x * 180 / Math.PI;
  const mas = (p, q, k = 1) => p.map((x, i) => x + q[i] * k), menos = (p, q) => p.map((x, i) => x - q[i]);
  const punto = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), largo = p => Math.sqrt(punto(p, p));
  const uni = p => { const L = largo(p) || 1; return p.map(x => x / L); };
  const medio = (p, q) => p.map((x, i) => (x + q[i]) / 2);
  const angulo = (en, p, q) => gra(Math.acos(Math.max(-1, Math.min(1, punto(uni(menos(p, en)), uni(menos(q, en)))))));
  // Volumen de la caja que forman AB, AC y AD: vale cero solo si los cuatro puntos están en un plano.
  const plano = ([a, b, c, d]) => { const u = menos(b, a), v = menos(c, a), w = menos(d, a); return Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) < 1e-9; };

  // Puntos de cada objeto. V son las esquinas A, B, C y D, en orden.
  function puntos(caso, g, b) {
    const x = b / 2, z = FONDO / 2, t = Math.tan(rad(g)), s = Math.sin(rad(g)), c = Math.cos(rad(g));
    if (caso === 'toldo') { const h = POSTE + FONDO * t; return { V: [[-x, h, z], [x, POSTE, z], [x, h, -z], [-x, POSTE, -z]] }; }
    if (caso === 'cometa') { const y = 1.7; return { V: [[0, y + EJE, 0], [x * c, y + EJE - CRUCE, -x * s], [0, y, 0], [-x * c, y + EJE - CRUCE, -x * s]], X: [0, y + EJE - CRUCE, 0] }; }
    if (caso === 'carpa') { const y = 2.2; return { V: [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]], O: [0, y + z * t, 0] }; }
    if (caso === 'caseta') {
      const l = [ALTO_CASETA * s, ALTO_CASETA * c, 0], A = [-x, 0.12, z], B = [x, 0.12, z], F = [0, 0, -FONDO];
      const V = [A, B, mas(B, l), mas(A, l)];
      return { V, W: V.map(p => mas(p, F)) };
    }
    const i = ALTO_HUACA * t, V = [[-x, 0, z], [-x + i, ALTO_HUACA, z - i], [x - i, ALTO_HUACA, z - i], [x, 0, z]];
    return { V, W: V.map(([a, y, k]) => [a, y, -k]) };
  }

  // ---------- Formas del escenario ----------
  const caja = (c, t) => {
    const [x, y, z] = c, [a, b, d] = t.map(k => k / 2), p = (i, j, k) => [x + i * a, y + j * b, z + k * d];
    return [[p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)], [p(1, -1, -1), p(-1, -1, -1), p(-1, 1, -1), p(1, 1, -1)],
      [p(-1, -1, -1), p(-1, -1, 1), p(-1, 1, 1), p(-1, 1, -1)], [p(1, -1, 1), p(1, -1, -1), p(1, 1, -1), p(1, 1, 1)],
      [p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1)], [p(-1, -1, -1), p(1, -1, -1), p(1, -1, 1), p(-1, -1, 1)]];
  };
  const caras = (id, mat, xs, o) => Object.assign({ id, tipo: 'caras', mat, caras: xs }, o);
  const tramos = (id, mat, r, xs) => ({ id, tipo: 'tramos', mat, r, tramos: xs });
  const bolas = (id, mat, xs) => ({ id, tipo: 'bolas', mat, bolas: xs });          // [centro, radio]
  const sector = (id, color, en, p, q, r) => ({ id, tipo: 'sector', [color === 'tinta' ? 'mat' : 'color']: color, en, p: uni(menos(p, en)), q: uni(menos(q, en)), r });
  const persona = (x, y, z, ropa) => [
    tramos('piernas', 'pantalon', 0.09, [[[x - 0.1, y, z], [x - 0.09, y + 0.75, z]], [[x + 0.1, y, z], [x + 0.09, y + 0.75, z]]]),
    tramos('torso', ropa, 0.2, [[[x, y + 0.72, z], [x, y + 1.3, z]]]),
    bolas('cabeza', 'piel', [[[x, y + 1.52, z], 0.17]]), bolas('pelo', 'pelo', [[[x, y + 1.6, z - 0.03], 0.16]])];
  const rot = (texto, en, color) => ({ texto, en, color });
  const red = (x, d = 1) => Math.round(x * 10 ** d + 1e-9 * Math.sign(x)) / 10 ** d;
  const num = (x, d = 1) => String(red(x, d)).replace('.', ',');
  const gr = x => `${num(x)}°`;
  // Bisectriz del ángulo de una esquina, para poner su rótulo adentro.
  const dentro = (en, p, q, r) => mas(en, uni(mas(uni(menos(p, en)), uni(menos(q, en)))), r);

  function escena(v) {
    const caso = CASOS.includes(v.caso) ? v.caso : 'toldo', g = +v.g, b = +v.b, P = puntos(caso, g, b), V = P.V;
    const id4 = 'ABCD';
    const esquinas = caso === 'carpa'
      ? V.map((p, i) => ({ id: `${id4[i]}O${id4[(i + 1) % 4]}`, grados: angulo(P.O, p, V[(i + 1) % 4]) }))
      : V.map((p, i) => ({ id: id4[i], grados: angulo(p, V[(i + 3) % 4], V[(i + 1) % 4]) }));
    const suma = esquinas.reduce((s, e) => s + e.grados, 0);
    const r = { caso, g, b, puntos: P, esquinas, suma, esPlano: caso === 'carpa' ? g === 0 : plano(V) };
    const cuerpos = [], rotulos = [], anillo = ps => ps.map((p, i) => [p, ps[(i + 1) % ps.length]]);
    const sobreSuelo = p => [p[0], Math.max(0.2, p[1]), p[2]];
    const sectores = R => V.forEach((p, i) => {
      const a = V[(i + 3) % 4], c = V[(i + 1) % 4];
      cuerpos.push(sector(`s${id4[i]}`, 'c-h', p, a, c, R)); rotulos.push(rot(`${id4[i]}: ${gr(esquinas[i].grados)}`, sobreSuelo(dentro(p, a, c, -0.42)), 'c-h'));   // por fuera, para no tapar el ángulo
    });
    // La inclinación g: el arco entre la dirección de partida y la inclinada, con su rótulo un poco afuera.
    const arco = (en, p, q, R) => { cuerpos.push(Object.assign(sector('g', 'tinta', en, p, q, R), { opaco: 0.4 })); rotulos.push(rot(gr(g), g ? dentro(en, p, q, R * 1.35) : mas(en, uni(menos(p, en)), R * 1.35))); };
    const cota = (p, q, d) => { const m = 0.12; cuerpos.push({ id: 'ancho', tipo: 'tramos', color: 'c-o', r: 0.035, tramos: [[p, q], [mas(p, [0, 0, -m]), mas(p, [0, 0, m])], [mas(q, [0, 0, -m]), mas(q, [0, 0, m])]] }); rotulos.push(rot(`${num(b)} m`, mas(medio(p, q), d || [0, 0, 0.1]), 'c-o')); };
    const suelo = (mat, x, z, cx = 0, cz = 0) => cuerpos.push(caras('suelo', mat, caja([cx, -0.08, cz], [x, 0.14, z])));
    let vista, centro, distancia, alt;
    const lista = esquinas.map(e => gr(e.grados)).join(', ');

    if (caso === 'toldo') {
      const [A, B, C, D] = V, N = 8, franja = [[], []];
      suelo('patio', 6.8, 5.6);
      const en = (u, w) => { const p = mas(A, menos(B, A), u), q = mas(D, menos(C, D), u); return mas(p, menos(q, p), w); };
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const q = [en(i / N, j / N), en((i + 1) / N, j / N), en((i + 1) / N, (j + 1) / N), en(i / N, (j + 1) / N)];
        franja[i % 2].push([q[0], q[1], q[2]], [q[0], q[2], q[3]]);
      }
      cuerpos.push(tramos('postes', 'acero', 0.07, V.map(p => [[p[0], 0, p[2]], mas(p, [0, 0.12, 0])])),
        caras('tela', 'lona', franja[0], { opaco: 0.9 }), caras('tela2', 'lonaClara', franja[1], { opaco: 0.9 }), tramos('borde', 'tinta', 0.045, anillo(V)));
      const M = V.map((p, i) => medio(p, V[(i + 1) % 4])); r.medios = M;
      cuerpos.push(tramos('medios', 'tinta', 0.028, anillo(M)), bolas('nudos', 'tinta', M.map(p => [p, 0.085])));
      cuerpos.push(caras('mesa', 'madera', caja([0.3, 0.72, 0], [1.5, 0.08, 0.8]).concat(...[-0.6, 0.6].flatMap(x => [-0.3, 0.3].map(z => caja([0.3 + x, 0.34, z], [0.08, 0.68, 0.08]))))),
        caras('bancas', 'maderaOsc', [-0.85, 0.85].flatMap(z => caja([0.3, 0.42, z], [1.4, 0.07, 0.3]).concat(caja([-0.2, 0.2, z], [0.08, 0.4, 0.26]), caja([0.8, 0.2, z], [0.08, 0.4, 0.26])))));
      sectores(0.75); arco(D, [D[0], D[1], D[2] + 1], A, 1.5); cota([-b / 2, 0.04, 2.45], [b / 2, 0.04, 2.45]);
      vista = { giro: 32, inclinacion: 24 }; centro = [0, 2.4, 0]; distancia = 6.9;
      alt = `Un toldo ABCD entre cuatro postes: A y C están ${num(FONDO * Math.tan(rad(g)))} m más arriba que B y D. Sus esquinas miden ${lista}.`;
    } else if (caso === 'cometa') {
      const [A, B, C, D] = V, X = P.X;
      suelo('pasto', 5.6, 4.2, 0.3, 0.6);
      cuerpos.push(caras('alaB', 'papelA', [[A, X, B]]), caras('alaB2', 'papelB', [[X, C, B]]), caras('alaD', 'papelB', [[A, D, X]]), caras('alaD2', 'papelA', [[X, D, C]]),
        tramos('varillas', 'cana', 0.045, [[A, C], [X, B], [X, D]]), tramos('borde', 'tinta', 0.045, anillo(V)));
      const cola = [C, [0.25, 1.4, -0.05], [-0.1, 1.1, -0.1], [0.3, 0.8, -0.05], [0.1, 0.5, 0]];
      cuerpos.push(tramos('cola', 'cana', 0.02, cola.slice(1).map((p, i) => [cola[i], p])),
        caras('lazos', 'lona', cola.slice(1).flatMap(p => [[p, mas(p, [0.2, 0.1, 0]), mas(p, [0.2, -0.1, 0])], [p, mas(p, [-0.2, 0.1, 0]), mas(p, [-0.2, -0.1, 0])]])));
      const mano = [2.2, 1.15, 2.2];
      cuerpos.push(tramos('hilo', 'hilo', 0.012, [[X, mano], [[0, 2.6, 0], mas(mano, menos(X, mano), 0.35)]]), ...persona(2.5, 0, 2.2, 'polo'), tramos('brazo', 'polo', 0.06, [[[2.45, 1.22, 2.2], mano]]));
      sectores(0.7); arco(X, mas(X, [1, 0, 0]), B, 1.05);
      cuerpos.push({ id: 'ancho', tipo: 'tramos', color: 'c-o', r: 0.055, tramos: [[mas(X, [0, 0, 0.03]), mas(B, [0, 0, 0.03])], [mas(X, [0, 0, 0.03]), mas(D, [0, 0, 0.03])]] });
      rotulos.push(rot(`${num(b / 2, 2)} m`, mas(D, [-0.1, 0.5, 0]), 'c-o'), rot(`${num(b / 2, 2)} m`, mas(B, [0.1, 0.5, 0]), 'c-o'));
      vista = { giro: -28, inclinacion: 14 }; centro = [0.2, 3.1, 0]; distancia = 6.4;
      alt = `Una cometa ABCD de ${num(b)} m de ancho con cada ala doblada ${gr(g)} hacia atrás. Sus esquinas miden ${lista}.`;
    } else if (caso === 'carpa') {
      const O = P.O, e = ['lona', 'lonaClara'];
      suelo('patio', 6.8, 5.6);
      cuerpos.push(tramos('postes', 'acero', 0.07, V.map(p => [[p[0], 0, p[2]], p])));
      V.forEach((p, i) => cuerpos.push(caras(`tela${i}`, e[i % 2], [[p, V[(i + 1) % 4], O]], { opaco: 0.92 })));
      cuerpos.push(tramos('borde', 'tinta', 0.045, anillo(V).concat(V.map(p => [p, O]))));
      cuerpos.push(tramos('asta', 'acero', 0.03, [[O, mas(O, [0, 0.8, 0])]]), caras('bandera', 'polo', [[mas(O, [0, 0.8, 0]), mas(O, [0, 0.45, 0]), mas(O, [0.55, 0.62, 0])]]));
      cuerpos.push(caras('puesto', 'madera', caja([0, 0.5, 0.6], [2, 1, 0.6])), bolas('frutas', 'fruta', [-0.7, -0.35, 0, 0.35, 0.7].flatMap(x => [[[x, 1.13, 0.48], 0.14], [[x, 1.13, 0.76], 0.14]])));
      V.forEach((p, i) => { const q = V[(i + 1) % 4]; cuerpos.push(sector(`s${i}`, 'c-h', O, p, q, 0.95)); rotulos.push(rot(gr(esquinas[i].grados), dentro(O, p, q, 1.35), 'c-h')); });
      rotulos.push(rot('O', mas(O, [-0.2, 0.3, 0])));
      const m = medio(V[0], V[1]); arco(m, mas(m, [0, 0, -1]), O, 1.1); cota([-b / 2, 0.04, 2.45], [b / 2, 0.04, 2.45]);
      vista = { giro: 26, inclinacion: 34 }; centro = [0, 2, 0]; distancia = 6.3;
      alt = `Una carpa de cuatro telas que se juntan en la punta O. Los ángulos de las telas en O miden ${lista}.`;
    } else if (caso === 'caseta') {
      const W = P.W, l = menos(V[3], V[0]);
      suelo('pasto', 8.6, 5.8, 0.7);
      cuerpos.push(caras('piso', 'maderaOsc', caja([0, 0.05, 0], [b + 0.3, 0.12, FONDO + 0.3])),
        caras('fondo', 'tablon', [[W[0], W[1], W[2], W[3]]], { opaco: 0.55 }), caras('costado', 'tablon', [[W[0], V[0], V[3], W[3]]], { opaco: 0.8 }));
      const tablas = []; for (const k of [0.25, 0.5, 0.75]) tablas.push([mas(W[0], l, k), mas(V[0], l, k)], [mas(W[0], l, k), mas(W[1], l, k)]);
      cuerpos.push(tramos('tablas', 'maderaOsc', 0.018, tablas), tramos('armazon', 'tinta', 0.06, anillo(V).concat(anillo(W), V.map((p, i) => [p, W[i]]))));
      const te = 0.3, T = [mas(W[3], [-te, 0.06, -te]), mas(W[2], [te, 0.06, -te]), mas(V[2], [te, 0.06, te]), mas(V[3], [-te, 0.06, te])];
      cuerpos.push(caras('techo', 'teja', [T, T.map(p => mas(p, [0, 0.12, 0]))].concat(anillo(T).map(([p, q]) => [p, q, mas(q, [0, 0.12, 0]), mas(p, [0, 0.12, 0])]))));
      cuerpos.push(caras('cajones', 'madera', caja([0.4, 0.42, -0.9], [0.7, 0.6, 0.7]).concat(caja([1.15, 0.37, -0.9], [0.6, 0.5, 0.6]))));
      sectores(0.6);
      // El costado que mira a la izquierda: A, D y sus esquinas de atrás. Se mide igual que el frente.
      const L = [V[0], V[3], W[3], W[0]]; r.costado = L.map((p, i) => angulo(p, L[(i + 3) % 4], L[(i + 1) % 4]));
      L.forEach((p, i) => cuerpos.push(sector(`l${i}`, 'c-h', p, L[(i + 3) % 4], L[(i + 1) % 4], 0.5)));
      rotulos.push(rot(gr(r.costado[2]), dentro(L[2], L[1], L[3], 0.75), 'c-h'), rot(gr(r.costado[3]), dentro(L[3], L[2], L[0], 0.65), 'c-h'));
      arco(V[1], mas(V[1], [0, 1, 0]), V[2], 1.7); cota([-b / 2, 0.04, 2.7], [b / 2, 0.04, 2.7]);
      vista = { giro: 34, inclinacion: 16 }; centro = [0.7, 1.2, 0]; distancia = 6.4;
      alt = `Una caseta con sus postes ladeados ${gr(g)}. Las esquinas del frente miden ${lista}; las del costado, 90°.`;
    } else {
      const W = P.W, [A, B, C, D] = V;
      suelo('arena', 7, 5.8);
      const adobes = [], n = 5;
      for (let k = 1; k < n; k++) { const en = i => mas(V[i], menos(V[i === 0 ? 1 : 2], V[i]), k / n), enW = i => mas(W[i], menos(W[i === 0 ? 1 : 2], W[i]), k / n); adobes.push(...anillo([en(0), en(3), enW(3), enW(0)])); }
      cuerpos.push(caras('muros', 'adobe', [[A, D, C, B], [D, W[3], W[2], C], [W[3], W[0], W[1], W[2]], [W[0], A, B, W[1]]]), caras('cima', 'adobeClaro', [[B, C, W[2], W[1]]]),
        tramos('hiladas', 'adobeOsc', 0.014, adobes), tramos('borde', 'tinta', 0.045, anillo(V)), ...persona(0, ALTO_HUACA, 0, 'polo'));
      r.cima = largo(menos(C, B));
      sectores(0.62); const m = medio(A, D), s = medio(B, C); arco(m, mas(m, [0, 1, 0]), s, 1.15); cota([-b / 2, 0.04, 2.45], [b / 2, 0.04, 2.45]);
      rotulos.push(rot(`${num(r.cima)} m`, mas(s, [0, 0.12, 0.02]), 'c-i')); cuerpos.push({ id: 'cimaborde', tipo: 'tramos', color: 'c-i', r: 0.055, tramos: [[B, C]] });
      vista = { giro: 24, inclinacion: 24 }; centro = [0, 1.1, 0.2]; distancia = 5.9;
      alt = `Una huaca de paredes inclinadas ${gr(g)}: el frente mide ${num(b)} m abajo y ${num(r.cima)} m arriba. Sus esquinas miden ${lista}.`;
    }
    r.datos = { caso, vista, centro, distancia, escala: 0.4, cuerpos, rotulos, alt };
    return r;
  }
  return { CASOS, escena, angulo, puntos, num, red };
});
